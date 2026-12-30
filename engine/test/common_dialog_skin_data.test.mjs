// 通用对话框基类 CommonDialog
// 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构
// 核 apply; 真实资源核对走
// tools/check_skin_view
// commondialog=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  commonDialogSkinData,
  commonDialogClickIntent,
  commonDialogSetReturn,
  commonDialogOnAdded,
  commonDialogOnRemoved,
  commonDialogListItemsFor,
  applyCommonDialogSkinData,
  commonDialogSkinSignature,
} from "../src/common_dialog_skin_data.mjs";

const sample0 = () =>
  commonDialogSkinData({ events: [
    { type: "setTitle",
      value: "合成标题", stage: true },
    { type: "childrenCreated",
      stageWidth: 1280, stageHeight: 720,
      parentPresent: true, stage: true },
    { type: "onAdded",
      target: "sampleTarget" } ] });

test("空态未赋值: 标题+mask尺寸两项, 皮肤默认提示/900", () => {
  const d = commonDialogSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.titleText, "提示");
  assert.equal(d.titleAssigned, false);
  assert.equal(d.maskWidth, 900);
  assert.equal(d.maskSizeAssigned, false);
  assert.equal(d.closeVisible, true);
  assert.equal(d.unassigned, 2);
});

test("setTitle 上舞台才赋, 假标题/未上舞台残留默认", () => {
  assert.equal(sample0().titleText,
    "合成标题");
  const noStage = commonDialogSkinData({
    events: [{ type: "setTitle",
      value: "合成标题" }] });
  assert.equal(noStage.titleText, "提示");
  assert.equal(noStage.mTitle, "合成标题");
  const falsy = commonDialogSkinData({
    events: [{ type: "setTitle",
      value: "", stage: true }] });
  assert.equal(falsy.titleAssigned, false);
  // childrenCreated 时再 _UpdateTitle
  const later = commonDialogSkinData({
    events: [
      { type: "setTitle", value: "迟到标题" },
      { type: "childrenCreated",
        stageWidth: 800, stageHeight: 600,
        stage: true } ] });
  assert.equal(later.titleText, "迟到标题");
});

test("hideBtn/topBtn setter 赋 false 也恒真不可撤销", () => {
  const d = commonDialogSkinData({
    events: [
      { type: "setHideBtn", value: false },
      { type: "setTopBtn", value: false },
      { type: "childrenCreated",
        stageWidth: 1280, stageHeight: 720,
        parentPresent: true, stage: true } ] });
  assert.equal(d.mHideBtn, true);
  assert.equal(d.mTopBtn, true);
  assert.equal(d.closeVisible, false);
  assert.equal(d.topTimerScheduled, true);
  assert.ok(d.pendingSegments
    .includes("setParentTimer"));
});

test("hideBtn 在 childrenCreated 后赋值不补隐藏; 无 parent 不设定时", () => {
  const d = commonDialogSkinData({
    events: [
      { type: "childrenCreated",
        stageWidth: 1280, stageHeight: 720,
        stage: true },
      { type: "setHideBtn", value: true },
      { type: "setTopBtn", value: true } ] });
  assert.equal(d.mHideBtn, true);
  assert.equal(d.closeVisible, true);
  assert.equal(d.topTimerScheduled, false);
});

test("childrenCreated mask 尺寸=舞台, 未给舞台尺寸 pending 保持900", () => {
  const d = sample0();
  assert.equal(d.maskWidth, 1280);
  assert.equal(d.maskHeight, 720);
  assert.equal(d.maskSizeAssigned, true);
  const noSize = commonDialogSkinData({
    events: [{ type: "childrenCreated",
      stage: true }] });
  assert.equal(noSize.maskWidth, 900);
  assert.ok(noSize.pendingSegments
    .includes("stageSize"));
});

test("childrenCreated dialogMask 缺失抛错; hideBtn 且 closeBtn 缺失抛错", () => {
  const noMask = commonDialogSkinData({
    hosts: { dialogMask: false },
    events: [{ type: "childrenCreated",
      stageWidth: 1, stageHeight: 1 }] });
  assert.equal(noMask.threw, true);
  assert.equal(noMask.throwStage,
    "childrenCreatedMask");
  const noClose = commonDialogSkinData({
    hosts: { dialogCloseBtn: false },
    events: [
      { type: "setHideBtn", value: true },
      { type: "childrenCreated",
        stageWidth: 1, stageHeight: 1 } ] });
  assert.equal(noClose.throwStage,
    "childrenCreatedCloseBtn");
  assert.equal(noClose.maskWidth, 1);
});

test("SetReturnButton 塞入缓存隐藏, 假值恢复, cache 假不动", () => {
  let s = { dialogReturnBtn: "btnA",
    cacheReturnBtn: null };
  s = commonDialogSetReturn(s, "btnB");
  assert.equal(s.dialogReturnBtn, "btnB");
  assert.equal(s.cacheReturnBtn, "btnA");
  assert.equal(s.hiddenBtn, "btnA");
  // 再塞覆盖 cache, btnA 保持隐藏丢失
  s = commonDialogSetReturn(s, "btnC");
  assert.equal(s.cacheReturnBtn, "btnB");
  s = commonDialogSetReturn(s, null);
  assert.equal(s.dialogReturnBtn, "btnB");
  assert.equal(s.shownBtn, "btnB");
  assert.equal(s.cacheReturnBtn, null);
  s = commonDialogSetReturn(s, null);
  assert.equal(s.dialogReturnBtn, "btnB");
});

