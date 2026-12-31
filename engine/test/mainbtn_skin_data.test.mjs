// common MainBtn*Skin 组八
// 皮肤 1:1 数据赋值测试:
// 宿主 params 喂状态机, 仿
// 真实皮肤结构核 apply; 真实
// 资源核对走 tools/check_skin
// _view mainbtn=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  MAINBTN_SKINS,
  mainBtnSkinData,
  applyMainBtnSkinData,
  mainBtnSkinSignature,
} from "../src/mainbtn_skin_data.mjs";

test("空态未赋值: MainBtn3 默认图, 八皮肤 refs 照录", () => {
  const d = mainBtnSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.skinName, "MainBtn3Skin");
  assert.equal(d.parts.iconDisplay.source,
    "m_icon_juese");
  assert.equal(d.parts.imageLabel.source,
    "icont_juese");
  assert.equal(d.parts.redImage.visible,
    false);
  assert.equal(d.unassigned, 3);
  assert.equal(
    Object.keys(MAINBTN_SKINS).length, 8);
  assert.equal(MAINBTN_SKINS.MainBtn7Skin.refs,
    12);
  assert.equal(MAINBTN_SKINS.MainBtnSkin.refs, 2);
  assert.equal(
    MAINBTN_SKINS.MainBtnSkin.jsHost,
    "app.MainButton");
  const dead = Object.entries(MAINBTN_SKINS)
    .filter(([, m]) => m.refs === 0)
    .map(([n]) => n);
  assert.deepEqual(dead, ["MainBtn8Skin"]);
  // MainBtnSkin/8 redImage 默认显
  assert.equal(mainBtnSkinData({
    skin: "MainBtnSkin" }).redDots, 1);
  assert.equal(mainBtnSkinData({
    skin: "MainBtn8Skin" }).redDots, 1);
  assert.equal(mainBtnSkinData({
    skin: "MainBtnSkin" }).unassigned, 5);
});

test("setButtonInfo 直写 icon 不更新存值, lab 真假分支", () => {
  const d = mainBtnSkinData({
    event: "setButtonInfo",
    params: { configid: 5,
      icon: "m_icon_juese", lab: "icont_juese",
      config: { str: "角色", view: "RoleView" },
      listeners: ["red:role"],
      getRed: ["app.RoleMgr", "getRed"] } });
  assert.equal(d.configid, 5);
  assert.equal(d.parts.iconDisplay.source,
    "m_icon_juese");
  assert.equal(d.icon, null);
  assert.equal(d.parts.imageLabel.visible, true);
  assert.equal(d.tapListener, true);
  assert.equal(d.mouseListeners, true);
  assert.deepEqual(d.redListeners, ["red:role"]);
  assert.equal(d.unassigned, 1);
  // partAdded 补落存值覆写直写
  const added = mainBtnSkinData({
    event: "partAdded",
    params: { part: "iconDisplay" }, prev: d });
  assert.equal(added.parts.iconDisplay.source,
    null);
  const noLab = mainBtnSkinData({
    event: "setButtonInfo",
    params: { icon: "m_icon_beibao",
      config: { view: "BagView" } }, prev: d });
  assert.equal(noLab.parts.imageLabel.visible,
    false);
  assert.equal(noLab.parts.imageLabel.source,
    "icont_juese");
  // 配置行缺失: 图标照赋, 不挂监听
  const noCfg = mainBtnSkinData({
    skin: "MainBtn5Skin",
    event: "setButtonInfo",
    params: { icon: "btn_haoyou",
      config: null } });
  assert.equal(noCfg.parts.iconDisplay.source,
    "btn_haoyou");
  assert.equal(noCfg.tapListener, false);
  // iconDisplay 部件缺失抛错
  const bad = mainBtnSkinData({
    event: "setButtonInfo",
    params: { icon: "x", config: {} },
    hosts: { iconDisplay: false } });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "iconDisplay.source");
});

