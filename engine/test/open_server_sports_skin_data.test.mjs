// openServerSports 三皮肤 1:1 数据赋值测试:
// OpenServerSportsView 竞技面板 +
// OpenServerSportsWin 父窗 +
// OpenServerSportsItemView 达标行,
// check opensports=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  OPEN_SERVER_SPORTS_SKINS,
  OPEN_SERVER_SPORTS_SAMPLE_DATA,
  openServerSportsSkinData,
  openServerSportsListItemsFor,
  applyOpenServerSportsSkinData,
  openServerSportsSkinSignature,
} from "../src/open_server_sports_skin_data.mjs";

const NOW = 1700000000000;
const view = (params = {}, prev) =>
  openServerSportsSkinData({
    event: "updateView",
    params: { actId: 91002, serverTimeMs: NOW,
      ...params }, prev });
const win = (params = {}, prev, event = "open") =>
  openServerSportsSkinData({
    skin: "OpenServerSportsWinSkin",
    event, params, prev });
const item = (data, params = {}, prev) =>
  openServerSportsSkinData({
    skin: "OpenServerSportsItemSkin",
    event: "dataChanged",
    params: { data, ...params }, prev });
const bothInfos = {
  91001: { endTime: NOW / 1000 + 3600, info: [] },
  91002: OPEN_SERVER_SPORTS_SAMPLE_DATA.info };

test("皮肤元数据: 三皮肤/宿主/引用数/尺寸/残留默认", () => {
  assert.equal(
    Object.keys(OPEN_SERVER_SPORTS_SKINS).length, 3);
  const v = OPEN_SERVER_SPORTS_SKINS
    .OpenServerSportsViewSkin;
  assert.equal(v.host, "app.OpenServerSportsView");
  assert.equal(v.width, 707);
  assert.equal(v.height, 538);
  assert.equal(v.exmlRefs, 0);
  assert.equal(v.jsRefs, 1);
  assert.equal(v.parts.sportsName.text, "达标目标");
  assert.equal(v.parts.bgImg.source, "");
  const w = OPEN_SERVER_SPORTS_SKINS
    .OpenServerSportsWinSkin;
  assert.equal(w.host, "app.OpenServerSportsWin");
  assert.equal(w.width, 1027);
  assert.equal(w.height, 690);
  assert.equal(w.parts.dragDropUI.source, "apay_bg2_png");
  const i = OPEN_SERVER_SPORTS_SKINS
    .OpenServerSportsItemSkin;
  assert.equal(i.host, "app.OpenServerSportsItemView");
  assert.equal(i.width, 700);
  assert.equal(i.height, 86);
  assert.equal(i.exmlRefs, 2); // View 列表+Ku25 渠道登记
  assert.equal(i.jsRefs, 0);
  assert.equal(i.parts.taskName.text, "角色等级");
  assert.equal(i.parts.taskValue.text, "20");
  assert.equal(i.parts.curValue.text, "(5/100)");
  assert.equal(i.parts.redPoint.visible, false);
  assert.equal(i.parts.receiveImg.visible, false);
});

test("空态: 三皮肤未赋值全件", () => {
  assert.equal(openServerSportsSkinData({})
    .unassigned, 9);
  assert.equal(openServerSportsSkinData({
    skin: "OpenServerSportsWinSkin" }).unassigned, 5);
  assert.equal(openServerSportsSkinData({
    skin: "OpenServerSportsItemSkin" }).unassigned, 8);
});

test("View updateView 正常: 描述/背景/排序/bgIdx/进度", () => {
  const d = view();
  assert.equal(d.threw, false);
  assert.equal(d.parts.actDesc.textFlow,
    "合成击败怪物达标即可领取");
  assert.equal(d.parts.bgImg.source, "synth_bg_png");
  assert.equal(d.descY, 48);
  assert.equal(d.parts.actTime.text, "1天1时1分");
  assert.equal(d.timerRunning, true);
  // state1 在前, bgIdx 重赋 0 起
  assert.deepEqual(d.sportsItems.map(
    (x) => [x.levelIndex, x.reveiveState, x.bgIdx]),
    [[1, 1, 0], [2, 0, 1]]);
  assert.equal(d.curValueFlow,
    "已击败怪物:  |C:0xE7C590&T:600|");
  // updateView 不写 actId (父窗路径恒 0)
  assert.equal(d.actId, 0);
  assert.equal(d.panelActId, 91002);
});

