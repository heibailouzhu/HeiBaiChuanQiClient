// 仓库 sys23: 合成包验证 (布局核旧
// WarehouseMgr/WarehouseWin/
// WarehouseItemGrid/背包存入侧)。
// 零区两份 fixture 均无 sys23 真实帧,
// 本门为合成验证, 真实字节待楼主批准
// 零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket,
         encodeWarehouseListRequest,
         encodeWarehouseSave,
         encodeWarehouseTake,
         encodeWarehouseTidy }
  from "../src/codec.mjs";
import { WarehouseStore, warehouseSortCompare,
         warehouseHaveGezi, warehouseCheckOpen,
         WAREHOUSE_TAB_IMGS }
  from "../src/warehouse.mjs";
import { warehousePanelStateFor }
  from "../src/warehouse_panel.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
// userItem 合成写 (字段序同 bag.test)
function writeItem(w, o = {}) {
  const it = { series: 1700000000000.5,
    wItemId: 394, btQuality: 3, btStrong: 5,
    btCount: 12, nStrongMax: 10,
    inscriptLevel: 1, wIdentifySlotNum: 2,
    wStar: 4, nDeadlineMini: 100000,
    smith: [], scenesId: 101, btFlag: 1,
    btLuck: -2, monsterId: 343, btDeportId: 0,
    btHandPos: -1, btSharp: 7, bagType: 1,
    topLine: "", refining: "", killName: "",
    ...o };
  w.f64(it.series).u16(it.wItemId)
   .u8(it.btQuality).u8(it.btStrong)
   .u32(it.btCount).u8(it.nStrongMax)
   .u8(it.inscriptLevel).u16(it.wIdentifySlotNum)
   .u16(it.wStar).u32(it.nDeadlineMini);
  for (let i = 0; i < 5; i++)
    w.u32(it.smith[i] ?? 0);
  w.u32(it.scenesId).u8(it.btFlag).i8(it.btLuck)
   .u16(it.monsterId).u8(it.btDeportId)
   .i8(it.btHandPos).u8(it.btSharp)
   .u16(it.bagType).string(it.topLine)
   .string(it.refining).string(it.killName);
  return it;
}
// 23/1 合成包: items = writeItem 选项数组
const listPacket = (items) => {
  const w = new Writer().i32(items.length);
  for (const o of items) writeItem(w, o);
  return readerOf(w);
};
const itemPacket = (o) => {
  const w = new Writer();
  writeItem(w, o);
  return readerOf(w);
};
// 合成配置仿真实 WarehouseConfig 结构
// (格数取真实量级, 非本体)
const makeTables = () => new ConfigTables({
  StdItems: {
    394: { id: 394, name: "1元代金券",
           icon: 13252, showQuality: 3 },
    100: { id: 100, name: "裁决之杖",
           icon: 1001, showQuality: 4 },
  },
  WarehouseConfig: {
    initial: 4,
    warehouses: [
      { count: 4, vip: 1 }, { count: 8, vip: 2 },
      { count: 84, vip: 3 },
      { count: 126, vip: 4 },
      { count: 168, vip: 5 },
      { count: 210, vip: 6 },
      { count: 210, vip: 7 },
    ],
    openprivilege: { vip: 1, level: 1 },
    openprivilegewith: { vip: 4, level: 1 },
    tips: "紫卡会员开启随身仓库",
    viptips1: "升级绿卡会员享8格仓库",
    viptips4: "升级橙卡会员享168格随身仓库",
  },
});
const mkStore = () => {
  const store = new WarehouseStore();
  const tables = makeTables();
  store.setConfProviders({
    warehouseConfig: () =>
      tables.warehouseConfig(),
  });
  return store;
};

