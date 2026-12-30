// 礼包展示窗 ShowGiftView
// 1:1 数据赋值测试: 合成
// rewards/注入表喂赋值层,
// 仿真实皮肤结构核 apply;
// 真实资源核对走
// tools/check_skin_view
// giftshow=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  giftShowSkinData,
  giftShowItemData,
  giftShowClickIntent,
  giftShowListItemsFor,
  applyGiftShowSkinData,
  giftShowSkinSignature,
} from "../src/common_gift_show_skin_data.mjs";

const rows = {
  1001: { showQuality: 3, icon: 11001 },
  1002: { showQuality: 4, icon: 11002,
    iseffect: 2 },
  1003: { showQuality: 5, icon: 11003,
    itemEff: 7 },
};
const stdItemFor = (id) =>
  rows[id] ?? null;
const itemInfoFor = (type) =>
  type === 1 ? ["元宝", "money_icon"]
    : null;
const rewards = [
  { type: 0, id: 1001, count: 1 },
  { type: 0, id: 1002, count: 5 },
  { type: 1, id: 5, count: 100 },
  { type: "0", id: 1001, count: 2 },
];
const sample0 = () => giftShowSkinData({
  openArgs: [rewards],
  stdItemFor, itemInfoFor });

test("空态未赋值: 列表+标题两项, 无滚动条隐藏", () => {
  const d = giftShowSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.listAssigned, false);
  assert.equal(d.titleAssigned, false);
  assert.equal(d.scrollBarHidden, false);
  assert.equal(d.btnBound, false);
  assert.equal(d.unassigned, 2);
  assert.equal(d.title, "奖励预览");
  assert.equal(d.confirmLabel, "确 定");
});

test("open rewards 赋列表+隐滚动条+标题+绑确定", () => {
  const d = sample0();
  assert.equal(d.branch, "open");
  assert.equal(d.entries.length, 4);
  assert.equal(d.listAssigned, true);
  assert.equal(d.scrollBarHidden, true);
  assert.equal(d.titleAssigned, true);
  assert.equal(d.btnBound, true);
  assert.equal(d.unassigned, 0);
});

test("ItemBase 分支: type0 查表/宽松\"0\"/type1 sztgR/count>1 才显数", () => {
  const d = sample0();
  assert.equal(d.items[0].itemBgSource,
    "quality_3");
  assert.equal(d.items[0].itemCountText,
    "");
  assert.equal(d.items[1].itemIconSource,
    "11002");
  assert.equal(d.items[1].itemCountText,
    "5");
  assert.equal(d.items[1].imgNuBgSource,
    "yan_2");
  assert.equal(d.items[1].imgNuBgVisible,
    true);
  assert.equal(d.items[2].itemBgSource,
    "quality_0");
  assert.equal(d.items[2].itemIconSource,
    "money_icon");
  assert.equal(d.items[3].itemBgSource,
    "quality_3");
  assert.equal(d.items[3].itemCountText,
    "2");
});

test("open 假值残留不清, 空数组真值赋空列表", () => {
  const prev = sample0();
  const d = giftShowSkinData({
    openArgs: [0], stdItemFor,
    itemInfoFor, prev });
  assert.equal(d.branch,
    "openFalsyResidual");
  assert.equal(d.entries.length, 4);
  assert.equal(d.titleAssigned, true);
  const d2 = giftShowSkinData({
    openArgs: [[]], stdItemFor,
    itemInfoFor, prev });
  assert.equal(d2.branch, "open");
  assert.equal(d2.entries.length, 0);
  assert.equal(d2.listAssigned, true);
  assert.equal(d2.unassigned, 0);
});

test("open 非数组真值: ArrayCollection 源非数组 pending", () => {
  const d = giftShowSkinData({
    openArgs: [{ type: 0, id: 1001 }],
    stdItemFor, itemInfoFor });
  assert.equal(d.branch, "openNonArray");
  assert.equal(d.listAssigned, true);
  assert.equal(d.entries.length, 0);
  assert.deepEqual(d.pendingSegments,
    ["nonArraySource"]);
  assert.equal(d.titleAssigned, true);
});

test("无注入表 pending 显形不编造, 行缺残留", () => {
  const d = giftShowSkinData({
    openArgs: [rewards] });
  assert.ok(d.pendingSegments
    .includes("stdItems"));
  assert.ok(d.pendingSegments
    .includes("itemInfo"));
  const item = giftShowItemData(
    { type: 0, id: 9999, count: 3 },
    0, stdItemFor, itemInfoFor);
  assert.equal(item.itemBgSource,
    "quality_1");
  assert.equal(item.itemIconSource,
    "11000");
  assert.equal(item.pending, false);
});

