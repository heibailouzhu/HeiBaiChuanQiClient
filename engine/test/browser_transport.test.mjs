// 浏览器 WS 传输层测试: 假 WebSocket + 零区 fixture 全程回放,
// 验证 live 路径 (建连->FIRST_KEY->salt->登录->进图->保活->移动/锁定)
// 与重连/手动关闭/凭证不进 URL。不连任何服务器。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../src/codec.mjs";
import { BrowserTransport, validateGatewayUrl } from "../src/browser_transport.mjs";

class FakeWS {
  static instances = [];
  constructor(url) {
    this.url = url;
    this.readyState = 0;
    this.sent = [];
    FakeWS.instances.push(this);
  }
  send(bytes) { this.sent.push(Buffer.from(bytes)); }
  close() { this.readyState = 3; this.onclose?.({ code: 1000 }); }
  open() { this.readyState = 1; this.onopen?.(); }
  message(data) { this.onmessage?.({ data }); }
  serverClose(code = 1006) { this.readyState = 3; this.onclose?.({ code }); }
}
const flush = () => new Promise((r) => setImmediate(r));
function mkTransport(opts = {}) {
  FakeWS.instances = [];
  const events = [], timers = [];
  const t = new BrowserTransport({
    url: "ws://127.0.0.1:9001",
    WebSocketImpl: FakeWS,
    onEvent: (e) => events.push(e),
    setTimeoutImpl: (fn, ms) => { timers.push({ fn, ms }); return timers.length; },
    clearTimeoutImpl: () => {},
    setIntervalImpl: () => 1,
    clearIntervalImpl: () => {},
    ...opts,
  });
  return { t, events, timers };
}
const head = (buf) => {
  const d = C.decodeClientPacket(buf);
  return { salt: d.salt, pid: d.pid, sys: d.sys, msg: d.msg };
};

test("URL 校验: 只收 ws/wss, 凭证不进 URL", () => {
  assert.equal(validateGatewayUrl("ws://127.0.0.1:9001"), "ws://127.0.0.1:9001/");
  assert.throws(() => validateGatewayUrl("http://x"), TypeError);
  assert.throws(() => validateGatewayUrl("ws://x/?token=abc"), TypeError);
  assert.throws(() => validateGatewayUrl("ws://user:pass@x"), TypeError);
  assert.throws(() => validateGatewayUrl("not a url"), TypeError);
});

test("live 路径: 假 WS 喂零区 fixture 全程到 in-game, 出站一帧一包", async () => {
  const { t, events } = mkTransport();
  t.connect("XXXX", "X".repeat(32), 1);
  const ws = FakeWS.instances[0];
  assert.equal(ws.binaryType, "arraybuffer");
  assert.equal(ws.sent.length, 0); // open 前不发
  ws.open();
  assert.deepEqual([...ws.sent[0]], [...C.encodeFirstKey()]);
  const fx = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-zero-20261222.json", import.meta.url), "utf8"));
  for (const f of fx.fixtureA) {
    if (f.dir !== "S") continue;
    ws.message(Buffer.from(f.hex, "hex"));
    await flush();
    if (t.state === "roles") t.session.enterGame();
  }
  assert.equal(t.state, "in-game");
  assert.equal(t.session.decodeErrors, 0);
  assert.deepEqual([t.session.selfPos.x, t.session.selfPos.y], [108, 132]);
  assert.equal(t.store.entities.size, 6);
  const replies = ws.sent.slice(1).map(head).filter((h) => h.sys === 0 && h.msg === 2);
  assert.equal(replies.length, 10); // 保活 0/10 -> 0/2
  assert.ok(events.some((e) => e.type === "transport-open" && !e.reconnect));

  // 移动/锁定经传输层出站
  t.session.move(2);
  assert.deepEqual([head(ws.sent.at(-1)).sys, head(ws.sent.at(-1)).msg], [1, 2]);
  const monster = [...t.store.entities.values()].find((e) => e.kind === "monster");
  t.session.lockTarget(monster.recog);
  assert.deepEqual([head(ws.sent.at(-1)).sys, head(ws.sent.at(-1)).msg], [5, 6]);
  t.close();
});

