// 锻造洗炼窗 1:1 数据赋值
// 测试: 合成装备/材料行喂
// 赋值层, 仿真实
// ForgeRefiningSkin 结构
// 核 apply; 真实资源核对走
// tools/check_skin_view
// forgerefining=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  forgeRefiningSkinData,
  forgeRefiningClickIntent,
  forgeRefiningListItemsFor,
  applyForgeRefiningSkinData,
  forgeRefiningSkinSignature,
  forgeRefiningAttrStr,
  forgeRefiningPercent,
} from "../src/forge_refining_skin_data.mjs";

const MAT = {
  659: { id: 659, refineId: 1,
    consume: [
      { id: 2, type: 2, count: 50000 },
      { id: 480, type: 0, count: 1 },
      { id: 838, type: 0, count: 1 }] },
  647: { id: 647, refineId: 4,
    consume: [
      { id: 2, type: 2, count: 50000 },
      { id: 480, type: 0, count: 1 }] },
};
const STD = {
  659: { id: 659, name: "命运之刃",
    icon: 12001, showQuality: 2 },
  647: { id: 647, name: "强化雷霆头盔",
    icon: 12012, showQuality: 2 },
  480: { id: 480, name: "洗炼石",
    icon: 13300, showQuality: 0 },
  838: { id: 838, name: "炎之战神凭证",
    icon: 13301, showQuality: 0 },
};
const VIEW = {
  659: { id: 659, name: "命运之刃",
    type: 1, itemlevel: 108, icon: 12001 },
  647: { id: 647, name: "强化雷霆头盔",
    type: 3, itemlevel: 108, icon: 12012 },
};
const REPLACE = [
  { id: 1, itemid: 838, price: 10,
    showlimit: { openDay: 1 } },
  { id: 4, itemid: 480, price: 10,
    showlimit: { openDay: 1 } },
  { id: 6, itemid: 844, price: 700,
    showlimit: { openDay: 85 } },
];
const tables = {
  refiningMaterials: (id) => MAT[id] ?? null,
  refiningReplaceRows: () => REPLACE,
  refiningBaseRow: (id) => id === 1
    ? { attribute: "物攻上限+3" } : null,
  stdItemRow: (id) => STD[id] ?? null,
  itemView: (id) => VIEW[id] ?? null,
  numericalIcon: (type) => type === 2
    ? { name: "绑定金币", icon: 13009 }
    : null,
  getItemRouteRow: (id) => id === 932
    ? { itemid: 932 } : null,
};
const EQUIPS = [
  { wItemId: 647, series: 11, wStar: 0,
    btCount: 1, topLine: "", refining: "" },
  { wItemId: 659, series: 22, wStar: 3,
    btCount: 1, topLine: "11,2|23,1",
    refining: "11,3|23,1|29,1" },
  { wItemId: 999, series: 33 },
];
const owned = (type, id) =>
  type === 2 ? 60000
  : id === 480 ? 0 : 1;
const openDay = (day) => (c) =>
  (c?.openDay ?? 1) <= day;

test("洗炼: 装备排序/选中/属性与材料", () => {
  const d = forgeRefiningSkinData({
    tables, equips: EQUIPS,
    checkOpen: openDay(85),
    ownedCount: owned,
    checkedItemIds: [838] });
  // 999 无材料行被过滤, 武器在前
  assert.deepEqual(
    d.equipItems.map((i) => i.wItemId),
    [659, 647]);
  assert.equal(d.title, "洗炼");
  assert.equal(d.tabVisible, false);
  assert.deepEqual(d.tabs,
    ["已装备", "背包"]);
  assert.equal(d.btnReplaceVisible, true);
  assert.equal(d.iconNoVisible, false);
  assert.equal(d.seletePos, 2); // 1<<1
  assert.deepEqual(
    d.currAttrItems.map((i) => i.attrStr),
    ["|C:14838538&T:物攻上限：|"
      + "|C:14838538&T:+2|",
     "|C:16776960&T:物防上限：|"
      + "|C:16776960&T:+1|"]);
  // 新属性: 升/平/旧串无此 type
  // sort 初值 1 显升
  assert.deepEqual(
    d.newAttrItems.map((i) => i.sort),
    [1, 0, 1]);
  assert.equal(d.moneyItems.length, 3);
  assert.equal(d.moneyItems[0].lbMoneyText,
    "|C:2682369&T:10|C:0xdcb789&T:"
    + "元宝/个替换|C:0xe68246&T:"
    + "炎之战神凭证|");
  assert.equal(d.moneyItems[2].missingConf,
    true); // 844 无 StdItems 行
  assert.equal(d.costItems.length, 3);
  // type2 只显需量, 够色 f0c896
  assert.equal(d.costItems[0].lbGoodsNumText,
    "|C:15779990&T:50000");
  // type0 显拥有/需, 不足色 f30302
  assert.equal(d.costItems[1].lbGoodsNumText,
    "|C:15926018&T:0|C:0xf0c896&T:/1");
  assert.equal(
    d.costItems[1].isShowMoneyTxt, true);
  assert.equal(
    d.costItems[1].lbIsMoneyVisible, false);
  // txt_get 死赋值恒隐
  assert.deepEqual(d.txtGet, [
    { text: "", visible: false,
      assigned: false },
    { text: "", visible: false,
      assigned: false }]);
  assert.equal(d.unassigned, 3); // 2+缺行1
});

