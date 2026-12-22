// 零区抓包验证 (楼主 2026-12-22 批准; 只连 127.0.0.1:9001 零区网关, 在服务器本地运行)
// token 从 TOKEN_FILE 读取 (服务器内由 DB 导出, chmod 600), 不打印、不落 fixture (255/1 内等长 scrub)。
// 用法 (服务器 node:22 容器 --network host): TOKEN_FILE=/work/.token node tools/capture_zero.mjs > result.json
import fs from "node:fs";
import * as C from "../src/codec.mjs";
import { RawWS } from "../src/ws_raw.mjs";

const ACCOUNT = process.env.ACCOUNT || "YOUR_ACCOUNT";
const SERVER_ID = 1; // 零区
const WS_URL = "ws://127.0.0.1:9001";
const WEB = "http://127.0.0.1:18080";
const token = fs.readFileSync(process.env.TOKEN_FILE, "utf8").trim();
if (token.length !== 32) { console.error("token length unexpected"); process.exit(2); }

const registry = JSON.parse(fs.readFileSync(new URL("../analysis/protocol-registry.json", import.meta.url), "utf8"));
const registered = new Set();
for (const e of registry.registrations ?? []) registered.add(`${e.sys}/${e.msg}`);

const sleep = ms => new Promise(r => setTimeout(r, ms));
const salts = [];

const secrets = [token, ACCOUNT]; // token/账号/角色名/行会名, 后两者解码角色列表后追加
function scrubHex(buf, sys, msg, dir) {
  const b = Buffer.from(buf);
  for (const secret of secrets) {
    if (!secret) continue;
    const t = Buffer.from(secret, "utf8");
    let i = b.indexOf(t);
    while (i >= 0) { b.fill(0x58, i, i + t.length); i = b.indexOf(t, i + t.length); }
  }
  // scrub role names in 255/2: parse and blank name bytes
  if (dir === "S" && sys === 255 && msg === 2) {
    try {
      const r = new C.Reader(new Uint8Array(b));
      r.u16(); r.u8(); r.u8(); r.u32(); r.i8(); r.i32();
      const count = r.i8();
      for (let k = 0; k < count; k++) {
        r.u32();
        const nameLenPos = r.pos; const n = r.u16();
        b.fill(0x58, nameLenPos + 2, nameLenPos + 2 + n);
        r.pos += n + 1; r.u8(); r.i8(); r.i16(); r.i16(); r.i8(); r.i8(); r.i8();
        const gPos = r.pos; const g = r.u16();
        b.fill(0x58, gPos + 2, gPos + 2 + g);
        r.pos += g + 1;
      }
    } catch {}
  }
  return b.toString("hex");
}

class Conn {
  constructor(label) {
    this.label = label; this.frames = []; this.t0 = Date.now();
    this.waiters = []; this.closed = false; this.closeInfo = null; this.salt = null;
  }
  async open() {
    this.ws = new RawWS();
    this.wsFrames = []; this.controlFrames = [];
    this.ws.onFrame = f => {
      const rec = { opcode: f.opcode, fin: f.fin, rsv1: f.rsv1, masked: f.masked, len: f.payload.length };
      this.wsFrames.push(rec);
      if (f.opcode >= 8) this.controlFrames.push(rec);
    };
    this.ws.onMessage = (opcode, payload, metas) => {
      const buf = Buffer.from(payload);
      const f = { t: Date.now() - this.t0, dir: "S", len: buf.length, wsOpcode: opcode, wsFrameCount: metas.length };
      if (this.salt === null && buf.length >= 2) { f.kind = "salt"; f.salt = buf.readUInt16LE(0); }
      else if (buf.length >= 4) { f.saltOk = buf.readUInt16LE(0) === this.salt; f.sys = buf[2]; f.msg = buf[3]; }
      f.hex = scrubHex(buf, f.sys, f.msg, "S");
      this.frames.push(f);
      this.waiters = this.waiters.filter(w => !w(f));
    };
    this.ws.onClose = info => {
      if (!this.closed) { this.closed = true; this.closeInfo = { ...info, t: Date.now() - this.t0 }; }
      this.waiters = this.waiters.filter(w => !w(null));
    };
    const hs = await this.ws.connect({ host: "127.0.0.1", port: 9001, variant: "browser" });
    this.handshake = { statusLine: hs.statusLine, acceptMatch: hs.acceptMatch,
      respHeaders: Object.keys(hs.headers), leftoverBytes: hs.leftoverBytes };
    this.sendRaw(C.encodeFirstKey(), { kind: "firstkey" });
    const sf = await this.waitFor(f => f && f.kind === "salt", 5000);
    if (!sf) throw new Error("no salt frame");
    this.salt = sf.salt; salts.push(sf.salt);
    return this;
  }
  sendRaw(bytes, meta = {}) {
    const buf = Buffer.from(bytes);
    const f = { t: Date.now() - this.t0, dir: "C", len: buf.length, ...meta };
    if (buf.length >= 8 && meta.kind !== "firstkey") { f.pid = buf.readUInt32LE(2); f.sys = buf[6]; f.msg = buf[7]; }
    f.hex = scrubHex(buf, f.sys, f.msg, "C");
    this.frames.push(f);
    this.ws.sendBinary(buf);
  }
  waitFor(pred, ms) {
    const hit = this.frames.find(pred);
    if (hit) return Promise.resolve(hit);
    return new Promise(res => {
      const to = setTimeout(() => res(null), ms);
      this.waiters.push(f => { if (f === null || pred(f)) { clearTimeout(to); res(f); return true; } return false; });
    });
  }
  async collect(ms) { await sleep(ms); }
  close() { try { this.ws.close(); } catch {} }
  summary() {
    return {
      label: this.label, salt: this.salt, closed: this.closed, closeInfo: this.closeInfo,
      handshake: this.handshake, wsFrameTotal: this.wsFrames.length,
      fragmentedMessages: this.frames.filter(f => f.wsFrameCount > 1).length,
      controlFrames: this.controlFrames,
      frames: this.frames.map(({ hex, ...f }) => f),
    };
  }
}

