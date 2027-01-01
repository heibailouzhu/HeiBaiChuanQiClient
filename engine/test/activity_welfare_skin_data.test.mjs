// activityWelfare 三皮肤 1:1 数据赋值测试:
// ActivityWlelfareView 福利窗 +
// ActivityWlelfareCardItem 月卡描述项 +
// SignItemView 签到日项,
// check activitywelfare=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ACTIVITY_WELFARE_SKINS,
  activityWelfareSkinData,
  activityWelfareListItemsFor,
  applyActivityWelfareSkinData,
  activityWelfareSkinSignature,
} from "../src/activity_welfare_skin_data.mjs";

const JAN15 = new Date(2027, 0, 15).getTime();
const ev = (d, event, params = {}) =>
  activityWelfareSkinData({
    skin: d.skinName, event, prev: d,
    params: { serverTimeMs: JAN15, ...params } });
const openSign = (extra = {}) =>
  activityWelfareSkinData({ event: "open",
    params: { serverTimeMs: JAN15, ...extra } });

test("皮肤元数据: 三皮肤/宿主/引用数/尺寸", () => {
  assert.equal(
    Object.keys(ACTIVITY_WELFARE_SKINS).length, 3);
  const a =
    ACTIVITY_WELFARE_SKINS.ActivityWlelfareViewSkin;
  assert.equal(a.host, "app.ActivityWlelfareView");
  assert.equal(a.width, 1027);
  assert.equal(a.height, 690);
  assert.equal(a.exmlRefs, 0);
  assert.equal(a.jsRefs, 1);
  assert.equal(a.parts.btnSign.visible, false);
  assert.equal(a.parts.imgTitle.source, "biaoti_fuli");
  const b = ACTIVITY_WELFARE_SKINS
    .ActivityWlelfareCardItemView;
  assert.equal(b.host,
    "app.ActivityWlelfareCardItem");
  assert.equal(b.width, 400);
  assert.equal(b.height, null);
  const c = ACTIVITY_WELFARE_SKINS.SignItemViewSkin;
  assert.equal(c.host, "app.SignItemView");
  assert.equal(c.exmlRefs, 1);
  assert.equal(c.jsRefs, 0);
  assert.equal(c.parts.bmpLb.visible, false);
});

test("空态: 主窗未赋值全件/cashCowTimes-1", () => {
  const d = activityWelfareSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned,
    Object.keys(d.parts).length);
  assert.equal(d.cashCowTimes, -1);
  assert.equal(d.cardBuytype, 1);
});

test("open 无参: 签到组/tabList含yqs/日历31天", () => {
  const d = openSign();
  assert.equal(d.closed, false);
  assert.equal(d.parts.group_10005.visible, true);
  assert.equal(d.parts.group_10011.visible, false);
  assert.equal(d.parts.group_yqs.visible, false);
  assert.equal(d.tabList.length, 6);
  assert.equal(d.tabList[5].actId, "yqs");
  assert.equal(d.tabList[5].name, "摇钱树");
  assert.equal(d.signArrs.length, 31);
  assert.equal(d.signArrs[14].today, 1);
  assert.equal(d.signArrs[0].isPast, 1);
  assert.equal(d.signArrs[30].isPast, 2);
  assert.equal(d.parts.bmpLb_curM.text, "1月");
  assert.equal(d.parts.bmpLb_curM.visible, false);
  assert.ok(d.effects.some(
    (e) => e.includes("send_25_2(10005)")));
  assert.ok(d.effects.some(
    (e) => e.includes("send_26_68")));
});

test("open 无 actInfo: updateInfo 不动/按钮残留", () => {
  const d = openSign();
  assert.equal(d.actInfo, null);
  assert.equal(d.parts.bmpLb_signNum.text,
    "本月已签到15天");
  assert.equal(d.awawardIndex, null);
  assert.equal(d.itemListData, null);
});

test("updateInfo: 位解析/首个未领/红点页签", () => {
  // signStates 位1+位3 (反转串 s[day] 下标
  // 错位: 仅 day2 标 state), awardStates
  // 位3 已领 (dayAwardInfo[2] 读位3), redDot 位2
  const d = openSign({ actInfo: {
    redDot: 0b10,
    info: { signStates: 0b101, awardStates: 0b100,
      signdays: 5 } } });
  assert.equal(d.signArrs[0].state, undefined);
  assert.equal(d.signArrs[1].state, 1);
  assert.equal(d.signArrs[2].state, undefined);
  assert.equal(d.dayAwardInfo.length, 27);
  assert.equal(d.dayAwardInfo[2], 1);
  assert.equal(d.awawardIndex, 5);
  assert.equal(d.parts.bmpLb_signNum.text,
    "本月已签到5天");
  assert.equal(d.parts.btnGetGift.text, "领取奖励");
  assert.equal(d.parts.btnGetGift.enabled, true);
  assert.equal(d.parts.imgYiGet.visible, false);
  assert.equal(d.itemListData.length, 1);
  // h[1]=1 -> o[0]=2 页签红点
  assert.deepEqual(d.awardTabRedDots,
    [true, false, false]);
});

