// setup 目录下拉四皮肤 1:1 数据赋值测试:
// SetDropDown/SetAIDropDown 两宿主 + 两
// ItemView, check setupdropdown=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SETUP_DROPDOWN_SKINS,
  setupDropdownSkinData,
  setupDropdownListItemsFor,
  applySetupDropdownSkinData,
  setupDropdownSkinSignature,
} from "../src/setup_dropdown_skin_data.mjs";

const init = (skin = "SetDropDownSkin") =>
  setupDropdownSkinData({ skin, event: "init" });
const ev = (d, event, params = {}) =>
  setupDropdownSkinData({
    skin: d.skinName, event, prev: d, params });

test("皮肤元数据: 四皮肤/宿主/引用数/旧文", () => {
  assert.equal(
    Object.keys(SETUP_DROPDOWN_SKINS).length, 4);
  const m = SETUP_DROPDOWN_SKINS.SetDropDownSkin;
  assert.equal(m.host, "app.SetDropDownView");
  assert.equal(m.exmlRefs, 1);
  assert.equal(m.parts.value.text, "回城卷轴随");
  assert.equal(m.parts.btn.visible, false);
  assert.equal(m.parts.icon.source, "");
  assert.equal(SETUP_DROPDOWN_SKINS
    .SetDropDownItemSkin.width, 195);
  assert.equal(SETUP_DROPDOWN_SKINS
    .SetAIDropDownItemSkin.width, 166);
  assert.equal(SETUP_DROPDOWN_SKINS
    .SetAIDropDownSkin.parts.btn.visible, null);
});

test("空态: 未赋值 4 件/dropIndex -1", () => {
  const d = setupDropdownSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 4);
  assert.equal(d.dropIndex, -1);
  assert.equal(d.getEnabled, false);
});

test("init: up 态/监听/itemRenderer 透出", () => {
  const d = init();
  assert.equal(d.currentState, "up");
  assert.equal(d.btnState, "up");
  assert.equal(d.drawState, "up");
  assert.equal(d.touchEnabled, true);
  assert.ok(d.effects.includes(
    "itemRenderer:SetDropDownItemView"));
  const ai = init("SetAIDropDownSkin");
  assert.ok(ai.effects.includes(
    "itemRenderer:SetAIDropDownItemView"));
});

test("onTap: 双状态翻转/stage 挂解/getEnabled", () => {
  let d = ev(init(), "tap");
  assert.equal(d.currentState, "down");
  assert.equal(d.btnState, "down");
  assert.equal(d.stageTap, true);
  assert.equal(d.getEnabled, true);
  d = ev(d, "tap");
  assert.equal(d.currentState, "up");
  assert.equal(d.stageTap, false);
  assert.equal(d.getEnabled, false);
});

test("onTap 失同步照录: btn 独立翻转不纠正", () => {
  const d0 = init();
  d0.btnState = "down";
  const d = ev(d0, "tap");
  assert.equal(d.currentState, "down");
  assert.equal(d.btnState, "up");
});

test("setData/setLabel/setIcon/setDropIndex", () => {
  let d = ev(init(), "setData", { items: [55, 58] });
  assert.deepEqual(d.items, [55, 58]);
  d = ev(d, "setLabel", { label: "回城" });
  assert.equal(d.parts.value.text, "回城");
  assert.equal(d.getLabel, "回城");
  d = ev(d, "setIcon", { icon: "skillicon_ty2" });
  assert.equal(d.parts.icon.source, "skillicon_ty2");
  d = ev(d, "setDropIndex", { dropIndex: 3 });
  assert.equal(d.dropIndex, 3);
});

test("AI 版无 setIcon: pending 显形不赋值", () => {
  const d = ev(init("SetAIDropDownSkin"),
    "setIcon", { icon: "x" });
  assert.ok(d.pendingSegments
    .includes("aiHasNoSetIcon"));
  assert.equal(d.parts.icon, undefined);
});

test("listSelect 保护版: 名+图标+ywzle/send_17_5 透出", () => {
  const d = ev(init(), "listSelect", { item: 58 });
  assert.equal(d.parts.value.text, "随机");
  assert.equal(d.parts.icon.source, "skillicon_ty5");
  // dropIndex 恒 -1 (调用方从未 setDropIndex)
  assert.ok(d.effects.includes("ywzle:4,-1,58透出"));
  assert.ok(d.effects
    .includes("send_17_5:4,-1,58透出"));
});

test("listSelect AI 版: 只改名不发包", () => {
  const d = ev(init("SetAIDropDownSkin"),
    "listSelect", { item: 55 });
  assert.equal(d.parts.value.text, "回城");
  assert.equal(d.effects
    .filter((e) => e.includes("send")).length, 0);
});

test("listSelect 缺 SkillsLevelConf 表旧抛错", () => {
  const d = ev(init(), "listSelect",
    { item: 999, missingLevelTable: true });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "SkillsLevelConf[id][1]");
  assert.equal(d.parts.value.text, "回城卷轴随");
});

