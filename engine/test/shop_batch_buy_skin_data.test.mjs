// shop 剩余两皮肤 1:1 数据赋值测试:
// ShopBatchBuyView 批量购买窗 +
// ShopTarBtnItemSkin 孤儿页签皮肤,
// check shopbatchbuy=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SHOP_BATCH_BUY_SKINS,
  shopBatchBuySkinData,
  shopBatchBuyListItemsFor,
  applyShopBatchBuySkinData,
  shopBatchBuySkinSignature,
} from "../src/shop_batch_buy_skin_data.mjs";

const batch = (event = "initUI", params = {}) =>
  shopBatchBuySkinData({ event, params });
const ev = (d, event, params = {}) =>
  shopBatchBuySkinData({
    skin: d.skinName, event, prev: d, params });
const open11 = (limitNum = -1, extra = {}) =>
  ev(batch(), "open",
    { args: [11, 1, 1, limitNum], ...extra });

test("皮肤元数据: 两皮肤/宿主/引用数/尺寸", () => {
  assert.equal(
    Object.keys(SHOP_BATCH_BUY_SKINS).length, 2);
  const a = SHOP_BATCH_BUY_SKINS.ShopBatchBuySkin;
  assert.equal(a.host, "app.ShopBatchBuyView");
  assert.equal(a.width, 478);
  assert.equal(a.height, 346);
  assert.equal(a.exmlRefs, 0);
  assert.equal(a.jsRefs, 1);
  assert.equal(a.parts.btnBuy.text, "购  买");
  assert.equal(a.parts.icon_item.source, "13123");
  const b = SHOP_BATCH_BUY_SKINS.ShopTarBtnItemSkin;
  assert.equal(b.host, null);
  assert.equal(b.width, 140);
  assert.equal(b.height, 63);
  assert.equal(b.jsRefs, 0);
  assert.equal(b.parts.select.source, "shop_yeqian_1");
});

test("空态: 批量窗未赋值16件/构造默认", () => {
  const d = shopBatchBuySkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 16);
  assert.equal(d.shopId, 0);
  assert.equal(d.maxNum, 1);
  assert.equal(d.limitNum, 0);
  assert.equal(d.parts.btnAdd.text, "Button");
});

test("空态: 页签孤儿 pending/未赋值3件/up态", () => {
  const d = shopBatchBuySkinData({
    skin: "ShopTarBtnItemSkin" });
  assert.equal(d.unassigned, 3);
  assert.equal(d.drawState, "up");
  assert.ok(d.pendingSegments.includes("orphanHost"));
  assert.equal(d.parts.labelDisplay.text, "");
});

test("initUI: dragDropUI default5+setParent透出", () => {
  const d = batch();
  assert.ok(d.effects.some(
    (e) => e.includes("default5")));
  assert.equal(d.unassigned, 15);
});

test("open 合成行11 limit-1: 全赋+maxNum走Maxbatchbuy", () => {
  const d = open11();
  assert.equal(d.threw, false);
  assert.equal(d.maxNum, 99);
  assert.equal(d.parts.lbNum.text, "1");
  assert.equal(d.parts.lbPrice.text, "88");
  assert.equal(d.parts.lbCount.text, "88");
  assert.equal(d.parts.icon_item.source, "13125");
  assert.equal(d.parts.icon_Itemprite.source, "13125");
  assert.equal(d.parts.itemName.text, "合成批量丹");
  assert.ok(d.parts.itemName.textFlow
    .includes("|C:26367&T:合成批量丹|"));
  assert.equal(d.parts.itemDesc.text, "合成批量说明");
  assert.equal(d.itemView.itemBgSource, "quality_2");
  assert.equal(d.itemView.itemIconSource, "12001");
  // scroller/六钮 label 从不赋值
  assert.equal(d.unassigned, 7);
});

test("open limit有值: maxNum=limitNum不看Maxbatchbuy", () => {
  const d = open11(5);
  assert.equal(d.maxNum, 5);
  assert.equal(d.parts.lbNum.text, "1");
});

test("open 无参首开: 四字段残留默认+配置缺失抛错", () => {
  const d = ev(batch(), "open", { args: [] });
  assert.equal(d.shopId, 0);
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "findShopCnf:ShopConfig[shopType]");
  assert.equal(d.parts.lbNum.text, "");
});