test("洗炼: 属性串颜色/百分比/未知 type", () => {
  assert.equal(
    forgeRefiningAttrStr(
      { type: 5, value: 10 }),
    "|C:14214305&T:体力上限：|"
      + "|C:14214305&T:+10|");
  // 无色 type 多一空格
  assert.equal(
    forgeRefiningAttrStr(
      { type: 9, value: 3 }),
    "物攻下限： +3");
  // 百分比 type 无色走 GetPercent
  assert.equal(
    forgeRefiningAttrStr(
      { type: 79, value: 100 }),
    "吸血： +1%");
  assert.equal(forgeRefiningPercent(0),
    "0%");
  assert.equal(
    forgeRefiningAttrStr(
      { type: 999, value: 1 }),
    "null： +1");
});

test("洗炼: 空装备/相等清 refining", () => {
  const empty = forgeRefiningSkinData({
    tables, equips: [],
    checkOpen: openDay(1),
    ownedCount: owned });
  assert.equal(empty.iconNoVisible, true);
  assert.equal(empty.btnRefiningVisible,
    false);
  assert.equal(empty.moneyItems.length, 2);
  assert.deepEqual(empty.currAttrItems, []);
  const same = forgeRefiningSkinData({
    tables,
    equips: [{ wItemId: 659, series: 1,
      topLine: "11,2", refining: "11,2" }],
    checkOpen: openDay(1),
    ownedCount: owned });
  assert.equal(same.btnReplaceVisible,
    false);
  assert.deepEqual(same.newAttrItems, []);
  assert.equal(same.currAttrItems.length, 1);
});

test("洗炼: 19/4 三结局与 errcode 非零", () => {
  const base = { tables, equips: EQUIPS,
    checkOpen: openDay(1),
    ownedCount: owned };
  const replaced = forgeRefiningSkinData({
    ...base, result: { errcode: 0,
      replace: 1, currAttr: "11,3|23,1",
      newAttr: "" } });
  assert.equal(
    replaced.lbReplaceStateVisible, true);
  assert.equal(replaced.btnReplaceVisible,
    false);
  assert.deepEqual(
    replaced.newAttrItems.map((i) => i.sort),
    [0, 0]);
  const pending = forgeRefiningSkinData({
    ...base, result: { errcode: 0,
      replace: 0, currAttr: "11,2",
      newAttr: "11,5" } });
  assert.equal(pending.toast, "洗炼成功");
  assert.equal(pending.btnReplaceVisible,
    true);
  const failed = forgeRefiningSkinData({
    ...base, result: { errcode: 0,
      replace: 0, currAttr: "11,2",
      newAttr: "" } });
  assert.equal(failed.lbFailVisible, true);
  assert.deepEqual(failed.newAttrItems, []);
  const err = forgeRefiningSkinData({
    ...base, result: { errcode: 2,
      replace: 0, currAttr: "11,9",
      newAttr: "11,9" } });
  assert.equal(err.toast, null);
  assert.equal(err.currAttrItems.length, 2);
});

