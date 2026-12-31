// web 根目录小皮肤组十二皮肤
// 1:1 数据赋值测试: 宿主
// params 喂状态机, 仿真实皮肤
// 结构核 apply; 真实资源核对
// 走 tools/check_skin_view
// rootskin=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  ROOT_SKINS,
  rootSkinData,
  rootListItemsFor,
  applyRootSkinData,
  rootSkinSignature,
} from "../src/root_skin_data.mjs";

test("空态未赋值: Btn0Skin up 态, 十二皮肤 refs 照录", () => {
  const d = rootSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.skinName, "Btn0Skin");
  assert.equal(d.host, "eui.Button");
  assert.equal(d.currentState, "up");
  assert.equal(d.parts.iconDisplay.source, "");
  assert.equal(d.unassigned, 1);
  assert.equal(
    Object.keys(ROOT_SKINS).length, 12);
  assert.equal(ROOT_SKINS.Btn0Skin.refs, 77);
  assert.equal(ROOT_SKINS.Btn11Skin.refs, 9);
  assert.equal(ROOT_SKINS.Btn23Skin.refs, 10);
  assert.equal(
    ROOT_SKINS.GameFightSceneSkin.jsRefs, 1);
  assert.equal(ROOT_SKINS.UIView2Skin.refs, 0);
  assert.equal(ROOT_SKINS.UIView2Skin.host, null);
  assert.equal(ROOT_SKINS.bloodBarSkin.jsRefs, 1);
  assert.equal(ROOT_SKINS.bloodBarSkin2.refs, 6);
  assert.equal(ROOT_SKINS.bloodBarSkin3.refs, 2);
  assert.equal(ROOT_SKINS.bloodBarSkin4.refs, 1);
  assert.equal(ROOT_SKINS.bloodBarSkin5.refs, 1);
  assert.equal(ROOT_SKINS.bloodBarSkin6.refs, 1);
  assert.equal(ROOT_SKINS.bloodyelskin.refs, 0);
  assert.equal(ROOT_SKINS.bloodyelskin.jsRefs, 0);
});

test("Btn0 icon 落 iconDisplay, label 无部件永不显", () => {
  let d = rootSkinData({
    event: "setIcon",
    params: { value: "get_jj2" } });
  assert.equal(d.parts.iconDisplay.source,
    "get_jj2");
  assert.equal(d.unassigned, 0);
  d = rootSkinData({
    event: "setLabel",
    params: { value: "Button" }, prev: d });
  assert.equal(d.label, "Button");
  assert.ok(d.effects.includes(
    "labelStoredNoPart"));
  d = rootSkinData({
    event: "setState",
    params: { value: "disabled" }, prev: d });
  assert.equal(d.effectiveState, "disabled");
});

test("Btn11 label 落部件, icon 无部件只存值", () => {
  let d = rootSkinData({
    skin: "Btn11Skin",
    event: "setLabel",
    params: { value: "发送" } });
  assert.equal(d.parts.labelDisplay.text, "发送");
  d = rootSkinData({
    skin: "Btn11Skin",
    event: "setIcon",
    params: { value: "x" }, prev: d });
  assert.equal(d.icon, "x");
  assert.ok(d.effects.includes(
    "iconStoredNoPart"));
});

test("Btn23 selected 手动切态, 选中框部件显隐", () => {
  let d = rootSkinData({
    skin: "Btn23Skin",
    event: "setIcon",
    params: { value: "login_zs_2" } });
  assert.equal(d.parts.iconDisplay.source,
    "login_zs_2");
  d = rootSkinData({
    skin: "Btn23Skin",
    event: "setState",
    params: { value: "selected" }, prev: d });
  assert.equal(d.parts.selected.visible, true);
  assert.ok(d.effects.some((e) =>
    e.startsWith("iconSelectedSource:")));
  d = rootSkinData({
    skin: "Btn23Skin",
    event: "setState",
    params: { value: "up" }, prev: d });
  assert.equal(d.parts.selected.visible, false);
});

test("CreateRole updateRole gameMode1 借 label 与 selected 图", () => {
  const d = rootSkinData({
    skin: "Btn23Skin",
    event: "selectJob",
    params: { gameMode: 1,
      borrowLabel: "战士" } });
  assert.equal(d.currentState, "selected");
  assert.equal(d.parts.selected.source,
    "login_zs_1");
  assert.equal(d.parts.labelDisplay.text, "战士");
  assert.ok(d.effects.includes(
    "job1job3Hidden"));
  const normal = rootSkinData({
    skin: "Btn23Skin",
    event: "selectJob",
    params: { gameMode: 0 } });
  assert.equal(normal.parts.selected.source, "");
  assert.equal(normal.parts.selected.visible,
    true);
});

