// 黑白传奇旧网关协议最小编解码原型 (离线, 不连服务器)
// 证据: lib.min app.xAFLf (小端 ByteArray 子类) / app.ubnV (socket 管理)
//   客户端包: salt:u16le + pid:u32le + sys:u8 + msg:u8 + payload   (MxGiq + writeCmd)
//   服务端包: salt:u16le + sys:u8 + msg:u8 + payload               (WRjkxE + processRecvPacket)
//   握手: 客户端先发 FIRST_KEY:u32le, 服务端回 salt:u16le
//   string: u16le 字节长 + UTF-8 + 0x00   (writeString = writeUTF + writeByte(0))
//   number: u64le (writeNumber = writeUnsignedInt(low) + writeUnsignedInt(high))
// 无包长字段: 依赖 WebSocket 帧边界 (一帧一包为推断, 见 docs/30b 未知项)。

export const FIRST_KEY = 3390046207; // app.ubnV.FIRST_KEY

const enc = new TextEncoder();
const dec = new TextDecoder("utf-8");

export class Writer {
  constructor() { this.chunks = []; this.length = 0; }
  raw(bytes) { const b = Uint8Array.from(bytes); this.chunks.push(b); this.length += b.length; return this; }
  _num(size, fn, v) { const b = new Uint8Array(size); fn(new DataView(b.buffer), v); return this.raw(b); }
  u8(v) { return this.raw([v & 0xff]); }
  i8(v) { return this.raw([v & 0xff]); }
  bool(v) { return this.u8(v ? 1 : 0); }
  u16(v) { return this._num(2, (d, x) => d.setUint16(0, x, true), v); }
  i16(v) { return this._num(2, (d, x) => d.setInt16(0, x, true), v); }
  u32(v) { return this._num(4, (d, x) => d.setUint32(0, x, true), v); }
  i32(v) { return this._num(4, (d, x) => d.setInt32(0, x, true), v); }
  f32(v) { return this._num(4, (d, x) => d.setFloat32(0, x, true), v); }
  f64(v) { return this._num(8, (d, x) => d.setFloat64(0, x, true), v); }
  u64(v) { // writeNumber: low u32 + high u32
    const x = BigInt(v);
    return this.u32(Number(x & 0xffffffffn)).u32(Number((x >> 32n) & 0xffffffffn));
  }
  utf(s) { const b = enc.encode(String(s)); return this.u16(b.length).raw(b); }       // writeUTF
  string(s) { return this.utf(s).u8(0); }                                            // writeString
  cmd(sys, msg) { return this.u8(sys).u8(msg); }                                     // writeCmd
  bytes() {
    const out = new Uint8Array(this.length);
    let o = 0;
    for (const c of this.chunks) { out.set(c, o); o += c.length; }
    return out;
  }
}

export class Reader {
  constructor(bytes, offset = 0) {
    this.buf = bytes instanceof Uint8Array ? bytes : Uint8Array.from(bytes);
    this.view = new DataView(this.buf.buffer, this.buf.byteOffset, this.buf.byteLength);
    this.pos = offset;
  }
  get remaining() { return this.buf.length - this.pos; }
  _need(n) { if (this.remaining < n) throw new RangeError(`packet underflow: need ${n}, have ${this.remaining}`); }
  u8() { this._need(1); return this.buf[this.pos++]; }
  i8() { const v = this.u8(); return v > 127 ? v - 256 : v; }
  bool() { return this.u8() !== 0; }
  u16() { this._need(2); const v = this.view.getUint16(this.pos, true); this.pos += 2; return v; }
  i16() { this._need(2); const v = this.view.getInt16(this.pos, true); this.pos += 2; return v; }
  u32() { this._need(4); const v = this.view.getUint32(this.pos, true); this.pos += 4; return v; }
  i32() { this._need(4); const v = this.view.getInt32(this.pos, true); this.pos += 4; return v; }
  f32() { this._need(4); const v = this.view.getFloat32(this.pos, true); this.pos += 4; return v; }
  f64() { this._need(8); const v = this.view.getFloat64(this.pos, true); this.pos += 8; return v; }
  u64() { const lo = BigInt(this.u32()); const hi = BigInt(this.u32()); return lo | (hi << 32n); } // readNumber
  utf() { const n = this.u16(); this._need(n); const s = dec.decode(this.buf.subarray(this.pos, this.pos + n)); this.pos += n; return s; }
  string() { const s = this.utf(); this.pos += 1; return s; } // readString: readUTF 后跳过 NUL
}

// ---- 帧层 ----
export function encodeFirstKey() { return new Writer().u32(FIRST_KEY).bytes(); }
export function decodeSalt(bytes) { return new Reader(bytes).u16(); }

export function encodeClientPacket(salt, pid, sys, msg, fill) {
  const w = new Writer().u16(salt).u32(pid).cmd(sys, msg);
  if (fill) fill(w);
  return w.bytes();
}
export function decodeClientPacket(bytes) {
  const r = new Reader(bytes);
  return { salt: r.u16(), pid: r.u32(), sys: r.u8(), msg: r.u8(), payload: r };
}
export function encodeServerPacket(salt, sys, msg, fill) {
  const w = new Writer().u16(salt).cmd(sys, msg);
  if (fill) fill(w);
  return w.bytes();
}
export function decodeServerPacket(bytes, expectSalt) {
  const r = new Reader(bytes);
  const salt = r.u16();
  if (expectSalt !== undefined && salt !== expectSalt) {
    throw new Error(`salt mismatch: got ${salt}, expect ${expectSalt}`);
  }
  return { salt, sys: r.u8(), msg: r.u8(), payload: r };
}

// ---- 关键消息 (字段顺序/类型均来自源码方法, 见 docs/30b 证据表) ----
// C->S 255/1 sendCheckAccount: openID, token, serverId, serverId
export const encodeCheckAccount = (salt, pid, openID, token, serverId) =>
  encodeClientPacket(salt, pid, 255, 1, w => w.string(openID).string(token).i32(serverId).i32(serverId));
// C->S 255/9 KfsendCheckAccount (跨服): roleId:u32, serverId:u32
export const encodeKfCheckAccount = (salt, pid, roleId, serverId) =>
  encodeClientPacket(salt, pid, 255, 9, w => w.u32(roleId).u32(serverId));
// C->S 255/4 s_255_4 建角: name, sex, job, 0, 0, "", 0
export const encodeCreateRole = (salt, pid, name, sex, job) =>
  encodeClientPacket(salt, pid, 255, 4, w => w.string(name).u8(sex).u8(job).u8(0).u8(0).string("").i32(0));
// C->S 255/6 s_255_6 随机名: sex
export const encodeRandomName = (salt, pid, sex) =>
  encodeClientPacket(salt, pid, 255, 6, w => w.u8(sex));
// C->S 255/88 s_255_88 心跳 (空载荷, 登录前每 2s)
export const encodeHeartbeat = (salt, pid) => encodeClientPacket(salt, pid, 255, 88);
// C->S 0/1 Nzfh.s_0_1 选角进图: accountId:u32, roleId:u32, extra:i32=0
export const encodeEnterGame = (salt, pid, accountId, roleId, extra = 0) =>
  encodeClientPacket(salt, pid, 0, 1, w => w.u32(accountId).u32(roleId).i32(extra));
// C->S 0/2 Nzfh.s_0_2 回应服务器 0/10: timerSec:u32
export const encodeTimeReply = (salt, pid, timerSec) =>
  encodeClientPacket(salt, pid, 0, 2, w => w.u32(timerSec));
// 0/23 拉排行榜: type:i16 (RankDetailType)
// + count:i8 (旧 send_0_23 默认 100,
// RankView 开窗/点按钮发, 600s 缓存
// 节流见 rank.mjs; 回包 0/71)
export const encodeRankRequest =
  (salt, pid, type, count = 100) =>
    encodeClientPacket(salt, pid, 0, 23,
      w => w.i16(type).i8(count));
