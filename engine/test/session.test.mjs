// 无头会话状态机测试: 合成登录流 + 真实零区 fixture 全程回放
// (salt -> 255/2 -> 0/1 -> 进图洪峰 -> in-game), 及移动/锁定/施法
// 出站包形状与重连契约。不连服务器。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../src/codec.mjs";
import { PROP } from "../src/entity.mjs";
import { GameSession } from "../src/session.mjs";

const SALT = 0x1234;
function mkSession(now = () => 1700000000000) {
  const sent = [], events = [];
  const s = new GameSession({
    send: (b) => sent.push(Buffer.from(b)),
    onEvent: (e) => events.push(e),
    now,
  });
  return { s, sent, events };
}
const roleListPacket = (salt = SALT, accountId = 1001, roleId = 2002) =>
  C.encodeServerPacket(salt, 255, 2, (w) => {
    w.u32(1546).i8(1).i32(accountId).i8(1);
    w.u32(roleId).string("tester").u8(1).i8(0).i16(84).i16(5).i8(1).i8(0).i8(0).string("");
  });
const clientHead = (buf) => {
  const d = C.decodeClientPacket(buf);
  return { salt: d.salt, pid: d.pid, sys: d.sys, msg: d.msg, payload: d.payload };
};
function loginToRoles(s) {
  s.connect("acct", "tok", 1);
  s.handleFrame(new C.Writer().u16(SALT).bytes());
  s.handleFrame(roleListPacket());
}

test("登录流: FIRST_KEY -> salt -> 255/1 -> 255/2 -> 0/1, pid 递增", () => {
  const { s, sent } = mkSession();
  s.connect("acct", "tok", 1);
  assert.equal(s.state, "await-salt");
  assert.deepEqual([...sent[0]], [...C.encodeFirstKey()]);
  s.handleFrame(new C.Writer().u16(SALT).bytes());
  assert.equal(s.state, "await-roles");
  const check = clientHead(sent[1]);
  assert.deepEqual([check.salt, check.pid, check.sys, check.msg], [SALT, 0, 255, 1]);
  assert.equal(check.payload.string(), "acct");
  assert.equal(check.payload.string(), "tok");
  assert.deepEqual([check.payload.i32(), check.payload.i32()], [1, 1]);
  s.handleFrame(roleListPacket());
  assert.equal(s.state, "roles");
  assert.equal(s.accountId, 1001);
  assert.equal(s.roles[0].id, 2002);
  s.enterGame();
  assert.equal(s.state, "entering");
  const enter = clientHead(sent[2]);
  assert.deepEqual([enter.pid, enter.sys, enter.msg], [1, 0, 1]);
  assert.deepEqual([enter.payload.u32(), enter.payload.u32(), enter.payload.i32()],
    [1001, 2002, 0]);
});

test("心跳: 登录阶段 255/88 每 2s, 进图后停", () => {
  let t = 100000;
  const { s, sent } = mkSession(() => t);
  s.connect("a", "t", 1);
  assert.equal(s.tick(t), false); // await-salt 无 salt 不能发
  s.handleFrame(new C.Writer().u16(SALT).bytes());
  t += 1999; assert.equal(s.tick(t), false);
  t += 1; assert.equal(s.tick(t), true);
  const hb = clientHead(sent.at(-1));
  assert.deepEqual([hb.sys, hb.msg], [255, 88]);
  t += 2000; assert.equal(s.tick(t), true);
  s.handleFrame(roleListPacket());
  s.enterGame();
  t += 10000; assert.equal(s.tick(t), false); // entering 起停心跳
});

test("255/1 错误码 -> error 状态, code 取绝对值", () => {
  const { s, events } = mkSession();
  s.connect("a", "bad", 1);
  s.handleFrame(new C.Writer().u16(SALT).bytes());
  s.handleFrame(C.encodeServerPacket(SALT, 255, 1, (w) => w.i8(-1)));
  assert.equal(s.state, "error");
  assert.equal(s.loginError, 1);
  assert.ok(events.some((e) => e.type === "login-error" && e.code === 1));
});

test("建角成功回 255/3 空包并等新角色列表", () => {
  const { s, sent } = mkSession();
  loginToRoles(s);
  s.createRole("newbie", 0, 1);
  assert.deepEqual([clientHead(sent.at(-1)).sys, clientHead(sent.at(-1)).msg], [255, 4]);
  s.handleFrame(C.encodeServerPacket(SALT, 255, 3, (w) => w.i32(0).i8(0)));
  const ack = clientHead(sent.at(-1));
  assert.deepEqual([ack.sys, ack.msg, ack.payload.remaining], [255, 3, 0]);
  assert.equal(s.state, "await-roles");
});

test("重连: pid 不清, 新 salt 重发 255/1, 255/2 后自动重进已选角色", () => {
  const { s, sent } = mkSession();
  loginToRoles(s);
  s.enterGame();
  const pidBefore = s.pid;
  s.handleClose();
  assert.equal(s.state, "closed");
  s.reconnect();
  assert.deepEqual([...sent.at(-1)], [...C.encodeFirstKey()]);
  s.handleFrame(new C.Writer().u16(0x777).bytes());
  const check = clientHead(sent.at(-1));
  assert.deepEqual([check.salt, check.pid, check.sys, check.msg],
    [0x777, pidBefore, 255, 1]); // pid 延续不重置
  s.handleFrame(roleListPacket(0x777));
  const enter = clientHead(sent.at(-1));
  assert.deepEqual([enter.sys, enter.msg], [0, 1]); // 自动重进图
  assert.equal(s.state, "entering");
});

