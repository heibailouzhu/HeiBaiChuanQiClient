// 更好装备提示窗
// TipsGoodEquipView 1:1
// 数据赋值测试: 合成
// userItem/StdItems 行喂
// 赋值层, 仿真实
// TipsGoodEquipSkin
// 结构核 apply; 真实资源
// 核对走 tools/check_skin
// _view tipsgoodequip=
// sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  TIPS_GOOD_EQUIP_GOODS_COLOR,
  tipsGoodEquipSkinData,
  tipsGoodEquipCountDownArgs,
  tipsGoodEquipClickIntent,
  tipsGoodEquipListItemsFor,
  applyTipsGoodEquipSkinData,
  tipsGoodEquipSkinSignature,
} from "../src/tips_good_equip_skin_data.mjs";

const STD = {
  46: { id: 46, name: "黄金屠龙",
    icon: 10045, showQuality: 5 },
  401: { id: 401, name: "冰雪屠龙",
    icon: 10021, showQuality: 5 },
};
const stdItemFor = (id) =>
  STD[id] ?? null;
const item46 = { wItemId: 46,
  series: 1001, btCount: 1,
  bagType: 1, isUserItem: true };
const prevOf = (d) => ({
  itemName: d.itemName,
  itemNameColor: d.itemNameColor,
  dressLabel: d.dressLabel,
  iconSource: d.iconSource,
  autoDress: d.autoDress,
  timeNum: d.timeNum,
  isDress: d.isDress,
  cdTime: d.cdTime,
  itemData: d.itemData,
  curItem: d.curItem,
  right: d.right,
  bottom: d.bottom,
  alpha: d.alpha,
  listenerAdds: d.listenerAdds,
  listenerRemoves: d.listenerRemoves,
  timerRemoves: d.timerRemoves });

test("goodEquip: 命中倒计时自动穿戴", () => {
  const d = tipsGoodEquipSkinData({
    item: item46, stdItemFor,
    circle: 5 });
  assert.equal(d.skinName,
    "TipsGoodEquipSkin");
  assert.equal(d.type, 0);
  assert.equal(d.titleText,
    "更好的装备");
  assert.equal(d.itemName, "黄金屠龙");
  assert.equal(d.itemNameColor,
    TIPS_GOOD_EQUIP_GOODS_COLOR[5]);
  // 按钮文案永不赋
  assert.equal(d.dressLabel, "穿  戴");
  assert.equal(d.dressAssigned, false);
  assert.equal(d.closeBtnName,
    "closeBtn");
  assert.equal(d.dressBtnName,
    "dressBtn");
  assert.equal(d.iconSource, "10045");
  assert.equal(d.iconAssigned, true);
  assert.equal(d.nameAssigned, true);
  assert.equal(d.itemData, item46);
  assert.equal(d.curItem, item46);
  assert.equal(d.highPower, false);
  assert.equal(d.isDress, false);
  assert.equal(d.isUsing, false);
  assert.equal(d.cdTime, 0);
  assert.equal(d.autoDress,
    "6秒后自动穿戴");
  assert.equal(d.timeNum, 6);
  assert.deepEqual(d.autoWear,
    { sendWearEquip: 1001 });
  assert.equal(d.right, 30);
  assert.equal(d.bottom, 0);
  assert.equal(d.alpha, 1);
  assert.equal(d.tweenTotalMs, 7120);
  assert.equal(d.listenerAdds, 1);
  assert.equal(d.timerRemoves, 1);
  assert.equal(d.timerActive, true);
  assert.equal(d.unassigned, 0);
});

test("goodEquip: 转生>18高战力不自动穿", () => {
  const d = tipsGoodEquipSkinData({
    item: item46, stdItemFor,
    circle: 19, ticks: 3 });
  assert.equal(d.highPower, true);
  assert.equal(d.isDress, true);
  assert.equal(d.autoDress, "高战力");
  // 无 timer, ticks 不生效
  assert.equal(d.timeNum, 7);
  assert.equal(d.timerActive, false);
  assert.equal(d.timerRemoves, 1);
  assert.equal(d.autoWear, null);
  assert.equal(d.unassigned, 0);
  // 边界 18 不算高战力
  const edge = tipsGoodEquipSkinData({
    item: item46, stdItemFor,
    circle: 18 });
  assert.equal(edge.highPower, false);
  assert.equal(edge.autoDress,
    "6秒后自动穿戴");
});

