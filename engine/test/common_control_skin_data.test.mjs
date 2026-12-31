// common 其余控件小皮肤组
// 七皮肤 1:1 数据赋值测试:
// 宿主 params 喂状态机, 仿
// 真实皮肤结构核 apply; 真实
// 资源核对走 tools/check_skin
// _view commoncontrol=sample
// [0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  COMMON_CONTROL_SKINS,
  commonControlSkinData,
  commonControlListItemsFor,
  applyCommonControlSkinData,
  commonControlSkinSignature,
} from "../src/common_control_skin_data.mjs";

test("空态未赋值: CheckBox2 up 态, 七皮肤 refs 照录", () => {
  const d = commonControlSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.skinName, "CheckBox2");
  assert.equal(d.host, "eui.CheckBox");
  assert.equal(d.currentState, "up");
  assert.equal(d.parts.iconDisplay.source,
    "com_gou_1");
  assert.equal(d.unassigned, 1);
  assert.equal(
    Object.keys(COMMON_CONTROL_SKINS).length,
    7);
  assert.equal(
    COMMON_CONTROL_SKINS.CheckBox2.refs, 19);
  assert.equal(
    COMMON_CONTROL_SKINS.CheckBox3.refs, 5);
  assert.equal(
    COMMON_CONTROL_SKINS.HSlider1Skin.refs,
    5);
  assert.equal(
    COMMON_CONTROL_SKINS.SelectInputSkin.refs,
    3);
  assert.equal(
    COMMON_CONTROL_SKINS.moneyPanelSkin.refs,
    9);
  assert.equal(
    COMMON_CONTROL_SKINS.moneyPanelSkin.jsRefs,
    1);
  assert.equal(
    COMMON_CONTROL_SKINS.ActWleFareTabSkin.refs,
    1);
  assert.equal(
    COMMON_CONTROL_SKINS.MonsterTalkSkin.refs,
    0);
  assert.equal(
    COMMON_CONTROL_SKINS.MonsterTalkSkin.jsRefs,
    1);
  assert.equal(
    COMMON_CONTROL_SKINS.CheckBox3.width, 25);
});

test("CheckBox selected/enabled 切态换图, label 无部件永不显", () => {
  const on = commonControlSkinData({
    event: "setSelected",
    params: { value: true,
      label: "CheckBox" } });
  assert.equal(on.currentState, "down");
  assert.equal(on.parts.iconDisplay.source,
    "com_gou_2");
  assert.equal(on.label, "CheckBox");
  assert.equal(on.parts.labelDisplay,
    undefined);
  assert.equal(on.unassigned, 0);
  const dis = commonControlSkinData({
    skin: "CheckBox3",
    event: "setEnabled",
    params: { value: false },
    prev: commonControlSkinData({
      skin: "CheckBox3",
      event: "setSelected",
      params: { value: false } }) });
  assert.equal(dis.currentState, "disabled");
  assert.equal(dis.parts.iconDisplay.source,
    "forge_gou2");
  const off = commonControlSkinData({
    skin: "CheckBox3",
    event: "setSelected",
    params: { value: false } });
  assert.equal(off.parts.iconDisplay.source,
    "forge_gou1");
});

test("ComHSlider HsValue 标签取整滑杆存原值, changeEnd 才派发", () => {
  const ranged = commonControlSkinData({
    skin: "HSlider1Skin",
    event: "setRange",
    params: { minimum: 0, maximum: 100,
      type: 21 } });
  const d = commonControlSkinData({
    skin: "HSlider1Skin",
    event: "HsValue",
    params: { value: 70.9 },
    prev: ranged });
  assert.equal(d.hsLabel, "70%");
  assert.equal(d.value, 70.9);
  assert.ok(Math.abs(d.percent - 0.709)
    < 1e-9);
  assert.equal(d.effects.includes(
    "dispatch:SET_HSLIDER:21:70.9"), false);
  const end = commonControlSkinData({
    skin: "HSlider1Skin",
    event: "onChangeEnd",
    params: { value: 40.5 },
    prev: d });
  assert.equal(end.hsLabel, "40%");
  assert.ok(end.effects.includes(
    "dispatch:SET_HSLIDER:21:40.5"));
  const chg = commonControlSkinData({
    skin: "HSlider1Skin",
    event: "onChange",
    params: { value: 33.3 },
    prev: end });
  assert.equal(chg.hsLabel, "33.3%");
  const dead = commonControlSkinData({
    skin: "HSlider1Skin",
    event: "destory", prev: chg });
  assert.ok(dead.effects.includes(
    "poolReturnContainer"));
  assert.equal(dead.value, 33.3);
});