test("updateInfo 全领残留旧 awawardIndex", () => {
  let d = openSign({ actInfo: {
    redDot: 0,
    info: { signStates: 0, awardStates: 0,
      signdays: 1 } } });
  assert.equal(d.awawardIndex, 2);
  d = ev(d, "updateInfo", { actInfo: {
    redDot: 0,
    info: { signStates: 0,
      awardStates: (1 << 2) | (1 << 5) | (1 << 10),
      signdays: 10 } } });
  assert.equal(d.awawardIndex, 2);
  assert.equal(d.parts.imgYiGet.visible, true);
  assert.equal(d.parts.btnGetGift.visible, false);
});

test("updateInfo info 缺失抛错显形", () => {
  const d = openSign({ actInfo: { redDot: 0 } });
  assert.equal(d.threw, true);
  assert.match(d.throwStage, /actInfo\.info/);
});

test("open 直开月卡10007: 赋值后无 view 关窗", () => {
  const d = activityWelfareSkinData({
    event: "open",
    params: { serverTimeMs: JAN15, args: [10007] } });
  assert.equal(d.parts.group_10007.visible, true);
  assert.equal(d.parts.imgMonthCardTitle.source,
    "yk_biaoqian_2");
  assert.equal(d.parts.imgCardIcon.source, "yk_icon2");
  assert.equal(d.cardDescData.length, 2);
  assert.equal(d.cardDescData[0].text, "样本月卡行一");
  assert.equal(d.closed, true);
  assert.ok(d.effects.some(
    (e) => e.includes("mAYZL.close(this)")));
});

test("open 直开 yqs: 摇钱树组显后关窗", () => {
  const d = activityWelfareSkinData({
    event: "open",
    params: { serverTimeMs: JAN15, args: ["yqs"] } });
  assert.equal(d.parts.group_yqs.visible, true);
  assert.equal(d.closed, true);
});

test("open 直开子窗10408: infoGrp显/curPanel", () => {
  const d = activityWelfareSkinData({
    event: "open",
    params: { serverTimeMs: JAN15, args: [10408] } });
  assert.equal(d.closed, false);
  assert.equal(d.parts.infoGrp.visible, true);
  assert.equal(d.curPanel, "app.OnlineRewardsView");
});

test("月卡10008 cardTimer残留 lbDay NaN天", () => {
  const d = activityWelfareSkinData({
    event: "open",
    params: { serverTimeMs: JAN15, args: [10008] } });
  assert.equal(d.parts.imgMonthCardDay.source,
    "yk_30tian2");
  assert.equal(d.parts.lbDay.visible, false);
  assert.equal(d.parts.lbDay.text, "剩余NaN天");
  assert.equal(d.parts.btnBuy.text, "样本特权购买");
  assert.equal(d.parts.btnBuy.enabled, true);
});

test("月卡10007 计时器内 lbDay显/领取奖励", () => {
  const mini = Math.floor(
    (JAN15 + 2 * 86400000 - 12622752e5) / 1000);
  const d = activityWelfareSkinData({
    event: "open",
    params: { serverTimeMs: JAN15, args: [10007],
      monthCardTimer: mini } });
  assert.equal(d.parts.lbDay.visible, true);
  assert.equal(d.parts.lbDay.text, "剩余2天");
  assert.equal(d.parts.btnBuy.text, "领取奖励");
});

test("setMonthState 已购/已领取分支", () => {
  const bought = activityWelfareSkinData({
    event: "open",
    params: { serverTimeMs: JAN15, args: [10008],
      vipState: 0b01 } });
  assert.equal(bought.parts.btnBuy.text, "已购买");
  assert.equal(bought.parts.btnBuy.enabled, false);
  const got = activityWelfareSkinData({
    event: "open",
    params: { serverTimeMs: JAN15, args: [10007],
      vipCardState: 0b10 } });
  assert.equal(got.parts.btnBuy.text, "已领取");
  assert.equal(got.parts.btnBuy.enabled, false);
});

