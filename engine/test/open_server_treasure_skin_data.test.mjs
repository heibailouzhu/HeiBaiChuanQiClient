// openServerTreasure 两皮肤 1:1 数据赋值测试:
// OpenServerTreasureView 抽奖面板 +
// OpenServerTreasureWin 父窗 (Win2/Win3),
// check opentreasure=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  OPEN_SERVER_TREASURE_SKINS,
  OPEN_SERVER_TREASURE_SAMPLE_DATA,
  openServerTreasureSkinData,
  openServerTreasureListItemsFor,
  applyOpenServerTreasureSkinData,
  openServerTreasureSkinSignature,
} from "../src/open_server_treasure_skin_data.mjs";

const NOW = 1700000000000;
const openView = (params = {}, prev) =>
  openServerTreasureSkinData({
    event: "open",
    params: {
      type: 0, actId: 10025, sectionOpenDay: 1,
      serverTimeMs: NOW, timerMs: 0,
      activityInfo: {
        openTime: NOW / 1000 - 3600,
        endTime: NOW / 1000 + 90061,
        info: { extractCount: 7 } },
      ...params },
    prev });
const openWin = (params = {}, prev, host) =>
  openServerTreasureSkinData({
    skin: "OpenServerTreasureWinSkin",
    host, event: "open", params, prev });

test("皮肤元数据: 两皮肤/宿主/引用数/尺寸/残留默认", () => {
  assert.equal(
    Object.keys(OPEN_SERVER_TREASURE_SKINS).length, 2);
  const v = OPEN_SERVER_TREASURE_SKINS
    .OpenServerTreasureViewSkin;
  assert.equal(v.host, "app.OpenServerTreasureView");
  assert.equal(v.width, 874);
  assert.equal(v.height, 556);
  assert.equal(v.exmlRefs, 0);
  assert.equal(v.jsRefs, 1);
  assert.equal(v.parts.againCount.text, "49");
  assert.equal(v.parts.extractCount.text, "99/99");
  assert.equal(v.parts.labConsume2.text, "优先消耗消耗");
  assert.equal(v.parts.labConsume_2.text, "本次抽奖免费");
  const w = OPEN_SERVER_TREASURE_SKINS
    .OpenServerTreasureWinSkin;
  assert.equal(w.host, "app.OpenServerTreasureWin");
  assert.equal(w.width, 1027);
  assert.equal(w.height, 690);
  assert.equal(w.parts.imgTitle.source, "kf_xybt");
});

test("空态: View 未赋值全件/Win 未赋值全件", () => {
  const d = openServerTreasureSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 30);
  assert.equal(d.redVisible, null);
  const w = openServerTreasureSkinData({
    skin: "OpenServerTreasureWinSkin" });
  assert.equal(w.unassigned, 4);
});

test("View open 正常: 先奖励后信息/次数/again/红点/消耗行", () => {
  const d = openView();
  assert.equal(d.threw, false);
  assert.equal(d.parts.extractCount.text, "7/300");
  assert.equal(d.parts.extractCount.textColor, 2682369);
  assert.equal(d.parts.againCount.text, "13");
  assert.equal(d.parts.againImg.visible, true);
  assert.equal(d.isHasTimes, true);
  assert.equal(d.redVisible, true); // 券 3>0
  assert.equal(d.isFree, false); // freeNum[] 真值
  assert.equal(d.parts.consumeGrp1.visible, true);
  assert.equal(d.parts.consumeGrp2.visible, false);
  assert.equal(d.parts.labConsume_2.text, "每日首次抽奖免费");
  assert.equal(d.parts.moneyImg.source, "icon_yuanbao");
  assert.equal(d.parts.extractMoney.text, 10);
  assert.equal(d.parts.labSurplusNum.text, "100");
  assert.equal(d.parts.labConsume2.text, "(优先消耗");
  assert.equal(d.parts.extractMoney2.text, "*2)");
  assert.equal(d.parts.moneyImg2.source, "13527");
  assert.equal(d.parts.labSurplusNum2.text, "3");
  assert.equal(d.highRewards.length, 3);
  assert.equal(d.otherRewards.length, 4);
  assert.equal(d.parts.actDesc.textFlow, "合成寻宝说明");
  assert.ok(d.effects.includes(
    "observe:post_extractResult->playMcSound"));
});

test("actTime 怪癖: 秒按毫秒常量除恒 0时X分", () => {
  const d = openView();
  // 90061 秒 -> floor(90061/60000)=1
  assert.equal(d.parts.actTime.text, "0时1分");
  assert.equal(d.timerRunning, true);
});

test("updateCDTime 到期: 清空停定时", () => {
  const d = openServerTreasureSkinData({
    event: "updateCDTime",
    params: { cdTime: 0, timerMs: 0 },
    prev: openView() });
  assert.equal(d.parts.actTime.text, "");
  assert.equal(d.timerRunning, false);
});

