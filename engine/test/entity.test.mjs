// 实体/属性解码测试: 合成包 + 2026-12-22 零区抓包真实字节回归
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../src/codec.mjs";
import * as E from "../src/entity.mjs";

const P = E.PROP;
const readerOf = (bytes) => new C.Reader(bytes);

test("属性表完整: 160 项, 特殊属性展开到线外 id", () => {
  assert.equal(E.PROP_NAMES.length, 160);
  assert.equal(P.AP_X, 1);
  assert.equal(P.NEXT_ACK_SKILLID, 107);
  const props = new Map();
  E.readProperty(readerOf(new C.Writer().u16(54).u16(3).bytes()), 107, props);
  assert.equal(props.get(P.ACK_SKILLID), 54);
  assert.equal(props.get(P.ACK_SKILLLEVEL), 3);
  // i32 属性 (AP_X) 与 u32 属性 (AP_HP) 符号区分
  const p2 = new Map();
  E.readProperty(readerOf(new C.Writer().i32(-5).bytes()), P.AP_X, p2);
  E.readProperty(readerOf(new C.Writer().u32(4000000000).bytes()), P.AP_HP, p2);
  assert.equal(p2.get(P.AP_X), -5);
  assert.equal(p2.get(P.AP_HP), 4000000000);
});

test("readMultiProperty: count + (id,值) 序列", () => {
  const w = new C.Writer().u8(2).u8(P.AP_HP).u32(123).u8(P.AP_LEVEL).u32(84);
  const props = E.readMultiProperty(readerOf(w.bytes()));
  assert.equal(props.get(P.AP_HP), 123);
  assert.equal(props.get(P.AP_LEVEL), 84);
});

test("buff 解码: readNumeric 各类型码", () => {
  const cases = [
    [1, (w) => w.i8(-3), -3], [2, (w) => w.u8(200), 200],
    [3, (w) => w.i16(-300), -300], [4, (w) => w.u16(60000), 60000],
    [5, (w) => w.i32(-70000), -70000], [6, (w) => w.u32(4000000000), 4000000000],
    [7, (w) => w.f32(1.5), 1.5],
  ];
  for (const [type, fill, want] of cases) {
    const w = new C.Writer().u16(9).i32(60).u8(type);
    fill(w);
    assert.deepEqual(E.decodeBuff(readerOf(w.bytes())),
      { id: 9, remainSec: 60, value: want });
  }
});

test("合成: 其他玩家 0/4 / 宠物 0/68 / NPC 0/69 字段对位且读完", () => {
  const w = new C.Writer().u64(42n).string("甲\\行会\\会长")
    .i16(10).i16(20).u32(9).u32(100).u32(50).u32(120).u32(60)
    .u16(750).i8(0).i8(1).u16(80).u32(5).u16(37).u16(37)
    .i32(0).i32(0).i16(1).u16(838).i8(3).u32(0).i32(0).u32(0)
    .i8(0).u32(0).u32(0).i32(0).u16(0).u16(0).i16(0).u32(0)
    .u32(0).u32(0).u16(0).u16(0).u32(0).u32(0)
    .u8(1).u16(7).i32(-1).u8(2).u8(5) // 1 个 buff
    .u32(1001).u32(0).u32(0).u32(0).u32(0).u32(0).i32(0).u32(0);
  const r = readerOf(w.bytes());
  const e = E.decodeOtherPlayer(r);
  assert.equal(r.remaining, 0);
  assert.equal(e.name, "甲");
  assert.equal(e.guildName, "行会");
  assert.equal(e.props.get(P.AP_X), 10);
  assert.equal(e.props.get(P.AP_LEVEL), 80);
  assert.equal(e.props.get(P.AP_ACTOR_ID), 1001);
  assert.deepEqual(e.buffs, [{ id: 7, remainSec: -1, value: 5 }]);

  const wp = new C.Writer().u8(4).u64(43n).string("宠物\\主人")
    .i16(11).i16(21).u32(30001).i8(2).u8(7)
    .u32(80).u32(0).u32(80).u32(0).i16(0).u16(0).u32(0).u32(0)
    .u64(42n).u16(99).u8(0);
  const rp = readerOf(wp.bytes());
  const pet = E.decodeMonster(rp, true);
  assert.equal(rp.remaining, 0);
  assert.equal(pet.kind, "pet");
  assert.equal(pet.handler, 42n);
  assert.equal(pet.props.get(P.ACTOR_HANDLER_NAME), "主人");
  assert.equal(pet.props.get(P.AP_LEVEL), 7);

  const wn = new C.Writer().u64(44n).string("铁匠").u16(12)
    .i16(30).i16(40).u32(20001).i8(4);
  const rn = readerOf(wn.bytes());
  const npc = E.decodeNpc(rn);
  assert.equal(rn.remaining, 0);
  assert.equal(npc.race, 2);
  assert.equal(npc.props.get(P.AP_ACTOR_ID), 12);
});

