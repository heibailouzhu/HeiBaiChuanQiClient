// common 其余按钮小皮肤组
// 十一皮肤 1:1 数据赋值测试:
// 宿主 params 喂状态机, 仿
// 真实皮肤结构核 apply; 真实
// 资源核对走 tools/check_skin
// _view miscbtn=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  MISC_BTN_SKINS,
  COMMON_BTN_RED_FUNCS,
  SHORTCUT_ICONS,
  miscBtnSkinData,
  applyMiscBtnSkinData,
  miscBtnSkinSignature,
} from "../src/misc_btn_skin_data.mjs";

test("空态未赋值: CommonBtn 空图红点隐, 十一皮肤 refs 照录", () => {
  const d = miscBtnSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.skinName, "CommonBtnSkin");
  assert.equal(d.parts.bg.source, "");
  assert.equal(d.parts.bg0.source, "");
  assert.equal(d.parts.redDot.visible, false);
  assert.equal(d.unassigned, 3);
  assert.equal(
    Object.keys(MISC_BTN_SKINS).length, 11);
  assert.equal(MISC_BTN_SKINS.CloseButtonSkin.refs, 6);
  assert.equal(MISC_BTN_SKINS.ButtonCloseSkin.refs, 5);
  assert.equal(MISC_BTN_SKINS.CommonBtnSkin.refs, 2);
  assert.equal(
    MISC_BTN_SKINS.ShortcutKeyBtnSkin
      .exmlCommentRefs, 12);
  const dead = Object.entries(MISC_BTN_SKINS)
    .filter(([, m]) => m.refs === 0)
    .map(([n]) => n).sort();
  assert.deepEqual(dead, [
    "ButtonAttrSkin", "ButtonReturnSkin",
    "ButtonUISkin", "RuleButton",
    "chatBtnSkin"]);
  assert.equal(
    MISC_BTN_SKINS.chatBtnSkin.suspectedHost,
    true);
  assert.deepEqual(
    MISC_BTN_SKINS.ButtonReturnSkin.states,
    ["down", "up"]);
});

test("Button 基类: CloseButton label/icon 无部件只存值永不显", () => {
  let d = miscBtnSkinData({
    skin: "CloseButtonSkin",
    event: "setLabel",
    params: { value: "Button" } });
  assert.equal(d.label, "Button");
  assert.ok(d.effects.includes(
    "labelStoredNoPart"));
  d = miscBtnSkinData({
    skin: "CloseButtonSkin",
    event: "setIcon",
    params: { value: "btn_0" }, prev: d });
  assert.equal(d.icon, "btn_0");
  assert.ok(d.effects.includes(
    "iconStoredNoPart"));
  assert.equal(d.unassigned, 0);
});

test("Button 状态: 无 disabled 态落基础, 三态齐全落 disabled", () => {
  let d = miscBtnSkinData({
    skin: "CommonBtnSkin",
    event: "setEnabled",
    params: { value: false } });
  assert.equal(d.requestedState, "disabled");
  assert.equal(d.effectiveState, "base");
  d = miscBtnSkinData({
    skin: "RuleButton",
    event: "touchBegin" });
  assert.equal(d.effectiveState, "down");
  d = miscBtnSkinData({
    skin: "ButtonCloseSkin",
    event: "touchBegin" });
  assert.equal(d.requestedState, "down");
  assert.equal(d.effectiveState, "base");
});

