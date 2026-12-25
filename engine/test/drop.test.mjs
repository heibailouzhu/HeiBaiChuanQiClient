// 地面掉落 sys15: 合成包验证 (布局核旧
// hADk/DropEntity/NWRFmB/PlayerRole
// 拾取/qTVCL petChickDrop/ZAJw 图标档)。
// 零区两份 fixture 均无 sys15 真实帧,
// 本门为合成验证, 真实字节待楼主批准
// 零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket,
         encodeDropPickup,
         encodeDropPetPickup }
  from "../src/codec.mjs";
import { DropStore, coinIcon, ybIcon,
         DROP_COIN_ID, DROP_YB_ID }
  from "../src/drop.mjs";
import { dropPanelStateFor }
  from "../src/drop_panel.mjs";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
// 合成配置仿真实 StdItems 结构 (量级
// 取真实, 非本体): packageType 0/1/2,
// showQuality 缺省/5, dropEffect
const makeTables = () => new ConfigTables({
  StdItems: {
    301: { id: 301, name: "裁决之杖",
           icon: 1234, packageType: 1,
           showQuality: 5, dropEffect: 3 },
    100: { id: 100, name: "金创药",
           icon: 200, packageType: 0 },
    500: { id: 500, name: "强化石",
           icon: 300, packageType: 2,
           showQuality: 2 },
  },
});
const mkStore = (nowRef = { t: 100000 }) => {
  const store = new DropStore(
    { now: () => nowRef.t });
  const tables = makeTables();
  store.setConfProviders({
    itemView: (id) => tables.itemView(id),
  });
  return store;
};
// 15/10 出生包: packId/packetId/nX/nY/
// pickDelaySec/isBest/amount
const addDrop = (store, packId, packetId,
                 nX, nY, delay = 0,
                 isBest = 0, amount = 1) =>
  store.apply(15, 10, readerOf(new Writer()
    .u32(packId).u16(packetId)
    .u16(nX).u16(nY).u32(delay)
    .i8(isBest).u16(amount)));

test("15/10 出生解码物品/金币/元宝与保护期", () => {
  const nowRef = { t: 100000 };
  const store = mkStore(nowRef);
  const ev = addDrop(store, 9001, 301,
                     108, 132, 30, 1, 1);
  assert.equal(ev.type, "drop-add");
  assert.equal(ev.remaining, 0);
  assert.equal(ev.drop.name, "裁决之杖[极]");
  assert.equal(ev.drop.icon, "1234");
  assert.equal(ev.drop.nameColor, 15007744);
  assert.equal(ev.drop.timeRemaining, 130000);
  assert.equal(ev.drop.pickable, false);
  assert.equal(ev.drop.protectRemainMs, 30000);
  nowRef.t = 130000;
  assert.equal(store.viewOf(
    store.getDrop(9001)).pickable, true);
  // 金币/元宝哨兵不查配置, 量选图标档
  const coin = addDrop(store, 9002,
    DROP_COIN_ID, 108, 132, 0, 0, 1500);
  assert.deepEqual([coin.drop.kind,
    coin.drop.name, coin.drop.icon,
    coin.drop.pickable],
    ["coin", "金币", "13010", true]);
  const yb = addDrop(store, 9003,
    DROP_YB_ID, 109, 132, 0, 0, 5);
  assert.deepEqual([yb.drop.kind,
    yb.drop.name, yb.drop.icon],
    ["yuanbao", "元宝", "564"]);
  assert.deepEqual(
    [0, 29, 30, 100, 300, 1000]
      .map(coinIcon),
    [13006, 13006, 13007, 13008,
     13009, 13010]);
  assert.deepEqual([11, 12].map(ybIcon),
                   [564, 565]);
  // 未知物品配置未注入名透出 null
  const bare = new DropStore();
  const ev2 = addDrop(bare, 1, 301, 1, 1);
  assert.equal(ev2.drop.name, null);
  assert.equal(bare.loaded, true);
  // 同格索引
  assert.deepEqual(store.cellPackIds(108, 132),
                   [9001, 9002]);
  assert.equal(store.dropsAt(108, 132).length, 2);
});