test("open 行缺失: e.shop.id判空前抛/maxNum不赋", () => {
  const d = ev(batch(), "open",
    { args: [77, 1, 1, -1] });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "initViewData:e.shop.id");
  assert.equal(d.maxNum, 1);
  assert.equal(d.parts.lbPrice.text, "");
});

test("open 重开无参: 残留旧四字段重新initViewData", () => {
  let d = open11(5);
  d = ev(d, "onClick", { which: "btnAddadd" });
  assert.equal(d.parts.lbNum.text, "5");
  d = ev(d, "open", { args: [] });
  assert.equal(d.shopId, 11);
  assert.equal(d.maxNum, 5);
  assert.equal(d.parts.lbNum.text, "1");
  assert.equal(d.bindCount, 2);
});

test("货币商品行12: sztgR平文无textFlow覆盖", () => {
  const d = ev(batch(), "open",
    { args: [12, 1, 1, -1] });
  assert.equal(d.maxNum, 999);
  assert.equal(d.parts.itemName.text, "合成绑金");
  assert.equal(d.parts.itemName.textFlow, null);
  assert.equal(d.parts.itemDesc.text, "合成绑金说明");
  assert.equal(d.parts.icon_item.source, "13123");
  assert.equal(d.itemView.itemBgSource, "quality_0");
  assert.equal(d.itemView.itemIconSource, "13124");
  assert.equal(d.itemView.itemCountText, "5000");
});

test("shop.id=0行13: 不覆盖textFlow/价格type0查StdItems", () => {
  const d = ev(batch(), "open",
    { args: [13, 1, 1, -1] });
  assert.equal(d.parts.icon_item.source, "12002");
  assert.equal(d.parts.lbPrice.text, "2");
  assert.equal(d.parts.itemName.text, "");
  assert.equal(d.parts.itemName.textFlow, null);
  assert.equal(d.itemView.stdMissing, true);
});

test("本人不存在: sztgR返空串名描空/type0仍覆盖textFlow", () => {
  const d = open11(-1, { hasPayer: false });
  assert.equal(d.parts.itemName.text, "合成批量丹");
  assert.ok(d.parts.itemName.textFlow);
  const c = ev(batch(), "open",
    { args: [12, 1, 1, -1], hasPayer: false });
  assert.equal(c.parts.itemName.text, "");
  assert.equal(c.itemView.itemIconSource, "11000");
});

test("价格图标行缺失: itemData已赋后抛/lbPrice不赋", () => {
  const cfg = { 1: { 1: { 21: {
    shop: { type: 0, id: 9001, count: 1 },
    price: { type: 99, id: 99, count: 7 },
    batchbuy: 1, Maxbatchbuy: 9 } } } };
  const d = ev(batch(), "open",
    { args: [21, 1, 1, -1], shopConfig: cfg });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "convertItemIcon(price).icon");
  assert.ok(d.itemView);
  assert.equal(d.parts.lbNum.text, "1");
  assert.equal(d.parts.lbPrice.text, "");
  assert.equal(d.parts.icon_item.source, "13123");
});

test("add/sub: +1/+10钳maxNum/-1/-10钳1+总价联动", () => {
  let d = open11(5);
  d = ev(d, "onClick", { which: "btnAdd" });
  assert.equal(d.parts.lbNum.text, "2");
  assert.equal(d.parts.lbCount.text, "176");
  d = ev(d, "onClick", { which: "btnAddadd" });
  assert.equal(d.parts.lbNum.text, "5");
  d = ev(d, "onClick", { which: "btnLess" });
  assert.equal(d.parts.lbNum.text, "4");
  d = ev(d, "onClick", { which: "btnLessLess" });
  assert.equal(d.parts.lbNum.text, "1");
  assert.equal(d.parts.lbCount.text, "88");
});

test("maxNum=0: add变0照录", () => {
  let d = open11(0);
  assert.equal(d.maxNum, 0);
  assert.equal(d.parts.lbNum.text, "1");
  d = ev(d, "onClick", { which: "btnAdd" });
  assert.equal(d.parts.lbNum.text, "0");
  assert.equal(d.parts.lbCount.text, "0");
});

test("textChange手输超限不钳制/add反降回maxNum", () => {
  let d = open11(5);
  d = ev(d, "textChange", { text: "50" });
  assert.equal(d.parts.lbNum.text, "50");
  assert.equal(d.parts.lbCount.text, "4400");
  d = ev(d, "onClick", { which: "btnAdd" });
  assert.equal(d.parts.lbNum.text, "5");
});