test("ButtonStateElement childrenCreated: btnId 红点函数映射与守卫", () => {
  const d = miscBtnSkinData({
    event: "childrenCreated",
    params: { btnId: 6,
      targetIsRoleView: true, job: 2 } });
  assert.equal(d.parts.redDot.visible, false);
  assert.equal(d.redFunc,
    "NGcJ.getJobSkillredDot");
  assert.equal(d.redParam, 2);
  assert.equal(d.tapListener, true);
  const d7 = miscBtnSkinData({
    event: "childrenCreated",
    params: { btnId: 7,
      targetIsRoleView: true } });
  assert.equal(d7.redParam, null);
  const dOther = miscBtnSkinData({
    event: "childrenCreated",
    params: { btnId: 99,
      targetIsRoleView: true } });
  assert.equal(dOther.redFunc, null);
  const dNotRole = miscBtnSkinData({
    event: "childrenCreated",
    params: { btnId: 12,
      targetIsRoleView: false } });
  assert.equal(dNotRole.redFunc, null);
  assert.equal(
    Object.keys(COMMON_BTN_RED_FUNCS).length,
    12);
  const dMissing = miscBtnSkinData({
    event: "childrenCreated",
    params: { btnId: 12,
      targetIsRoleView: true },
    hosts: { redDot: false } });
  assert.equal(dMissing.threw, true);
  assert.equal(dMissing.throwStage,
    "redDot.visible");
});

test("setImagePath: bg/bg0 后缀2, null 不清除残留", () => {
  let d = miscBtnSkinData({
    event: "setImagePath",
    params: { value: "role_btn_1" } });
  assert.equal(d.parts.bg.source, "role_btn_1");
  assert.equal(d.parts.bg0.source, "role_btn_12");
  d = miscBtnSkinData({
    event: "setImagePath",
    params: { value: null }, prev: d });
  assert.equal(d.parts.bg.source, "role_btn_1");
  assert.ok(d.effects.includes(
    "imagePathNullNoop"));
});

test("onClickFunc/setBackFunc/destroy: 未开放弹名, 第三参忽略, targetObj 不清", () => {
  let d = miscBtnSkinData({
    event: "setBackFunc",
    params: { func: "cb", target: "role",
      ignored: "x" } });
  assert.equal(d.applyFunc, "cb");
  assert.equal(d.targetObj, "role");
  d = miscBtnSkinData({
    event: "onClickFunc",
    params: { btnId: 12, isOpen: false,
      systemOpenName: "祝福" }, prev: d });
  assert.ok(d.effects.includes("tip:祝福"));
  d = miscBtnSkinData({
    event: "onClickFunc",
    params: { btnId: 12, isOpen: true },
    prev: d });
  assert.ok(d.effects.includes(
    "applyFunc.call(targetObj,btn)"));
  const dThrow = miscBtnSkinData({
    event: "onClickFunc",
    params: { btnId: 99, isOpen: false } });
  assert.equal(dThrow.threw, true);
  assert.equal(dThrow.throwStage,
    "SystemOpen[btnId].name");
  d = miscBtnSkinData({
    event: "destroy", prev: d });
  assert.equal(d.applyFunc, null);
  assert.equal(d.targetObj, "role");
});

test("ShortcutKeyView id/label 互斥切换与越界回退 sz", () => {
  let d = miscBtnSkinData({
    skin: "ShortcutKeyBtnSkin",
    event: "childrenCreated" });
  assert.equal(d.parts.effect.visible, false);
  d = miscBtnSkinData({
    skin: "ShortcutKeyBtnSkin",
    event: "setId", params: { value: 6 },
    prev: d });
  assert.equal(d.parts.icon.source, "anjian_q");
  assert.equal(d.parts.icon.visible, true);
  assert.equal(d.parts.labelDisplay.visible,
    false);
  d = miscBtnSkinData({
    skin: "ShortcutKeyBtnSkin",
    event: "setLabel",
    params: { value: "F" }, prev: d });
  assert.equal(d.parts.labelDisplay.text, "F");
  assert.equal(d.parts.labelDisplay.visible,
    true);
  assert.equal(d.parts.icon.source, null);
  assert.equal(d.parts.icon.visible, false);
  d = miscBtnSkinData({
    skin: "ShortcutKeyBtnSkin",
    event: "setId", params: { value: 99 },
    prev: d });
  assert.equal(d.parts.icon.source, "anjian_sz");
  assert.equal(d.parts.labelDisplay.text, "");
  assert.equal(SHORTCUT_ICONS.length, 13);
});