test("updateRed 1红2橙其余隐残留, 抛错分支", () => {
  const base = mainBtnSkinData({
    skin: "MainBtn5Skin",
    event: "setButtonInfo",
    params: { configid: 42, icon: "btn_haoyou",
      config: { view: "FriendView" },
      listeners: ["red:friend"],
      getRed: ["app.FriendMgr", "getRed"] } });
  const red = mainBtnSkinData({
    skin: "MainBtn5Skin", event: "updateRed",
    params: { checkOpen: true, redValue: 1 },
    prev: base });
  assert.equal(red.parts.redImage.source,
    "common_hongdian");
  assert.equal(red.parts.redImage.visible, true);
  assert.equal(red.unassigned, 0);
  const orange = mainBtnSkinData({
    skin: "MainBtn5Skin", event: "updateRed",
    params: { checkOpen: true, redValue: 2 },
    prev: red });
  assert.equal(orange.parts.redImage.source,
    "common_chengdian");
  const hide = mainBtnSkinData({
    skin: "MainBtn5Skin", event: "updateRed",
    params: { checkOpen: true, redValue: 0 },
    prev: orange });
  assert.equal(hide.parts.redImage.visible,
    false);
  assert.equal(hide.parts.redImage.source,
    "common_chengdian");
  // 未 open 不调 updateFun, 直接隐
  const closed = mainBtnSkinData({
    skin: "MainBtn5Skin", event: "updateRed",
    params: { checkOpen: false, redValue: 1 },
    prev: orange });
  assert.equal(closed.redValue, 0);
  assert.equal(closed.parts.redImage.visible,
    false);
  const noCfg = mainBtnSkinData({
    skin: "MainBtn5Skin", event: "updateRed",
    params: { config: null }, prev: base });
  assert.equal(noCfg.threw, true);
  assert.equal(noCfg.throwStage,
    "config.isOpenNeed");
  const noClase = mainBtnSkinData({
    skin: "MainBtn5Skin", event: "updateRed",
    params: { checkOpen: true, redValue: 1 } });
  assert.equal(noClase.threw, true);
  assert.equal(noClase.throwStage,
    "updateClase.ins");
});

test("removeButton 清监听不清 getRed", () => {
  const base = mainBtnSkinData({
    event: "setButtonInfo",
    params: { icon: "m_icon_juese",
      config: { str: "角色" },
      listeners: ["a", "b"],
      getRed: ["app.RoleMgr", "getRed"] } });
  const gone = mainBtnSkinData({
    event: "removeButton", prev: base });
  assert.equal(gone.updateClase, null);
  assert.deepEqual(gone.redListeners, []);
  assert.equal(gone.tapListener, false);
  assert.deepEqual(gone.getRed,
    ["app.RoleMgr", "getRed"]);
});

test("Button 状态三态齐全 + label 无部件只存值", () => {
  const down = mainBtnSkinData({
    skin: "MainBtn7Skin", event: "touchBegin",
    prev: mainBtnSkinData({
      skin: "MainBtn7Skin", event: "setLabel",
      params: { value: "Button" } }) });
  assert.equal(down.label, "Button");
  assert.equal(down.parts.iconDisplay.source,
    "icon_haoyou");
  assert.ok(down.effects.includes(
    "labelStoredNoPart"));
  assert.equal(down.requestedState, "down");
  assert.equal(down.effectiveState, "down");
  const dis = mainBtnSkinData({
    skin: "MainBtn7Skin", event: "setEnabled",
    params: { value: false } });
  assert.equal(dis.requestedState, "disabled");
  assert.equal(dis.effectiveState, "disabled");
});

test("tapExecute/onClick 分支透出", () => {
  const guild = mainBtnSkinData({
    event: "tapExecute",
    params: { arg: 1, configid: 8,
      config: { view: "GuildView" } } });
  assert.ok(guild.effects.includes(
    "tweenDown200Up"));
  assert.ok(guild.effects.includes(
    "sendGuildInfo:true"));
  assert.ok(!guild.effects.includes("openView"));
  const bag = mainBtnSkinData({
    event: "tapExecute",
    params: { arg: "touch", configid: 2,
      config: { view: "BagView" } } });
  assert.ok(!bag.effects.includes(
    "tweenDown200Up"));
  assert.ok(bag.effects.includes("openView"));
  const skill = mainBtnSkinData({
    event: "onClick",
    params: { configid: 3,
      config: { view: "SkillView" },
      viewOpen: true } });
  assert.ok(skill.effects.includes(
    "sendEvent:HIDE_SKILL_TIPS"));
  assert.ok(skill.effects.includes("closeView"));
  const phone = mainBtnSkinData({
    event: "onClick",
    params: { configid: 2, ihUJ: true,
      config: { view: "BagView" } } });
  assert.ok(phone.effects.includes(
    "tip:language_Tips139"));
  const relogin = mainBtnSkinData({
    event: "onClick",
    params: { configid: 66,
      config: { displayType: 1 } } });
  assert.ok(relogin.effects.includes("reLogin"));
  const bad = mainBtnSkinData({
    event: "onClick",
    params: { configid: 2, config: null } });
  assert.equal(bad.threw, true);
});

