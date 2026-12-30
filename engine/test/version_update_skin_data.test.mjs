// 版本更新窗 VersionUpdateSkin
// 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构
// 核 apply; 真实资源核对走
// tools/check_skin_view
// versionupdate=sample[0-2|-empty]。
// reload 只透出计数, 测试不真刷新。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  VERSION_UPDATE_SKIN,
  VERSION_UPDATE_COMMON241,
  versionUpdateSkinData,
  versionUpdateListItemsFor,
  applyVersionUpdateSkinData,
  versionUpdateSkinSignature,
} from "../src/version_update_skin_data.mjs";

test("空态未赋值: 473x346 静态标题/钮, touchEnabled假, 未赋值2", () => {
  const d = versionUpdateSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(VERSION_UPDATE_SKIN.width, 473);
  assert.equal(VERSION_UPDATE_SKIN.height, 346);
  assert.equal(d.className, "VersionUpdateView");
  assert.equal(d.touchEnabled, false);
  assert.equal(d.title, "提 示");
  assert.equal(d.titleAssigned, false);
  assert.equal(d.btnLabel, "确 定");
  assert.equal(d.btnLabelAssigned, false);
  assert.equal(d.unassigned, 2);
});

test("openView: 新实例 stage100, 监听+绑钮+241文案+撑满舞台", () => {
  const d = versionUpdateSkinData({
    events: [{ type: "openView",
      stageWidth: 1280, stageHeight: 720 }] });
  assert.equal(d.instanceCount, 1);
  assert.equal(d.stageIndex, 100);
  assert.equal(d.resizeListener, true);
  assert.equal(d.boundClose, true);
  assert.equal(d.text, VERSION_UPDATE_COMMON241);
  assert.match(d.text, /游戏已更新/);
  assert.equal(d.width, 1280);
  assert.equal(d.height, 720);
  assert.equal(d.opened, true);
  assert.equal(d.unassigned, 0);
});

test("case21 调用: 缺break穿透default照录", () => {
  const d = versionUpdateSkinData({
    events: [{ type: "openView",
      viaNoticeCase21: true }] });
  assert.equal(d.fallthroughDefault, true);
  const plain = versionUpdateSkinData({
    events: [{ type: "openView" }] });
  assert.equal(plain.fallthroughDefault, false);
});

test("open 参数全忽略, 重复open绑钮/监听计数累加文案重赋", () => {
  const d = versionUpdateSkinData({
    events: [
      { type: "open", arg: "x", arg2: 9 },
      { type: "open", arg: null },
    ] });
  assert.equal(d.openCount, 2);
  assert.equal(d.bindCount, 2);
  assert.equal(d.resizeListenerAdds, 2);
  assert.equal(d.text, VERSION_UPDATE_COMMON241);
});

test("重复 openView 叠新实例互不关闭", () => {
  const d = versionUpdateSkinData({
    events: [{ type: "openView" },
      { type: "openView" }] });
  assert.equal(d.instanceCount, 2);
  assert.equal(d.openCount, 2);
  assert.equal(d.closed, false);
});

test("stage 缺失: addChildAt 先抛 open 不达", () => {
  const d = versionUpdateSkinData({
    hosts: { stage: false },
    events: [{ type: "openView" }] });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "stage.addChildAt");
  assert.equal(d.openCount, 0);
  assert.equal(d.textAssigned, false);
  assert.equal(d.unassigned, 2);
});

test("strLab 缺失: 监听与绑钮已生效, onResize 不达", () => {
  const d = versionUpdateSkinData({
    hosts: { strLab: false },
    events: [{ type: "open",
      stageWidth: 1280, stageHeight: 720 }] });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "strLab.text");
  assert.equal(d.resizeListener, true);
  assert.equal(d.boundClose, true);
  assert.equal(d.width, 473);
  assert.equal(d.opened, false);
});

test("closeBtn 缺失: 绑钮只记error不抛, 文案照赋, 点击不达", () => {
  const d = versionUpdateSkinData({
    hosts: { closeBtn: false },
    events: [{ type: "open" },
      { type: "click", target: "closeBtn" }] });
  assert.equal(d.threw, false);
  assert.equal(d.bindErrors, 1);
  assert.equal(d.textAssigned, true);
  assert.equal(d.action, "none");
  assert.equal(d.branch, "clickUnbound");
  assert.equal(d.reloadCount, 0);
  assert.ok(d.pendingSegments
    .includes("closeBtnBindError"));
});