test("23/1 全量分桶42/排序/geziIdx/整表清空", () => {
  const store = mkStore();
  // 45 件: 页0 42 件 + 页1 3 件; 前三件
  // 验排序 (装备 bagType1 在前, 品质降序)
  const items = [
    { series: 1.5, wItemId: 100, bagType: 0,
      btQuality: 5, btStrong: 0 },
    { series: 2.5, wItemId: 101, bagType: 1,
      btQuality: 1, btStrong: 0 },
    { series: 3.5, wItemId: 102, bagType: 1,
      btQuality: 4, btStrong: 0 },
  ];
  for (let i = 3; i < 45; i++)
    items.push({ series: 100 + i + 0.5,
                 wItemId: 200 + i, bagType: 2,
                 btQuality: 0, btStrong: 0 });
  const ev = store.apply(23, 1, listPacket(items));
  assert.deepEqual([ev.type, ev.count, ev.total,
                    ev.overflow, ev.remaining],
    ["warehouse-list", 45, 45, 0, 0]);
  assert.deepEqual(ev.pageCounts,
    [42, 3, 0, 0, 0, 0, 0]);
  // 页0 排序后首二: 装备品质4, 装备品质1
  assert.deepEqual(
    store.pages[0].slice(0, 2)
      .map((i) => i.wItemId), [102, 101]);
  // geziIdx 全局: 页0 首格1, 页1 首格43
  assert.equal(store.itemInfo[0][0].geziIdx, 1);
  assert.equal(store.itemInfo[1][0].geziIdx, 43);
  assert.equal(store.itemInfo[1][3].empty, true);
  assert.equal(store.itemInfo[1][3].geziIdx, 46);
  assert.equal(store.loaded, true);
  // getBagTwoArr 7行x6 + getLineXY
  const rows = store.getBagTwoArr(0);
  assert.deepEqual([rows.length, rows[0].length],
    [7, 6]);
  assert.deepEqual(store.getLineXY(rows)[1],
    { x: 0, y: 65.8 });
  // 第二包整表清空不残留
  store.apply(23, 1, listPacket([
    { series: 9.5, wItemId: 100 }]));
  assert.deepEqual([store.totalCount(),
                    store.findBySeries(2.5)],
    [1, null]);
  // count<=0 不读后续, 清表全空占位
  const ev2 = store.apply(23, 1, readerOf(
    new Writer().i32(0).u8(7)));
  assert.deepEqual([ev2.count, ev2.total,
                    ev2.remaining], [0, 0, 1]);
  assert.equal(store.itemInfo[0][0].empty, true);
  const ev3 = store.apply(23, 1, readerOf(
    new Writer().i32(-3)));
  assert.deepEqual([ev3.count, ev3.total],
    [-3, 0]);
  store.clear();
  assert.deepEqual([store.loaded,
                    store.totalCount(),
                    store.itemInfo],
    [false, 0, null]);
});

test("23/1 count>294 overflow/6-7页不可见", () => {
  const store = mkStore();
  const items = [];
  for (let i = 0; i < 300; i++)
    items.push({ series: i + 0.5,
                 wItemId: 300, bagType: 0,
                 btQuality: 0, btStrong: 0 });
  const ev = store.apply(23, 1, listPacket(items));
  // 前 7 页 294 件, 第 8 页 6 件 overflow
  assert.deepEqual([ev.total, ev.overflow],
    [294, 6]);
  assert.deepEqual(store.pageCounts(),
    [42, 42, 42, 42, 42, 42, 42]);
  // wItemId=0 真物品被占位吞掉
  store.apply(23, 1, listPacket([
    { series: 5.5, wItemId: 0 },
    { series: 6.5, wItemId: 100 }]));
  assert.equal(store.totalCount(), 2);
  // 排序 wItemId 降序 100 在前入格,
  // wItemId=0 者占第二位被占位吞掉
  assert.equal(store.itemInfo[0][0].wItemId, 100);
  assert.equal(store.itemInfo[0][1].empty, true);
});

test("排序 sortFunction bagType/品质/强化/id降序", () => {
  const it = (bagType, btQuality, btStrong,
              wItemId) => ({ bagType, btQuality,
                             btStrong, wItemId });
  // 装备(1) 在非装备前, 不论品质
  assert.ok(warehouseSortCompare(
    it(1, 0, 0, 1), it(0, 9, 9, 9)) < 0);
  assert.ok(warehouseSortCompare(
    it(2, 9, 9, 9), it(1, 0, 0, 1)) > 0);
  // 非装备间 bagType 降序
  assert.ok(warehouseSortCompare(
    it(2, 0, 0, 1), it(0, 0, 0, 1)) < 0);
  // 同 bagType: 品质->强化->id 均降序
  assert.ok(warehouseSortCompare(
    it(1, 4, 0, 1), it(1, 3, 9, 9)) < 0);
  assert.ok(warehouseSortCompare(
    it(1, 4, 5, 1), it(1, 4, 3, 9)) < 0);
  assert.ok(warehouseSortCompare(
    it(1, 4, 5, 200), it(1, 4, 5, 100)) < 0);
  assert.equal(warehouseSortCompare(
    it(1, 4, 5, 100), it(1, 4, 5, 100)), 0);
});