test("View open 无参 (父窗路径): 不观察/表头残留默认", () => {
  const d = openServerSportsSkinData({
    event: "open", params: {} });
  assert.equal(d.actId, 0);
  assert.equal(d.parts.sportsName.text, "达标目标");
  assert.ok(!d.effects.some(
    (e) => e.startsWith("observe:")));
  assert.deepEqual(d.sportsItems, []);
});

test("View open 带 actId: 观察两 post/表头任务目标", () => {
  const d = openServerSportsSkinData({
    event: "open",
    params: { arg: [91001], serverTimeMs: NOW,
      activityInfos: bothInfos } });
  assert.equal(d.actId, 91001);
  assert.equal(d.parts.sportsName.text, "任务目标");
  assert.ok(d.effects.includes(
    "observe:post_25_3->updateInfo"));
  assert.ok(d.effects.includes(
    "observe:post_25_4->updateInfo"));
  // 无 bg 退回 kf_jj_bg_png, 无 scheduletips 进度空
  assert.equal(d.parts.bgImg.source, "kf_jj_bg_png");
  assert.equal(d.curValueFlow, null);
});

test("View open actId 无 conf: 不观察不刷", () => {
  const d = openServerSportsSkinData({
    event: "open", params: { arg: [99999] } });
  assert.equal(d.actId, 99999);
  assert.equal(d.parts.sportsName.text, "达标目标");
  assert.ok(!d.effects.some(
    (e) => e.startsWith("observe:")));
});

test("updateView conf 缺失: 清描述后抛", () => {
  const d = view({ actId: 99999 });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "updateView:conf.description");
  assert.equal(d.parts.actDesc.text, "");
  assert.equal(d.parts.descLab.visible, true);
});

test("updateView 无 description: descLab 隐", () => {
  const d = view({ confs: { 91002: {
    ActivityType: 10019 } } });
  assert.equal(d.parts.descLab.visible, false);
  assert.equal(d.parts.bgImg.source, "kf_jj_bg_png");
});

test("updateView info 缺失: 列表/时间残留", () => {
  const prev = view();
  const d = view({ activityInfos: { 91002: null } },
    prev);
  assert.equal(d.sportsItems.length, 2);
  assert.equal(d.parts.actTime.text, "1天1时1分");
  assert.equal(d.parts.actDesc.text, "");
});

test("endTime=SECOND_2010: 隐时间/desc 上移 18", () => {
  const d = view({ activityInfos: { 91002: {
    endTime: 1262275200,
    info: [{ index: 1, state: 1, value: 600 }] } } });
  assert.equal(d.parts.actTime.visible, false);
  assert.equal(d.parts.timeLab.visible, false);
  assert.equal(d.descY, 18);
  assert.equal(d.timerRunning, false);
});

test("cdTime=0: 不启定时 actTime 残留", () => {
  const prev = view();
  const d = view({ activityInfos: { 91002: {
    endTime: NOW / 1000,
    info: [{ index: 1, state: 1, value: 600 }] } } },
    prev);
  assert.equal(d.parts.actTime.text, "1天1时1分");
  assert.ok(!d.effects.some(
    (e) => e === "timer:1000:updateCDTime"
      && d.effects.lastIndexOf(e)
        > prev.effects.length - 1));
});

test("cdTime 负值: 照启定时立即清空", () => {
  const d = view({ activityInfos: { 91002: {
    endTime: NOW / 1000 - 60,
    info: [{ index: 1, state: 1, value: 600 }] } } });
  assert.equal(d.parts.actTime.text, "");
  assert.equal(d.timerRunning, true);
  assert.ok(d.effects.includes(
    "timer:1000:updateCDTime"));
});

test("updateCDTime 到期: 清空停定时", () => {
  const d = openServerSportsSkinData({
    event: "updateCDTime",
    params: { cdTime: 0, timerMs: 0 },
    prev: view() });
  assert.equal(d.parts.actTime.text, "");
  assert.equal(d.timerRunning, false);
});

