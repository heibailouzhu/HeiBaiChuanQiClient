// 获得道具购买窗 GaimItemWin
// 1:1 数据赋值测试: 合成
// open 参数/注入表喂赋值层,
// 仿真实 GaimItemWinSKin 结构
// 核 apply; 真实资源核对走
// tools/check_skin_view
// gaimitem=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  gaimItemSkinData,
  gaimItemListItemData,
  gaimItemTouchIntents,
  gaimItemClickIntent,
  gaimItemCloseViewIntent,
  gaimItemPos,
  gaimItemListItemsFor,
  applyGaimItemSkinData,
  gaimItemSkinSignature,
  GAIM_ITEM_TOAST_NO_NUM,
  GAIM_ITEM_TOAST_CFG_ERR,
  GAIM_ITEM_DEFAULT_PRICE,
} from "../src/gaim_item_skin_data.mjs";

const openWin = (rows) =>
  (id) => rows[id] ?? null;
const sample0 = () => gaimItemSkinData({
  openArgs: [
    { itemId: 1001, needNum: 3 },
    { x: 100, y: 50 },
    { width: 800, height: 600 },
    8888 ],
  stdItemFor: () => ({
    name: "测试材料", icon: 11001,
    showQuality: 3, iseffect: 2 }),
  routeCfgFor: () => ({
    itemdesc: "材料说明",
    Route: [1, 2, 13, 99],
    shopid: { shoptype: 1,
      Tabshop: 2, shopid: 3 } }),
  openWindowFor: openWin({
    1: { id: 1, view: "app.ShopView",
      WindowRoute: [[1, 2]],
      icon: "get_icon_1" },
    2: { id: 2, view: "app.BagView",
      WindowRoute: ["bag"],
      icon: "get_icon_2",
      openParam: { level: 80 } },
    13: { id: 13,
      view: "app.FirstChargeView",
      WindowRoute: [null],
      icon: "get_icon_13" } }),
  checkOpen: () => true,
  firstChargeFor: () => ({
    info: { sum: 1, state: 3 } }),
  shopCfgFor: () => ({
    shoptype: 1, Tabshop: 2, shopid: 3,
    Maxbatchbuy: 50,
    price: { type: 1, id: 5,
      count: 500 } }),
  itemInfoFor: () => ["元宝"] });

test("空态未赋值: 皮肤默认图/价格, 五项未赋值", () => {
  const d = gaimItemSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.itemBgSource,
    "quality_4");
  assert.equal(d.itemIconSource,
    "11001");
  assert.equal(d.priceText,
    GAIM_ITEM_DEFAULT_PRICE);
  assert.equal(d.buyGrpVisible, false);
  assert.equal(d.maxNum, 999);
  assert.equal(d.unassigned, 5);
});

test("open 正常: 物品/途径过滤/购买组/单价/定位", () => {
  const d = sample0();
  assert.equal(d.itemID, 1001);
  assert.equal(d.curNum, 3);
  assert.equal(d.hashCode, 8888);
  assert.equal(d.itemBgSource,
    "quality_3");
  assert.equal(d.itemNuSource, "yan_2");
  assert.equal(d.itemNuVisible, true);
  assert.equal(d.descText, "材料说明");
  // 99 行缺跳过, 其余全 push
  assert.deepEqual(d.routeIds,
    [1, 2, 13]);
  assert.equal(d.items[0].icon,
    "get_icon_1");
  assert.equal(d.buyGrpVisible, true);
  assert.equal(d.inputText, "3");
  assert.equal(d.maxNum, 50);
  assert.equal(d.priceFlow,
    "单价:|C:0x28ee01&T:500元宝|");
  assert.deepEqual(d.viewPos,
    { x: 342, y: 168 });
  assert.equal(d.unassigned, 0);
});

