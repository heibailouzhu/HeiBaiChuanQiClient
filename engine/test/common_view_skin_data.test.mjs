// 通用确认窗 CommonViewSkin 三宿主
// 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构
// 核 apply; 真实资源核对走
// tools/check_skin_view
// commonview=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  COMMON_VIEW_SKIN,
  COMMON_VIEW_COMMON217,
  commonViewReplace,
  commonViewMinutes,
  commonViewSkinData,
  commonViewListItemsFor,
  applyCommonViewSkinData,
  commonViewSkinSignature,
} from "../src/common_view_skin_data.mjs";

const initOpen = (host, openEv) =>
  commonViewSkinData({ host, events: [
    { type: "init" }, openEv ] });

test("空态未赋值: 426x301 四部件, 未赋值4", () => {
  const d = commonViewSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(COMMON_VIEW_SKIN.width, 426);
  assert.equal(COMMON_VIEW_SKIN.height, 301);
  assert.equal(d.host, "jump");
  assert.equal(d.className, "JumpTipsView");
  assert.equal(d.btnCofimLabel, "确定");
  assert.equal(d.btnCloseLabel, "取消");
  assert.equal(d.strAlign, "left");
  assert.equal(d.unassigned, 4);
});

test("replace/minutes: undefined 照拼, 秒取整分钟", () => {
  assert.equal(
    commonViewReplace("%s-%s", undefined, 3),
    "undefined-3");
  assert.equal(commonViewMinutes(1800), "30");
  assert.equal(commonViewMinutes(1799), "29");
  assert.equal(commonViewMinutes(59), "0");
});

test("init 三宿主: 标题提示, Jump 改名居中, GoToMap 左对齐", () => {
  const j = commonViewSkinData({
    host: "jump",
    events: [{ type: "init" }] });
  assert.equal(j.title, "提示");
  assert.equal(j.strAlign, "center");
  assert.equal(j.btnCloseLabel, "前往查看");
  assert.equal(j.closeLabelAssigned, true);
  const g = commonViewSkinData({
    host: "gotomap",
    events: [{ type: "init" }] });
  assert.equal(g.strAlign, "left");
  assert.equal(g.btnCloseLabel, "取消");
  const u = commonViewSkinData({
    host: "useitem",
    events: [{ type: "init" }] });
  assert.equal(u.strAlign, "center");
  assert.equal(u.btnCloseLabel, "取消");
});

test("init dragDropUI 缺失: setParent 先抛, 改名不达", () => {
  const d = commonViewSkinData({
    host: "jump",
    hosts: { dragDropUI: false },
    events: [{ type: "init" }] });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "dragDropUI.setParent");
  assert.equal(d.titleAssigned, false);
  assert.equal(d.btnCloseLabel, "取消");
  assert.equal(d.strAlign, "left");
});

test("Jump open: 文案+目标无条件赋值, 两钮绑定", () => {
  const d = initOpen("jump", {
    type: "open",
    arg: COMMON_VIEW_COMMON217,
    arg2: "app.SetUpView", arg3: [6] });
  assert.equal(d.opened, true);
  assert.match(d.text, /智能回收/);
  assert.equal(d.jumpApp, "app.SetUpView");
  assert.deepEqual(d.jumpData, [6]);
  assert.equal(d.boundClose, true);
  assert.equal(d.boundCofim, true);
  assert.equal(d.unassigned, 0);
});

test("Jump 假文案残留, 目标传 undefined 覆盖旧值", () => {
  const first = initOpen("jump", {
    type: "open", arg: "旧文案",
    arg2: "app.SetUpView", arg3: [6] });
  const d = commonViewSkinData({
    host: "jump", prev: first,
    events: [{ type: "open" }] });
  assert.equal(d.text, "旧文案");
  assert.equal(d.jumpApp, null);
  assert.equal(d.jumpData, null);
});

test("Jump 点前往查看: 先开目标窗再关, 解绑销毁", () => {
  const d = commonViewSkinData({
    host: "jump", events: [
      { type: "init" },
      { type: "open", arg: "x",
        arg2: "app.SetUpView", arg3: [6] },
      { type: "click", target: "btnClose" },
    ] });
  assert.equal(d.action, "jump");
  assert.equal(d.jumpTarget, "app.SetUpView");
  assert.deepEqual(d.jumpArgs, [6]);
  assert.equal(d.closed, true);
  assert.equal(d.dragNull, true);
  assert.equal(d.unbindCloseCount, 1);
  assert.equal(d.superCloseArgWasArray, true);
});

test("Jump 点确定只关窗不跳转", () => {
  const d = commonViewSkinData({
    host: "jump", events: [
      { type: "init" },
      { type: "open", arg: "x",
        arg2: "app.SetUpView", arg3: [6] },
      { type: "click", target: "btnCofim" },
    ] });
  assert.equal(d.action, "close");
  assert.equal(d.jumpTarget, null);
  assert.equal(d.closed, true);
});

test("GoToMap open: 驻守文案填地图名与分钟", () => {
  const d = initOpen("gotomap", {
    type: "open", arg: 1800,
    sceneName: "比奇城" });
  assert.match(d.text,
    /在比奇城驻守30分钟/);
  assert.match(d.text, /任务失败/);
  assert.equal(d.strAlign, "left");
});

