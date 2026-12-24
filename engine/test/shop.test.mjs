// 商店 sys12: 合成包验证 (布局核旧 ShopMgr/View/
// ItemView/BatchBuyView)。零区两份 fixture 均无
// sys12 真实帧, 真实字节待楼主批准零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket,
         encodeShopListRequest, encodeShopBuy }
  from "../src/codec.mjs";
import { ShopStore, shopHotState, shopRemaining,
         shopBuyable } from "../src/shop.mjs";
import { shopPanelStateFor } from "../src/shop_panel.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
const listW = (type, small, entries) => {
  const w = new Writer().i8(type).i8(small).i8(entries.length);
  for (const [shopId, buyCountNum, buyLimitNum, buySell, isLimit]
       of entries)
    w.i32(shopId).i8(buyCountNum).i32(buyLimitNum)
      .i8(buySell).i8(isLimit);
  return readerOf(w);
};
// 合成配置仿真实四表结构: 商城/行会两类+套装表
const makeTables = () => new ConfigTables({
  StdItems: {
    856: { id: 856, name: "回城卷", icon: 1001 },
    755: { id: 755, name: "王者头盔", icon: 1002 },
  },
  NumericalIcon: {
    2: { id: 2, name: "绑定金币", icon: 13009 },
    4: { id: 4, name: "元宝", icon: 13123 },
    10: { id: 10, name: "行会贡献", icon: 13135 },
  },
  ShopnameConfig: {
    1: { shoptype: 1, shopname: "商城",
         costtype: [{ type: 4, id: 0 }] },
    2: { shoptype: 2, shopname: "行会商店",
         costtype: [{ type: 10, id: 0 }] },
    5: { shoptype: 5, shopname: "活跃商城",
         costtype: [{ type: 12, id: 12 }] },
  },
  ShoptagConfig: {
    1: {
      2: { Tabshop: 2, name: "成长", tabname: "成长",
           title: "商城", sctype: 2, dealtype: "兑换银两" },
      1: { Tabshop: 1, name: "功能", tabname: "功能",
           title: "商城", sctype: 2, dealtype: "兑换银两" },
      6: { Tabshop: 6, name: "打宝", tabname: "打宝",
           title: "商城", sctype: 2, dealtype: "兑换银两" },
    },
    2: { 1: { Tabshop: 1, name: "行会商店",
              tabname: "行会商店", sctype: 0, dealtype: "" } },
  },
  ShopConfig: {
    1: {
      1: {
        13: { shopid: 13, shoptype: 1, Tabshop: 1,
              shop: { type: 0, id: 856, count: 1 },
              price: { type: 4, id: 4, count: 5 },
              batchbuy: 1, Maxbatchbuy: 999,
              daylimit: 0, levellimit: 1,
              reincarnationlimit: 0 },
        1: { shopid: 1, shoptype: 1, Tabshop: 1,
             shop: { type: 2, id: 2, count: 50000 },
             price: { type: 4, id: 4, count: 10 },
             daylimit: 0, levellimit: 1,
             reincarnationlimit: 0 },
      },
      6: {
        90: { shopid: 90, shoptype: 1, Tabshop: 6,
              shop: { type: 0, id: 755, count: 1 },
              price: { type: 4, id: 4, count: 100 },
              daylimit: 0, levellimit: 1,
              reincarnationlimit: 0 },
      },
    },
    2: {
      1: {
        61: { shopid: 61, shoptype: 2, Tabshop: 1,
              shop: { type: 0, id: 856, count: 1 },
              price: { type: 10, id: 0, count: 40 },
              daylimit: 2, levellimit: 1,
              reincarnationlimit: 0, guildLevel: 3 },
        60: { shopid: 60, shoptype: 2, Tabshop: 1,
              shop: { type: 0, id: 856, count: 1 },
              price: { type: 10, id: 0, count: 20 },
              daylimit: 0, levellimit: 1,
              reincarnationlimit: 0 },
      },
    },
  },
  SuitConfig: {
    1: { name: "王者套装",
         equip: { 755: { id: 755, name: "王者头盔", pos: 3 } } },
  },
});