test("15/11 消失/15/12/13 名单飞入消费顺序", () => {
  const store = mkStore();
  addDrop(store, 1, 100, 10, 10);
  addDrop(store, 2, 100, 10, 10);
  addDrop(store, 3, 100, 11, 10);
  // 名单先到: 15/11 destroy 命中飞入
  const list = store.apply(15, 12,
    readerOf(new Writer().i8(2)
      .u32(1).u32(1)));
  assert.deepEqual([list.type, list.count,
    list.packIds, list.pending,
    list.remaining],
    ["drop-pickup", 2, [1, 1], 2, 0]);
  const rm1 = store.apply(15, 11,
    readerOf(new Writer().u32(1)));
  assert.deepEqual([rm1.existed, rm1.flown,
    store.pickUp.length], [true, true, 1]);
  // 15/11 先到 (无名单): 只消失不飞
  const rm3 = store.apply(15, 11,
    readerOf(new Writer().u32(3)));
  assert.deepEqual([rm3.existed, rm3.flown],
                   [true, false]);
  // 不存在静默, 名单残留 [1] 不消费
  const rmX = store.apply(15, 11,
    readerOf(new Writer().u32(999)));
  assert.deepEqual([rmX.existed, rmX.flown,
    store.pickUp], [false, false, [1]]);
  // 15/13 宠物名单 + 动画标记, count0 也播
  const pet = store.apply(15, 13,
    readerOf(new Writer().i8(1).u32(2)));
  assert.deepEqual([pet.type, pet.petAnim,
    store.petAnimCount],
    ["drop-pet-pickup", true, 1]);
  store.apply(15, 13, readerOf(
    new Writer().i8(0)));
  assert.equal(store.petAnimCount, 2);
  // count i8 负数不读, 尾随透出
  const neg = store.apply(15, 12,
    readerOf(new Writer().i8(-1).u32(7)));
  assert.deepEqual([neg.count, neg.packIds,
    neg.remaining], [-1, [], 4]);
  // 未注册 msg/sys 返回 null
  assert.equal(store.apply(15, 9,
    readerOf(new Writer())), null);
  assert.equal(store.apply(20, 10,
    readerOf(new Writer())), null);
});

test("重复15/10覆盖格重复push与切图清表名单不清", () => {
  const store = mkStore();
  addDrop(store, 1, 100, 10, 10);
  const dup = addDrop(store, 1, 500, 10, 10);
  assert.equal(dup.duplicate, true);
  assert.equal(store.drops.size, 1);
  assert.deepEqual(store.cellPackIds(10, 10),
                   [1, 1]);
  addDrop(store, 2, 100, 12, 12);
  store.apply(15, 12, readerOf(
    new Writer().i8(2).u32(1).u32(77)));
  // 切图 dCGQ: destroy 全部消费名单
  // 中命中者, 未命中 77 残留
  const flown = store.clearMap();
  assert.deepEqual(flown, [1]);
  assert.equal(store.drops.size, 0);
  assert.deepEqual(store.pickUp, [77]);
  // 格索引残留条目手动拾取 Tips44
  addDrop(store, 5, 100, 10, 10);
  store.drops.delete(5); // 模拟已删实体
  assert.deepEqual(store.manualPickup(10, 10),
    { packId: null, tip: "not-yet" });
});

test("手动拾取保护期首个拦截/背包满继续/全满Tips72", () => {
  const nowRef = { t: 100000 };
  const store = mkStore(nowRef);
  // 首个保护期未到: 不看其余
  addDrop(store, 1, 100, 10, 10, 60);
  addDrop(store, 2, 100, 10, 10, 0);
  assert.deepEqual(store.manualPickup(10, 10),
    { packId: null, tip: "not-yet" });
  nowRef.t += 60000;
  assert.deepEqual(store.manualPickup(10, 10),
    { packId: 1, tip: null });
  // 背包满跳过物品, 货币不查背包
  const s2 = mkStore();
  addDrop(s2, 1, 301, 10, 10); // packageType1
  addDrop(s2, 2, DROP_COIN_ID, 10, 10,
          0, 0, 100);
  const free = (t) => t === 1 ? 0 : 5;
  assert.deepEqual(
    s2.manualPickup(10, 10,
      { bagFreeFor: free }),
    { packId: 2, tip: null });
  // 全物品背包满 Tips72
  const s3 = mkStore();
  addDrop(s3, 1, 301, 10, 10);
  addDrop(s3, 2, 500, 10, 10);
  assert.deepEqual(
    s3.manualPickup(10, 10,
      { bagFreeFor: () => 0 }),
    { packId: null, tip: "bag-full" });
  // 无掉落无提示; 背包未注入不判满
  assert.deepEqual(s3.manualPickup(0, 0),
    { packId: null, tip: null });
  assert.deepEqual(s3.manualPickup(10, 10),
    { packId: 1, tip: null });
  // StdItems 无行沿用上一轮 free 怪癖:
  // 首件背包满 free=0, 次件无配置行
  // 仍判满
  const s4 = mkStore();
  addDrop(s4, 1, 301, 10, 10);
  addDrop(s4, 2, 9999, 10, 10);
  assert.deepEqual(
    s4.manualPickup(10, 10,
      { bagFreeFor: () => 0 }),
    { packId: null, tip: "bag-full" });
});