// C->S 1/2 走 (s_1_1) / 1/3 跑 (s_1_2): x:i16, y:i16 (当前坐标, 非目的地!), dir:i16, timerMs:u32
// 服务端按 dir 步进一格 (走) / 两格 (跑); 坐标与服务端位置不符会被 0/24 拒绝 + 0/8 纠正 (2026-12-23 零区实测)
export const encodeWalk = (salt, pid, x, y, dir, timerMs) =>
  encodeClientPacket(salt, pid, 1, 2, w => w.i16(x).i16(y).i16(dir).u32(timerMs));
export const encodeRun = (salt, pid, x, y, dir, timerMs) =>
  encodeClientPacket(salt, pid, 1, 3, w => w.i16(x).i16(y).i16(dir).u32(timerMs));
// C->S 5/2 NGcJ.s_5_2 施法/攻击: skillId:i16, targetRecog:u64, targetX:i16, targetY:i16, dir:u8
export const encodeUseSkill = (salt, pid, skillId, targetRecog, targetX, targetY, dir) =>
  encodeClientPacket(salt, pid, 5, 2, w => w.i16(skillId).u64(targetRecog).i16(targetX).i16(targetY).u8(dir));
// C->S 5/6 普攻锁定目标: recog:u64, dir:u8 (旧客户端 SAM_NORMHIT 只发这条,
// 服务端自动攻击; 5/2 skillId=0 会被 0/24 拒绝, 2026-12-23 零区实测)
export const encodeLockTarget = (salt, pid, targetRecog, dir) =>
  encodeClientPacket(salt, pid, 5, 6, w => w.u64(targetRecog).u8(dir));
// C->S 5/1 NGcJ.s_5_1 拉技能列表: 空载荷 (进图不主动下发,
// 2026-12-25 零区 live 实测无 5/1 下行, 须主动拉)
export const encodeSkillListRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 5, 1);
// C->S 255/3 建角成功后回空包, 服务端再下发 255/2 角色列表
export const encodeCreateRoleAck = (salt, pid) => encodeClientPacket(salt, pid, 255, 3);
// C->S 9/1 ChatMgr.s_9_1 聊天: channel:u8, content, target, isGood:u8, [createTime:f64, wSeries:u16, btServer:u8, btReserve:u8]
export const encodeChat = (salt, pid, channel, content, target = "", item = null) =>
  encodeClientPacket(salt, pid, 9, 1, w => {
    w.u8(channel).string(content).string(target).u8(item ? 1 : 0);
    if (item) w.f64(item.createTime).u16(item.wSeries).u8(item.btServer).u8(item.btReserve);
  });
// C->S 33/1 KFManager.s_33_1 申请跨服 (空载荷)
export const encodeCrossApply = (salt, pid) => encodeClientPacket(salt, pid, 33, 1);

// ---- S->C 解码 ----
// 255/1 登录错误: code:i8 (负数取绝对值查 errorCode)
export function decodeLoginError(r) { return { code: r.i8() }; }
// 255/2 角色列表: openDay:u32, flag:i8, accountId:i32, count:i8, SimplePlayerInfo[count]
// 尾随字节: 旧 g_255_2 读完角色即止、不读尾部 (2026-12-26 对照
// main.min.js 复核); 零区 fixture 实测尾随 6B [00 02 01 00 01 00],
// live 曾见尾部可变, 语义未定性。本层原样透出 tail 不猜语义,
// 供 live 比对长度/内容是否恒定; 角色解码不受尾部长度影响。
export function decodeRoleList(r) {
  const openDay = r.u32(), flag = r.i8(), accountId = r.i32(), count = r.i8();
  const roles = [];
  for (let i = 0; i < count; i++) roles.push(decodeSimplePlayerInfo(r));
  const tail = [];
  while (r.remaining > 0) tail.push(r.u8());
  return { openDay, flag, accountId, roles, tail };
}
// SimplePlayerInfo.read (lib)
export function decodeSimplePlayerInfo(r) {
  const id = r.u32(), name = r.string(), faceId = r.u8(), sex = r.i8(),
    level = r.i16(), zsLevel = r.i16(), job = r.i8();
  r.i8(); // 未命名保留字节
  const isBan = (r.i8() & 1) > 0;
  const guildName = r.string();
  return { id, name, faceId, sex, level: Math.max(level, 1), zsLevel, job, isBan, guildName };
}
// 255/3 建角结果: unknown:i32, error:i8 (0=成功, 客户端回 255/3 空包)
export function decodeCreateRoleResult(r) { return { unknown: r.i32(), error: r.i8() }; }
// 255/5 随机名结果: result:i8, flag:i8, name:utf (注意 readUTF, 无 NUL)
export function decodeRandomName(r) {
  const result = r.i8();
  return result === 0 ? { result, flag: r.i8(), name: r.utf() } : { result };
}
// 255/9 跨服账号确认: accountId:i32 (随后客户端发 0/1)
export function decodeKfAccount(r) { return { accountId: r.i32() }; }
// 33/1 跨服申请结果: result:i8; 成功时 host:string, serverId:u32, kfRoleId:u32, port:u32
export function decodeCrossApplyResult(r) {
  const result = r.i8();
  if (result) return { result };
  return { result, host: r.string(), serverId: r.u32(), kfRoleId: r.u32(), port: r.u32() };
}
// 0/13 切图 (GameMap.parser + Nzfh.post_g_0_13 尾部 3 个 i32)
export function decodeMapChange(r) {
  const mapName = r.string(), mapFile = r.string(), mapID = r.i16(), fubenID = r.i16(),
    mapX = r.i16(), mapY = r.i16(), areaState1 = r.u32(), areaState2 = r.u32();
  return { mapName, mapFile, mapID, fubenID, mapX, mapY, areaState1, areaState2,
           tail: [r.i32(), r.i32(), r.i32()] };
}
// 0/8 位置校正: x:u16, y:u16
export function decodePositionCorrect(r) { return { x: r.u16(), y: r.u16() }; }
// 9/1 聊天广播 (ChatMessage 构造): channel:i8, sender, message, level:i32, playerId:u64, isGoods:i8, [createTime:u32, wSeries:u16, btServer:i8, btReserve:i8]
export function decodeChatMessage(r) {
  const channel = r.i8(), senderName = r.string(), message = r.string(),
    level = r.i32(), playerId = r.u64(), isGoods = r.i8();
  const out = { channel, senderName, message, level, playerId, isGoods };
  if (isGoods === 1) {
    out.item = { createTime: r.u32(), wSeries: r.u16(), btServer: r.i8(), btReserve: r.i8() };
  }
  return out;
}
// 5/1 技能列表: count:i8, UserSkill[count] {skillId:u16, level:u8, resumeTickDelta:u32, isOpen:i8, isDisable:i8}
export function decodeSkillList(r) {
  const count = r.i8(), skills = [];
  for (let i = 0; i < count; i++) {
    skills.push({ skillId: r.u16(), level: r.u8(), resumeTickDelta: r.u32(),
                  isOpen: r.i8() === 1, isDisable: r.i8() === 1 });
  }
  return skills;
}

// ---- 背包 C->S (app.ThgMu send_8_*) ----
// 8/2 拉背包全量 / 8/12 拉使用次数剩余 (空载荷, 进图后旧客户端主动拉)
export const encodeBagRequest = (salt, pid) => encodeClientPacket(salt, pid, 8, 2);
export const encodeSurplusUseRequest = (salt, pid) => encodeClientPacket(salt, pid, 8, 12);
// 8/13 查单个物品使用次数剩余: itemId:i32
export const encodeSurplusUseQuery = (salt, pid, itemId) =>
  encodeClientPacket(salt, pid, 8, 13, w => w.i32(itemId));
// 8/8 使用物品: series:f64, flag:u8 (默认 1), arg:i32 (默认 0)
export const encodeUseItem = (salt, pid, series, flag = true, arg = 0) =>
  encodeClientPacket(salt, pid, 8, 8, w => w.f64(series).u8(flag ? 1 : 0).i32(arg));
// 8/3 丢弃/删除物品: series:f64
export const encodeDiscardItem = (salt, pid, series) =>
  encodeClientPacket(salt, pid, 8, 3, w => w.f64(series));
