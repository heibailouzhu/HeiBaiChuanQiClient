// 锻造合成窗 1:1 数据赋值
// 测试: 合成菜单/合成行喂
// 赋值层, 仿真实
// SynthesisViewSkin 结构核
// apply; 真实资源核对走
// tools/check_skin_view
// forgesynthesis=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  forgeSynthesisSkinData,
  forgeSynthesisClickIntent,
  forgeSynthesisListItemsFor,
  applyForgeSynthesisSkinData,
  forgeSynthesisSkinSignature,
  forgeSynthesisShowTips,
  forgeSynthesisOverLengthChange,
} from "../src/forge_synthesis_skin_data.mjs";

const STD = {
  869: { id: 869, name: "1品魂玉",
    icon: 12119, showQuality: 0 },
  870: { id: 870, name: "2品魂玉",
    icon: 12120, showQuality: 1 },
  953: { id: 953, name: "高转礼包",
    icon: 12121, showQuality: 5 },
  927: { id: 927, name: "绿卡礼包",
    icon: 12122, showQuality: 0 },
};
const ROW1 = { // Uitype1 十次钮
  Eid: 1, text: "合成",
  buttontxt10: "合成10次",
  mergebutton10: 1, redpoint: 2,
  redpointlimit: { zsLevel: 2 },
  compose: { id: 870, type: 0, count: 1 },
  table: [
    { id: 869, type: 0, count: 2 },
    { id: 2, type: 2, count: 10000 }],
  circle: 0, level: 1, openserverday: 1,
  second_index: 1,
};
const ROW2 = { // Uitype1 单钮+门槛
  Eid: 112, text: "兑换",
  mergelimit: { office: 1 },
  limitTips: "官职九品开放",
  compose: { id: 4, type: 4, count: 5 },
  table: [{ id: 869, type: 0, count: 1 }],
  circle: 0, level: 1, openserverday: 1,
  second_index: 8,
};
const ROW3 = { // Uitype2 横条
  Eid: 130, text: "兑换",
  mergelimit: { zsLevel: 4, vip: 2 },
  limitTips: "4转绿卡",
  compose: { id: 953, type: 0, count: 2 },
  table: [
    { id: 927, type: 0, count: 1 },
    { id: 4, type: 4, count: 500 },
    { id: 2, type: 2, count: 880000 }],
  circle: 0, level: 1, openserverday: 1,
  second_index: 1,
};
const ROW4 = { // clicklimit 直发
  Eid: 215, text: "兑换", clicklimit: 1,
  compose: { id: 4, type: 4, count: 1 },
  table: [{ id: 869, type: 0, count: 1 }],
  circle: 0, level: 1, openserverday: 1,
  second_index: 1,
};
const tables = {
  mergeTotalRows: () => [
    { id: 2, sort: 3, btn_source: "材料",
      openLv: 1, openZs: 0,
      openserverDay: 0 },
    { id: 1, sort: 1,
      btn_source: "合成装备",
      openLv: 1, openZs: 0,
      openserverDay: 0 },
    { id: 5, sort: 6, btn_source: "活动",
      openLv: 1, openZs: 999,
      openserverDay: 1 },
  ],
  mergeSecRows: (id) => id === 1
    ? [{ id: 1, index: 1, name: "魂玉",
        Uitype: 1, rebornconds: 0,
        levelconds: 1, dayconds: 1 },
       { id: 1, index: 8, name: "官职证明",
        Uitype: 1, rebornconds: 2,
        levelconds: 1, dayconds: 1 }]
    : id === 2
    ? [{ id: 2, index: 1, name: "特权",
        Uitype: 2, rebornconds: 0,
        levelconds: 1, dayconds: 1 },
       { id: 2, index: 2, name: "证明兑换",
        Uitype: 2, rebornconds: 0,
        levelconds: 1, dayconds: 1 }]
    : [],
  itemMergeRows: (id, index) =>
    id === 1 && index === 1 ? [ROW1]
    : id === 1 && index === 8 ? [ROW2]
    : id === 2 && index === 1 ? [ROW3]
    : id === 2 && index === 2 ? [ROW4]
    : [],
  itemMergeGroups: (id) => id === 1
    ? [[ROW1], [ROW2]]
    : id === 2 ? [[ROW3], [ROW4]] : [],
  stdItemRow: (id) => STD[id] ?? null,
  numericalIcon: (type) => ({
    2: { name: "绑定金币", icon: 13009 },
    4: { name: "元宝", icon: 13014 },
  })[type] ?? null,
  bagRemainRow: (idx) => ({
    6: { bagremain: [0, 16, 16],
      bagtips: "背包不足6" },
    19: { bagremain: [0, 25, 25],
      bagtips: "背包不足19" },
  })[idx] ?? null,
};
const owned = (type) =>
  type === 2 ? 60000 : type === 4 ? 100 : 2;
