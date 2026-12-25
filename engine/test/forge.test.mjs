// 锻造 sys19: 合成包验证 (布局
// 核旧 ForgeMgr/RewardData/
// ItemSeries/Forge*View)。
// 零区 fixture 无 sys19 帧,
// 真实字节待楼主批准零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader,
         decodeClientPacket,
         encodeForgeMerge, encodeForge,
         encodeForgeProbabilityRequest,
         encodeForgeRefining,
         encodeForgeRefiningReplace,
         encodeForgeRecycle,
         encodeForgeRecycleRequest,
         encodeForgeUpStar }
  from "../src/codec.mjs";
import { ForgeStore, FORGE_ERR_CODE,
         parseRefiningAttrs,
         refiningAttrCompare,
         forgeSelectPos }
  from "../src/forge.mjs";
import { forgePanelStateFor }
  from "../src/forge_panel.mjs";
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
           itemlevel: 30 },
    302: { id: 302, name: "骨玉权杖",
           icon: 2, type: 4,
           itemlevel: 35 },
    263: { id: 263, name: "锻造石",
           icon: 3, type: 0 },
    838: { id: 838, name: "锁定石",
           icon: 4, type: 0 },
  },
  MergeTotal: {
    1: { id: 1, sort: 2, btn_source: "甲",
         openLv: 1, openZs: 0,
         openserverDay: 0 },
    4: { id: 4, sort: 1, btn_source: "乙",
         openLv: 1, openZs: 4,
         openserverDay: 0 },
    5: { id: 5, sort: 3, btn_source: "丙",
         openLv: 1, openZs: 999,
         openserverDay: 1 },
  },
  MergeConfig: {
    4: { 1: { id: 4, index: 1, Uitype: 1,
              rebornconds: 0,
              levelconds: 0,
              dayconds: 0 },
         2: { id: 4, index: 2, Uitype: 1,
              rebornconds: 0,
              levelconds: 0,
              dayconds: 0 },
         3: { id: 4, index: 3, Uitype: 2,
              rebornconds: 0,
              levelconds: 0,
              dayconds: 99 } },
  },
  ItemMergeConfig: {
    1: { 1: {
      10: { Eid: 10, index: 1,
            second_index: 1, circle: 0,
            level: 1, openserverday: 0,
            text: "兑换", redpoint: 1,
            compose: { type: 0, id: 301,
                       count: 1 },
            table: [{ type: 0, id: 263,
                      count: 5 }] },
      801: { Eid: 801, index: 1,
             second_index: 1, circle: 0,
             level: 1, openserverday: 0,
             text: "兑换",
             compose: { type: 0, id: 302,
                        count: 1 },
             table: [] },
      80: { Eid: 80, index: 1,
            second_index: 1, circle: 0,
            level: 1, openserverday: 0,
            text: "兑换",
            compose: { type: 0, id: 302,
                       count: 1 },
            table: [] },
    } },
  },
  ForgeBaseConfig: {
    itemID: 263, one: 10, ten: 100,
    forgeonelevel: 999,
    forgetenlevel: 999,
    Refininglevel: 1, upstarlevel: 30,
    mergelevel: 1, mergezhuansheng: 0,
    mergeopenday: 0 },
  ForgeConfig: {
    1: { id: 1, level: 1, dropid: 110001,
         showRewards: [{ id: 301 }] },
    2: { id: 2, level: 51,
         dropid: 110002,
         showRewards: [{ id: 301 },
                       { id: 302 }] },
  },
  YBrecoverConfig: {
    1: { id: 1, privilegelimit: 0,
         displaylimit: { level: 1 },
         recoverlimit: { level: 1 },
         item: [{ type: 2, id: 2,
                  count: 500000 }],
         displayaward: { type: 3, id: 3,
                         count: 20 } },
    2: { id: 2, privilegelimit: 1,
         displaylimit: { level: 99 },
         recoverlimit: { level: 1 },
         item: [], displayaward:
           { type: 3, id: 3, count: 50 } },
  },
  RefiningmaterialsConfig: {
    301: { id: 301, refineId: 1,
           consume: [{ type: 0, id: 263,
                       count: 2 }] },
    302: { id: 302, refineId: 2,
           consume: [] },
  },
  RefiningReplaceConfig: {
    838: { id: 1, itemid: 838, price: 10,
           showlimit: { openDay: 1 } },
    840: { id: 2, itemid: 840, price: 50,
           showlimit: { openDay: 1 } },
  },
  RefiningBaseConfig: {
    1: { type: 1, attribute: "可洗出…" },
  },
  UpstarConfig: {
    301: { 0: { id: 301, level: 0,
                rate: 0, consume: [],
                attribute: [] },
           1: { id: 301, level: 1,
                rate: 5000, consume: [],
                attribute: [] },
           12: { id: 301, level: 12,
                 rate: 1000, consume: [],
                 attribute: [] } },
  },
  UpstarPriceConfig: {
    954: { id: 1, itemid: 954, price: 10 },
    852: { id: 2, itemid: 852, price: 50 },
  },
  BagRemainConfig: {
    8: { idx: 8, bagremain: [0, 11, 10],
         bagtips: "背包不足" },
  },
});
const wire = (store, tables,
              owned = {}) => {
  store.setConfProviders({
    itemView: (id) => tables.itemView(id),
    mergeTotalRows: () =>
      tables.mergeTotalRows(),
    mergeSecRows: (id) =>
      tables.mergeSecRows(id),
    itemMergeRows: (id, index) =>
      tables.itemMergeRows(id, index),
    itemMergeGroups: (id) =>
      tables.itemMergeGroups(id),
    forgeConfigRow: (id) =>
      tables.forgeConfigRow(id),
    ybRecoverRows: () =>
      tables.ybRecoverRows(),
    refiningMaterials: (id) =>
      tables.refiningMaterials(id),
    ownedCount: (type, id) =>
      type === 0
        ? (owned[id] ?? 0) : null,
    checkOpen: (cond) => {
      if (!cond) return true;
      if (cond.level && cond.level > 50)
        return false;
      return true;
    },
  });
  return store;
};
const mkStore = (owned) =>
  wire(new ForgeStore(
    { now: () => 1700000000000 }),
    makeTables(), owned);