test("12/1 列表整表替换+shopId 升序+表头回填", () => {
  const store = new ShopStore();
  store.apply(12, 1, listW(2, 1, [[61, 0, 2, 0, 1]]));
  const ev = store.apply(12, 1, listW(1, 1, [
    [13, 0, 0, 25, 0],
    [1, 1, 3, 0, 1],
  ]));
  assert.equal(ev.type, "shop-list");
  assert.deepEqual([ev.shopType, ev.shopSmallType, ev.total],
    [1, 1, 2]);
  assert.deepEqual(ev.items.map((e) => e.shopId), [1, 13]);
  assert.deepEqual(store.getById(13), {
    shopType: 1, shopSmallType: 1, shopId: 13,
    buyCountNum: 0, buyLimitNum: 0, buySell: 25, isLimit: 0,
  });
  assert.equal(store.getById(61), null); // 切页整表替换
  assert.equal(store.loaded, true);
  // count 负数清表 (旧循环不执行)
  const neg = store.apply(12, 1,
    readerOf(new Writer().i8(1).i8(2).i8(-1)));
  assert.equal(neg.total, 0);
  assert.equal(store.shopSmallType, 2);
  assert.equal(store.apply(12, 99, readerOf(new Writer())), null);
  assert.equal(store.apply(28, 1, readerOf(new Writer())), null);
});

test("visibleList guildLevel 过滤 (未注入配置全显不崩)", () => {
  const tables = makeTables();
  const store = new ShopStore();
  store.apply(12, 1, listW(2, 1, [
    [61, 0, 2, 0, 1], [60, 0, 0, 0, 0],
  ]));
  // 未注入: 旧代码查表抛错, 本层全显 (偏离标注)
  assert.deepEqual(store.visibleList(0).map((e) => e.shopId),
    [60, 61]);
  store.setConfProviders({
    shopRowFor: (t, s, id) => tables.shopRow(t, s, id),
  });
  assert.deepEqual(store.visibleList(2).map((e) => e.shopId),
    [60]); // guildLevel 3 > 2 过滤
  assert.deepEqual(store.visibleList(3).map((e) => e.shopId),
    [60, 61]);
});

test("12/2 购买回包折叠: flag 真且 limit>0 才更新首个同 id", () => {
  const store = new ShopStore();
  store.apply(12, 1, listW(1, 1, [
    [13, 0, 3, 0, 1], [13, 0, 3, 0, 1], [1, 0, 0, 0, 0],
  ]));
  const ev = store.apply(12, 2,
    readerOf(new Writer().i8(13).i8(1).i32(3).i32(2)));
  assert.deepEqual([ev.shopId, ev.flag, ev.buyLimitNum,
                    ev.buyCountNum, ev.updated,
                    ev.closeBatchBuy],
    [13, 1, 3, 2, true, true]);
  assert.equal(store.shopList[0].buyCountNum, 2);
  assert.equal(store.shopList[1].buyCountNum, 0); // 只更新首个
  assert.deepEqual(store.lastBuy, {
    shopId: 13, flag: 1, buyLimitNum: 3, buyCountNum: 2 });
  // flag=0 不更新; limit=0 不更新; 未知 id 不建条目
  for (const [id, flag, limit, count] of
       [[13, 0, 3, 3], [13, 1, 0, 3], [99, 1, 3, 1]]) {
    const e2 = store.apply(12, 2, readerOf(
      new Writer().i8(id).i8(flag).i32(limit).i32(count)));
    assert.equal(e2.updated, false);
  }
  assert.equal(store.shopList[0].buyCountNum, 2);
  assert.equal(store.shopList.length, 3);
  const zero = store.apply(12, 2,
    readerOf(new Writer().i8(0).i8(0).i32(0).i32(0)));
  assert.equal(zero.closeBatchBuy, false); // shopId=0 不关批量窗
});

test("12/3 打开商店存 npcCog (u64) + clear 复位", () => {
  const store = new ShopStore();
  const ev = store.apply(12, 3, readerOf(
    new Writer().i8(3).i8(1).u64(1234567890123n)));
  assert.deepEqual([ev.type, ev.shopType, ev.shopSmallType,
                    ev.openShop], ["shop-open", 3, 1, true]);
  assert.equal(ev.npcCog, 1234567890123n);
  assert.equal(store.npcCog, 1234567890123n);
  store.clear();
  assert.deepEqual([store.loaded, store.shopType, store.npcCog,
                    store.lastBuy], [false, null, 0n, null]);
});