// 8/5 拆分堆叠: series:f64, count:i16
export const encodeSplitItem = (salt, pid, series, count) =>
  encodeClientPacket(salt, pid, 8, 5, w => w.f64(series).i16(count));

// ---- 装备 C->S (app.bPGzk send_7_*, 调用方传 series 非整件物品) ----
// 7/3 拉自己装备全量 (空载荷, 进图后旧客户端 sendQueryEquip)
export const encodeEquipRequest = (salt, pid) => encodeClientPacket(salt, pid, 7, 3);
// 7/1 穿装备: series:f64 (ItemSeries.writeToBytes 只写 createTime)
export const encodeWearEquip = (salt, pid, series) =>
  encodeClientPacket(salt, pid, 7, 1, w => w.f64(series));
// 7/2 脱装备: series:f64, nPos:i8
export const encodeTakeOffEquip = (salt, pid, series, pos) =>
  encodeClientPacket(salt, pid, 7, 2, w => w.f64(series).i8(pos));
// 7/5 查看他人装备: playerId:u32, serverType:i8 (默认 1;
// 跨服排行 ihUJ 时 1, 否则 2, 见 sendQueryOthersEquips 调用方)
export const encodeOtherPlayerRequest = (salt, pid, playerId, serverType = 1) =>
  encodeClientPacket(salt, pid, 7, 5, w => w.u32(playerId).i8(serverType));
// 7/7 排行榜预览他人: playerId:u32 (回包 OtherPlayerInfos 不开面板)
export const encodeOtherPlayerPreview = (salt, pid, playerId) =>
  encodeClientPacket(salt, pid, 7, 7, w => w.u32(playerId));
// 7/8 排行榜预览他人(带服类型): playerId:u32, serverType:i8
export const encodeOtherPlayerPreviewEx = (salt, pid, playerId, serverType = 1) =>
  encodeClientPacket(salt, pid, 7, 8, w => w.u32(playerId).i8(serverType));
// 7/15 查 Boss 归属: ascriptionId:u32, bossId:u32
export const encodeBossBelongRequest = (salt, pid, ascriptionId, bossId) =>
  encodeClientPacket(salt, pid, 7, 15, w => w.u32(ascriptionId).u32(bossId));

// ---- 聊天 C->S 其余 (app.ChatMgr lookItem/requestKFNotice) ----
// 9/6 查看聊天展示物品: series 字符串含 'e' 写 f64, 否则 writeNumber
// (u64); 旧客户端原样怪癖, series 传字符串或数字均可。
export const encodeLookItem = (salt, pid, series) =>
  encodeClientPacket(salt, pid, 9, 6, w => {
    const s = String(series);
    if (s.includes("e") || s.includes("E")) w.f64(Number(s));
    else w.u64(BigInt(Math.trunc(Number(s))));
  });
// 9/11 拉跨服公告: 5:u8, srvid:i32, lastTime:u32 (已有公告的最后时间)
export const encodeKfNoticeRequest = (salt, pid, srvid, lastTime = 0) =>
  encodeClientPacket(salt, pid, 9, 11, w => w.u8(5).i32(srvid).u32(lastTime));

// ---- 任务 C->S (app.VrAZQ send_6_*) ----
// 6/1 拉任务全量 (空载荷, MainTaskWin 初始化时发)
export const encodeTaskListRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 6, 1);
// 6/2 交/推进任务: taskID:i32, taskState:i32, npcRecog:u64
// (writeNumber; TaskInfoWin 传 npcCog, 无 NPC 时 0)
export const encodeTaskSubmit = (salt, pid, taskID, taskState, npcRecog = 0) =>
  encodeClientPacket(salt, pid, 6, 2,
    w => w.i32(taskID).i32(taskState).u64(npcRecog));
// 6/5 点任务传送/寻路: taskID:i32 (配置行 id), conveyType:u8
// (1 任务名/2 链接/3 飞鞋), arg:u8 (旧客户端恒 0)
export const encodeTaskConvey = (salt, pid, taskID, conveyType, arg = 0) =>
  encodeClientPacket(salt, pid, 6, 5,
    w => w.i32(taskID).u8(conveyType).u8(arg));

// ---- 队伍 C->S (app.Qskf onSend*, sys16) ----
// 16/1 拉我的队伍 (空载荷, 进图初始化与队伍页签打开时发)
// 16/11 拉附近队伍 / 16/9 查自动组队开关状态 (空载荷)
export const encodeTeamListRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 16, 1);
export const encodeTeamNearRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 16, 11);
export const encodeTeamStateRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 16, 9);
// 16/2 邀请加入: name:string, roleId:u32 (按 id 邀请传
// name="", 按名字邀请传 roleId=0, 见 TeamAddView)
export const encodeTeamInvite = (salt, pid, roleId = 0, name = "") =>
  encodeClientPacket(salt, pid, 16, 2,
    w => w.string(name).u32(roleId));
// 16/3 退出队伍 / 16/7 解散队伍 (空载荷)
export const encodeTeamLeave = (salt, pid) =>
  encodeClientPacket(salt, pid, 16, 3);
export const encodeTeamDestroy = (salt, pid) =>
  encodeClientPacket(salt, pid, 16, 7);
// 16/4 申请加入队伍: 目标 roleId:u32 (接受 16/14 邀请
// 同样发这条, 目标为邀请人 id)
export const encodeTeamApply = (salt, pid, roleId) =>
  encodeClientPacket(salt, pid, 16, 4, w => w.u32(roleId));
// 16/5 转让队长 / 16/6 踢出成员: roleId:u32
export const encodeTeamSetLeader = (salt, pid, roleId) =>
  encodeClientPacket(salt, pid, 16, 5, w => w.u32(roleId));
export const encodeTeamKick = (salt, pid, roleId) =>
  encodeClientPacket(salt, pid, 16, 6, w => w.u32(roleId));
// 16/8 回复入队申请: roleId:u32, agree:u8 (1 同意/0 拒绝)
export const encodeTeamApplyReply = (salt, pid, roleId, agree) =>
  encodeClientPacket(salt, pid, 16, 8,
    w => w.u32(roleId).u8(agree ? 1 : 0));
// 16/10 自动组队开关 / 16/14 组队需确认开关: on:u8
// (16/14 无回读, 旧客户端状态变量从未被赋值)
export const encodeTeamAuto = (salt, pid, on) =>
  encodeClientPacket(salt, pid, 16, 10, w => w.u8(on ? 1 : 0));
export const encodeTeamNeedConfirm = (salt, pid, on) =>
  encodeClientPacket(salt, pid, 16, 14, w => w.u8(on ? 1 : 0));

// ---- 行会 C->S (app.bfhrJ send*, sys10) ----
// 空载荷拉取: 10/1 我的行会 / 10/2 成员 / 10/3 行会列表 /
// 10/5 解散 / 10/6 入会申请列表 / 10/7 建筑 / 10/14 退会 /
// 10/21 今日捐献次数 / 10/22 宣战列表 / 10/23 日志 /
// 10/24 / 10/25 (后两者用途未核, 旧 send_10_24/25)
export const encodeGuildInfoRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 10, 1);
export const encodeGuildMembersRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 10, 2);
export const encodeGuildListRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 10, 3);
export const encodeGuildDelete = (salt, pid) =>
  encodeClientPacket(salt, pid, 10, 5);
export const encodeGuildApplicationsRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 10, 6);
export const encodeGuildBuildsRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 10, 7);
export const encodeGuildLeave = (salt, pid) =>
  encodeClientPacket(salt, pid, 10, 14);
export const encodeGuildDonateNumsRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 10, 21);
export const encodeGuildWarListRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 10, 22);
export const encodeGuildLogRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 10, 23);
export const encodeGuild10_24 = (salt, pid) =>
  encodeClientPacket(salt, pid, 10, 24);
export const encodeGuild10_25 = (salt, pid) =>
  encodeClientPacket(salt, pid, 10, 25);