const base = { tables, level: 99,
  circle: 6, openDay: 99, gameMode: 0,
  ownedCount: owned,
  checkOpen: () => true };

test("合成: 菜单排序/门槛/默认选中", () => {
  const d = forgeSynthesisSkinData(base);
  assert.equal(d.title, "合成坊");
  assert.equal(d.name, "合成");
  // sort 升序, 活动 openZs999 过滤
  assert.deepEqual(d.tabs.map((t) => t.id),
    [1, 2]);
  assert.equal(d.tabs[0].expanded, true);
  assert.equal(d.tabs[0].equipNameText,
    "合成装备");
  assert.deepEqual(d.selectedSec,
    { id: 1, index: 1, Uitype: 1 });
  assert.equal(d.uiType, 1);
  assert.equal(d.itemScroller1Visible, true);
  assert.equal(d.itemScroller2Visible, false);
  assert.equal(d.isVisibleVisible, false);
  assert.equal(d.items.length, 1);
  // 一级红点: ROW1 材料够+红点限过
  assert.equal(d.tabs[0].redVisible, true);
  assert.equal(
    d.tabs[0].secItems[0].redVisible, true);
  assert.equal(d.unassigned, 0);
});

test("合成: Item2 十次钮/材料行/红点", () => {
  const d = forgeSynthesisSkinData(base);
  const it = d.items[0];
  assert.equal(it.itemNameRich,
    "|C:2682369&T:2品魂玉|");
  // 单次够亮, 十次不够暗
  assert.equal(
    it.buttons.syntheticBtn.visible, false);
  assert.equal(
    it.buttons.syntheticBtn1.label, "合成");
  assert.equal(
    it.buttons.syntheticBtn1.alpha, 1);
  assert.equal(
    it.buttons.syntheticBtn2.label, "材料不足");
  assert.equal(
    it.buttons.syntheticBtn2.alpha, 0.7);
  assert.equal(
    it.buttons.syntheticBtn2.textColor,
    8420211);
  assert.equal(
    it.buttons.syntheticBtn2.enabled, true);
  assert.equal(it.redPoints.redPoint1.visible,
    true);
  assert.equal(it.redPoints.redPoint1.redImg,
    2);
  assert.equal(it.redPoints.redPoint2.visible,
    false);
  // 材料行: type0 品质色+overLength,
  // type2 名恒绑金+iconImg 显
  assert.equal(it.costItems[0].costNameRich,
    "|C:15064527&T:1品魂玉|"
    + " (|C:2682369&T:2|/2)");
  assert.equal(it.costItems[0].iconVisible,
    false);
  assert.equal(it.costItems[1].costNameRich,
    "|C:15064527&T:绑金|"
    + " (|C:2682369&T:6万|/10000)");
  assert.equal(it.costItems[1].iconVisible,
    true);
  assert.equal(it.costItems[1].iconSource,
    "13009");
  // SynthesisItemBase 数量恒隐
  assert.equal(it.item.countVisible, false);
  assert.equal(it.item.bgSource, "quality_1");
});

test("合成: mergelimit 不过 limitLab", () => {
  const d = forgeSynthesisSkinData({
    ...base, tadIdx: 1, tabListIdx: 2,
    checkOpen: (c) => !c?.office });
  const it = d.items[0];
  assert.equal(it.mergeOpen, false);
  assert.equal(it.limitLabVisible, true);
  assert.equal(it.limitLabText, "官职九品开放");
  assert.deepEqual(
    Object.values(it.buttons)
      .map((b) => b.visible),
    [false, false, false]);
  // 产物 type4: count+表名
  assert.equal(it.itemNameText, "5元宝");
});

