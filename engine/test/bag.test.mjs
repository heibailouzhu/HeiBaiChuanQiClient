// 背包 sys8 合成包验证 (零区抓包无 sys8, 布局核 main.min ThgMu/userItem)
import { test } from "node:test";
import assert from "node:assert/strict";
import { Writer, Reader, encodeBagRequest, encodeUseItem,
         decodeClientPacket } from "../src/codec.mjs";
import { decodeUserItem, decodeSmith, BagStore } from "../src/bag.mjs";
import { GameSession } from "../src/session.mjs";

function writeItem(w, o = {}) {
  const it = { series: 1700000000000.5, wItemId: 394, btQuality: 3,
    btStrong: 5, btCount: 12, nStrongMax: 10, inscriptLevel: 1,
    wIdentifySlotNum: 2, wStar: 4, nDeadlineMini: 100000,
    smith: [(9) | (0 << 8) | (25 << 16), (2) | (1 << 8) | (5000 << 16)],
    scenesId: 101, btFlag: 1, btLuck: -2, monsterId: 343, btDeportId: 0,
    btHandPos: -1, btSharp: 7, bagType: 1, topLine: "极品", refining: "",
    killName: "野猪王", ...o };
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

test("userItem 全字段解码恰好读完, smith 符号/浮点与期限换算", () => {
  const w = new Writer(); writeItem(w);
  const r = readerOf(w);
  const it = decodeUserItem(r);
  assert.equal(r.remaining, 0);
  assert.equal(it.series, 1700000000000.5);
  assert.equal(it.wItemId, 394);
  assert.equal(it.btCount, 12);
  assert.equal(it.btLuck, -2);
  assert.equal(it.bagType, 1);
  assert.equal(it.topLine, "极品");
  assert.equal(it.killName, "野猪王");
  assert.deepEqual(it.smith.map((s) => [s.type, s.value]),
    [[9, 25], [2, -0.5]]); // type2 浮点 /1e4 且负号
  assert.equal(it.deadlineSec, 1262275200 + 100000);
  assert.deepEqual(decodeSmith(0), { type: 0, value: 0, raw: 0 });
});

test("8/2 全量分桶 + 8/1 追加 + 8/4 改数 + 8/6 更新 + 8/3 删除", () => {
  const bag = new BagStore();
  let w = new Writer();
  w.i32(40).i32(60).i32(20).i16(3);
  writeItem(w, { series: 1.5, wItemId: 100, btCount: 3, bagType: 0 });
  writeItem(w, { series: 2.5, wItemId: 200, btCount: 1, bagType: 1 });
  writeItem(w, { series: 3.5, wItemId: 100, btCount: 7, bagType: 2 });
  let ev = bag.apply(8, 2, readerOf(w));
  assert.equal(ev.type, "bag-full");
  assert.deepEqual(bag.gridNums, [40, 60, 20]);
  assert.deepEqual(bag.tabSummary().map((t) => t.used), [1, 1, 1]);
  assert.equal(bag.countByItemId.get(100), 10);
  assert.equal(bag.loaded, true);

  w = new Writer(); w.i8(0);
  writeItem(w, { series: 4.5, wItemId: 300, btCount: 2, bagType: 0 });
  w.u8(1).u8(1);
  ev = bag.apply(8, 1, readerOf(w));
  assert.equal(ev.type, "bag-add");
  assert.equal(ev.showTips, true);
  assert.equal(ev.item.needShowBatchPanel, 1);
  assert.equal(bag.tabs[0].length, 2);

  // 8/1 失败码无物品体
  ev = bag.apply(8, 1, readerOf(new Writer().i8(1)));
  assert.deepEqual(ev, { type: "bag-add-failed", result: 1 });

  w = new Writer().f64(1.5).i16(9).bool(true).u8(0);
  ev = bag.apply(8, 4, readerOf(w));
  assert.equal(ev.increased, true);
  assert.equal(bag.bySeries.get(1.5).btCount, 9);
  assert.equal(bag.countByItemId.get(100), 16);

  w = new Writer();
  writeItem(w, { series: 2.5, topLine: "新词条", refining: "精炼+1" });
  ev = bag.apply(8, 6, readerOf(w));
  assert.equal(bag.bySeries.get(2.5).topLine, "新词条");
  assert.equal(bag.bySeries.get(2.5).refining, "精炼+1");
  assert.equal(bag.bySeries.get(2.5).wItemId, 200); // 其余字段不覆盖

  ev = bag.apply(8, 3, readerOf(new Writer().f64(1.5)));
  assert.equal(ev.item.wItemId, 100);
  assert.equal(bag.bySeries.has(1.5), false);
  assert.equal(bag.countByItemId.get(100), 7);
});

test("8/7/8/10/8/11/8/12/8/13 与未知 msg, bagType 越界收 overflow", () => {
  const bag = new BagStore();
  assert.deepEqual(bag.apply(8, 7, readerOf(new Writer().i16(394).i8(1))),
    { type: "bag-use-result", itemId: 394, isSuccess: 1 });
  assert.deepEqual(bag.apply(8, 10, readerOf(new Writer())), { type: "bag-tidy" });
  assert.deepEqual(bag.apply(8, 11, readerOf(new Writer().bool(true).i8(2))),
    { type: "bag-notice-11", isSuccess: true, type: 2 });
  bag.apply(8, 12, readerOf(new Writer().i32(2).i32(394).i32(3).i32(395).i32(0)));
  assert.equal(bag.surplusUse.get(394), 3);
  bag.apply(8, 13, readerOf(new Writer().i32(394).i32(2)));
  assert.equal(bag.surplusUse.get(394), 2);
  assert.equal(bag.apply(8, 99, readerOf(new Writer())), null);
  assert.equal(bag.apply(7, 2, readerOf(new Writer())), null);

  const w = new Writer(); w.i32(1).i32(1).i32(1).i16(1);
  writeItem(w, { series: 9.5, bagType: 7 });
  const ev = bag.apply(8, 2, readerOf(w));
  assert.equal(ev.overflow, 1);
  assert.equal(bag.bySeries.get(9.5).bagType, 7);
});

test("背包请求编码: 8/2 空包, 8/8 使用 series+flag+arg", () => {
  const p = decodeClientPacket(encodeBagRequest(7, 3));
  assert.deepEqual([p.salt, p.pid, p.sys, p.msg, p.payload.remaining],
    [7, 3, 8, 2, 0]);
  const u = decodeClientPacket(encodeUseItem(7, 4, 1234.5));
  assert.deepEqual([u.sys, u.msg], [8, 8]);
  assert.equal(u.payload.f64(), 1234.5);
  assert.equal(u.payload.u8(), 1);
  assert.equal(u.payload.i32(), 0);
  assert.equal(u.payload.remaining, 0);
});

test("会话折叠 sys8 并透出事件, requestBag 发 8/2+8/12", () => {
  const sent = [], events = [];
  const s = new GameSession({ send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  s.state = "in-game"; s.salt = 9;
  s.requestBag();
  assert.deepEqual(sent.map((b) => { const p = decodeClientPacket(b);
    return [p.sys, p.msg]; }), [[8, 2], [8, 12]]);
  const w = new Writer(); w.i32(40).i32(60).i32(20).i16(1);
  writeItem(w, { series: 5.5, bagType: 0 });
  // 服务端帧: salt:u16 + sys/msg + payload
  const frame = new Writer().u16(9).cmd(8, 2).raw(w.bytes()).bytes();
  const ev = s.handleFrame(frame);
  assert.equal(ev.type, "bag-full");
  assert.equal(s.bag.tabs[0].length, 1);
  assert.ok(events.some((e) => e.type === "bag-full"));
});