test("open 参数怪癖: needNum0/hashCode0 残留, 负数归0, 数字直传", () => {
  const prev = sample0();
  const d = gaimItemSkinData({
    openArgs: [{ itemId: 1002,
      needNum: 0 }, null, null, 0],
    prev,
    stdItemFor: () => null,
    routeCfgFor: () => null });
  assert.equal(d.curNum, 3);
  assert.equal(d.hashCode, 8888);
  // 行全缺: 显示/列表/购买组残留
  assert.equal(d.itemNameText,
    "测试材料");
  assert.deepEqual(d.routeIds,
    [1, 2, 13]);
  assert.equal(d.buyGrpVisible, true);
  const d2 = gaimItemSkinData({
    openArgs: [{ itemId: 5,
      needNum: -2 }],
    stdItemFor: () => null,
    routeCfgFor: () => null });
  assert.equal(d2.curNum, 0);
  const d3 = gaimItemSkinData({
    openArgs: [932],
    stdItemFor: () => null,
    routeCfgFor: () => null });
  assert.equal(d3.itemID, 932);
  // 对象无 itemId: _itemID 为对象
  const obj = { needNum: 1 };
  const d4 = gaimItemSkinData({
    openArgs: [obj],
    stdItemFor: () => null,
    routeCfgFor: () => null });
  assert.equal(d4.itemID, obj);
});

test("0!=_itemID 宽松: 0/\"0\" 整段跳过残留, 无参 open 跑残留", () => {
  const prev = sample0();
  // e[0]=0 假不覆盖, _itemID
  // 残留 1001 照常重跑 setData
  const d0 = gaimItemSkinData({
    openArgs: [0], prev,
    stdItemFor: () => null,
    routeCfgFor: () => null });
  assert.equal(d0.itemID, 1001);
  assert.equal(d0.branch, "open");
  // "0" 真覆盖后 0!="0" 假跳过
  const d = gaimItemSkinData({
    openArgs: ["0"], prev,
    stdItemFor: () => {
      throw new Error("不应查"); },
    routeCfgFor: () => null });
  assert.equal(d.branch,
    "openZeroItem");
  assert.equal(d.itemNameText,
    "测试材料");
  // 无参 open: _itemID 残留重跑
  const d5 = gaimItemSkinData({
    openArgs: [], prev,
    stdItemFor: () => ({
      name: "新名", icon: 1,
      showQuality: 0 }),
    routeCfgFor: () => null });
  assert.equal(d5.itemNameText, "新名");
  assert.equal(d5.itemBgSource,
    "quality_0");
  assert.equal(d5.itemNuSource, "");
  assert.equal(d5.itemNuVisible, false);
});

test("showQuality 缺拼 quality_undefined; 未注入表 pending", () => {
  const d = gaimItemSkinData({
    openArgs: [7],
    stdItemFor: () => ({
      name: "x", icon: 2 }) });
  assert.equal(d.itemBgSource,
    "quality_undefined");
  assert.deepEqual(d.pendingSegments,
    ["routeCfg"]);
  const d2 = gaimItemSkinData({
    openArgs: [7] });
  assert.deepEqual(d2.pendingSegments,
    ["stdItems", "routeCfg"]);
  assert.equal(d2.itemAssigned, false);
});

test("首充行 13 过滤: 活动缺/state>=7 跳过, info 缺抛错残留", () => {
  const mk = (fc) => gaimItemSkinData({
    openArgs: [1],
    stdItemFor: () => null,
    routeCfgFor: () => ({
      itemdesc: "d", Route: [13, 2] }),
    openWindowFor: openWin({
      13: { id: "13", icon: "a" },
      2: { id: 2, icon: "b" } }),
    firstChargeFor: fc });
  // id "13" 宽松 ==13
  assert.deepEqual(
    mk(() => null).routeIds, [2]);
  assert.deepEqual(mk(() => ({
    info: { sum: 1, state: 7 } }))
    .routeIds, [2]);
  assert.deepEqual(mk(() => ({
    info: { sum: 0, state: 9 } }))
    .routeIds, [13, 2]);
  const bad = mk(() => ({}));
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "setDataRoute");
  assert.equal(bad.descText, "d");
  assert.equal(bad.listAssigned, false);
});

test("openParam 未开不 push; checkOpen 未注入 pending 不 push", () => {
  const mk = (extra) =>
    gaimItemSkinData({
      openArgs: [1],
      stdItemFor: () => null,
      routeCfgFor: () => ({
        itemdesc: "d", Route: [2] }),
      openWindowFor: openWin({
        2: { id: 2, icon: "b",
          openParam: { level: 9 } } }),
      ...extra });
  assert.deepEqual(
    mk({ checkOpen: () => false })
      .routeIds, []);
  const d = mk({});
  assert.deepEqual(d.routeIds, []);
  assert.deepEqual(d.pendingSegments,
    ["checkOpen"]);
});