test("合成: Item 横条/状态/材料名拼法", () => {
  const d = forgeSynthesisSkinData({
    ...base, tadIdx: 2, tabListIdx: 1,
    checkOpen: (c) => !c?.vip });
  assert.equal(d.uiType, 2);
  assert.equal(d.itemScroller2Visible, true);
  const it = d.items[0];
  assert.equal(it.currentState, "item3");
  assert.equal(it.mergeOpen, false);
  assert.equal(it.buttons.sure.visible, false);
  assert.equal(it.buttons.sure.label, "兑换");
  assert.equal(it.limitLabText, "4转绿卡");
  // 产物 count>1 追加 xN
  assert.equal(it.itemNameRich,
    "|C:15007744&T:高转礼包|\nx2");
  assert.equal(it.materials[0].nameRich,
    "|C:15064527&T:绿卡礼包|"
    + "\n|C:2682369&T:2|/1");
  // type 非0 无名色/无竖线/count 折算
  assert.equal(it.materials[1].nameRich,
    "元宝\n|C:15007744&T:100/500");
  assert.equal(it.materials[2].nameRich,
    "绑定金币\n|C:15007744&T:6万/88万");
  // 无 id 隐钮死节点计未赋值
  assert.equal(d.unassigned, 1);
  // 门槛过+材料不够 sure 暗
  const d2 = forgeSynthesisSkinData({
    ...base, tadIdx: 2, tabListIdx: 1 });
  assert.equal(d2.items[0].buttons.sure.label,
    "材料不足");
  assert.equal(d2.items[0].buttons.sure.alpha,
    0.7);
});

test("合成: 选中落空/空行/未知", () => {
  // 子菜单被门槛过滤变短取不到:
  // updateView 不调双 scroller 双显
  const miss = forgeSynthesisSkinData({
    ...base, level: 1, circle: 0,
    openDay: 1, tadIdx: 1, tabListIdx: 9 });
  assert.equal(miss.selectMissed, true);
  assert.equal(miss.selectedSec, null);
  assert.equal(miss.itemScroller1Visible, true);
  assert.equal(miss.itemScroller2Visible, true);
  assert.equal(miss.isVisibleVisible, false);
  // tadIdx 找不到菜单 n=0 兜底首个
  const fallback = forgeSynthesisSkinData({
    ...base, tadIdx: 5, tabListIdx: 1 });
  assert.equal(fallback.selectedTabId, 1);
  // 等级未知菜单未知
  const unknown = forgeSynthesisSkinData({
    tables, ownedCount: owned });
  assert.equal(unknown.menuUnknown, true);
  assert.equal(unknown.unassigned, 2);
  const closed = forgeSynthesisSkinData(
    { tables, opened: false });
  assert.equal(closed.unassigned, 3);
  assert.equal(
    forgeSynthesisOverLengthChange(60000),
    "6万");
  assert.equal(
    forgeSynthesisOverLengthChange(9999),
    "9999");
});

