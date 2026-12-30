// 活动通用提示窗 ActivityCommonViewSkin
// 四宿主 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构核 apply;
// 真实资源核对走 tools/check_skin_view
// activitycommon=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  ACTIVITY_COMMON_SKIN,
  ACTIVITY_COMMON_HOSTS,
  activityCommonSkinData,
  activityCommonListItemsFor,
  applyActivityCommonSkinData,
  activityCommonSkinSignature,
} from "../src/activity_common_skin_data.mjs";

test("空态未赋值: 宽470无高, 静态钮知道了, _actID-1, 未赋值3", () => {
  const d = activityCommonSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(ACTIVITY_COMMON_SKIN.width, 470);
  assert.equal(ACTIVITY_COMMON_SKIN.height, null);
  assert.equal(d.className, "ActivityCommonView");
  assert.equal(d.btnLabel, "知道了");
  assert.equal(d.btnLabelAssigned, false);
  assert.equal(d.actID, -1);
  assert.equal(d.unassigned, 3);
  assert.deepEqual(
    Object.values(ACTIVITY_COMMON_HOSTS),
    ["ActivityCommonView",
      "ActivityWarTipsView",
      "BagWareHouseTipsView",
      "ActivityDefendTipsView"]);
});

test("init: 四宿主标题恒提示; dragDropUI缺失先抛标题不达", () => {
  for (const host of ["actcommon", "war",
      "bagwh", "defend"]) {
    const d = activityCommonSkinData({
      host, events: [{ type: "init" }] });
    assert.equal(d.title, "提示");
    assert.equal(d.titleAssigned, true);
  }
  const bad = activityCommonSkinData({
    hosts: { dragDropUI: false },
    events: [{ type: "init" }] });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "dragDropUI.setParent");
  assert.equal(bad.titleAssigned, false);
});

test("actcommon open: actID查配置赋description并绑钮", () => {
  const d = activityCommonSkinData({
    events: [{ type: "init" },
      { type: "open", arg: 7,
        config: { description:
          "|C:0xff7700&T:活动说明|" } }] });
  assert.equal(d.actID, 7);
  assert.equal(d.configLookups, 1);
  assert.equal(d.configFound, true);
  assert.equal(d.text, "活动说明");
  assert.equal(d.boundClose, true);
  assert.equal(d.unassigned, 0);
});

test("actcommon 无参首开: _actID-1不查不赋照绑钮", () => {
  const d = activityCommonSkinData({
    events: [{ type: "open" }] });
  assert.equal(d.configLookups, 0);
  assert.equal(d.textAssigned, false);
  assert.equal(d.boundClose, true);
  assert.equal(d.opened, true);
});

test("actcommon 残留: 无参重开重查旧_actID, 0不重置", () => {
  const first = activityCommonSkinData({
    events: [{ type: "open", arg: 7,
      config: { description: "旧说明" } }] });
  const d = activityCommonSkinData({
    prev: first,
    events: [{ type: "open", arg: 0,
      config: { description: "重查说明" } }] });
  assert.equal(d.actID, 7);
  assert.equal(d.configLookups, 2);
  assert.equal(d.text, "重查说明");
});

test("actcommon 配置缺行: 文案残留照绑钮", () => {
  const first = activityCommonSkinData({
    events: [{ type: "open", arg: 7,
      config: { description: "旧说明" } }] });
  const d = activityCommonSkinData({
    prev: first,
    events: [{ type: "open", arg: 9,
      config: null }] });
  assert.equal(d.actID, 9);
  assert.equal(d.configFound, false);
  assert.equal(d.text, "旧说明");
  assert.equal(d.boundClose, true);
});

test("war open: 开服天数填模板; 0文案残留", () => {
  const d = activityCommonSkinData({
    host: "war",
    events: [{ type: "init" },
      { type: "open", arg: 3 }] });
  assert.equal(d.text,
    "开服第3天才开启该任务，请耐心等待。");
  const again = activityCommonSkinData({
    host: "war", prev: d,
    events: [{ type: "open", arg: 0 }] });
  assert.equal(again.text, d.text);
  assert.equal(again.bindCount, 2);
});

test("bagwh open: tips原样富文本去标; 假残留", () => {
  const d = activityCommonSkinData({
    host: "bagwh",
    events: [{ type: "open",
      arg: "|C:0xff7700&T:开通特权开启仓库|" }] });
  assert.equal(d.text, "开通特权开启仓库");
  const again = activityCommonSkinData({
    host: "bagwh", prev: d,
    events: [{ type: "open", arg: "" }] });
  assert.equal(again.text, "开通特权开启仓库");
});