async function loginFlow(label, pidPlan) {
  // pidPlan: array of pid values to use for [pre-heartbeats..., 255/1]; last is 255/1 pid
  const c = await new Conn(label).open();
  const pids = pidPlan.slice();
  const loginPid = pids.pop();
  for (const p of pids) { c.sendRaw(C.encodeHeartbeat(c.salt, p)); await sleep(300); }
  c.sendRaw(C.encodeCheckAccount(c.salt, loginPid, ACCOUNT, token, SERVER_ID));
  const resp = await c.waitFor(f => f && f.dir === "S" && f.sys === 255 && (f.msg === 2 || f.msg === 1), 6000);
  let roleList = null;
  if (resp && resp.msg === 2) {
    const d = C.decodeServerPacket(Buffer.from(resp.hex, "hex"), c.salt);
    const rl = C.decodeRoleList(d.payload);
    for (const r of rl.roles) { if (r.name) secrets.push(r.name); if (r.guildName) secrets.push(r.guildName); }
    roleList = { openDay: rl.openDay, flag: rl.flag, accountId: rl.accountId,
      roles: rl.roles.map(r => ({ id: r.id, level: r.level, zsLevel: r.zsLevel, job: r.job, sex: r.sex, isBan: r.isBan, nameLen: r.name.length })),
      trailing: d.payload.remaining };
  } else if (resp && resp.msg === 1) {
    roleList = { loginError: Buffer.from(resp.hex, "hex")[4] };
  }
  return { c, resp: resp ? `${resp.sys}/${resp.msg}` : null, roleList };
}

const result = { when: new Date().toISOString(), groups: {} };
const OUT = process.env.OUT_FILE;
function save(stage) {
  result.stage = stage;
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(result, null, 1));
}

// ---- A: HTTP 前置 + 完整进图 ----
{
  const http = {};
  const r1 = await fetch(`${WEB}/server?account=${ACCOUNT}&pf=yfbx&t=${Date.now()}`,
    { headers: { Cookie: `token=${token}` } });
  const j1 = await r1.json().catch(() => null);
  http.serverList = { status: r1.status,
    zones: (j1?.serverlist?.[0]?.serverlist ?? []).map(z => ({ srvid: z.srvid, srvport: z.srvport, originalSrvid: z.originalSrvid })) };
  const r2 = await fetch(`${WEB}/api?act=enter_game&srvId=${SERVER_ID}&account=${ACCOUNT}&token=${token}`, { method: "POST" });
  const j2 = await r2.json().catch(() => null);
  http.enterGame = { status: r2.status, code: j2?.code ?? null };
  result.groups.A_http = http;

  const { c, resp, roleList } = await loginFlow("A", [0]);
  result.groups.A_login = { resp, roleList };
  let entered = null;
  if (roleList?.roles?.length) {
    const role = roleList.roles[0];
    c.sendRaw(C.encodeEnterGame(c.salt, 1, roleList.accountId, role.id));
    // 收集初始化下发 10s, 回 0/10 保活
    const end = Date.now() + 10000;
    let pid = 2, seen = 0;
    while (Date.now() < end) {
      await sleep(250);
      for (; seen < c.frames.length; seen++) {
        const f = c.frames[seen];
        if (f.dir === "S" && f.sys === 0 && f.msg === 10)
          c.sendRaw(C.encodeTimeReply(c.salt, pid++, Math.floor(Date.now() / 1000)));
      }
    }
    entered = true;
  }
  result.groups.A = { entered, ...c.summary() };
  result.fixtureA = c.frames.map(f => ({ dir: f.dir, sys: f.sys ?? null, msg: f.msg ?? null, kind: f.kind ?? null, len: f.len, hex: f.hex }));
  c.close(); save("A-done"); await sleep(2000);
}