test("合成: 点击意图门槛链", () => {
  const d = forgeSynthesisSkinData(base);
  const it = d.items[0];
  assert.deepEqual(
    forgeSynthesisClickIntent(
      d, it, "syntheticBtn1",
      { tables, ownedCount: owned,
        bagCapacity: () => true }),
    { kind: "confirmSynthesis", Eid: 1,
      times: 1,
      tips: "即将消耗\n2个1品魂玉"
        + "\n10000绑定金币\n合成1个2品魂玉",
      reproduced: false });
  // 十次材料不够弹 Tips21
  assert.equal(
    forgeSynthesisClickIntent(
      d, it, "syntheticBtn2",
      { tables, ownedCount: owned,
        bagCapacity: () => true }).tip,
    "|C:0xff7700&T:材料不足|");
  // 背包不足弹 bagtips
  assert.equal(
    forgeSynthesisClickIntent(
      d, it, "syntheticBtn1",
      { tables, ownedCount: owned,
        bagCapacity: () => false }).tip,
    "背包不足6");
  // clicklimit 直发不弹框
  const d4 = forgeSynthesisSkinData({
    ...base, tadIdx: 2, tabListIdx: 2 });
  const intent = forgeSynthesisClickIntent(
    d4, d4.items[0], "sure",
    { tables, ownedCount: owned,
      bagCapacity: () => true });
  assert.equal(intent.kind, "sendSynthesis");
  assert.equal(intent.tips,
    "即将消耗\n1个1品魂玉\n合成1个元宝");
  assert.equal(forgeSynthesisShowTips(
    tables, ROW1.table, 10),
    "即将消耗\n20个1品魂玉\n10万绑定金币");
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="SynthesisViewSkin" width="869" height="558" xmlns:e="http://ns.egret.com/eui">
<e:Scroller id="tabScroller" width="139" height="541">
<e:List id="TabList" itemRendererSkinName="SynthesisTabSkin" width="135"/>
</e:Scroller>
<e:Scroller id="itemScroller2" width="700" height="546">
<e:List id="itemList2" itemRendererSkinName="SynthesisItemSkin"/>
</e:Scroller>
<e:Scroller id="itemScroller1" width="700" height="546">
<e:List id="itemList1" itemRendererSkinName="SynthesisItem2Skin"/>
</e:Scroller>
<e:Label id="isVisible" text="该类型物品合成即将开放，敬请期待" visible="false"/>
</e:Skin>`;
const TAB_ITEM = `<?xml version="1.0"?>
<e:Skin class="SynthesisTabSkin" states="clickUp,clickDown" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<e:Group width="139" height="51">
<e:Image source="tab_01_2"/>
<e:Image includeIn="clickDown" source="tab_01_3"/>
<e:Label id="equipName" text="魔龙装备"/>
<app:RedDotControl id="redPoint" visible="false"/>
</e:Group>
<e:List id="list" y="48" visible.clickUp="false" itemRendererSkinName.clickDown="SynthesisTab2Skin" includeIn="clickDown" width="130"/>
</e:Skin>`;
const TAB2_ITEM = `<?xml version="1.0"?>
<e:Skin class="SynthesisTab2Skin" states="up,down" width="130" height="41" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<e:Image source="com_yeqian_6"/>
<e:Label id="itemName" text="魔龙装备"/>
<app:RedDotControl id="redPoint" visible="false"/>
</e:Skin>`;
const ITEM2 = `<?xml version="1.0"?>
<e:Skin class="SynthesisItem2Skin" width="338" height="183" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<e:Group width="338" height="183">
<e:Image source="hecheng_bg1"/>
<app:SynthesisItemBase id="itemData" skinName="ItemBaseSkin"/>
<e:Label id="itemName" text="炎之黄金裁决"/>
<e:Button id="syntheticBtn" label="第88天开放" width="113" height="44"/>
<e:Button id="syntheticBtn1" label="第88天开放" width="113" height="44"/>
<e:Button id="syntheticBtn2" label="第88天开放" width="113" height="44"/>
<e:Label id="limitLab" text="20转开放"/>
<app:RedDotControl id="redPoint"/>
<app:RedDotControl id="redPoint1"/>
<app:RedDotControl id="redPoint2"/>
<e:Label text="材料:"/>
<e:List id="costList" itemRendererSkinName="SynthesisItem2CostItemSkin" width="152"/>
</e:Group>
</e:Skin>`;
const COST_ITEM = `<?xml version="1.0"?>
<e:Skin class="SynthesisItem2CostItemSkin" height="20" xmlns:e="http://ns.egret.com/eui">
<e:Image id="iconImg" source="13009"/>
<e:Label id="costName" text="炎之赤月凭证 (1/3)"/>
</e:Skin>`;
const ITEM = `<?xml version="1.0"?>
<e:Skin class="SynthesisItemSkin" width="700" height="119" currentState="item4" states="item4,item3,item2,item1" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<e:Image source="hecheng_bg2"/>
<e:Group><app:SynthesisItemBase id="item1" skinName="ItemBaseSkin"/><e:Label id="name1" text="两仪魔器"/><e:Image source="bag_jia"/></e:Group>
<e:Group><app:SynthesisItemBase id="item2" skinName="ItemBaseSkin"/><e:Label id="name2" text="两仪魔器"/><e:Image source="bag_jia"/></e:Group>
<e:Group><app:SynthesisItemBase id="item3" skinName="ItemBaseSkin"/><e:Label id="name3" text="两仪魔器"/><e:Image source="bag_jia"/></e:Group>
<e:Group><app:SynthesisItemBase id="item4" skinName="ItemBaseSkin"/><e:Label id="name4" text="两仪魔器"/><e:Image source="com_jiantoux3"/></e:Group>
<e:Group><app:SynthesisItemBase id="itemData" skinName="ItemBaseSkin"/><e:Label id="itemName" text="两仪魔器"/></e:Group>
<e:Button label="合  成" visible="false"/>
<e:Button id="sure" label="第88天开放" width="113" height="44"/>
<app:RedDotControl id="redPoint" visible="false"/>
<e:Label id="limitLab" text="" visible="false"/>
</e:Skin>`;
const ITEMBASE = `<?xml version="1.0"?>
<e:Skin class="ItemBaseSkin" width="60" height="60" xmlns:e="http://ns.egret.com/eui">
<e:Image id="itemBg" source="quality_1"/>
<e:Image id="itemIcon" source="11000"/>
<e:Label id="itemCount" text="30"/>
<e:Image id="imgNuBg" source="yan_1" visible="false"/>
<e:Image id="bestEquip" source="quality_jipin" visible="false"/>
<e:Label id="starLabel" text="" visible="false"/>
<e:Image id="compareImg" source="quality_sheng" visible="false"/>
</e:Skin>`;
const SKINS = {
  SynthesisTabSkin: TAB_ITEM,
  SynthesisTab2Skin: TAB2_ITEM,
  SynthesisItem2Skin: ITEM2,
  SynthesisItem2CostItemSkin: COST_ITEM,
  SynthesisItemSkin: ITEM,
  ItemBaseSkin: ITEMBASE,
};
const buildList = (d) => buildDrawList(
  parseExmlSkin(SKIN), {
    skinFor: (name) => SKINS[name]
      ? parseExmlSkin(SKINS[name]) : null,
    listItemsFor:
      forgeSynthesisListItemsFor(d),
  });

test("合成: apply 页签/Item2/材料行", () => {
  const d = forgeSynthesisSkinData(base);
  const list = buildList(d);
  const stats =
    applyForgeSynthesisSkinData(list, d);
  assert.equal(stats.tabItems, 2);
  assert.equal(stats.secItems, 4);
  assert.equal(stats.item2Items, 1);
  assert.equal(stats.costItems, 2);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.filter(
    (i) => i.id === id);
  assert.equal(byId("itemScroller1")[0]
    .visible, true);
  assert.equal(byId("itemScroller2")[0]
    .visible, false);
  assert.deepEqual(
    byId("equipName").map(
      (i) => i.runtimeData?.text),
    ["合成装备", "材料"]);
  assert.equal(byId("syntheticBtn1")[0]
    .runtimeData.label, "合成");
  assert.equal(byId("syntheticBtn2")[0]
    .runtimeData.label, "材料不足");
  assert.notEqual(
    forgeSynthesisSkinSignature(d), "none");
  // Item 横条 apply: item4 格整组隐
  const d2 = forgeSynthesisSkinData({
    ...base, tadIdx: 2, tabListIdx: 1,
    checkOpen: (c) => !c?.vip });
  const list2 = buildList(d2);
  const stats2 =
    applyForgeSynthesisSkinData(list2, d2);
  assert.equal(stats2.itemItems, 1);
  assert.deepEqual(stats2.hostMissing, []);
  const item4 = list2.items.find(
    (i) => i.id === "item4");
  assert.equal(item4.visible, false);
  const sure = list2.items.find(
    (i) => i.id === "sure");
  assert.equal(sure.visible, false);
  // 空态宿主齐
  const empty = forgeSynthesisSkinData(
    { tables, opened: false });
  const list3 = buildList(empty);
  const stats3 =
    applyForgeSynthesisSkinData(list3, empty);
  assert.equal(stats3.tabItems, 0);
  assert.deepEqual(stats3.hostMissing, []);
  assert.equal(stats3.unassigned, 3);
});
