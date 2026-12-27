// 设置面板 1:1 数据赋值测试: 合成
// Basics/System/ItemSetting/Recycling/
// ItemType/SkillConf 表 + SettingStore
// 组值 + 皮肤镜像真实结构 (SetUpSkin/
// SetUpBasicsSkin/SetUpItemSkin/
// SetUpListItemSkin/SetUpDrugsSkin/
// SetUpProtectSkin/SetUpAISkin/
// SetUpRecycleSkin/SetUpRecycleItemSkin/
// SetUpRecycleItemCheckBoxSkin/
// TradeLineTabSkin/SetUpCheckBox/
// CheckBox2 的 id 与 visible 默认与真实
// 皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs
// setting=sample[0-6|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables } from "../src/config_tables.mjs";
import { SettingStore, SETTING_GROUP }
  from "../src/setting.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  settingSkinData, settingListItemsFor,
  applySettingSkinData, settingSkinSignature,
} from "../src/setting_skin_data.mjs";

const tables = new ConfigTables({
  BasicsSettingmConfig: {
    1: { value: 1, tips: "人物名提示" },
    7: { value: 1, tips: "任务提示说明" },
    8: { value: 1, tips: "反击提示说明" },
    showPet: { value: 1, tips: "宠物提示" },
    previlege: { name: "智能回收", pos: 4,
      tips: "特权提示" },
    skills1: [
      { skillId: 6, pos: 1, tips: "烈火提示" },
      { skillId: 8, pos: 2, tips: "逐日提示" },
      { skillId: 5, pos: 3, tips: "野蛮提示" }],
    skills2: [{ skillId: 17, pos: 1 }],
    skills3: [{ skillId: 28, pos: 1 }],
  },
  SystemSettingmConfig: {
    1: { value: 1, tips: "音效提示" },
    10: { value: 1, tips: "单摇杆提示" },
    11: { value: 0, tips: "双摇杆提示" },
    12: { value: 0, tips: "屏蔽地图" },
  },
  ItemTypeConfig: {
    0: { id: 0, pagename: "全部" },
    1: { id: 1, pagename: "药品材料" },
    5: { id: 5, pagename: "转生道具" },
  },
  RecyclingSettingConfig: {
    1: { 1: { id: 1, idx: 1, optionid: 1,
        name: "沃玛装备", title: "装备回收",
        tips: "沃玛提示", showQuality: 0,
        itemlevel: 101 },
      2: { id: 1, idx: 2, optionid: 2,
        name: "祖玛装备", title: "装备回收",
        showQuality: 2, itemlevel: 102,
        ShowLimit: { level: 90 } } },
    4: { 1: { id: 4, idx: 1, optionid: 37,
        name: "太阳水", title: "材料及药品",
        Titletips: "绿卡提示", showQuality: 0,
        itemlevel: 29, VipLV: 2 } },
  },
  SkillConf: {
    5: { id: 5, name: "野蛮冲撞" },
    6: { id: 6, name: "烈火剑法" },
    8: { id: 8, name: "逐日剑法" },
    55: { id: 55, name: "回城" },
    58: { id: 58, name: "随机" },
  },
  SkillsLevelConf: {
    55: { 1: { id: 55, level: 1,
      skillName: "skillicon_ty2" } },
    58: { 1: { id: 58, level: 1,
      skillName: "skillicon_ty5" } },
  },
});
const G = SETTING_GROUP;
const storeWith = (groups, itemList = []) => {
  const store = new SettingStore();
  store.setUpInfo = groups;
  store.itemList = itemList;
  store.settingsLoaded = true;
  return store;
};
const skin = (cls, body, attrs = "") =>
  parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="${cls}" xmlns:e="http://ns.egret.com/eui"
 xmlns:app="app.*" ${attrs}>${body}</e:Skin>`);
const mainSkin = skin("SetUpSkin", `
 <app:UIViewFrame id="dragDropUI" skinName="ViewBgWin1Skin"/>
 <e:Image id="bg2" source="com_bg_kuang_xian1" x="158" y="43"
   width="733" height="568" visible="false"/>
 <e:TabBar id="tabBar" x="18" y="50"
   itemRendererSkinName="TradeLineTabSkin">
  <e:layout><e:VerticalLayout gap="-2"/></e:layout>
 </e:TabBar>
 <e:Group id="pageGrp" width="711" height="557"
   x="177" y="56"/>
 <e:Button id="resetButton" label="" x="770" y="567"
   skinName="Btn9Skin"/>
 <app:RuleTipsButton id="helpBtn" x="184" y="577"
   ruleId="4"/>`, `width="909" height="644"`);
const frameSkin = skin("ViewBgWin1Skin", `
 <e:Label id="txt_name" size="24" top="17"
   horizontalCenter="0"/>
 <e:Button id="btn_close" label="" width="60"/>`,
 `width="912" height="646"`);
const tabSkin = skin("TradeLineTabSkin", `
 <e:Image source="tab_01_2"/>
 <e:Image visible.up="false" source="tab_01_1"/>
 <e:Label id="label" text="基  础"/>`,
 `states="up,down"`);
const btnSkin = skin("Btn9Skin", `
 <e:Label id="labelDisplay" text=""/>`);
const checkBoxSkin = skin("SetUpCheckBox", `
 <e:Label id="labelDisplay" size="24" left="44" text=""/>
 <e:CheckBox id="checkBox" skinName="CheckBox2"
   width="37" height="36"/>`,
 `width="37" height="36"`);
const checkBox2Skin = skin("CheckBox2", `
 <e:Image id="iconDisplay" source.up="com_gou_1"
   source.down="com_gou_2"/>`,
 `states="up,down,disabled" currentState="up"
  width="37" height="36"`);
const skins = {
  ViewBgWin1Skin: frameSkin,
  TradeLineTabSkin: tabSkin,
  Btn9Skin: btnSkin,
  SetUpCheckBox: checkBoxSkin,
  CheckBox2: checkBox2Skin,
};
const skinFor = (name) => skins[name] ?? null;
const build = (data, subSkin) => {
  const listItemsFor = settingListItemsFor(data);
  const list = buildDrawList(mainSkin,
    { skinFor, listItemsFor });
  const subList = subSkin
    ? buildDrawList(subSkin,
      { skinFor, listItemsFor }) : null;
  const stats = applySettingSkinData(list, data,
    { subList });
  return { list, stats };
};
const byId = (list, id) => list.items.find(
  (i) => i.id === id);

test("基础页: 页签/标题/勾选/技能勾选/快速标签", () => {
  const store = storeWith({
    [G.Basics]: { 1: 1, 2: 0, 3: 1, 4: 0, 5: 1,
      7: 1, 8: 1, 12: 0, 13: 1 },
  });
  const data = settingSkinData({ store, tables,
    tabIndex: 0, job: 1,
    hasSkill: (id) => id === 6 || id === 8 });
  assert.equal(data.title, "设  置");
  assert.equal(data.resetVisible, true);
  assert.equal(data.helpVisible, false);
  assert.equal(data.bg2Height, 568);
  assert.equal(data.checks.checkBox1.selected,
    true);
  assert.equal(data.checks.checkBox1.label.text,
    "人物显名");
  assert.equal(data.checks.checkBox1.label
    .segments[0].color, "0xf30302");
  // counterAtk key12 未置位, dataObj [8] 错位
  assert.equal(data.checks.counterAtk.selected,
    false);
  assert.equal(data.checks.counterAtk.tips,
    "反击提示说明");
  assert.equal(data.checks.counterAtk.dataObjKey,
    8);
  assert.deepEqual(data.skillChecks.map(
    (s) => [s.skillId, s.key, s.selected]),
    [[6, 8, true], [8, 9, false]]);
  const basicsSkin = skin("SetUpBasicsSkin", `
   <e:Group width="579" height="98" x="24" y="67">
    <app:SetUpCheckBoxEui id="checkBox1"
      skinName="SetUpCheckBox"/>
    <app:SetUpCheckBoxEui id="checkBox2"
      skinName="SetUpCheckBox"/>
    <app:SetUpCheckBoxEui id="checkBox3"
      skinName="SetUpCheckBox"/>
    <app:SetUpCheckBoxEui id="checkBox4"
      skinName="SetUpCheckBox"/>
    <app:SetUpCheckBoxEui id="checkBox5"
      skinName="SetUpCheckBox"/>
    <app:SetUpCheckBoxEui id="autoTask"
      skinName="SetUpCheckBox"/>
    <app:SetUpCheckBoxEui id="counterAtk"
      skinName="SetUpCheckBox"/>
    <app:SetUpCheckBoxEui id="shieldPet"
      skinName="SetUpCheckBox"/>
   </e:Group>
   <e:Group id="skillGroup" x="23" y="220"/>`);
  const { list, stats } = build(data, basicsSkin);
  assert.equal(stats.tabItems, 7);
  assert.equal(stats.checkItems, 8);
  assert.equal(stats.quickLabels, 2);
  assert.equal(stats.skillChecks, 2);
  assert.deepEqual(stats.hostMissing, []);
  const title = list.items.find(
    (i) => i.id === "txt_name");
  assert.equal(title.label.text, "设  置");
  const tab0 = list.items.find((i) =>
    i.tag === "ItemRenderer"
    && i.data?.kind === "settingTab"
    && i.data.index === 0);
  assert.equal(tab0.runtimeData.selected, true);
  const cb1 = byId(list, "checkBox1");
  const icon = list.items.find((i) =>
    i.id === "iconDisplay"
    && i.path.startsWith(`${cb1.path}@`));
  assert.equal(icon.image.source, "com_gou_2");
  const cb2 = byId(list, "checkBox2");
  const icon2 = list.items.find((i) =>
    i.id === "iconDisplay"
    && i.path.startsWith(`${cb2.path}@`));
  assert.equal(icon2.image.source, "com_gou_1");
  const quick = list.items.filter((i) =>
    i.runtimeData?.synthetic
    === "SetUpQuickLabel");
  assert.deepEqual(quick.map((i) => i.label.text),
    ["通用选项", "战士技能"]);
  assert.equal(byId(list, "skillGroup")
    .runtimeData.skillChecks.length, 2);
  assert.ok(settingSkinSignature(data)
    .includes("checkBox1"));
});

test("系统/药品页: 摇杆显隐/滑杆/单选组显隐/输入", () => {
  const store = storeWith({
    [G.System]: { 1: 1, 2: 0, 3: 1, 6: 0, 7: 1,
      11: 1, 12: 0 },
    [G.Drugs]: { 100: 0, 101: 1, 102: 1,
      103: 0, 104: 1, 105: 0, 106: 1,
      1: 70, 2: 0, 3: 40, 4: 0, 21: 55,
      5: 500, 6: 1000, 7: 300, 8: 300,
      9: 200, 10: 5000, 11: 100, 12: 5000,
      22: 800, 23: 300 },
  });
  const sys = settingSkinData({ store, tables,
    tabIndex: 1, isMobile: true });
  assert.equal(sys.bg2Height, 500);
  assert.equal(sys.checks.rocker1.selected,
    false);
  assert.equal(sys.checks.rocker2.selected,
    true);
  assert.equal(sys.checks.rocker1.visible, true);
  assert.equal(sys.groups.rockerImg, true);
  assert.equal(sys.quickLabels.length, 3);
  const sysPc = settingSkinData({ store, tables,
    tabIndex: 1, isMobile: false });
  assert.equal(sysPc.checks.rocker1.selected,
    null);
  assert.equal(sysPc.groups.rockerImg, false);

  const drugs = settingSkinData({ store, tables,
    tabIndex: 3 });
  assert.equal(drugs.helpVisible, true);
  assert.equal(drugs.helpRuleId, 28);
  assert.deepEqual(drugs.groups,
    { percentageGroup: false, hpGroup: true,
      labGroup: false });
  assert.deepEqual(drugs.sliders.map(
    (s) => [s.key, s.value, s.label]),
    [[1, 70, "70%"], [2, 0, "0%"],
     [3, 40, "40%"], [4, 0, "0%"],
     [21, 55, "55%"]]);
  assert.equal(drugs.inputs.edit_hp, "500");
  assert.equal(drugs.inputs.edit_therapy_hp_time,
    "300");
  assert.equal(drugs.checks.hpCheckBox5.selected,
    true);
  const drugsSkin = skin("SetUpDrugsSkin", `
   <e:RadioButton id="percentageBox" x="42" y="23"/>
   <e:Label id="percentageLab" text="按百分比自动吃药"
     x="88" y="29"/>
   <e:RadioButton id="hpbox" x="385" y="23"/>
   <e:Label id="hpLab" text="按血量自动吃药"
     x="435" y="29"/>
   <e:Group id="percentageGroup" x="4" y="99">
    ${[0, 1, 2, 3, 4].map((i) => `
    <e:Group name="group_${i}" width="448"
      x="216" y="${7 + i * 70}">
     <e:HSlider name="hslider" width="309"
       skinName="HSlider1Skin"/>
     <e:Label name="hsLab" text="75%" x="364"/>
    </e:Group>`).join("")}
   </e:Group>
   <e:Group id="hpGroup" x="39" y="97"
     visible="false">
    ${[1, 2, 3, 4, 5].map((i) => `
    <e:CheckBox id="hpCheckBox${i}"
      skinName="CheckBox2"/>`).join("")}
    <e:TextInput id="edit_hp" width="90" x="278"/>
    <e:TextInput id="edit_hp_time" width="90"/>
    <e:TextInput id="edit_mp" width="90"/>
    <e:TextInput id="edit_mp_time" width="90"/>
    <e:TextInput id="edit_moment_hp" width="90"/>
    <e:TextInput id="edit_moment_hp_time"
      width="90"/>
    <e:TextInput id="edit_moment_mp" width="90"/>
    <e:TextInput id="edit_moment_mp_time"
      width="90"/>
    <e:TextInput id="edit_therapy_hp" width="90"/>
    <e:TextInput id="edit_therapy_hp_time"
      width="90"/>
   </e:Group>
   <e:Group id="labGroup" visible="false"/>`);
  skins.HSlider1Skin = skin("HSlider1Skin", `
   <e:Image id="track" width="100%" height="15"
     source="com_latiao_bg"/>
   <e:Image id="thumb" source="com_latiao_yuan"/>`);
  const { list, stats } = build(drugs, drugsSkin);
  assert.equal(stats.sliders, 5);
  assert.equal(stats.inputs, 10);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(byId(list, "percentageGroup")
    .visible, false);
  assert.equal(byId(list, "hpGroup").visible,
    true);
  const hsLab = list.items.find((i) =>
    i.attrs?.name === "hsLab");
  assert.equal(hsLab.label.text, "70%");
  const inputLabels = list.items.filter((i) =>
    i.runtimeData?.synthetic
    === "SetUpInputText");
  assert.equal(inputLabels.length, 10);
  assert.equal(inputLabels[0].label.text, "500");
});

test("物品页: openDay/type 过滤/行奇偶/哨兵紫名/下拉", () => {
  const itemList = [
    { itemId: 65534, itemName: null,
      itemNameKey: "language_CURRENCY_NAME_1",
      idx: 1, openDay: null, type: 9999,
      isSelected1: 1, isSelected2: 0 },
    { itemId: 65533, itemName: null,
      itemNameKey: "language_CURRENCY_NAME_18",
      idx: 2, openDay: null, type: 9999,
      isSelected1: 0, isSelected2: 1 },
    { itemId: 100, itemName: "金创药", idx: 3,
      openDay: 30, type: 1,
      isSelected1: 1, isSelected2: 1 },
    { itemId: 200, itemName: "转生石", idx: 4,
      openDay: null, type: 5,
      isSelected1: 1, isSelected2: 0 },
  ];
  const store = storeWith({
    [G.Items]: { 1: 0, 2: 1, 1000: 0, 1001: 1 },
  }, itemList);
  const data = settingSkinData({ store, tables,
    tabIndex: 2, sectionOpenDay: 10 });
  assert.equal(data.helpRuleId, 27);
  assert.equal(data.dropLabel, "全部");
  assert.deepEqual(data.itemRows.map(
    (r) => [r.listIndex, r.configIdx,
      r.bgSource]),
    [[0, 1, "bg_quyu_1"], [1, 2, "bg_quyu_2"],
     [2, 4, "bg_quyu_1"]]);
  assert.equal(data.itemRows[1].nameColor,
    "0xe705ff");
  assert.equal(data.itemRows[0].nameColor,
    "0xffe005");
  assert.equal(data.checks.pickUpAll.selected,
    false);
  assert.equal(data.checks.tabRed.selected, true);
  const typed = settingSkinData({ store, tables,
    tabIndex: 2, sectionOpenDay: 40,
    itemType: 5 });
  assert.equal(typed.dropLabel, "转生道具");
  assert.deepEqual(typed.itemRows.map(
    (r) => r.itemId), [200]);
  const unknown = settingSkinData({ store,
    tables, tabIndex: 2 });
  assert.equal(unknown.openUnknown, 1);
  assert.equal(unknown.itemRows.length, 3);

  skins.SetUpListItemSkin = skin(
    "SetUpListItemSkin", `
   <e:Image id="bg" width="725" height="45"
     source="bg_quyu_1"/>
   <e:Label id="txt_name" text="" x="23" y="14"/>
   <e:CheckBox id="check_pick_up" x="381" y="4"
     skinName="CheckBox2"/>
   <e:CheckBox id="check_marked_red" x="621"
     y="4" skinName="CheckBox2"/>`,
    `width="725" height="45"`);
  const itemSkin = skin("SetUpItemSkin", `
   <e:Button id="dropDownBtn" label="" x="474"
     y="511" skinName="Btn9Skin"/>
   <e:Image id="dropDownImage" source="com_ljt_2"
     visible="false"/>
   <e:CheckBox id="pickUp" x="381" y="14"
     skinName="CheckBox2" visible="false"/>
   <e:CheckBox id="tabRed" x="621" y="16"
     skinName="CheckBox2" visible="false"/>
   <e:CheckBox id="pickUpAll" x="43" y="514"
     skinName="CheckBox2"/>
   <e:CheckBox id="tabRedAll" x="262" y="514"
     skinName="CheckBox2"/>
   <e:Group id="list" width="725" height="434"
     x="2" y="63">
    <e:List name="list" x="0" y="0">
     <e:layout><e:VerticalLayout gap="1"/></e:layout>
    </e:List>
   </e:Group>
   <e:Group id="dropDownGroup" visible="false">
    <e:List id="dropDownList"
      itemRendererSkinName="Btn9Skin"/>
   </e:Group>`);
  const { list, stats } = build(data, itemSkin);
  assert.equal(stats.itemItems, 3);
  assert.equal(stats.dropItems, 3);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(byId(list, "pickUp").visible,
    false);
  const quick = list.items.filter((i) =>
    i.runtimeData?.synthetic
    === "SetUpQuickLabel");
  assert.deepEqual(quick.map((i) => i.label.text),
    ["自动捡取", "物品标红", "全部自动捡取",
     "全部物品标红", "物品名称"]);
  // pickUp 本体隐但快速标签显
  assert.equal(quick[0].effectiveVisible, true);
  const row1 = list.items.find((i) =>
    i.tag === "ItemRenderer"
    && i.data?.kind === "settingItem"
    && i.data.listIndex === 1);
  const bg = list.items.find((i) => i.id === "bg"
    && i.path.startsWith(`${row1.path}@`));
  assert.equal(bg.image.source, "bg_quyu_2");
});

test("保护/挂机页: 下拉恒显技能/自动修正透出/道士重排", () => {
  const store = storeWith({
    [G.Protection]: { 13: 300, 14: 58, 15: 200,
      16: 55, 1: 1, 2: 0 },
    [G.AI]: { 1: 1, 2: 0, 3: 0, 4: 1, 5: 1,
      6: 1, 7: 1, 9: 0, 14: 1, 19: 50 },
  });
  const protect = settingSkinData({ store,
    tables, tabIndex: 4 });
  assert.equal(protect.helpRuleId, 29);
  assert.deepEqual(protect.drops.hp1Drop,
    { skillId: 55, label: "回城",
      icon: "skillicon_ty2", stored: 58 });
  assert.deepEqual(protect.drops.hp2Drop,
    { skillId: 58, label: "随机",
      icon: "skillicon_ty5", stored: 55 });
  assert.deepEqual(protect.autoFix, [
    { group: G.Protection, key: 14, value: 55,
      send: "17/5" },
    { group: G.Protection, key: 16, value: 58,
      send: "17/5" }]);
  assert.equal(protect.inputs.hp1Input, "300");

  const ai = settingSkinData({ store, tables,
    tabIndex: 5, job: 3,
    hasSkill: (id) => id === 33 });
  assert.equal(ai.helpVisible, false);
  assert.deepEqual(ai.groups,
    { jobGrp1: false, jobGrp2: true,
      jobGrp3: false, cureGrp: false,
      petGrp: true, isAutoReleaseArr2: false });
  assert.deepEqual(ai.taoistArr.map((e) => e.id),
    ["isAutoRelease2", "isPoison", "ltItem2",
     "isAutoHemophagy2", "petGrp",
     "isAutoMaxHp2", "notPickItem2",
     "pickItem2"]);
  assert.deepEqual(ai.taoistArr.map((e) => e.y),
    [18, 78, 138, 198, 258, 318, 378, 438]);
  // DotPick/Pick 皆假: pick 置真+autoFix 布尔
  assert.equal(ai.checks.pickItem2.selected,
    true);
  assert.deepEqual(ai.autoFix,
    [{ group: G.AI, key: 3, value: true,
       send: "17/4" }]);
  assert.equal(ai.inputs.hpInput, "50");
  const aiNoSkill = settingSkinData({ store,
    tables, tabIndex: 5, job: 3,
    hasSkill: () => false });
  assert.equal(aiNoSkill.taoistArr.length, 7);
  const aiUnknown = settingSkinData({ store,
    tables, tabIndex: 5 });
  assert.equal(aiUnknown.jobUnknown, 1);
});

test("回收页: 组行/ShowLimit/VipLV 遮罩/智能回收特权态", () => {
  const store = storeWith({
    [G.Basics]: { 11: 1 },
    [G.Recycle]: { 0: true, 1: false,
      36: true },
  });
  const data = settingSkinData({ store, tables,
    tabIndex: 6, vipLv: 1, recoverState: 1,
    checkOpen: (limit) => limit.level <= 80 });
  assert.equal(data.resetVisible, false);
  assert.equal(data.helpVisible, true);
  assert.equal(data.helpRuleId, 71);
  assert.equal(data.checks.smartRecycle.label
    .text, "智能回收");
  assert.equal(data.checks.smartRecycle.selected,
    true);
  assert.equal(data.checks.smartRecycle
    .rectVisible, false);
  assert.equal(data.recycleGroups.length, 2);
  // ShowLimit level90 > 80 行被滤
  assert.deepEqual(data.recycleGroups[0].rows
    .map((r) => r.optionid), [1]);
  assert.equal(data.recycleGroups[0].title,
    "装备回收");
  assert.equal(data.recycleGroups[1].rows[0]
    .rectVisible, true);
  assert.equal(data.recycleGroups[1].rows[0]
    .selected, true);
  const noPriv = settingSkinData({ store, tables,
    tabIndex: 6, recoverState: 0 });
  assert.equal(noPriv.checks.smartRecycle
    .selected, null);
  assert.equal(noPriv.checks.smartRecycle
    .rectVisible, true);
  assert.equal(noPriv.openUnknown, 1);
  assert.equal(noPriv.vipUnknown, 1);

  skins.SetUpRecycleItemSkin = skin(
    "SetUpRecycleItemSkin", `
   <e:Label id="title" text="回收选项" y="3"/>
   <e:List id="boxList" width="688" y="29"
     itemRendererSkinName="SetUpRecycleItemCheckBoxSkin">
    <e:layout><e:TileLayout
      requestedColumnCount="4"
      horizontalGap="22" verticalGap="3"/>
    </e:layout>
   </e:List>`);
  skins.SetUpRecycleItemCheckBoxSkin = skin(
    "SetUpRecycleItemCheckBoxSkin", `
   <app:SetUpCheckBoxEui id="box"
     skinName="SetUpCheckBox"/>
   <e:Rect id="rect" width="55" height="55"
     fillAlpha="0" x="-10" y="-10"/>`,
    `width="147" height="36"`);
  const recycleSkin = skin("SetUpRecycleSkin", `
   <e:Label text="特权" x="25" y="23"/>
   <app:SetUpCheckBoxEui id="smartRecycle"
     x="95" y="17" skinName="SetUpCheckBox"/>
   <e:Rect id="rect" width="38" height="38"
     x="92" y="16" fillAlpha="0"/>
   <e:Group id="defaultGrp" width="677" x="24"
     y="65" height="436">
    <e:Scroller id="boxScroller" left="0"
      right="0" top="0" bottom="0"
      scrollPolicyH="off">
     <e:List id="boxList"
       itemRendererSkinName="SetUpRecycleItemSkin">
      <e:layout><e:VerticalLayout gap="3"/>
      </e:layout>
     </e:List>
    </e:Scroller>
   </e:Group>
   <e:Button id="recycle" label="一键回收"
     x="291" y="514" skinName="Btn9Skin"/>
   <e:Group id="effGrp" x="338" y="533">
    <e:Group id="clseGroup" width="35"
      height="35" visible="false"/>
   </e:Group>`, `width="701" height="555"`);
  const { list, stats } = build(data,
    recycleSkin);
  assert.equal(stats.recycleGroups, 2);
  assert.equal(stats.recycleChecks, 2);
  assert.deepEqual(stats.hostMissing, []);
  const titles = list.items.filter((i) =>
    i.id === "title").map((i) => i.label.text);
  assert.deepEqual(titles,
    ["装备回收", "材料及药品"]);
  const boxes = list.items.filter((i) =>
    i.id === "box");
  assert.equal(boxes.length, 2);
  assert.equal(byId(list, "effGrp").visible,
    false);
  // 空数据: 无 store/tables 不崩, 页签仍展开
  const empty = settingSkinData({});
  assert.equal(empty.loaded, false);
  assert.equal(empty.tabs.length, 7);
  assert.equal(empty.unassigned, 5);
});
