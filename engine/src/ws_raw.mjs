// 裸 TCP WebSocket 客户端 (引擎实验室: 旧网关握手契约验证)
// 背景: Node 原生 WebSocket 连零区网关报 Incorrect hash in Sec-WebSocket-Accept,
// 浏览器却能进。手动 HTTP Upgrade 抓响应头原文, 判定网关 Accept 算法/必需头。
// 帧层: 客户端 masking、服务端帧解析 (分片重组/ping->pong/close/permessage-deflate 解压)。
import net from "node:net";
import crypto from "node:crypto";
import zlib from "node:zlib";

export const WS_GUID = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11";
export const expectedAccept = key =>
  crypto.createHash("sha1").update(key + WS_GUID).digest("base64");

// ---- 帧编码 (客户端 -> 服务端, 必须 mask) ----
export function encodeFrame(opcode, payload, { fin = true, maskKey = crypto.randomBytes(4) } = {}) {
  const len = payload.length;
  let head;
  if (len < 126) head = Buffer.alloc(2);
  else if (len < 65536) { head = Buffer.alloc(4); head.writeUInt16BE(len, 2); }
  else { head = Buffer.alloc(10); head.writeBigUInt64BE(BigInt(len), 2); }
  head[0] = (fin ? 0x80 : 0) | opcode;
  head[1] = 0x80 | (len < 126 ? len : len < 65536 ? 126 : 127);
  const masked = Buffer.alloc(len);
  for (let i = 0; i < len; i++) masked[i] = payload[i] ^ maskKey[i & 3];
  return Buffer.concat([head, maskKey, masked]);
}

// ---- 帧解析器 (增量, 服务端 -> 客户端) ----
// onFrame({fin, rsv1, opcode, payload, rawLen}) 收到完整帧 (未重组分片)
// onMessage(opcode, payload, frameMetas) 分片重组后的完整消息 (opcode 1/2)
// 控制帧 ping 自动回 pong (由 RawWS 处理, 解析器只上报)
export class FrameParser {
  constructor(onFrame, onMessage) {
    this.buf = Buffer.alloc(0);
    this.onFrame = onFrame; this.onMessage = onMessage;
    this.fragOpcode = null; this.fragParts = []; this.fragMetas = []; this.fragRsv1 = false;
  }
  push(chunk) {
    this.buf = this.buf.length ? Buffer.concat([this.buf, chunk]) : chunk;
    for (;;) {
      const f = this._tryParse();
      if (!f) return;
      this.onFrame?.(f);
      if (f.opcode === 0) { // continuation
        this.fragParts.push(f.payload); this.fragMetas.push(f);
        if (f.fin) {
          let payload = Buffer.concat(this.fragParts);
          if (this.fragRsv1) payload = inflateMessage(payload);
          this.onMessage?.(this.fragOpcode, payload, this.fragMetas);
          this.fragOpcode = null; this.fragParts = []; this.fragMetas = []; this.fragRsv1 = false;
        }
      } else if (f.opcode === 1 || f.opcode === 2) {
        if (f.fin) {
          const payload = f.rsv1 ? inflateMessage(f.payload) : f.payload;
          this.onMessage?.(f.opcode, payload, [f]);
        } else {
          this.fragOpcode = f.opcode; this.fragParts = [f.payload];
          this.fragMetas = [f]; this.fragRsv1 = f.rsv1;
        }
      }
      // 控制帧 (8/9/10) 只走 onFrame
    }
  }
  _tryParse() {
    const b = this.buf;
    if (b.length < 2) return null;
    const fin = !!(b[0] & 0x80), rsv1 = !!(b[0] & 0x40), opcode = b[0] & 0x0f;
    const masked = !!(b[1] & 0x80);
    let len = b[1] & 0x7f, off = 2;
    if (len === 126) { if (b.length < 4) return null; len = b.readUInt16BE(2); off = 4; }
    else if (len === 127) {
      if (b.length < 10) return null;
      const big = b.readBigUInt64BE(2);
      if (big > 64n * 1024n * 1024n) throw new Error("frame too large");
      len = Number(big); off = 10;
    }
    let maskKey = null;
    if (masked) { if (b.length < off + 4) return null; maskKey = b.subarray(off, off + 4); off += 4; }
    if (b.length < off + len) return null;
    let payload = Buffer.from(b.subarray(off, off + len));
    if (maskKey) for (let i = 0; i < payload.length; i++) payload[i] ^= maskKey[i & 3];
    const rawLen = off + len;
    this.buf = b.subarray(rawLen);
    return { fin, rsv1, opcode, masked, payload, rawLen };
  }
}

function inflateMessage(payload) {
  // permessage-deflate: 尾部补 00 00 FF FF 后 raw inflate
  return zlib.inflateRawSync(Buffer.concat([payload, Buffer.from([0, 0, 0xff, 0xff])]));
}

