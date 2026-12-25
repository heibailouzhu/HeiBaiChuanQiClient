// 浏览器 WebSocket 传输层: 把 GameSession(传输无关) 接到真实 WS。
// 一帧一包 (docs/30c): 出站字节原样 ws.send, 入站每帧喂 handleFrame。
// 凭证只在内存 (session._creds 供重连), 不进 URL、不落盘、不打日志;
// URL 带 token/password 查询参数直接拒绝, 防误把凭证拼进地址。
// 断线自动重连 (退避), 重连走 session.reconnect(): pid 不清、
// 已选角色在 255/2 后自动重进图。手动 close() 不重连。
// WebSocketImpl / 定时器可注入, 测试用假 WS 全程回放 fixture,
// 不连任何服务器 (零区实测须楼主当次批准)。
import { GameSession } from "./session.mjs";

export function validateGatewayUrl(url) {
  let u;
  try { u = new URL(url); } catch { throw new TypeError(`bad gateway url: ${url}`); }
  if (u.protocol !== "ws:" && u.protocol !== "wss:")
    throw new TypeError(`gateway url must be ws:/wss:, got ${u.protocol}`);
  if (u.username || u.password)
    throw new TypeError("gateway url must not carry credentials");
  for (const k of u.searchParams.keys())
    if (/token|password|passwd|secret/i.test(k))
      throw new TypeError(`gateway url must not carry ${k} in query`);
  return u.href;
}

export class BrowserTransport {
  constructor({
    url,
    WebSocketImpl = globalThis.WebSocket,
    onEvent = () => {},
    reconnectDelays = [1000, 2000, 5000, 10000],
    heartbeatMs = 500,
    // 默认定时器必须箭头包装: 裸存 setTimeout 再以
    // this._setTimeout() 调用, 浏览器 Illegal invocation
    // (2026-12-25 零区 live 渲染实测发现, Node 不报错)。
    setTimeoutImpl = (...a) => setTimeout(...a),
    clearTimeoutImpl = (...a) => clearTimeout(...a),
    setIntervalImpl = (...a) => setInterval(...a),
    clearIntervalImpl = (...a) => clearInterval(...a),
    now,
    isMobile = false,
  } = {}) {
    this.url = validateGatewayUrl(url);
    if (typeof WebSocketImpl !== "function")
      throw new TypeError("WebSocket implementation required");
    this._WS = WebSocketImpl;
    this._onEvent = onEvent;
    this._reconnectDelays = reconnectDelays;
    this._setTimeout = setTimeoutImpl;
    this._clearTimeout = clearTimeoutImpl;
    this._setInterval = setIntervalImpl;
    this._clearInterval = clearIntervalImpl;
    this.socket = null;
    this.droppedSends = 0;
    this.reconnectAttempts = 0;
    this._manualClose = false;
    this._creds = null;
    this._reconnectTimer = null;
    this._heartbeatTimer = null;
    this._msgChain = Promise.resolve(); // Blob 异步读保序
    this.session = new GameSession({
      send: (bytes) => this._send(bytes),
      onEvent,
      isMobile,
      ...(now ? { now } : {}),
    });
    this._heartbeatMs = heartbeatMs;
  }

  get state() { return this.session.state; }
  get store() { return this.session.store; }

  _send(bytes) {
    const ws = this.socket;
    if (!ws || ws.readyState !== 1) { // 1 = OPEN
      this.droppedSends++;
      return false;
    }
    ws.send(bytes);
    return true;
  }

  connect(account, token, serverId = 1) {
    if (this.socket) throw new Error("already connected; close() first");
    if (!account || !token) throw new TypeError("account and token required");
    this._creds = { account, token, serverId };
    this._manualClose = false;
    this.reconnectAttempts = 0;
    this._open(false);
  }

  _open(isReconnect) {
    const ws = new this._WS(this.url);
    ws.binaryType = "arraybuffer";
    this.socket = ws;
    ws.onopen = () => {
      if (this.socket !== ws) return;
      this._startHeartbeat();
      if (isReconnect) this.session.reconnect();
      else {
        const { account, token, serverId } = this._creds;
        this.session.connect(account, token, serverId);
      }
      this._onEvent({ type: "transport-open", reconnect: isReconnect });
    };
    ws.onmessage = (ev) => {
      if (this.socket !== ws) return;
      const data = ev.data;
      if (data instanceof ArrayBuffer || ArrayBuffer.isView(data)) {
        const bytes = data instanceof ArrayBuffer
          ? new Uint8Array(data)
          : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
        // 保序: 前面若有 Blob 在读, 等它先喂
        this._msgChain = this._msgChain.then(() => this.session.handleFrame(bytes));
      } else if (data && typeof data.arrayBuffer === "function") { // Blob
        this._msgChain = this._msgChain
          .then(() => data.arrayBuffer())
          .then((ab) => this.session.handleFrame(new Uint8Array(ab)));
      } else {
        this._onEvent({ type: "transport-bad-frame", dataType: typeof data });
      }
      // 单帧异常不拖垮链 (handleFrame 本身已计数不抛, 这里兜底)
      this._msgChain = this._msgChain.catch((e) =>
        this._onEvent({ type: "transport-error", error: String(e?.message || e) }));
    };
    ws.onerror = () => {
      if (this.socket === ws) this._onEvent({ type: "transport-error", error: "websocket error" });
    };
    ws.onclose = (ev) => {
      if (this.socket !== ws) return;
      this.socket = null;
      this._stopHeartbeat();
      this.session.handleClose();
      this._onEvent({ type: "transport-close", code: ev?.code ?? null,
                      manual: this._manualClose });
      if (!this._manualClose && this._creds &&
          this.reconnectAttempts < this._reconnectDelays.length) {
        const delay = this._reconnectDelays[this.reconnectAttempts++];
        this._onEvent({ type: "transport-reconnect-scheduled",
                        attempt: this.reconnectAttempts, delayMs: delay });
        this._reconnectTimer = this._setTimeout(() => {
          this._reconnectTimer = null;
          if (!this._manualClose) this._open(true);
        }, delay);
      }
    };
  }

  _startHeartbeat() {
    this._stopHeartbeat();
    this._heartbeatTimer = this._setInterval(
      () => this.session.tick(), this._heartbeatMs);
  }
  _stopHeartbeat() {
    if (this._heartbeatTimer != null) {
      this._clearInterval(this._heartbeatTimer);
      this._heartbeatTimer = null;
    }
  }

  // 手动断开: 不重连, 清凭证引用 (session 内仍留一份供显式 reconnect,
  // 页面刷新即消失; 不落盘)。
  close() {
    this._manualClose = true;
    this._creds = null;
    if (this._reconnectTimer != null) {
      this._clearTimeout(this._reconnectTimer);
      this._reconnectTimer = null;
    }
    this._stopHeartbeat();
    const ws = this.socket;
    this.socket = null;
    if (ws) { ws.onclose = null; try { ws.close(); } catch { /* 已关 */ } }
    this.session.handleClose();
  }
}