test("defend open: 地图名+秒取整分钟填驻守模板", () => {
  const d = activityCommonSkinData({
    host: "defend",
    events: [{ type: "open", arg: 605,
      sceneName: "比奇城" }] });
  assert.match(d.text, /在比奇城驻守10分钟/);
  assert.match(d.text, /任务失败/);
});

test("defend 地图缺失照拼undefined; 0残留", () => {
  const d = activityCommonSkinData({
    host: "defend",
    events: [{ type: "open", arg: 60 }] });
  assert.match(d.text, /在undefined驻守1分钟/);
  const again = activityCommonSkinData({
    host: "defend", prev: d,
    events: [{ type: "open", arg: 0,
      sceneName: "盟重" }] });
  assert.equal(again.text, d.text);
});

test("strLab缺失: 要赋文案先抛绑钮不达, 不赋照绑", () => {
  const bad = activityCommonSkinData({
    host: "war", hosts: { strLab: false },
    events: [{ type: "open", arg: 3 }] });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "strLab.textFlow");
  assert.equal(bad.boundClose, false);
  const ok = activityCommonSkinData({
    host: "war", hosts: { strLab: false },
    events: [{ type: "open", arg: 0 }] });
  assert.equal(ok.threw, false);
  assert.equal(ok.boundClose, true);
});

test("closeBtn缺失绑钮只记error; 点知道了只关窗, 未绑不达", () => {
  const bad = activityCommonSkinData({
    hosts: { closeBtn: false },
    events: [{ type: "open" },
      { type: "click", target: "closeBtn" }] });
  assert.equal(bad.bindErrors, 1);
  assert.equal(bad.branch, "clickUnbound");
  assert.ok(bad.pendingSegments
    .includes("closeBtnBindError"));
  const d = activityCommonSkinData({
    host: "defend",
    events: [{ type: "init" },
      { type: "open", arg: 60,
        sceneName: "比奇城" },
      { type: "click", target: "closeBtn" }] });
  assert.equal(d.action, "close");
  assert.equal(d.closed, true);
  assert.equal(d.dragDestroyed, 1);
  assert.equal(d.unbindCount, 1);
  const other = activityCommonSkinData({
    events: [{ type: "open" },
      { type: "click", target: "strLab" }] });
  assert.equal(other.branch, "clickOther");
});

test("close: super数组整包+destroy置null+解绑, 二次先抛解绑不达", () => {
  const d = activityCommonSkinData({
    events: [{ type: "init" },
      { type: "open" },
      { type: "close" }, { type: "close" }] });
  assert.equal(d.superCloseArgWasArray, true);
  assert.equal(d.closeCount, 2);
  assert.equal(d.dragDestroyed, 1);
  assert.equal(d.dragNull, true);
  assert.equal(d.unbindCount, 1);
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "dragDropUI.destroy");
});

test("未知事件记pending; apply仿皮肤核赋值/签名", () => {
  const skin = parseExmlSkin(
    `<e:Skin class="ActivityCommonViewSkin" `
    + `xmlns:e="http://ns.egret.com/eui" `
    + `xmlns:app="app.*" width="470">`
    + `<app:UIViewFrame id="dragDropUI" `
    + `skinName="ViewBgWin5Skin"/>`
    + `<e:Label id="strLab" text="" `
    + `width="394" height="180"/>`
    + `<e:Button id="closeBtn" `
    + `label="知道了" x="181" y="286" `
    + `width="109" height="44"/>`
    + `</e:Skin>`);
  const list = buildDrawList(skin, {});
  const data = activityCommonSkinData({
    events: [{ type: "init" },
      { type: "open", arg: 7,
        config: { description: "活动说明" } },
      { type: "bogus" }] });
  assert.equal(data.branch, "unknownEvent");
  assert.ok(data.pendingSegments
    .includes("unknownEvent"));
  const stats = applyActivityCommonSkinData(
    list, data, {});
  assert.equal(stats.hostMissing.length, 0);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items
    .find((i) => i.id === id);
  assert.equal(
    byId("dragDropUI").runtimeData.title,
    "提示");
  assert.equal(
    byId("strLab").runtimeData.text,
    "活动说明");
  assert.equal(
    byId("strLab").runtimeData.actID, 7);
  assert.equal(
    byId("closeBtn").runtimeData.label,
    "知道了");
  assert.equal(
    activityCommonListItemsFor(data)(), null);
  assert.match(
    activityCommonSkinSignature(data),
    /ActivityCommonView/);
  assert.equal(
    activityCommonSkinSignature(null), "none");
});