test("点确定: 只透出reload不关窗不解绑, 连点计数", () => {
  const d = versionUpdateSkinData({
    events: [{ type: "openView" },
      { type: "click", target: "closeBtn" },
      { type: "click", target: "closeBtn" }] });
  assert.equal(d.action, "reload");
  assert.equal(d.reloadCount, 2);
  assert.equal(d.closed, false);
  assert.equal(d.boundClose, true);
  assert.equal(d.opened, true);
});

test("点其它/未开点确定: 无行动", () => {
  const other = versionUpdateSkinData({
    events: [{ type: "open" },
      { type: "click", target: "strLab" }] });
  assert.equal(other.action, "none");
  assert.equal(other.branch, "clickOther");
  const unbound = versionUpdateSkinData({
    events: [{ type: "click",
      target: "closeBtn" }] });
  assert.equal(unbound.branch, "clickUnbound");
  assert.equal(unbound.reloadCount, 0);
});

test("resize: 有监听跟随舞台, close后无监听不跟", () => {
  const d = versionUpdateSkinData({
    events: [{ type: "open",
        stageWidth: 1280, stageHeight: 720 },
      { type: "resize",
        stageWidth: 800, stageHeight: 600 }] });
  assert.equal(d.width, 800);
  assert.equal(d.height, 600);
  const after = versionUpdateSkinData({
    prev: d,
    events: [{ type: "close" },
      { type: "resize",
        stageWidth: 640, stageHeight: 480 }] });
  assert.equal(after.branch, "resizeNoListener");
  assert.equal(after.width, 800);
});

test("close: super数组整包+移监听+解绑+Naoc, 二次不抛", () => {
  const d = versionUpdateSkinData({
    events: [{ type: "openView" },
      { type: "close" }, { type: "close" }] });
  assert.equal(d.threw, false);
  assert.equal(d.superCloseArgWasArray, true);
  assert.equal(d.closeCount, 2);
  assert.equal(d.resizeListener, false);
  assert.equal(d.resizeRemoved, 2);
  assert.equal(d.unbindCount, 2);
  assert.equal(d.naocCount, 2);
  assert.equal(d.boundClose, false);
});

test("未知事件记pending; prev残留文案承接", () => {
  const first = versionUpdateSkinData({
    events: [{ type: "open" }] });
  const d = versionUpdateSkinData({
    prev: first,
    events: [{ type: "bogus" }] });
  assert.equal(d.branch, "unknownEvent");
  assert.ok(d.pendingSegments
    .includes("unknownEvent"));
  assert.equal(d.text, VERSION_UPDATE_COMMON241);
  assert.equal(d.unassigned, 0);
});

test("apply: 仿皮肤结构核赋值/静态标题/签名", () => {
  const skin = parseExmlSkin(
    `<e:Skin class="VersionUpdateSkin" `
    + `xmlns:e="http://ns.egret.com/eui" `
    + `width="473" height="346">`
    + `<e:Group horizontalCenter="0" `
    + `verticalCenter="0">`
    + `<e:Label id="txt_name" text="提 示"/>`
    + `<e:Label id="strLab" text="" `
    + `width="394" height="180"/>`
    + `<e:Button id="closeBtn" `
    + `label="确 定" x="181" y="286" `
    + `width="109" height="44"/>`
    + `</e:Group></e:Skin>`);
  const list = buildDrawList(skin, {});
  const data = versionUpdateSkinData({
    events: [{ type: "openView",
        viaNoticeCase21: true },
      { type: "click", target: "closeBtn" }] });
  const stats = applyVersionUpdateSkinData(
    list, data, {});
  assert.equal(stats.hostMissing.length, 0);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items
    .find((i) => i.id === id);
  assert.equal(
    byId("txt_name").runtimeData.text, "提 示");
  assert.equal(
    byId("txt_name").runtimeData.textAssigned,
    false);
  assert.match(
    byId("strLab").runtimeData.text, /最佳体验/);
  assert.equal(
    byId("closeBtn").runtimeData.label, "确 定");
  assert.equal(
    byId("closeBtn").runtimeData.action, "reload");
  assert.equal(
    versionUpdateListItemsFor(data)(), null);
  assert.match(
    versionUpdateSkinSignature(data),
    /VersionUpdateView/);
  assert.equal(
    versionUpdateSkinSignature(null), "none");
});