test("goodEquip: 玩家缺失circle空走倒计时", () => {
  const d = tipsGoodEquipSkinData({
    item: item46, stdItemFor });
  assert.equal(d.circle, null);
  assert.equal(d.highPower, false);
  assert.equal(d.autoDress,
    "6秒后自动穿戴");
  assert.deepEqual(d.autoWear,
    { sendWearEquip: 1001 });
  assert.deepEqual(
    tipsGoodEquipCountDownArgs(null),
    { isDress: false, isEquip: true });
  assert.deepEqual(
    tipsGoodEquipCountDownArgs(18),
    { isDress: false, isEquip: true });
  assert.deepEqual(
    tipsGoodEquipCountDownArgs(19),
    { isDress: true, isEquip: true });
});

test("goodEquip: e真isEquip假文案残留", () => {
  const prev = tipsGoodEquipSkinData({
    item: item46, stdItemFor,
    circle: 5 });
  const d = tipsGoodEquipSkinData({
    item: { wItemId: 401,
      series: 2002, btCount: 1,
      bagType: 1, isUserItem: true },
    stdItemFor, circle: 19,
    isEquip: false,
    prev: prevOf(prev) });
  assert.equal(d.itemName, "冰雪屠龙");
  assert.equal(d.isDress, true);
  // 两分支皆不进, 残留上次倒计时
  assert.equal(d.autoDress,
    "6秒后自动穿戴");
  assert.equal(d.timeNum, 7);
  assert.equal(d.timerActive, false);
  assert.equal(d.autoWear, null);
});

test("goodEquip: StdItems缺失全残留", () => {
  const prev = tipsGoodEquipSkinData({
    item: item46, stdItemFor,
    circle: 19 });
  const missing = { wItemId: 999999,
    series: 3003, btCount: 1,
    bagType: 1, isUserItem: true };
  const d = tipsGoodEquipSkinData({
    item: missing, stdItemFor,
    circle: 5, prev: prevOf(prev) });
  assert.equal(d.itemData, missing);
  assert.equal(d.curItem, missing);
  assert.equal(d.stdItem, null);
  assert.equal(d.iconSource, "10045");
  assert.equal(d.itemName, "黄金屠龙");
  assert.equal(d.iconAssigned, false);
  assert.equal(d.nameAssigned, false);
  assert.equal(d.unassigned, 2);
  // 倒计时照常重走
  assert.equal(d.autoDress,
    "6秒后自动穿戴");
  assert.equal(d.dressLabel, "穿  戴");
  // 首次缺失残留皮肤默认
  const d0 = tipsGoodEquipSkinData({
    item: missing, stdItemFor });
  assert.equal(d0.iconSource, "11000");
  assert.equal(d0.itemName, "手戳");
  assert.equal(d0.itemNameColor,
    0xc9a87b);
});

test("goodEquip: 非userItem全残留含itemData", () => {
  const prev = tipsGoodEquipSkinData({
    item: item46, stdItemFor,
    circle: 5 });
  const plain = { wItemId: 401,
    series: 4004, btCount: 1,
    bagType: 1 };
  const d = tipsGoodEquipSkinData({
    item: plain, stdItemFor,
    circle: 5, prev: prevOf(prev) });
  assert.equal(d.curItem, plain);
  assert.equal(d.itemData, item46);
  assert.equal(d.iconSource, "10045");
  assert.equal(d.itemName, "黄金屠龙");
  assert.equal(d.unassigned, 2);
  // 自动穿戴看 curItem.series
  assert.deepEqual(d.autoWear,
    { sendWearEquip: 4004 });
});

test("goodEquip: showQuality越界颜色undefined", () => {
  const d = tipsGoodEquipSkinData({
    item: { wItemId: 1, series: 5,
      btCount: 1, isUserItem: true },
    stdItemFor: () => ({ id: 1,
      name: "越界装", icon: 10000,
      showQuality: 9 }) });
  assert.equal(d.itemName, "越界装");
  assert.equal(d.itemNameColor,
    undefined);
  assert.equal(d.colorAssigned, true);
  assert.equal(d.unassigned, 0);
});

