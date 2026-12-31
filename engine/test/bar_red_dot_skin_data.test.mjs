// common 进度条/红点皮肤组
// 1:1 数据赋值测试: 宿主
// params 喂状态机, 仿真实皮肤
// 结构核 apply; 真实资源核对
// 走 tools/check_skin_view
// barreddot=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  BAR_RED_DOT_SKINS,
  barRedDotSkinData,
  barNearestValidValue,
  applyBarRedDotSkinData,
  barRedDotSkinSignature,
} from "../src/bar_red_dot_skin_data.mjs";

test("空态未赋值: bar3 默认 common_slider_t/空标签, 五皮肤 refs 照录", () => {
  const d = barRedDotSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.parts.thumb.source,
    "common_slider_t");
  assert.equal(d.parts.labelDisplay.text, "");
  assert.equal(d.unassigned, 2);
  assert.equal(Object.keys(BAR_RED_DOT_SKINS)
    .length, 5);
  assert.equal(BAR_RED_DOT_SKINS.bar1Skin.refs, 0);
  assert.equal(BAR_RED_DOT_SKINS.bar2Skin.refs, 0);
  assert.equal(BAR_RED_DOT_SKINS.bar3Skin.refs, 3);
  assert.equal(BAR_RED_DOT_SKINS.bar4Skin.refs, 1);
  assert.equal(
    BAR_RED_DOT_SKINS.RedDotSkin.refs, 126);
});

test("ProgressBar slash 口径: thumb 按 value/maximum 裁, source 不改", () => {
  const d = barRedDotSkinData({
    event: "progress",
    params: { labelKind: "slash",
      maximum: 200, value: 50,
      hostWidth: 324, hostHeight: 20 } });
  assert.equal(d.value, 50);
  assert.equal(d.thumbRect.width, 81);
  assert.equal(d.thumbRect.height, 20);
  assert.equal(d.parts.labelDisplay.text,
    "50/200");
  assert.equal(d.parts.thumb.source,
    "common_slider_t");
  assert.equal(d.unassigned, 0);
});

test("ProgressBar 默认标签带空格斜杠 + percent 口径", () => {
  const def = barRedDotSkinData({
    skin: "bar4Skin", event: "progress",
    params: { maximum: 100, value: 30,
      hostWidth: 200, hostHeight: 16 } });
  assert.equal(def.parts.labelDisplay.text,
    "30 / 100");
  assert.equal(def.parts.thumb.source, "tq_jdt");
  const pct = barRedDotSkinData({
    event: "progress",
    params: { labelKind: "percent",
      maximum: 100, value: 130,
      hostWidth: 298, hostHeight: 15 } });
  assert.equal(pct.value, 100);
  assert.equal(pct.parts.labelDisplay.text,
    "100%");
  assert.equal(pct.thumbRect.width, 298);
});

test("bar1 无 labelDisplay 只裁 thumb; bar2 标签照赋", () => {
  const b1 = barRedDotSkinData({
    skin: "bar1Skin", event: "progress",
    params: { maximum: 100, value: 25,
      hostWidth: 400, hostHeight: 10 } });
  assert.equal(b1.parts.thumb.source, "bg_exp_0");
  assert.equal(b1.thumbRect.width, 100);
  assert.equal(b1.unassigned, 0);
  const b2 = barRedDotSkinData({
    skin: "bar2Skin", event: "progress",
    params: { maximum: 100, value: 25,
      hostWidth: 400, hostHeight: 10 } });
  assert.equal(b2.parts.thumb.source,
    "guild_json.guild_jingyantiao");
  assert.equal(b2.parts.labelDisplay.text,
    "25 / 100");
});

test("Range 怪癖: maximum=false 变0/value 夹取/snap 取近", () => {
  const zero = barRedDotSkinData({
    event: "progress",
    params: { labelKind: "slash",
      maximum: false, value: 10,
      hostWidth: 324, hostHeight: 20 } });
  assert.equal(zero.maximum, 0);
  assert.equal(zero.value, 0);
  assert.ok(Number.isNaN(zero.thumbRect.width));
  assert.equal(zero.parts.labelDisplay.text,
    "0/0");
  assert.equal(barNearestValidValue(
    13, 5, 0, 100), 15);
  assert.equal(barNearestValidValue(
    12, 5, 0, 100), 10);
  assert.equal(barNearestValidValue(
    -3, 1, 0, 100), 0);
  assert.equal(barNearestValidValue(
    7, 0, 10, 100), 10);
});

