// 合成包往返测试: 字段布局全部由源码推导, 不连真实服务器。
// 运行: node --test client-lab/test/
import { test } from "node:test";
import assert from "node:assert/strict";
import * as C from "../src/codec.mjs";

const SALT = 0xBEEF;

test("握手 FIRST_KEY 小端字节", () => {
  assert.deepEqual([...C.encodeFirstKey()], [0xFF, 0xFF, 0x0F, 0xCA]); // 3390046207 = 0xCA0FFFFF
  assert.equal(C.decodeSalt(new C.Writer().u16(SALT).bytes()), SALT);
});

test("客户端包头 salt+pid+sys+msg, 无长度字段", () => {
  const pkt = C.encodeHeartbeat(SALT, 7);
  assert.equal(pkt.length, 8);
  const d = C.decodeClientPacket(pkt);
  assert.deepEqual([d.salt, d.pid, d.sys, d.msg], [SALT, 7, 255, 88]);
  assert.equal(d.payload.remaining, 0);
});

test("255/1 登录校验 string 编码 (u16长+UTF8+NUL)", () => {
  const pkt = C.encodeCheckAccount(SALT, 0, "OPENID", "tok", 2);
  const d = C.decodeClientPacket(pkt);
  assert.deepEqual([d.sys, d.msg], [255, 1]);
  assert.equal(d.payload.string(), "OPENID");
  assert.equal(d.payload.string(), "tok");
  assert.equal(d.payload.i32(), 2);
  assert.equal(d.payload.i32(), 2);
  assert.equal(d.payload.remaining, 0);
  // 中文按 UTF-8 字节计长
  const w = new C.Writer().string("黑白");
  assert.deepEqual([...w.bytes()], [6, 0, 0xE9, 0xBB, 0x91, 0xE7, 0x99, 0xBD, 0]);
});

test("255/4 建角 / 255/6 随机名 / 255/9 跨服校验", () => {
  let d = C.decodeClientPacket(C.encodeCreateRole(SALT, 1, "楼主", 0, 1));
  assert.deepEqual([d.sys, d.msg], [255, 4]);
  assert.equal(d.payload.string(), "楼主");
  assert.deepEqual([d.payload.u8(), d.payload.u8(), d.payload.u8(), d.payload.u8()], [0, 1, 0, 0]);
  assert.equal(d.payload.string(), "");
  assert.equal(d.payload.i32(), 0);

  d = C.decodeClientPacket(C.encodeRandomName(SALT, 2, 1));
  assert.deepEqual([d.sys, d.msg, d.payload.u8()], [255, 6, 1]);

  d = C.decodeClientPacket(C.encodeKfCheckAccount(SALT, 0, 123456, 900));
  assert.deepEqual([d.sys, d.msg], [255, 9]);
  assert.equal(d.payload.u32(), 123456);
  assert.equal(d.payload.u32(), 900);
});

test("0/1 选角进图 / 0/2 时间回应 / 33/1 跨服申请", () => {
  let d = C.decodeClientPacket(C.encodeEnterGame(SALT, 3, 42, 1001));
  assert.deepEqual([d.sys, d.msg], [0, 1]);
  assert.deepEqual([d.payload.u32(), d.payload.u32(), d.payload.i32()], [42, 1001, 0]);

  d = C.decodeClientPacket(C.encodeTimeReply(SALT, 4, 1700000000));
  assert.deepEqual([d.sys, d.msg, d.payload.u32()], [0, 2, 1700000000]);

  d = C.decodeClientPacket(C.encodeCrossApply(SALT, 5));
  assert.deepEqual([d.sys, d.msg, d.payload.remaining], [33, 1, 0]);
});

test("1/2 走 1/3 跑: x,y,dir:i16 + timer:u32", () => {
  for (const [fn, msg] of [[C.encodeWalk, 2], [C.encodeRun, 3]]) {
    const d = C.decodeClientPacket(fn(SALT, 9, 100, 200, 3, 123456));
    assert.deepEqual([d.sys, d.msg], [1, msg]);
    assert.deepEqual([d.payload.i16(), d.payload.i16(), d.payload.i16(), d.payload.u32()],
      [100, 200, 3, 123456]);
  }
});