test("19/1 空 handler 不读字节", () => {
  const store = mkStore();
  const ev = store.apply(19, 1,
    readerOf(new Writer().i32(123)));
  assert.deepEqual(
    [ev.type, ev.remaining],
    ["forge-merge-notice", 4]);
  assert.equal(store.apply(19, 9,
    readerOf(new Writer())), null);
  assert.equal(store.apply(18, 1,
    readerOf(new Writer())), null);
});

test("19/2 奖励+历史只记已知物品", () => {
  const store = mkStore();
  const w = new Writer().i8(3);
  w.i8(0).i32(301).i32(1);
  w.i8(0).i32(9999).i32(2); // 无配置不记
  w.i8(3).i32(302).i32(5);
  const ev = store.apply(19, 2, readerOf(w));
  assert.equal(ev.remaining, 0);
  assert.deepEqual(ev.rewards.map(
    (r) => [r.type, r.id, r.count]),
    [[0, 301, 1], [0, 9999, 2],
     [3, 302, 5]]);
  assert.equal(store.history.length, 2);
  assert.deepEqual(store.history.map(
    (h) => [h.idx, h.name]),
    [[0, "裁决之杖"], [1, "骨玉权杖"]]);
  assert.match(store.history[0].desc,
               /裁决之杖/);
  // count<=0 不读
  const ev2 = store.apply(19, 2,
    readerOf(new Writer().i8(0)));
  assert.deepEqual(ev2.rewards, []);
  // 历史上限 200: idx 继续涨
  const big = mkStore();
  for (let i = 0; i < 205; i++) {
    const bw = new Writer().i8(1)
      .i8(0).i32(301).i32(1);
    big.apply(19, 2, readerOf(bw));
  }
  assert.equal(big.history.length, 200);
  assert.equal(big.historyIdx, 204);
});