// ---- 握手请求构造 (两种头序对照) ----
export function buildHandshake({ host, port, path = "/", variant = "browser", key }) {
  const lines = variant === "browser"
    ? [
        `GET ${path} HTTP/1.1`,
        `Host: ${host}:${port}`,
        `Connection: Upgrade`,
        `Pragma: no-cache`,
        `Cache-Control: no-cache`,
        `User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36`,
        `Upgrade: websocket`,
        `Origin: http://${host}:18080`,
        `Sec-WebSocket-Version: 13`,
        `Accept-Encoding: gzip, deflate`,
        `Accept-Language: zh-CN,zh;q=0.9`,
        `Sec-WebSocket-Key: ${key}`,
        `Sec-WebSocket-Extensions: permessage-deflate; client_max_window_bits`,
      ]
    : variant === "node-like"
    ? [
        `GET ${path} HTTP/1.1`,
        `Host: ${host}:${port}`,
        `Connection: Upgrade`,
        `Upgrade: websocket`,
        `Sec-WebSocket-Version: 13`,
        `Sec-WebSocket-Key: ${key}`,
        `Sec-WebSocket-Extensions: permessage-deflate; client_max_window_bits`,
      ]
    : variant === "lowercase"
    ? [ // Node undici 原生头序+全小写头名 (复现 Incorrect hash)
        `GET ${path} HTTP/1.1`,
        `host: ${host}:${port}`,
        `connection: upgrade`,
        `upgrade: websocket`,
        `sec-websocket-key: ${key}`,
        `sec-websocket-version: 13`,
        `sec-websocket-extensions: permessage-deflate; client_max_window_bits`,
        `accept: */*`,
        `accept-language: *`,
        `sec-fetch-mode: websocket`,
        `user-agent: node`,
        `pragma: no-cache`,
        `cache-control: no-cache`,
        `accept-encoding: gzip, deflate`,
      ]
    : [ // minimal: 无 Origin 无 extensions
        `GET ${path} HTTP/1.1`,
        `Host: ${host}:${port}`,
        `Upgrade: websocket`,
        `Connection: Upgrade`,
        `Sec-WebSocket-Key: ${key}`,
        `Sec-WebSocket-Version: 13`,
      ];
  return lines.join("\r\n") + "\r\n\r\n";
}

export class RawWS {
  constructor() {
    this.onMessage = null; this.onClose = null; this.onFrame = null;
    this.handshake = null; this.closed = false;
  }
  connect({ host = "127.0.0.1", port = 9001, path = "/", variant = "browser", timeoutMs = 6000 } = {}) {
    return new Promise((resolve, reject) => {
      const key = crypto.randomBytes(16).toString("base64");
      const reqHead = buildHandshake({ host, port, path, variant, key });
      const sock = net.connect(port, host);
      this.sock = sock;
      let hsBuf = Buffer.alloc(0), hsDone = false;
      const timer = setTimeout(() => { sock.destroy(); reject(new Error("handshake timeout")); }, timeoutMs);
      this.parser = new FrameParser(
        f => {
          this.onFrame?.(f);
          if (f.opcode === 9) this._sendFrame(10, f.payload); // ping -> pong
          if (f.opcode === 8) {
            const code = f.payload.length >= 2 ? f.payload.readUInt16BE(0) : null;
            this._emitClose({ code, byServer: true });
          }
        },
        (opcode, payload, metas) => this.onMessage?.(opcode, payload, metas),
      );
      sock.on("error", err => { if (!hsDone) { clearTimeout(timer); reject(err); } this._emitClose({ error: String(err) }); });
      sock.on("close", () => this._emitClose({ tcpClose: true }));
      sock.on("connect", () => sock.write(reqHead));
      sock.on("data", chunk => {
        if (hsDone) { this.parser.push(chunk); return; }
        hsBuf = Buffer.concat([hsBuf, chunk]);
        const idx = hsBuf.indexOf("\r\n\r\n");
        if (idx < 0) {
          if (hsBuf.length > 16384) { clearTimeout(timer); sock.destroy(); reject(new Error("handshake head too large")); }
          return;
        }
        clearTimeout(timer);
        hsDone = true;
        const respHead = hsBuf.subarray(0, idx).toString("latin1");
        const rest = hsBuf.subarray(idx + 4);
        const lines = respHead.split("\r\n");
        const headers = {};
        for (const line of lines.slice(1)) {
          const i = line.indexOf(":");
          if (i > 0) headers[line.slice(0, i).trim().toLowerCase()] = line.slice(i + 1).trim();
        }
        const actual = headers["sec-websocket-accept"] ?? null;
        const expected = expectedAccept(key);
        this.handshake = {
          variant, key, requestHead: reqHead, responseHead: respHead,
          statusLine: lines[0], headers,
          expectedAccept: expected, actualAccept: actual,
          acceptMatch: actual === expected,
          leftoverBytes: rest.length,
        };
        resolve(this.handshake);
        if (rest.length) this.parser.push(rest);
      });
    });
  }
  _emitClose(info) {
    if (this.closed) return;
    this.closed = true;
    this.onClose?.(info);
  }
  _sendFrame(opcode, payload) {
    if (this.sock && !this.sock.destroyed) this.sock.write(encodeFrame(opcode, Buffer.from(payload)));
  }
  sendBinary(bytes) { this._sendFrame(2, bytes); }
  close() {
    try { this._sendFrame(8, Buffer.alloc(0)); } catch {}
    setTimeout(() => { try { this.sock?.destroy(); } catch {} }, 200).unref?.();
    this._emitClose({ byClient: true });
  }
}
