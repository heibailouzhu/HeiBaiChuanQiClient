// common Btn*Skin 组三十二
// 皮肤 1:1 数据赋值测试:
// 宿主 params 喂状态机, 仿
// 真实皮肤结构核 apply; 真实
// 资源核对走 tools/check_skin
// _view btn=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  BTN_SKINS,
  btnSkinData,
  applyBtnSkinData,
  btnSkinSignature,
} from "../src/btn_skin_data.mjs";

test("空态未赋值: Btn9 默认 button, 三十二皮肤 refs 照录", () => {
  const d = btnSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.parts.labelDisplay.text,
    "button");
  assert.equal(d.unassigned, 1);
  assert.equal(Object.keys(BTN_SKINS).length,
    32);
  assert.equal(BTN_SKINS.Btn9Skin.refs, 147);
  assert.equal(BTN_SKINS.Btn26Skin.channelRefs,
    36);
  assert.equal(BTN_SKINS.Btn31Skin.channelRefs,
    4);
  const dead = Object.entries(BTN_SKINS)
    .filter(([, m]) => m.refs === 0)
    .map(([n]) => n);
  assert.deepEqual(dead.sort(), [
    "Btn12Skin", "Btn16Skin", "Btn1Skin",
    "Btn21Skin", "Btn5Skin", "Btn7Skin",
    "Btn8Skin", "BtnTabSkin",
    "BtnTabSkin1", "btn11Skin"].sort());
});

test("Button label/icon setter + partAdded 补落存值", () => {
  const d = btnSkinData({
    event: "setLabel",
    params: { value: "拆 分" } });
  assert.equal(d.parts.labelDisplay.text,
    "拆 分");
  assert.equal(d.unassigned, 0);
  const noPart = btnSkinData({
    skin: "Btn26Skin", event: "setIcon",
    params: { value: "txt_x" },
    hosts: { iconDisplay: false } });
  assert.equal(noPart.icon, "txt_x");
  assert.equal(noPart.parts.iconDisplay.source,
    "");
  assert.ok(noPart.effects.includes(
    "iconStoredNoPart"));
  const added = btnSkinData({
    skin: "Btn26Skin", event: "partAdded",
    params: { part: "iconDisplay" },
    prev: noPart });
  assert.equal(added.parts.iconDisplay.source,
    "txt_x");
});

test("Button 状态: touch down/end up/disabled 落 base", () => {
  const down = btnSkinData({
    event: "touchBegin" });
  assert.equal(down.requestedState, "down");
  assert.equal(down.effectiveState, "down");
  const up = btnSkinData({
    event: "touchEnd",
    params: { inside: true }, prev: down });
  assert.equal(up.requestedState, "up");
  assert.ok(up.effects.includes(
    "buttonReleased"));
  const dis = btnSkinData({
    event: "setEnabled",
    params: { value: false } });
  assert.equal(dis.requestedState, "disabled");
  // Btn9 无 disabled 态
  assert.equal(dis.effectiveState, "base");
  const dis1 = btnSkinData({
    skin: "Btn1Skin", event: "setEnabled",
    params: { value: false } });
  assert.equal(dis1.effectiveState, "disabled");
});

test("Btn10 label/icon 赋了仍隐; Btn6 无 states 落 base", () => {
  const d = btnSkinData({
    skin: "Btn10Skin", event: "setLabel",
    params: { value: "附近" } });
  assert.equal(d.parts.labelDisplay.text, "附近");
  assert.equal(d.parts.labelDisplay.visible,
    false);
  assert.equal(d.parts.iconDisplay.visible,
    false);
  const b6 = btnSkinData({
    skin: "Btn6Skin", event: "touchBegin" });
  assert.equal(b6.requestedState, "down");
  assert.equal(b6.effectiveState, "base");
  assert.deepEqual(BTN_SKINS.Btn6Skin.states,
    []);
});

test("ToggleButton 选中落 down, release 翻转+CHANGE", () => {
  const sel = btnSkinData({
    skin: "Btn24Skin", event: "setSelected",
    params: { value: true } });
  assert.equal(sel.requestedState, "down");
  assert.ok(sel.effects.includes(
    "propertyChange:selected"));
  const rel = btnSkinData({
    skin: "Btn24Skin", event: "release",
    prev: sel });
  assert.equal(rel.selected, false);
  assert.ok(rel.effects.includes("changeEvent"));
  assert.equal(rel.requestedState, "up");
  const disSel = btnSkinData({
    skin: "Btn13Skin", event: "setSelected",
    params: { value: true },
    prev: btnSkinData({ skin: "Btn13Skin",
      event: "setEnabled",
      params: { value: false } }) });
  assert.equal(disSel.requestedState, "disabled");
});

test("ItemRenderer 禁用仍可 down + {data} 绑定", () => {
  const dis = btnSkinData({
    skin: "Btn3Skin", event: "setEnabled",
    params: { value: false } });
  const down = btnSkinData({
    skin: "Btn3Skin", event: "touchBegin",
    prev: dis });
  assert.equal(down.requestedState, "down");
  const bound = btnSkinData({
    skin: "Btn3Skin", event: "dataChanged",
    params: { data: "装备" } });
  assert.equal(bound.parts.labelDisplay.text,
    "装备");
  const tab2 = btnSkinData({
    skin: "BtnTabSkin2", event: "dataChanged",
    params: { data: "时装" } });
  assert.equal(tab2.parts.labelDisplay.text,
    "已装备");
  assert.ok(tab2.pendingSegments.includes(
    "tabLabelBinding"));
  assert.equal(tab2.parts.redPoint.visible,
    false);
});