test("19/3 概率档 >0 才 applied", () => {
  const store = mkStore();
  let ev = store.apply(19, 3,
    readerOf(new Writer().i8(2)));
  assert.deepEqual(
    [ev.probabilityID, ev.applied,
     ev.showRewards.length,
     ev.remaining],
    [2, true, 2, 0]);
  ev = store.apply(19, 3,
    readerOf(new Writer().i8(0)));
  assert.deepEqual(
    [ev.probabilityID, ev.applied,
     ev.showRewards],
    [0, false, null]);
  // 无配置注入档配置透出缺失
  const bare = new ForgeStore();
  ev = bare.apply(19, 3,
    readerOf(new Writer().i8(1)));
  assert.equal(ev.confMissing, true);
});

test("19/4 洗炼布局 replace 在串前", () => {
  const store = mkStore();
  const w = new Writer().i8(0)
    .u64(1234567890123n).i8(1)
    .string("11,100|15,20")
    .string("11,120|15,20|19,5");
  const ev = store.apply(19, 4, readerOf(w));
  assert.equal(ev.remaining, 0);
  assert.deepEqual(
    [ev.errcode, ev.goodId, ev.replace,
     ev.outcome],
    [0, 1234567890123n, 1, "replaced"]);
  assert.equal(store.refiningRuslt,
               store.refiningResult);
  assert.deepEqual(ev.currAttrs,
    [{ type: 11, value: 100 },
     { type: 15, value: 20 }]);
  assert.deepEqual(ev.newAttrs.map(
    (a) => [a.type, a.value, a.sort]),
    [[11, 120, 1], [15, 20, 0],
     [19, 5, 0]]);
  // 待替换/失败/错误分类
  const mk = (err, rep, cur, nxt) =>
    store.apply(19, 4, readerOf(
      new Writer().i8(err).u64(1n)
        .i8(rep).string(cur)
        .string(nxt))).outcome;
  assert.equal(mk(0, 0, "11,1", "11,2"),
               "pending-replace");
  assert.equal(mk(0, 0, "11,1", ""),
               "failed");
  assert.equal(mk(3, 0, "", ""), "error");
  assert.deepEqual(parseRefiningAttrs(""),
                   []);
  assert.deepEqual(
    refiningAttrCompare("11,10|11,5",
                        "11,7"),
    [{ type: 11, value: 7, sort: 1 }]);
});

test("19/5 替换 errcode>0 不读余下", () => {
  const store = mkStore();
  let ev = store.apply(19, 5, readerOf(
    new Writer().i8(0).u64(42n)
      .string("11,100").string("11,120")));
  assert.deepEqual(
    [ev.applied, ev.goodId, ev.remaining],
    [true, 42n, 0]);
  assert.equal(
    store.refiningReplaceRuslt.newAttr,
    "11,120");
  ev = store.apply(19, 5, readerOf(
    new Writer().i8(2).i32(999)));
  assert.deepEqual(
    [ev.applied, ev.remaining],
    [false, 4]);
  // 旧结果不被覆盖
  assert.equal(
    store.refiningReplaceResult.goodId,
    42n);
});

test("19/7 回收全量+19/6 更新/错误文案", () => {
  const store = mkStore();
  let ev = store.apply(19, 7, readerOf(
    new Writer().i32(2)
      .i32(1).i32(3600).i16(3)
      .i32(2).i32(0).i16(-1)));
  assert.deepEqual(
    [ev.count, ev.remaining,
     store.recycleInfo[1].cd,
     store.recycleInfo[2].num],
    [2, 0, 3600, -1]);
  ev = store.apply(19, 6, readerOf(
    new Writer().i8(0).i32(1).i16(2)));
  assert.deepEqual(
    [ev.applied, ev.itemUpdated,
     store.recycleInfo[1].num],
    [true, 1, 2]);
  // num=-1 不写
  ev = store.apply(19, 6, readerOf(
    new Writer().i8(0).i32(1).i16(-1)));
  assert.deepEqual(
    [ev.applied, store.recycleInfo[1].num],
    [false, 2]);
  // 缺 info 不抛透出
  ev = store.apply(19, 6, readerOf(
    new Writer().i8(0).i32(99).i16(1)));
  assert.deepEqual(
    [ev.applied, ev.missingInfo],
    [false, true]);
  // 错误: 5 文案/7 静默/越界 null
  ev = store.apply(19, 6,
    readerOf(new Writer().i8(5)));
  assert.deepEqual([ev.errText, ev.quiet],
    [FORGE_ERR_CODE[4], false]);
  ev = store.apply(19, 6,
    readerOf(new Writer().i8(7)));
  assert.deepEqual([ev.errText, ev.quiet],
    [null, true]);
  ev = store.apply(19, 6,
    readerOf(new Writer().i8(99)));
  assert.equal(ev.errText, null);
  // 19/7 先清旧
  store.apply(19, 7, readerOf(
    new Writer().i32(1)
      .i32(5).i32(10).i16(1)));
  assert.deepEqual(
    Object.keys(store.recycleInfo), ["5"]);
});

