// 零区 live 移动步频探针 (楼主常驻授权, 只连零区网关 9001,
// 在服务器本地运行)。验证旧客户端 SAM_WALK/RUN_TIME=750ms
// 步频: 跑东 3 步 + 走西 2 步 + 跑西 2 步回到起点附近,
// 数 0/8 位置纠正与 0/24 动作确认, 核最终坐标与乐观预期。
// 只移动, 不战斗/不动资产。token 从 TOKEN_FILE 读, 不打印;
// 输出只有坐标/计数, 无账号/角色名。
//   ACCOUNT=.. TOKEN_FILE=/work/.token node tools/live_move_probe.mjs
import fs from "node:fs";
import { RawWS } from "../src/ws_raw.mjs";
import { GameSession } from "../src/session.mjs";
import { MOVE_TIME_MS } from "../src/entity_view.mjs";
import { PROP } from "../src/entity.mjs";

const PORT = Number(process.env.PORT || 9001);
if (PORT !== 9001) {
  console.error("refuse: only zero-zone gateway 9001");
  process.exit(2);
}
const ACCOUNT = process.env.ACCOUNT;
const token = fs.readFileSync(
  process.env.TOKEN_FILE, "utf8").trim();
if (!ACCOUNT || token.length !== 32) {
  console.error("account/token unexpected");
  process.exit(2);
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const ws = new RawWS();
let closed = false;
const counts = { posCorrect: 0, actionAck: [], frames: 0 };
const session = new GameSession({
  send: (b) => ws.sendBinary(Buffer.from(b)),
  onEvent: (ev) => {
    if (ev?.type === "pos-correct") counts.posCorrect++;
    if (ev?.type === "action-ack")
      counts.actionAck.push({ flag: ev.flag, code: ev.code });
  },
});
ws.onMessage = (op, payload) => {
  counts.frames++;
  try { session.handleFrame(payload); } catch {}
};
ws.onClose = () => { closed = true; session.handleClose(); };

await ws.connect({ host: "127.0.0.1", port: PORT, variant: "browser" });
session.connect(ACCOUNT, token, 1);
const tick = setInterval(() => session.tick(), 500);
const waitFor = async (fn, ms) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms && !closed) {
    if (fn()) return true;
    await sleep(100);
  }
  return fn();
};

const out = { moveTimeMs: MOVE_TIME_MS };
out.rolesOk = await waitFor(() => session.state === "roles", 10000);
if (out.rolesOk) {
  session.enterGame();
  out.inGame = await waitFor(
    () => session.state === "in-game" && session.self, 15000);
  await sleep(3000); // 进图洪峰落定
  out.map = session.map?.mapFile ?? null;
  out.start = session.selfPos;
  // dir: 2=东 6=西 (DIR_VECTORS 0=北起顺时针)
  const plan = [
    { dir: 2, run: true }, { dir: 2, run: true }, { dir: 2, run: true },
    { dir: 6, run: false }, { dir: 6, run: false },
    { dir: 6, run: true }, { dir: 6, run: true },
  ];
  out.steps = [];
  for (const step of plan) {
    const t0 = Date.now();
    const from = session.selfPos;
    // 路径周边实体 (只坐标, 无名字): 定性拒绝是障碍占用
    // 还是步频/协议问题 (2026-12-26 首跑向西跑两步被拒)。
    const near = [...session.store.entities.values()]
      .filter((e) => e !== session.self)
      .map((e) => ({ x: e.props.get(PROP.AP_X),
                     y: e.props.get(PROP.AP_Y) }))
      .filter((p) => Math.abs(p.x - from.x) <= 3 &&
                     Math.abs(p.y - from.y) <= 3);
    const ackBefore = counts.actionAck.length;
    const corrBefore = counts.posCorrect;
    const to = session.move(step.dir, { run: step.run });
    await sleep(Math.max(0, MOVE_TIME_MS - (Date.now() - t0)));
    out.steps.push({ ...step, from, to, near,
      ack: counts.actionAck.slice(ackBefore),
      correct: counts.posCorrect - corrBefore,
      posAfter: session.selfPos });
  }
  await sleep(2000); // 等末步确认/纠正落定
  out.end = session.selfPos;
  out.expected = out.steps.at(-1).to;
  out.posCorrect = counts.posCorrect;
  out.actionAck = counts.actionAck;
  out.frames = counts.frames;
  out.decodeErrors = session.decodeErrors;
  out.unknownCount = session.store.unknownCount;
}
clearInterval(tick);
try { ws.close(); } catch {}
await sleep(600);
console.log(JSON.stringify(out, null, 1));
