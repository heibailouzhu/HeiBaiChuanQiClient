// 锻造升星窗 1:1 数据赋值
// 测试: 合成装备/升星行喂
// 赋值层, 仿真实
// ForgeUpStarSkin 结构核
// apply; 真实资源核对走
// tools/check_skin_view
// forgeupstar=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  forgeUpStarSkinData,
  forgeUpStarClickIntent,
  forgeUpStarListItemsFor,
  applyForgeUpStarSkinData,
  forgeUpStarSkinSignature,
  forgeUpStarAttrStr,
} from "../src/forge_upstar_skin_data.mjs";

const ATTRS = (v) => [
  { type: 9, value: v },
  { type: 11, value: v + 1 },
  { type: 13, value: v },
  { type: 15, value: v + 2 },
  { type: 75, value: 100 },
];
const ROWS = {
  659: {
    0: { consume: [
        { id: 2, type: 2, count: 30000 },
        { id: 954, type: 0, count: 1 }],
      attribute: ATTRS(0), rate: 10000 },
    3: { consume: [
        { id: 2, type: 2, count: 100 },
        { id: 954, type: 0, count: 4 }],
      attribute: ATTRS(3), rate: 8500 },
    4: { consume: [
        { id: 954, type: 0, count: 5 }],
      attribute: ATTRS(4), rate: 8000 },
    12: { attribute: ATTRS(20),
      rate: 3000 },
  },
  647: {
    0: { consume: [
        { id: 954, type: 0, count: 1 }],
      attribute: ATTRS(0), rate: 10000 },
    1: { consume: [
        { id: 954, type: 0, count: 2 }],
      attribute: ATTRS(1), rate: 9000 },
    12: { attribute: ATTRS(20),
      rate: 3000 },
  },
};
const STD = {
  659: { id: 659, name: "命运之刃",
    icon: 12001, showQuality: 2 },
  647: { id: 647, name: "强化雷霆头盔",
    icon: 12012, showQuality: 2 },
  852: { id: 852, name: "玛法宝石",
    icon: 13390, showQuality: 0 },
  954: { id: 954, name: "升星碎片",
    icon: 13391, showQuality: 0 },
};
const VIEW = {
  659: { id: 659, name: "命运之刃",
    type: 1, itemlevel: 108, icon: 12001 },
  647: { id: 647, name: "强化雷霆头盔",
    type: 3, itemlevel: 108, icon: 12012 },
};
const ROUTE = {
  852: { itemid: 852, Route: [3],
    itemstr: "获取宝石" },
  932: { itemid: 932, Route: [13],
    itemstr: "获取绑金",
    openParam: { openDay: 7 } },
  // 954 缺行
};
const tables = {
  upstarRows: (id) => ROWS[id] ?? null,
  upstarPriceRows: () => [
    { id: 1, itemid: 954, price: 10 },
    { id: 2, itemid: 852, price: 50 }],
  stdItemRow: (id) => STD[id] ?? null,
  itemView: (id) => VIEW[id] ?? null,
  numericalIcon: (type) => type === 2
    ? { name: "绑定金币", icon: 13009 }
    : null,
  getItemRouteRow: (id) =>
    ROUTE[id] ?? null,
};
const EQUIPS = [
  { wItemId: 647, series: 11, wStar: 0,
    btCount: 1, topLine: "" },
  { wItemId: 659, series: 22, wStar: 3,
    btCount: 1, topLine: "" },
  { wItemId: 999, series: 33, wStar: 0 },
];
const owned = (type, id) =>
  type === 2 ? 60000 : 1;