test("ComHSlider 容器空 HsValue 抛错, 同 min/max percent NaN", () => {
  const base = commonControlSkinData({
    skin: "HSlider1Skin" });
  base.container = false;
  const d = commonControlSkinData({
    skin: "HSlider1Skin",
    event: "HsValue",
    params: { value: 10 }, prev: base });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "hsLabMissing");
  const nan = commonControlSkinData({
    skin: "HSlider1Skin",
    event: "setRange",
    params: { minimum: 5, maximum: 5 } });
  assert.ok(Number.isNaN(nan.percent));
});

test("SelectInput dataProvider/itemRenderer/direction 宽松等", () => {
  const empty = commonControlSkinData({
    skin: "SelectInputSkin" });
  assert.equal(empty.hostVisible, false);
  assert.equal(empty.groupBottom, 0);
  assert.equal(empty.unassigned, 3);
  const d = commonControlSkinData({
    skin: "SelectInputSkin",
    event: "dataProvider",
    params: { value: ["综合", "行会"] },
    prev: commonControlSkinData({
      skin: "SelectInputSkin",
      event: "itemRenderer",
      params: { value: "ChatSelectItem" } }) });
  assert.equal(d.itemRendererSkinName,
    "MainSelectItem");
  assert.deepEqual(d.dataProvider,
    ["综合", "行会"]);
  const items = commonControlListItemsFor(d)(
    { attrs: { id: "list" } });
  assert.equal(items.length, 2);
  assert.equal(items[1].label, "行会");
  const dir = commonControlSkinData({
    skin: "SelectInputSkin",
    event: "direction",
    params: { value: "2" }, prev: d });
  assert.equal(dir.groupTop, 0);
  assert.equal(dir.groupBottom, null);
  const dir2 = commonControlSkinData({
    skin: "SelectInputSkin",
    event: "direction",
    params: { value: 1 }, prev: dir });
  assert.equal(dir2.groupTop, null);
  assert.equal(dir2.groupBottom, 0);
});

test("SelectInput show/hide/itemTap/close 残留照录", () => {
  let d = commonControlSkinData({
    skin: "SelectInputSkin",
    event: "dataProvider",
    params: { value: ["综合"] } });
  d = commonControlSkinData({
    skin: "SelectInputSkin",
    event: "setClickFunction",
    params: { value: true }, prev: d });
  d = commonControlSkinData({
    skin: "SelectInputSkin",
    event: "showView", prev: d });
  assert.equal(d.hostVisible, true);
  assert.ok(d.effects.includes(
    "enterFrameThenStageTap"));
  d = commonControlSkinData({
    skin: "SelectInputSkin",
    event: "onClikcItem", prev: d });
  assert.equal(d.hostVisible, false);
  assert.ok(d.effects.includes(
    "clickFunction(item)"));
  d = commonControlSkinData({
    skin: "SelectInputSkin",
    event: "closeSelect", prev: d });
  assert.equal(d.clickFunction, false);
  assert.deepEqual(d.dataProvider, ["综合"]);
  const bg = commonControlSkinData({
    skin: "SelectInputSkin",
    event: "setBg",
    params: { value: "bg_x",
      scale9Grid: "1,2,3,4" } });
  assert.equal(bg.parts.bg.source, "bg_x");
});

test("moneyPanel setData 按行 id 查 iconArr, 行缺残留", () => {
  const d = commonControlSkinData({
    skin: "moneyPanelSkin",
    event: "setData",
    params: { value: 2, hover: true,
      row: { id: 2, icon: "x",
        description: "绑定金币" } } });
  assert.equal(d.parts.icon.source,
    "icon_bangding");
  assert.equal(d.introduction, "绑定金币");
  assert.equal(d.hoverListeners, 1);
  const again = commonControlSkinData({
    skin: "moneyPanelSkin",
    event: "setData",
    params: { value: 9, hover: true,
      row: { id: 9, icon: 123,
        description: "翅膀" } },
    prev: d });
  assert.equal(again.parts.icon.source, "123");
  assert.equal(again.hoverListeners, 2);
  const miss = commonControlSkinData({
    skin: "moneyPanelSkin",
    event: "setData",
    params: { value: 1, row: null },
    prev: again });
  assert.equal(miss.parts.icon.source, "123");
  assert.ok(miss.effects.includes(
    "rowMissingSkipResidual"));
  const oob = commonControlSkinData({
    skin: "moneyPanelSkin",
    event: "setData",
    params: { value: 1,
      row: { id: 9, icon: "y",
        description: "z" } } });
  assert.equal(oob.parts.icon.source, null);
});