test("OnAdded 隐藏他人 mask 入表可重复, 自己被隐藏保持隐藏", () => {
  const list = commonDialogOnAdded(
    [{ id: "other", maskVisible: true },
     null], "self", false);
  assert.equal(list[0].maskVisible, false);
  assert.equal(list[1], null);
  // selfMaskVisible=false 照录
  assert.deepEqual(list[2],
    { id: "self", maskVisible: false });
  const dup = commonDialogOnAdded(
    list, "self");
  assert.equal(dup.filter(
    (e) => e && e.id === "self").length, 2);
  assert.equal(dup[0].maskVisible, false);
});

test("OnRemoved 逆序 splice this/null 显形他人; this 不在表尾残留", () => {
  const r = commonDialogOnRemoved(
    [{ id: "other", maskVisible: false },
     { id: "self", maskVisible: true },
     null], "self");
  assert.deepEqual(r.list,
    [{ id: "other", maskVisible: true }]);
  assert.equal(r.restoredId, "other");
  assert.deepEqual(r.removed,
    [null, "self"]);
  const buried = commonDialogOnRemoved(
    [{ id: "self", maskVisible: true },
     { id: "other", maskVisible: false }],
    "self");
  assert.equal(buried.list.length, 2);
  assert.equal(buried.list[1].maskVisible,
    true);
  assert.deepEqual(buried.removed, []);
});

test("onAdded/onRemoved 绑定与 closeBtn 误加监听泄漏", () => {
  const added = sample0();
  assert.equal(added.boundClose, true);
  assert.equal(added.closeBindCount, 1);
  assert.equal(added.boundMask, true);
  assert.equal(added.boundReturn, false);
  assert.equal(added.target, "sampleTarget");
  const removed = commonDialogSkinData({
    prev: added,
    events: [{ type: "onRemoved" }] });
  assert.equal(removed.boundMask, false);
  assert.equal(removed.boundClose, true);
  assert.equal(removed.closeBindCount, 2);
  assert.equal(removed.dialogList.length, 0);
});

test("onAdded dialogMask 缺失已入表已绑后抛错", () => {
  const d = commonDialogSkinData({
    hosts: { dialogMask: false },
    events: [{ type: "onAdded",
      target: "t" }] });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "onAddedMask");
  assert.equal(d.dialogList.length, 1);
  assert.equal(d.closeBindCount, 1);
  assert.equal(d.boundMask, false);
});

test("_OnClick: return 不受 hideBtn, mask fallthrough, notClickMask 拦", () => {
  const base = { hasReturnBtn: true,
    hasTarget: true };
  assert.equal(commonDialogClickIntent({
    ...base, which: "dialogReturnBtn",
    hideBtn: true }).closes, 1);
  assert.equal(commonDialogClickIntent({
    ...base, which: "dialogMask" }).closes,
    1);
  assert.equal(commonDialogClickIntent({
    ...base, which: "dialogMask",
    notClickMask: true }).closes, 0);
  assert.equal(commonDialogClickIntent({
    ...base, which: "dialogCloseBtn",
    hideBtn: true }).closes, 0);
  assert.equal(commonDialogClickIntent({
    ...base, which: "bg" }).kind, "none");
  // return 与 close 同体二次 _Close
  assert.equal(commonDialogClickIntent({
    ...base, which: "dialogReturnBtn",
    sameAs: "dialogCloseBtn" }).closes, 2);
});

test("_Close 意图: callback 优先, 无 callback 关 target, 皆无 noop", () => {
  assert.equal(commonDialogClickIntent({
    which: "dialogCloseBtn",
    hasCallback: true,
    hasTarget: true }).kind, "callback");
  assert.equal(commonDialogClickIntent({
    which: "dialogCloseBtn",
    hasTarget: true }).kind, "closeTarget");
  assert.equal(commonDialogClickIntent({
    which: "dialogCloseBtn" }).kind, "noop");
});

test("apply 仿皮肤: 标题/mask尺寸可见/close可见与宿主", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="CommonDialogSkin"
  xmlns:e="http://ns.egret.com/eui"
  width="426" height="301">
  <e:Image id="dialogMask"
    source="common_json.dialog_mask"
    width="900" height="900" alpha="0.5"/>
  <e:Group width="426">
    <e:Image id="bg" source="bg_tipstc2_png"/>
    <e:Label id="titleLabel" text="提示"/>
    <e:Button id="dialogCloseBtn" label=""/>
  </e:Group>
</e:Skin>`, "CommonDialogSkin");
  const d = sample0();
  const list = buildDrawList(skin, {
    listItemsFor:
      commonDialogListItemsFor(d) });
  const stats = applyCommonDialogSkinData(
    list, d);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const title = list.items.find(
    (i) => i.id === "titleLabel");
  assert.equal(title.label?.text
    ?? title.runtimeData?.text, "合成标题");
  const mask = list.items.find(
    (i) => i.id === "dialogMask");
  assert.equal(mask.rect.width, 1280);
  assert.equal(mask.rect.height, 720);
  assert.equal(mask.runtimeData.width, 1280);
  assert.equal(mask.runtimeData.height, 720);
  assert.ok(commonDialogSkinSignature(d)
    .includes("CommonDialogSkin"));
  // 空态不赋标题残留皮肤默认
  const empty = commonDialogSkinData({});
  const list2 = buildDrawList(skin, {});
  const stats2 = applyCommonDialogSkinData(
    list2, empty);
  assert.equal(stats2.unassigned, 2);
  assert.equal(list2.items.find(
    (i) => i.id === "titleLabel")
    .runtimeData, undefined);
});