test("minimum 非零分母仍 maximum + RTL/BTT rect", () => {
  const d = barRedDotSkinData({
    event: "progress",
    params: { maximum: 100, minimum: 50,
      value: 50, hostWidth: 200,
      hostHeight: 20 } });
  assert.equal(d.thumbRect.width, 100);
  const rtl = barRedDotSkinData({
    event: "progress",
    params: { maximum: 100, value: 25,
      direction: "RTL",
      hostWidth: 200, hostHeight: 20 } });
  assert.deepEqual(rtl.thumbRect,
    { x: 150, y: 0, width: 50, height: 20 });
  assert.equal(rtl.thumbX, 150);
  const btt = barRedDotSkinData({
    event: "progress",
    params: { maximum: 100, value: 25,
      direction: "BTT",
      hostWidth: 200, hostHeight: 80 } });
  assert.deepEqual(btt.thumbRect,
    { x: 0, y: 60, width: 200, height: 20 });
});

test("动画中用 animationValue + 在舞台才挂 slide 动画透出", () => {
  const d = barRedDotSkinData({
    event: "progress",
    params: { labelKind: "slash",
      maximum: 100, value: 80,
      onStage: true,
      hostWidth: 200, hostHeight: 20 } });
  assert.ok(d.effects.includes(
    "slideAnimation:500"));
  const mid = barRedDotSkinData({
    event: "updateSkinDisplayList",
    params: { animationPlaying: true,
      animationValue: 40,
      hostWidth: 200, hostHeight: 20 },
    prev: d });
  assert.equal(mid.thumbRect.width, 80);
  assert.equal(mid.parts.labelDisplay.text,
    "40/100");
  assert.equal(mid.value, 80);
});

test("RedDot updateShow: 1红/2橙/其余隐 source 残留", () => {
  const red = barRedDotSkinData({
    skin: "RedDotSkin", event: "updateShow",
    params: { result: 1 } });
  assert.equal(red.parts.img.source,
    "common_hongdian");
  assert.equal(red.hostVisible, true);
  assert.equal(red.redDots, 1);
  const orange = barRedDotSkinData({
    skin: "RedDotSkin", event: "updateShow",
    params: { result: 2 }, prev: red });
  assert.equal(orange.parts.img.source,
    "common_chengdian");
  const hide = barRedDotSkinData({
    skin: "RedDotSkin", event: "updateShow",
    params: { result: 0 }, prev: orange });
  assert.equal(hide.hostVisible, false);
  assert.equal(hide.parts.img.source,
    "common_chengdian");
  assert.equal(hide.redDots, 0);
});

test("RedDot setRedImg 只换图不拨 visible, 非1/2 全残留", () => {
  const hide = barRedDotSkinData({
    skin: "RedDotSkin", event: "updateShow",
    params: { result: 0 } });
  const d = barRedDotSkinData({
    skin: "RedDotSkin", event: "setRedImg",
    params: { t: 2 }, prev: hide });
  assert.equal(d.parts.img.source,
    "common_chengdian");
  assert.equal(d.hostVisible, false);
  const keep = barRedDotSkinData({
    skin: "RedDotSkin", event: "setRedImg",
    params: { t: 3 }, prev: d });
  assert.equal(keep.parts.img.source,
    "common_chengdian");
  const noImg = barRedDotSkinData({
    skin: "RedDotSkin", event: "setRedImg",
    params: { t: 1 }, hosts: { img: false } });
  assert.equal(noImg.threw, true);
  assert.equal(noImg.throwStage, "img");
});

