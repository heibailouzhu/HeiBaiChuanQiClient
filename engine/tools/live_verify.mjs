// 零区 live 连接实测 (楼主 2026-12-25 批准; 只连零区网关 9001,
// 在服务器本地运行)。登录->进图->逐系统只读查询核对真实字节
// (frameStats 对齐统计) -> 移动 -> 石墓打怪 -> 断开。
// 禁止动作类请求: 用/丢物品、穿脱、领奖、交易、行会操作、
// 花费货币、发聊天、改设置、跨服申请、祝福、强化、锻造操作。
// token 从 TOKEN_FILE 读取, 不打印、不落输出; 输出只有计数与
// 统计, 无账号/角色名。用法 (服务器 node 容器 --network host):
//   ACCOUNT=.. TOKEN_FILE=/work/.token CONFIG_FILE=/path/config.xml \
//   OUT_FILE=/work/live.json node tools/live_verify.mjs
import fs from "node:fs";
import { RawWS } from "../src/ws_raw.mjs";
import { GameSession } from "../src/session.mjs";
import { PROP } from "../src/entity.mjs";
import { parseConfigPackage }
  from "../src/config_package.mjs";

const HOST = process.env.HOST || "127.0.0.1";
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
const PF_ID = Number(process.env.PF_ID || 10004);
const sleep = (ms) =>
  new Promise((r) => setTimeout(r, ms));

const result = {
  when: new Date().toISOString(),
  queries: [], events: {},
  phases: {},
};
const ws = new RawWS();
let closed = false;
const session = new GameSession({
  send: (bytes) => ws.sendBinary(Buffer.from(bytes)),
  onEvent: (ev) => {
    if (!ev?.type) return;
    result.events[ev.type] =
      (result.events[ev.type] ?? 0) + 1;
    if (ev.type === "decode-error")
      (result.decodeErrorEvents ??= [])
        .push({ sys: ev.sys, msg: ev.msg,
                error: ev.error });
    if (ev.type === "pos-correct")
      result.posCorrects =
        (result.posCorrects ?? 0) + 1;
  },
});
let roleListFrame = null;
ws.onMessage = (opcode, payload) => {
  const b = Buffer.from(payload);
  if (b.length > 4 && b[2] === 255 && b[3] === 2)
    roleListFrame = b;
  try { session.handleFrame(payload); }
  catch (e) {
    (result.frameExceptions ??= [])
      .push(String(e.message || e));
  }
};
ws.onClose = () => {
  closed = true;
  session.handleClose();
};

// 配置表注入 (activity/platform 等按配置分支解码)
if (process.env.CONFIG_FILE) {
  const pkg = await parseConfigPackage(
    fs.readFileSync(process.env.CONFIG_FILE));
  const t = pkg.tables;
  for (const m of [
    "setActivityTables", "setTitleTables",
    "setFashionTables", "setSoldierSoulTables",
    "setAchievementTables", "setShopTables",
    "setCircleTables", "setBlessTables",
    "setStrengthenTables", "setBossTables",
    "setGhostTables", "setWarehouseTables",
    "setGlobalTables", "setFubenTables",
    "setDropTables", "setPrivateDealsTables",
    "setSettingTables", "setForgeTables",
    "setTradeLineTables", "setPetSettingTables",
  ]) session[m](t);
  result.configTables = pkg.tableCount ?? null;
}
result.pfKey = session.setPlatform4366(PF_ID);

const statsSnapshot = () => Object.fromEntries(
  [...session.frameStats.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => [k, { ...v }]));

await ws.connect({ host: HOST, port: PORT,
                   variant: "browser" });
session.connect(ACCOUNT, token, 1);
const tickTimer = setInterval(
  () => session.tick(), 500);
const waitFor = async (fn, ms, what) => {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    if (fn()) return true;
    if (closed) break;
    await sleep(100);
  }
  result.timeouts = [...(result.timeouts ?? []), what];
  return false;
};

await waitFor(() => session.state === "roles",
  10000, "roles");
result.roles = session.roles.length;
if (session.state !== "roles") {
  result.fatal = `state=${session.state} ` +
    `loginError=${session.loginError}`;
  clearInterval(tickTimer);
  try { ws.close(); } catch {}
  fs.writeFileSync(process.env.OUT_FILE,
    JSON.stringify(result, null, 1));
  console.log(JSON.stringify(result));
  process.exit(3);
}
session.enterGame();
await waitFor(() => session.state === "in-game" &&
  session.self, 15000, "in-game");