test("19/8 升星结果分类", () => {
  const store = mkStore();
  const cases = [[0, "success"],
    [4, "failed"], [1, "tips97"],
    [2, "omission-txt68"],
    [3, "omission-txt69"],
    [9, "unknown"]];
  for (const [code, outcome] of cases) {
    const ev = store.apply(19, 8,
      readerOf(new Writer().i8(code)));
    assert.deepEqual(
      [ev.outcome, ev.remaining],
      [outcome, 0]);
  }
  assert.equal(store.lastUpStar.errcode, 9);
});

test("派生菜单/子菜单/合成 Eid 排除怪癖", () => {
  const store = mkStore();
  const ctx = { level: 50, circle: 5,
                openDay: 10, gameMode: 0 };
  assert.deepEqual(
    store.mergeMenu(ctx).map((r) => r.id),
    [4, 1]); // sort 升序, 5 转生999 排除
  assert.equal(store.mergeMenu({}), null);
  // gameMode1+id4 只留 index1/3,
  // index3 dayconds99 再被天数挡
  assert.deepEqual(store.mergeSecMenu(4,
    { ...ctx, gameMode: 1 })
    .map((r) => r.index), [1]);
  assert.deepEqual(store.mergeSecMenu(4,
    ctx).map((r) => r.index), [1, 2]);
  // mode0 排除 Eid801, mode1 排除 Eid80
  assert.deepEqual(store.itemSynthesis(
    1, 1, ctx).map((r) => r.Eid),
    [10, 80]);
  assert.deepEqual(store.itemSynthesis(
    1, 1, { ...ctx, gameMode: 1 })
    .map((r) => r.Eid), [10, 801]);
});

test("派生材料/红点/回收列表/sortEquip", () => {
  const rich = mkStore({ 263: 10 });
  const table = [{ type: 0, id: 263,
                   count: 5 }];
  assert.equal(
    rich.isSynthesisItem(table, 2), true);
  assert.equal(
    rich.isSynthesisItem(table, 3), false);
  // 货币 type>0 未接 -> null
  assert.equal(rich.isSynthesisItem(
    [{ type: 3, id: 3, count: 1 }]), null);
  assert.equal(rich.forgeRed(table,
    { level: 1 }), true);
  assert.equal(rich.forgeRed(table,
    { level: 99 }), false);
  assert.equal(rich.oneLvRed(1), true);
  assert.equal(rich.twoLvRed(1, 1), true);
  assert.equal(rich.forgeRed2(), 1);
  const poor = mkStore({ 263: 0 });
  assert.equal(poor.oneLvRed(1), false);
  assert.equal(poor.forgeRed2(), 0);
  // 回收列表: displaylimit 不过
  // 排除, cd=0 行隐藏怪癖
  rich.apply(19, 7, readerOf(
    new Writer().i32(1)
      .i32(1).i32(0).i16(1)));
  assert.deepEqual(rich.recycleArr(), []);
  rich.apply(19, 7, readerOf(
    new Writer().i32(1)
      .i32(1).i32(60).i16(1)));
  assert.deepEqual(rich.recycleArr(), [1]);
  // sortEquip 只留有洗炼行,
  // itemlevel 降序
  const sorted = rich.sortEquip([
    { wItemId: 301 }, { wItemId: 302 },
    { wItemId: 263 }]);
  assert.deepEqual(sorted.map(
    (r) => r.item.wItemId), [302, 301]);
  assert.equal(new ForgeStore()
    .sortEquip([{ wItemId: 301 }]), null);
  assert.equal(forgeSelectPos(
    makeTables().refiningReplaceRows(),
    [838]), 2);
});

