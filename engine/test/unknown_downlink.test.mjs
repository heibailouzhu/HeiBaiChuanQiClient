// 零区 live 未注册下行定性接入 (2026-12-25 实测 10 帧):
// 0/40 g_0_40 改名 / 0/41 post_g_0_41 区域状态 /
// 0/75 post_0_75 微端领取状态为旧客户端有 handler
// 但引擎此前未接, 布局核旧 handler 合成验证;
// 0/37、0/52、26/31、52/1 旧客户端无注册
// (protocol-registry 无记录), 原样透出不猜语义。
import { test } from "node:test";
import assert from "node:assert/strict";
import { Writer, Reader, encodeServerPacket }
  from "../src/codec.mjs";
import { EntityStore, PROP, decodeRename,
         decodeAreaState, decodeMicroReceive }
  from "../src/entity.mjs";
import { applyServerMessage } from "../src/combat.mjs";
import { UnknownDownlinkStore }
  from "../src/unknown_downlink.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());

test("0/40 改名: recog+name 恰好读完, 折叠实体名", () => {
  const store = new EntityStore();
  store.entities.set("42", { kind: "player",
    recog: 42n, name: "旧名", props: new Map(),
    buffs: [] });
  const r = readerOf(new Writer().u64(42n)
    .string("新名字"));
  const ev = applyServerMessage(store, 0, 40, r);
  assert.equal(r.remaining, 0);
  assert.equal(ev.type, "rename");
  assert.equal(ev.applied, true);
  assert.equal(store.get(42n).name, "新名字");
  assert.equal(store.get(42n).props
    .get(PROP.ACTOR_NAME), "新名字");
  // 实体不存在: 旧不读 name, 本层读完 applied=false
  const r2 = readerOf(new Writer().u64(99n)
    .string("无人"));
  const ev2 = store.apply(0, 40, r2);
  assert.equal(r2.remaining, 0);
  assert.equal(ev2.applied, false);
  assert.deepEqual(decodeRename(readerOf(
    new Writer().u64(7n).string("甲"))),
    { recog: 7n, name: "甲" });
});

test("0/41 区域状态: name+count+i32[count], values 透出", () => {
  const store = new EntityStore();
  const r = readerOf(new Writer().string("安全区")
    .u8(4).i32(1).i32(-2).i32(0).i32(2147483647));
  const ev = applyServerMessage(store, 0, 41, r);
  assert.equal(r.remaining, 0);
  assert.equal(ev.type, "area-state");
  assert.equal(store.areaName, "安全区");
  assert.deepEqual(store.areaValues,
    [1, -2, 0, 2147483647]);
  // count=0 与 count>4 (旧数组 [0,0,0,0] 扩写) 均照读
  assert.deepEqual(decodeAreaState(readerOf(
    new Writer().string("").u8(0))),
    { name: "", count: 0, values: [] });
  const many = decodeAreaState(readerOf(
    new Writer().string("x").u8(6)
      .i32(1).i32(2).i32(3).i32(4).i32(5).i32(6)));
  assert.deepEqual(many.values, [1, 2, 3, 4, 5, 6]);
});

test("0/75 微端领取状态: i8 折叠, 默认 -1", () => {
  const store = new EntityStore();
  assert.equal(store.microReceive, -1);
  const r = readerOf(new Writer().i8(0));
  const ev = applyServerMessage(store, 0, 75, r);
  assert.equal(r.remaining, 0);
  assert.deepEqual([ev.type, ev.value, ev.received],
    ["micro-receive", 0, false]);
  assert.equal(store.microReceive, 0);
  const ev1 = store.apply(0, 75,
    readerOf(new Writer().i8(1)));
  assert.equal(ev1.received, true);
  assert.equal(store.microReceive, 1);
  assert.deepEqual(decodeMicroReceive(
    readerOf(new Writer().i8(-1))), { value: -1 });
});

test("0/37、0/52 未注册透出: 字节原样+计数, 不计 unknown", () => {
  const store = new EntityStore();
  for (const msg of [37, 52]) {
    const r = readerOf(new Writer().u32(0x01020304)
      .u8(9));
    const ev = applyServerMessage(store, 0, msg, r);
    assert.equal(r.remaining, 0);
    assert.equal(ev.type, "unknown-downlink");
    assert.equal(ev.unregistered, true);
    assert.deepEqual(ev.bytes, [4, 3, 2, 1, 9]);
    assert.equal(ev.count, 1);
  }
  assert.equal(store.unknownCount, 0);
  assert.equal(store.unknownDownlinks[37].count, 1);
  // 空 payload 亦可
  const ev = store.apply(0, 37, readerOf(new Writer()));
  assert.deepEqual(ev.bytes, []);
  assert.equal(ev.count, 2);
});

test("52/1 未注册透出仓: 只收 52/1, 其余 null", () => {
  const store = new UnknownDownlinkStore();
  const r = readerOf(new Writer().i32(-7).string("x"));
  const ev = store.apply(52, 1, r);
  assert.equal(r.remaining, 0);
  assert.equal(ev.type, "unknown-downlink");
  assert.deepEqual([ev.sys, ev.msg, ev.count],
    [52, 1, 1]);
  assert.equal(store.records["52/1"].count, 1);
  assert.equal(store.apply(52, 2,
    readerOf(new Writer())), null);
  assert.equal(store.apply(0, 37,
    readerOf(new Writer())), null);
  store.clear();
  assert.deepEqual(store.records, {});
});

test("会话派发: 7 条消息全有事件, unknownCount 不增", () => {
  const events = [];
  const s = new GameSession({
    send: () => {}, onEvent: (e) => events.push(e),
  });
  s.salt = 9;
  const frames = [
    [0, 37, (w) => w.u32(1)],
    [0, 40, (w) => w.u64(42n).string("改名")],
    [0, 41, (w) => w.string("区域").u8(2)
      .i32(3).i32(4)],
    [0, 52, (w) => w.u8(5)],
    [0, 75, (w) => w.i8(1)],
    [26, 31, (w) => w.u32(0)],
    [52, 1, (w) => w.u16(6)],
  ];
  for (const [sys, msg, fill] of frames)
    s.handleFrame(encodeServerPacket(9, sys, msg, fill));
  assert.equal(s.decodeErrors, 0);
  assert.equal(s.store.unknownCount, 0);
  assert.deepEqual(events.map((e) => e.type), [
    "unknown-downlink", "rename", "area-state",
    "unknown-downlink", "micro-receive",
    "global-unknown-downlink", "unknown-downlink",
  ]);
  for (const [sys, msg] of frames)
    assert.equal(
      s.frameStats.get(`${sys}/${msg}`).maxRemaining,
      0, `${sys}/${msg} 应恰好读完`);
  assert.equal(s.store.areaName, "区域");
  assert.equal(s.store.microReceive, 1);
  assert.equal(s.globalData.unknown31.count, 1);
  assert.equal(s.unknownDownlink
    .records["52/1"].count, 1);
});
