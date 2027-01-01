// timing 目录两皮肤 1:1 数据赋值测试:
// ActivityTimePopWin1/2 定时活动弹窗,
// check timing=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ACTIVITY_TIMING_SKINS,
  activityTimingSkinData,
  activityTimingListItemsFor,
  applyActivityTimingSkinData,
  activityTimingSkinSignature,
} from "../src/activity_timing_skin_data.mjs";

const win1 = (event = "initUI", params = {}) =>
  activityTimingSkinData({ event, params });
const win2 = (event = "initUI", params = {}) =>
  activityTimingSkinData({
    skin: "ActivityTimingSkin2", event, params });
const ev = (d, event, params = {}) =>
  activityTimingSkinData({
    skin: d.skinName, event, prev: d, params });

test("皮肤元数据: 两皮肤/宿主/引用数/尺寸", () => {
  assert.equal(
    Object.keys(ACTIVITY_TIMING_SKINS).length, 2);
  const a = ACTIVITY_TIMING_SKINS.ActivityTimingSkin1;
  assert.equal(a.host, "app.ActivityTimePopWin1");
  assert.equal(a.width, 452);
  assert.equal(a.height, 579);
  assert.equal(a.exmlRefs, 0);
  assert.equal(a.jsRefs, 2);
  assert.equal(a.parts.cdLab.text, "xx秒后关闭");
  const b = ACTIVITY_TIMING_SKINS.ActivityTimingSkin2;
  assert.equal(b.host, "app.ActivityTimePopWin2");
  assert.equal(b.width, 506);
  assert.equal(b.height, 405);
  assert.equal(b.parts.cdLab.text, "10秒后关闭");
  assert.equal(b.parts.itemList, undefined);
});

test("空态: Win1 未赋值 7 件/占位旧文", () => {
  const d = activityTimingSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 7);
  assert.equal(d.parts.title.text, "竞技大乱斗");
  assert.equal(d.popID, 0);
  assert.equal(d.closeCD, 30);
  assert.equal(d.rewards, null);
});

test("空态: Win2 未赋值 6 件", () => {
  const d = activityTimingSkinData({
    skin: "ActivityTimingSkin2" });
  assert.equal(d.unassigned, 6);
  assert.equal(d.host, "app.ActivityTimePopWin2");
});

test("initUI: Win1 设 itemRenderer/Win2 不动", () => {
  const a = win1();
  assert.ok(a.effects.includes(
    "itemList.itemRenderer=ItemBase透出"));
  assert.equal(a.unassigned, 6);
  const b = win2();
  assert.deepEqual(b.effects, []);
  assert.equal(b.unassigned, 6);
});

test("Win1 open 合成行1: 全赋+立即扣1秒", () => {
  const d = ev(win1(), "open", { popID: 1 });
  assert.equal(d.parts.title.text, "合成活动甲");
  assert.equal(d.parts.desc.text,
    "合成说明甲\n第二行");
  assert.equal(d.parts.goBtn.text, "前往参与");
  assert.equal(d.closeCD, 29);
  assert.equal(d.parts.cdLab.text, "29秒后关闭");
  assert.equal(d.timerOn, true);
  assert.equal(d.rewardViews.length, 2);
  assert.deepEqual(d.clickParam,
    { type: 1, param1: "app.SampleWin" });
  // dragDropUI/closeBtn 从不赋值
  assert.equal(d.unassigned, 2);
});

test("Win2 open 合成行2: 富文本标题/无奖励段", () => {
  const d = ev(win2(), "open", { popID: 2 });
  assert.equal(d.parts.title.text, "合成活动乙");
  assert.equal(d.parts.title.textFlow,
    "|C:0x28ee01&T:合成活动乙|");
  assert.equal(d.parts.cdLab.text, "59秒后关闭");
  assert.equal(d.rewards, null);
  assert.equal(d.unassigned, 2);
});

test("open 无参: popID=0 整段不动只扣默认CD", () => {
  const d = ev(win1(), "open");
  assert.equal(d.popID, 0);
  assert.equal(d.parts.title.text, "竞技大乱斗");
  assert.equal(d.parts.cdLab.text, "29秒后关闭");
  assert.equal(d.clickParam, null);
});