// ---- B: 跳过 HTTP 直连 ----
{
  const { c, resp, roleList } = await loginFlow("B", [0]);
  result.groups.B_noHttp = { resp, roleCount: roleList?.roles?.length ?? null, loginError: roleList?.loginError ?? null, ...c.summary() };
  c.close(); save("B-done"); await sleep(2000);
}

// ---- C: pid 异常 ----
result.groups.C_pid = {};
for (const [name, plan] of [["start100", [100]], ["duplicate0", [0, 0]], ["jump", [0, 50, 51]]]) {
  const { c, resp, roleList } = await loginFlow("C-" + name, plan);
  result.groups.C_pid[name] = { plan, resp, roleCount: roleList?.roles?.length ?? null,
    loginError: roleList?.loginError ?? null, closed: c.closed, closeInfo: c.closeInfo,
    sFrames: c.frames.filter(f => f.dir === "S").map(f => `${f.sys}/${f.msg}@${f.len}`) };
  c.close(); save("C-" + name + "-done"); await sleep(2000);
}

// ---- D: 错误 salt ----
{
  const c = await new Conn("D1").open();
  const bad = c.salt ^ 0xffff;
  c.sendRaw(C.encodeCheckAccount(bad, 0, ACCOUNT, token, SERVER_ID));
  await c.collect(4000);
  result.groups.D1_wrongSaltOnly = { salt: c.salt, badSalt: bad, closed: c.closed, closeInfo: c.closeInfo,
    sFramesAfter: c.frames.filter(f => f.dir === "S" && f.kind !== "salt").map(f => `${f.sys}/${f.msg}@${f.len}`) };
  c.close(); save("D1-done"); await sleep(2000);

  const c2 = await new Conn("D2").open();
  c2.sendRaw(C.encodeCheckAccount(c2.salt ^ 0xffff, 0, ACCOUNT, token, SERVER_ID));
  await c2.collect(2000);
  const closedAfterBad = c2.closed;
  let resp2 = null;
  if (!closedAfterBad) {
    c2.sendRaw(C.encodeCheckAccount(c2.salt, 1, ACCOUNT, token, SERVER_ID));
    const r = await c2.waitFor(f => f && f.dir === "S" && f.sys === 255 && (f.msg === 2 || f.msg === 1), 6000);
    resp2 = r ? `${r.sys}/${r.msg}` : null;
  }
  result.groups.D2_wrongThenCorrect = { closedAfterBad, respAfterCorrect: resp2, closed: c2.closed, closeInfo: c2.closeInfo };
  c2.close(); await sleep(1000);
}

for (const f of result.fixtureA ?? []) f.hex = scrubHex(Buffer.from(f.hex, "hex"), f.sys, f.msg, f.dir);
result.salts = salts;
result.saltDistinct = new Set(salts).size;
// A 组下发清单 vs 注册表
const aS = result.fixtureA.filter(f => f.dir === "S" && f.sys !== null);
const counts = {};
for (const f of aS) counts[`${f.sys}/${f.msg}`] = (counts[`${f.sys}/${f.msg}`] ?? 0) + 1;
result.aDownlink = { totalFrames: aS.length, distinct: Object.keys(counts).length, counts,
  unregistered: Object.keys(counts).filter(k => registered.size && !registered.has(k)),
  registrySize: registered.size,
  saltFrameLen: result.fixtureA.find(f => f.kind === "salt")?.len ?? null,
  allSaltOk: result.groups.A.frames.filter(f => f.dir === "S" && f.sys !== undefined).every(f => f.saltOk) };
save("all-done");
console.log(JSON.stringify(result, null, 1));