test("textFocusOut空串: 总价0不校验", () => {
  let d = open11();
  d = ev(d, "textFocusOut", { text: "" });
  assert.equal(d.parts.lbCount.text, "0");
});

test("btnBuy: sendBuyShop透出不关窗/数量原样", () => {
  let d = open11();
  d = ev(d, "textChange", { text: "3" });
  d = ev(d, "onClick",
    { which: "btnBuy", npcCog: 12345 });
  assert.ok(d.effects.includes(
    "sendBuyShop(1,1,11,12345,3)透出"));
  assert.equal(d.closed, false);
});

test("btnCannel关窗/其它钮不动", () => {
  let d = open11();
  d = ev(d, "onClick", { which: "btnOther" });
  assert.equal(d.closed, false);
  assert.equal(d.parts.lbNum.text, "1");
  d = ev(d, "onClick", { which: "btnCannel" });
  assert.equal(d.closed, true);
});

test("close: destroy透出/不重置旧值", () => {
  let d = open11(5);
  d = ev(d, "close");
  assert.equal(d.closed, true);
  assert.equal(d.dragDropDestroyed, true);
  assert.equal(d.shopId, 11);
  assert.equal(d.parts.lbPrice.text, "88");
  assert.ok(d.effects.some(
    (e) => e.includes("MouseScroller.unbind")));
});

test("页签态: selected切down/up/label显式才赋", () => {
  let d = shopBatchBuySkinData({
    skin: "ShopTarBtnItemSkin", event: "state",
    params: { selected: true } });
  assert.equal(d.drawState, "down");
  assert.equal(d.parts.select.visible, false);
  assert.equal(d.parts.selected.visible, true);
  assert.equal(d.parts.labelDisplay.text, "");
  assert.equal(d.unassigned, 1);
  d = shopBatchBuySkinData({
    skin: "ShopTarBtnItemSkin", event: "state",
    params: { selected: false, label: "合成页签" } });
  assert.equal(d.drawState, "up");
  assert.equal(d.parts.labelDisplay.text, "合成页签");
  assert.equal(d.unassigned, 0);
});

test("apply/listItems/signature: 子节点赋值与无List", () => {
  const d = open11();
  assert.equal(
    shopBatchBuyListItemsFor(d)({ tag: "List" }), null);
  const mk = (id, tag, path, extra = {}) => ({
    id, tag, path, visible: true, ...extra });
  const list = { items: [
    mk("itemData", "ItemBase", "root/itemData"),
    mk("itemBg", "Image", "root/itemData@itemBg"),
    mk("itemIcon", "Image", "root/itemData@itemIcon"),
    mk("itemCount", "Label", "root/itemData@itemCount",
      { label: { text: "30" } }),
    mk("imgNuBg", "Image", "root/itemData@imgNuBg"),
    mk("bestEquip", "Image", "root/itemData@bestEquip"),
    mk("starLabel", "Label", "root/itemData@starLabel"),
    mk("itemName", "Label", "root/itemName",
      { label: { text: "" } }),
    mk("lbPrice", "Label", "root/lbPrice",
      { label: { text: "" } }),
    mk("icon_item", "Image", "root/icon_item"),
    mk("btnBuy", "Button", "root/btnBuy"),
    mk("labelDisplay", "Label",
      "root/btnBuy@labelDisplay", { label: { text: "" } }),
  ] };
  const stats = applyShopBatchBuySkinData(list, d);
  assert.equal(stats.rewardItems, 1);
  assert.equal(stats.unassigned, 7);
  assert.ok(stats.hostMissing.includes("scroller"));
  const byId = (id) =>
    list.items.find((i) => i.id === id);
  assert.equal(byId("itemBg").source, "quality_2");
  assert.equal(byId("itemIcon").source, "12001");
  assert.equal(byId("itemName").label.text, "合成批量丹");
  assert.equal(byId("icon_item").source, "13125");
  assert.equal(byId("labelDisplay").label.text, "购  买");
  assert.equal(byId("bestEquip").visible, false);
  assert.ok(shopBatchBuySkinSignature(d)
    .includes("ShopBatchBuySkin"));
  assert.equal(shopBatchBuySkinSignature(null), "none");
});