test("摇钱树开启: 文案/同值先行胜/会员次数", () => {
  const d = openSign({ vipLv: 1,
    cashCowData: { times: 3 },
    sectionOpenDay: 7 });
  assert.equal(d.parts.cash_txtCondition.visible,
    false);
  assert.match(d.parts.cash_txtTime.text,
    /剩余次数:3\(会员特权次数\+2\)/);
  assert.match(d.parts.cash_txtAward.text,
    /280000\(有10%几率暴击\)/);
  assert.equal(d.parts.cash_imgAward.source,
    "icon_bangding");
  assert.equal(d.parts.cast_imgCost.source,
    "icon_yuanbao");
  assert.equal(d.cashCowTimes, 3);
  assert.equal(d.parts.cash_imgTree.visible, true);
  assert.equal(d.parts.cash_effGrp.visible, false);
});

test("摇钱树未开启: 条件显其余藏", () => {
  const d = openSign({ payer: { zsLevel: 1 } });
  assert.equal(d.parts.cash_txtCondition.visible,
    true);
  assert.equal(d.parts.cash_txtAward.visible, false);
  assert.equal(d.parts.btnCash.visible, false);
  assert.equal(d.parts.cash_redPoint.visible, false);
  assert.equal(d.tabList.length, 5);
});

test("updateCashCow 配置缺失抛错/前面赋值保留", () => {
  const d = openSign({ moneytree: null });
  assert.equal(d.threw, true);
  assert.match(d.throwStage, /MoneytreeconstConfig/);
  assert.equal(d.signArrs.length, 31);
});

test("updateCashCow times减少播特效后 open覆盖", () => {
  let d = openSign({ cashCowData: { times: 3 } });
  d = ev(d, "updateCashCow",
    { cashCowData: { times: 2 } });
  assert.equal(d.parts.cash_imgTree.visible, false);
  assert.equal(d.parts.cash_effGrp.visible, true);
  assert.equal(d.cashCowTimes, 2);
});

test("onBarItemTap 切激活码组/同组不动", () => {
  let d = openSign();
  d = ev(d, "onBarItemTap",
    { item: { actId: 10011, name: "样本激活码" } });
  assert.equal(d.parts.group_10011.visible, true);
  assert.equal(d.parts.group_10005.visible, false);
  const before = d.effects.length;
  d = ev(d, "onBarItemTap",
    { item: { actId: 10011 } });
  assert.equal(d.effects.length, before);
});

test("onShowItemTap 行缺失 bind后抛错", () => {
  let d = openSign();
  d = ev(d, "onShowItemTap",
    { item: { index: "9", signNum: 2 } });
  assert.equal(d.threw, true);
  assert.match(d.throwStage, /GiftNums/);
  assert.equal(d.itemListData.length, 2);
});

test("onClick 激活码长度门/原文发包", () => {
  let d = openSign();
  d = ev(d, "onClick",
    { which: "btnGetAward", inputCode: " ab " });
  assert.ok(d.effects.some(
    (e) => e.includes("btnGetAward return")));
  d = ev(d, "onClick",
    { which: "btnGetAward", inputCode: "HeiBai" });
  assert.ok(d.effects.some(
    (e) => e.includes("send_26_63(HeiBai)")));
});

test("onClick 签到/领奖/摇钱树发包透出", () => {
  let d = openSign({ actInfo: {
    redDot: 0,
    info: { signStates: 0, awardStates: 0,
      signdays: 5 } } });
  d = ev(d, "onClick", { which: "btnSign" });
  d = ev(d, "onClick", { which: "btnGetGift" });
  d = ev(d, "onClick", { which: "btnCash" });
  assert.ok(d.effects.some(
    (e) => e.includes("send_25_1(10005,10)")));
  assert.ok(d.effects.some(
    (e) => e.includes("send_25_1(10005,12,[2])")));
  assert.ok(d.effects.some(
    (e) => e.includes("send_26_69")));
});

test("updateCode 空串项未知错误", () => {
  let d = openSign();
  d = ev(d, "updateCode", { codeState: 7 });
  assert.ok(d.effects.some(
    (e) => e.includes("tip:未知错误")));
  d = ev(d, "updateCode", { codeState: 2 });
  assert.ok(d.effects.some(
    (e) => e.includes("激活码不存在")));
});

test("close 重置/dayAwardInfo null/未open抛错", () => {
  let d = openSign();
  d = ev(d, "close");
  assert.equal(d.closed, true);
  assert.equal(d.signArrs, null);
  assert.equal(d.dayAwardInfo, null);
  assert.equal(d.tabList, null);
  assert.equal(d.cashCowTimes, 1);
  const fresh = activityWelfareSkinData({
    event: "close",
    params: { serverTimeMs: JAN15 } });
  assert.equal(fresh.threw, true);
  assert.match(fresh.throwStage, /tabList\.removeAll/);
});