test("open 缺行: 旧文/旧clickParam 全残留", () => {
  let d = ev(win1(), "open", { popID: 1 });
  d = ev(d, "open", { popID: 999 });
  assert.equal(d.popID, 999);
  assert.equal(d.parts.title.text, "合成活动甲");
  assert.deepEqual(d.clickParam,
    { type: 1, param1: "app.SampleWin" });
  assert.equal(d.rewardViews.length, 2);
  assert.equal(d.bindCount, 2);
});

test("重开无参残留旧 popID 并重赋重扣", () => {
  let d = ev(win2(), "open", { popID: 2 });
  d = ev(d, "close");
  d = ev(d, "open");
  assert.equal(d.popID, 2);
  assert.equal(d.parts.cdLab.text, "59秒后关闭");
  assert.equal(d.closed, false);
});

test("updateTime 扣到 0: cdLab 清空自关", () => {
  let d = ev(win2(), "open", {
    popID: 9,
    popupConfig: { 9: { title: "t",
      description: "d", buttondes: "去",
      closeCD: 2, btnfunc: null } } });
  assert.equal(d.parts.cdLab.text, "1秒后关闭");
  assert.equal(d.closed, false);
  d = ev(d, "updateTime");
  assert.equal(d.parts.cdLab.text, "");
  assert.equal(d.closed, true);
  assert.equal(d.timerOn, false);
});

test("closeCD=1 open 即自关但定时器重挂", () => {
  const d = ev(win2(), "open", {
    popID: 9,
    popupConfig: { 9: { title: "t",
      description: "d", buttondes: "去",
      closeCD: 1, btnfunc: null } } });
  assert.equal(d.closed, true);
  assert.equal(d.parts.cdLab.text, "");
  assert.equal(d.timerOn, true);
  assert.ok(d.effects.includes(
    "KHNO.tBiJo(1000,0,updateTime)透出"));
});

test("closeCD 缺失: NaN 秒恒不自关/buttondes undefined", () => {
  const d = ev(win2(), "open", {
    popID: 9,
    popupConfig: { 9: { title: "t",
      description: "d", btnfunc: null } } });
  assert.equal(d.parts.goBtn.text, "undefined");
  assert.ok(Number.isNaN(d.closeCD));
  assert.equal(d.parts.cdLab.text, "NaN秒后关闭");
  assert.equal(d.closed, false);
});

test("PopupConfig 未注入: open 抛错段显形", () => {
  const d = ev(win1(), "open", {
    popID: 1, popupConfig: null });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "PopupConfig[popID]");
});

test("onClick goBtn type1: Win1 判重跳过仍关窗", () => {
  let d = ev(win1(), "open", { popID: 1 });
  d = ev(d, "onClick", {
    which: "goBtn", openViews: ["app.SampleWin"] });
  assert.deepEqual(d.openedViews, []);
  assert.ok(d.effects.some(
    (e) => e.includes("ZbzdY已开跳过")));
  assert.equal(d.closed, true);
});

test("onClick goBtn type2: Win2 不判重直开带参", () => {
  let d = ev(win2(), "open", { popID: 2 });
  d = ev(d, "onClick", {
    which: "goBtn", openViews: ["app.SampleWin"] });
  assert.deepEqual(d.openedViews,
    [["app.SampleWin", [1, 0]]]);
  assert.equal(d.closed, true);
});

test("clickResult type3: 两窗判重序开", () => {
  let d = ev(win1(), "open", { popID: 3 });
  d = ev(d, "onClick", {
    which: "goBtn",
    openViews: ["app.SampleWinB"] });
  assert.deepEqual(d.openedViews,
    [["app.SampleWinA"]]);
  assert.equal(d.closed, true);
});

test("clickResult type4/未知/缺参: 不开窗", () => {
  const a = ev(win2(), "clickResult", {
    clickParam: { type: 4, param1: "app.X" } });
  assert.deepEqual(a.openedViews, []);
  const b = ev(win2(), "clickResult", {
    clickParam: { type: 99, param1: "app.X" } });
  assert.deepEqual(b.openedViews, []);
  const c = ev(win1(), "clickResult", {
    clickParam: { type: 2, param1: "app.X" } });
  assert.deepEqual(c.openedViews, []);
});

