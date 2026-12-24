// 装备 sys7 合成包验证 (零区抓包无 sys7, 布局核 main.min
// bPGzk/caJqU/StdItemType; nPos=type-1, suit 分桶怪癖见 equip.mjs)
import { test } from "node:test";
import assert from "node:assert/strict";
import { Writer, Reader, decodeClientPacket, encodeEquipRequest,
         encodeWearEquip, encodeTakeOffEquip } from "../src/codec.mjs";
import { EquipStore, equipSlotLabel, isSuitPos } from "../src/equip.mjs";
import { GameSession } from "../src/session.mjs";

function writeItem(w, o = {}) {
  const it = { series: 1.5, wItemId: 100, btQuality: 3, btStrong: 5,
    btCount: 1, nStrongMax: 10, inscriptLevel: 0, wIdentifySlotNum: 0,
    wStar: 4, nDeadlineMini: 0, smith: [], scenesId: 0, btFlag: 0,
    btLuck: 0, monsterId: 0, btDeportId: 0, btHandPos: 0, btSharp: 0,
    bagType: 1, topLine: "", refining: "", killName: "", ...o };
  w.f64(it.series).u16(it.wItemId).u8(it.btQuality).u8(it.btStrong)
   .u32(it.btCount).u8(it.nStrongMax).u8(it.inscriptLevel)
   .u16(it.wIdentifySlotNum).u16(it.wStar).u32(it.nDeadlineMini);
  for (let i = 0; i < 5; i++) w.u32(it.smith[i] ?? 0);
  w.u32(it.scenesId).u8(it.btFlag).i8(it.btLuck).u16(it.monsterId)
   .u8(it.btDeportId).i8(it.btHandPos).u8(it.btSharp).u16(it.bagType)
   .string(it.topLine).string(it.refining).string(it.killName);
  return it;
}
const readerOf = (w) => new Reader(w.bytes());

test("槽位标签与 suit 分桶: nPos 10-13 进 suit, 9/14/15 留主列表", () => {
  assert.equal(equipSlotLabel(0), "武器");
  assert.equal(equipSlotLabel(9), "魂玉");
  assert.equal(equipSlotLabel(13), "盾牌");
  assert.equal(equipSlotLabel(99), "槽位99");
  assert.deepEqual([9, 10, 13, 14].map(isSuitPos),
    [false, true, true, false]);
});

test("7/3 全量分桶 + 7/1 同槽替换 + 7/4 只更新 topLine/wStar + 7/2 脱下", () => {
  const equip = new EquipStore();
  const w = new Writer(); w.i8(4);
  writeItem(w, { series: 1.5, wItemId: 100 }); w.i8(0);   // 武器
  writeItem(w, { series: 2.5, wItemId: 200 }); w.i8(9);   // 魂玉 主列表
  writeItem(w, { series: 3.5, wItemId: 300 }); w.i8(10);  // 斗笠 suit
  writeItem(w, { series: 4.5, wItemId: 400 }); w.i8(13);  // 盾牌 suit
  const r = readerOf(w);
  const ev = equip.apply(7, 3, r);
  assert.equal(r.remaining, 0);
  assert.deepEqual([ev.type, ev.count, ev.suitCount], ["equip-full", 4, 2]);
  assert.equal(equip.loaded, true);
  assert.deepEqual(equip.all().map((it) => it.nPos), [0, 9, 10, 13]);
  assert.equal(equip.byPos(10).wItemId, 300);
  assert.equal(equip.bySeries(2.5).nPos, 9);

  // 7/1 替换武器槽, 旧件透出 replaced
  const w2 = new Writer();
  writeItem(w2, { series: 5.5, wItemId: 101, wStar: 7 }); w2.i8(0);
  const wear = equip.apply(7, 1, readerOf(w2));
  assert.equal(wear.replaced.series, 1.5);
  assert.equal(equip.byPos(0).wItemId, 101);
  assert.equal(equip.all().length, 4);

  // 7/4 只覆盖 topLine/wStar, 其余字段不动
  const w3 = new Writer(); w3.i8(0);
  writeItem(w3, { series: 999, wItemId: 555, wStar: 9, topLine: "极品" });
  const upd = equip.apply(7, 4, readerOf(w3));
  assert.equal(upd.item.series, 5.5);
  assert.equal(equip.byPos(0).topLine, "极品");
  assert.equal(equip.byPos(0).wStar, 9);
  assert.equal(equip.byPos(0).wItemId, 101);

  // 7/4 空槽不崩不造槽
  const w4 = new Writer(); w4.i8(6);
  writeItem(w4, { series: 6.5 });
  const upd2 = equip.apply(7, 4, readerOf(w4));
  assert.equal(upd2.item, null);
  assert.equal(equip.byPos(6), null);

  // 7/2 按 series 脱 suit 槽
  const w5 = new Writer();
  writeItem(w5, { series: 3.5, wItemId: 300 });
  const drop = equip.apply(7, 2, readerOf(w5));
  assert.equal(drop.item.nPos, 10);
  assert.equal(equip.byPos(10), null);
  assert.equal(equip.all().length, 3);
});