test("23/2 存入追加首个未满页/geziIdx未设/全满丢弃", () => {
  const store = mkStore();
  store.apply(23, 1, listPacket([
    { series: 1.5, wItemId: 100 }]));
  let ev = store.apply(23, 2, itemPacket(
    { series: 2.5, wItemId: 394, btCount: 3 }));
  assert.deepEqual([ev.type, ev.applied,
                    ev.page, ev.index, ev.total,
                    ev.remaining],
    ["warehouse-save", true, 0, 1, 2, 0]);
  // 格子同位已写但 geziIdx 未设 (怪癖)
  assert.equal(store.itemInfo[0][1].wItemId, 394);
  assert.equal(store.itemInfo[0][1].geziIdx,
               undefined);
  // 页0 满 42 后存入落页1
  const items = [];
  for (let i = 0; i < 42; i++)
    items.push({ series: i + 0.5, wItemId: 300,
                 bagType: 0, btQuality: 0,
                 btStrong: 0 });
  store.apply(23, 1, listPacket(items));
  ev = store.apply(23, 2, itemPacket(
    { series: 99.5, wItemId: 100 }));
  assert.deepEqual([ev.page, ev.index], [1, 0]);
  // 7 页全满静默丢弃计数
  const full = [];
  for (let i = 0; i < 294; i++)
    full.push({ series: i + 0.5, wItemId: 300,
                bagType: 0, btQuality: 0,
                btStrong: 0 });
  store.apply(23, 1, listPacket(full));
  ev = store.apply(23, 2, itemPacket(
    { series: 999.5, wItemId: 100 }));
  assert.deepEqual([ev.applied, ev.page,
                    store.droppedFull,
                    store.totalCount()],
    [false, null, 1, 294]);
  // 23/1 前先到 23/2: 不抛, geziStale
  const bare = new WarehouseStore();
  ev = bare.apply(23, 2, itemPacket(
    { series: 1.5, wItemId: 100 }));
  assert.deepEqual([ev.applied, bare.geziStale,
                    bare.totalCount()],
    [true, true, 1]);
  assert.equal(bare.getBagTwoArr(0), null);
});

test("23/3 取出首个匹配/未找到静默/23/4改数u16", () => {
  const store = mkStore();
  store.apply(23, 1, listPacket([
    { series: 1.5, wItemId: 100, btCount: 1 },
    { series: 2.5, wItemId: 394, btCount: 3 },
    { series: 2.5, wItemId: 101, btCount: 1 },
  ]));
  // 23/4 改首个匹配 btCount (u16 新总数)
  let ev = store.apply(23, 4, readerOf(
    new Writer().f64(2.5).u16(60000)));
  assert.deepEqual([ev.type, ev.found, ev.count,
                    ev.remaining],
    ["warehouse-count", true, 60000, 0]);
  assert.equal(
    store.findBySeries(2.5).item.btCount, 60000);
  // 未找到静默
  ev = store.apply(23, 4, readerOf(
    new Writer().f64(7.5).u16(1)));
  assert.equal(ev.found, false);
  // 23/3 删首个匹配并重建 gezi
  ev = store.apply(23, 3, readerOf(
    new Writer().f64(2.5)));
  assert.deepEqual([ev.type, ev.found, ev.total,
                    ev.remaining],
    ["warehouse-take", true, 2, 0]);
  // 剩同 series 第二件仍在
  assert.equal(
    store.findBySeries(2.5).item.wItemId, 101);
  ev = store.apply(23, 3, readerOf(
    new Writer().f64(7.5)));
  assert.deepEqual([ev.found, ev.total],
    [false, 2]);
  // -0 与 0 字符串相等 (旧 toString 比较)
  store.apply(23, 1, listPacket([
    { series: 0, wItemId: 100 }]));
  ev = store.apply(23, 3, readerOf(
    new Writer().f64(-0)));
  assert.equal(ev.found, true);
});