test("listSelect 在表无名/无图标静默不赋值", () => {
  const d = ev(init(), "listSelect",
    { item: 7, skillName: "", iconName: "" });
  assert.equal(d.threw, false);
  assert.equal(d.parts.value.text, "回城卷轴随");
});

test("protectDefaults hp1: 显示写死回城/存量 58 纠正发包", () => {
  const d = ev(init(), "protectDefaults",
    { which: "hp1", stored: 58 });
  assert.equal(d.parts.value.text, "回城");
  assert.equal(d.parts.icon.source, "skillicon_ty2");
  assert.ok(d.effects.includes(
    "send_17_5:4,SetUp_Hp1Item,55透出"));
});

test("protectDefaults hp2: 显示随机/存量正常不发包", () => {
  const d = ev(init(), "protectDefaults",
    { which: "hp2", stored: 58 });
  assert.equal(d.parts.value.text, "随机");
  assert.equal(d.parts.icon.source, "skillicon_ty5");
  assert.equal(d.effects
    .filter((e) => e.includes("send")).length, 0);
});

test("protectDefaults 存量 0 纠正/显示不随存量", () => {
  const d = ev(init(), "protectDefaults",
    { which: "hp2", stored: 0 });
  assert.equal(d.parts.value.text, "随机");
  assert.ok(d.effects.includes(
    "send_17_5:4,SetUp_Hp2Item,58透出"));
});

test("ItemView dataChanged 保护版: 名+图标", () => {
  const d = setupDropdownSkinData({
    skin: "SetDropDownItemSkin",
    event: "itemDataChanged",
    params: { data: 55 } });
  assert.equal(d.parts.nameLbl.text, "回城");
  assert.equal(d.parts.icon.source, "skillicon_ty2");
});

test("ItemView dataChanged AI 版: 只名, 缺表仍抛错", () => {
  const d = setupDropdownSkinData({
    skin: "SetAIDropDownItemSkin",
    event: "itemDataChanged",
    params: { data: 58 } });
  assert.equal(d.parts.nameLbl.text, "随机");
  const bad = setupDropdownSkinData({
    skin: "SetAIDropDownItemSkin",
    event: "itemDataChanged",
    params: { data: 999, missingLevelTable: true } });
  assert.equal(bad.threw, true);
});

test("ItemView data 假值跳过/守卫不中残留", () => {
  const d0 = setupDropdownSkinData({
    skin: "SetDropDownItemSkin",
    event: "itemDataChanged",
    params: { data: 55 } });
  const d = ev(d0, "itemDataChanged", { data: 0 });
  assert.equal(d.parts.nameLbl.text, "回城");
  const d2 = ev(d, "itemDataChanged",
    { data: 7, skillName: "", iconName: "" });
  assert.equal(d2.parts.nameLbl.text, "回城");
  assert.equal(d2.parts.icon.source, "skillicon_ty2");
});

test("destructor: 解绑透出/残留不清", () => {
  let d = ev(init(), "tap");
  d = ev(d, "setLabel", { label: "回城" });
  d = ev(d, "destructor");
  assert.equal(d.destructed, true);
  assert.ok(d.effects.includes("unbindListItemTap"));
  assert.ok(d.effects.includes("stageTapUnlisten"));
  assert.equal(d.parts.value.text, "回城");
  assert.equal(d.currentState, "down");
});

test("listItemsFor: 两 item 皮肤展开/其余 null", () => {
  const d = ev(init(), "setData", { items: [55, 58] });
  const f = setupDropdownListItemsFor(d);
  assert.deepEqual(f({ tag: "List",
    itemRendererSkinName: "SetDropDownItemSkin" }),
    [{ data: 55 }, { data: 58 }]);
  assert.equal(f({ tag: "List",
    itemRendererSkinName: "OtherSkin" }), null);
});

test("apply: 宿主赋值/list 项赋值/宿主缺失", () => {
  let d = ev(init(), "setData", { items: [55, 58] });
  d = ev(d, "protectDefaults",
    { which: "hp1", stored: 55 });
  const list = { items: [
    { id: "icon", tag: "Image", path: "g/icon",
      visible: true },
    { id: "value", tag: "Label", path: "g/value",
      visible: true, label: { text: "" } },
    { id: "nameLbl", tag: "Label",
      path: "g/list/item[1]@SetDropDownItemSkin/Label#nameLbl",
      visible: true, label: { text: "" } },
    { id: "icon", tag: "Image",
      path: "g/list/item[1]@SetDropDownItemSkin/Image#icon", visible: true },
  ] };
  const stats = applySetupDropdownSkinData(
    list, d, { resIndex: null });
  assert.equal(list.items[1].label.text, "回城");
  assert.equal(list.items[2].label.text, "随机");
  assert.equal(list.items[3].source, "skillicon_ty5");
  assert.deepEqual(stats.hostMissing, ["list", "btn"]);
  assert.ok(setupDropdownSkinSignature(d)
    .includes("SetDropDownSkin"));
});