test("GoToMap 地图缺失拼 undefined, arg0 文案残留", () => {
  const d = initOpen("gotomap", {
    type: "open", arg: 600 });
  assert.match(d.text, /在undefined驻守10分钟/);
  const again = commonViewSkinData({
    host: "gotomap", prev: d,
    events: [{ type: "open", arg: 0,
      sceneName: "盟重" }] });
  assert.equal(again.text, d.text);
});

test("GoToMap 点确定纯 noop 不关窗, 点取消才关", () => {
  const base = [
    { type: "init" },
    { type: "open", arg: 600,
      sceneName: "比奇城" } ];
  const noop = commonViewSkinData({
    host: "gotomap", events: [...base,
      { type: "click", target: "btnCofim" }] });
  assert.equal(noop.action, "noop");
  assert.equal(noop.opened, true);
  assert.equal(noop.closed, false);
  const shut = commonViewSkinData({
    host: "gotomap", events: [...base,
      { type: "click", target: "btnClose" }] });
  assert.equal(shut.action, "close");
  assert.equal(shut.closed, true);
});

test("UseItem open+确定: 文案填物名, 有件用物后关窗", () => {
  const d = commonViewSkinData({
    host: "useitem", events: [
      { type: "init" },
      { type: "open", arg: 1001,
        item: { id: 1001, name: "宝箱钥匙" } },
      { type: "click", target: "btnCofim",
        bagItem: { series: 42,
          wItemId: 1001 } },
    ] });
  assert.equal(d.text, "是否确认使用宝箱钥匙");
  assert.equal(d.action, "useItem");
  assert.equal(d.usedSeries, 42);
  assert.equal(d.usedWItemId, 1001);
  assert.equal(d.closed, true);
});

test("UseItem 无件静默关窗; 缺行文案残留不用物; 无参残留旧物", () => {
  const open = {
    type: "open", arg: 1001,
    item: { id: 1001, name: "宝箱钥匙" } };
  const missing = commonViewSkinData({
    host: "useitem", events: [
      { type: "init" }, open,
      { type: "click", target: "btnCofim" },
    ] });
  assert.equal(missing.action,
    "useItemMissing");
  assert.equal(missing.usedSeries, null);
  assert.equal(missing.closed, true);
  const first = initOpen("useitem", open);
  const noRow = commonViewSkinData({
    host: "useitem", prev: first,
    events: [{ type: "open", arg: 9999,
      item: null },
      { type: "click", target: "btnCofim",
        bagItem: { series: 1,
          wItemId: 9999 } }] });
  assert.equal(noRow.text, first.text);
  assert.equal(noRow.itemDataPresent, false);
  assert.equal(noRow.action, "close");
  const residual = commonViewSkinData({
    host: "useitem", prev: first,
    events: [{ type: "open" },
      { type: "click", target: "btnCofim",
        bagItem: { series: 7,
          wItemId: 1001 } }] });
  assert.equal(residual.action, "useItem");
  assert.equal(residual.usedSeries, 7);
});

test("二次 close: dragDropUI 已 null 抛错解绑不达; apply 核对", () => {
  const d = commonViewSkinData({
    host: "jump", events: [
      { type: "init" },
      { type: "open", arg: "x" },
      { type: "close" },
      { type: "close" },
    ] });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "dragDropUI.destroy");
  assert.equal(d.closeCount, 2);
  assert.equal(d.unbindCloseCount, 1);
  // apply: 仿皮肤结构
  const skin = parseExmlSkin(
    `<e:Skin class="CommonViewSkin" `
    + `xmlns:e="http://ns.egret.com/eui" `
    + `width="426" height="301">`
    + `<e:Group id="dragDropUI" `
    + `width="426" height="301">`
    + `<e:Label id="txt_name" text=""/>`
    + `</e:Group>`
    + `<e:Label id="strLab" text="" `
    + `width="380" height="172"/>`
    + `<e:Button id="btnCofim" `
    + `label="确定" x="70" y="238" `
    + `width="109" height="44"/>`
    + `<e:Button id="btnClose" `
    + `label="取消" x="260" y="239" `
    + `width="109" height="44"/>`
    + `</e:Skin>`);
  const list = buildDrawList(skin, {});
  const data = initOpen("jump", {
    type: "open",
    arg: COMMON_VIEW_COMMON217,
    arg2: "app.SetUpView", arg3: [6] });
  const stats = applyCommonViewSkinData(
    list, data, {});
  assert.equal(stats.hostMissing.length, 0);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items
    .find((i) => i.id === id);
  assert.equal(
    byId("txt_name").runtimeData.text,
    "提示");
  assert.match(
    byId("strLab").runtimeData.text,
    /智能回收/);
  assert.equal(
    byId("btnClose").runtimeData.label,
    "前往查看");
  assert.equal(
    commonViewListItemsFor(data)(), null);
  assert.match(
    commonViewSkinSignature(data),
    /JumpTipsView/);
  assert.equal(
    commonViewSkinSignature(null), "none");
});