test("未做消息 7/5/7/15 与未知 sys 返回 null 不丢帧", () => {
  const equip = new EquipStore();
  assert.equal(equip.apply(7, 5, readerOf(new Writer())), null);
  assert.equal(equip.apply(7, 15, readerOf(new Writer())), null);
  assert.equal(equip.apply(8, 2, readerOf(new Writer())), null);
  // 7/3 空全量
  const ev = equip.apply(7, 3, readerOf(new Writer().i8(0)));
  assert.deepEqual([ev.count, equip.loaded], [0, true]);
});

test("装备请求编码: 7/3 空包, 7/1 series, 7/2 series+nPos", () => {
  const p = decodeClientPacket(encodeEquipRequest(7, 3));
  assert.deepEqual([p.salt, p.pid, p.sys, p.msg, p.payload.remaining],
    [7, 3, 7, 3, 0]);
  const wear = decodeClientPacket(encodeWearEquip(7, 4, 1234.5));
  assert.deepEqual([wear.sys, wear.msg], [7, 1]);
  assert.equal(wear.payload.f64(), 1234.5);
  assert.equal(wear.payload.remaining, 0);
  const off = decodeClientPacket(encodeTakeOffEquip(7, 5, 1234.5, 10));
  assert.deepEqual([off.sys, off.msg], [7, 2]);
  assert.equal(off.payload.f64(), 1234.5);
  assert.equal(off.payload.i8(), 10);
  assert.equal(off.payload.remaining, 0);
});

test("会话折叠 sys7 并透出事件, requestEquip/wear/takeOff 发包", () => {
  const sent = [], events = [];
  const s = new GameSession({ send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  s.state = "in-game"; s.salt = 9;
  s.requestEquip();
  s.wearEquip(5.5);
  s.takeOffEquip(5.5, 0);
  assert.deepEqual(sent.map((b) => { const p = decodeClientPacket(b);
    return [p.sys, p.msg]; }), [[7, 3], [7, 1], [7, 2]]);
  const w = new Writer(); w.i8(1);
  writeItem(w, { series: 5.5, wItemId: 100 }); w.i8(0);
  const frame = new Writer().u16(9).cmd(7, 3).raw(w.bytes()).bytes();
  const ev = s.handleFrame(frame);
  assert.equal(ev.type, "equip-full");
  assert.equal(s.equip.byPos(0).wItemId, 100);
  assert.ok(events.some((e) => e.type === "equip-full"));
  // 未做 7/15 计 unknown 不崩
  const before = s.store.unknownCount;
  const f15 = new Writer().u16(9).cmd(7, 15).i8(0).bytes();
  assert.equal(s.handleFrame(f15), null);
  assert.equal(s.store.unknownCount, before + 1);
});