test("满次: extractCount 红字/again 隐/红点隐", () => {
  const d = openView({ activityInfo: {
    endTime: NOW / 1000 + 3600,
    info: { extractCount: 300 } } });
  assert.equal(d.parts.extractCount.text, "300/300");
  assert.equal(d.parts.extractCount.textColor, 15926028);
  assert.equal(d.parts.againCount.text, "");
  assert.equal(d.parts.againImg.visible, false);
  assert.equal(d.isHasTimes, false);
  assert.equal(d.redVisible, false);
});

test("免费次: freeNum 含 n+1 切 consumeGrp2", () => {
  const row = { ...OPEN_SERVER_TREASURE_SAMPLE_DATA.dayRow,
    freeNum: [8] };
  const d = openView({ configByDay: { 1: row } });
  assert.equal(d.isFree, true);
  assert.equal(d.parts.consumeGrp1.visible, false);
  assert.equal(d.parts.consumeGrp2.visible, true);
});

test("freeNum 缺失: isFree 残留旧值不重置", () => {
  const free = openView({ configByDay: { 1: {
    ...OPEN_SERVER_TREASURE_SAMPLE_DATA.dayRow,
    freeNum: [8] } } });
  const row = { ...OPEN_SERVER_TREASURE_SAMPLE_DATA.dayRow };
  delete row.freeNum;
  const d = openServerTreasureSkinData({
    event: "updateInfo",
    params: { activityInfo: {
      endTime: NOW / 1000 + 3600,
      info: { extractCount: 9 } },
      serverTimeMs: NOW },
    prev: { ...free, curDayMoney: row } });
  assert.equal(d.isFree, true);
  assert.equal(d.parts.consumeGrp2.visible, true);
});

test("actId=0: open 后默认 49/99/99 残留", () => {
  const d = openView({ actId: 0 });
  assert.equal(d.parts.againCount.text, "49");
  assert.equal(d.parts.extractCount.text, "99/99");
  assert.equal(d.curDayMoney, null);
  assert.equal(d.redVisible, false); // open 先隐 red
});

test("无 info: again 先清, 奖励已赋, 次数残留默认", () => {
  const d = openView({ activityInfo: null });
  assert.equal(d.parts.againCount.text, "");
  assert.equal(d.parts.againImg.visible, false);
  assert.equal(d.parts.extractCount.text, "99/99");
  assert.equal(d.highRewards.length, 3);
  assert.equal(d.redVisible, false);
});

test("日行缺失: curDayMoney 空, updateInfo 不刷次数", () => {
  const d = openView({ configByDay: { 2:
    OPEN_SERVER_TREASURE_SAMPLE_DATA.dayRow } });
  assert.equal(d.curDayMoney, null);
  assert.equal(d.parts.extractCount.text, "99/99");
  assert.equal(d.threw, false);
});

test("type=1 按 openTime 算天, info 缺失先抛", () => {
  const ok = openView({ type: 1 });
  assert.equal(ok.day, 1);
  const bad = openView({ type: 1, activityInfo: null });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "updateRewards:info.openTime");
});

test("DrawPrice 缺失: 列表/描述已赋后抛", () => {
  const row = { ...OPEN_SERVER_TREASURE_SAMPLE_DATA.dayRow };
  delete row.DrawPrice;
  const d = openView({ configByDay: { 1: row } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "updateRewards:DrawPrice[0]");
  assert.equal(d.highRewards.length, 3);
  assert.equal(d.parts.actDesc.textFlow, "合成寻宝说明");
});

test("FirstCost 缺失: 第二行隐, updateInfo 读 firstCost 抛", () => {
  const row = { ...OPEN_SERVER_TREASURE_SAMPLE_DATA.dayRow };
  delete row.FirstCost;
  const d = openView({ configByDay: { 1: row } });
  assert.equal(d.parts.moneyImg2.visible, false);
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "updateInfo:firstCost");
  assert.equal(d.parts.extractCount.text, "7/300");
});

test("sztgR 行缺失: firstCost/red 已赋后抛", () => {
  const d = openView({ stdItems: {} });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "updateRewards:sztgR[1]");
  assert.equal(d.firstCost.id, 1165);
  assert.equal(d.parts.labConsume2.text, "优先消耗消耗");
});

test("getMoneyIcon 未知 type 空串", () => {
  const row = { ...OPEN_SERVER_TREASURE_SAMPLE_DATA.dayRow,
    DrawPrice: [{ id: 9, type: 9, count: 5 }] };
  const d = openView({ configByDay: { 1: row },
    owned: { "9:0": 7, "0:1165": 1 } });
  assert.equal(d.parts.moneyImg.source, "");
  assert.equal(d.parts.labSurplusNum.text, "7");
});