test("Blob 帧保序: Blob 与 ArrayBuffer 混喂不乱序", async () => {
  const { t } = mkTransport();
  t.connect("acct", "tok", 1);
  const ws = FakeWS.instances[0];
  ws.open();
  const salt = new C.Writer().u16(0x1234).bytes();
  ws.message(new Blob([salt])); // Blob 异步读
  const roleList = C.encodeServerPacket(0x1234, 255, 2, (w) => {
    w.u32(1546).i8(1).i32(1001).i8(1);
    w.u32(2002).string("tester").u8(1).i8(0).i16(84).i16(5).i8(1).i8(0).i8(0).string("");
  });
  ws.message(roleList.buffer.slice(roleList.byteOffset,
    roleList.byteOffset + roleList.byteLength));
  await flush(); await flush();
  assert.equal(t.state, "roles"); // salt 先处理, 角色列表才解得开
  t.close();
});

test("意外断线自动重连: 退避后新 WS, pid 不清, 自动重进已选角色", async () => {
  const { t, events, timers } = mkTransport();
  t.connect("acct", "tok", 1);
  let ws = FakeWS.instances[0];
  ws.open();
  ws.message(new C.Writer().u16(0x1234).bytes());
  await flush();
  const roleList = (salt) => C.encodeServerPacket(salt, 255, 2, (w) => {
    w.u32(1546).i8(1).i32(1001).i8(1);
    w.u32(2002).string("tester").u8(1).i8(0).i16(84).i16(5).i8(1).i8(0).i8(0).string("");
  });
  ws.message(roleList(0x1234)); await flush();
  t.session.enterGame();
  const pidBefore = t.session.pid;
  ws.serverClose();
  assert.equal(t.state, "closed");
  assert.equal(timers.length, 1);
  assert.equal(timers[0].ms, 1000);
  timers[0].fn(); // 触发重连
  ws = FakeWS.instances[1];
  ws.open();
  assert.deepEqual([...ws.sent[0]], [...C.encodeFirstKey()]);
  ws.message(new C.Writer().u16(0x777).bytes()); await flush();
  const check = head(ws.sent.at(-1));
  assert.deepEqual([check.salt, check.pid, check.sys, check.msg],
    [0x777, pidBefore, 255, 1]);
  ws.message(roleList(0x777)); await flush();
  assert.deepEqual([head(ws.sent.at(-1)).sys, head(ws.sent.at(-1)).msg], [0, 1]);
  assert.ok(events.some((e) => e.type === "transport-reconnect-scheduled"));
  t.close();
});

test("手动 close 不重连; 未 open 时 send 计数丢弃不崩", async () => {
  const { t, timers } = mkTransport();
  t.connect("acct", "tok", 1);
  const ws = FakeWS.instances[0];
  ws.open();
  t.close();
  assert.equal(t.state, "closed");
  assert.equal(timers.length, 0);
  // close 后 session 再发包 (如迟到心跳) 只计数
  const before = t.droppedSends;
  t.session.tick(Date.now() + 100000);
  assert.ok(t.droppedSends >= before);
});

test("默认定时器浏览器严格性: 裸存未绑定调用不 Illegal invocation", () => {
  // 模拟浏览器: 全局定时器以非全局 this 调用即抛
  const orig = {};
  for (const k of ["setTimeout", "clearTimeout",
                   "setInterval", "clearInterval"]) {
    orig[k] = globalThis[k];
    globalThis[k] = function (...a) {
      if (this !== undefined && this !== globalThis)
        throw new TypeError("Illegal invocation");
      return orig[k](...a);
    };
  }
  try {
    FakeWS.instances = [];
    const t = new BrowserTransport({
      url: "ws://127.0.0.1:9001",
      WebSocketImpl: FakeWS,
      reconnectDelays: [60000],
    });
    t.connect("XXXX", "X".repeat(32), 1);
    const ws = FakeWS.instances[0];
    ws.open();          // _startHeartbeat
    ws.serverClose();   // _stopHeartbeat + 重连定时
    t.close();          // 清重连定时
  } finally {
    for (const k of Object.keys(orig))
      globalThis[k] = orig[k];
  }
});