await sleep(4000); // 进图洪峰收尾
const self = session.self;
result.init = {
  state: session.state,
  map: session.map && {
    mapID: session.map.mapID,
    mapFile: session.map.mapFile,
    fubenID: session.map.fubenID,
  },
  self: self && {
    pos: session.selfPos,
    job: self.props.get(PROP.AP_JOB),
    level: self.props.get(PROP.AP_LEVEL),
    hp: self.props.get(PROP.AP_HP),
    maxHp: self.props.get(PROP.AP_MAX_HP),
  },
  skills: session.skills.map((s) => ({
    id: s.skillId, level: s.level,
    isOpen: s.isOpen })),
  entities: Object.fromEntries(
    [...session.store.entities.values()]
      .reduce((m, e) => m.set(e.kind,
        (m.get(e.kind) ?? 0) + 1), new Map())),
};
result.phases.init = statsSnapshot();
console.error("init done", result.init.state,
  JSON.stringify(result.init.map));

// ---- 逐系统只读查询 ----
const q = async (label, fn) => {
  try {
    fn();
    result.queries.push({ label, ok: true });
  } catch (e) {
    result.queries.push({ label, ok: false,
      error: String(e.message || e) });
  }
  await sleep(220);
};
const roleId = session.roles[0]?.id;
// 255/2 脱敏转储 (查尾部结构; 账号/token/角色名等长抹 X)
if (roleListFrame) {
  const b = Buffer.from(roleListFrame);
  for (const s of [token, ACCOUNT,
                   session.roles[0]?.name,
                   session.roles[0]?.guildName]) {
    if (!s) continue;
    const t = Buffer.from(s, "utf8");
    let i = b.indexOf(t);
    while (i >= 0) {
      b.fill(0x58, i, i + t.length);
      i = b.indexOf(t, i + t.length);
    }
  }
  result.roleListFrame = {
    len: b.length, hex: b.toString("hex"),
    tail: session.roleListTail };
}
await q("skill.requestSkills",
  () => session.requestSkills());
await q("bag.requestBag", () => session.requestBag());
await q("equip.requestEquip",
  () => session.requestEquip());
if (roleId != null)
  await q("equip.requestOtherPlayer(self)",
    () => session.requestOtherPlayer(roleId));
await q("task.requestTasks",
  () => session.requestTasks());
await q("team.requestTeam",
  () => session.requestTeam());
await q("team.requestTeamState",
  () => session.requestTeamState());
await q("team.requestNearTeams",
  () => session.requestNearTeams());
for (const m of ["requestGuildInfo",
  "requestGuildMembers", "requestGuildList",
  "requestGuildApplications", "requestGuildBuilds",
  "requestGuildDonateNums", "requestGuildWarList",
  "requestGuildLog"])
  await q(`guild.${m}`, () => session[m]());
await q("activity.requestActivitySecretScores",
  () => session.requestActivitySecretScores());
const actIds = [...(session.activity.activities
  ?.keys?.() ?? [])].slice(0, 3);
for (const id of actIds)
  await q(`activity.requestActivity(${id})`,
    () => session.requestActivity(id));
for (const type of [1, 2, 3])
  await q(`friend.requestFriendList(${type})`,
    () => session.requestFriendList(type));
await q("friend.requestFriendReport",
  () => session.requestFriendReport());
await q("title.requestTitles",
  () => session.requestTitles());
await q("title.requestCustomTitles",
  () => session.requestCustomTitles());
await q("fashion.requestFashions",
  () => session.requestFashions());
await q("soul.requestSoldierSouls",
  () => session.requestSoldierSouls());
for (let page = 1; page <= 5; page++)
  await q(`achievement.requestAchievementList(${page})`,
    () => session.requestAchievementList(page));
await q("achievement.requestAchievementRedDots",
  () => session.requestAchievementRedDots());
await q("achievement.requestMedalData",
  () => session.requestMedalData());
for (let type = 1; type <= 5; type++)
  await q(`shop.requestShopList(${type},1)`,
    () => session.requestShopList(type, 1));
await q("circle.requestExchangeList",
  () => session.requestExchangeList());