test("升星: 装备排序/选中/星图/成功率", () => {
  const d = forgeUpStarSkinData({
    tables, equips: EQUIPS,
    ownedCount: owned,
    checkedItemIds: [954],
    sectionOpenDay: 3 });
  assert.deepEqual(
    d.equipItems.map((i) => i.wItemId),
    [659, 647]); // 999 无升星行过滤
  assert.equal(d.title, "升星");
  assert.equal(d.tabVisible, false);
  assert.equal(d.tabAssigned, false);
  assert.equal(d.lbTitleText, "命运之刃");
  assert.deepEqual(d.stars.slice(0, 5),
    ["forge_xx1", "forge_xx1",
     "forge_xx1", "forge_xxbg",
     "forge_xxbg"]);
  // 成功率取下一星行 rate 8000
  assert.equal(d.rateLabelText,
    "当前成功率：80%\n失败会降星哟");
  assert.equal(d.maxStar, 12);
  assert.equal(d.isMax, false);
  assert.equal(d.seletePos, 2); // 1<<1
  // 双属性只显上限行+百分比行
  assert.deepEqual(
    d.currAttrItems.map((i) => i.attrStr),
    ["物攻：3 - 4", "魔法：3 - 5",
     "|C:0xbb8f5e&T:伤害加成：|"
       + "|C:0xcbc2b2&T:+1%|"]);
  assert.equal(d.nextAttrItems[0].attrStr,
    "物攻：4 - 5");
  assert.equal(d.moneyItems.length, 2);
  assert.equal(d.moneyItems[0].lbMoneyText,
    "|C:2682369&T:10|C:0xdcb789&T:"
    + "元宝/个替换|C:0xe68246&T:"
    + "升星碎片|");
  // 材料取当前星行 consume
  assert.equal(d.costItems.length, 2);
  assert.equal(d.costItems[1].lbGoodsNumText,
    "|C:15926018&T:1|C:0xf0c896&T:/4");
  assert.equal(
    d.costItems[1].lbIsMoneyVisible, false);
  // txt_get: 852 显/932 未到开服天数隐
  // /954 缺行隐
  assert.deepEqual(
    d.txtGet.map((t) => t.visible),
    [true, false, false]);
  assert.equal(d.txtGet[0].richText,
    "<a><u>获取宝石<u></a>");
  assert.equal(d.unassigned, 4);
});

test("升星: 属性串双属性/百分比/特殊", () => {
  const list = ATTRS(3);
  assert.equal(forgeUpStarAttrStr(
    { type: 9, value: 3 }, list,
    "0xbb8f5e", "0xcbc2b2"), "");
  assert.equal(forgeUpStarAttrStr(
    { type: 77, value: 5 },
    [{ type: 76, value: 2 },
     { type: 77, value: 5 }],
    "a", "b"), "攻魔道：2 - 5");
  assert.equal(forgeUpStarAttrStr(
    { type: 5, value: 10 }, [],
    "0xbb8f5e", "0xcbc2b2"),
    "|C:0xbb8f5e&T:体力上限：|"
    + "|C:0xcbc2b2&T:+10|");
  assert.equal(forgeUpStarAttrStr(
    { type: 67, value: 0 }, [], "a", "b"),
    "|C:a&T:麻痹时长：||C:b&T:未激活|");
  assert.equal(forgeUpStarAttrStr(
    { type: 85, value: 25000 }, [],
    "a", "b"),
    "|C:a&T:灵刃CD：||C:b&T:25秒|");
  assert.equal(forgeUpStarAttrStr(
    { type: 999, value: 1 }, [], "a", "b"),
    "|C:a&T:null：||C:b&T:+1|");
});

test("升星: 满星/空装备残留", () => {
  const max = forgeUpStarSkinData({
    tables,
    equips: [{ wItemId: 659, series: 1,
      wStar: 12, btCount: 1, topLine: "" }],
    ownedCount: owned });
  assert.equal(max.isMax, true);
  assert.equal(max.lbMaxVisible, true);
  assert.equal(max.moneyVisible, false);
  assert.equal(max.rateLabelText, "");
  assert.deepEqual(max.costItems, []);
  assert.deepEqual(max.nextAttrItems, []);
  assert.equal(max.currAttrItems.length, 3);
  assert.equal(max.stars[11], "forge_xx2");
  assert.equal(max.btnUpStarVisible, true);
  const prev = forgeUpStarSkinData({
    tables, equips: EQUIPS,
    ownedCount: owned });
  const empty = forgeUpStarSkinData({
    tables, equips: [],
    ownedCount: owned, prev });
  assert.equal(empty.itemVisible, false);
  assert.equal(empty.lbTitleVisible, false);
  assert.equal(empty.moneyVisible, true);
  // seleteItem/属性/星图残留不清
  assert.equal(empty.selected.series, 22);
  assert.equal(empty.currAttrItems.length, 3);
  assert.equal(empty.stars[0], "forge_xx1");
});