test("ShortcutKeyView effectBg/onTouch/destory 拼写与残留", () => {
  let d = miscBtnSkinData({
    skin: "ShortcutKeyBtnSkin",
    event: "setId", params: { value: 0 } });
  d = miscBtnSkinData({
    skin: "ShortcutKeyBtnSkin",
    event: "setSkillId",
    params: { value: 101 }, prev: d });
  d = miscBtnSkinData({
    skin: "ShortcutKeyBtnSkin",
    event: "setEffectBg",
    params: { value: true }, prev: d });
  assert.equal(d.parts.effect.visible, true);
  d = miscBtnSkinData({
    skin: "ShortcutKeyBtnSkin",
    event: "onTouch", prev: d });
  assert.ok(d.effects.includes(
    "sendEvent:SHORTCUTKEY_SET[0,101]"));
  d = miscBtnSkinData({
    skin: "ShortcutKeyBtnSkin",
    event: "setLabel",
    params: { value: "F" }, prev: d });
  d = miscBtnSkinData({
    skin: "ShortcutKeyBtnSkin",
    event: "destory", prev: d });
  assert.equal(d.branch,
    "ShortcutKeyView.destory");
  assert.equal(d.parts.effect.source, null);
  assert.equal(d.parts.icon.source, null);
  assert.equal(d.iconArr, null);
  assert.equal(d.parts.labelDisplay.text, "F");
});

test("聊天渲染器: ChatMenuItem/ChatWinMenuItem/ChatBtnItem 数据赋值", () => {
  let d = miscBtnSkinData({
    skin: "ChatBtnMenuSkin",
    event: "dataChanged",
    params: { data: "chat_t_2_1" } });
  assert.equal(d.parts.btnIcon.source,
    "chat_t_2_1");
  d = miscBtnSkinData({
    skin: "ChatBtnMenuSkin",
    event: "dataChanged",
    params: { data: null }, prev: d });
  assert.equal(d.parts.btnIcon.source, null);
  assert.equal(d.threw, false);
  const big = miscBtnSkinData({
    skin: "ChatBtnBigMenuSkin",
    event: "dataChanged",
    params: { data: "私聊" } });
  assert.equal(big.parts.labelDisplay.text,
    "私聊");
  const tar = miscBtnSkinData({
    skin: "chatBtnSkin",
    event: "dataChanged",
    params: { data: { selected: true,
      up: "chat_up", down: "chat_down" } } });
  assert.equal(tar.parts.tarText.source,
    "chat_down");
  const tarThrow = miscBtnSkinData({
    skin: "chatBtnSkin",
    event: "dataChanged",
    params: { data: null } });
  assert.equal(tarThrow.threw, true);
  assert.equal(tarThrow.throwStage,
    "data.selected");
});

test("apply 落绘制清单: CommonBtn bg/bg0/redDot 与签名", () => {
  const exml = `<?xml version="1.0"?>
<e:Skin class="CommonBtnSkin" states="up,down"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <e:Image id="bg" source=""/>
  <e:Image id="bg0" source=""
    visible.up="false"/>
  <app:RedDotControl id="redDot"
    width="20" height="20"
    visible="false"/>
</e:Skin>`;
  const skin = parseExmlSkin(exml);
  const list = buildDrawList(skin, {});
  const d = miscBtnSkinData({
    event: "setImagePath",
    params: { value: "role_btn_1" } });
  const stats = applyMiscBtnSkinData(
    list, d, {});
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 1);
  const bg = list.items.find(
    (i) => i.id === "bg");
  assert.equal(bg.source, "role_btn_1");
  const bg0 = list.items.find(
    (i) => i.id === "bg0");
  assert.equal(bg0.source, "role_btn_12");
  assert.equal(bg0.visible, false);
  assert.notEqual(
    miscBtnSkinSignature(d),
    miscBtnSkinSignature(
      miscBtnSkinData({})));
});
