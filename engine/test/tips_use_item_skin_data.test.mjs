// 使用物品提示窗
// TipsUseItemView 1:1
// 数据赋值测试: 合成
// userItem/StdItems 行喂
// 赋值层, 仿真实
// TipsUseItemViewSkin 结构
// 核 apply; 真实资源核对走
// tools/check_skin_view
// tipsuseitem=
// sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  TIPS_USE_ITEM_TYPE,
  TIPS_USE_ITEM_GOODS_COLOR,
  tipsUseItemSkinData,
  tipsUseItemShowPlan,
  tipsUseItemClickIntent,
  tipsUseItemListItemsFor,
  applyTipsUseItemSkinData,
  tipsUseItemSkinSignature,
} from "../src/tips_use_item_skin_data.mjs";

const STD = {
  269: { id: 269, name: "祝福油",
    icon: 13003, showQuality: 0 },
  823: { id: 823, name: "麻痹戒指",
    icon: 13363, showQuality: 5 },
};
const stdItemFor = (id) =>
  STD[id] ?? null;
const item269 = { wItemId: 269,
  series: 1001, btCount: 3,
  bagType: 0, isUserItem: true };
const prevOf = (d) => ({
  labTitle: d.labTitle,
  dressLabel: d.dressLabel,
  iconSource: d.iconSource,
  itemName: d.itemName,
  itemNameColor: d.itemNameColor,
  autoDress: d.autoDress,
  timeNum: d.timeNum,
  itemData: d.itemData,
  curItem: d.curItem,
  right: d.right,
  bottom: d.bottom,
  alpha: d.alpha,
  listenerAdds: d.listenerAdds,
  listenerRemoves: d.listenerRemoves,
  timerRemoves: d.timerRemoves });

test("useItem: 普通类型命中赋值与倒计时立即6", () => {
  const d = tipsUseItemSkinData({
    item: item269, type: 1,
    stdItemFor });
  assert.equal(d.labTitle, "快捷使用");
  assert.equal(d.dressLabel, "使  用");
  assert.equal(d.closeBtnName,
    "closeBtn");
  assert.equal(d.dressBtnName,
    "dressBtn");
  assert.equal(d.iconSource, "13003");
  assert.equal(d.itemName, "祝福油");
  assert.equal(d.itemNameColor,
    TIPS_USE_ITEM_GOODS_COLOR[0]);
  assert.equal(d.iconAssigned, true);
  assert.equal(d.nameAssigned, true);
  assert.equal(d.colorAssigned, true);
  assert.equal(d.itemData, item269);
  assert.equal(d.curItem, item269);
  assert.equal(d.autoDress,
    "6秒后自动关闭");
  assert.equal(d.timeNum, 6);
  assert.equal(d.useNum, 1);
  assert.equal(d.cdTime, 0);
  assert.equal(d.right, 30);
  assert.equal(d.bottom, 0);
  assert.equal(d.alpha, 1);
  assert.equal(d.tweenTotalMs, 7120);
  assert.equal(d.listenerAdds, 1);
  assert.equal(d.timerRemoves, 1);
  assert.equal(d.timerActive, true);
  assert.equal(d.unassigned, 0);
});

test("useItem: ItemOpenUITips分支文案与品质色", () => {
  const item = { wItemId: 823,
    series: 2002, btCount: 1,
    isUserItem: true };
  const d = tipsUseItemSkinData({
    item,
    type: TIPS_USE_ITEM_TYPE
      .ItemOpenUITips,
    stdItemFor });
  assert.equal(d.labTitle, "前往升级");
  assert.equal(d.dressLabel, "升  级");
  assert.equal(d.iconSource, "13363");
  assert.equal(d.itemName, "麻痹戒指");
  assert.equal(d.itemNameColor,
    15007744);
  // UseItemTips3 与 undefined
  // 都走 else 普通分支
  for (const type of [3, undefined]) {
    const d2 = tipsUseItemSkinData({
      item: item269, type,
      stdItemFor });
    assert.equal(d2.labTitle,
      "快捷使用");
    assert.equal(d2.dressLabel,
      "使  用");
  }
});