test("升星: 19/8 结果分类", () => {
  const base = { tables, equips: EQUIPS,
    ownedCount: owned };
  assert.equal(forgeUpStarSkinData({
    ...base, result: { errcode: 0 } })
    .outcome, "success");
  assert.equal(forgeUpStarSkinData({
    ...base, result: { errcode: 4 } })
    .outcome, "fail");
  const tip = forgeUpStarSkinData({
    ...base, result: { errcode: 3 } });
  assert.equal(tip.outcome, "none");
  assert.equal(tip.tip,
    "|C:0xff7700&T:当前已是最大星级|");
  assert.equal(forgeUpStarSkinData({
    ...base, result: { errcode: 9 } })
    .tip, null);
});

test("升星: 点击意图门槛链", () => {
  const d = forgeUpStarSkinData({
    tables, equips: EQUIPS,
    ownedCount: owned,
    checkedItemIds: [954] });
  // 954 不足但勾选付费跳过 -> 发 19/8
  assert.deepEqual(
    forgeUpStarClickIntent(d, "btnUpStar",
      { tables, ownedCount: owned }),
    { kind: "sendUpStar", series: 22,
      seletePos: 2, reproduced: false });
  // 未勾选 -> 开获取窗传整个 gap 对象
  const d2 = forgeUpStarSkinData({
    tables, equips: EQUIPS,
    ownedCount: owned });
  assert.deepEqual(
    forgeUpStarClickIntent(d2, "btnUpStar",
      { tables, ownedCount: owned }),
    { kind: "openGaimItem",
      gap: { itemId: 954, itemId2: 954,
        needNum: 3 },
      reproduced: false });
  // 绑金不足报 932
  assert.equal(
    forgeUpStarClickIntent(d, "btnUpStar",
      { tables,
        ownedCount: (t) => t === 2 ? 0 : 9 })
      .gap.itemId, 932);
  // 满星行无 consume 照样发
  const max = forgeUpStarSkinData({
    tables,
    equips: [{ wItemId: 659, series: 7,
      wStar: 12, btCount: 1, topLine: "" }],
    ownedCount: owned });
  assert.equal(
    forgeUpStarClickIntent(max, "btnUpStar",
      { tables, ownedCount: owned }).kind,
    "sendUpStar");
  // txt_get 路由缺行抛错显形
  assert.deepEqual(
    forgeUpStarClickIntent(d, "txt_get2",
      { tables }),
    { kind: "throw", stage: "getItemRoute",
      itemId: 954, reproduced: false });
  assert.equal(
    forgeUpStarClickIntent(d, "txt_get0",
      { tables }).kind, "openGaimItem");
  const closed = forgeUpStarSkinData(
    { tables, opened: false });
  assert.equal(closed.unassigned, 8);
  assert.equal(forgeUpStarClickIntent(
    closed, "btnUpStar", { tables }), null);
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="ForgeUpStarSkin" width="875" height="558" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<e:TabBar id="tabItem" itemRendererSkinName="BtnTabSkin2" visible="false"/>
<e:Button id="btnReplace" label="替  换" skinName="Btn9Skin" visible="false"/>
<e:Button id="btnUpStar" label="升  星" skinName="Btn9Skin"/>
<app:ItemBase id="item" skinName="ItemBaseSkin"/>
<e:List id="listMoney" itemRendererSkinName="ForgeRefiningMoneyItemSkin"/>
<e:List id="listNextAttr" itemRendererSkinName="ForgeUpStarNextArrtItemSkin"/>
<e:List id="listCurAttr" itemRendererSkinName="ForgeUpStarCurrAttrItemSkin"/>
<e:Scroller id="scroller" width="229" height="515">
<e:TabBar id="tabEq" itemRendererSkinName="ForgeRefiningButtonSkin"/>
</e:Scroller>
<e:List id="listGoods" itemRendererSkinName="ForgeRefiningNeedGoodsItem"/>
<app:RuleTipsButton id="ruleTips" ruleId="80"/>
<e:Image id="iconNo" source="zl_iconzw" visible="false"/>
<e:Label id="lbFail" text="很遗憾您洗炼失败了" visible="false"/>
<e:Group id="group_star">
<e:Image id="imgStar1" source="forge_xxbg"/>
<e:Image id="imgStar2" source="forge_xxbg"/>
<e:Image id="imgStar3" source="forge_xxbg"/>
<e:Image id="imgStar4" source="forge_xxbg"/>
<e:Image id="imgStar5" source="forge_xxbg"/>
<e:Image id="imgStar6" source="forge_xxbg"/>
<e:Image id="imgStar7" source="forge_xxbg"/>
<e:Image id="imgStar8" source="forge_xxbg"/>
<e:Image id="imgStar9" source="forge_xxbg"/>
<e:Image id="imgStar10" source="forge_xxbg"/>
<e:Image id="imgStar11" source="forge_xxbg"/>
<e:Image id="imgStar12" source="forge_xxbg"/>
</e:Group>
<e:Label id="lbMax" text="已满星" visible="false"/>
<e:Label id="lbTitle" text="黄金裁决"/>
<e:Label id="txt_get0" text=""/>
<e:Label id="txt_get1" text=""/>
<e:Label id="txt_get2" text=""/>
<e:Label id="rateLabel" text=""/>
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
<e:Skin class="ForgeUpStarCurrAttrItemSkin" width="186" height="23" xmlns:e="http://ns.egret.com/eui">
<e:Label id="txt_next" text="全职业攻击下限：+11"/>
</e:Skin>`;
const NEXT_ITEM = `<?xml version="1.0"?>
<e:Skin class="ForgeUpStarNextArrtItemSkin" width="186" height="23" xmlns:e="http://ns.egret.com/eui">
<e:Label id="txt_next" text="生命值上限：+2"/>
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
  ForgeUpStarCurrAttrItemSkin: CURR_ITEM,
  ForgeUpStarNextArrtItemSkin: NEXT_ITEM,
  ForgeRefiningMoneyItemSkin: MONEY_ITEM,
  ForgeRefiningNeedGoodsItem: COST_ITEM,
  ItemBaseSkin: ITEMBASE,
};

test("升星: apply 装备/属性/材料/付费行", () => {
  const d = forgeUpStarSkinData({
    tables, equips: EQUIPS,
    ownedCount: owned,
    checkedItemIds: [954],
    sectionOpenDay: 99 });
  const list = buildDrawList(
    parseExmlSkin(SKIN), {
      skinFor: (name) => SKINS[name]
        ? parseExmlSkin(SKINS[name]) : null,
      listItemsFor:
        forgeUpStarListItemsFor(d),
    });
  const stats =
    applyForgeUpStarSkinData(list, d);
  assert.equal(stats.equipItems, 2);
  assert.equal(stats.currAttrItems, 3);
  assert.equal(stats.nextAttrItems, 3);
  assert.equal(stats.moneyItems, 2);
  assert.equal(stats.costItems, 2);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.filter(
    (i) => i.id === id);
  assert.equal(byId("tabItem")[0].visible,
    false);
  assert.equal(byId("btnReplace")[0].visible,
    false);
  assert.equal(byId("lbTitle")[0]
    .runtimeData.text, "命运之刃");
  assert.deepEqual(
    byId("imgStar1")[0].runtimeData.source,
    "forge_xx1");
  assert.deepEqual(
    byId("labelDisplay").map(
      (i) => i.runtimeData?.text),
    ["命运之刃", "强化雷霆头盔"]);
  assert.notEqual(
    forgeUpStarSkinSignature(d), "none");
});

test("升星: apply 空态宿主齐", () => {
  const d = forgeUpStarSkinData(
    { tables, opened: false });
  const list = buildDrawList(
    parseExmlSkin(SKIN), {
      skinFor: (name) => SKINS[name]
        ? parseExmlSkin(SKINS[name]) : null,
      listItemsFor:
        forgeUpStarListItemsFor(d),
    });
  const stats =
    applyForgeUpStarSkinData(list, d);
  assert.equal(stats.equipItems, 0);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 8);
});