test("自动拾取全捡/选中过滤/isBest与Tips44", () => {
  const nowRef = { t: 100000 };
  const store = mkStore(nowRef);
  addDrop(store, 1, 100, 10, 10);
  addDrop(store, 2, 301, 10, 10, 0, 1);
  addDrop(store, 3, 500, 10, 10, 60);
  addDrop(store, 4, DROP_COIN_ID, 10, 10,
          0, 0, 50);
  // 全捡: 保护期 3 跳过, 刚移动 Tips44
  assert.deepEqual(store.autoPickupIds(10, 10,
    { allPick: true, moved: true }),
    { packIds: [1, 2, 4], tips44: 1,
      stale: 0 });
  // 选中过滤: 只选 100; bestSelected
  // 加 isBest 的 301; 货币未选中不捡
  assert.deepEqual(store.autoPickupIds(10, 10,
    { selected: (id) => id === 100,
      bestSelected: true }).packIds,
    [1, 2]);
  assert.deepEqual(store.autoPickupIds(10, 10,
    { selected: () => false }).packIds, []);
  // 背包满过滤 (packageType1 free0)
  assert.deepEqual(store.autoPickupIds(10, 10,
    { allPick: true,
      bagFreeFor: (t) => t === 1 ? 0 : 5 })
    .packIds, [1, 4]);
});

test("宠物拾取方格范围/黑名单/升序/range门槛", () => {
  const store = mkStore();
  addDrop(store, 9, 100, 13, 10);
  addDrop(store, 3, 100, 7, 7);
  addDrop(store, 5, 100, 14, 10); // 范围外
  addDrop(store, 4, 301, 10, 13, 60); // 保护期
  addDrop(store, 6, 500, 10, 10);
  // 中心(10,10) range3: 含边界 7/13
  assert.deepEqual(store.petPickupIds(
    10, 10, 3, { allPick: true }), [3, 6, 9]);
  assert.deepEqual(store.petPickupIds(
    10, 10, 3, { allPick: true,
                 blacklist: [6] }), [3, 9]);
  assert.deepEqual(store.petPickupIds(
    10, 10, 0, { allPick: true }), []);
  // 选中过滤同自动
  assert.deepEqual(store.petPickupIds(
    10, 10, 3,
    { selected: (id) => id === 500 }), [6]);
});

test("codec 发送15/9与15/10同构count+packIds", () => {
  for (const [enc, msg] of
       [[encodeDropPickup, 9],
        [encodeDropPetPickup, 10]]) {
    const d = decodeClientPacket(
      enc(0x1234, 7, [9001, 2]));
    assert.deepEqual([d.sys, d.msg,
      d.payload.i8(), d.payload.u32(),
      d.payload.u32(), d.payload.remaining],
      [15, msg, 2, 9001, 2, 0]);
  }
});