test("热卖/限购派生同旧 ItemView (含打宝页签外公式)", () => {
  assert.deepEqual(shopHotState({ buySell: 0 }),
    { visible: false, value: 0, dual: null });
  assert.deepEqual(shopHotState({ buySell: 5 }),
    { visible: true, value: 10, dual: null }); // max(10,x)
  assert.deepEqual(shopHotState({ buySell: 25 }),
    { visible: true, value: 25, dual: ["2", "5"] });
  assert.deepEqual(shopHotState({ buySell: 100 }),
    { visible: true, value: 100, dual: null });
  assert.equal(shopRemaining({ buyLimitNum: 0, buyCountNum: 0 }),
    null);
  assert.equal(shopRemaining({ buyLimitNum: -1, buyCountNum: 0 }),
    "");
  assert.equal(shopRemaining({ buyLimitNum: 3, buyCountNum: 5 }),
    -2); // 照旧公式不钳制
  assert.equal(shopBuyable({ buyLimitNum: 3, buyCountNum: 3 }),
    false);
  assert.equal(shopBuyable({ buyLimitNum: 0, buyCountNum: 99 }),
    true);
  assert.equal(shopBuyable({ buyLimitNum: -1, buyCountNum: 99 }),
    true);
});

test("codec 商店发送包布局 (12/1 两 byte / 12/2 三 byte+u64+i32)", () => {
  let d = decodeClientPacket(encodeShopListRequest(0x1234, 7, 2, 1));
  assert.deepEqual([d.sys, d.msg, d.payload.i8(), d.payload.i8(),
                    d.payload.remaining], [12, 1, 2, 1, 0]);
  d = decodeClientPacket(
    encodeShopBuy(0x1234, 7, 1, 1, 13, 1234567890123n, 5));
  assert.deepEqual([d.sys, d.msg, d.payload.i8(), d.payload.i8(),
                    d.payload.i8(), d.payload.u64(),
                    d.payload.i32(), d.payload.remaining],
    [12, 2, 1, 1, 13, 1234567890123n, 5, 0]);
  d = decodeClientPacket(encodeShopBuy(0x1234, 7, 2, 1, 61, 0));
  d.payload.i8(); d.payload.i8(); d.payload.i8();
  assert.deepEqual([d.payload.u64(), d.payload.i32()], [0n, 1]);
});

test("会话商店 API 发包+12/3 自动补发 12/1+校验", () => {
  const sent = [], events = [];
  const ses = new GameSession({ send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  assert.throws(() => ses.requestShopList(1, 1), /state/);
  ses.state = "in-game"; ses.salt = 0x1234;
  ses.setShopTables(makeTables());
  ses.requestShopList(1, 1);
  ses.buyShop(1, 1, 13, { count: 5 }); // npcCog 默认 Store 值 0
  ses.buyShop(2, 1, 61, { npcCog: 0 });
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b); return [d.sys, d.msg];
  }), [[12, 1], [12, 2], [12, 2]]);
  assert.throws(() => ses.requestShopList(0, 1), RangeError);
  assert.throws(() => ses.requestShopList(1, 200), RangeError);
  assert.throws(() => ses.buyShop(1, 1, 128), RangeError);
  assert.throws(() => ses.buyShop(1, 1, 13, { count: 0 }),
    RangeError);
  assert.throws(() => ses.buyShop(1, 1, 13, { npcCog: -1 }),
    RangeError);
  // 服务端 12/3 开店帧经会话派发后自动补发 12/1,
  // 且后续 buyShop 默认带下发的 npcCog
  const frame = new Writer().u16(0x1234).u8(12).u8(3)
    .i8(3).i8(1).u64(777n).bytes();
  ses.handleFrame(frame);
  assert.equal(events.at(-1).type, "shop-open");
  let d = decodeClientPacket(sent.at(-1));
  assert.deepEqual([d.sys, d.msg, d.payload.i8(), d.payload.i8()],
    [12, 1, 3, 1]);
  ses.buyShop(3, 1, 64);
  d = decodeClientPacket(sent.at(-1));
  d.payload.i8(); d.payload.i8(); d.payload.i8();
  assert.equal(d.payload.u64(), 777n);
  // small=-1 (旧视图取首个页签) 本层不补发不崩
  const before = sent.length;
  ses.handleFrame(new Writer().u16(0x1234).u8(12).u8(3)
    .i8(1).i8(-1).u64(0n).bytes());
  assert.equal(sent.length, before);
});