test("排序: state 1<0<2 同 state levelIndex 升序", () => {
  const rows = { 1: {}, 2: {}, 3: {}, 4: {}, 5: {} };
  const d = view({
    rowsByAct: { 91002: rows },
    activityInfos: { 91002: {
      endTime: NOW / 1000 + 3600,
      info: [
        { index: 5, state: 2, value: 9 },
        { index: 3, state: 0, value: 9 },
        { index: 4, state: 1, value: 9 },
        { index: 1, state: 2, value: 9 },
        { index: 2, state: 1, value: 9 }] } } });
  assert.deepEqual(d.sportsItems.map(
    (x) => x.levelIndex), [2, 4, 3, 1, 5]);
  assert.deepEqual(d.sportsItems.map(
    (x) => x.bgIdx), [0, 1, 2, 3, 4]);
});

test("displaylimit: 未达不入列但 r 仍取首行", () => {
  const d = view({
    rowsByAct: { 91002: {
      1: { displaylimit: 1000,
        scheduletips: "已击败怪物:" },
      2: { scheduletips: "已击败怪物:" } } },
    activityInfos: { 91002: {
      endTime: NOW / 1000 + 3600,
      info: [
        { index: 1, state: 0, value: 600 },
        { index: 2, state: 0, value: 600 }] } } });
  assert.equal(d.sportsItems.length, 1);
  assert.equal(d.sportsItems[0].levelIndex, 2);
  assert.equal(d.curValueFlow,
    "已击败怪物:  |C:0xE7C590&T:600|");
});

test("配置行缺失: 该行不入列不抛 (非 gameMode1)", () => {
  const d = view({ activityInfos: { 91002: {
    endTime: NOW / 1000 + 3600,
    info: [
      { index: 99, state: 1, value: 7 },
      { index: 1, state: 1, value: 600 }] } } });
  assert.equal(d.threw, false);
  assert.equal(d.sportsItems.length, 1);
  // r 取首行 7 (行缺失亦取)
  assert.equal(d.curValueFlow,
    "已击败怪物:  |C:0xE7C590&T:7|");
});