test("useItem: StdItems缺失残留但itemData已换", () => {
  const prev = tipsUseItemSkinData({
    item: item269, type: 1,
    stdItemFor });
  const missing = { wItemId: 999999,
    series: 3003, btCount: 1,
    isUserItem: true };
  const d = tipsUseItemSkinData({
    item: missing, type: 1,
    stdItemFor, prev: prevOf(prev) });
  assert.equal(d.itemData, missing);
  assert.equal(d.curItem, missing);
  assert.equal(d.stdItem, null);
  assert.equal(d.iconSource, "13003");
  assert.equal(d.itemName, "祝福油");
  assert.equal(d.itemNameColor,
    TIPS_USE_ITEM_GOODS_COLOR[0]);
  assert.equal(d.iconAssigned, false);
  assert.equal(d.unassigned, 2);
  // 首次缺失残留皮肤默认
  const d0 = tipsUseItemSkinData({
    item: missing, type: 1,
    stdItemFor });
  assert.equal(d0.iconSource, "11000");
  assert.equal(d0.itemName, "手戳");
  assert.equal(d0.itemNameColor,
    0xc9a87b);
});

test("useItem: 非userItem全残留含itemData", () => {
  const prev = tipsUseItemSkinData({
    item: item269, type: 1,
    stdItemFor });
  const plain = { wItemId: 823,
    series: 4004, btCount: 1 };
  const d = tipsUseItemSkinData({
    item: plain, type: 4,
    stdItemFor, prev: prevOf(prev) });
  // curItem 上游已换,
  // itemData/图标/名/色残留
  assert.equal(d.curItem, plain);
  assert.equal(d.itemData, item269);
  assert.equal(d.iconSource, "13003");
  assert.equal(d.itemName, "祝福油");
  // updateType 不受影响
  assert.equal(d.labTitle, "前往升级");
  assert.equal(d.dressLabel, "升  级");
  assert.equal(d.unassigned, 2);
});

test("useItem: showQuality越界颜色undefined照录", () => {
  const d = tipsUseItemSkinData({
    item: { wItemId: 1, series: 5,
      btCount: 1, isUserItem: true },
    type: 1,
    stdItemFor: () => ({ id: 1,
      name: "越界物", icon: 10000,
      showQuality: 9 }) });
  assert.equal(d.itemName, "越界物");
  assert.equal(d.itemNameColor,
    undefined);
  assert.equal(d.colorAssigned, true);
  assert.equal(d.unassigned, 0);
});

test("useItem: 倒计时6次tick序列与超限停", () => {
  const seq = [0, 1, 2, 3, 4, 5, 6]
    .map((ticks) =>
      tipsUseItemSkinData({
        item: item269, type: 1,
        stdItemFor, ticks }).autoDress);
  assert.deepEqual(seq, [
    "6秒后自动关闭",
    "5秒后自动关闭",
    "4秒后自动关闭",
    "3秒后自动关闭",
    "2秒后自动关闭",
    "1秒后自动关闭",
    "0秒后自动关闭"]);
  const over = tipsUseItemSkinData({
    item: item269, type: 1,
    stdItemFor, ticks: 99 });
  assert.equal(over.timeNum, 0);
  assert.equal(over.autoDress,
    "0秒后自动关闭");
});

test("useItem: right偏移30与iFbP220", () => {
  assert.equal(tipsUseItemSkinData({
    item: item269, type: 1,
    stdItemFor, posX: 185 }).right,
    215);
  assert.equal(tipsUseItemSkinData({
    item: item269, type: 1,
    stdItemFor, posX: 185,
    iFbP: true }).right, 405);
});