test("ProgressBar value 百分比与默认标签公式", () => {
  const d = rootSkinData({
    skin: "bloodBarSkin5",
    event: "setValue",
    params: { value: 58, maximum: 199 } });
  assert.equal(d.percent, 58 / 199);
  assert.equal(d.labelText, "58 / 199");
  assert.equal(d.parts.labelDisplay.text,
    "58 / 199");
  assert.equal(d.unassigned, 0);
  const noLabel = rootSkinData({
    skin: "bloodBarSkin2",
    event: "setValue",
    params: { value: 50 } });
  assert.equal(noLabel.percent, 0.5);
  assert.equal(noLabel.labelText, "50 / 100");
  assert.equal(noLabel.unassigned, 0);
});

test("bloodBar3/4 label 隐部件赋了不显, 残留默认照录", () => {
  const d3 = rootSkinData({
    skin: "bloodBarSkin3",
    event: "setValue",
    params: { value: 10, maximum: 20 } });
  assert.equal(d3.parts.labelDisplay.text,
    "10 / 20");
  assert.equal(d3.parts.labelDisplay.visible,
    false);
  const d5 = rootSkinData({
    skin: "bloodBarSkin5" });
  assert.equal(d5.parts.labelDisplay.text,
    "58/199");
  const d6 = rootSkinData({
    skin: "bloodBarSkin6" });
  assert.equal(d6.parts.thumb.source,
    "kf_cyboss_hp2");
  assert.equal(d6.parts.labelDisplay.text,
    "58/199");
});

test("CharNameLabel updateHp 上限钳制无下限, 名字色空回白", () => {
  let d = rootSkinData({
    skin: "bloodBarSkin",
    event: "updateMaxHp",
    params: { value: 80 } });
  assert.equal(d.maximum, 80);
  assert.equal(d.value, 0);
  d = rootSkinData({
    skin: "bloodBarSkin",
    event: "updateHp",
    params: { value: 120 }, prev: d });
  assert.equal(d.value, 80);
  assert.equal(d.hostVisible, true);
  assert.equal(d.hpBarOnTree, false);
  d = rootSkinData({
    skin: "bloodBarSkin",
    event: "updateHp",
    params: { value: -5 }, prev: d });
  assert.equal(d.value, -5);
  const c = rootSkinData({
    skin: "bloodBarSkin",
    event: "setNameTxtColor",
    params: { value: 0 } });
  assert.equal(c.nameColor, 16777215);
});

test("GameScene mapBg 显隐钳位, initUI 关 touch", () => {
  let d = rootSkinData({
    skin: "GameFightSceneSkin",
    event: "initUI" });
  assert.equal(d.touchEnabled, false);
  assert.ok(d.effects.includes("addMapChild"));
  d = rootSkinData({
    skin: "GameFightSceneSkin",
    event: "mapBg",
    params: { visible: false, x: 0, y: 0 },
    prev: d });
  assert.equal(d.parts._mapgBgImge.visible,
    false);
  assert.equal(d.parts._mapgBgImge.source,
    "mapmini_png");
  assert.equal(d.unassigned, 0);
});

test("UIView2/bloodyel 疑死登记, apply+签名+无 List", () => {
  const d = rootSkinData({
    skin: "UIView2Skin" });
  assert.equal(d.host, null);
  assert.equal(d.parts.btn3.visible, false);
  assert.equal(d.parts.btn6.text, "受击");
  assert.equal(d.unassigned, 4);
  const yel = rootSkinData({
    skin: "bloodyelskin",
    event: "setValue",
    params: { value: 30, maximum: 60 } });
  assert.equal(yel.parts.thumb.source, "boolyel");
  assert.equal(yel.percent, 0.5);
  assert.equal(rootListItemsFor(d)({}), null);
  const skin = parseExmlSkin(
    `<e:Skin class="Btn23Skin"
      states="up,down,disabled,selected"
      width="73" height="100"
      xmlns:e="http://ns.egret.com/eui">
      <e:Image id="iconDisplay"
        source="login_nv_1"/>
      <e:Image id="selected" source=""
        includeIn="selected"/>
      <e:Label id="labelDisplay" text="战士"/>
    </e:Skin>`);
  const list = buildDrawList(skin, {});
  const sel = rootSkinData({
    skin: "Btn23Skin",
    event: "selectJob",
    params: { gameMode: 1,
      borrowLabel: "战士" } });
  const stats = applyRootSkinData(list, sel, {});
  assert.deepEqual(stats.hostMissing, []);
  const part = list.items.find(
    (i) => i.id === "selected");
  assert.equal(part.source, "login_zs_1");
  assert.equal(part.visible, true);
  assert.notEqual(rootSkinSignature(sel),
    rootSkinSignature(d));
});