test("会话API校验/派发/切图清掉落/脚下拾取", () => {
  const sent = [], events = [];
  const ses = new GameSession({
    send: (b) => sent.push(b),
    onEvent: (e) => events.push(e),
    now: () => 100000 });
  ses.state = "in-game"; ses.salt = 0x1234;
  ses.setDropTables(makeTables());
  const dropFrame = (packId, packetId,
                     x, y) =>
    new Writer().u16(0x1234).u8(15).u8(10)
      .u32(packId).u16(packetId)
      .u16(x).u16(y).u32(0).i8(0).u16(1)
      .bytes();
  ses.handleFrame(dropFrame(1, 301, 10, 10));
  ses.handleFrame(dropFrame(2, 100, 10, 10));
  assert.equal(events.at(-1).type, "drop-add");
  assert.equal(ses.drop.drops.size, 2);
  // 脚下手动拾取发 15/9 单件 (背包
  // 未加载不判满)
  assert.deepEqual(ses.manualPickup(10, 10),
    { packId: 1, tip: null, sent: true });
  // 空名单不发同旧; 宠物拾取发 15/10
  assert.equal(ses.pickupDrops([]), false);
  assert.equal(ses.petPickupDrops([2]), true);
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg, d.payload.i8(),
            d.payload.u32()];
  }), [[15, 9, 1, 1], [15, 10, 1, 2]]);
  assert.throws(() => ses.pickupDrops("1"),
                TypeError);
  assert.throws(() => ses.pickupDrops([-1]),
                RangeError);
  assert.throws(
    () => ses.petPickupDrops(
      Array(256).fill(1)), RangeError);
  // 背包空位: packageType1 页签
  // grid10 已占1 -> free=10-1-10=-1
  // 判满跳过 301 捡 100 (type0)
  ses.bag.loaded = true;
  ses.bag.gridNums = [10, 10, 10];
  ses.bag.tabs = [[], [{}], []];
  assert.deepEqual(ses.manualPickup(10, 10),
    { packId: 2, tip: null, sent: true });
  // 0/13 切图清掉落表
  ses.handleFrame(new Writer().u16(0x1234)
    .u8(0).u8(13).string("石墓")
    .string("D711").i16(101).i16(0)
    .i16(10).i16(10).u32(0).u32(0)
    .i32(0).i32(0).i32(0).bytes());
  assert.equal(ses.drop.drops.size, 0);
  // 未注册 msg 计数忽略不崩
  const before = ses.store.unknownCount;
  ses.handleFrame(new Writer().u16(0x1234)
    .u8(15).u8(9).bytes());
  assert.equal(ses.store.unknownCount,
               before + 1);
});

test("config_tables itemView扩packageType/dropEffect", () => {
  const tables = makeTables();
  const v = tables.itemView(301);
  assert.deepEqual([v.name, v.packageType,
    v.dropEffect, v.quality],
    ["裁决之杖", 1, 3, 5]);
  assert.equal(tables.itemView(100)
    .dropEffect, null);
  assert.equal(tables.itemView(65534), null);
});

test("掉落面板行汇总选中与未下发态", () => {
  const nowRef = { t: 100000 };
  const store = mkStore(nowRef);
  const bare = dropPanelStateFor({
    drop: store, open: true,
    nowMs: nowRef.t });
  assert.match(bare.detailText, /未下发/);
  addDrop(store, 2, DROP_COIN_ID, 10, 10,
          0, 0, 1500);
  addDrop(store, 1, 301, 10, 10, 90, 1);
  store.apply(15, 12, readerOf(
    new Writer().i8(1).u32(2)));
  const panel = dropPanelStateFor({
    drop: store, tables: makeTables(),
    open: true, selfX: 10, selfY: 10,
    nowMs: nowRef.t });
  assert.match(panel.summaryText,
    /地面掉落2件 可捡1 待飞入名单1/);
  assert.match(panel.rows[0].display,
    /裁决之杖\[极\] \(10,10\) 脚下 保护90秒/);
  assert.match(panel.rows[1].display,
    /金币 x1500 \(10,10\) 脚下 可捡/);
  // 选中默认脚下首行 (packId 升序)
  assert.equal(panel.selected.packId, 1);
  assert.match(panel.detailText,
    /packId1 packetId301 图标1234 isBest1/);
});

test("fixture 两份均无 sys15 真实帧 (验证口径)", () => {
  const zero = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-zero-20261222.json",
    import.meta.url), "utf8"));
  assert.equal(zero.fixtureA
    .filter((f) => f.sys === 15).length, 0);
  const combat = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-combat-zero-20261223.json",
    import.meta.url), "utf8"));
  assert.equal(combat.frames
    .filter((f) => f.sys === 15).length, 0);
});