test("useItem: 单例复用重复add与hide摘一次残留", () => {
  const first = tipsUseItemSkinData({
    item: item269, type: 1,
    stdItemFor });
  const second = tipsUseItemSkinData({
    item: { wItemId: 999999,
      series: 3003, btCount: 1,
      isUserItem: true },
    type: 1, stdItemFor,
    prev: prevOf(first) });
  assert.equal(second.listenerAdds, 2);
  assert.equal(second.listenerRemoves,
    0);
  assert.equal(second.timerRemoves, 2);
  assert.equal(second.autoDress,
    "6秒后自动关闭");
  const hidden = tipsUseItemSkinData({
    item: { wItemId: 823,
      series: 4004, btCount: 1 },
    type: 1, stdItemFor,
    prev: { ...prevOf(second),
      bottom: 350, alpha: 0 },
    closed: true });
  assert.equal(hidden.closed, true);
  assert.equal(hidden.pooled, true);
  assert.equal(hidden.curItem, null);
  assert.equal(hidden.removedTipsObj
    .wItemId, 823);
  assert.equal(hidden.listenerAdds, 3);
  assert.equal(hidden.listenerRemoves,
    1);
  assert.equal(hidden.timerRemoves, 4);
  assert.equal(hidden.timerActive,
    false);
  // 本窗字段全残留
  assert.equal(hidden.iconSource,
    "13003");
  assert.equal(hidden.itemName,
    "祝福油");
  assert.equal(hidden.labTitle,
    "快捷使用");
  assert.equal(hidden.autoDress,
    "6秒后自动关闭");
  assert.equal(hidden.bottom, 350);
  assert.equal(hidden.alpha, 0);
  assert.equal(hidden.unassigned, 0);
});

test("useItem: 上游分流计划三窗", () => {
  assert.deepEqual(
    tipsUseItemShowPlan(0), {
      view: "TipsGoodEquipView",
      singleton: "equipTip1",
      hasUpdateType: true,
      showCountDownArgs:
        ["powerOver18", true],
      autoWearOnTweenEnd: true });
  assert.equal(
    tipsUseItemShowPlan(2).view,
    "TipsUseItemView2");
  assert.equal(
    tipsUseItemShowPlan(2)
      .hasUpdateType, false);
  for (const type of [1, 3, 4]) {
    const plan =
      tipsUseItemShowPlan(type);
    assert.equal(plan.view,
      "TipsUseItemView");
    assert.equal(plan.singleton,
      "useItemTip");
    assert.equal(
      plan.autoWearOnTweenEnd, false);
  }
});

test("useItem: itemUseClick意图只透出", () => {
  assert.deepEqual(
    tipsUseItemClickIntent(
      item269, "closeBtn"),
    { kind: "close", onUseItem: null,
      hide: true, showItemTip: true,
      reproduced: false });
  const dress = tipsUseItemClickIntent(
    item269, "dressBtn");
  assert.equal(dress.kind, "dress");
  // 用 btCount 非 useNum
  assert.equal(dress.onUseItem.count,
    3);
  assert.equal(dress.onUseItem.item,
    item269);
  assert.equal(dress.hide, true);
  assert.equal(dress.showItemTip, true);
  // curItem 缺 series 不使用
  // 仍 hide+续显
  const noSeries =
    tipsUseItemClickIntent(
      { wItemId: 269, btCount: 1 },
      "dressBtn");
  assert.equal(noSeries.onUseItem, null);
  assert.equal(noSeries.hide, true);
  assert.equal(
    tipsUseItemClickIntent(
      null, "dressBtn").onUseItem,
    null);
  assert.equal(
    tipsUseItemClickIntent(
      item269, "itemIcon",
      { isButton: false }).kind,
    "none");
  assert.equal(
    tipsUseItemClickIntent(
      item269, "addBtn").kind, "none");
});