test("rows 为 null: 时间已刷后抛", () => {
  const d = view({ rowsByAct: { 91002: null } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "updateView:rows[index]");
  assert.equal(d.parts.actTime.text, "1天1时1分");
});

test("gameMode1 职业过滤: suggVocation!=1 跳过且 r 后取", () => {
  const d = view({
    gameMode: 1,
    stdItems: { 1: { suggVocation: 2 } },
    rowsByAct: { 91002: {
      1: { subtype: 1, scheduletips: "已击败怪物:" },
      2: { subtype: 9, scheduletips: "已击败怪物:" } } },
    activityInfos: { 91002: {
      endTime: NOW / 1000 + 3600,
      info: [
        { index: 1, state: 1, value: 111 },
        { index: 2, state: 1, value: 222 }] } } });
  assert.equal(d.sportsItems.length, 1);
  assert.equal(d.curValueFlow,
    "已击败怪物:  |C:0xE7C590&T:222|");
});

test("gameMode1 行缺失: 读 subtype 抛", () => {
  const d = view({ gameMode: 1,
    activityInfos: { 91002: {
      endTime: NOW / 1000 + 3600,
      info: [{ index: 99, state: 1, value: 7 }] } } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "updateView:row.subtype");
});

test("updateInfo actId=0 无-op / 非 0 刷新", () => {
  const d0 = openServerSportsSkinData({
    event: "updateInfo", params: {} });
  assert.ok(d0.effects.includes(
    "updateInfo:actId=0无-op"));
  const d1 = openServerSportsSkinData({
    event: "updateInfo",
    params: { actId: 91002, serverTimeMs: NOW } });
  assert.equal(d1.sportsItems.length, 2);
});

test("updateViewInfo: 重置滚动后刷新", () => {
  const d = openServerSportsSkinData({
    event: "updateViewInfo",
    params: { actId: 91002, serverTimeMs: NOW } });
  assert.equal(d.scrollV, 0);
  assert.equal(d.sportsItems.length, 2);
});

test("Win initUI: 页签渲染器/六观察/CHANGE", () => {
  const d = win({}, null, "initUI");
  assert.ok(d.effects.includes(
    "tabBar.itemRenderer:OpenServerSportsTabItemView"));
  assert.equal(d.effects.filter(
    (e) => e.endsWith("->getAllTabList")).length, 6);
  assert.ok(d.effects.includes(
    "addEvent:tabBar.CHANGE->updatePag"));
});

test("Win open 带 actIdIdx: 定位页签/面板无参 open", () => {
  const d = win({ arg: [91002],
    activityInfos: bothInfos });
  assert.equal(d.tabs.length, 2);
  assert.equal(d.selectedIndex, 1);
  assert.equal(d.selectIdx, 1);
  assert.equal(d.firstEnter, true);
  assert.equal(d.panelActId, 91002);
  assert.ok(d.effects.includes(
    "curPanel.open:(无参 actId恒0)"));
  assert.ok(d.effects.includes(
    "curPanel.updateView:91002"));
});

test("Win open 无参: selectIdx 分支/actIdIdx 残留", () => {
  const prev = win({ arg: [91002],
    activityInfos: bothInfos });
  const d = win({ activityInfos: bothInfos }, prev);
  assert.equal(d.actIdIdx, 91002);
  // open 重置 firstEnter=false 后 actIdIdx
  // 残留非 0, getAllTabList 重新走定位
  // 分支并再置 firstEnter=true
  assert.equal(d.firstEnter, true);
  assert.equal(d.selectedIndex, 1);
  assert.ok(d.effects.includes("curPanel已存在不重开"));
});

test("Win 页签过滤: 无 info/openlimit 不入列", () => {
  const d = win({
    competition: {
      1: { name: "甲", actId: 91001 },
      2: { name: "乙", actId: 91002,
        openlimit: { level: 999 } },
      3: { name: "丙", actId: 91003 } },
    activityInfos: bothInfos,
    isCheckOpen: (limit) => !limit });
  assert.deepEqual(d.tabs.map((t) => t.actId),
    [91001]);
  assert.equal(d.selectedIndex, 0);
});

test("Win 无玩家: isCheckOpen 恒假页签空", () => {
  const d = win({ activityInfos: bothInfos,
    hasPlayer: false });
  assert.equal(d.tabs.length, 0);
  assert.equal(d.selectedIndex, 0);
  assert.equal(d.panelActId, null);
});

test("Win actIdIdx 不在页签: selectedIndex 残留", () => {
  const prev = win({ arg: [91002],
    activityInfos: bothInfos });
  const d = win({ arg: [99999],
    activityInfos: bothInfos }, prev);
  assert.equal(d.selectedIndex, 1);
  assert.equal(d.panelActId, 91002);
});

test("Win getAllTabList 刷新: firstEnter 后保 selectIdx", () => {
  const prev = win({ arg: [91002],
    activityInfos: bothInfos });
  const d = win({ activityInfos: bothInfos },
    prev, "getAllTabList");
  assert.equal(d.selectedIndex, 1);
  assert.equal(d.panelActId, 91002);
});

test("Win updatePag: updateViewInfo 重置滚动", () => {
  const prev = win({ arg: [91001],
    activityInfos: bothInfos });
  const d = win({ selectedIndex: 1 }, prev,
    "updatePag");
  assert.equal(d.selectIdx, 1);
  assert.equal(d.panelActId, 91002);
  assert.equal(d.scrollV, 0);
  assert.ok(d.effects.some(
    (e) => e.startsWith(
      "curPanel.updateViewInfo:91002")));
});

test("Win disposable 红点: 1->2 透出事件/非 1 不动", () => {
  const obj = { 91002: 1 };
  const d = win({ arg: [91002],
    activityInfos: bothInfos,
    disposableObj: obj });
  assert.equal(obj[91002], 2);
  assert.ok(d.effects.includes(
    "sendEvent:UPDATE_DISPOSABLE_RED:29透出"));
  const obj2 = { 91002: 2 };
  const d2 = win({ arg: [91002],
    activityInfos: bothInfos,
    disposableObj: obj2 });
  assert.ok(!d2.effects.includes(
    "sendEvent:UPDATE_DISPOSABLE_RED:29透出"));
});

test("Win close/onClick: 解绑/面板引用不置空", () => {
  const prev = win({ activityInfos: bothInfos });
  const d = win({}, prev, "close");
  assert.ok(d.effects.includes(
    "curPanel:Naoc+close(引用不置空)"));
  assert.equal(d.curPanel,
    "app.OpenServerSportsView");
  const c = win({}, prev, "onClick");
  assert.ok(c.effects.includes("close:win"));
});

test("Item 可领 state1: 名称/值/进度绿/红点/按钮上移", () => {
  const d = item({ activityID: 91002,
    levelIndex: 1, reveiveState: 1,
    bgIdx: 0, curValue: 600 });
  assert.equal(d.parts.imgBg.source, "bg_quyu_1");
  assert.equal(d.parts.taskName.text, "消灭怪物");
  assert.equal(d.parts.taskValue.visible, true);
  assert.equal(d.parts.taskValue.textFlow, "500");
  assert.equal(d.rewardsData.length, 1);
  assert.equal(d.buyY, 10);
  assert.equal(d.redY, 8);
  assert.equal(d.parts.curValue.visible, true);
  assert.equal(d.parts.curValue.textFlow,
    "|C:2682369&T:600||C:0xe5ddcf&T:/500|");
  assert.equal(d.buyLabel, "领取奖励");
  assert.equal(d.parts.redPoint.visible, true);
  assert.equal(d.buyEnabled, true);
});

test("Item 未达标 state0: 灰名/禁用/进度红/奇行底图", () => {
  const d = item({ activityID: 91002,
    levelIndex: 2, reveiveState: 0,
    bgIdx: 1, curValue: 600 });
  assert.equal(d.parts.imgBg.source, "bg_quyu_2");
  assert.equal(d.taskNameColor, 8420211);
  assert.equal(d.buyEnabled, false);
  assert.equal(d.buyLabel, "未达标");
  assert.equal(d.parts.curValue.textFlow,
    "|C:15926028&T:600||C:0xe5ddcf&T:/1000|");
  assert.equal(d.parts.redPoint.visible, false);
});

test("Item 已领 state2: 已领取图/按钮进度隐/值不隐", () => {
  const d = item({ activityID: 91002,
    levelIndex: 1, reveiveState: 2,
    bgIdx: 0, curValue: 600 });
  assert.equal(d.parts.receiveImg.visible, true);
  assert.equal(d.parts.buyButton.visible, false);
  assert.equal(d.parts.curValue.visible, false);
  assert.equal(d.parts.taskValue.visible, true);
  assert.equal(d.buyLabel, null);
});

test("Item 无 scheduletips: 按钮下移/进度隐/showType0", () => {
  const d = item({ activityID: 91001,
    levelIndex: 3, reveiveState: 1,
    bgIdx: 2, curValue: 60 });
  assert.equal(d.buyY, 22);
  assert.equal(d.redY, 20);
  assert.equal(d.parts.curValue.visible, false);
  assert.equal(d.parts.taskValue.visible, false);
  assert.equal(d.parts.taskValue.textFlow, "");
  assert.equal(d.parts.taskName.text, "等级达到");
});

test("Item 配置行缺失: 名称奖励残留/状态照刷", () => {
  const prev = item({ activityID: 91002,
    levelIndex: 1, reveiveState: 1,
    bgIdx: 0, curValue: 600 });
  const d = item({ activityID: 91002,
    levelIndex: 99, reveiveState: 0,
    bgIdx: 1, curValue: 600 }, {}, prev);
  assert.equal(d.parts.taskName.text, "消灭怪物");
  assert.equal(d.rewardsData.length, 1);
  assert.equal(d.buyLabel, "未达标");
  assert.equal(d.parts.imgBg.source, "bg_quyu_2");
  assert.equal(d.parts.curValue.visible, false);
});

test("Item 无 data: 只移按钮红点 y", () => {
  const d = item(null);
  assert.equal(d.buyY, 22);
  assert.equal(d.redY, 20);
  assert.equal(d.parts.taskName.text, "角色等级");
  assert.equal(d.buyLabel, null);
});

test("Item 其余 state: label 残留", () => {
  const prev = item({ activityID: 91002,
    levelIndex: 1, reveiveState: 1,
    bgIdx: 0, curValue: 600 });
  const d = item({ activityID: 91002,
    levelIndex: 1, reveiveState: 3,
    bgIdx: 0, curValue: 600 }, {}, prev);
  assert.equal(d.buyLabel, "领取奖励");
  assert.equal(d.parts.redPoint.visible, false);
});

test("Item onTouch: send_25_1 透出/无 data 抛", () => {
  const d = openServerSportsSkinData({
    skin: "OpenServerSportsItemSkin",
    event: "onTouch",
    params: { data: { activityID: 91002,
      levelIndex: 1 } } });
  assert.ok(d.effects.some((e) =>
    e.startsWith("send_25_1:91002:cSportsReveive(15)")));
  const e = openServerSportsSkinData({
    skin: "OpenServerSportsItemSkin",
    event: "onTouch", params: {} });
  assert.equal(e.threw, true);
  assert.equal(e.throwStage, "onTouch:data.activityID");
});

test("Item childrenCreated/移出舞台解绑", () => {
  const d = openServerSportsSkinData({
    skin: "OpenServerSportsItemSkin",
    event: "childrenCreated" });
  assert.ok(d.effects.includes(
    "rewards.itemRenderer:ItemBase"));
  const r = openServerSportsSkinData({
    skin: "OpenServerSportsItemSkin",
    event: "$onRemoveFromStage" });
  assert.ok(r.effects.includes("unbind:buyButton"));
});

test("listItemsFor: sportsList/tabBar/rewards 展开", () => {
  const d = view();
  const f = openServerSportsListItemsFor(d);
  const items = f({ tag: "List",
    attrs: { id: "sportsList" } });
  assert.equal(items.length, 2);
  assert.equal(items[0].skinName,
    "OpenServerSportsItemSkin");
  const w = win({ activityInfos: bothInfos });
  const tabs = openServerSportsListItemsFor(w)(
    { tag: "TabBar", attrs: { id: "tabBar" } });
  assert.equal(tabs.length, 2);
  assert.equal(tabs[0].skinName,
    "ActivityPayButtonSkin");
  const i = item({ activityID: 91002,
    levelIndex: 1, reveiveState: 1,
    bgIdx: 0, curValue: 600 });
  const rw = openServerSportsListItemsFor(i)(
    { tag: "List", attrs: { id: "rewards" } });
  assert.equal(rw.length, 1);
  assert.equal(rw[0].skinName, "ItemBaseSkin");
  assert.equal(f({ tag: "Label",
    attrs: { id: "sportsList" } }), null);
});

test("apply: 统计/宿主缺失/签名", () => {
  const d = view();
  const list = { items: [
    { id: "bgImg", tag: "Image", path: "bgImg",
      visible: true, source: "" },
    { id: "actDesc", tag: "Label", path: "actDesc",
      visible: true },
    { id: "sportsList", tag: "List",
      path: "sportsList", visible: true }] };
  const stats = applyOpenServerSportsSkinData(
    list, d, { resIndex: null });
  assert.equal(stats.itemCount, 2);
  assert.equal(stats.panelActId, 91002);
  assert.ok(stats.hostMissing.includes("sportsName"));
  assert.equal(list.items[0].source, "synth_bg_png");
  assert.ok(openServerSportsSkinSignature(d)
    .includes("91002"));
  assert.equal(openServerSportsSkinSignature(null),
    "none");
});

test("close View: 解绑停定时 actId 不重置", () => {
  const prev = openServerSportsSkinData({
    event: "open",
    params: { arg: [91002], serverTimeMs: NOW } });
  const d = openServerSportsSkinData({
    event: "close", prev });
  assert.equal(d.actId, 91002);
  assert.equal(d.timerRunning, false);
  assert.ok(d.effects.includes(
    "MouseScroller.unbind:sportsScroller"));
});