// 10/4 创建行会: name:string (旧渠道第三方文本过滤不复刻)
export const encodeGuildCreate = (salt, pid, name) =>
  encodeClientPacket(salt, pid, 10, 4, w => w.string(name));
// 10/8 改公告: notice:string (旧渠道过滤/时间门不复刻)
export const encodeGuildNotice = (salt, pid, notice) =>
  encodeClientPacket(salt, pid, 10, 8, w => w.string(notice));
// 10/9 捐献: type:u8 (GuildDonateConfig.type)
export const encodeGuildDonate = (salt, pid, type) =>
  encodeClientPacket(salt, pid, 10, 9, w => w.u8(type));
// 10/10 申请加入: guildId:u32, flag:u8 (旧调用恒默认 0)
export const encodeGuildJoinApply = (salt, pid, guildId, flag = 0) =>
  encodeClientPacket(salt, pid, 10, 10,
    w => w.u32(guildId).u8(flag));
// 10/11 踢成员 / 10/13 转让会长 / 10/18 弹劾会长: roleId:u32
// (旧 sendLeaderChange/sendLeftChange 误用 SC_ 枚举名,
//  数值与 CS_ 相同 13/14, 线上无区别)
export const encodeGuildKickMember = (salt, pid, roleId) =>
  encodeClientPacket(salt, pid, 10, 11, w => w.u32(roleId));
export const encodeGuildLeaderChange = (salt, pid, roleId) =>
  encodeClientPacket(salt, pid, 10, 13, w => w.u32(roleId));
export const encodeGuildImpeach = (salt, pid, roleId) =>
  encodeClientPacket(salt, pid, 10, 18, w => w.u32(roleId));
// 10/12 改职位: roleId:u32, post:u8 (GUILD_POST)
export const encodeGuildChangePost = (salt, pid, roleId, post) =>
  encodeClientPacket(salt, pid, 10, 12,
    w => w.u32(roleId).u8(post));
// 10/15 入会设置: isApp:u8 (是否需审批), setLv:u16 (等级门槛)
export const encodeGuildSetAddFlag = (salt, pid, isApp, setLv) =>
  encodeClientPacket(salt, pid, 10, 15,
    w => w.u8(isApp ? 1 : 0).u16(setLv));
// 10/16 升级建筑: type:u8 (旧按钮 1/2/3)
export const encodeGuildUpdateBuild = (salt, pid, type) =>
  encodeClientPacket(salt, pid, 10, 16, w => w.u8(type));
// 10/17 处理入会申请: agree:u8 (1同意/0拒绝), roleId:u32
// (注意顺序: 旧 sendDealGuildApply(roleId, agree) 先写 agree)
export const encodeGuildDealApply = (salt, pid, roleId, agree) =>
  encodeClientPacket(salt, pid, 10, 17,
    w => w.u8(agree ? 1 : 0).u32(roleId));
// 10/19 宣战: guildId:u32
export const encodeGuildDeclareWar = (salt, pid, guildId) =>
  encodeClientPacket(salt, pid, 10, 19, w => w.u32(guildId));

// ---- 活动 C->S (app.TQkyOx send_25_*, sys25) ----
// 25/1 操作: actId:i32, operate:u8 (Operate c*), 参数按
// 配置 ActivityType 分支: 鉴定/膜拜/鼓舞/累充/折扣/特惠/
// 签到/七日/投资/WarTask/首充/兑换/二充 写 u8(param[0]);
// War 写 u8(param[0])+u8(param[1]); 其余写 i32(param[0])
// (旧条件 "...|| ISYR.IndividualsSports" 漏写比较恒真,
// 本应 u8 的兜底分支永不达, 线上实际恒 i32, 复刻)。
// params 为空不写参数; 无配置旧客户端不发包 (会话层校验)。
const ACTIVITY_BYTE_PARAM_TYPES = new Set([
  2, 4, 8, 10001, 10002, 10015, 10005, 10004, 10006, 15,
  10003, 10017, 10021,
]);
export const encodeActivityOperate =
  (salt, pid, actId, operate, params = null, activityType = null) =>
  encodeClientPacket(salt, pid, 25, 1, w => {
    w.i32(actId).u8(operate);
    if (params && params.length) {
      if (ACTIVITY_BYTE_PARAM_TYPES.has(activityType)) w.u8(params[0]);
      else if (activityType === 14) w.u8(params[0]).u8(params[1] ?? 0);
      else w.i32(params[0]);
    }
  });
// 25/2 拉单个活动详情: actId:i32 (打开页签/25/8 回包时发)
export const encodeActivityRequest = (salt, pid, actId) =>
  encodeClientPacket(salt, pid, 25, 2, w => w.i32(actId));
// 25/3 YY 新手礼包领取 (空载荷, 渠道残留)
export const encodeActivity25_3 = (salt, pid) =>
  encodeClientPacket(salt, pid, 25, 3);
// 25/4-11 YY/VIP 礼包领取: dayOrIndex:u8 (渠道残留;
// 4登录/5等级/6贵族/7YY会员新服/8每日/9每周/10VIP/
// 11超玩, 旧还会跳第三方 openYYVip, 不复刻)
export const encodeActivityGift = (salt, pid, msg, dayOrIndex) => {
  if (!Number.isInteger(msg) || msg < 4 || msg > 11)
    throw new RangeError(`activity gift msg ${msg} not in 4-11`);
  return encodeClientPacket(salt, pid, 25, msg,
    w => w.u8(dayOrIndex));
};
// 25/15 拉秘境三分数 (空载荷)
export const encodeActivitySecretScores = (salt, pid) =>
  encodeClientPacket(salt, pid, 25, 15);

// ---- 好友 C->S (app.KWGP send*, sys41) ----
// 41/3 拉列表: type:u8 (1好友/2黑名单/3关注, FriendState;
// 打开对应页签时发, 进图服务端亦主动下发好友/关注)
export const encodeFriendListRequest = (salt, pid, type) =>
  encodeClientPacket(salt, pid, 41, 3, w => w.u8(type));
// 41/1 加好友 / 41/5 加关注 / 41/4 加黑名单:
// id:u32, nickName:string (按名字添加传 id=0,
// 按 id 添加传 nickName="", 见 FriendAddGoodFriendView)
export const encodeFriendAdd = (salt, pid, roleId = 0, nickName = "") =>
  encodeClientPacket(salt, pid, 41, 1,
    w => w.u32(roleId).string(nickName));
export const encodeFriendAddConcern = (salt, pid, roleId = 0, nickName = "") =>
  encodeClientPacket(salt, pid, 41, 5,
    w => w.u32(roleId).string(nickName));
export const encodeFriendAddBlack = (salt, pid, roleId = 0, nickName = "") =>
  encodeClientPacket(salt, pid, 41, 4,
    w => w.u32(roleId).string(nickName));
// 41/2 回复好友申请: isAgree:u8 (1同意/0拒绝), id:u32
// (注意顺序: 先 isAgree 后 id)
export const encodeFriendReply = (salt, pid, roleId, agree) =>
  encodeClientPacket(salt, pid, 41, 2,
    w => w.u8(agree ? 1 : 0).u32(roleId));
// 41/9 全部接受申请 (空载荷) / 41/8 拉仇人报告 (空载荷)
export const encodeFriendAcceptAll = (salt, pid) =>
  encodeClientPacket(salt, pid, 41, 9);
export const encodeFriendReportRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 41, 8);
// 41/7 删除: type:u8 (1好友/2黑名单/3关注), id:u32,
// nickName:string (旧调用恒传 "")
export const encodeFriendDelete = (salt, pid, type, roleId, nickName = "") =>
  encodeClientPacket(salt, pid, 41, 7,
    w => w.u8(type).u32(roleId).string(nickName));
// 41/6 设关注颜色: color:u8 (色值枚举未核), id:u32
export const encodeFriendSetConcernColor = (salt, pid, roleId, color) =>
  encodeClientPacket(salt, pid, 41, 6,
    w => w.u8(color).u32(roleId));

// ---- 邮件 C->S (app.MailMgr send_50_*, sys50) ----
// 50/1 标已读: state:u8 (旧调用恒 1), id:f64
export const encodeMailRead = (salt, pid, id, state = 1) =>
  encodeClientPacket(salt, pid, 50, 1, w => w.u8(state).f64(id));