for (let type = 1; type <= 5; type++)
  await q(`strengthen.requestStrengthenInit(${type})`,
    () => session.requestStrengthenInit(type));
await q("boss.requestBossList",
  () => session.requestBossList());
await q("ghost.requestGhostList",
  () => session.requestGhostList());
await q("warehouse.requestWarehouseList",
  () => session.requestWarehouseList());
await q("global.requestNearPlayers",
  () => session.requestNearPlayers());
await q("global.requestRoleCircleCounts",
  () => session.requestRoleCircleCounts());
await q("global.requestRankList(1,10)",
  () => session.requestRankList(1, 10));
await q("global.requestShabakInfo",
  () => session.requestShabakInfo());
await q("global.requestCumulativeOnline",
  () => session.requestCumulativeOnline());
await q("global.requestGuildRank",
  () => session.requestGuildRank());
await q("global.requestCashCow",
  () => session.requestCashCow());
await q("global.requestQQGiftInfo",
  () => session.requestQQGiftInfo());
await q("forge.requestForgeProbability",
  () => session.requestForgeProbability());
await q("forge.requestForgeRecycleList",
  () => session.requestForgeRecycleList());
await q("tradeline.requestTradeBuyList",
  () => session.requestTradeBuyList());
await q("tradeline.requestTradeSellingList",
  () => session.requestTradeSellingList());
await q("tradeline.requestTradeReceiveList",
  () => session.requestTradeReceiveList());
await q("pet.requestPetList",
  () => session.requestPetList());
await q("setting.requestShortcutKeys",
  () => session.requestShortcutKeys());
await q("chat.requestKfNotices",
  () => session.requestKfNotices());
await q("platform.requestPlatform4366Query(pf4366)",
  () => session.requestPlatform4366Query());
await q("warehouse.requestWarehouseList(retry)",
  () => session.requestWarehouseList());
// 平台多渠道查询 (只读; 本部署非渠道服预期无回包)
for (const pf of [10021, 10006, 10014]) {
  await q(`platform.query(pf=${pf})`, () => {
    session.setPlatform4366(pf);
    session.requestPlatform4366Query();
  });
}
session.setPlatform4366(PF_ID);
await sleep(2500);
result.skillsAfter = session.skills.map((s) => ({
  id: s.skillId, level: s.level, isOpen: s.isOpen }));
result.phases.queries = statsSnapshot();
result.decodeErrorsAfterQueries =
  session.decodeErrors;
result.unknownAfterQueries =
  session.store.unknownCount;
if (process.env.OUT_FILE)
  fs.writeFileSync(process.env.OUT_FILE,
    JSON.stringify(result,
      (k, v) => typeof v === "bigint"
        ? String(v) : v, 1));
console.error("queries done");

// ---- 移动: 小圈走位 ----
const posBefore = { ...session.selfPos };
for (const dir of [2, 4, 6, 0]) {
  try { session.move(dir); } catch {}
  await sleep(450);
}
await sleep(800);
result.move = { before: posBefore,
  after: { ...session.selfPos },
  posCorrects: result.posCorrects ?? 0 };

// ---- 战斗: 最近怪普攻锁定, 试一个已学技能 ----
const monsters = () =>
  [...session.store.entities.values()]
    .filter((e) => e.kind === "monster" && !e.dead);
const selfPos = () => session.selfPos;
const nearest = () => {
  const p = selfPos();
  return monsters().map((e) => ({ e,
    d: Math.max(
      Math.abs(e.props.get(PROP.AP_X) - p.x),
      Math.abs(e.props.get(PROP.AP_Y) - p.y)) }))
    .sort((a, b) => a.d - b.d)[0] ?? null;
};
const dirOf = (dx, dy) =>
  ({ "0,-1": 0, "1,-1": 1, "1,0": 2, "1,1": 3,
     "0,1": 4, "-1,1": 5, "-1,0": 6,
     "-1,-1": 7 })[`${Math.sign(dx)},${Math.sign(dy)}`]
  ?? 4;
