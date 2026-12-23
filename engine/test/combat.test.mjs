// 战斗消息解码测试: 合成包字段对位 + 折叠进 EntityStore
// (无真实战斗抓包样本, 布局来自 main.min handler 逐项核对, 见 src/combat.mjs)
import { test } from "node:test";
import assert from "node:assert/strict";
import * as C from "../src/codec.mjs";
import * as E from "../src/entity.mjs";
import * as B from "../src/combat.mjs";

const rd = (w) => new C.Reader(w.bytes());
const drained = (r) => assert.equal(r.remaining, 0);

function storeWithSelfAndMonster() {
  const store = new E.EntityStore();
  store.entities.set("100", { kind: "self", recog: 100n, props: new Map(), buffs: [] });
  store.selfRecog = 100n;
  store.entities.set("200", { kind: "monster", recog: 200n,
    props: new Map([[E.PROP.AP_HP, 500], [E.PROP.ACK_SKILLID, 3],
                    [E.PROP.ACK_SKILLLEVEL, 2]]), buffs: [] });
  return store;
}

test("0/18 施法 / 0/19 命中 / 0/26 普攻 字段对位且读完", () => {
  let r = rd(new C.Writer().u64(200n).i16(14).u8(3).u8(5).u64(100n).i16(33).i16(44));
  assert.deepEqual(B.decodeCast(r), { recog: 200n, skillId: 14, level: 3,
    dir: 5, hitRecog: 100n, targetX: 33, targetY: 44 }); drained(r);
  r = rd(new C.Writer().u64(100n).u64(200n).u16(113).u32(987));
  assert.deepEqual(B.decodeHit(r), { sourceRecog: 100n, targetRecog: 200n,
    effId: 113, damage: 987 }); drained(r);
  r = rd(new C.Writer().u64(200n).u8(1).u8(7).u16(9).i32(-1));
  assert.deepEqual(B.decodeNormalHit(r), { recog: 200n, act: 1, dir: 7,
    unk: 9, unk2: -1 }); drained(r);
});

test("0/35 死亡 / 5/7 伤害 / 0/27 传送落点 字段对位", () => {
  let r = rd(new C.Writer().u64(200n).u64(100n).i8(1));
  assert.deepEqual(B.decodeDeath(r), { recog: 200n, killerRecog: 100n, flag: 1 });
  drained(r);
  r = rd(new C.Writer().u64(200n).i32(-120).i32(0).i32(30).i32(380));
  assert.deepEqual(B.decodeDamage(r), { recog: 200n, hp: -120, unk: 0,
    bong: 30, nowHp: 380 }); drained(r);
  r = rd(new C.Writer().u64(100n).u16(50).u16(60).u8(2).u32(1).u32(77));
  assert.deepEqual(B.decodeTeleporting(r), { recog: 100n, x: 50, y: 60,
    dir: 2, translateType: 1, effId: 77 }); drained(r);
});

test("buff read2 比出生 read 多 endTime2; 4/4 全量与 4/1 增加", () => {
  // 出生 read: id + remainSec + (type,value); read2 再加 endTime2:i32
  let r = rd(new C.Writer().u16(9).i32(60).u8(5).i32(-7).i32(123456));
  assert.deepEqual(B.decodeBuff2(r),
    { id: 9, remainSec: 60, value: -7, endTime2: 123456 }); drained(r);
  r = rd(new C.Writer().u8(2)
    .u16(9).i32(-1).u8(2).u8(5).i32(0)
    .u16(10).i32(30).u8(6).u32(4000000000).i32(999));
  const m = B.decodeSelfBuffs(r);
  assert.equal(m.buffs.length, 2);
  assert.equal(m.buffs[1].value, 4000000000); drained(r);
});

test("折叠: 施法改朝向/普攻带技能/伤害改血/死亡标记不删实体", () => {
  const store = storeWithSelfAndMonster();
  let ev = B.applyCombat(store, 0, 18,
    rd(new C.Writer().u64(200n).i16(14).u8(3).u8(5).u64(100n).i16(1).i16(2)));
  assert.equal(ev.type, "cast");
  assert.equal(store.get(200n).props.get(E.PROP.AP_DIR), 5);
  ev = B.applyCombat(store, 0, 26,
    rd(new C.Writer().u64(200n).u8(1).u8(7).u16(0).i32(0)));
  assert.equal(ev.skillId, 3); assert.equal(ev.skillLevel, 2);
  ev = B.applyCombat(store, 5, 7,
    rd(new C.Writer().u64(200n).i32(-120).i32(0).i32(0).i32(380)));
  assert.equal(store.get(200n).props.get(E.PROP.AP_HP), 380);
  ev = B.applyCombat(store, 0, 35,
    rd(new C.Writer().u64(200n).u64(100n).i8(1)));
  assert.equal(ev.killedBySelf, true);
  assert.equal(store.get(200n).dead, true);
  assert.equal(store.get(200n).props.get(E.PROP.AP_HP), 0);
  assert.ok(store.get(200n)); // 等 0/5 才移除
});

test("折叠: buff 增/值更新/按 type+group 删 (需 BuffConf) 与技能 CD", () => {
  const store = storeWithSelfAndMonster();
  B.applyCombat(store, 4, 1,
    rd(new C.Writer().u64(200n).u16(9).i32(60).u8(5).i32(10).i32(0)));
  B.applyCombat(store, 4, 1, // 同 id 重发 = 替换不叠加
    rd(new C.Writer().u64(200n).u16(9).i32(60).u8(5).i32(20).i32(0)));
  assert.equal(store.get(200n).buffs.length, 1);
  assert.equal(store.get(200n).buffs[0].value, 20);
  let ev = B.applyCombat(store, 4, 5,
    rd(new C.Writer().u64(200n).u16(9).u32(33)));
  assert.equal(ev.applied, true);
  assert.equal(store.get(200n).buffs[0].value, 33);
  // 无 BuffConf 时 4/2 只透出不删; 有配置才删
  ev = B.applyCombat(store, 4, 2, rd(new C.Writer().u64(200n).u8(1).u8(2)));
  assert.equal(ev.applied, false);
  assert.equal(store.get(200n).buffs.length, 1);
  ev = B.applyCombat(store, 4, 2, rd(new C.Writer().u64(200n).u8(1).u8(2)),
    { buffConf: (id) => (id === 9 ? { type: 1, group: 2 } : undefined) });
  assert.equal(ev.removed, 1);
  assert.equal(store.get(200n).buffs.length, 0);
  // 技能学会 + CD 回写
  B.applyCombat(store, 5, 2,
    rd(new C.Writer().u16(14).u8(3).u32(0).i8(1).i8(0)));
  ev = B.applyCombat(store, 5, 5, rd(new C.Writer().u16(14).u32(1500)));
  assert.equal(ev.applied, true);
  assert.equal(store.self.skills.get(14).resumeTickDelta, 1500);
});

test("未知战斗消息返回 null 并计数, 不抛错", () => {
  const store = storeWithSelfAndMonster();
  assert.equal(B.applyCombat(store, 0, 99, rd(new C.Writer().u8(1))), null);
  assert.equal(B.applyCombat(store, 9, 1, rd(new C.Writer().u8(1))), null);
  assert.equal(store.unknownCount, 2);
});
