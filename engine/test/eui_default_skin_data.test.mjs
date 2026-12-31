// eui_skins 根目录默认主题小皮肤组十皮肤
// 1:1 数据赋值测试: 宿主
// params 喂状态机, 仿真实皮肤
// 结构核 apply; 真实资源核对
// 走 tools/check_skin_view
// euidefault=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  EUI_DEFAULT_SKINS,
  euiDefaultSkinData,
  euiDefaultListItemsFor,
  applyEuiDefaultSkinData,
  euiDefaultSkinSignature,
} from "../src/eui_default_skin_data.mjs";

test("空态未赋值: ButtonSkin up 态, 十皮肤 refs/主题照录", () => {
  const d = euiDefaultSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.skinName, "ButtonSkin");
  assert.equal(d.host, "eui.Button");
  assert.equal(d.currentState, "up");
  assert.equal(d.unassigned, 2);
  assert.equal(
    Object.keys(EUI_DEFAULT_SKINS).length, 10);
  assert.equal(EUI_DEFAULT_SKINS.ButtonSkin.refs, 18);
  assert.equal(
    EUI_DEFAULT_SKINS["skins.HScrollBarSkin"].refs, 0);
  assert.equal(
    EUI_DEFAULT_SKINS.ProgressBarSkin.refs, 1);
  assert.equal(
    EUI_DEFAULT_SKINS.ProgressBarSkin1.refs, 0);
  assert.equal(
    EUI_DEFAULT_SKINS["skins.RadioButtonSkin"].refs, 2);
  assert.equal(
    EUI_DEFAULT_SKINS["skins.ScrollerSkin"].refs, 2);
  assert.equal(
    EUI_DEFAULT_SKINS["skins.ScrollerSkin1"].refs, 2);
  assert.equal(EUI_DEFAULT_SKINS.TextInputSkin.refs, 4);
  assert.equal(
    EUI_DEFAULT_SKINS["skins.VScrollBarSkin"].refs, 0);
  assert.equal(
    EUI_DEFAULT_SKINS["skins.VScrollBarSkin1"].refs, 1);
  assert.equal(
    EUI_DEFAULT_SKINS.ButtonSkin.themeDefault, true);
  assert.equal(
    EUI_DEFAULT_SKINS.ProgressBarSkin1.themeDefault,
    false);
  assert.equal(
    EUI_DEFAULT_SKINS["skins.ScrollerSkin1"]
      .themeDefault, false);
});

test("Button label/icon 双部件, 三态无视觉差异", () => {
  let d = euiDefaultSkinData({
    event: "setLabel",
    params: { value: "确定" } });
  assert.equal(d.parts.labelDisplay.text, "确定");
  d = euiDefaultSkinData({
    event: "setIcon",
    params: { value: "get_jj2" }, prev: d });
  assert.equal(d.parts.iconDisplay.source, "get_jj2");
  assert.equal(d.unassigned, 0);
  d = euiDefaultSkinData({
    event: "setState",
    params: { value: "down" }, prev: d });
  assert.equal(d.currentState, "down");
  assert.ok(d.effects.includes("stateNoVisualDiff"));
});

test("Radio selected 六态, 标签只 upAndSelected 隐", () => {
  let d = euiDefaultSkinData({
    skin: "skins.RadioButtonSkin",
    event: "setSelected",
    params: { selected: true, label: "自动" } });
  assert.equal(d.currentState, "upAndSelected");
  assert.equal(d.dotVisible, true);
  assert.equal(d.parts.labelDisplay.text, "自动");
  assert.equal(d.parts.labelDisplay.visible, false);
  d = euiDefaultSkinData({
    skin: "skins.RadioButtonSkin",
    event: "setSelected",
    params: { selected: true, down: true },
    prev: d });
  assert.equal(d.currentState, "downAndSelected");
  assert.equal(d.parts.labelDisplay.visible, true);
  d = euiDefaultSkinData({
    skin: "skins.RadioButtonSkin",
    event: "setSelected",
    params: { selected: false, enabled: false },
    prev: d });
  assert.equal(d.currentState, "disabled");
  assert.equal(d.dotVisible, false);
});

test("Radio icon 无 iconDisplay 只存值", () => {
  const d = euiDefaultSkinData({
    skin: "skins.RadioButtonSkin",
    event: "setIcon",
    params: { value: "x" } });
  assert.equal(d.icon, "x");
  assert.ok(d.effects.includes("iconStoredNoPart"));
});

test("ProgressBar/1 setValue 标签公式与 thumb", () => {
  const d = euiDefaultSkinData({
    skin: "ProgressBarSkin",
    event: "setValue",
    params: { value: 58, maximum: 199 } });
  assert.equal(d.labelText, "58 / 199");
  assert.equal(d.parts.labelDisplay.text, "58 / 199");
  assert.equal(d.parts.thumb.source, "thumb_pb");
  assert.equal(d.unassigned, 0);
  const d1 = euiDefaultSkinData({
    skin: "ProgressBarSkin1",
    event: "setValue",
    params: { value: 1, maximum: 4 } });
  assert.equal(d1.percent, 0.25);
  assert.equal(d1.parts.thumb.source,
    "guild_json.guild_jingyantiao");
});