test("goodEquip: 倒计时6次tick序列与超限停", () => {
  const seq = [0, 1, 2, 3, 4, 5, 6]
    .map((ticks) =>
      tipsGoodEquipSkinData({
        item: item46, stdItemFor,
        circle: 0, ticks }).autoDress);
  assert.deepEqual(seq, [
    "6秒后自动穿戴",
    "5秒后自动穿戴",
    "4秒后自动穿戴",
    "3秒后自动穿戴",
    "2秒后自动穿戴",
    "1秒后自动穿戴",
    "0秒后自动穿戴"]);
  const over = tipsGoodEquipSkinData({
    item: item46, stdItemFor,
    ticks: 99 });
  assert.equal(over.timeNum, 0);
  assert.equal(over.autoDress,
    "0秒后自动穿戴");
  // right 偏移
  assert.equal(tipsGoodEquipSkinData({
    item: item46, stdItemFor,
    posX: 185 }).right, 215);
  assert.equal(tipsGoodEquipSkinData({
    item: item46, stdItemFor,
    posX: 185, iFbP: true }).right,
    405);
  // series 缺失不自动穿戴
  assert.equal(tipsGoodEquipSkinData({
    item: { wItemId: 46, btCount: 1,
      isUserItem: true },
    stdItemFor }).autoWear, null);
});

test("goodEquip: 单例复用重复add与hide残留", () => {
  const first = tipsGoodEquipSkinData({
    item: item46, stdItemFor,
    circle: 19 });
  const second = tipsGoodEquipSkinData({
    item: { wItemId: 999999,
      series: 3003, btCount: 1,
      bagType: 1, isUserItem: true },
    stdItemFor, circle: 5,
    prev: prevOf(first) });
  assert.equal(second.listenerAdds, 2);
  assert.equal(second.listenerRemoves,
    0);
  assert.equal(second.timerRemoves, 2);
  assert.equal(second.isDress, false);
  const hidden = tipsGoodEquipSkinData({
    item: { wItemId: 401,
      series: 4004, btCount: 1,
      bagType: 1 },
    stdItemFor, circle: 5,
    prev: { ...prevOf(second),
      bottom: 350, alpha: 0 },
    closed: true });
  assert.equal(hidden.closed, true);
  assert.equal(hidden.pooled, true);
  assert.equal(hidden.curItem, null);
  assert.equal(hidden.removedTipsObj
    .wItemId, 401);
  assert.equal(hidden.listenerAdds, 3);
  assert.equal(hidden.listenerRemoves,
    1);
  assert.equal(hidden.timerRemoves, 4);
  assert.equal(hidden.timerActive,
    false);
  // 本窗字段全残留
  assert.equal(hidden.iconSource,
    "10045");
  assert.equal(hidden.itemName,
    "黄金屠龙");
  assert.equal(hidden.dressLabel,
    "穿  戴");
  assert.equal(hidden.autoDress,
    "6秒后自动穿戴");
  assert.equal(hidden.bottom, 350);
  assert.equal(hidden.alpha, 0);
  assert.equal(hidden.unassigned, 0);
});

test("goodEquip: itemUseClick意图只透出", () => {
  assert.deepEqual(
    tipsGoodEquipClickIntent(
      item46, "closeBtn"),
    { kind: "close", onUseItem: null,
      hide: true, showItemTip: true,
      reproduced: false });
  // 手动 dress 走 onUseItem
  // 非 sendWearEquip
  const dress = tipsGoodEquipClickIntent(
    item46, "dressBtn");
  assert.equal(dress.kind, "dress");
  assert.equal(dress.onUseItem.count,
    1);
  assert.equal(dress.sendWearEquip,
    null);
  assert.equal(dress.hide, true);
  assert.equal(dress.showItemTip, true);
  const noSeries =
    tipsGoodEquipClickIntent(
      { wItemId: 46, btCount: 1 },
      "dressBtn");
  assert.equal(noSeries.onUseItem, null);
  assert.equal(noSeries.hide, true);
  // add/sub 无方法不可达
  assert.equal(
    tipsGoodEquipClickIntent(
      item46, "addBtn").wouldThrow,
    true);
  assert.equal(
    tipsGoodEquipClickIntent(
      item46, "subBtn").kind,
    "subNum");
  assert.equal(
    tipsGoodEquipClickIntent(
      item46, "itemIcon",
      { isButton: false }).kind,
    "none");
  assert.equal(
    tipsGoodEquipClickIntent(
      item46, "unknownBtn").kind,
    "none");
});