// 50/2 删除单封: id:f64
export const encodeMailDelete = (salt, pid, id) =>
  encodeClientPacket(salt, pid, 50, 2, w => w.f64(id));
// 50/3 领取单封附件: id:f64
export const encodeMailClaimAttach = (salt, pid, id) =>
  encodeClientPacket(salt, pid, 50, 3, w => w.f64(id));
// 50/4 删除已完成 (空载荷) / 50/5 一键领取 (空载荷, 无回包
// handler, 结果经 50/4 attachIds 回)
export const encodeMailDeleteCompleted = (salt, pid) =>
  encodeClientPacket(salt, pid, 50, 4);
export const encodeMailClaimAll = (salt, pid) =>
  encodeClientPacket(salt, pid, 50, 5);
// 50/6 批量删除: count:u8, id:f64[count] (旧 >120 清理用)
export const encodeMailDeleteBatch = (salt, pid, ids) =>
  encodeClientPacket(salt, pid, 50, 6, w => {
    w.u8(ids.length);
    for (const id of ids) w.f64(id);
  });

// ---- 称号 C->S (app.TitleMgr send54_*, sys54) ----
// 54/1 拉普通称号列表 (空载荷, TitleView.init 发) /
// 54/3 拉自定义称号列表 (空载荷, TitleView2.init 发)
export const encodeTitleListRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 54, 1);
export const encodeCustomTitleListRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 54, 3);
// 54/2 佩戴普通称号: titleId:i16 (0=卸下) /
// 54/4 佩戴自定义称号: titleId:i16 (0=卸下)
export const encodeTitleWear = (salt, pid, titleId) =>
  encodeClientPacket(salt, pid, 54, 2, w => w.i16(titleId));
export const encodeCustomTitleWear = (salt, pid, titleId) =>
  encodeClientPacket(salt, pid, 54, 4, w => w.i16(titleId));

// ---- 时装 C->S (时装 Mgr send_51_*, sys51) ----
// 51/1 拉时装列表 (空载荷, 进图初始化/打开面板发)
export const encodeFashionListRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 51, 1);
// 51/2 佩戴切换: id:i32, state:u8 (1佩戴/0卸下, 旧按钮按
// 当前 state 取反)
export const encodeFashionWear = (salt, pid, id, state) =>
  encodeClientPacket(salt, pid, 51, 2,
    w => w.i32(id).u8(state ? 1 : 0));
// 51/3 激活: id:i32 / 51/4 升级: id:i32
export const encodeFashionActivate = (salt, pid, id) =>
  encodeClientPacket(salt, pid, 51, 3, w => w.i32(id));
export const encodeFashionUpgrade = (salt, pid, id) =>
  encodeClientPacket(salt, pid, 51, 4, w => w.i32(id));

// ---- 兵魂 C->S (app.SoldierSoulMgr send_58_*, sys58) ----
// 全部 writeByte (i8); 首字节恒 1 (调用方全传 1, 语义
// 未定性疑区服/类型标记), 参数校验在会话层。
// 58/1 拉兵魂列表 (SoldierSoulWin 打开发)
export const encodeSoldierSoulListRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 58, 1, w => w.i8(1));
// 58/2 升阶/星/级: 1, weaponID, kind (1阶/2星/3级),
// cur (当前阶/星/级), selectMask (升星替代材料勾选
// 位掩码 1<<idx, 升阶/升级恒 0)
export const encodeSoldierSoulUpgrade =
  (salt, pid, weaponID, kind, cur, selectMask = 0) =>
    encodeClientPacket(salt, pid, 58, 2,
      w => w.i8(1).i8(weaponID).i8(kind).i8(cur).i8(selectMask));
// 58/3 洗炼: 1, weaponID, selectMask (替代材料勾选位掩码)
export const encodeSoldierSoulRefine = (salt, pid, weaponID, selectMask = 0) =>
  encodeClientPacket(salt, pid, 58, 3,
    w => w.i8(1).i8(weaponID).i8(selectMask));
// 58/4 确认替换洗炼属性: 1, weaponID
export const encodeSoldierSoulReplaceRefine = (salt, pid, weaponID) =>
  encodeClientPacket(salt, pid, 58, 4, w => w.i8(1).i8(weaponID));

// ---- 成就/勋章 C->S (app.AchievementMgr send*, sys28) ----
// 28/1 拉成就列表: page:i8 (AchievePageConfig 行 id,
// AchievementView 打开/切页发)
export const encodeAchievementListRequest = (salt, pid, page) =>
  encodeClientPacket(salt, pid, 28, 1, w => w.i8(page));
// 28/2 领取成就奖励: id:i32 (仅 nSate=1 行按钮发)
export const encodeAchievementGetGift = (salt, pid, id) =>
  encodeClientPacket(salt, pid, 28, 2, w => w.i32(id));
// 28/3 拉页红点 (空载荷, 28/2 成功后旧 Mgr 自动发) /
// 28/11 拉勋章数据 (空载荷, 切勋章页签发) /
// 28/12 勋章升级 (空载荷, 升级按钮发)
export const encodeAchievementRedDotRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 28, 3);
export const encodeMedalDataRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 28, 11);
export const encodeMedalUpLevel = (salt, pid) =>
  encodeClientPacket(salt, pid, 28, 12);

// ---- 商店 C->S (app.ShopMgr send*, sys12) ----
// 12/1 拉商店列表: shopType:i8, shopSmallType:i8
// (ShopView 打开/切页签、行会/战令页签发)
export const encodeShopListRequest = (salt, pid, shopType, shopSmallType) =>
  encodeClientPacket(salt, pid, 12, 1,
    w => w.i8(shopType).i8(shopSmallType));
// 12/2 购买: shopType:i8, shopSmallType:i8, shopId:i8
// (列表 shopId 是 i32, 发送截断为 byte, 会话层校验
// 1-127), npcCog:u64 (writeNumber, 商城/杂货取
// 12/3 下发值、行会/战令/礼包传 0), count:i32
// (批量购买数量, 单买 1)
export const encodeShopBuy =
  (salt, pid, shopType, shopSmallType, shopId, npcCog, count = 1) =>
    encodeClientPacket(salt, pid, 12, 2,
      w => w.i8(shopType).i8(shopSmallType).i8(shopId)
        .u64(npcCog).i32(count));

// ---- 转生/经脉 C->S (app.CircleMgr/MeridiansMgr, sys11) ----
// 11/1 拉兑换次数 (RoleExchangView 打开时发, 空载荷) /
// 11/2 转生 (RoleCircleView 按钮校验通过后发, 空载荷) /
// 11/4 经脉升级 (MeridiansView 按钮发, 空载荷)
export const encodeExchangeListRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 11, 1);
export const encodeCircleUp = (salt, pid) =>
  encodeClientPacket(salt, pid, 11, 2);
export const encodeMeridiansUp = (salt, pid) =>
  encodeClientPacket(salt, pid, 11, 4);
// 11/3 兑换转生修为: type:i8 (ExchangCircleConfig 行
// type, 真实配置 1/2/3; RoleExchangItemView 按钮发)
export const encodeExchangeCircle = (salt, pid, type) =>
  encodeClientPacket(salt, pid, 11, 3, w => w.i8(type));

// ---- 祝福 C->S (app.BlessMgr, sys18) ----
// 18/1 祝福: value:i8 (writeByte; 旧全部调用点
// 恒传 1, byte 语义未定性, 常量 blessten=10
// 旧从不发送不冒充十连, 见 bless.mjs)
export const encodeBless = (salt, pid, value = 1) =>
  encodeClientPacket(salt, pid, 18, 1, w => w.i8(value));

// ---- 强化 C->S (app.StrengthenMgr, sys29) ----
// 29/1 拉强化数据: type:i8 (StrengthenType
// 1=Equip/2=Four/3=Special/4=RingJob/
// 5=WordFormu; 登录旧自动发 1/3/4/2, 各视图
// 打开再发本类, 见 strengthen.mjs)
export const encodeStrengthenInit = (salt, pid, type) =>
  encodeClientPacket(salt, pid, 29, 1, w => w.i8(type));
