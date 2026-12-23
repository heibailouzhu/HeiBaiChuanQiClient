// 零区战斗抓包验证 (楼主 2026-12-23 批准; 只连 127.0.0.1:9001 零区网关, 在服务器本地运行)
// 无头登录进图 -> 走到最近怪物旁 -> 普攻/技能打怪, 记录战斗下发与自己攻击请求形状,
// 并用 entity.mjs/combat.mjs 逐包解码校验恰好读完。token 从 TOKEN_FILE 读取,
// 不打印、不落 fixture (等长 scrub)。用法 (服务器 node:22 容器 --network host):
//   TOKEN_FILE=/work/.token OUT_FILE=/work/combat.json node tools/capture_combat.mjs
import fs from "node:fs";
import * as C from "../src/codec.mjs";
import { RawWS } from "../src/ws_raw.mjs";
import { EntityStore, PROP } from "../src/entity.mjs";
import { applyCombat } from "../src/combat.mjs";

const ACCOUNT = process.env.ACCOUNT || "YOUR_ACCOUNT";
const token = fs.readFileSync(process.env.TOKEN_FILE, "utf8").trim();
if (token.length !== 32) { console.error("token length unexpected"); process.exit(2); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const secrets = [token, ACCOUNT];
function scrubHex(buf) {
  const b = Buffer.from(buf);
  for (const s of secrets) {
    if (!s) continue;
    const t = Buffer.from(s, "utf8");
    let i = b.indexOf(t);
    while (i >= 0) { b.fill(0x58, i, i + t.length); i = b.indexOf(t, i + t.length); }
  }
  return b.toString("hex");
}
const dirOf = (dx, dy) =>
  ({ "0,-1": 0, "1,-1": 1, "1,0": 2, "1,1": 3, "0,1": 4, "-1,1": 5, "-1,0": 6, "-1,-1": 7 })[`${Math.sign(dx)},${Math.sign(dy)}`] ?? 4;

const store = new EntityStore();
const frames = [];       // 全部帧 (scrub 后 hex)
const decodeChecks = []; // 战斗/实体/技能包解码校验
const events = [];       // 战斗事件摘要
const counts = {};
let skills = [], mapInfo = null, selfNameAdded = false;
let pid = 0, salt = null, closed = false;
const t0 = Date.now();

const ws = new RawWS();
ws.onMessage = (opcode, payload) => {
  const buf = Buffer.from(payload);
  if (salt === null) { salt = buf.readUInt16LE(0); frames.push({ t: Date.now() - t0, dir: "S", kind: "salt", len: buf.length }); return; }
  const sys = buf[2], msg = buf[3];
  counts[`${sys}/${msg}`] = (counts[`${sys}/${msg}`] ?? 0) + 1;
  frames.push({ t: Date.now() - t0, dir: "S", sys, msg, len: buf.length, hex: scrubHex(buf) });
  // 解码校验 + 折叠实体表
  try {
    const d = C.decodeServerPacket(buf, salt);
    const r = d.payload;
    let ev = null, checked = true;
    if (sys === 0 && [3, 4, 5, 6, 7, 9, 14, 15, 67, 68, 69].includes(msg)) ev = store.apply(sys, msg, r);
    else if ((sys === 0 && [18, 19, 20, 24, 25, 26, 27, 30, 32, 35, 54, 55, 66].includes(msg)) ||
             (sys === 5 && [2, 5, 6, 7, 18, 19].includes(msg)) ||
             (sys === 4 && [1, 2, 3, 4, 5, 6].includes(msg))) ev = applyCombat(store, sys, msg, r);
    else if (sys === 5 && msg === 1) { skills = C.decodeSkillList(r); ev = { type: "skill-list", n: skills.length }; }
    else if (sys === 0 && msg === 13) { mapInfo = C.decodeMapChange(r); ev = { type: "map", mapID: mapInfo.mapID }; }
    else if (sys === 0 && msg === 8) { const p = C.decodePositionCorrect(r);
      const s = store.self; if (s) { s.props.set(PROP.AP_X, p.x); s.props.set(PROP.AP_Y, p.y); }
      ev = { type: "pos-correct", ...p }; }
    else checked = false;
    if (checked) {
      decodeChecks.push({ sys, msg, remaining: r.remaining, ok: r.remaining === 0 });
      if (ev && !["spawn", "props", "self-props", "walk", "run"].includes(ev.type)) {
        const clean = JSON.parse(JSON.stringify(ev, (k, v) => typeof v === "bigint" ? String(v) : v));
        if (clean.entity) { delete clean.entity.name; delete clean.entity.guildName; delete clean.entity.guildTitle; }
        events.push({ t: Date.now() - t0, ...clean });
      }
    }
    if (!selfNameAdded && store.self?.name) { secrets.push(store.self.name); selfNameAdded = true; }
  } catch (e) {
    decodeChecks.push({ sys, msg, ok: false, error: String(e.message || e) });
  }
  if (sys === 0 && msg === 10) send(C.encodeTimeReply(salt, pid++, Math.floor(Date.now() / 1000)), "time-reply");
};
ws.onClose = () => { closed = true; };
function send(bytes, kind) {
  const buf = Buffer.from(bytes);
  const f = { t: Date.now() - t0, dir: "C", kind, len: buf.length, hex: scrubHex(buf) };
  if (buf.length >= 8) { f.sys = buf[6]; f.msg = buf[7]; }
  frames.push(f);
  ws.sendBinary(buf);
}
const selfPos = () => { const s = store.self; return s ? { x: s.props.get(PROP.AP_X), y: s.props.get(PROP.AP_Y) } : null; };
const monsters = () => [...store.entities.values()].filter(e => e.kind === "monster" && !e.dead);
const nearest = () => {
  const p = selfPos(); if (!p) return null;
  return monsters().map(e => ({ e, d: Math.max(Math.abs(e.props.get(PROP.AP_X) - p.x), Math.abs(e.props.get(PROP.AP_Y) - p.y)) }))
    .sort((a, b) => a.d - b.d)[0] ?? null;
};

const result = { when: new Date().toISOString() };
await ws.connect({ host: "127.0.0.1", port: 9001, variant: "browser" });
send(C.encodeFirstKey(), "firstkey");
for (let i = 0; i < 50 && salt === null; i++) await sleep(100);
if (salt === null) { console.error("no salt"); process.exit(3); }
send(C.encodeCheckAccount(salt, pid++, ACCOUNT, token, 1), "check-account");
// 等角色列表
let roleList = null;
for (let i = 0; i < 60 && !roleList; i++) {
  await sleep(100);
  const f = frames.find(f => f.dir === "S" && f.sys === 255 && f.msg === 2);
  if (f) roleList = C.decodeRoleList(C.decodeServerPacket(Buffer.from(f.hex, "hex"), salt).payload);
}
if (!roleList?.roles?.length) { console.error("login failed", JSON.stringify(counts)); process.exit(4); }
for (const r of roleList.roles) if (r.name) secrets.push(r.name);
send(C.encodeEnterGame(salt, pid++, roleList.accountId, roleList.roles[0].id), "enter-game");
// 等初始化: self + 技能 + 怪物
for (let i = 0; i < 100; i++) {
  await sleep(200);
  if (store.self && skills.length && monsters().length) break;
}
await sleep(2000);
const s0 = store.self;
result.init = {
  map: mapInfo && { mapID: mapInfo.mapID, mapX: mapInfo.mapX, mapY: mapInfo.mapY },
  self: s0 && { pos: selfPos(), job: s0.props.get(PROP.AP_JOB), level: s0.props.get(PROP.AP_LEVEL),
    hp: s0.props.get(PROP.AP_HP), maxHp: s0.props.get(PROP.AP_MAX_HP),
    defaultSkill: s0.props.get(PROP.AP_DEFAULT_SKILL_ID) },
  skills: skills.map(s => ({ id: s.skillId, level: s.level, isOpen: s.isOpen })),
  monsters: monsters().map(e => ({ actorId: e.props.get(PROP.AP_ACTOR_ID), name: e.name,
    x: e.props.get(PROP.AP_X), y: e.props.get(PROP.AP_Y), hp: e.props.get(PROP.AP_HP) })),
};
console.error("init", JSON.stringify(result.init));

// ---- 战斗循环: 走近 -> 攻击, 最多打死 2 只或 120 秒 ----
const skillCycle = [...new Set([s0?.props.get(PROP.AP_DEFAULT_SKILL_ID),
  ...skills.filter(s => s.isOpen).map(s => s.skillId)].filter(x => x != null))];
let skillIdx = 0, attacksSent = 0, noDamageStreak = 0, lastDamageAt = 0;
const hpSeen = new Map();
const deadline = Date.now() + 120000;
let kills = 0; const castTried = new Set(); const blocked = new Set();
while (Date.now() < deadline && kills < Number(process.env.KILLS || (process.env.MODE === "cast" ? 6 : 2)) && !closed) {
  const self = store.self, p = selfPos();
  if (!self || !p) break;
  const hp = self.props.get(PROP.AP_HP), maxHp = self.props.get(PROP.AP_MAX_HP);
  if (maxHp && hp / maxHp < 0.3) { result.stopReason = "self-hp-low"; break; }
  const near = nearest();
  if (!near) { await sleep(1000); continue; }
  const { e: target, d } = near;
  const tx = target.props.get(PROP.AP_X), ty = target.props.get(PROP.AP_Y);
  const thp = target.props.get(PROP.AP_HP);
  if (hpSeen.has(String(target.recog)) && thp < hpSeen.get(String(target.recog))) { lastDamageAt = Date.now(); noDamageStreak = 0; }
  hpSeen.set(String(target.recog), thp);
  if (d > 1) {
    // 8 邻格按距目标排序逐个试, 被服务端拒绝 (0/8 纠正回原地) 的格子记 blocked 绕行
    const cands = [];
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      if (!dx && !dy) continue;
      cands.push({ x: p.x + dx, y: p.y + dy,
        d: Math.max(Math.abs(tx - p.x - dx), Math.abs(ty - p.y - dy)) });
    }
    cands.sort((a, b) => a.d - b.d);
    const step = cands.find(c => !blocked.has(`${c.x},${c.y}`)) ?? cands[0];
    const before = `${p.x},${p.y}`;
    send(C.encodeWalk(salt, pid++, p.x, p.y, dirOf(step.x - p.x, step.y - p.y), Date.now() % 100000000), "walk"); // 坐标=当前格, 服务端按 dir 步进 (PlayerRole SAM_WALK 实证)
    // 乐观更新自己位置 (服务端不广播自己走位); 被拒时 0/8 纠正回原地
    store.self.props.set(PROP.AP_X, step.x); store.self.props.set(PROP.AP_Y, step.y);
    await sleep(380);
    const now = selfPos();
    if (now && `${now.x},${now.y}` === before) blocked.add(`${step.x},${step.y}`);
    else blocked.clear();
    continue;
  }
  if (process.env.MODE === "cast") {
    // 技能施法 5/2: 战士技能逐个试 (SkillConf vocation=1), 每只怪一个技能
    const castSkills = [7, 89, 3, 4, 6, 2];
    const skillId = castSkills[Math.min(kills, castSkills.length - 1)];
    send(C.encodeUseSkill(salt, pid++, skillId, target.recog, tx, ty, dirOf(tx - p.x, ty - p.y)), `use-skill-${skillId}`);
    await sleep(1600);
    if (target.dead || !store.get(target.recog)) { kills++; await sleep(800); }
    else if (!castTried.has(String(target.recog))) {
      castTried.add(String(target.recog));
      // 施法没打死 (开关类/被拒), 补普攻锁定收尾并换下一只
      send(C.encodeClientPacket(salt, pid++, 5, 6, w => w.u64(target.recog).u8(dirOf(tx - p.x, ty - p.y))), "lock-target-5/6");
      await sleep(1600);
      if (target.dead || !store.get(target.recog)) kills++;
    }
    attacksSent++;
    continue;
  }
  // 普攻: 旧客户端 SAM_NORMHIT 只发 5/6 锁定目标 (recog:u64, dir:u8), 服务端自动攻击;
  // 5/2 是技能施法, skillId=0 会被 0/24 拒绝 (首轮实测)。
  send(C.encodeClientPacket(salt, pid++, 5, 6, w => w.u64(target.recog).u8(dirOf(tx - p.x, ty - p.y))), "lock-target-5/6");
  attacksSent++;
  await sleep(950);
  if (target.dead || !store.get(target.recog)) { kills++; await sleep(1500); continue; }
  if (Date.now() - lastDamageAt > 6000 && attacksSent > 3) {
    // 当前技能没打出伤害, 换下一个技能试
    skillIdx++; lastDamageAt = Date.now(); noDamageStreak++;
    console.error("no damage streak", noDamageStreak);
    if (noDamageStreak > 4) { result.stopReason = "no-damage"; break; }
  }
}
await sleep(3000); // 收尾下发 (掉落/经验/消失)
result.combat = { attacksSent, skillCycle, kills, stopReason: result.stopReason ?? null,
  selfHpEnd: store.self?.props.get(PROP.AP_HP) };