test("onClick closeBtn 只关/其它不动", () => {
  let d = ev(win1(), "open", { popID: 1 });
  d = ev(d, "onClick", { which: "title" });
  assert.equal(d.closed, false);
  d = ev(d, "onClick", { which: "closeBtn" });
  assert.equal(d.closed, true);
  assert.deepEqual(d.openedViews, []);
});

test("close 不重置: popID/clickParam/旧文残留", () => {
  let d = ev(win1(), "open", { popID: 1 });
  d = ev(d, "close");
  assert.equal(d.closed, true);
  assert.equal(d.timerOn, false);
  assert.equal(d.popID, 1);
  assert.equal(d.parts.title.text, "合成活动甲");
  assert.ok(d.effects.includes("$onClose透出"));
});

test("奖励格派生/列表占位/apply 赋值", () => {
  const empty = activityTimingSkinData({});
  const ph = activityTimingListItemsFor(empty)(
    { tag: "List",
      itemRendererSkinName: "ItemBaseSkin" });
  assert.equal(ph.length, 4);
  assert.equal(ph[0].data.itemIconSource, "");
  const d = ev(win1(), "open", { popID: 1 });
  assert.equal(d.rewardViews[0].itemBgSource,
    "quality_1");
  assert.equal(d.rewardViews[0].itemCountText, "");
  assert.equal(d.rewardViews[1].itemCountText, "5");
  assert.equal(d.rewardViews[1].imgNuBgSource,
    "yan_1");
  assert.equal(d.rewardViews[1].imgNuBgVisible, true);
  const items = activityTimingListItemsFor(d)(
    { tag: "List",
      itemRendererSkinName: "ItemBaseSkin" });
  assert.equal(items.length, 2);
  assert.equal(activityTimingListItemsFor(d)(
    { tag: "List",
      itemRendererSkinName: "OtherSkin" }), null);
  // apply: 合成绘制清单
  const mk = (id, tag, path, extra = {}) =>
    ({ id, tag, path, visible: true, ...extra });
  const list = { items: [
    mk("dragDropUI", "Image", "g/dragDropUI"),
    mk("title", "Label", "g/title",
      { label: { text: "竞技大乱斗" } }),
    mk("desc", "Label", "g/desc",
      { label: { text: "占位" } }),
    mk("closeBtn", "Button", "g/closeBtn"),
    mk("itemList", "List", "g/itemList"),
    mk("cdLab", "Label", "g/cdLab",
      { label: { text: "xx秒后关闭" } }),
    mk("goBtn", "Button", "g/goBtn"),
    mk("labelDisplay", "Label",
      "g/goBtn@Skin/labelDisplay",
      { label: { text: "前往参与" } }),
    mk(null, "ItemRenderer",
      "g/itemList/item[0]@ItemBaseSkin",
      { data: d.rewardViews[0] }),
    mk("itemBg", "Image",
      "g/itemList/item[0]@ItemBaseSkin/itemBg"),
    mk("itemIcon", "Image",
      "g/itemList/item[0]@ItemBaseSkin/itemIcon"),
    mk("itemCount", "Label",
      "g/itemList/item[0]@ItemBaseSkin/itemCount",
      { label: { text: "30" } }),
    mk("imgNuBg", "Image",
      "g/itemList/item[0]@ItemBaseSkin/imgNuBg"),
    mk("bestEquip", "Image",
      "g/itemList/item[0]@ItemBaseSkin/bestEquip"),
    mk("starLabel", "Label",
      "g/itemList/item[0]@ItemBaseSkin/starLabel",
      { label: { text: "" } }),
  ] };
  const stats = applyActivityTimingSkinData(
    list, d, { resIndex: null });
  assert.equal(stats.rewardItems, 1);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 2);
  const title = list.items.find((i) => i.id === "title");
  assert.equal(title.label.text, "合成活动甲");
  const ld = list.items.find(
    (i) => i.id === "labelDisplay");
  assert.equal(ld.label.text, "前往参与");
  assert.ok(activityTimingSkinSignature(d)
    .includes("合成活动甲"));
  assert.equal(activityTimingSkinSignature(null),
    "none");
});