test("23/6 整理排序重建/未注册msg null", () => {
  const store = mkStore();
  store.apply(23, 1, listPacket([
    { series: 1.5, wItemId: 100, bagType: 1,
      btQuality: 1, btStrong: 0 }]));
  // 23/2 追加高品质装备在尾部未排序
  store.apply(23, 2, itemPacket(
    { series: 2.5, wItemId: 101, bagType: 1,
      btQuality: 5, btStrong: 0 }));
  assert.equal(store.pages[0][0].wItemId, 100);
  const ev = store.apply(23, 6,
                         readerOf(new Writer()));
  assert.deepEqual([ev.type, ev.total,
                    ev.remaining],
    ["warehouse-tidy", 2, 0]);
  assert.equal(store.pages[0][0].wItemId, 101);
  assert.equal(store.itemInfo[0][0].geziIdx, 1);
  assert.equal(store.apply(23, 5,
    readerOf(new Writer())), null);
  assert.equal(store.apply(31, 1,
    readerOf(new Writer())), null);
});

test("可用格 getHaveGezi/特权判定", () => {
  const conf = makeTables().warehouseConfig();
  assert.equal(warehouseHaveGezi(1,
    conf.warehouses), 4);
  assert.equal(warehouseHaveGezi(4,
    conf.warehouses), 126);
  assert.equal(warehouseHaveGezi(7,
    conf.warehouses), 210);
  // VIP0 无匹配默认 6 > VIP1 的 4 (怪癖)
  assert.equal(warehouseHaveGezi(0,
    conf.warehouses), 6);
  assert.equal(warehouseHaveGezi(3, null), 6);
  const store = mkStore();
  assert.equal(store.haveGezi(2), 8);
  assert.equal(store.haveGezi(null), null);
  assert.equal(new WarehouseStore()
    .haveGezi(2), null); // 配置未注入
  // 随身特权 vip4+level1 / NPC vip1+level1
  assert.equal(warehouseCheckOpen(
    conf.openprivilegewith,
    { vipLv: 4, level: 1 }), true);
  assert.equal(warehouseCheckOpen(
    conf.openprivilegewith,
    { vipLv: 3, level: 99 }), false);
  assert.equal(warehouseCheckOpen(
    conf.openprivilege,
    { vipLv: 1, level: 1 }), true);
  assert.equal(warehouseCheckOpen(
    conf.openprivilegewith, {}), null);
  assert.equal(warehouseCheckOpen(null,
    { vipLv: 9, level: 9 }), null);
});

test("codec 仓库发送包布局 23/1/6空+23/2/3 series f64", () => {
  let d = decodeClientPacket(
    encodeWarehouseListRequest(0x1234, 7));
  assert.deepEqual([d.sys, d.msg,
                    d.payload.remaining],
    [23, 1, 0]);
  d = decodeClientPacket(
    encodeWarehouseSave(0x1234, 7, 1700000000000.5));
  assert.deepEqual([d.sys, d.msg, d.payload.f64(),
                    d.payload.remaining],
    [23, 2, 1700000000000.5, 0]);
  d = decodeClientPacket(
    encodeWarehouseTake(0x1234, 7, 2.5));
  assert.deepEqual([d.sys, d.msg, d.payload.f64(),
                    d.payload.remaining],
    [23, 3, 2.5, 0]);
  d = decodeClientPacket(
    encodeWarehouseTidy(0x1234, 7));
  assert.deepEqual([d.sys, d.msg,
                    d.payload.remaining],
    [23, 6, 0]);
});

test("会话 仓库 API 发包+校验+23派发", () => {
  const sent = [], events = [];
  const ses = new GameSession({
    send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  assert.throws(() => ses.requestWarehouseList(),
                /state/);
  ses.state = "in-game"; ses.salt = 0x1234;
  ses.setWarehouseTables(makeTables());
  ses.requestWarehouseList();
  ses.requestWarehouseSave(2.5);
  ses.requestWarehouseTake(2.5);
  ses.requestWarehouseTidy();
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg,
            d.payload.remaining
              ? d.payload.f64() : null];
  }), [[23, 1, null], [23, 2, 2.5],
       [23, 3, 2.5], [23, 6, null]]);
  assert.throws(() => ses.requestWarehouseSave(),
                RangeError);
  assert.throws(
    () => ses.requestWarehouseSave("2.5"),
    RangeError);
  assert.throws(
    () => ses.requestWarehouseTake(NaN),
    RangeError);
  assert.throws(
    () => ses.requestWarehouseTake(Infinity),
    RangeError);
  // 23/1 派发进 warehouse store
  const w = new Writer().u16(0x1234).u8(23).u8(1)
    .i32(1);
  writeItem(w, { series: 2.5, wItemId: 394,
                 btCount: 3 });
  ses.handleFrame(w.bytes());
  assert.deepEqual([events.at(-1).type,
                    ses.warehouse.totalCount(),
                    ses.warehouse.haveGezi(4)],
    ["warehouse-list", 1, 126]);
  ses.handleFrame(new Writer().u16(0x1234)
    .u8(23).u8(4).f64(2.5).u16(9).bytes());
  assert.deepEqual([events.at(-1).type,
                    ses.warehouse
                      .findBySeries(2.5)
                      .item.btCount],
    ["warehouse-count", 9]);
  // 未注册 msg 计数忽略不崩
  const before = ses.store.unknownCount;
  ses.handleFrame(new Writer().u16(0x1234)
    .u8(23).u8(5).bytes());
  assert.equal(ses.store.unknownCount, before + 1);
});