test("mouseMove 提示 + MainButton updateShow 空", () => {
  const over = mainBtnSkinData({
    event: "mouseMove",
    params: { type: "over",
      config: { str: "角色" } } });
  assert.ok(over.effects.includes(
    "showTips:TIPS_BUFF"));
  const out = mainBtnSkinData({
    event: "mouseMove",
    params: { type: "out", config: {} } });
  assert.ok(out.effects.includes("closeTips"));
  const mb = mainBtnSkinData({
    skin: "MainBtnSkin", host: "app.MainButton",
    event: "updateShow" });
  assert.ok(mb.effects.includes(
    "emptyUpdateShow"));
});

test("ingGrp/txtCount 外部赋 + ruleRedDot 无部件", () => {
  const cross = mainBtnSkinData({
    skin: "MainBtnSkin", event: "setIngGrp",
    params: { icon: "icon_kaifuzhanchang",
      visible: true, timeText: "进行中" } });
  assert.equal(cross.parts.iconDisplay.source,
    "icon_kaifuzhanchang");
  assert.equal(cross.parts.ingGrp.visible, true);
  assert.equal(cross.parts.timeLab.text, "进行中");
  assert.equal(cross.unassigned, 2);
  const cnt = mainBtnSkinData({
    skin: "MainBtn8Skin", event: "setTxtCount",
    params: { value: "3" } });
  assert.equal(cnt.parts.txtCount.text, "3");
  const noCnt = mainBtnSkinData({
    event: "setTxtCount",
    params: { value: "3" } });
  assert.ok(noCnt.effects.includes(
    "txtCountNoPart"));
  const rule = mainBtnSkinData({
    skin: "MainBtnSkin", event: "ruleRedDot",
    params: { value: 1 } });
  assert.ok(rule.effects.includes(
    "redDotNoPart"));
  assert.equal(rule.parts.redImage.visible, true);
});

test("apply 落绘制清单 MainBtn3/MainBtnSkin + signature", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="MainBtn3Skin" xmlns:e="http://ns.egret.com/eui" states="up,down,disabled" width="47" height="47">
<e:Image id="iconDisplay" source="m_icon_juese"/>
<e:Image id="imageLabel" source="icont_juese"/>
<e:Image id="redImage" source="common_hongdian" visible="false"/>
</e:Skin>`);
  const list = buildDrawList(skin,
    { width: 47, height: 47 });
  const d = mainBtnSkinData({
    event: "setButtonInfo",
    params: { configid: 5,
      icon: "m_icon_juese", lab: "icont_juese",
      config: { str: "角色" } } });
  const stats = applyMainBtnSkinData(list, d, {});
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 1);
  const icon = list.items.find(
    (i) => i.id === "iconDisplay");
  assert.equal(icon.runtimeData.configid, 5);
  assert.equal(icon.runtimeData.requestedState,
    "up");
  const skin1 = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="MainBtnSkin" xmlns:e="http://ns.egret.com/eui" states="up,down,disabled" width="72" height="72">
<e:Image id="iconDisplay" source=""/>
<e:Image id="redImage" source="common_hongdian"/>
<e:Label id="txtCount" text=""/>
<e:Group id="ingGrp" visible="false">
<e:Image source="icon_shachengdjs"/>
<e:Label id="timeLab" text="进行中"/>
</e:Group>
</e:Skin>`);
  const list1 = buildDrawList(skin1,
    { width: 72, height: 72 });
  const d1 = mainBtnSkinData({
    skin: "MainBtnSkin", event: "setIngGrp",
    params: { icon: "icon_kaifuzhanchang",
      visible: true, timeText: "进行中" } });
  const stats1 = applyMainBtnSkinData(
    list1, d1, {});
  assert.equal(stats1.unassigned, 2);
  const ing = list1.items.find(
    (i) => i.id === "ingGrp");
  assert.equal(ing.visible, true);
  const time = list1.items.find(
    (i) => i.id === "timeLab");
  assert.equal(time.label.text, "进行中");
  assert.equal(time.effectiveVisible, true);
  assert.ok(mainBtnSkinSignature(d)
    .includes("MainBtn3Skin"));
  assert.equal(mainBtnSkinSignature(null), "none");
});