test("TextInput prompt 四态与 disabled 红字", () => {
  let d = euiDefaultSkinData({
    skin: "TextInputSkin",
    event: "setText",
    params: { text: "", prompt: "请输入" } });
  assert.equal(d.currentState, "normalWithPrompt");
  assert.equal(d.parts.promptDisplay.visible, true);
  assert.equal(d.parts.promptDisplay.text, "请输入");
  d = euiDefaultSkinData({
    skin: "TextInputSkin",
    event: "setText",
    params: { focused: true }, prev: d });
  assert.equal(d.currentState, "normal");
  assert.equal(d.parts.promptDisplay.visible, false);
  d = euiDefaultSkinData({
    skin: "TextInputSkin",
    event: "setText",
    params: { focused: false, enabled: false },
    prev: d });
  assert.equal(d.currentState, "disabledWithPrompt");
  assert.equal(d.textColor, 0xe50000);
  d = euiDefaultSkinData({
    skin: "TextInputSkin",
    event: "setText",
    params: { text: "abc" }, prev: d });
  assert.equal(d.currentState, "disabled");
  assert.equal(d.parts.textDisplay.text, "abc");
});

test("Scroller 溢出显隐, Scroller1 竖条恒显", () => {
  const d = euiDefaultSkinData({
    skin: "skins.ScrollerSkin",
    event: "scroll",
    params: { viewportW: 100, viewportH: 100,
      contentW: 100, contentH: 300 } });
  assert.equal(d.hBarVisible, false);
  assert.equal(d.vBarVisible, true);
  assert.equal(
    d.parts.horizontalScrollBar.visible, false);
  assert.ok(d.effects.includes("vBarRightMinus8"));
  const d1 = euiDefaultSkinData({
    skin: "skins.ScrollerSkin1",
    event: "scroll",
    params: { viewportW: 100, viewportH: 100,
      contentW: 50, contentH: 50 } });
  assert.equal(d1.hBarVisible, false);
  assert.equal(d1.vBarVisible, true);
});

test("ScrollBar thumb 比例, H/V/V1 部件源照录", () => {
  const d = euiDefaultSkinData({
    skin: "skins.VScrollBarSkin",
    event: "thumb",
    params: { viewport: 100, content: 400,
      scroll: 150 } });
  assert.equal(d.thumbFraction, 0.25);
  assert.equal(d.thumbPercent, 0.5);
  assert.equal(d.parts.thumb.source, "m_lst_dian");
  assert.equal(d.unassigned, 0);
  const h = euiDefaultSkinData({
    skin: "skins.HScrollBarSkin",
    event: "thumb",
    params: { viewport: 50, content: 50,
      scroll: 0 } });
  assert.equal(h.thumbFraction, 1);
  assert.equal(h.thumbPercent, 0);
  assert.equal(h.parts.thumb.source, "bag_17");
  const v1 = euiDefaultSkinData({
    skin: "skins.VScrollBarSkin1" });
  assert.equal(v1.parts.thumb.source,
    "shuxinghuadong_2");
  assert.equal(v1.unassigned, 1);
});

test("未知事件 pending, 缺宿主部件显形", () => {
  const d = euiDefaultSkinData({
    skin: "TextInputSkin",
    event: "bogus", params: {} });
  assert.equal(d.branch, "unknownHostEvent");
  assert.ok(d.pendingSegments.includes(
    "unknownHostEvent"));
  const noPrompt = euiDefaultSkinData({
    skin: "TextInputSkin",
    event: "setText",
    params: { text: "", prompt: "x" },
    hosts: { promptDisplay: false } });
  assert.ok(noPrompt.effects.includes(
    "promptStoredNoPart"));
});

test("apply+签名+无 List: Radio 仿真实结构", () => {
  const skin = parseExmlSkin(
    `<e:Skin class="skins.RadioButtonSkin"
      states="up,down,disabled,upAndSelected,downAndSelected,disabledAndSelected"
      xmlns:e="http://ns.egret.com/eui">
      <e:Group width="100%" height="100%">
        <e:Image source="com_yuan_kong"/>
        <e:Image source="com_yuan_hong"
          visible.up="false"/>
        <e:Label id="labelDisplay" text=""
          visible.upAndSelected="false"/>
      </e:Group>
    </e:Skin>`);
  const list = buildDrawList(skin, {});
  const d = euiDefaultSkinData({
    skin: "skins.RadioButtonSkin",
    event: "setSelected",
    params: { selected: true, label: "自动" } });
  const stats = applyEuiDefaultSkinData(list, d, {});
  assert.deepEqual(stats.hostMissing, []);
  const part = list.items.find(
    (i) => i.id === "labelDisplay");
  assert.equal(part.label.text, "自动");
  assert.equal(part.visible, false);
  assert.equal(euiDefaultListItemsFor(d)({}), null);
  assert.notEqual(euiDefaultSkinSignature(d),
    euiDefaultSkinSignature(
      euiDefaultSkinData({})));
});