test("updateMoney/updateMoney2 松比较刷剩余与红点", () => {
  const base = openView();
  const a = openServerTreasureSkinData({
    event: "updateMoney",
    params: { owned: { "4:0": 55 } }, prev: base });
  assert.equal(a.parts.labSurplusNum.text, "55");
  const b = openServerTreasureSkinData({
    event: "updateMoney2",
    params: { id: "1165", owned: { "0:1165": 0 } },
    prev: base });
  assert.equal(b.parts.labSurplusNum2.text, "0");
  assert.equal(b.redVisible, false);
  const c = openServerTreasureSkinData({
    event: "updateMoney2",
    params: { id: 999, owned: { "0:1165": 0 } },
    prev: base });
  assert.equal(c.parts.labSurplusNum2.text, "3");
});

test("canLuckDraw 四码: -1/-2/-3/-4/1", () => {
  const empty = openServerTreasureSkinData({
    event: "canLuckDraw", params: {} });
  assert.equal(empty.canDraw, -1);
  const base = openView();
  const full = openServerTreasureSkinData({
    event: "canLuckDraw", prev: { ...base, chouNumber: 300 } });
  assert.equal(full.canDraw, -2);
  assert.ok(full.effects.some((e) => e.includes("上限")));
  const bag = openServerTreasureSkinData({
    event: "canLuckDraw",
    params: { bagCapacity: false }, prev: base });
  assert.equal(bag.canDraw, -3);
  const poor = openServerTreasureSkinData({
    event: "canLuckDraw",
    params: { owned: { "4:0": 0, "0:1165": 0 } },
    prev: base });
  assert.equal(poor.canDraw, -4);
  assert.ok(poor.effects.some(
    (e) => e.includes("TipsInsuffResourcesView")));
  const ok = openServerTreasureSkinData({
    event: "canLuckDraw", prev: base });
  assert.equal(ok.canDraw, 1);
  // 券够时货币不足也可抽
  const ticket = openServerTreasureSkinData({
    event: "canLuckDraw",
    params: { owned: { "4:0": 0, "0:1165": 2 } },
    prev: base });
  assert.equal(ticket.canDraw, 1);
  // 免费跳过货币检查
  const free = openServerTreasureSkinData({
    event: "canLuckDraw",
    params: { owned: { "4:0": 0, "0:1165": 0 } },
    prev: { ...base, isFree: true } });
  assert.equal(free.canDraw, 1);
});

test("onClick 单抽发 send 透出, 十连排定时/已有不重排", () => {
  const base = openView();
  const one = openServerTreasureSkinData({
    event: "onClick", params: { target: "receiveBtn" },
    prev: base });
  assert.ok(one.effects.some(
    (e) => e.startsWith("send_25_1:10025")));
  const ten = openServerTreasureSkinData({
    event: "onClick", params: { target: "receiveBtn2" },
    prev: base });
  assert.ok(ten.effects.includes("timer:150x10:onLuckDraw"));
  const again = openServerTreasureSkinData({
    event: "onClick",
    params: { target: "receiveBtn2", timerExists: true },
    prev: base });
  assert.ok(again.effects.some((e) => e.includes("不重排")));
});

test("playMcSound: 非空隐图赋 data 播特效, 空无-op, null 抛", () => {
  const base = openView();
  const d = openServerTreasureSkinData({
    event: "playMcSound",
    params: { result: [{ type: 0, id: 41, count: 1 }] },
    prev: base });
  assert.equal(d.parts.isExtractImg.visible, false);
  assert.equal(d.extractItemData.id, 41);
  assert.equal(d.parts.extractMc.visible, true);
  const e = openServerTreasureSkinData({
    event: "playMcSound", params: { result: [] },
    prev: base });
  assert.equal(e.parts.isExtractImg.visible, true);
  const n = openServerTreasureSkinData({
    event: "playMcSound", params: { result: null },
    prev: base });
  assert.equal(n.threw, true);
});

test("mouseMove 四图 tips 与缺失抛错, mouseMove2 死代码", () => {
  const base = openView();
  const a = openServerTreasureSkinData({
    event: "mouseMove", params: { target: "moneyImg" },
    prev: base });
  assert.ok(a.effects.some((e) => e.includes("TIPS_MONEY")));
  const b = openServerTreasureSkinData({
    event: "mouseMove", params: { target: "moneyImg4" },
    prev: base });
  assert.ok(b.effects.some((e) => e.includes("TIPS_EQUIP")));
  const c = openServerTreasureSkinData({
    event: "mouseMove2", params: { target: "moneyImg" },
    prev: base });
  assert.ok(c.branch.includes("死代码"));
  assert.ok(c.pendingSegments.includes("mouseMove2DeadCode"));
  const out = openServerTreasureSkinData({
    event: "mouseMove",
    params: { target: "moneyImg", mouseOut: true },
    prev: base });
  assert.ok(out.effects.includes("closeTips"));
  const noPrice = openServerTreasureSkinData({
    event: "mouseMove", params: { target: "moneyImg" } });
  assert.equal(noPrice.threw, true);
});