// 29/2 强化: type:i8, pos:i8 (Equip 目标部位/
// Four 与 WordFormu 页签+1/特戒选中行 pos)
export const encodeStrengthenInfo = (salt, pid, type, pos) =>
  encodeClientPacket(salt, pid, 29, 2,
    w => w.i8(type).i8(pos));

// ---- Boss C->S (app.UyfaJ, sys49) ----
// 49/1 拉 Boss 列表: 空载荷 (进图初始化自动
// 发一次, BossView/DimensionBossView 打开
// 各发一次, 见 boss.mjs)
export const encodeBossListRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 49, 1);
// 49/2 前往 Boss: bossId:i32, entityid:i32
// (entityid 取 BossConfig[bossId].entityid,
// 旧 send_49_2 先写 bossModel.bossId)
export const encodeBossGoto = (salt, pid, bossId, entityid) =>
  encodeClientPacket(salt, pid, 49, 2,
    w => w.i32(bossId).i32(entityid));

// ---- 神魔 C->S (app.GhostMgr, sys31) ----
// 31/1 拉神魔列表: 空载荷 (进图初始化自动
// 发一次, GhostView 打开再发, 见 ghost.mjs)
export const encodeGhostListRequest = (salt, pid) =>
  encodeClientPacket(salt, pid, 31, 1);
// 31/2 修炼: id:i8 (demonsbodyConfig pos
// 1-5), useYuanbao:i8 (checkYes 元宝代替
// 神魔结晶开关 0/1)
export const encodeGhostUp =
  (salt, pid, id, useYuanbao = 0) =>
    encodeClientPacket(salt, pid, 31, 2,
      w => w.i8(id).i8(useYuanbao));

// ---- 仓库 C->S (app.WarehouseMgr, sys23) ----
// 23/1 拉仓库全量: 空载荷 (WarehouseWin
// 打开时发, 进图不自动发, 见 warehouse.mjs)
export const encodeWarehouseListRequest =
  (salt, pid) => encodeClientPacket(salt, pid, 23, 1);
// 23/2 存入: series:f64 (ItemSeries.
// writeToBytes 只写 createTime)
export const encodeWarehouseSave =
  (salt, pid, series) =>
    encodeClientPacket(salt, pid, 23, 2,
      w => w.f64(series));
// 23/3 取出: series:f64 (同上)
export const encodeWarehouseTake =
  (salt, pid, series) =>
    encodeClientPacket(salt, pid, 23, 3,
      w => w.f64(series));
// 23/6 整理: 空载荷 (finishingBtn 直发)
export const encodeWarehouseTidy =
  (salt, pid) => encodeClientPacket(salt, pid, 23, 6);

// ---- 全局 C->S (app.edHC, sys26) ----
// 26/4 空载荷: 无任何调用点 (死发送, 只编码
// 透出, 语义未命名不冒充, 见 global.mjs)
export const encodeGlobal4Request =
  (salt, pid) => encodeClientPacket(salt, pid, 26, 4);
// 26/6 上报 QQ 蓝钻身份: blueType/year/level:i8
// (QQ 平台进图 initPlatformFuli 发)
export const encodeGlobalQQBlueReport =
  (salt, pid, blueType, year, level) =>
    encodeClientPacket(salt, pid, 26, 6,
      w => w.i8(blueType).i8(year).i8(level));
// 26/7 拉 QQ 蓝钻礼包状态: 空载荷 (回包
// 26/7 空 handler, 数据走 26/82)
export const encodeGlobalQQGiftRequest =
  (salt, pid) => encodeClientPacket(salt, pid, 26, 7);
// 26/8 领 QQ 蓝钻礼包: type:i8 (1新手/2成长/
// 3每日), sub:i8 (成长 day/每日 giftType)
export const encodeGlobalQQGiftClaim =
  (salt, pid, type, sub) =>
    encodeClientPacket(salt, pid, 26, 8,
      w => w.i8(type).i8(sub));
// 26/40 改名: series:f64 (改名卡 ItemSeries)
// + name:string (结果走 26/79; QQ/YY 旧先走
// 第三方文本过滤, 本层不复刻直发游戏包)
export const encodeGlobalChangeName =
  (salt, pid, series, name) =>
    encodeClientPacket(salt, pid, 26, 40,
      w => w.f64(series).string(name));
// 26/44 拉附近玩家: 空载荷 (好友/队伍附近页签)
export const encodeGlobalNearPlayersRequest =
  (salt, pid) => encodeClientPacket(salt, pid, 26, 44);
// 26/45 拉各转人数: 空载荷 (转生窗打开 +
// 11/2 转生成功自动补发)
export const encodeGlobalRoleCircleRequest =
  (salt, pid) => encodeClientPacket(salt, pid, 26, 45);
// 26/46 膜拜: type:i32 (RankDetailType) +
// name:string (榜首名)
export const encodeGlobalWorship =
  (salt, pid, type, name) =>
    encodeClientPacket(salt, pid, 26, 46,
      w => w.i32(type).string(name));
// 26/61 福利卡购买: type:i8 (cardBuytype1-4)
export const encodeGlobalBuyCard =
  (salt, pid, type) =>
    encodeClientPacket(salt, pid, 26, 61,
      w => w.i8(type));
// 26/62 福利卡续购确认: type:i8 (已购/计时
// 分支 buyTips 查背包容量后发)
export const encodeGlobalBuyCardConfirm =
  (salt, pid, type) =>
    encodeClientPacket(salt, pid, 26, 62,
      w => w.i8(type));
// 26/63 激活码兑换: code:string (结果 26/80)
export const encodeGlobalRedeemCode =
  (salt, pid, code) =>
    encodeClientPacket(salt, pid, 26, 63,
      w => w.string(code));
// 26/64 狂暴开启: 空载荷 (ViolentStateWin
// 查余额后发)
export const encodeGlobalViolentOpen =
  (salt, pid) => encodeClientPacket(salt, pid, 26, 64);
// 26/65 拉排行榜: type:i16 (RankDetailType) +
// count:i8 (膜拜榜 4/100, 回包 26/65)
export const encodeGlobalRankRequest =
  (salt, pid, type, count) =>
    encodeClientPacket(salt, pid, 26, 65,
      w => w.i16(type).i8(count));
// 26/66 拉沙城信息: 空载荷 (沙城窗打开发)
export const encodeGlobalShabakRequest =
  (salt, pid) => encodeClientPacket(salt, pid, 26, 66);
// 26/67 官职晋升: 空载荷 (GuanZhiView 查
// 材料后发, 无注册回包靠属性变化)
export const encodeGlobalOfficeUp =
  (salt, pid) => encodeClientPacket(salt, pid, 26, 67);
// 26/68 拉摇钱树次数: 空载荷 (进图自动发 +
// 福利窗打开再发, 回包 26/83)
export const encodeGlobalCashCowRequest =
  (salt, pid) => encodeClientPacket(salt, pid, 26, 68);
// 26/69 摇钱树摇一次: 空载荷 (视图先查开放
// 与次数)
export const encodeGlobalCashCowClaim =
  (salt, pid) => encodeClientPacket(salt, pid, 26, 69);
// 26/70 拉累计在线: 空载荷 (窗打开, 回包 26/85)
export const encodeGlobalCumulativeRequest =
  (salt, pid) => encodeClientPacket(salt, pid, 26, 70);
// 26/71 领累计在线: type:i8 + id:i32
export const encodeGlobalCumulativeClaim =
  (salt, pid, type, id) =>
    encodeClientPacket(salt, pid, 26, 71,
      w => w.i8(type).i32(id));
// 26/72 拉行会榜: type:i16 (跨服沙巴克
// 10021) + count:i8 (50, 回包 26/86)
export const encodeGlobalGuildRankRequest =
  (salt, pid, type, count) =>
    encodeClientPacket(salt, pid, 26, 72,
      w => w.i16(type).i8(count));
