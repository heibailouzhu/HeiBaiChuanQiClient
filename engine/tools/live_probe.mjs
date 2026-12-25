// 零区 live 最小探针 (楼主常驻授权, 只连零区网关 9001,
// 在服务器本地运行)。两轮登录比对 255/2 tail 恒定性;
// 第二轮进图后只读查仓库 23/1 长等回包 + 自身 VIP/仓库格
// 属性 (定性无回包是否与特权条件有关)。不移动/不战斗/
// 不做任何动作类请求。token 从 TOKEN_FILE 读, 不打印;
// 输出只有计数/字节尾/属性值, 无账号/角色名。
//   ACCOUNT=.. TOKEN_FILE=/work/.token node tools/live_probe.mjs
import fs from "node:fs";
import { RawWS } from "../src/ws_raw.mjs";
import { GameSession } from "../src/session.mjs";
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

async function round(enter) {
  const ws = new RawWS();
  let closed = false;
  const frames = [];
  const session = new GameSession({
    send: (b) => ws.sendBinary(Buffer.from(b)),
    onEvent: () => {},
  });
  ws.onMessage = (op, payload) => {
    const b = Buffer.from(payload);
    if (b.length >= 4) frames.push(`${b[2]}/${b[3]}`);
    try { session.handleFrame(payload); } catch {}
  };
  ws.onClose = () => { closed = true; session.handleClose(); };
  await ws.connect({ host: "127.0.0.1", port: PORT,
                     variant: "browser" });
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
  const out = {};
  out.rolesOk = await waitFor(
    () => session.state === "roles", 10000);
  out.roles = session.roles.length;
  out.tail = session.roleListTail;
  if (enter && out.rolesOk) {
    session.enterGame();
    out.inGame = await waitFor(
      () => session.state === "in-game" && session.self,
      15000);
    await sleep(4000);
    const p = session.self?.props;
    out.self = p && {
      level: p.get(PROP.AP_LEVEL),
      vipType: p.get(PROP.AP_VIP_TYPE),
      vipGrade: p.get(PROP.AP_ACTOR_VIP_GRADE),
      storageGrid: p.get(PROP.AP_STORAGE_GRID_COUNT),
      bagGrid: p.get(PROP.AP_BAG_GRID_COUNT),
    };
    out.map = session.map?.mapFile ?? null;
    const before = frames.length;
    try { session.requestWarehouseList(); out.whSent = true; }
    catch (e) { out.whSent = String(e.message || e); }
    await sleep(6000); // 长等: 排除回包慢
    out.whFrames = frames.slice(before)
      .filter((f) => f.startsWith("23/"));
    out.whLoaded = session.warehouse.loaded;
    out.whPages = session.warehouse.pages
      .map((x) => x?.length ?? 0);
    out.framesTotal = frames.length;
    out.decodeErrors = session.decodeErrors;
    out.unknownCount = session.store.unknownCount;
    out.frameStats23 = [...session.frameStats.entries()]
      .filter(([k]) => k.startsWith("23/"));
  }
  clearInterval(tick);
  try { ws.close(); } catch {}
  await sleep(600);
  return out;
}

const rounds = Number(process.env.ROUNDS || 2);
const enterLast = process.env.ENTER !== "0";
const outs = [];
for (let i = 0; i < rounds; i++) {
  if (i) await sleep(1500);
  const r = await round(enterLast && i === rounds - 1);
  // 长 tail 只报长度/前 64B, 避免刷屏与带出名字段
  outs.push({ ...r, tailLen: r.tail?.length ?? null,
    tailHead: r.tail?.slice(0, 64) ?? null,
    tail: undefined });
}
console.log(JSON.stringify({
  when: new Date().toISOString(), rounds: outs,
  tailLens: outs.map((o) => o.tailLen),
}, null, 1));