test("useItem: 空态皮肤默认文案", () => {
  const d = tipsUseItemSkinData({
    opened: false });
  assert.equal(d.everOpened, false);
  assert.equal(d.labTitle, "更好的装备");
  assert.equal(d.dressLabel, "穿  戴");
  assert.equal(d.iconSource, "11000");
  assert.equal(d.itemName, "手戳");
  assert.equal(d.itemNameColor,
    0xc9a87b);
  assert.equal(d.autoDress, "");
  assert.equal(d.timeNum, 7);
  assert.equal(d.useNum, 1);
  assert.equal(d.tweenTotalMs, 0);
  assert.equal(d.listenerAdds, 0);
  assert.equal(d.unassigned, 2);
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="TipsUseItemViewSkin" xmlns:e="http://ns.egret.com/eui" xmlns:w="http://ns.egret.com/wing" width="155" height="223">
    <e:Image source="bg_zbgh" />
    <e:Button id="btn_close" label="" width="60" height="60" y="-9" x="139">
        <e:skinName>
            <e:Skin states="up,down,disabled">
                <e:Image width="100%" height="100%" source="btn_guanbi3" source.down="btn_guanbi4" source.disabled="btn_guanbi4" />
                <e:Label id="labelDisplay" horizontalCenter="0" verticalCenter="0" />
            </e:Skin>
        </e:skinName>
    </e:Button>
    <e:Label id="labTitle" text="更好的装备" size="20" textColor="0xeee104" y="18" stroke="2" horizontalCenter="0" />
    <e:Image id="itemIcon" source="11000" verticalCenter="-28.5" horizontalCenter="-0.5" />
    <e:Label id="itemName" text="手戳" size="18" textColor="0xc9a87b" bold="true" touchEnabled="false" horizontalCenter="1" verticalCenter="19" stroke="2" />
    <e:Button id="dressEquip" label="穿  戴" scaleX="1" scaleY="1" width="113" height="44" horizontalCenter="1" verticalCenter="53">
        <e:skinName>
            <e:Skin states="up,down,disabled" xmlns:app="app.*">
                <e:Image source="tips_btn" source.down="tips_btn" horizontalCenter="0" verticalCenter="0" scaleX.down="0.95" scaleY.down="0.95" />
                <e:Label id="labelDisplay" horizontalCenter="0" verticalCenter="0" size="18" textColor="0xf0c896" stroke="2" />
            </e:Skin>
        </e:skinName>
    </e:Button>
    <e:Label id="autoDress" text="" size="18" textColor="0x28ee01" touchEnabled="false" horizontalCenter="1" bottom="12" stroke="2" />
</e:Skin>`;

test("useItem: apply仿真实皮肤", () => {
  const skin = parseExmlSkin(SKIN);
  const list = buildDrawList(skin, {});
  const d = tipsUseItemSkinData({
    item: item269, type: 1,
    stdItemFor });
  const stats = applyTipsUseItemSkinData(
    list, d, {});
  assert.equal(stats.iconSource, "13003");
  assert.equal(stats.itemName, "祝福油");
  assert.equal(stats.labTitle,
    "快捷使用");
  assert.equal(stats.dressLabel,
    "使  用");
  assert.equal(stats.autoDress,
    "6秒后自动关闭");
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const title = list.items
    .find((i) => i.id === "labTitle");
  assert.equal(title.runtimeData.text,
    "快捷使用");
  const icon = list.items
    .find((i) => i.id === "itemIcon");
  assert.equal(icon.runtimeData.source,
    "13003");
  const dress = list.items
    .find((i) => i.id === "dressEquip");
  assert.equal(dress.runtimeData.name,
    "dressBtn");
  assert.equal(dress.runtimeData.label,
    "使  用");
  assert.equal(
    tipsUseItemListItemsFor(d)(), null);
  assert.match(
    tipsUseItemSkinSignature(d),
    /13003/);
  assert.equal(
    tipsUseItemSkinSignature(null),
    "none");
});
