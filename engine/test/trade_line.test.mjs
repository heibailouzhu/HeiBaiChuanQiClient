// 交易行 sys27: 合成包验证
// (布局核旧 TradeLineMgr/
// TradeLineData/TradeLine*View)。
// 零区 fixture 有真实 27/9
// 一帧 (红点 0), 其余消息
// 真实字节待楼主批准零区
// 实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader,
         decodeClientPacket,
         decodeServerPacket,
         encodeTradeBuyListRequest,
         encodeTradeSellingListRequest,
         encodeTradeBuy,
         encodeTradeSell,
         encodeTradeUnsell,
         encodeTradeReceive,
         encodeTradeReceiveListRequest }
  from "../src/codec.mjs";
import { TradeLineStore,
         decodeTradeLineData,
         tradeStateImage,
         clampSellPrice,
         tradeSortNameAsc }
  from "../src/trade_line.mjs";
import { tradeLinePanelStateFor }
  from "../src/trade_line_panel.mjs";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { GameSession }
  from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
// 合成配置仿真实结构 (量级取
// 真实表形, 非本体)
const makeTables = () => new ConfigTables({
  StdItems: {
    301: { id: 301, name: "裁决之杖",
           icon: 1, type: 4,
           packageType: 1, trade: 1,
           suggVocation: 1,
           showQuality: 3 },
    302: { id: 302, name: "骨玉权杖",
           icon: 2, type: 4,
           packageType: 1, trade: 1,
           suggVocation: 2 },
    401: { id: 401, name: "凭证",
           icon: 3, type: 0,
           packageType: 0, trade: 2 },
    501: { id: 501, name: "不可交易物",
           icon: 4, type: 0,
           packageType: 0 },
  },
  TradeLineConfig: {
    0: { id: 0, name: "全部" },
    2: { id: 2, name: "装备凭证" },
    1: { id: 1, name: "装备" },
    3: { id: 3, name: "特殊道具" },
  },
  taxconfig: {
    openlv: 1, cost: 1000, tax: 3,
    duty: 3, dues: 3,
    minSellPrice: 10,
    maxSellPrice: 999999,
    sellTime: 24,
    Auctiondemand: [3, 3],
    Jiaodemand: [3, 3],
    rule1: "规则一", rule2: "规则二",
    sellTitleDesc: "上架说明",
  },
  editionConf: { Button: 0, suit: 1,
                 proportion: 100 },
  BagRemainConfig: {
    3: { idx: 3, bagremain: [1, 11, 11],
         bagtips: "背包不足" },
  },
});
const wire = (store, tables) => {
  store.setConfProviders({
    itemView: (id) => tables.itemView(id),
    tradeLineTabs: () =>
      tables.tradeLineTabs(),
    taxConfig: () => tables.taxConfig(),
    editionConfig: () =>
      tables.editionConfig(),
  });
  return store;
};
// TradeLineData 一件写入器:
// userItem + index/time/price/state
const writeData = (w, {
    series = 1234.5, wItemId = 301,
    btCount = 1, index = 9001n,
    itemTimeSec = 3600, itemPrice = 500,
    itemState = 1 } = {}) => {
  w.f64(series).u16(wItemId)
    .u8(0).u8(0).u32(btCount)
    .u8(0).u8(0).u16(0).u16(0)
    .u32(0);
  for (let i = 0; i < 5; i++) w.u32(0);
  w.u32(0).u8(0).i8(0).u16(0)
    .u8(0).i8(0).u8(0).u16(1)
    .string("").string("").string("")
    .u64(index).u32(itemTimeSec)
    .u32(itemPrice).i8(itemState);
  return w;
};

test("27/1 购买列表分桶/降序/丢弃", () => {
  const tables = makeTables();
  const store = wire(
    new TradeLineStore({ now: () => 1000 }),
    tables);
  const w = new Writer().u32(77).i32(5);
  writeData(w, { wItemId: 301,
                 itemPrice: 500,
                 index: 1n });
  writeData(w, { wItemId: 302,
                 itemPrice: 900,
                 index: 2n });
  writeData(w, { wItemId: 501,
                 itemPrice: 100,
                 index: 3n }); // 无 trade 丢弃
  writeData(w, { wItemId: 999,
                 itemPrice: 100,
                 index: 4n }); // 无配置行丢弃
  writeData(w, { wItemId: 401,
                 itemPrice: 300,
                 index: 5n, btCount: 2 });
  const ev = store.apply(27, 1, readerOf(w));
  assert.equal(ev.discardedU32, 77);
  assert.deepEqual(
    [ev.count, ev.listed, ev.dropped,
     ev.overflow, ev.remaining],
    [5, 3, 2, 0, 0]);
  assert.deepEqual(ev.bucketCounts,
                   [3, 2, 1, 0]);
  // 桶0 价降序, idx 为到达序
  assert.deepEqual(
    store.itemInfo[0].map((i) => i.index),
    [2n, 1n, 5n]);
  assert.deepEqual(
    store.itemInfo[0].map((i) => i.idx),
    [1, 0, 4]);
  // 同一对象两桶共享
  assert.equal(store.itemInfo[1][0],
               store.itemInfo[0][0]);
  assert.equal(store.itemInfo[2][0]
    .btCount, 2);
  assert.equal(store.itemInfo[0][0]
    .itemTimeMs, 1000 + 3600000);
  assert.equal(store.itemInfo[0][0]
    .itemScore, null);
  assert.equal(store.buyLoaded, true);
});