let kills = 0, skillTried = null;
const combatDeadline = Date.now() + 90000;
const blocked = new Set();
while (Date.now() < combatDeadline && kills < 2
       && !closed) {
  const p = selfPos(), s = session.self;
  if (!p || !s) break;
  const hp = s.props.get(PROP.AP_HP);
  const maxHp = s.props.get(PROP.AP_MAX_HP);
  if (maxHp && hp / maxHp < 0.3) {
    result.combatStop = "self-hp-low"; break;
  }
  const near = nearest();
  if (!near) { await sleep(1000); continue; }
  const { e: target, d } = near;
  if (d > 1) {
    const tx = target.props.get(PROP.AP_X);
    const ty = target.props.get(PROP.AP_Y);
    const cands = [];
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++) {
        if (!dx && !dy) continue;
        cands.push({ dx, dy,
          d: Math.max(Math.abs(tx - p.x - dx),
                      Math.abs(ty - p.y - dy)) });
      }
    cands.sort((a, b) => a.d - b.d);
    const step = cands.find((c) =>
      !blocked.has(`${p.x + c.dx},${p.y + c.dy}`))
      ?? cands[0];
    const before = `${p.x},${p.y}`;
    try { session.move(dirOf(step.dx, step.dy)); }
    catch { break; }
    await sleep(420);
    const now = selfPos();
    if (now && `${now.x},${now.y}` === before)
      blocked.add(`${p.x + step.dx},${p.y + step.dy}`);
    else blocked.clear();
    continue;
  }
  if (!skillTried) {
    const learned = session.skills
      .filter((x) => x.isOpen && x.skillId > 0)
      .map((x) => x.skillId);
    if (learned.length) {
      skillTried = learned[0];
      try {
        session.useSkill(skillTried, target.recog);
      } catch (e) {
        result.skillError = String(e.message || e);
      }
      await sleep(1600);
    } else skillTried = 0;
  }
  try { session.lockTarget(target.recog); }
  catch { break; }
  await sleep(1100);
  if (target.dead || !session.store.get(target.recog)) {
    kills++;
    await sleep(1200);
  }
}
await sleep(3000); // 掉落/经验收尾下发
result.combat = { kills, skillTried,
  stop: result.combatStop ?? null,
  selfHpEnd: session.self?.props.get(PROP.AP_HP),
  dropsSeen: session.drop?.drops?.size ?? null };
result.phases.final = statsSnapshot();
result.decodeErrors = session.decodeErrors;
result.unknownCount = session.store.unknownCount;
result.storeSizes = {
  bagItems: session.bag.bySeries.size,
  equipLoaded: session.equip.loaded,
  equipItems: session.equip.equips.length +
    session.equip.suitEquips.length,
  otherPlayerViewed: !!session.equip.other,
  tasks: session.tasks.byId.size,
  teamMembers: session.team.members.length,
  hasGuild: !!session.guild.info,
  guildMembers: session.guild.members.length,
  guildList: session.guild.guildList.length,
  activities: session.activity.activities.size,
  friends: session.friends.friends.length,
  mails: session.mail.mails.size,
  titles: session.titles.title.length,
  customTitles: session.titles.custom.length,
  fashions: session.fashions.dic.size,
  souls: session.soldierSouls.dic.size,
  shopItems: session.shop.shopList.length,
  bossEntries:
    Object.keys(session.boss.bossList ?? {}).length,
  bossDroppedNoConfig:
    session.boss.droppedNoConfig ?? null,
  ghostLoaded: session.ghost.loaded ?? null,
  warehousePages: session.warehouse.pages
    .map((p) => p?.length ?? 0),
  nearPlayers:
    session.globalData.nearPlayerList.length,
  openDay: session.globalData.sectionOpenDay,
  tradeBuyBuckets: session.tradeLine.itemInfo
    .map((b) => b?.length ?? 0),
  tradeSelling: session.tradeLine.selling.length,
  tradeReceive: session.tradeLine.receive.length,
  petNum: session.petSetting.petNum,
  platformLoaded: session.platform4366.loaded,
};
clearInterval(tickTimer);
try { ws.close(); } catch {}
await sleep(500);
result.closedByUs = true;
const out = JSON.stringify(result,
  (k, v) => typeof v === "bigint" ? String(v) : v, 1);
if (process.env.OUT_FILE)
  fs.writeFileSync(process.env.OUT_FILE, out);
console.log(JSON.stringify({
  init: result.init, move: result.move,
  combat: result.combat,
  decodeErrors: result.decodeErrors,
  unknownCount: result.unknownCount,
  queriesFailed: result.queries.filter((x) => !x.ok),
  storeSizes: result.storeSizes,
}, null, 1));