test("5/2 施法: skill:i16 + recog:u64 + x,y:i16 + dir:u8", () => {
  const recog = (5n << 32n) | 77n;
  const d = C.decodeClientPacket(C.encodeUseSkill(SALT, 10, 26, recog, 101, 202, 4));
  assert.deepEqual([d.sys, d.msg], [5, 2]);
  assert.equal(d.payload.i16(), 26);
  assert.equal(d.payload.u64(), recog);
  assert.deepEqual([d.payload.i16(), d.payload.i16(), d.payload.u8()], [101, 202, 4]);
  assert.equal(d.payload.remaining, 0);
});

test("9/1 聊天发送 (无物品/带物品)", () => {
  let d = C.decodeClientPacket(C.encodeChat(SALT, 11, 1, "你好", ""));
  assert.deepEqual([d.sys, d.msg], [9, 1]);
  assert.equal(d.payload.u8(), 1);
  assert.equal(d.payload.string(), "你好");
  assert.equal(d.payload.string(), "");
  assert.equal(d.payload.u8(), 0);

  d = C.decodeClientPacket(C.encodeChat(SALT, 12, 4, "看装备", "某人",
    { createTime: 1700000000.5, wSeries: 9, btServer: 2, btReserve: 0 }));
  d.payload.u8(); d.payload.string(); d.payload.string();
  assert.equal(d.payload.u8(), 1);
  assert.equal(d.payload.f64(), 1700000000.5);
  assert.deepEqual([d.payload.u16(), d.payload.u8(), d.payload.u8()], [9, 2, 0]);
});

test("服务端包头 salt+sys+msg, salt 不符拒绝", () => {
  const pkt = C.encodeServerPacket(SALT, 255, 1, w => w.i8(-1));
  const d = C.decodeServerPacket(pkt, SALT);
  assert.deepEqual([d.sys, d.msg], [255, 1]);
  assert.deepEqual(C.decodeLoginError(d.payload), { code: -1 });
  assert.throws(() => C.decodeServerPacket(pkt, 0x1234), /salt mismatch/);
});

test("255/2 角色列表往返 (含 SimplePlayerInfo)", () => {
  const pkt = C.encodeServerPacket(SALT, 255, 2, w => {
    w.u32(30).i8(1).i32(42).i8(1);
    w.u32(1001).string("别无血").u8(3).i8(0).i16(45).i16(2).i8(1).i8(0).i8(0).string("黑白楼");
  });
  const d = C.decodeServerPacket(pkt, SALT);
  const out = C.decodeRoleList(d.payload);
  assert.equal(out.openDay, 30);
  assert.equal(out.accountId, 42);
  assert.deepEqual(out.roles, [{ id: 1001, name: "别无血", faceId: 3, sex: 0, level: 45,
    zsLevel: 2, job: 1, isBan: false, guildName: "黑白楼" }]);
  assert.deepEqual(out.tail, []);
  assert.equal(d.payload.remaining, 0);
});

test("255/2 尾随字节透出: 任意长度不影响角色解码", () => {
  // 零区 fixture 实测尾随 6B; live 曾见可变, 语义未定性只透出
  for (const tail of [[0, 2, 1, 0, 1, 0], [9], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]]) {
    const pkt = C.encodeServerPacket(SALT, 255, 2, w => {
      w.u32(30).i8(1).i32(42).i8(1);
      w.u32(1001).string("别无血").u8(3).i8(0).i16(45).i16(2).i8(1).i8(0).i8(0).string("");
      w.raw(tail);
    });
    const d = C.decodeServerPacket(pkt, SALT);
    const out = C.decodeRoleList(d.payload);
    assert.equal(out.roles.length, 1);
    assert.equal(out.roles[0].id, 1001);
    assert.deepEqual(out.tail, tail);
    assert.equal(d.payload.remaining, 0);
  }
  // count=0 带尾随同样透出
  const pkt = C.encodeServerPacket(SALT, 255, 2, w => {
    w.u32(30).i8(0).i32(42).i8(0).raw([7, 7]);
  });
  const out = C.decodeRoleList(C.decodeServerPacket(pkt, SALT).payload);
  assert.deepEqual(out.roles, []);
  assert.deepEqual(out.tail, [7, 7]);
});