test("无 shopid 隐购买组但 _shopCfg 残留可买; 三字段不全不清", () => {
  const prev = sample0();
  const d = gaimItemSkinData({
    openArgs: [1002], prev,
    stdItemFor: () => null,
    routeCfgFor: () => ({
      itemdesc: "d", Route: [] }),
    openWindowFor: openWin({}) });
  assert.equal(d.buyGrpVisible, false);
  assert.equal(d.shopCfg.shopid, 3);
  assert.equal(
    gaimItemClickIntent(d, "buyBtn")
      .kind, "buy");
  const d2 = gaimItemSkinData({
    openArgs: [1002], prev,
    stdItemFor: () => null,
    routeCfgFor: () => ({
      itemdesc: "d", Route: [],
      shopid: { shoptype: 0,
        Tabshop: 2, shopid: 3 } }),
    openWindowFor: openWin({}) });
  assert.equal(d2.buyGrpVisible, true);
  assert.equal(d2.shopCfg.shopid, 3);
  assert.equal(d2.priceFlow,
    prev.priceFlow);
});

test("ShopConfig 中间层缺抛错: buyGrp/输入已赋价格残留", () => {
  const d = gaimItemSkinData({
    openArgs: [{ itemId: 9,
      needNum: 2 }],
    stdItemFor: () => null,
    routeCfgFor: () => ({
      itemdesc: "d", Route: [],
      shopid: { shoptype: 1,
        Tabshop: 2, shopid: 3 } }),
    openWindowFor: openWin({}),
    shopCfgFor: () => {
      throw new Error("中间层缺"); } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "setDataShop");
  assert.equal(d.buyGrpVisible, true);
  assert.equal(d.inputText, "2");
  assert.equal(d.priceAssigned, false);
  assert.equal(d.listAssigned, true);
});

test("onClick: 加减钳位/购买发参关窗/双 toast/NaN 也发", () => {
  const d = sample0();
  assert.deepEqual(
    gaimItemClickIntent(
      { ...d, curNum: 50 }, "addBtn"),
    { kind: "setNum", curNum: 50,
      inputText: "50",
      reproduced: false });
  assert.equal(gaimItemClickIntent(
    { ...d, curNum: 0 }, "jianBtn")
    .curNum, 0);
  const buy = gaimItemClickIntent(
    d, "buyBtn");
  assert.deepEqual(
    [buy.kind, buy.shoptype,
     buy.Tabshop, buy.shopid,
     buy.num, buy.closeAfter],
    ["buy", 1, 2, 3, 3, true]);
  assert.equal(gaimItemClickIntent(
    { ...d, curNum: 0 }, "buyBtn").text,
    GAIM_ITEM_TOAST_NO_NUM);
  assert.equal(gaimItemClickIntent(
    { ...d, shopCfg: null },
    "buyBtn").text,
    GAIM_ITEM_TOAST_CFG_ERR);
  assert.equal(gaimItemClickIntent(
    { ...d, curNum: NaN }, "buyBtn")
    .kind, "buy");
  assert.equal(gaimItemClickIntent(
    d, "btnClose").kind, "close");
});

test("closeView 宽松/hashCode=-1/残留; setPos 缺参 null", () => {
  assert.equal(gaimItemCloseViewIntent(
    8888, "8888").kind, "close");
  assert.equal(gaimItemCloseViewIntent(
    -1, 8888).kind, "none");
  const d = gaimItemSkinData({
    closed: true, prev: sample0() });
  assert.equal(d.hashCode, -1);
  assert.equal(d.itemID, 1001);
  assert.equal(d.shopCfg.shopid, 3);
  assert.equal(gaimItemPos(null,
    { width: 1, height: 1 }), null);
  assert.equal(gaimItemPos(
    { x: 0, y: 0 }, null), null);
});

test("列表项 dataChanged: data 假/cfg 缺 icon 残留", () => {
  const prev = { icon: "old",
    iconAssigned: true, cfg: { x: 1 } };
  const d0 = gaimItemListItemData(
    0, openWin({}), prev);
  assert.equal(d0.icon, "old");
  assert.equal(d0.cfg.x, 1);
  const d1 = gaimItemListItemData(
    99, openWin({}), prev);
  assert.equal(d1.cfg, null);
  assert.equal(d1.icon, "old");
  const d2 = gaimItemListItemData(
    5, null);
  assert.equal(d2.pending, true);
  assert.equal(d2.icon, "get_icon_3");
});

test("onTouch: Shop/FlyShoes 拆参/已打开跳过仍关窗/缺参抛错停段", () => {
  assert.deepEqual(gaimItemTouchIntents({
    view: "app.ShopView;app.BagView",
    WindowRoute: [[1, 2], "bag"] }),
    [{ kind: "open",
       view: "app.ShopView",
       args: [1, 2] },
     { kind: "closeGaimItem" },
     { kind: "open",
       view: "app.BagView",
       args: ["bag"] },
     { kind: "closeGaimItem" }]);
  assert.deepEqual(gaimItemTouchIntents({
    view: "app.FlyShoesView",
    WindowRoute: [[3, 4]] },
    () => true),
    [{ kind: "skip",
       view: "app.FlyShoesView" },
     { kind: "closeGaimItem" }]);
  assert.deepEqual(gaimItemTouchIntents({
    view: "app.ShopView;app.BagView",
    WindowRoute: [] }),
    [{ kind: "throw",
       view: "app.ShopView",
       stage: "onTouchArg" }]);
  // 非拆参段 a 缺传 undefined
  assert.deepEqual(gaimItemTouchIntents({
    view: "app.BagView",
    WindowRoute: [] })[0].args,
    [undefined]);
  assert.deepEqual(
    gaimItemTouchIntents(null), []);
  assert.deepEqual(gaimItemTouchIntents(
    { WindowRoute: [] }),
    [{ kind: "throw",
       stage: "onTouchView" }]);
});

test("apply 仿皮肤: 物品/描述/购买组/列表项 icon 赋值", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="GaimItemWinSKin" xmlns:e="http://ns.egret.com/eui" width="317" height="364">
<e:Image id="dragDropUI" source="get_bg" x="2.01"/>
<e:Group width="60" height="60"><e:Image id="itemBg" source="quality_4"/><e:Image id="itemIcon" source="11001"/><e:Image id="itemNu"/></e:Group>
<e:Label id="itemName" text="" size="22"/>
<e:Label id="itemDesc" text="" size="18" width="250" height="44"/>
<e:Button id="btnClose" label="Button" skinName="CloseButtonSkin"/>
<e:List id="viewList" x="16" y="284" width="289"><e:layout><e:HorizontalLayout gap="3"/></e:layout></e:List>
<e:Group id="buyGrp" width="289.34" height="90.67" visible="false">
<e:Label id="priceLab" text="价格:500元宝" size="18"/>
<e:EditableText id="inputNum" text="0" size="20" restrict="0-9"/>
<e:Button id="addBtn" label="Button" skinName="Btn0Skin" icon="get_jj2"/>
<e:Button id="jianBtn" label="Button" skinName="Btn0Skin" icon="get_jj1"/>
<e:Button id="buyBtn" label="购  买" skinName="Btn9Skin"/>
</e:Group>
</e:Skin>`);
  const itemSkin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="GaimItemListItemSKin" xmlns:e="http://ns.egret.com/eui" width="70" height="70">
<e:Button id="btn" label="Button" skinName="Btn0Skin" icon="get_icon_3" width="70" height="70"/>
</e:Skin>`);
  const data = sample0();
  const list = buildDrawList(skin, {
    skinFor: (n) => n
      === "GaimItemListItemSKin"
      ? itemSkin : null,
    listItemsFor:
      gaimItemListItemsFor(data),
  });
  const stats = applyGaimItemSkinData(
    list, data);
  assert.deepEqual(stats.hostMissing,
    []);
  assert.equal(stats.listItems, 3);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items
    .filter((i) => i.id === id);
  assert.equal(byId("itemName")[0]
    .label.text, "测试材料");
  assert.equal(byId("itemDesc")[0]
    .label.text, "材料说明");
  assert.equal(byId("buyGrp")[0]
    .visible, true);
  assert.equal(byId("priceLab")[0]
    .label.text,
    "单价:|C:0x28ee01&T:500元宝|");
  assert.equal(byId("inputNum")[0]
    .label?.text ?? byId("inputNum")[0]
      .runtimeData.text, "3");
  const icons = byId("btn")
    .map((i) => i.runtimeData?.icon);
  assert.deepEqual(icons,
    ["get_icon_1", "get_icon_2",
     "get_icon_13"]);
  assert.ok(gaimItemSkinSignature(data)
    .includes("测试材料"));
  assert.equal(
    gaimItemSkinSignature(null),
    "none");
});