test("ShopBuyBtnView dataChanged 真值才赋, null 抛错", () => {
  const d = btnSkinData({
    skin: "Btn14Skin", event: "dataChanged",
    params: { data: { source: "itemIcon_json.1",
      text: "280" } } });
  assert.equal(d.hostVisible, true);
  assert.equal(d.parts.iconDisplay.source,
    "itemIcon_json.1");
  assert.equal(d.parts.labelDisplay.text, "280");
  const keep = btnSkinData({
    skin: "Btn14Skin", event: "dataChanged",
    params: { data: { source: "", text: "" } },
    prev: d });
  assert.equal(keep.parts.iconDisplay.source,
    "itemIcon_json.1");
  assert.equal(keep.parts.labelDisplay.text,
    "280");
  const bad = btnSkinData({
    skin: "Btn14Skin", event: "dataChanged",
    params: { data: null } });
  assert.equal(bad.hostVisible, false);
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage, "data.source");
});

test("RankRightMenuItem 同 Btn9 皮 dataChanged", () => {
  const d = btnSkinData({
    host: "app.RankRightMenuItem",
    event: "dataChanged",
    params: { data: { text: "战力" } } });
  assert.equal(d.parts.labelDisplay.text, "战力");
  const bad = btnSkinData({
    host: "app.RankRightMenuItem",
    event: "dataChanged",
    params: { data: null } });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage, "data.text");
});

test("BtnItem setData lock/select/色 + destroy 清空", () => {
  const d = btnSkinData({
    skin: "Btn15Skin", event: "setData",
    params: { data: { ZbzdY: 1, isOpen: 0,
      select: 1, data: { name: "25级打宝" } } } });
  assert.equal(d.hostVisible, true);
  assert.equal(d.parts.lock.visible, true);
  assert.equal(d.parts.select.visible, true);
  assert.equal(d.parts.labelDisplay.textColor,
    8420211);
  const open = btnSkinData({
    skin: "Btn15Skin", event: "setData",
    params: { data: { ZbzdY: 0, isOpen: 1,
      select: 0, data: { name: "x" } } },
    prev: d });
  assert.equal(open.hostVisible, false);
  assert.equal(open.parts.lock.visible, false);
  assert.equal(open.parts.labelDisplay.textColor,
    15779990);
  const gone = btnSkinData({
    skin: "Btn15Skin", event: "destroy",
    prev: open });
  assert.equal(gone.parts.lock.source, "");
  assert.equal(gone.parts.icon.source, "");
  assert.equal(gone.parts.labelDisplay.text, "");
  const bad = btnSkinData({
    skin: "Btn15Skin", event: "setData",
    params: { data: null } });
  assert.equal(bad.threw, true);
});

test("FashionBtnItemView icon='' 不落 icon 部件", () => {
  const d = btnSkinData({
    skin: "Btn17Skin",
    event: "childrenCreated" });
  assert.equal(d.icon, "");
  assert.equal(d.parts.icon.source, "sz_btn_1");
  assert.ok(d.effects.includes(
    "iconStoredNoPart"));
  const sd = btnSkinData({
    skin: "Btn17Skin", event: "setData",
    params: { roleAction: 3 }, prev: d });
  assert.equal(sd.roleAction, 3);
  const tap = btnSkinData({
    skin: "Btn17Skin", event: "touchTap",
    prev: sd });
  assert.ok(tap.effects.includes(
    "callFunc:roleAction"));
});

test("红点部件默认: Btn16/Tab 隐, btn11 red 显", () => {
  assert.equal(btnSkinData({ skin: "Btn16Skin" })
    .redDots, 0);
  assert.equal(btnSkinData({ skin: "btn11Skin" })
    .redDots, 1);
  assert.equal(BTN_SKINS.btn11Skin.refs, 0);
});

test("apply 落绘制清单 Btn9/Btn15 + signature", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="Btn9Skin" xmlns:e="http://ns.egret.com/eui" states="up,down">
<e:Image source="tips_btn" source.down="tips_btn1"/>
<e:Label id="labelDisplay" text="button"/>
</e:Skin>`);
  const list = buildDrawList(skin,
    { width: 100, height: 40 });
  const d = btnSkinData({
    event: "setLabel",
    params: { value: "使 用" } });
  const stats = applyBtnSkinData(list, d, {});
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const label = list.items.find(
    (i) => i.id === "labelDisplay");
  assert.equal(label.label.text, "使 用");
  assert.equal(label.runtimeData.requestedState,
    "up");
  const skin15 = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="Btn15Skin" xmlns:e="http://ns.egret.com/eui" states="up,down">
<e:Image id="icon" source="btn_9"/>
<e:Label id="labelDisplay" text="25级打宝"/>
<e:Image id="lock" source="common_lock" visible="false"/>
<e:Image id="select" source="t_b_xuanfu" visible="false"/>
</e:Skin>`);
  const list15 = buildDrawList(skin15,
    { width: 110, height: 44 });
  const d15 = btnSkinData({
    skin: "Btn15Skin", event: "setData",
    params: { data: { ZbzdY: 1, isOpen: 0,
      select: 1, data: { name: "25级打宝" } } } });
  const stats15 = applyBtnSkinData(
    list15, d15, {});
  assert.equal(stats15.unassigned, 1);
  const lock = list15.items.find(
    (i) => i.id === "lock");
  assert.equal(lock.visible, true);
  assert.equal(lock.effectiveVisible, true);
  assert.ok(btnSkinSignature(d)
    .includes("Btn9Skin"));
  assert.equal(btnSkinSignature(null), "none");
});