test("255/3 建角结果 / 255/5 随机名 / 255/9 跨服账号", () => {
  let d = C.decodeServerPacket(C.encodeServerPacket(SALT, 255, 3, w => w.i32(0).i8(0)), SALT);
  assert.deepEqual(C.decodeCreateRoleResult(d.payload), { unknown: 0, error: 0 });

  d = C.decodeServerPacket(C.encodeServerPacket(SALT, 255, 5, w => w.i8(0).i8(0).utf("随机名")), SALT);
  assert.deepEqual(C.decodeRandomName(d.payload), { result: 0, flag: 0, name: "随机名" });

  d = C.decodeServerPacket(C.encodeServerPacket(SALT, 255, 9, w => w.i32(42)), SALT);
  assert.deepEqual(C.decodeKfAccount(d.payload), { accountId: 42 });
});

test("33/1 跨服结果 / 0/13 切图 / 0/8 位置校正", () => {
  let d = C.decodeServerPacket(C.encodeServerPacket(SALT, 33, 1,
    w => w.i8(0).string("10.0.0.1").u32(900).u32(555).u32(10001)), SALT);
  assert.deepEqual(C.decodeCrossApplyResult(d.payload),
    { result: 0, host: "10.0.0.1", serverId: 900, kfRoleId: 555, port: 10001 });

  d = C.decodeServerPacket(C.encodeServerPacket(SALT, 0, 13, w =>
    w.string("石墓一层").string("D001").i16(100).i16(0).i16(50).i16(60).u32(0).u32(0).i32(0).i32(0).i32(0)), SALT);
  const m = C.decodeMapChange(d.payload);
  assert.deepEqual([m.mapName, m.mapID, m.mapX, m.mapY], ["石墓一层", 100, 50, 60]);
  assert.equal(d.payload.remaining, 0);

  d = C.decodeServerPacket(C.encodeServerPacket(SALT, 0, 8, w => w.u16(51).u16(61)), SALT);
  assert.deepEqual(C.decodePositionCorrect(d.payload), { x: 51, y: 61 });
});

test("9/1 聊天广播 / 5/1 技能列表往返", () => {
  let d = C.decodeServerPacket(C.encodeServerPacket(SALT, 9, 1, w =>
    w.i8(1).string("某人").string("hello").i32(45).u64(999n).i8(0)), SALT);
  const chat = C.decodeChatMessage(d.payload);
  assert.deepEqual([chat.channel, chat.senderName, chat.message, chat.level, chat.playerId],
    [1, "某人", "hello", 45, 999n]);

  d = C.decodeServerPacket(C.encodeServerPacket(SALT, 5, 1, w =>
    w.i8(2).u16(26).u8(3).u32(0).i8(1).i8(0).u16(1).u8(1).u32(500).i8(0).i8(0)), SALT);
  assert.deepEqual(C.decodeSkillList(d.payload), [
    { skillId: 26, level: 3, resumeTickDelta: 0, isOpen: true, isDisable: false },
    { skillId: 1, level: 1, resumeTickDelta: 500, isOpen: false, isDisable: false }]);
});

test("截断包抛错而非静默读垃圾", () => {
  const pkt = C.encodeCheckAccount(SALT, 0, "OPENID", "tok", 2);
  const d = C.decodeClientPacket(pkt.subarray(0, pkt.length - 3));
  assert.throws(() => { d.payload.string(); d.payload.string(); d.payload.i32(); d.payload.i32(); },
    RangeError);
});