test("codec 发送字节布局", () => {
  const dec = (bytes) =>
    decodeClientPacket(bytes);
  let d = dec(encodeForgeMerge(
    0x1234, 7, 801, 10));
  assert.deepEqual([d.sys, d.msg,
    d.payload.u16(), d.payload.i8(),
    d.payload.remaining],
    [19, 1, 801, 10, 0]);
  d = dec(encodeForge(1, 2, 10));
  assert.deepEqual([d.msg, d.payload.i8()],
                   [2, 10]);
  d = dec(encodeForgeProbabilityRequest(
    1, 2));
  assert.deepEqual(
    [d.msg, d.payload.remaining], [3, 0]);
  d = dec(encodeForgeRefining(
    1, 2, 2, 1234.5, 6));
  assert.deepEqual([d.msg,
    d.payload.i8(), d.payload.f64(),
    d.payload.i8(), d.payload.remaining],
    [4, 2, 1234.5, 6, 0]);
  d = dec(encodeForgeRefiningReplace(
    1, 2, 1, 99.25));
  assert.deepEqual([d.msg,
    d.payload.i8(), d.payload.f64()],
    [5, 1, 99.25]);
  d = dec(encodeForgeRecycle(1, 2, 13));
  assert.deepEqual(
    [d.msg, d.payload.i32()], [6, 13]);
  d = dec(encodeForgeRecycleRequest(1, 2));
  assert.deepEqual(
    [d.msg, d.payload.remaining], [7, 0]);
  d = dec(encodeForgeUpStar(1, 2, 55.5, 4));
  assert.deepEqual([d.msg,
    d.payload.f64(), d.payload.i8()],
    [8, 55.5, 4]);
});

test("config_tables 锻造表视图/缺表区分", () => {
  const tables = makeTables();
  assert.deepEqual(tables.mergeTotalRows()
    .map((r) => r.id).sort(), [1, 4, 5]);
  assert.equal(tables.mergeSecRows(4)
    .length, 3);
  assert.deepEqual(tables.mergeSecRows(99),
                   []);
  assert.equal(tables.itemMergeRows(1, 1)
    .length, 3);
  assert.equal(tables.itemMergeGroups(1)
    .length, 1);
  assert.equal(tables.forgeBaseConfig()
    .itemID, 263);
  assert.equal(tables.forgeConfigRow(2)
    .showRewards.length, 2);
  assert.deepEqual(tables.ybRecoverRows()
    .map((r) => r.id), [1, 2]);
  assert.equal(tables.refiningMaterials(301)
    .refineId, 1);
  assert.equal(tables.refiningMaterials(999),
               null);
  assert.deepEqual(tables
    .refiningReplaceRows()
    .map((r) => r.id), [1, 2]);
  assert.equal(tables.refiningBaseRow(1)
    .type, 1);
  assert.equal(tables.upstarMaxStar(301),
               12);
  assert.equal(tables.upstarRow(301, 1)
    .rate, 5000);
  assert.deepEqual(tables.upstarPriceRows()
    .map((r) => r.id), [1, 2]);
  assert.deepEqual(tables.bagRemainRow(8)
    .bagremain, [0, 11, 10]);
  assert.equal(tables.itemView(301)
    .itemlevel, 30);
  const empty = new ConfigTables({});
  assert.equal(empty.mergeTotalRows(), null);
  assert.equal(empty.forgeBaseConfig(), null);
  assert.equal(empty.refiningMaterials(301),
               undefined);
  assert.equal(empty.upstarRows(301), null);
  const blank = new ConfigTables({
    MergeTotal: {}, YBrecoverConfig: {} });
  assert.deepEqual(blank.mergeTotalRows(),
                   []);
  assert.deepEqual(blank.ybRecoverRows(),
                   []);
});

