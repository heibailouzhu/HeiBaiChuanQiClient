// common 窗框小皮肤组
// 十一皮肤 1:1 数据赋值测试:
// 宿主 params 喂状态机, 仿
// 真实皮肤结构核 apply; 真实
// 资源核对走 tools/check_skin
// _view viewframe=sample
// [0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  VIEW_FRAME_SKINS,
  viewFrameSkinData,
  applyViewFrameSkinData,
  viewFrameSkinSignature,
} from "../src/view_frame_skin_data.mjs";

test("空态未赋值: ViewBgWin1 标题空关闭钮, 十一皮肤 refs 照录", () => {
  const d = viewFrameSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.skinName,
    "ViewBgWin1Skin");
  assert.equal(d.host, "app.UIViewFrame");
  assert.equal(d.touchEnabled, true);
  assert.equal(d.currentState, null);
  assert.equal(d.effectiveState, "base");
  assert.equal(d.parts.txt_name.text, null);
  assert.equal(d.parts.txt_name.visible,
    true);
  assert.equal(d.unassigned, 2);
  assert.equal(
    Object.keys(VIEW_FRAME_SKINS).length,
    11);
  assert.equal(
    VIEW_FRAME_SKINS.ViewBgWin1Skin.refs,
    17);
  assert.equal(
    VIEW_FRAME_SKINS.ViewBgWin5Skin.refs,
    12);
  assert.equal(
    VIEW_FRAME_SKINS.UIViewFrameSkin.refs,
    11);
  assert.equal(
    VIEW_FRAME_SKINS.UIViewFrameSkin
      .exmlCommentRefs, 1);
  const dead = Object.entries(
    VIEW_FRAME_SKINS)
    .filter(([, m]) => m.refs === 0)
    .map(([n]) => n);
  assert.deepEqual(dead, ["ViewBgWinSkin"]);
  assert.deepEqual(
    VIEW_FRAME_SKINS.UIViewFrameSkin2
      .states.slice(0, 4),
    ["default1", "default2",
     "default3", "default"]);
});

test("setTitle 落 txt_name, 背包/NPC 隐标题赋了仍不显", () => {
  const d = viewFrameSkinData({
    event: "setTitle",
    params: { value: "首领" } });
  assert.equal(d.parts.txt_name.text,
    "首领");
  assert.equal(d.parts.txt_name.visible,
    true);
  assert.equal(d.unassigned, 1);
  for (const skin of ["ViewBgWin2Skin",
      "ViewBgWin3Skin"]) {
    const h = viewFrameSkinData({
      skin, event: "setTitle",
      params: { value: "背包" } });
    assert.equal(h.parts.txt_name.text,
      "背包");
    assert.equal(h.parts.txt_name.visible,
      false);
  }
  const guard = viewFrameSkinData({
    event: "setTitle",
    params: { value: "x" },
    hosts: { txt_name: false } });
  assert.equal(guard.threw, false);
  assert.ok(guard.effects.includes(
    "titleGuardSkip"));
  assert.equal(guard.unassigned, 2);
});

test("partAdded 只 btn_close 挂两监听, 其余只走 super", () => {
  let d = viewFrameSkinData({
    event: "partAdded",
    params: { part: "btn_close" } });
  assert.equal(d.btnCloseListeners, true);
  assert.equal(d.unassigned, 1);
  d = viewFrameSkinData({
    event: "partAdded",
    params: { part: "txt_name" },
    prev: d });
  assert.ok(d.effects.includes(
    "partAddedSuperOnly"));
  assert.equal(d.btnCloseListeners, true);
});

test("onClickHandler: begin 只停冒泡, tap 音效+func+关窗三分支", () => {
  let d = viewFrameSkinData({
    event: "setParent",
    params: { value: "BossView" } });
  d = viewFrameSkinData({
    event: "onClickHandler",
    params: { type: "begin" }, prev: d });
  assert.deepEqual(d.effects,
    ["stopPropagation"]);
  d = viewFrameSkinData({
    event: "onClickHandler",
    params: { type: "tap",
      parentHasParent: false },
    prev: d });
  assert.ok(d.effects.includes("sound:VIEW"));
  assert.ok(d.effects.includes(
    "close:parent"));
  assert.ok(!d.effects.includes(
    "func.call()"));
  const layer = viewFrameSkinData({
    event: "onClickHandler",
    params: { type: "tap",
      parentHasParent: true,
      parentParentIsLayer: true },
    prev: viewFrameSkinData({
      event: "setParent",
      params: { value: "v" } }) });
  assert.ok(layer.effects.includes(
    "close:parent"));
  const nested = viewFrameSkinData({
    event: "onClickHandler",
    params: { type: "tap",
      parentHasParent: true,
      parentParentIsLayer: false },
    prev: viewFrameSkinData({
      event: "setParent",
      params: { value: "v" } }) });
  assert.ok(nested.effects.includes(
    "close:parent.parent"));
  const noParent = viewFrameSkinData({
    event: "onClickHandler",
    params: { type: "tap" } });
  assert.ok(noParent.effects.includes(
    "closeSkipNoParent"));
  const withFunc = viewFrameSkinData({
    event: "onClickHandler",
    params: { type: "tap" },
    prev: viewFrameSkinData({
      event: "setFunc",
      params: { value: "cb" } }) });
  assert.ok(withFunc.effects.includes(
    "func.call()"));
});