// 26/73 拉跨服排行榜: type:i16 (跨服膜拜 9) +
// count:i8 (100, 回包走 26/87/65 同 handler)
export const encodeGlobalCrossRankRequest =
  (salt, pid, type, count) =>
    encodeClientPacket(salt, pid, 26, 73,
      w => w.i16(type).i8(count));
// 26/94 查假人属性: rid:u32 (回包 26/94)
export const encodeGlobalDummyRequest =
  (salt, pid, rid) =>
    encodeClientPacket(salt, pid, 26, 94,
      w => w.u32(rid));

// ---- 副本 C->S (app.FuBenMgr, sys20) ----
// 20/1 fubenId:i32: 生产无调用点, 仅
// DebugView 手填发送, 语义未定性只透出
// 编码 (见 fuben.mjs)
export const encodeFuben1 = (salt, pid, fubenId) =>
  encodeClientPacket(salt, pid, 20, 1,
    w => w.i32(fubenId));
// 20/2 退出副本: fubenId:i32 (主界面
// suitBtn 确认窗后发 GameMap.fubenID,
// FightResultWin 退出亦发)
export const encodeFubenExit =
  (salt, pid, fubenId) =>
    encodeClientPacket(salt, pid, 20, 2,
      w => w.i32(fubenId));
// 20/3 fubenId:i32: FightResultWin 胜利
// (resultType==1) 退出前先发, 语义
// 未命名不冒充领奖
export const encodeFubenWin =
  (salt, pid, fubenId) =>
    encodeClientPacket(salt, pid, 20, 3,
      w => w.i32(fubenId));

// ---- 地面掉落 C->S (app.hADk, sys15) ----
// 15/9 本人拾取: count:i8 +
// count×packId:u32 (手动单件/自动
// 脚下格多件; 空数组旧不发, 会话
// 层拦截)。注意下行 15/10 是掉落
// 出生, 与上行 15/10 宠物拾取同号
// 不同布局。
export const encodeDropPickup =
  (salt, pid, packIds) =>
    encodeClientPacket(salt, pid, 15, 9,
      w => { w.i8(packIds.length);
             for (const id of packIds)
               w.u32(id); });
// 15/10 宠物拾取: 同构 count:i8 +
// count×packId:u32 (petChickDrop
// 范围选集)。
export const encodeDropPetPickup =
  (salt, pid, packIds) =>
    encodeClientPacket(salt, pid, 15, 10,
      w => { w.i8(packIds.length);
             for (const id of packIds)
               w.u32(id); });

// ---- 私人交易 C->S (app.XZAqnu, sys13) ----
// 13/1 发起交易: id:u32 + name:string
// (按名字发起传 id=0, 按 id 传 name="";
// 回包 13/1 邀请对方/13/3 开窗)
export const encodeTradeInvite =
  (salt, pid, id, name) =>
    encodeClientPacket(salt, pid, 13, 1,
      w => w.u32(id).string(name));
// 13/2 回复邀请: id:u32 + agree:i8
// (1 同意/0 拒绝, 同意等 13/3 开窗)
export const encodeTradeReply =
  (salt, pid, id, agree) =>
    encodeClientPacket(salt, pid, 13, 2,
      w => w.u32(id).i8(agree));
// 13/3 放/取物品: type:i8 (1 放/2 取下)
// + pos:i8 (0-4) + series:f64
// (取下 series=0; 注意下行 13/3 是开窗)
export const encodeTradePutItem =
  (salt, pid, type, pos, series) =>
    encodeClientPacket(salt, pid, 13, 3,
      w => w.i8(type).i8(pos).f64(series));
// 13/4 设自己货币: moneyType:i8
// (1 金币/4 元宝) + num:i32
// (回包 13/6 自己/13/7 对方)
export const encodeTradeSetMoney =
  (salt, pid, moneyType, num) =>
    encodeClientPacket(salt, pid, 13, 4,
      w => w.i8(moneyType).i32(num));
// 13/5 锁定: 空载荷 (视图 isDeals
// 才发; 注意下行 13/5 是对方格变化)
export const encodeTradeLock =
  (salt, pid) =>
    encodeClientPacket(salt, pid, 13, 5);
// 13/6 取消/关窗: 空载荷
// (PrivateDealsWin.close 无条件发)
export const encodeTradeCancel =
  (salt, pid) =>
    encodeClientPacket(salt, pid, 13, 6);
// 13/7 确认交易: 空载荷 (视图
// isDeals&&isLock 才发)
export const encodeTradeConfirm =
  (salt, pid) =>
    encodeClientPacket(salt, pid, 13, 7);

// ---- 设置 C->S (app.XwoNAr, sys17) ----
// 17/1 拉快捷键 (桌面进图初始化
// send_17_1, 空载荷, 回包 17/1)
// 17/11 同手机版 (send_17_11,
// 回包 17/11 转 post_17_1)
export const encodeSettingKeysRequest =
  (salt, pid) =>
    encodeClientPacket(salt, pid, 17, 1);
export const encodeSettingKeysRequestMobile =
  (salt, pid) =>
    encodeClientPacket(salt, pid, 17, 11);
// 17/2 设快捷键 (桌面): pos/type/
// id/oldPos 全 i32 (BagView 拖物品
// type0/技能 type1; 回包 17/2 合并)
// 17/12 同手机版 (PhoneMainView)
export const encodeSettingSetKey =
  (salt, pid, pos, type, id, oldPos) =>
    encodeClientPacket(salt, pid, 17, 2,
      w => w.i32(pos).i32(type)
            .i32(id).i32(oldPos));
export const encodeSettingSetKeyMobile =
  (salt, pid, pos, type, id, oldPos) =>
    encodeClientPacket(salt, pid, 17, 12,
      w => w.i32(pos).i32(type)
            .i32(id).i32(oldPos));
// 17/3 清除快捷键 (桌面): pos:i32
// (注意下行 17/3 是全量设置)
// 17/13 同手机版
export const encodeSettingClearKey =
  (salt, pid, pos) =>
    encodeClientPacket(salt, pid, 17, 3,
      w => w.i32(pos));
export const encodeSettingClearKeyMobile =
  (salt, pid, pos) =>
    encodeClientPacket(salt, pid, 17, 13,
      w => w.i32(pos));
// 17/4 开关类设置: group:i8 +
// key:i16 + value:i8 (key 口径各
// 组不同见 setting.mjs; 回包 17/4
// 单组重读, Recycle 组无回读分支)
export const encodeSettingSwitch =
  (salt, pid, group, key, value) =>
    encodeClientPacket(salt, pid, 17, 4,
      w => w.i8(group).i16(key)
            .i8(value));
// 17/5 数值类设置: 只写
// key:i8 + value:i32, 旧
// send_17_5 的 group 参数被丢弃
// 不发 (怪癖照实, 字节同旧; 注意
// 下行 17/5 是快捷键合并)
export const encodeSettingValue =
  (salt, pid, key, value) =>
    encodeClientPacket(salt, pid, 17, 5,
      w => w.i8(key).i32(value));
// 17/6 恢复本页默认: page:i8
// (SetUpView tabIndex+1, 页签序
// 与分组号不一致; 无下行 handler)
export const encodeSettingResetPage =
  (salt, pid, page) =>
    encodeClientPacket(salt, pid, 17, 6,
      w => w.i8(page));
// 17/7 物品全选/全不选: kind:i8
// (0 拾取/1 标记) + value:i8
// (SetUpItem.isSelected; 回包
// 17/7 空 handler)
export const encodeSettingSelectAll =
  (salt, pid, kind, value) =>
    encodeClientPacket(salt, pid, 17, 7,
      w => w.i8(kind).i8(value));

// ---- 锻造 C->S (app.ForgeMgr, sys19) ----
// 19/1 合成: Eid:u16 + times:i8
// (1|10; 回包 19/1 空通知)
export const encodeForgeMerge =
  (salt, pid, eid, times) =>
    encodeClientPacket(salt, pid, 19, 1,
      w => w.u16(eid).i8(times));