test("data 假清三项 imgNuBg 源残留; userItem 分支 pending", () => {
  const prev = giftShowItemData(
    rewards[1], 0, stdItemFor,
    itemInfoFor);
  const item = giftShowItemData(
    null, 0, stdItemFor, itemInfoFor,
    prev);
  assert.equal(item.itemBgSource,
    "quality_0");
  assert.equal(item.itemIconSource, "");
  assert.equal(item.imgNuBgSource,
    "yan_2");
  assert.equal(item.imgNuBgVisible,
    false);
  const ui = giftShowItemData(
    { wItemId: 1001, btCount: 2 },
    0, stdItemFor, itemInfoFor);
  assert.equal(ui.pending, true);
  assert.equal(ui.pendingReason,
    "userItem");
});

test("itemEff 真 pending 显形, 赋值仍走", () => {
  const d = giftShowSkinData({
    openArgs: [[
      { type: 0, id: 1003, count: 1 }]],
    stdItemFor, itemInfoFor });
  assert.equal(d.items[0].itemBgSource,
    "quality_5");
  assert.deepEqual(d.pendingSegments,
    ["itemEff"]);
});

test("btnConfim 点击只关窗, rect 无绑定", () => {
  assert.equal(giftShowClickIntent(
    "btnConfim").kind, "close");
  assert.equal(giftShowClickIntent(
    "rect").kind, "none");
  assert.equal(giftShowClickIntent(
    "itemList").kind, "none");
});

test("close 后 dragDropUI 置 null 列表标题残留, 二次 close 抛错", () => {
  const d = giftShowSkinData({
    closed: true, prev: sample0(),
    stdItemFor, itemInfoFor });
  assert.equal(d.branch, "closed");
  assert.equal(d.dragDropUINull, true);
  assert.equal(d.btnBound, false);
  assert.equal(d.entries.length, 4);
  assert.equal(d.titleAssigned, true);
  const d2 = giftShowSkinData({
    closed: true, prev: d,
    stdItemFor, itemInfoFor });
  assert.equal(d2.threw, true);
  assert.equal(d2.throwStage,
    "closeDragDropUI");
});

test("close 后再 open: 列表已赋后 dragDropUI 抛错停标题绑定前", () => {
  const closed = giftShowSkinData({
    closed: true, prev: sample0(),
    stdItemFor, itemInfoFor });
  const d = giftShowSkinData({
    openArgs: [[rewards[0]]],
    stdItemFor, itemInfoFor,
    prev: closed });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "openDragDropUI");
  assert.equal(d.entries.length, 1);
  assert.equal(d.scrollBarHidden, true);
  assert.equal(d.btnBound, false);
});

test("listItemsFor 用 ItemBaseSkin 覆盖皮肤 ItemSelectBaseSkin", () => {
  const d = sample0();
  const fn = giftShowListItemsFor(d);
  const items = fn({ id: "itemList" });
  assert.equal(items.length, 4);
  assert.ok(items.every(
    (i) => i.skinName
      === "ItemBaseSkin"));
  assert.equal(fn({ id: "other" }), null);
  assert.equal(giftShowListItemsFor(
    giftShowSkinData({}))(
      { id: "itemList" }), null);
});

test("apply 仿皮肤: 列表项 ItemBase 赋值与宿主", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="CommonGiftShowSKin"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <e:Rect id="rect" left="0" right="0"
    top="0" bottom="0"/>
  <e:Group>
    <app:UIViewFrame id="dragDropUI"
      skinName="ViewBgWin5Skin"/>
    <e:Scroller id="itemScroller">
      <e:List id="itemList"
        itemRendererSkinName="ItemSelectBaseSkin"/>
    </e:Scroller>
    <e:Button id="btnConfim"
      label="确 定"/>
  </e:Group>
</e:Skin>`, "CommonGiftShowSKin");
  const baseSkin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="ItemBaseSkin"
  xmlns:e="http://ns.egret.com/eui"
  width="60" height="60">
  <e:Image id="itemBg" source="quality_1"/>
  <e:Image id="itemIcon" source="11000"/>
  <e:Label id="itemCount" text="30"/>
  <e:Image id="imgNuBg" source="yan_1"
    visible="false"/>
  <e:Image id="bestEquip"
    source="quality_jipin"
    visible="false"/>
  <e:BitmapLabel id="starLabel"
    text="" visible="false"/>
</e:Skin>`, "ItemBaseSkin");
  const d = sample0();
  const list = buildDrawList(skin, {
    skinFor: (n) => ({
      ItemBaseSkin: baseSkin })[n]
      ?? null,
    listItemsFor: giftShowListItemsFor(d),
  });
  const stats = applyGiftShowSkinData(
    list, d);
  assert.equal(stats.listItems, 4);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const icons = list.items.filter(
    (i) => i.id === "itemIcon");
  assert.deepEqual(
    icons.map((i) => i.image?.source
      ?? i.runtimeData?.source),
    ["11001", "11002",
     "money_icon", "11001"]);
  assert.ok(giftShowSkinSignature(d)
    .includes("CommonGiftShowSKin"));
});