test("洗炼: 点击意图门槛链", () => {
  const d = forgeRefiningSkinData({
    tables, equips: EQUIPS,
    checkOpen: openDay(85),
    ownedCount: owned,
    checkedItemIds: [838] });
  // 480 不足且未勾选 -> 无路由弹材料不足
  assert.deepEqual(
    forgeRefiningClickIntent(
      d, "btnRefining",
      { tables, ownedCount: owned }),
    { kind: "tips",
      text: "|C:0xff7700&T:材料不足|",
      reproduced: false });
  // 勾选 480 后跳过缺口发 19/4
  const d2 = forgeRefiningSkinData({
    tables, equips: EQUIPS,
    checkOpen: openDay(85),
    ownedCount: owned,
    checkedItemIds: [838, 480] });
  assert.deepEqual(
    forgeRefiningClickIntent(
      d2, "btnRefining",
      { tables, ownedCount: owned }),
    { kind: "sendRefining", tab: 1,
      series: 22, seletePos: 2 ^ 16,
      reproduced: false });
  // 绑金不足报 932 有路由开获取窗
  assert.deepEqual(
    forgeRefiningClickIntent(
      d2, "btnRefining",
      { tables,
        ownedCount: (t, id) =>
          t === 2 ? 0 : 9 }),
    { kind: "openGaimItem", itemId: 932,
      reproduced: false });
  assert.deepEqual(
    forgeRefiningClickIntent(
      d, "lbShowDesc", { tables }),
    { kind: "openAttrShow", refineId: 1,
      attribute: "物攻上限+3",
      threwStage: null, reproduced: false });
  assert.equal(
    forgeRefiningClickIntent(
      d, "btnReplace", { tables }).kind,
    "confirmReplace");
  const closed = forgeRefiningSkinData(
    { tables, opened: false });
  assert.equal(closed.unassigned, 5);
  assert.equal(forgeRefiningClickIntent(
    closed, "btnRefining", { tables }),
    null);
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="ForgeRefiningSkin" width="875" height="558" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<e:TabBar id="tabItem" itemRendererSkinName="BtnTabSkin2" visible="false"/>
<e:Button id="btnReplace" label="替  换" skinName="Btn9Skin" visible="false"/>
<e:Button id="btnRefining" label="洗  炼" skinName="Btn9Skin"/>
<app:ItemBase id="item" skinName="ItemBaseSkin"/>
<e:Scroller width="200" height="112">
<e:List id="listNewAttr" itemRendererSkinName="ForgeRefiningAttrItemSkin"/>
</e:Scroller>
<e:List id="listCurAttr" itemRendererSkinName="ForgeRefiningCurrAttrItemSkin"/>
<e:Scroller id="scroller" width="229" height="511">
<e:TabBar id="tabEq" itemRendererSkinName="ForgeRefiningButtonSkin"/>
</e:Scroller>
<e:List id="listMoney" itemRendererSkinName="ForgeRefiningMoneyItemSkin"/>
<e:List id="listGoods" itemRendererSkinName="ForgeRefiningNeedGoodsItem"/>
<app:RuleTipsButton id="ruleTips" ruleId="78"/>
<e:Label id="lbShowDesc" text="查看详情"/>
<e:Image id="iconNo" source="zl_iconzw" visible="false"/>
<e:Label id="lbFail" text="很遗憾您洗炼失败了" visible="false"/>
<e:Label id="lbReplaceState" text="更好" visible="false"/>
<e:Label id="txt_get0" text="" visible="false"/>
<e:Label id="txt_get1" text="" visible="false"/>
</e:Skin>`;
const EQUIP_ITEM = `<?xml version="1.0"?>
<e:Skin class="ForgeRefiningButtonSkin" width="229" height="81" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<e:Image id="select" source="forge_equipbg1"/>
<e:Label id="labelDisplay" text="紫色长跑"/>
<app:RedDotControl id="redDot" visible="false"/>
<e:Label id="lbEquip" text="武器"/>
<app:ItemBase id="item" skinName="ItemBaseSkin"/>
</e:Skin>`;
const CURR_ITEM = `<?xml version="1.0"?>
<e:Skin class="ForgeRefiningCurrAttrItemSkin" height="23" xmlns:e="http://ns.egret.com/eui">
<e:Label id="txt_next" text=""/>
</e:Skin>`;
const NEW_ITEM = `<?xml version="1.0"?>
<e:Skin class="ForgeRefiningAttrItemSkin" width="232" height="23" xmlns:e="http://ns.egret.com/eui">
<e:Label id="txt_next" text="生命值上限：+2"/>
<e:Image id="iconFlat" source="forge_t2" visible="false"/>
<e:Image id="iconUp" source="forge_t3" visible="false"/>
<e:Image id="iconDown" source="forge_t1" visible="false"/>
</e:Skin>`;
const MONEY_ITEM = `<?xml version="1.0"?>
<e:Skin class="ForgeRefiningMoneyItemSkin" width="254" height="27" xmlns:e="http://ns.egret.com/eui">
<e:CheckBox id="checkYes" skinName="CheckBox3"/>
<e:Label id="lbMoney" text="20元宝/补齐赤月凭证"/>
</e:Skin>`;
const COST_ITEM = `<?xml version="1.0"?>
<e:Skin class="ForgeRefiningNeedGoodsItem" width="75" height="124" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<app:ItemBase id="itembase" skinName="ItemBaseSkin"/>
<e:Label id="lbGoodsNum" text="30"/>
<e:Label id="lbIsMoney" text="元宝替换" visible="false"/>
</e:Skin>`;
const ITEMBASE = `<?xml version="1.0"?>
<e:Skin class="ItemBaseSkin" width="80" height="80" xmlns:e="http://ns.egret.com/eui">
<e:Image id="itemBg" source="quality_1"/>
<e:Image id="itemIcon" source="11000"/>
<e:Label id="itemCount" text="30"/>
<e:Image id="imgNuBg" source=""/>
<e:Image id="bestEquip" source=""/>
<e:Label id="starLabel" text=""/>
<e:Image id="compareImg" source=""/>
</e:Skin>`;
const SKINS = {
  ForgeRefiningButtonSkin: EQUIP_ITEM,
  ForgeRefiningCurrAttrItemSkin: CURR_ITEM,
  ForgeRefiningAttrItemSkin: NEW_ITEM,
  ForgeRefiningMoneyItemSkin: MONEY_ITEM,
  ForgeRefiningNeedGoodsItem: COST_ITEM,
  ItemBaseSkin: ITEMBASE,
};

test("洗炼: apply 装备/属性/材料/付费行", () => {
  const d = forgeRefiningSkinData({
    tables, equips: EQUIPS,
    checkOpen: openDay(1),
    ownedCount: owned,
    checkedItemIds: [838] });
  const list = buildDrawList(
    parseExmlSkin(SKIN), {
      skinFor: (name) => SKINS[name]
        ? parseExmlSkin(SKINS[name]) : null,
      listItemsFor:
        forgeRefiningListItemsFor(d),
    });
  const stats =
    applyForgeRefiningSkinData(list, d);
  assert.equal(stats.equipItems, 2);
  assert.equal(stats.currAttrItems, 2);
  assert.equal(stats.newAttrItems, 3);
  assert.equal(stats.moneyItems, 2);
  assert.equal(stats.costItems, 3);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.filter(
    (i) => i.id === id);
  assert.equal(byId("tabItem")[0].visible,
    false);
  assert.deepEqual(
    byId("labelDisplay").map(
      (i) => i.runtimeData?.text),
    ["命运之刃", "强化雷霆头盔"]);
  assert.deepEqual(
    byId("lbEquip").map(
      (i) => i.runtimeData.text),
    ["武器", "头盔"]);
  assert.deepEqual(
    byId("iconUp").map((i) => i.visible),
    [true, false, true]);
  assert.deepEqual(
    byId("iconFlat").map((i) => i.visible),
    [false, true, false]);
  assert.equal(byId("btnReplace")[0].visible,
    true);
  assert.equal(byId("txt_get0")[0].visible,
    false);
  assert.notEqual(
    forgeRefiningSkinSignature(d), "none");
});

test("洗炼: apply 空态宿主齐", () => {
  const d = forgeRefiningSkinData(
    { tables, opened: false });
  const list = buildDrawList(
    parseExmlSkin(SKIN), {
      skinFor: (name) => SKINS[name]
        ? parseExmlSkin(SKINS[name]) : null,
      listItemsFor:
        forgeRefiningListItemsFor(d),
    });
  const stats =
    applyForgeRefiningSkinData(list, d);
  assert.equal(stats.equipItems, 0);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 5);
});