test("setCurrentState 默认参只认 undefined, states 外值照设落 base", () => {
  const d = viewFrameSkinData({
    skin: "UIViewFrameSkin",
    event: "setCurrentState",
    params: {} });
  assert.equal(d.currentState, "default");
  assert.equal(d.effectiveState, "default");
  const nul = viewFrameSkinData({
    skin: "UIViewFrameSkin",
    event: "setCurrentState",
    params: { value: null } });
  assert.equal(nul.currentState, null);
  assert.equal(nul.effectiveState, "base");
  const out = viewFrameSkinData({
    skin: "ViewBgWin1Skin",
    event: "setCurrentState",
    params: { value: "default5" } });
  assert.equal(out.currentState,
    "default5");
  assert.equal(out.effectiveState, "base");
});

test("UIViewFrame 状态显隐: default 无关闭钮有 btn_bg, default14 才有 bg", () => {
  const at = (state) => viewFrameSkinData({
    skin: "UIViewFrameSkin",
    event: "setCurrentState",
    params: { value: state } });
  const def = at("default");
  assert.equal(def.parts.btn_close.visible,
    false);
  assert.equal(def.parts.btn_bg.visible,
    true);
  assert.equal(def.parts.bg.visible, false);
  assert.equal(def.parts.txt_name.visible,
    true);
  const d5 = at("default5");
  assert.equal(d5.parts.btn_close.visible,
    true);
  assert.equal(d5.parts.btn_bg.visible,
    false);
  assert.equal(at("default14")
    .parts.bg.visible, true);
  assert.equal(at("default3")
    .parts.txt_name.visible, false);
  assert.equal(at("default9")
    .parts.txt_name.visible, false);
  assert.equal(def.unassigned, 4);
});

test("UIViewFrameSkin2 default4 隐 bg 与标题, 首态 default1", () => {
  const empty = viewFrameSkinData({
    skin: "UIViewFrameSkin2" });
  assert.equal(empty.currentState,
    "default1");
  assert.equal(empty.parts.bg.visible, true);
  let d = viewFrameSkinData({
    skin: "UIViewFrameSkin2",
    event: "setCurrentState",
    params: { value: "default4" } });
  d = viewFrameSkinData({
    skin: "UIViewFrameSkin2",
    event: "setTitle",
    params: { value: "快捷键" },
    prev: d });
  assert.equal(d.parts.txt_name.text,
    "快捷键");
  assert.equal(d.parts.txt_name.visible,
    false);
  assert.equal(d.parts.bg.visible, false);
  assert.equal(d.parts.btn_close.visible,
    true);
});

test("ViewBgWin 合一版 default2/3 隐标题, 其余态显", () => {
  const at = (state) => viewFrameSkinData({
    skin: "ViewBgWinSkin",
    event: "setCurrentState",
    params: { value: state } });
  assert.equal(at("default")
    .parts.txt_name.visible, true);
  assert.equal(at("default2")
    .parts.txt_name.visible, false);
  assert.equal(at("default3")
    .parts.txt_name.visible, false);
  assert.equal(at("default7")
    .parts.txt_name.visible, true);
});

test("destroy 摘监听清 parent 回池, _func 不清照录", () => {
  let d = viewFrameSkinData({
    event: "partAdded",
    params: { part: "btn_close" } });
  d = viewFrameSkinData({
    event: "setParent",
    params: { value: "v" }, prev: d });
  d = viewFrameSkinData({
    event: "setFunc",
    params: { value: "cb" }, prev: d });
  d = viewFrameSkinData({
    event: "destroy", prev: d });
  assert.equal(d.btnCloseListeners, false);
  assert.equal(d.parent, null);
  assert.equal(d.func, "cb");
  assert.ok(d.effects.includes(
    "removeBtnCloseListeners"));
  assert.ok(d.effects.includes(
    "poolReturn"));
});

test("apply 落绘制清单: Frame2 default4 隐标题与 bg, 签名", () => {
  const exml = `<?xml version="1.0"?>
<e:Skin class="UIViewFrameSkin2"
  states="default1,default2,default3,default,default4,default5"
  width="374" height="379.6"
  xmlns:e="http://ns.egret.com/eui">
  <e:Image source="kbg_3_png"/>
  <e:Image id="bg" source="get_bg"
    visible.default4="false"/>
  <e:Label id="txt_name" text=""
    visible.default4="false"/>
  <e:Button id="btn_close" label=""/>
</e:Skin>`;
  const skin = parseExmlSkin(exml);
  const list = buildDrawList(skin, {});
  let d = viewFrameSkinData({
    skin: "UIViewFrameSkin2",
    event: "setCurrentState",
    params: { value: "default4" } });
  d = viewFrameSkinData({
    skin: "UIViewFrameSkin2",
    event: "setTitle",
    params: { value: "快捷键" },
    prev: d });
  const stats = applyViewFrameSkinData(
    list, d, {});
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 2);
  const txt = list.items.find(
    (i) => i.id === "txt_name");
  assert.equal(txt.visible, false);
  assert.equal(txt.runtimeData.title,
    "快捷键");
  const bg = list.items.find(
    (i) => i.id === "bg");
  assert.equal(bg.source, "get_bg");
  assert.equal(bg.visible, false);
  assert.notEqual(
    viewFrameSkinSignature(d),
    viewFrameSkinSignature(
      viewFrameSkinData({
        skin: "UIViewFrameSkin2" })));
});