result.counts = counts;
result.decodeChecks = {
  total: decodeChecks.length,
  failed: decodeChecks.filter(c => !c.ok),
  byKind: Object.fromEntries([...new Set(decodeChecks.map(c => `${c.sys}/${c.msg}`))]
    .map(k => [k, decodeChecks.filter(c => `${c.sys}/${c.msg}` === k).length])),
};
result.events = events;
// fixture: 战斗相关帧 + 自己的攻击/移动请求 (已 scrub, 末尾再 scrub 一遍防 self 名后加)
const combatKeys = new Set(["0/18", "0/19", "0/20", "0/25", "0/26", "0/27", "0/30", "0/32", "0/35",
  "0/24", "0/54", "0/55", "0/66", "0/5", "0/6", "0/67", "5/1", "5/2", "5/5", "5/6", "5/7", "5/18", "5/19",
  "4/1", "4/2", "4/3", "4/4", "4/5", "4/6"]);
result.fixture = frames
  .filter(f => (f.dir === "S" && combatKeys.has(`${f.sys}/${f.msg}`)) ||
               (f.dir === "C" && (f.kind?.startsWith("use-skill") || f.kind === "lock-target-5/6" || f.kind === "walk")))
  .map(f => ({ ...f, hex: f.hex ? scrubHex(Buffer.from(f.hex, "hex")) : undefined }));
try { ws.close(); } catch {}
const out = JSON.stringify(result, (k, v) => typeof v === "bigint" ? String(v) : v, 1);
if (process.env.OUT_FILE) fs.writeFileSync(process.env.OUT_FILE, out);
console.log(JSON.stringify({ init: result.init, combat: result.combat, counts,
  decodeChecks: result.decodeChecks, eventTypes: events.map(e => e.type) }, null, 1));