test("goodEquip: 空态皮肤默认文案", () => {
  const d = tipsGoodEquipSkinData({
    opened: false });
  assert.equal(d.everOpened, false);
  assert.equal(d.titleText,
    "更好的装备");
  assert.equal(d.itemName, "手戳");
  assert.equal(d.itemNameColor,
    0xc9a87b);
  assert.equal(d.dressLabel, "穿  戴");
  assert.equal(d.dressAssigned, false);
  assert.equal(d.iconSource, "11000");
  assert.equal(d.autoDress, "");
  assert.equal(d.timeNum, 7);
  assert.equal(d.isDress, false);
  assert.equal(d.autoWear, null);
  assert.equal(d.tweenTotalMs, 0);
  assert.equal(d.listenerAdds, 0);
  assert.equal(d.unassigned, 2);
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="TipsGoodEquipSkin" xmlns:e="http://ns.egret.com/eui" xmlns:w="http://ns.egret.com/wing" width="155" height="223">
    <e:Image source="bg_zbgh"/>
    <e:Image source="bag_equipbg" scale9Grid="16,17,5,4" width="153" height="213" visible="false"/>
    <e:Button id="btn_close" label="" width="60" height="60" y="-9" x="139">
        <e:skinName>
            <e:Skin states="up,down,disabled">
                <e:Image width="100%" height="100%" source="btn_guanbi3" source.down="btn_guanbi4" source.disabled="btn_guanbi4"/>
                <e:Label id="labelDisplay" horizontalCenter="0" verticalCenter="0"/>
            </e:Skin>
        </e:skinName>
    </e:Button>
    <e:Label text="更好的装备" x="30" size="20" textColor="0xeee104" y="18" stroke="2"/>
    <e:Image source="bag_equipk" horizontalCenter="-1" verticalCenter="-16.5" visible="false"/>
    <e:Image id="itemIcon" source="11000" verticalCenter="-28.5" horizontalCenter="-0.5"/>
    <e:Label id="itemName" text="手戳" size="18" textColor="0xc9a87b" bold="true" touchEnabled="false" horizontalCenter="1" verticalCenter="19" stroke="2"/>
    <e:Button id="dressEquip" label="穿  戴" scaleX="1" scaleY="1" width="113" height="44" horizontalCenter="1" verticalCenter="53">
        <e:skinName>
            <e:Skin states="up,down,disabled" xmlns:app="app.*">
                <e:Image source="tips_btn" source.down="tips_btn" horizontalCenter="0" verticalCenter="0" scaleX.down="0.95" scaleY.down="0.95"/>
                <e:Label id="labelDisplay" horizontalCenter="0" verticalCenter="0" size="18" textColor="0xf0c896" stroke="2"/>
            </e:Skin>
        </e:skinName>
    </e:Button>
    <e:Button label="穿 戴" skinName="Btn9Skin" bottom="33" horizontalCenter="-1" visible="false"/>
    <e:Label id="autoDress" text="" size="18" textColor="0x28ee01" touchEnabled="false" horizontalCenter="1" bottom="12" stroke="2"/>
</e:Skin>`;

test("goodEquip: apply仿真实皮肤", () => {
  const skin = parseExmlSkin(SKIN);
  const list = buildDrawList(skin, {});
  const d = tipsGoodEquipSkinData({
    item: item46, stdItemFor,
    circle: 5 });
  const stats = applyTipsGoodEquipSkinData(
    list, d, {});
  assert.equal(stats.iconSource, "10045");
  assert.equal(stats.itemName,
    "黄金屠龙");
  assert.equal(stats.dressLabel,
    "穿  戴");
  assert.equal(stats.dressAssigned,
    false);
  assert.equal(stats.autoDress,
    "6秒后自动穿戴");
  assert.deepEqual(stats.autoWear,
    { sendWearEquip: 1001 });
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const name = list.items
    .find((i) => i.id === "itemName");
  assert.equal(name.runtimeData.text,
    "黄金屠龙");
  const icon = list.items
    .find((i) => i.id === "itemIcon");
  assert.equal(icon.runtimeData.source,
    "10045");
  const dress = list.items
    .find((i) => i.id === "dressEquip");
  assert.equal(dress.runtimeData.name,
    "dressBtn");
  assert.equal(dress.runtimeData.label,
    "穿  戴");
  assert.equal(
    tipsGoodEquipListItemsFor(d)(), null);
  assert.match(
    tipsGoodEquipSkinSignature(d),
    /10045/);
  assert.equal(
    tipsGoodEquipSkinSignature(null),
    "none");
});