test("config_tables 商店四表: 类型/页签/商品价格视图/套装名", () => {
  const tables = makeTables();
  assert.deepEqual(tables.shopTypes(), [1, 2]); // 5 活跃商城无货不列
  assert.equal(tables.shopNameRow(1).shopname, "商城");
  assert.deepEqual(tables.shopTagRows(1).map((r) => r.Tabshop),
    [1, 2, 6]);
  assert.equal(tables.shopRow(1, 1, 13).price.count, 5);
  assert.equal(tables.shopRow(1, 2, 13), null); // 按页签查不跨页
  const v = tables.shopView(1, 1, 13);
  assert.deepEqual([v.name, v.priceCount, v.priceName,
                    v.batchbuy, v.maxBatchBuy],
    ["回城卷", 5, "元宝", true, 999]);
  // 数值商品 type!=0 走 NumericalIcon[type] 忽略 id
  const coin = tables.shopView(1, 1, 1);
  assert.deepEqual([coin.name, coin.goodsCount],
    ["绑定金币", 50000]);
  assert.equal(tables.shopView(1, 1, 999), null);
  assert.equal(tables.suitNameForItem(755), "王者套");
  assert.equal(tables.suitNameForItem(856), "");
  const bare = new ConfigTables({});
  assert.deepEqual(bare.shopTypes(), []);
  assert.deepEqual(bare.shopTagRows(1), []);
  assert.equal(bare.shopView(1, 1, 1), null);
});

test("商店面板类型页签+行文案+stale+打宝套装名", () => {
  const tables = makeTables();
  const store = new ShopStore();
  store.setConfProviders({
    shopRowFor: (t, s, id) => tables.shopRow(t, s, id),
  });
  const empty = shopPanelStateFor({
    shop: store, tables, open: true });
  assert.equal(empty.loaded, false);
  assert.equal(empty.summaryText, "商店未加载");
  assert.deepEqual(empty.types.map((t) => t.name),
    ["商城", "行会商店"]);
  store.apply(12, 1, listW(1, 1, [
    [13, 0, 0, 25, 0],
    [1, 3, 3, 0, 1],
    [99, 0, -1, 0, 0],
  ]));
  const panel = shopPanelStateFor({
    shop: store, tables, open: true, selectedId: 13 });
  assert.deepEqual(panel.tabs.map((t) => t.name),
    ["功能", "成长", "打宝"]);
  assert.deepEqual(panel.rows.map((r) => r.display), [
    "绑定金币x50000 10元宝 剩余0 已达上限",
    "回城卷 5元宝 热卖25",
    "商品99 限购",
  ]);
  assert.equal(panel.rows[0].buyable, false);
  assert.equal(panel.selected.maxBatchBuy, 999);
  assert.match(panel.summaryText, /商城 页签1 3 件/);
  // 选中别页不拿当前页数据冒充
  const stale = shopPanelStateFor({
    shop: store, tables, open: true,
    shopType: 1, shopSmallType: 2 });
  assert.equal(stale.stale, true);
  assert.deepEqual(stale.rows, []);
  // 打宝页签限购位显示套装名
  store.apply(12, 1, listW(1, 6, [[90, 0, 1, 0, 1]]));
  const dabao = shopPanelStateFor({
    shop: store, tables, open: true,
    shopType: 1, shopSmallType: 6 });
  assert.equal(dabao.rows[0].limitText, "王者套");
  assert.equal(dabao.rows[0].display, "王者头盔 100元宝 王者套");
});

test("两份 fixture 均无 sys12 真实帧 (合成验证口径)", () => {
  const zero = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-zero-20261222.json", import.meta.url),
    "utf8"));
  assert.equal(zero.fixtureA.filter((f) => f.sys === 12).length, 0);
  const combat = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-combat-zero-20261223.json",
    import.meta.url), "utf8"));
  assert.equal(combat.frames.filter((f) => f.sys === 12).length, 0);
});