test("EntityStore: 出生/属性/移动/消失/未知消息", () => {
  const store = new E.EntityStore();
  const spawn = new C.Writer().u8(1).u64(7n).string("怪\\")
    .i16(5).i16(6).u32(30046).i8(0).u16(35)
    .u32(410).u32(0).u32(410).u32(0).i16(0).u16(0).u32(0).u32(0)
    .u16(45).u32(0).u8(0).i8(1).u32(0);
  assert.equal(store.apply(0, 67, readerOf(spawn.bytes())).type, "spawn");
  assert.equal(store.get(7n).props.get(P.AP_HP), 410);

  const hurt = new C.Writer().u64(7n).u8(1).u8(P.AP_HP).u32(300);
  assert.equal(store.apply(0, 6, readerOf(hurt.bytes())).applied, true);
  assert.equal(store.get(7n).props.get(P.AP_HP), 300);

  const walk = new C.Writer().u64(7n).i16(6).i16(6).u8(2);
  store.apply(0, 9, readerOf(walk.bytes()));
  assert.equal(store.get(7n).props.get(P.AP_X), 6);
  assert.equal(store.get(7n).props.get(P.AP_DIR), 2);

  // 0/52 已定性为未注册透出 (见 unknown_downlink.test),
  // 真未知消息仍计数返回 null
  assert.equal(store.apply(0, 52,
    readerOf(new Uint8Array([0]))).type,
    "unknown-downlink");
  assert.equal(store.apply(0, 99, readerOf(new Uint8Array([0]))), null);
  assert.equal(store.unknownCount, 1);

  const gone = new C.Writer().u64(7n);
  assert.equal(store.apply(0, 5, readerOf(gone.bytes())).existed, true);
  assert.equal(store.get(7n), undefined);
});

// ---- 真实字节回归 (零区进图下发) ----
const fx = JSON.parse(fs.readFileSync(
  new URL("../fixtures/capture-zero-20261222.json", import.meta.url), "utf8"));
const salt = fx.groups.A.salt;
const sFrames = fx.fixtureA.filter((f) => f.dir === "S" && f.sys !== null);

test("fixture 回放: 0/3 自己 + 0/67 怪物 x5 + 0/7 属性, 全部读完无残留", () => {
  const store = new E.EntityStore();
  let handled = 0;
  for (const f of sFrames) {
    const d = C.decodeServerPacket(Buffer.from(f.hex, "hex"), salt);
    if (f.sys === 0 && [3, 5, 6, 7, 9, 14, 15, 67, 68, 69].includes(f.msg)) {
      const ev = store.apply(f.sys, f.msg, d.payload);
      assert.ok(ev, `0/${f.msg} 应被处理`);
      assert.equal(d.payload.remaining, 0, `0/${f.msg} 应恰好读完`);
      handled++;
    }
  }
  assert.equal(handled, 1 + 5 + 5); // 0/3 x1, 0/67 x5, 0/7 x5
  const self = store.self;
  assert.ok(self, "自己实体应已创建");
  // 与同批 0/13 切图包的落点一致 (石墓一层 108,132)
  assert.equal(self.props.get(P.AP_X), 108);
  assert.equal(self.props.get(P.AP_Y), 132);
  assert.equal(self.props.get(P.AP_LEVEL), 84);
  assert.equal(self.props.get(P.AP_ACTOR_CIRCLE), 5);
  // 0/7 末包把 HP 刷到 17678 (= 0/7 首包的 AP_MAX_HP)
  assert.equal(self.props.get(P.AP_HP), 17678);
  assert.equal(self.props.get(P.AP_MAX_HP), 17678);

  const monsters = [...store.entities.values()].filter((e) => e.kind === "monster");
  assert.equal(monsters.length, 5);
  // 黑野猪配置 id 45 / 红野猪 44 (石墓一层刷怪配置), 满血出生
  assert.deepEqual(monsters.map((m) => m.props.get(P.AP_ACTOR_ID)).sort(),
    [44, 44, 44, 45, 45]);
  for (const m of monsters) {
    assert.equal(m.props.get(P.AP_HP), m.props.get(P.AP_MAX_HP));
    assert.ok(m.props.get(P.AP_X) > 0 && m.props.get(P.AP_Y) > 0);
  }
});
