// 零区网关 WS 握手探针 (无凭证): 两组请求头对照, 抓响应头原文 + Accept 对比
// 每组握手成功后发 FIRST_KEY 等 salt 帧验证帧层, 随即断开。不登录。
import { RawWS } from "../src/ws_raw.mjs";
import * as C from "../src/codec.mjs";

const sleep = ms => new Promise(r => setTimeout(r, ms));
const variants = (process.argv[2] ?? "browser,minimal").split(",");
const out = [];
for (const variant of variants) {
  const ws = new RawWS();
  const frames = [], messages = [];
  let closeInfo = null;
  ws.onFrame = f => frames.push({ opcode: f.opcode, fin: f.fin, rsv1: f.rsv1, masked: f.masked, len: f.payload.length });
  ws.onMessage = (op, payload, metas) => messages.push({ opcode: op, len: payload.length, hex: payload.toString("hex"), wsFrames: metas.length });
  ws.onClose = info => { closeInfo = info; };
  try {
    const hs = await ws.connect({ host: "127.0.0.1", port: 9001, variant });
    let saltWait = null;
    if (/^HTTP\/1\.1 101/.test(hs.statusLine)) {
      ws.sendBinary(C.encodeFirstKey());
      await sleep(3000);
      saltWait = { messages: messages.length };
    }
    out.push({ variant, handshake: hs, frames, messages, saltWait, closeInfo });
  } catch (e) {
    out.push({ variant, error: String(e), frames, messages, closeInfo });
  }
  ws.close();
  await sleep(3000); // 间隔拉开, 不高频重试网关
}
console.log(JSON.stringify(out, null, 1));