test("View close: 三字段置 null 解绑", () => {
  const d = openServerTreasureSkinData({
    event: "close", prev: openView() });
  assert.equal(d.drawPrice, null);
  assert.equal(d.firstCost, null);
  assert.equal(d.curDayMoney, null);
});

test("Win open: arg 剥层/title/首个在册 actId/建面板", () => {
  const d = openWin({
    arg: [{ type: 1, title: "kf_xybt2",
            id: [999, 10025] }],
    activityInfos: { 10025: { info: {} } } });
  assert.equal(d.type, 1);
  assert.equal(d.actId, 10025);
  assert.equal(d.parts.imgTitle.source, "kf_xybt2");
  assert.equal(d.curPanel, "app.OpenServerTreasureView");
  assert.equal(d.panelState, "state1");
  assert.ok(d.effects.includes("curPanel.open:1:10025"));
});

test("Win 全不在册 actId 残留, 重开不重开面板", () => {
  const first = openWin({
    arg: { type: 0, id: [10025] },
    activityInfos: { 10025: {} } });
  const d = openWin({
    arg: { type: 1, id: [888] },
    activityInfos: {} }, first);
  assert.equal(d.actId, 10025);
  assert.equal(d.type, 1);
  assert.ok(d.effects.some((e) => e.includes("不重开")));
  assert.equal(
    d.effects.filter((e) =>
      e.includes("CLOSE_TREASURE")).length, 2);
});

test("Win arg 无 id: type/title 已赋后抛", () => {
  const d = openWin({ arg: { type: 1, title: "x" } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "open:arg.id.length");
  assert.equal(d.parts.imgTitle.source, "x");
  assert.equal(d.curPanel, null);
});

test("Win3 state2, Win2 与 Win 无区别", () => {
  const w3 = openWin({ arg: { type: 0, id: [10025] },
    activityInfos: { 10025: {} } },
    null, "app.OpenServerTreasureWin3");
  assert.equal(w3.viewType, 2);
  assert.equal(w3.panelState, "state2");
  const w2 = openWin({ arg: { type: 0, id: [10025] },
    activityInfos: { 10025: {} } },
    null, "app.OpenServerTreasureWin2");
  assert.equal(w2.viewType, 1);
  assert.equal(w2.panelState, "state1");
});

test("Win updateActivity 无活动关窗, onClick/close", () => {
  const base = openWin({ arg: { type: 0, id: [10025] },
    activityInfos: { 10025: {} } });
  const gone = openServerTreasureSkinData({
    skin: "OpenServerTreasureWinSkin",
    event: "updateActivity",
    params: { activityInfos: {} }, prev: base });
  assert.ok(gone.effects.includes("close:win"));
  const click = openServerTreasureSkinData({
    skin: "OpenServerTreasureWinSkin",
    event: "onClick", params: { target: "closeBtn" },
    prev: base });
  assert.ok(click.effects.includes("close:win"));
  const close = openServerTreasureSkinData({
    skin: "OpenServerTreasureWinSkin",
    event: "close", prev: base });
  assert.equal(close.curPanel,
    "app.OpenServerTreasureView"); // 引用不置空
});

test("listItemsFor 两 List ItemBaseSkin, 签名稳定", () => {
  const d = openView();
  const fn = openServerTreasureListItemsFor(d);
  const high = fn({ tag: "List", attrs: { id: "highList" } });
  assert.equal(high.length, 3);
  assert.equal(high[0].skinName, "ItemBaseSkin");
  const other = fn({ tag: "List", attrs: { id: "otherList" } });
  assert.equal(other.length, 4);
  assert.equal(fn({ tag: "Group", attrs: {} }), null);
  assert.equal(openServerTreasureSkinSignature(d),
    openServerTreasureSkinSignature(structuredClone(d)));
  assert.equal(openServerTreasureSkinSignature(null), "none");
});

test("apply: 赋值落清单/宿主缺失显形", () => {
  const d = openView();
  const items = Object.keys(d.parts).map((id) => ({
    id, path: id, tag: id.includes("Img")
      || id === "red" ? "Image" : "Label",
    visible: true }));
  const stats = applyOpenServerTreasureSkinData(
    { items }, d, {});
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.highCount, 3);
  assert.equal(stats.extractText, "7/300");
  const missing = applyOpenServerTreasureSkinData(
    { items: [] }, d, {});
  assert.equal(missing.hostMissing.length, 30);
});