test("会话派发+API 参数校验", () => {
  const sent = [];
  const ses = new GameSession({
    send: (b) => sent.push(b) });
  ses.state = "in-game";
  ses.salt = 0x1234;
  ses.setForgeTables(makeTables());
  ses.bag.tabs[0].push(
    { wItemId: 263, btCount: 7 });
  assert.equal(ses.forge.isSynthesisItem(
    [{ type: 0, id: 263, count: 5 }]),
    true);
  assert.equal(ses.forge.isSynthesisItem(
    [{ type: 3, id: 3, count: 1 }]), null);
  ses.requestForgeMerge(10, 1);
  ses.requestForge(10);
  ses.requestForgeProbability();
  ses.requestForgeRefining(1, 123.5, 2);
  ses.requestForgeRefiningReplace(2, 123.5);
  ses.requestForgeRecycle(1);
  ses.requestForgeRecycleList();
  ses.requestForgeUpStar(123.5, 4);
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg];
  }), [[19, 1], [19, 2], [19, 3],
       [19, 4], [19, 5], [19, 6],
       [19, 7], [19, 8]]);
  assert.throws(() =>
    ses.requestForgeMerge(70000, 1),
    RangeError);
  assert.throws(() => ses.requestForge(0),
                RangeError);
  assert.throws(() =>
    ses.requestForgeRefining(0, 1),
    RangeError);
  assert.throws(() =>
    ses.requestForgeUpStar(NaN),
    RangeError);
  // 下行派发进 forge store
  const frame = new Writer().u16(0x1234)
    .u8(19).u8(7).i32(1)
    .i32(1).i32(60).i16(2).bytes();
  const ev = ses.handleFrame(frame);
  assert.deepEqual(
    [ev.type, ses.forge.recycleInfo[1].num],
    ["forge-recycle-list", 2]);
  ses.state = "roles";
  assert.throws(() => ses.requestForge(1),
                /in state/);
});

test("锻造面板行/未下发/未加载", () => {
  const tables = makeTables();
  const store = wire(new ForgeStore(
    { now: () => 1 }), tables,
    { 263: 10 });
  let panel = forgePanelStateFor({
    forge: store, tables, open: true,
    level: 50, circle: 5, openDay: 10,
    gameMode: 0,
    equips: [{ series: 11.5,
               wItemId: 301, wStar: 3 }],
    bagEquips: [{ series: 22.5,
                   wItemId: 302, wStar: 0 }],
  });
  assert.match(panel.summaryText, /未下发/);
  assert.deepEqual(panel.menuRows.map(
    (r) => r.id), [4, 1]);
  assert.match(panel.detailText,
               /材料物品263/);
  assert.equal(panel.refiningRows.length, 2);
  assert.equal(panel.upStarRows[0].display,
               "升星 裁决之杖 3星/12");
  store.apply(19, 3,
    readerOf(new Writer().i8(1)));
  store.apply(19, 7, readerOf(
    new Writer().i32(1)
      .i32(1).i32(60).i16(2)));
  panel = forgePanelStateFor({
    forge: store, tables, open: true,
    level: 50, circle: 5, openDay: 10,
    gameMode: 0,
    selected: { menuId: 1, index: 1 },
  });
  assert.match(panel.summaryText,
               /概率档1/);
  assert.deepEqual(panel.synthesisRows
    .map((r) => r.eid), [10, 80]);
  assert.match(panel.recycleRows[0].display,
               /cd60s 剩余2/);
  const bare = forgePanelStateFor({
    forge: new ForgeStore(), open: true });
  assert.match(bare.detailText, /未加载/);
  assert.deepEqual(bare.menuRows, []);
});

test("fixture 无 sys19 帧", () => {
  const zero = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-zero-20261222.json",
            import.meta.url), "utf8"));
  assert.equal(zero.fixtureA
    .filter((f) => f.sys === 19).length, 0);
  const combat = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-combat-zero-20261223.json",
            import.meta.url), "utf8"));
  assert.equal(combat.frames
    .filter((f) => f.sys === 19).length, 0);
});