test("config_tables WarehouseConfig 视图", () => {
  const tables = makeTables();
  const conf = tables.warehouseConfig();
  assert.equal(conf.initial, 4);
  assert.deepEqual(conf.warehouses[3],
    { vip: 4, count: 126 });
  assert.deepEqual(conf.openprivilegewith,
    { vip: 4, level: 1 });
  assert.deepEqual(conf.viptips, {
    1: "升级绿卡会员享8格仓库",
    4: "升级橙卡会员享168格随身仓库",
  });
  assert.match(conf.tips, /随身仓库/);
  const bare = new ConfigTables({});
  assert.equal(bare.warehouseConfig(), null);
});

test("仓库面板页签格子锁格详情摘要", () => {
  const tables = makeTables();
  const store = mkStore();
  const empty = warehousePanelStateFor({
    warehouse: store, tables, open: true,
    vipLv: 1, level: 10 });
  assert.match(empty.summaryText, /未加载/);
  assert.equal(empty.tabs.length, 5);
  assert.equal(empty.tabs[0].tabImg,
               WAREHOUSE_TAB_IMGS[0]);
  assert.equal(empty.cells.length, 42);
  assert.equal(empty.haveGezi, 4); // VIP1
  assert.equal(empty.canOpenWith, false);
  assert.equal(empty.canOpenNpc, true);
  assert.match(empty.vipTip, /绿卡/);
  store.apply(23, 1, listPacket([
    { series: 1.5, wItemId: 100, btCount: 1,
      btQuality: 4, btStrong: 5, wStar: 2,
      bagType: 1, topLine: "极品" },
    { series: 2.5, wItemId: 394, btCount: 3,
      btQuality: 3, btStrong: 0, wStar: 0,
      bagType: 0 },
  ]));
  const panel = warehousePanelStateFor({
    warehouse: store, tables, open: true,
    vipLv: 1, level: 10, saveSelect: true });
  assert.match(panel.summaryText,
    /已存2件 可用格4 VIP1 存取勾选开/);
  assert.equal(panel.filledCount, 2);
  // 排序后装备在前
  assert.match(panel.cells[0].display,
    /1 裁决之杖 \+2星 强化5 极品/);
  assert.match(panel.cells[1].display,
    /2 1元代金券 x3/);
  // VIP1 可用 4 格: 第 5 格起锁
  assert.equal(panel.cells[3].locked, false);
  assert.equal(panel.cells[4].locked, true);
  assert.match(panel.cells[4].display, /5 空 锁/);
  assert.match(panel.detailText, /裁决之杖/);
  const sel = warehousePanelStateFor({
    warehouse: store, tables, open: true,
    selectedGeziIdx: 2 });
  assert.match(sel.detailText, /1元代金券 x3/);
  assert.equal(sel.haveGezi, null); // 未注入
  assert.equal(sel.canOpenWith, null);
  assert.equal(sel.cells[0].locked, null);
});

test("fixture 两份均无 sys23 真实帧 (验证口径)", () => {
  const zero = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-zero-20261222.json",
    import.meta.url), "utf8"));
  assert.equal(zero.fixtureA
    .filter((f) => f.sys === 23).length, 0);
  const combat = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-combat-zero-20261223.json",
    import.meta.url), "utf8"));
  assert.equal(combat.frames
    .filter((f) => f.sys === 23).length, 0);
});