test("moneyPanel setCount 富文本原文, moneyMove 悬停 tips", () => {
  let d = commonControlSkinData({
    skin: "moneyPanelSkin",
    event: "setData",
    params: { value: 4,
      row: { id: 4, icon: "x",
        description: "元宝" } } });
  d = commonControlSkinData({
    skin: "moneyPanelSkin",
    event: "setCount",
    params: { value: "|C:0x28ee01&T:100|" },
    prev: d });
  assert.equal(d.parts.count.text,
    "|C:0x28ee01&T:100|");
  assert.equal(d.unassigned, 0);
  const over = commonControlSkinData({
    skin: "moneyPanelSkin",
    event: "moneyMove",
    params: { type: "over" }, prev: d });
  assert.ok(over.effects.includes(
    "openTips:TIPS_MONEY"));
  const out = commonControlSkinData({
    skin: "moneyPanelSkin",
    event: "moneyMove",
    params: { type: "out" }, prev: over });
  assert.ok(out.effects.includes("closeTips"));
  const rm = commonControlSkinData({
    skin: "moneyPanelSkin",
    event: "removeEvent", prev: out });
  assert.equal(rm.introduction, "元宝");
});

test("ActTab dataChanged/redPoint/down 态盖层隐, data 空抛错", () => {
  let d = commonControlSkinData({
    skin: "ActWleFareTabSkin",
    event: "dataChanged",
    params: { data: { tabName: "累积3天",
      signNum: 3 } } });
  assert.equal(d.parts.labelDisplay.text,
    "累积3天");
  assert.equal(d.signData.signNum, 3);
  d = commonControlSkinData({
    skin: "ActWleFareTabSkin",
    event: "setRedPoint",
    params: { value: true }, prev: d });
  assert.equal(d.parts.redPoint.visible, true);
  assert.equal(d.redDots, 1);
  d = commonControlSkinData({
    skin: "ActWleFareTabSkin",
    event: "setTabState",
    params: { value: "down" }, prev: d });
  assert.equal(d.currentState, "down");
  const bad = commonControlSkinData({
    skin: "ActWleFareTabSkin",
    event: "dataChanged",
    params: { data: null }, prev: d });
  assert.equal(bad.threw, true);
  assert.equal(bad.signData, null);
  assert.equal(bad.parts.labelDisplay.text,
    "累积3天");
  const skin = parseExmlSkin(
    `<e:Skin class="ActWleFareTabSkin"
      states="up,down" width="90" height="32"
      xmlns:e="http://ns.egret.com/eui"
      xmlns:app="app.*">
      <e:Image source="flqd_tab1"/>
      <e:Label id="labelDisplay" text="累积2天"/>
      <e:Image source="flqd_tab2"
        visible.down="false"/>
      <app:RedDotControl id="redPoint"
        visible="false"/>
    </e:Skin>`);
  const list = buildDrawList(skin, {});
  const stats = applyCommonControlSkinData(
    list, d, {});
  assert.deepEqual(stats.hostMissing, []);
  const cover = list.items.find(
    (i) => (i.image?.source ?? i.source)
      === "flqd_tab2");
  assert.equal(cover.visible, false);
  const label = list.items.find(
    (i) => i.id === "labelDisplay");
  assert.equal(label.label.text, "累积3天");
});

test("MonsterTalk open 缺参照赋/定时不重置, apply+签名", () => {
  let d = commonControlSkinData({
    skin: "MonsterTalkSkin",
    event: "openTalk",
    params: { text: "小心前方", x: 100,
      y: 200 } });
  assert.equal(d.hostVisible, true);
  assert.equal(d.touchEnabled, false);
  assert.equal(d.parts.txtDesc.text, "小心前方");
  assert.ok(d.effects.includes("timer:8000x1"));
  d = commonControlSkinData({
    skin: "MonsterTalkSkin",
    event: "openTalk",
    params: { text: "第二句" }, prev: d });
  assert.equal(d.x, undefined);
  assert.ok(d.effects.includes(
    "timerNotReset"));
  const closed = commonControlSkinData({
    skin: "MonsterTalkSkin",
    event: "closeTalk", prev: d });
  assert.equal(closed.hostVisible, false);
  assert.equal(closed.parts.txtDesc.text,
    "第二句");
  const skin = parseExmlSkin(
    `<e:Skin class="CheckBox2"
      states="up,down,disabled"
      currentState="up" width="37" height="36"
      xmlns:e="http://ns.egret.com/eui">
      <e:Group height="50" width="50"
        verticalCenter="0"
        horizontalCenter="0"/>
      <e:Image id="iconDisplay"
        source.up="com_gou_1"
        source.down="com_gou_2"
        source.disabled="com_gou_2"
        left="0" verticalCenter="0"/>
    </e:Skin>`);
  const list = buildDrawList(skin, {});
  const on = commonControlSkinData({
    event: "setSelected",
    params: { value: true } });
  const stats = applyCommonControlSkinData(
    list, on, {});
  assert.deepEqual(stats.hostMissing, []);
  const icon = list.items.find(
    (i) => i.id === "iconDisplay");
  assert.equal(icon.source, "com_gou_2");
  assert.equal(icon.runtimeData.currentState,
    "down");
  assert.notEqual(
    commonControlSkinSignature(on),
    commonControlSkinSignature(
      commonControlSkinData({})));
});
