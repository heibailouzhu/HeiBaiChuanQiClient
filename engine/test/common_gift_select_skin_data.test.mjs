// 礼包选择窗 CommonGiftSelectWin
// 1:1 数据赋值测试: 合成
// open 参数/注入表喂赋值层,
// 仿真实皮肤结构核 apply;
// 真实资源核对走
// tools/check_skin_view
// giftselect=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  giftSelectSkinData,
  giftSelectItemData,
  giftSelectListClick,
  giftSelectClickIntent,
  giftSelectCloseViewIntent,
  giftSelectListItemsFor,
  applyGiftSelectSkinData,
  giftSelectSkinSignature,
  GIFT_SELECT_TOAST_NO_PICK,
  GIFT_SELECT_TOAST_OK,
} from "../src/common_gift_select_skin_data.mjs";

const rows = {
  2001: { select: [
    { index: 0, item:
      { type: 0, id: 1001, count: 1 } },
    { index: 1, item:
      { type: 0, id: 1002, count: 5 } },
    { index: 2, item:
      { type: 1, id: 5, count: 100 } },
  ] },
  1001: { showQuality: 3, icon: 11001 },
  1002: { showQuality: 4, icon: 11002,
    iseffect: 2 },
  2002: { name: "无选择礼包" },
};
const stdItemFor = (id) =>
  rows[id] ?? null;
const itemInfoFor = (type) =>
  type === 1 ? ["元宝", "money_icon"]
    : null;
const sample0 = () => giftSelectSkinData({
  openArgs: [2001,
    { series: { hi: 1, lo: 2 } }],
  stdItemFor, itemInfoFor,
  clicks: [{ selectedIndex: 1 }] });

test("空态未赋值: 列表未赋一项, 构造残留值", () => {
  const d = giftSelectSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.itemID, 0);
  assert.equal(d.lastSelected, -1);
  assert.equal(d.curItemData, null);
  assert.equal(d.listAssigned, false);
  assert.equal(d.unassigned, 1);
  assert.equal(d.title, "礼包选择");
});

test("open select 逐 for-in 赋列表, 点选第二项显勾", () => {
  const d = sample0();
  assert.equal(d.branch, "open");
  assert.equal(d.entries.length, 3);
  assert.equal(d.listAssigned, true);
  assert.equal(d.lastSelected, 1);
  assert.equal(d.curItemData.index, 1);
  assert.deepEqual(
    d.items.map((i) => i.isSelectVisible),
    [false, true, false]);
  assert.equal(d.unassigned, 0);
});

test("ItemBase 分支: type0 查表/type1 sztgR/count>1 才显数", () => {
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
  assert.equal(d.items[2].itemCountText,
    "100");
});

test("行缺/select 缺列表残留, open 假值残留不清", () => {
  const prev = sample0();
  const d = giftSelectSkinData({
    openArgs: [2002], stdItemFor,
    itemInfoFor, prev });
  assert.equal(d.branch, "openNoSelect");
  assert.equal(d.entries.length, 3);
  assert.equal(d.curItemData.index, 1);
  const d2 = giftSelectSkinData({
    openArgs: [0, null], stdItemFor,
    itemInfoFor, prev });
  // _itemID 残留 2001 重跑 select,
  // 勾全清但 curItemData 残留
  assert.equal(d2.itemID, 2001);
  assert.equal(d2.curItemData.index, 1);
  assert.deepEqual(
    d2.items.map((i) => i.isSelectVisible),
    [false, false, false]);
  assert.equal(d2.userItemInfo.series.hi, 1);
});

test("0!=_itemID 宽松: \"0\" 跳过整段", () => {
  const d = giftSelectSkinData({
    openArgs: ["0"], stdItemFor });
  assert.equal(d.branch, "openZeroItem");
  assert.equal(d.listAssigned, false);
});

test("无注入表 pending 显形不编造", () => {
  const d = giftSelectSkinData({
    openArgs: [2001] });
  assert.equal(d.branch, "openPending");
  assert.deepEqual(d.pendingSegments,
    ["stdItems"]);
  const item = giftSelectItemData(
    { index: 0, item:
      { type: 0, id: 1001, count: 1 } });
  assert.equal(item.pending, true);
  assert.equal(item.isSelectVisible,
    false);
});