test("RedDot 函数解析/param/delay 守卫 + 无函数 updateShow 抛错", () => {
  const bad = barRedDotSkinData({
    skin: "RedDotSkin", event: "updateShow",
    params: {} });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "updateShowFunction");
  const set = barRedDotSkinData({
    skin: "RedDotSkin",
    event: "setUpdateShowFunctions",
    params: { value: "GhostMgr.getRed",
      resolved: true } });
  assert.equal(set.updateShowFunction,
    "GhostMgr.getRed");
  assert.ok(set.effects.includes(
    "delayUpdateShow:500"));
  const miss = barRedDotSkinData({
    skin: "RedDotSkin",
    event: "setUpdateShowFunctions",
    params: { value: "Nope.nope",
      resolved: false } });
  assert.equal(miss.updateShowFunction, null);
  assert.ok(miss.pendingSegments.includes(
    "updateShowFunctionLookup"));
  assert.ok(!miss.effects.includes(
    "delayUpdateShow:500"));
  const withParam = barRedDotSkinData({
    skin: "RedDotSkin", event: "setParam",
    params: { value: 7 }, prev: set });
  assert.equal(withParam.param, 7);
  const shown = barRedDotSkinData({
    skin: "RedDotSkin", event: "updateShow",
    params: { result: 1 }, prev: withParam });
  assert.ok(shown.effects.includes(
    "callWithParam"));
});

test("RedDot showMessages 监听拆分 + 下舞台清理", () => {
  const fn = barRedDotSkinData({
    skin: "RedDotSkin",
    event: "setUpdateShowFunctions",
    params: { value: "GhostMgr.getRed",
      resolved: true } });
  const d = barRedDotSkinData({
    skin: "RedDotSkin",
    event: "setShowMessages",
    params: {
      value: "GhostMgr.post_31_1;GhostMgr.post_31_2",
      hasParent: true,
      resolvedMessages: ["GhostMgr.post_31_1"] },
    prev: fn });
  assert.deepEqual(d.listeners,
    ["GhostMgr.post_31_1"]);
  const off = barRedDotSkinData({
    skin: "RedDotSkin",
    event: "removeFromStage", prev: d });
  assert.deepEqual(off.listeners, []);
  assert.ok(off.effects.includes(
    "removeObserve"));
  const noFn = barRedDotSkinData({
    skin: "RedDotSkin",
    event: "setShowMessages",
    params: { value: "A.b", hasParent: true,
      resolvedMessages: ["A.b"] } });
  assert.deepEqual(noFn.listeners, []);
});

test("apply 落绘制清单 bar3/RedDot + signature", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="bar3Skin" xmlns:e="http://ns.egret.com/eui">
<e:Image id="thumb" left="0" right="0" top="0" bottom="0" source="common_slider_t"/>
<e:Label id="labelDisplay" text=""/>
</e:Skin>`);
  const list = buildDrawList(skin,
    { width: 324, height: 20 });
  const d = barRedDotSkinData({
    event: "progress",
    params: { labelKind: "slash",
      maximum: 200, value: 50,
      hostWidth: 324, hostHeight: 20 } });
  const stats = applyBarRedDotSkinData(
    list, d, {});
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const label = list.items.find(
    (i) => i.id === "labelDisplay");
  assert.equal(label.label.text, "50/200");
  const thumb = list.items.find(
    (i) => i.id === "thumb");
  assert.equal(thumb.runtimeData.thumbRect
    .width, 81);
  const redSkin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="RedDotSkin" xmlns:e="http://ns.egret.com/eui">
<e:Image id="img" source="common_hongdian"/>
</e:Skin>`);
  const redList = buildDrawList(redSkin,
    { width: 20, height: 20 });
  const hide = barRedDotSkinData({
    skin: "RedDotSkin", event: "updateShow",
    params: { result: 0 } });
  applyBarRedDotSkinData(redList, hide, {});
  const img = redList.items.find(
    (i) => i.id === "img");
  assert.equal(img.visible, false);
  assert.equal(img.effectiveVisible, false);
  assert.ok(barRedDotSkinSignature(d)
    .includes("bar3Skin"));
  assert.equal(barRedDotSkinSignature(null),
    "none");
});