test("27/1 配置未注入动态扩桶/无 itemView 全丢弃", () => {
  const bare = new TradeLineStore(
    { now: () => 0 });
  const w = new Writer().u32(0).i32(1);
  writeData(w, {});
  const ev = bare.apply(27, 1, readerOf(w));
  assert.equal(ev.tabsMissing, true);
  assert.equal(ev.dropped, 1);
  assert.deepEqual(ev.bucketCounts, [0]);
  // 有 itemView 无页签表: 扩桶
  const tables = makeTables();
  const store = new TradeLineStore(
    { now: () => 0 });
  store.setConfProviders({
    itemView: (id) => tables.itemView(id),
  });
  const w2 = new Writer().u32(0).i32(1);
  writeData(w2, { wItemId: 401 });
  const ev2 = store.apply(
    27, 1, readerOf(w2));
  assert.deepEqual(ev2.bucketCounts,
                   [1, 0, 1]);
});

test("27/2 在售/27/8 领取 getMoney 与 idx 恒0", () => {
  const store = wire(
    new TradeLineStore({ now: () => 0 }),
    makeTables());
  const w = new Writer().i32(2);
  writeData(w, { index: 11n });
  writeData(w, { index: 12n,
                 wItemId: 302 });
  let ev = store.apply(27, 2, readerOf(w));
  assert.equal(ev.remaining, 0);
  assert.deepEqual(
    store.selling.map((i) => i.idx),
    [0, 0]);
  const w8 = new Writer().i32(3);
  writeData(w8, { index: 21n,
                  itemState: 3,
                  itemPrice: 700 });
  writeData(w8, { index: 22n,
                  itemState: 1,
                  itemPrice: 100 });
  writeData(w8, { index: 23n,
                  itemState: 3,
                  itemPrice: 300 });
  ev = store.apply(27, 8, readerOf(w8));
  assert.equal(ev.getMoney, 1000);
  assert.equal(store.getMoney, 1000);
  assert.deepEqual(
    store.receive.map((i) => i.idx),
    [0, 0, 0]);
  // 状态图
  assert.equal(tradeStateImage(1),
               "trade_zt3");
  assert.equal(tradeStateImage(2),
               "trade_zt1");
  assert.equal(tradeStateImage(3),
               "trade_zt2");
  assert.equal(tradeStateImage(0), "");
  assert.equal(tradeStateImage(9), null);
});

test("27/3/4/6/7 结果码与文案键", () => {
  const store = new TradeLineStore();
  const cases = [
    [3, 0, "language_Tips34"],
    [3, 1, "language_Tips35"],
    [4, 0, "language_Tips36"],
    [4, 2, "language_Tips37"],
    [6, 0, "language_Tips38"],
    [6, 1, "language_Tips39"],
    [7, 0, "language_Tips40"],
    [7, 1, "language_Tips41"],
  ];
  for (const [msg, result, tip] of cases) {
    const ev = store.apply(27, msg,
      readerOf(new Writer().i8(result)));
    assert.deepEqual(
      [ev.ok, ev.tipKey, ev.remaining],
      [result === 0, tip, 0]);
  }
  assert.equal(store.lastResults[7].result,
               1);
  // 未注册 27/5
  assert.equal(store.apply(27, 5,
    readerOf(new Writer())), null);
  assert.equal(store.apply(19, 1,
    readerOf(new Writer())), null);
});