test("listClick 旧项传新下标隐勾, 越界抛错停段", () => {
  const state = { lastSelected: 0,
    curItemData: { index: 0 },
    entries: [1, 2, 3],
    listAssigned: true };
  const r = giftSelectListClick(
    state, 2, { index: 2 });
  assert.deepEqual(r.calls, [
    { child: 0, arg: 2 },
    { child: 2, arg: 2 } ]);
  const bad = giftSelectListClick(
    { ...state, lastSelected: 9 },
    1, { index: 1 });
  assert.equal(bad.threw, true);
  assert.equal(bad.stage,
    "listClickPrev");
  assert.equal(bad.lastSelected, 9);
  const noKid = giftSelectListClick(
    state, 2, { index: 2 }, 2);
  assert.equal(noKid.threw, true);
  assert.equal(noKid.stage,
    "listClickNew");
  assert.equal(noKid.lastSelected, 2);
});

test("receiveBtn: 未选弹请先选择奖励", () => {
  const r = giftSelectClickIntent(
    { curItemData: null },
    "receiveBtn", {});
  assert.equal(r.kind, "toast");
  assert.equal(r.text,
    GIFT_SELECT_TOAST_NO_PICK);
});

test("receiveBtn: BagRemain 行缺/series 假静默, 容量假弹 bagtips", () => {
  const state = {
    curItemData: { index: 1 },
    userItemInfo: { series: null } };
  assert.equal(giftSelectClickIntent(
    state, "receiveBtn", {}).kind,
    "none");
  const cfg = { bagremain: [1, 0, 0],
    bagtips: "背包不足" };
  assert.equal(giftSelectClickIntent(
    state, "receiveBtn",
    { bagCfg: cfg,
      bagCapacity: false }).text,
    "背包不足");
  assert.equal(giftSelectClickIntent(
    state, "receiveBtn",
    { bagCfg: cfg,
      bagCapacity: true }).reason,
    "seriesMissing");
});

test("receiveBtn: 容量真发 send_8_8(series,true,index)", () => {
  const d = sample0();
  const r = giftSelectClickIntent(d,
    "receiveBtn",
    { bagCfg: { bagremain: [1],
        bagtips: "x" },
      bagCapacity: true });
  assert.equal(r.kind, "send_8_8");
  assert.deepEqual(r.series,
    { hi: 1, lo: 2 });
  assert.equal(r.use, true);
  assert.equal(r.index, 1);
  assert.equal(giftSelectClickIntent(
    d, "rect").kind, "close");
});

test("closeView 1==isSuccess 宽松弹领取成功关窗, 不核 itemID", () => {
  assert.equal(giftSelectCloseViewIntent(
    { itemID: 999, isSuccess: "1" }).kind,
    "toastClose");
  assert.equal(giftSelectCloseViewIntent(
    { isSuccess: 1 }).text,
    GIFT_SELECT_TOAST_OK);
  assert.equal(giftSelectCloseViewIntent(
    { isSuccess: 0 }).kind, "none");
  assert.equal(giftSelectCloseViewIntent(
    null).kind, "none");
});

test("close 后 dragDropUI 置 null 其余残留", () => {
  const d = giftSelectSkinData({
    closed: true, prev: sample0(),
    stdItemFor, itemInfoFor });
  assert.equal(d.branch, "closed");
  assert.equal(d.dragDropUINull, true);
  assert.equal(d.entries.length, 3);
  assert.equal(d.curItemData.index, 1);
});

test("apply 仿皮肤: 列表项勾选与 ItemBase 赋值", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="CommonGiftSelectWinSKin"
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
    <e:Button id="receiveBtn"
      label="领取奖励"/>
  </e:Group>
</e:Skin>`, "CommonGiftSelectWinSKin");
  const itemSkin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="ItemSelectBaseSkin"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*" width="71" height="71">
  <app:ItemBase id="itemData"
    skinName="ItemBaseSkin"/>
  <e:Image id="isSelect"
    source="apay_gou"/>
</e:Skin>`, "ItemSelectBaseSkin");
  const baseSkin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="ItemBaseSkin"
  xmlns:e="http://ns.egret.com/eui"
  width="60" height="60">
  <e:Image id="itemBg" source="quality_1"/>
  <e:Image id="itemIcon" source="11000"/>
  <e:Label id="itemCount" text="30"/>
  <e:Image id="imgNuBg" source="yan_1"
    visible="false"/>
</e:Skin>`, "ItemBaseSkin");
  const d = sample0();
  const list = buildDrawList(skin, {
    skinFor: (n) => ({
      ItemSelectBaseSkin: itemSkin,
      ItemBaseSkin: baseSkin })[n]
      ?? null,
    listItemsFor: giftSelectListItemsFor(d),
  });
  const stats = applyGiftSelectSkinData(
    list, d);
  assert.equal(stats.listItems, 3);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const checks = list.items.filter(
    (i) => i.id === "isSelect");
  assert.deepEqual(
    checks.map((i) => i.visible),
    [false, true, false]);
  assert.ok(giftSelectSkinSignature(d)
    .includes("CommonGiftSelectWinSKin"));
});