// 19/2 锻造: times:i8 (1|10;
// 回包 19/2 奖励列表)
export const encodeForge =
  (salt, pid, times) =>
    encodeClientPacket(salt, pid, 19, 2,
      w => w.i8(times));
// 19/3 拉概率档: 空载荷
// (ForgeView.open; 回包 19/3)
export const encodeForgeProbabilityRequest =
  (salt, pid) =>
    encodeClientPacket(salt, pid, 19, 3);
// 19/4 洗炼: tab:i8 (1身上/2背包)
// + series:f64 (ItemSeries.
// writeToBytes 只写 createTime)
// + seletePos:i8 (锁定属性位图
// 1<<RefiningReplaceConfig行id)
export const encodeForgeRefining =
  (salt, pid, tab, series, seletePos) =>
    encodeClientPacket(salt, pid, 19, 4,
      w => w.i8(tab).f64(series)
            .i8(seletePos));
// 19/5 洗炼替换: tab:i8 +
// series:f64 (确认框后)
export const encodeForgeRefiningReplace =
  (salt, pid, tab, series) =>
    encodeClientPacket(salt, pid, 19, 5,
      w => w.i8(tab).f64(series));
// 19/6 元宝回收一项: id:i32
// (YBrecoverConfig 行 id)
export const encodeForgeRecycle =
  (salt, pid, id) =>
    encodeClientPacket(salt, pid, 19, 6,
      w => w.i32(id));
// 19/7 拉回收状态: 空载荷
// (ForgeRecycleView.open/CD到期)
export const encodeForgeRecycleRequest =
  (salt, pid) =>
    encodeClientPacket(salt, pid, 19, 7);
// 19/8 升星: series:f64 +
// seletePos:i8 (付费替换位图
// 1<<UpstarPriceConfig行id)
export const encodeForgeUpStar =
  (salt, pid, series, seletePos) =>
    encodeClientPacket(salt, pid, 19, 8,
      w => w.f64(series).i8(seletePos));

// ---- 交易行 C->S (app.TradeLineMgr, sys27) ----
// 27/1 拉购买列表: 空载荷
// (BuyView.open/sendInfo;
// 回包 27/1 分桶列表)
export const encodeTradeBuyListRequest =
  (salt, pid) =>
    encodeClientPacket(salt, pid, 27, 1);
// 27/2 拉我的在售: 空载荷
// (IsSellingView.open/sendInfo)
export const encodeTradeSellingListRequest =
  (salt, pid) =>
    encodeClientPacket(salt, pid, 27, 2);
// 27/3 购买: index:writeNumber(u64)
// + btCount:writeInt(i32)
// + itemPrice:writeUnsignedInt(u32)
// (BuyItemView 确认框后)
export const encodeTradeBuy =
  (salt, pid, index, btCount, itemPrice) =>
    encodeClientPacket(salt, pid, 27, 3,
      w => w.u64(index).i32(btCount)
            .u32(itemPrice));
// 27/4 上架: series:f64
// (ItemSeries.writeToBytes 只写
// createTime) + price:u32
// (SellView 上架按钮)
export const encodeTradeSell =
  (salt, pid, series, price) =>
    encodeClientPacket(salt, pid, 27, 4,
      w => w.f64(series).u32(price));
// 27/6 下架: type:i8 (1 单件/
// 2 全部) + index:writeNumber(u64)
// (全部时 index 缺省 0)
export const encodeTradeUnsell =
  (salt, pid, type, index = 0n) =>
    encodeClientPacket(salt, pid, 27, 6,
      w => w.i8(type).u64(index));
// 27/7 领取: type:i8 (1 单件/
// 2 全部) + index:writeNumber(u64)
export const encodeTradeReceive =
  (salt, pid, type, index = 0n) =>
    encodeClientPacket(salt, pid, 27, 7,
      w => w.i8(type).u64(index));
// 27/8 拉领取列表: 空载荷
// (ReceiveView.open/sendInfo)
export const encodeTradeReceiveListRequest =
  (salt, pid) =>
    encodeClientPacket(salt, pid, 27, 8);

// ---- 宠物设置 C->S
// (app.PetSettingMgr sys34 +
// app.PetSettingTwoMgr sys35) ----
// 34/1 宠物状态: state:i8
// (writeByte; 1 休息/2 攻击,
// 旧切换发 1==state?2:1,
// updatePet 自动发 2)
export const encodePetState =
  (salt, pid, state) =>
    encodeClientPacket(salt, pid, 34, 1,
      w => w.i8(state));
// 34/2 召回跟随: 空载荷
// (petFollow 按钮)
export const encodePetFollow =
  (salt, pid) =>
    encodeClientPacket(salt, pid, 34, 2);
// 34/3: 空载荷 (旧无调用点,
// 死发送, 语义未命名)
export const encodePet34_3 =
  (salt, pid) =>
    encodeClientPacket(salt, pid, 34, 3);
// 35/1 拉圣宠列表: 空载荷
// (RolePetView/OtherRole
// PetView 打开)
export const encodePetListRequest =
  (salt, pid) =>
    encodeClientPacket(salt, pid, 35, 1);
// 35/2 圣宠展示切换:
// id:u32 (writeUnsignedInt;
// 展示发条目 id, 不展示发 0)
export const encodePetGoOut =
  (salt, pid, id) =>
    encodeClientPacket(salt, pid, 35, 2,
      w => w.u32(id));

// ---- PK 模式 C->S
// (app.PkMgr sys24) ----
// 24/3 设 PK 模式: mode:i8
// (writeByte; 1 和平/2 组队/
// 3 行会/4 敌对/5 全体,
// 6 阵营旧不可选仅展示;
// 无下行注册, 回读走属性
// AP_PK_MODE=45)
export const encodePkMode =
  (salt, pid, mode) =>
    encodeClientPacket(salt, pid, 24, 3,
      w => w.i8(mode));
// 跨服 33/1 发送/下行解码
// 见上方 encodeCrossApply/
// decodeCrossApplyResult
// (KFManager.s_33_1 空载荷/
// post_g_33_1 result:i8+
// 成功 host/serverId/
// kfRoleId/port), 折叠在
// kuafu.mjs KuafuStore。

// ---- 平台福利 C->S
// (app.FuLi4366Mgr sys32,
// 46 个 send_32_*; writeByte
// =i8, writeInt=i32。语义
// 见 platform4366.mjs 头注;
// 32/15 三参 vipLevel/
// loginWay/fcm, 旧写四
// i32 中间恒 0; 32/36/56/61
// 第二参旧默认 0; 32/42/45
// 无调用点死发送透出。)
export const PLATFORM4366_SEND_LAYOUTS = {
  1: [], 2: ["i8"], 3: [], 4: [],
  5: ["i8"], 6: [], 7: [], 8: [],
  9: ["i8"], 10: [], 11: [],
  12: ["i8"], 13: ["i8", "i8", "i8"],
  14: ["i8", "i8"],
  15: ["i32", "i32", "i32"],
  16: [], 17: [], 18: [],
  19: ["i8"], 20: ["i8"],
  24: ["i8"], 25: [], 26: [],
  27: ["i8"], 28: ["i8"], 29: [],
  35: ["i8"], 36: ["i8", "i8"],
  37: ["i8"], 38: ["i8"], 39: ["i8"],
  40: ["i8"], 41: [], 42: [],
  43: ["i8"], 44: ["i8"], 45: [],
  46: ["i8"], 47: [], 48: ["i8"],
  50: [], 51: ["i8"], 55: ["i8"],
  56: ["i8", "i8"], 60: [],
  61: ["i8", "i8"],
};
export const encodePlatform4366 =
  (salt, pid, msg, ...args) => {
    const layout =
      PLATFORM4366_SEND_LAYOUTS[msg];
    if (!layout)
      throw new RangeError(
        `platform4366 msg ${msg} no send`);
    return encodeClientPacket(
      salt, pid, 32, msg, (w) => {
        layout.forEach((kind, i) => {
          if (msg === 15 && i === 2)
            w.i32(0);
          w[kind](args[i] ?? 0);
        });
      });
  };