test("27/9 红点 + fixture 真实帧恰好读完", () => {
  const store = new TradeLineStore();
  let ev = store.apply(27, 9,
    readerOf(new Writer().i8(1)));
  assert.deepEqual(
    [ev.isRed, store.receiveRed()],
    [true, 1]);
  ev = store.apply(27, 9,
    readerOf(new Writer().i8(0)));
  assert.deepEqual(
    [ev.isRed, store.receiveRed()],
    [false, 0]);
  const zero = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-zero-20261222.json",
            import.meta.url), "utf8"));
  const frames = zero.fixtureA
    .filter((f) => f.sys === 27);
  assert.equal(frames.length, 1);
  assert.equal(frames[0].msg, 9);
  const d = decodeServerPacket(
    Buffer.from(frames[0].hex, "hex"),
    zero.groups.A.salt);
  const ev2 = store.apply(
    d.sys, d.msg, d.payload);
  assert.deepEqual(
    [ev2.value, ev2.isRed,
     ev2.remaining],
    [0, false, 0]);
  const combat = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-combat-zero-20261223.json",
            import.meta.url), "utf8"));
  assert.equal(combat.frames
    .filter((f) => f.sys === 27).length, 0);
});

test("派生 canBuy/canSell/价格钳制/名称排序怪癖", () => {
  const store = new TradeLineStore();
  const item = { itemPrice: 500 };
  assert.deepEqual(store.canBuy(item, {
    notBindYuanBao: 600,
    editionButton: 0 }),
    { ok: true, tipKey: null });
  assert.deepEqual(store.canBuy(item, {
    notBindYuanBao: 400,
    editionButton: 0 }),
    { ok: false,
      tipKey: "language_Tips104" });
  assert.deepEqual(store.canBuy(item, {
    notBindYuanBao: 600,
    tradeQuota: 400,
    editionButton: 1 }),
    { ok: false,
      tipKey: "language_Tips26" });
  assert.equal(store.canBuy(item, {})
    .ok, null);
  assert.deepEqual(store.canSell({
    priceText: "", bindCoin: 9999,
    cost: 1000, hasItem: true }),
    { ok: false,
      tipKey: "language_Tips33" });
  assert.deepEqual(store.canSell({
    priceText: "100", bindCoin: 10,
    cost: 1000, hasItem: true }),
    { ok: false,
      tipKey: "language_Tips27" });
  assert.deepEqual(store.canSell({
    priceText: "100", bindCoin: 9999,
    cost: 1000, hasItem: false }),
    { ok: false,
      tipKey: "language_Tips29" });
  assert.equal(store.canSell({
    priceText: "100", bindCoin: 9999,
    cost: 0, hasItem: true }).silent,
    true);
  const tax = { minSellPrice: 10,
                maxSellPrice: 999999 };
  assert.equal(clampSellPrice(5, tax), 10);
  assert.equal(clampSellPrice(10, tax), 10);
  assert.equal(clampSellPrice(1000000, tax),
               999999);
  assert.equal(clampSellPrice(100, null),
               100);
  // 名称排序读 itemID 恒 undefined
  const tables = makeTables();
  const list = [{ wItemId: 302 },
                { wItemId: 301 }];
  list.sort(tradeSortNameAsc(
    (id) => tables.itemView(id)));
  assert.deepEqual(
    list.map((i) => i.wItemId),
    [302, 301]);
});

test("codec 发送字节布局", () => {
  const dec = (bytes) =>
    decodeClientPacket(bytes);
  let d = dec(encodeTradeBuyListRequest(
    0x1234, 7));
  assert.deepEqual([d.sys, d.msg,
    d.payload.remaining], [27, 1, 0]);
  d = dec(encodeTradeSellingListRequest(
    1, 2));
  assert.deepEqual([d.msg,
    d.payload.remaining], [2, 0]);
  d = dec(encodeTradeBuy(
    1, 2, 9001n, 3, 500));
  assert.deepEqual([d.msg, d.payload.u64(),
    d.payload.i32(), d.payload.u32(),
    d.payload.remaining],
    [3, 9001n, 3, 500, 0]);
  d = dec(encodeTradeSell(
    1, 2, 1234.5, 999));
  assert.deepEqual([d.msg, d.payload.f64(),
    d.payload.u32(), d.payload.remaining],
    [4, 1234.5, 999, 0]);
  d = dec(encodeTradeUnsell(1, 2, 1, 42n));
  assert.deepEqual([d.msg, d.payload.i8(),
    d.payload.u64()], [6, 1, 42n]);
  d = dec(encodeTradeUnsell(1, 2, 2));
  assert.deepEqual([d.payload.i8(),
    d.payload.u64()], [2, 0n]);
  d = dec(encodeTradeReceive(1, 2, 1, 43n));
  assert.deepEqual([d.msg, d.payload.i8(),
    d.payload.u64()], [7, 1, 43n]);
  d = dec(encodeTradeReceiveListRequest(
    1, 2));
  assert.deepEqual([d.msg,
    d.payload.remaining], [8, 0]);
});