test("零区 fixture 全程回放: 登录->进图洪峰->in-game, 保活自动回 0/2", () => {
  const fx = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-zero-20261222.json", import.meta.url), "utf8"));
  const { s, sent } = mkSession();
  s.connect("XXXX", "X".repeat(32), 1);
  for (const f of fx.fixtureA) {
    if (f.dir !== "S") continue;
    s.handleFrame(Buffer.from(f.hex, "hex"));
    if (s.state === "roles") s.enterGame();
  }
  assert.equal(s.state, "in-game");
  assert.equal(s.decodeErrors, 0);
  // 帧统计: 255/2 尾随 6B 已透出 roleListTail 不计 remaining,
  // 28/3 洪峰计数
  assert.equal(s.frameStats.get("255/2").maxRemaining, 0);
  assert.deepEqual(s.roleListTail, [0, 2, 1, 0, 1, 0]);
  assert.equal(s.frameStats.get("28/3").count, 181);
  assert.equal(s.frameStats.get("28/3").maxRemaining, 0);
  assert.deepEqual(s.selfPos, { x: 108, y: 132, dir: s.selfPos.dir });
  assert.ok(s.map, "0/13 切图应已记录");
  assert.equal(s.store.entities.size, 6); // 自己 + 5 野猪
  // 2026-12-25 未注册下行定性后 fixture 全部帧均有注册:
  // 0/37x3、0/40x2、0/41、0/52、0/75、26/31、52/1
  // 真实字节恰好读完, unknownCount 归零
  assert.equal(s.store.unknownCount, 0);
  for (const k of ["0/37", "0/40", "0/41", "0/52",
                   "0/75", "26/31", "52/1"])
    assert.equal(s.frameStats.get(k).maxRemaining,
      0, `${k} 真实帧应恰好读完`);
  assert.equal(s.frameStats.get("0/37").count, 3);
  assert.equal(s.frameStats.get("0/40").count, 2);
  assert.equal(s.store.microReceive, 0);
  assert.deepEqual(s.store.areaValues, [0, 0]);
  const replies = sent.slice(1).map(clientHead).filter((h) => h.sys === 0 && h.msg === 2);
  assert.equal(replies.length, 10); // 0/10 x10 全部自动回 0/2
  // pid 全程严格递增
  const pids = sent.slice(1).map((b) => clientHead(b).pid);
  assert.deepEqual(pids, pids.map((_, i) => i));

  // 移动: 走位包坐标=当前格, 乐观更新; 0/8 纠正回原地
  const to = s.move(2);
  assert.deepEqual(to, { x: 109, y: 132 });
  const walk = clientHead(sent.at(-1));
  assert.deepEqual([walk.sys, walk.msg], [1, 2]);
  assert.deepEqual([walk.payload.i16(), walk.payload.i16(), walk.payload.i16()],
    [108, 132, 2]);
  s.handleFrame(C.encodeServerPacket(s.salt, 0, 8, (w) => w.u16(108).u16(132)));
  assert.deepEqual([s.selfPos.x, s.selfPos.y], [108, 132]);

  // 占用预检 (2026-12-26 零区实测): 路径格有活实体
  // 不发包只转方向返回 null; 跑的中间格同样挡; 死实体不挡
  const blocker = [...s.store.entities.values()]
    .find((e) => e.kind === "monster");
  blocker.props.set(PROP.AP_X, 109);
  blocker.props.set(PROP.AP_Y, 132);
  const sentBefore = sent.length;
  assert.equal(s.move(2), null);
  assert.equal(s.move(2, { run: true }), null);
  assert.equal(sent.length, sentBefore);
  assert.deepEqual([s.selfPos.x, s.selfPos.y, s.selfPos.dir],
    [108, 132, 2]);
  blocker.dead = true;
  assert.deepEqual(s.move(2), { x: 109, y: 132 });
  blocker.dead = false;

  // 普攻锁定 5/6 (17 字节) 与技能施法 5/2; skillId=0 拒绝发送
  const monster = [...s.store.entities.values()].find((e) => e.kind === "monster");
  s.lockTarget(monster.recog);
  assert.equal(sent.at(-1).length, 17);
  const lock = clientHead(sent.at(-1));
  assert.deepEqual([lock.sys, lock.msg], [5, 6]);
  assert.equal(lock.payload.u64(), monster.recog);
  // 拉技能列表 5/1 空载荷
  s.requestSkills();
  const skillReq = clientHead(sent.at(-1));
  assert.deepEqual([skillReq.sys, skillReq.msg], [5, 1]);
  assert.equal(sent.at(-1).length, 8);
  s.useSkill(7, monster.recog);
  const cast = clientHead(sent.at(-1));
  assert.deepEqual([cast.sys, cast.msg], [5, 2]);
  assert.equal(cast.payload.i16(), 7);
  assert.equal(cast.payload.u64(), monster.recog);
  assert.throws(() => s.useSkill(0, monster.recog), RangeError);
});

test("salt 不符/坏包不崩会话, 计数透出", () => {
  const { s, events } = mkSession();
  loginToRoles(s);
  s.handleFrame(C.encodeServerPacket(0x9999, 0, 10));
  s.handleFrame(Buffer.from([1, 2])); // 截断
  assert.equal(s.decodeErrors, 2);
  assert.equal(s.state, "roles");
  assert.equal(events.filter((e) => e.type === "decode-error").length, 2);
});