test("卡项 dataChanged data[0]/空抛错/字符串首字", () => {
  const d = activityWelfareSkinData({
    skin: "ActivityWlelfareCardItemView",
    event: "dataChanged",
    params: { data: ["|C:0xffffff&T:样本行|"] } });
  assert.equal(d.parts.labelDisplay.text, "样本行");
  const bad = activityWelfareSkinData({
    skin: "ActivityWlelfareCardItemView",
    event: "dataChanged", params: { data: null } });
  assert.equal(bad.threw, true);
  const str = activityWelfareSkinData({
    skin: "ActivityWlelfareCardItemView",
    event: "dataChanged", params: { data: "abc" } });
  assert.equal(str.parts.labelDisplay.text, "a");
});

test("签到项 今天未签/过去已签/未来", () => {
  const today = activityWelfareSkinData({
    skin: "SignItemViewSkin", event: "dataChanged",
    params: { serverTimeMs: JAN15,
      data: { day: 15, isPast: 0, today: 1 } } });
  assert.equal(today.parts.imgIcon.source, "12001");
  assert.equal(today.parts.itemCount.text, "1");
  assert.equal(today.parts.curDay.visible, false);
  assert.equal(today.parts.imgToday.visible, true);
  assert.equal(today.parts.signLab.visible, true);
  assert.equal(today.parts.imgYiqiandao.source,
    "flqd_qd2");
  assert.equal(today.unassigned, 1);
  const past = activityWelfareSkinData({
    skin: "SignItemViewSkin", event: "dataChanged",
    params: { serverTimeMs: JAN15,
      data: { day: 3, isPast: 1, state: 1 } } });
  assert.equal(past.parts.imgIcon.alpha, 0.6);
  assert.equal(past.parts.imgYiqiandao.visible, true);
  assert.equal(past.parts.curDay.text, "1月3日");
  const future = activityWelfareSkinData({
    skin: "SignItemViewSkin", event: "dataChanged",
    params: { serverTimeMs: JAN15,
      data: { day: 20, isPast: 2 } } });
  assert.equal(future.parts.curDay.visible, true);
  assert.equal(future.parts.imgToday.visible, false);
});

test("签到项 prz空抛错/行缺失残留图标", () => {
  const bad = activityWelfareSkinData({
    skin: "SignItemViewSkin", event: "dataChanged",
    params: { serverTimeMs: JAN15,
      data: { day: 1, isPast: 1 },
      signPrize: { 1: { day: 1, prz: [] } } } });
  assert.equal(bad.threw, true);
  assert.equal(bad.parts.itemCount.text, "20");
  const miss = activityWelfareSkinData({
    skin: "SignItemViewSkin", event: "dataChanged",
    params: { serverTimeMs: JAN15,
      data: { day: 1, isPast: 1 },
      signPrize: {} } });
  assert.equal(miss.threw, false);
  assert.equal(miss.parts.imgIcon.source, "13398");
});

test("listItemsFor/apply/signature", () => {
  const d = openSign({ actInfo: {
    redDot: 0,
    info: { signStates: 0, awardStates: 0,
      signdays: 5 } } });
  const fn = activityWelfareListItemsFor(d);
  assert.equal(fn({ tag: "List",
    itemRendererSkinName: "SignItemViewSkin" })
    .length, 31);
  assert.equal(fn({ tag: "TabBar",
    itemRendererSkinName: "ActivityPayButtonSkin" })
    .length, 6);
  assert.equal(fn({ tag: "TabBar",
    itemRendererSkinName: "ActWleFareTabSkin" })
    .length, 3);
  assert.equal(fn({ tag: "List",
    itemRendererSkinName: "ItemBaseSkin" }).length, 2);
  const list = { items: [
    { id: "group_10005", tag: "Group",
      path: "group_10005", visible: true },
    { id: "btnGetGift", tag: "Button",
      path: "btnGetGift", visible: true,
      label: { text: "" } },
    { id: "labelDisplay", tag: "Label",
      path: "btnGetGift@labelDisplay",
      visible: true, label: { text: "" } },
  ] };
  const stats = applyActivityWelfareSkinData(
    list, d, {});
  assert.ok(stats.hostMissing.includes("dragDropUI"));
  assert.equal(
    list.items[2].label.text, "领取奖励");
  assert.match(activityWelfareSkinSignature(d),
    /ActivityWlelfareViewSkin/);
});