test("config_tables 交易行表视图/缺表区分", () => {
  const tables = makeTables();
  assert.deepEqual(tables.tradeLineTabs()
    .map((t) => t.id), [0, 1, 2, 3]);
  assert.equal(tables.tradeLineTabs()[1]
    .name, "装备");
  assert.equal(tables.editionConfig()
    .Button, 0);
  assert.equal(tables.taxConfig()
    .sellTitleDesc, "上架说明");
  assert.equal(tables.itemView(301)
    .trade, 1);
  assert.equal(tables.itemView(501)
    .trade, null);
  const empty = new ConfigTables({});
  assert.equal(empty.tradeLineTabs(), null);
  assert.equal(empty.editionConfig(), null);
  const blank = new ConfigTables({
    TradeLineConfig: {} });
  assert.deepEqual(blank.tradeLineTabs(),
                   []);
});

test("会话派发+API 参数校验", () => {
  const sent = [];
  const ses = new GameSession({
    send: (b) => sent.push(b) });
  ses.state = "in-game";
  ses.salt = 0x1234;
  ses.setTradeLineTables(makeTables());
  ses.requestTradeBuyList();
  ses.requestTradeSellingList();
  ses.requestTradeBuy(9001n, 1, 500);
  ses.requestTradeSell(1234.5, 999);
  ses.requestTradeUnsell(1, 42);
  ses.requestTradeReceive(2);
  ses.requestTradeReceiveList();
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg];
  }), [[27, 1], [27, 2], [27, 3],
       [27, 4], [27, 6], [27, 7],
       [27, 8]]);
  assert.throws(() =>
    ses.requestTradeBuy(-1n, 1, 500),
    RangeError);
  assert.throws(() =>
    ses.requestTradeBuy(1n, 1, -1),
    RangeError);
  assert.throws(() =>
    ses.requestTradeSell(NaN, 100),
    RangeError);
  assert.throws(() =>
    ses.requestTradeUnsell(200),
    RangeError);
  assert.throws(() =>
    ses.requestTradeReceive(1, 1.5),
    RangeError);
  // 下行派发进 tradeLine store
  const frame = new Writer().u16(0x1234)
    .u8(27).u8(9).i8(1).bytes();
  const ev = ses.handleFrame(frame);
  assert.deepEqual(
    [ev.type, ses.tradeLine.isRed],
    ["trade-receive-red", true]);
  ses.state = "roles";
  assert.throws(() =>
    ses.requestTradeBuyList(),
    /in state/);
});

test("交易行面板行/未下发/未加载", () => {
  const tables = makeTables();
  const store = wire(
    new TradeLineStore({ now: () => 0 }),
    tables);
  let panel = tradeLinePanelStateFor({
    tradeLine: store, tables,
    open: true, nowMs: 0,
    bagItems: [
      { series: 1.5, wItemId: 301,
        btCount: 1 },
      { series: 2.5, wItemId: 501,
        btCount: 1 },
    ],
  });
  assert.match(panel.summaryText, /未下发/);
  assert.deepEqual(panel.tabRows
    .map((r) => r.name),
    ["全部", "装备", "装备凭证",
     "特殊道具"]);
  assert.match(panel.detailText,
               /手续费1000绑金/);
  assert.equal(panel.sellRows.length, 1);
  const w = new Writer().u32(0).i32(1);
  writeData(w, { itemPrice: 500 });
  store.apply(27, 1, readerOf(w));
  const w8 = new Writer().i32(1);
  writeData(w8, { itemState: 3,
                  itemPrice: 700 });
  store.apply(27, 8, readerOf(w8));
  panel = tradeLinePanelStateFor({
    tradeLine: store, tables,
    open: true, selectedTab: 1,
    nowMs: 0,
  });
  assert.match(panel.summaryText,
               /待领700元宝/);
  assert.equal(panel.buyRows[0].display,
    "裁决之杖 500元宝 剩余3600s");
  assert.equal(panel.receiveRows[0]
    .stateImage, "trade_zt2");
  const bare = tradeLinePanelStateFor({
    tradeLine: new TradeLineStore(),
    open: true });
  assert.match(bare.detailText, /未加载/);
  assert.deepEqual(bare.tabRows, []);
});

test("TradeLineData 解码字段", () => {
  const w = writeData(new Writer(), {
    series: 99.25, btCount: 5,
    index: 123456789012n,
    itemTimeSec: 60, itemPrice: 42,
    itemState: 2 });
  const r = readerOf(w);
  const item = decodeTradeLineData(r, 1000);
  assert.deepEqual(
    [item.series, item.btCount,
     item.index, item.itemTimeSec,
     item.itemTimeMs, item.itemPrice,
     item.itemState, r.remaining],
    [99.25, 5, 123456789012n, 60,
     61000, 42, 2, 0]);
});
