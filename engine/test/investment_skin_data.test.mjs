// Investment 两皮肤 1:1 数据赋值测试:
// InvestmentView 开服投资面板 +
// InvestmentItemView 登录天数项,
// check invest=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  INVESTMENT_SKINS,
  INVESTMENT_SAMPLE_DATA,
  investmentSkinData,
  investmentListItemsFor,
  applyInvestmentSkinData,
  investmentSkinSignature,
} from "../src/investment_skin_data.mjs";

const NOW = 1700000000000;
const view = (params = {}, prev, event = "open") =>
  investmentSkinData({
    event, params: { arg: [92006],
      serverTimeMs: NOW, ...params }, prev });
const item = (data, params = {}, prev,
    event = "dataChanged") =>
  investmentSkinData({
    skin: "InvestmentItemSkin",
    event, params: { data, ...params }, prev });
const boughtInfo = (info = {}) => ({
  activityInfo: { endTime: NOW / 1000 + 90061,
    info: { IsBuy: 1, LoginDay: 2, DayInfo: 2,
      ...info } } });

test("皮肤元数据: 两皮肤/宿主/引用数/尺寸/残留默认", () => {
  assert.equal(
    Object.keys(INVESTMENT_SKINS).length, 2);
  const v = INVESTMENT_SKINS.InvestmentViewSkin;
  assert.equal(v.host, "app.InvestmentView");
  assert.equal(v.width, 707);
  assert.equal(v.height, 538);
  assert.equal(v.exmlRefs, 0);
  assert.equal(v.jsRefs, 1);
  assert.equal(v.parts.buyText.visible, false);
  assert.equal(v.parts.buyBannerNum.text, "0");
  assert.equal(v.parts.buyBannerDay.text, "5");
  assert.equal(v.parts.receiveBtn.label, "立即投资");
  const i = INVESTMENT_SKINS.InvestmentItemSkin;
  assert.equal(i.host, "app.InvestmentItemView");
  assert.equal(i.width, 700);
  assert.equal(i.height, 115);
  assert.equal(i.exmlRefs, 1);
  assert.equal(i.jsRefs, 0);
  // receiveImg 皮肤默认显 (无 visible=false)
  assert.equal(i.parts.receiveImg.visible, null);
  assert.equal(i.parts.redPoint.visible, false);
  assert.equal(i.parts.buyButton.label, "领取奖励");
});

test("空态: 两皮肤未赋值全件", () => {
  assert.equal(investmentSkinData({})
    .unassigned, 13);
  assert.equal(investmentSkinData({
    skin: "InvestmentItemSkin" }).unassigned, 5);
});

test("View open 未购: 描述/横幅/buyGrp/双倒计时/天数项", () => {
  const d = view();
  assert.equal(d.threw, false);
  assert.equal(d.actId, 92006);
  assert.equal(d.parts.actDesc.textFlow,
    "合成投资说明");
  assert.equal(d.parts.buyBannerNum.text, 500);
  assert.equal(d.parts.buyBannerNum2.text, 500);
  // buyBannerDay 从不赋值残留
  assert.equal(d.parts.buyBannerDay.text, "5");
  assert.equal(d.parts.buyGrp.visible, true);
  assert.equal(d.scrollerHeight, 245);
  assert.equal(d.parts.buyText.visible, true);
  assert.equal(d.parts.actTime.text, "1天1时1分");
  assert.equal(d.parts.buyTime.text, "1天1时1分");
  assert.equal(d.timerRunning, true);
  assert.equal(d.buyTimerRunning, true);
  // 配置 3 行 -> index1-3, DayInfo=2 读
  // index 位: 仅 index1 已领
  assert.deepEqual(d.investmentItems.map(
    (x) => [x.index, x.isReceive]),
    [[1, 1], [2, 0], [3, 0]]);
  assert.ok(d.effects.includes(
    "observe:post_25_3->updateInfo"));
  assert.ok(d.effects.includes(
    "observe:post_25_5->updateInfo"));
  // buyBannerImg/buyBannerDay/redPoint 未赋值
  assert.equal(d.unassigned, 3);
});

test("View open 已购: buyGrp 隐/高度372/buyText 残留显", () => {
  const prev = view();
  const d = view(boughtInfo(), prev, "updateInfo");
  assert.equal(d.parts.buyGrp.visible, false);
  assert.equal(d.scrollerHeight, 372);
  // buyText 从不回隐
  assert.equal(d.parts.buyText.visible, true);
  assert.equal(d.parts.buyTime.text, "1天1时1分");
});

test("View open arg 假: actId 残留 0 跳 conf, 空 info 无项", () => {
  const d = view({ arg: [0] });
  assert.equal(d.actId, 0);
  assert.equal(d.threw, false);
  assert.equal(d.investmentItems, null);
  assert.equal(d.parts.buyBannerNum.text, "0");
  assert.equal(d.parts.actDesc.textFlow, null);
  assert.ok(d.effects.includes(
    "bind:receiveBtn:onClick"));
});

test("View open conf 缺失: description 抛, 未绑未刷新", () => {
  const d = view({ confs: {} });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "open:conf.description");
  assert.equal(d.effects.includes(
    "bind:receiveBtn:onClick"), false);
  assert.equal(d.investmentItems, null);
});

test("View open description 假残留, 无 consume 行横幅残留", () => {
  const rows = { 1: { needDays: 1,
    GiftTable: [] } };
  const d = view({
    confs: { 92006: { ActivityType: 10006 } },
    rows });
  assert.equal(d.threw, false);
  assert.equal(d.parts.actDesc.textFlow, null);
  assert.equal(d.parts.buyBannerNum.text, "0");
  assert.equal(d.parts.buyBannerNum2.text, "0");
});

test("View open consume 空数组: [0].count 抛", () => {
  const rows = { 1: { consume: [],
    GiftTable: [] } };
  const d = view({ rows });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "open:consume[0].count");
});

test("View open 横幅取首个 consume 行", () => {
  const rows = {
    1: { GiftTable: [] },
    2: { consume: [{ count: 700 }],
      GiftTable: [] },
    3: { consume: [{ count: 900 }],
      GiftTable: [] } };
  const d = view({ rows });
  assert.equal(d.parts.buyBannerNum.text, 700);
  assert.equal(d.investmentItems.length, 3);
});

test("View updateInfo info 缺失: 旧列表与时间残留", () => {
  const prev = view();
  const d = view({ activityInfo: null }, prev,
    "updateInfo");
  assert.equal(d.investmentItems.length, 3);
  assert.equal(d.dayInfo.length, 0);
  assert.equal(d.parts.actTime.text, "1天1时1分");
  assert.equal(d.parts.buyGrp.visible, false);
  assert.equal(d.scrollerHeight, 372);
});

test("View 配置缺失恒 5 项, 配置空表零项", () => {
  const d = view({ rows: null });
  assert.deepEqual(d.investmentItems.map(
    (x) => x.index), [1, 2, 3, 4, 5]);
  const d2 = view({ rows: {} });
  assert.equal(d2.investmentItems.length, 0);
});

test("View 配置键不连续: 项数=keys 按 index 1..keys", () => {
  const rows = { 2: { GiftTable: [] },
    5: { GiftTable: [] } };
  const d = view({ rows });
  assert.deepEqual(d.investmentItems.map(
    (x) => x.index), [1, 2]);
});

test("View DayInfo 缺失 isReceive 全 0", () => {
  const d = view({ activityInfo: {
    endTime: NOW / 1000 + 3600,
    info: { IsBuy: 1, LoginDay: 1 } } });
  assert.deepEqual(d.investmentItems.map(
    (x) => x.isReceive), [0, 0, 0]);
});

test("View cdTime=0 不启定时残留, 负值清空", () => {
  const prev = view();
  const d0 = view({ activityInfo: {
    endTime: NOW / 1000,
    info: { IsBuy: 1 } } }, prev, "updateInfo");
  assert.equal(d0.cdTime, 0);
  assert.equal(d0.parts.actTime.text, "1天1时1分");
  const dn = view({ activityInfo: {
    endTime: NOW / 1000 - 5,
    info: { IsBuy: 1 } } }, prev, "updateInfo");
  assert.equal(dn.parts.actTime.text, "");
  assert.equal(dn.timerRunning, false);
});

test("View BuyTime 已过: buyTime 残留不启购买定时", () => {
  const prev = view();
  const d = view({ activityInfo: {
    endTime: NOW / 1000 + 3600,
    info: { IsBuy: 0, BuyTime: -1000 } } },
    prev, "updateInfo");
  assert.equal(d.parts.buyGrp.visible, true);
  assert.equal(d.parts.buyTime.text, "1天1时1分");
  assert.equal(d.buyCdTime, 90061000);
});

test("View updateBuyTime 到期先赋后清空停定时", () => {
  const d = view({ buyCdTime: 0 }, view(),
    "updateBuyTime");
  assert.equal(d.parts.buyTime.text, "");
  assert.equal(d.buyTimerRunning, false);
});

test("View onClick: cBuyInvestment 透出无载荷, actId0 无-op", () => {
  const d = view({}, view(), "onClick");
  assert.ok(d.effects.some((e) =>
    e.includes("send_25_1:92006:"
      + "cBuyInvestment(13)透出(无载荷)")));
  const d2 = view({ actId: 0 }, null, "onClick");
  assert.equal(d2.effects.some((e) =>
    e.includes("send_25_1")), false);
  const d3 = view({ confs: {} }, view(), "onClick");
  assert.ok(d3.effects.includes(
    "send_25_1:conf缺失不发"));
});

test("View close: 停双定时解绑, 状态不重置", () => {
  const d = view({}, view(), "close");
  assert.equal(d.timerRunning, false);
  assert.equal(d.buyTimerRunning, false);
  assert.equal(d.actId, 92006);
  assert.equal(d.investmentItems.length, 3);
  assert.ok(d.effects.includes(
    "MouseScroller.unbind:InvestmentScroller"));
});

test("Item childrenCreated/removeFromStage 绑解 buyButton", () => {
  const d = item(null, {}, null, "childrenCreated");
  assert.ok(d.effects.includes(
    "rewards.itemRenderer:ItemBase"));
  assert.ok(d.effects.includes(
    "bind:buyButton:onTouch"));
  const d2 = item(null, {}, d, "removeFromStage");
  assert.ok(d2.effects.includes(
    "unbind:buyButton:onTouch"));
});

test("Item 已购未领达标: 红点+领取奖励+奖励表", () => {
  const d = item({ index: 2, isReceive: 0,
    actID: 92006 }, boughtInfo());
  assert.equal(d.parts.curDay.text, 2);
  assert.equal(d.parts.receiveImg.visible, false);
  assert.equal(d.parts.buyButton.visible, true);
  assert.equal(d.parts.buyButton.enabled, true);
  assert.equal(d.parts.buyButton.label, "领取奖励");
  assert.equal(d.parts.buyButton.textColor,
    15779990);
  assert.equal(d.parts.redPoint.visible, true);
  assert.equal(d.rewardsData.length, 2);
  assert.equal(d.unassigned, 0);
});

test("Item 已购未领未达标: 禁用+未达标+灰色", () => {
  const d = item({ index: 3, isReceive: 0,
    actID: 92006 }, boughtInfo());
  assert.equal(d.parts.buyButton.enabled, false);
  assert.equal(d.parts.buyButton.label, "未达标");
  assert.equal(d.parts.buyButton.textColor,
    12171705);
  assert.equal(d.parts.redPoint.visible, false);
  assert.equal(d.parts.buyButton.visible, true);
});

test("Item LoginDay 缺失落未达标分支", () => {
  const d = item({ index: 1, isReceive: 0,
    actID: 92006 }, { activityInfo: {
      endTime: 1, info: { IsBuy: 1 } } });
  assert.equal(d.parts.buyButton.label, "未达标");
  assert.equal(d.parts.buyButton.enabled, false);
});

test("Item 已购已领: receiveImg 显 buyButton 隐 label 残留", () => {
  const prev = item({ index: 3, isReceive: 0,
    actID: 92006 }, boughtInfo());
  const d = item({ index: 1, isReceive: 1,
    actID: 92006 }, boughtInfo(), prev);
  assert.equal(d.parts.receiveImg.visible, true);
  assert.equal(d.parts.buyButton.visible, false);
  assert.equal(d.parts.buyButton.label, "未达标");
  assert.equal(d.parts.buyButton.enabled, true);
  assert.equal(d.parts.redPoint.visible, false);
});

test("Item 未购: receiveImg/buyButton 双隐", () => {
  const d = item({ index: 1, isReceive: 0,
    actID: 92006 });
  assert.equal(d.parts.receiveImg.visible, false);
  assert.equal(d.parts.buyButton.visible, false);
  assert.equal(d.rewardsData.length, 1);
});

test("Item info 缺失: 显隐 label 残留仅三件重置", () => {
  const prev = item({ index: 3, isReceive: 0,
    actID: 92006 }, boughtInfo());
  const d = item({ index: 2, isReceive: 0,
    actID: 92006 }, { activityInfo: null }, prev);
  assert.equal(d.parts.curDay.text, 2);
  assert.equal(d.parts.buyButton.enabled, true);
  assert.equal(d.parts.redPoint.visible, false);
  assert.equal(d.parts.buyButton.visible, true);
  assert.equal(d.parts.buyButton.label, "未达标");
  assert.equal(d.parts.receiveImg.visible, false);
});

test("Item 配置行缺失 rewards 残留, GiftTable 缺失喂 null", () => {
  const prev = item({ index: 2, isReceive: 0,
    actID: 92006 }, boughtInfo());
  const d = item({ index: 99, isReceive: 0,
    actID: 92006 }, boughtInfo(), prev);
  assert.equal(d.rewardsData.length, 2);
  const rows = { 1: { needDays: 1 } };
  const d2 = item({ index: 1, isReceive: 0,
    actID: 92006 }, { ...boughtInfo(), rows });
  assert.equal(d2.rewardsData, null);
  assert.ok(d2.pendingSegments.includes(
    "giftTableMissingInner"));
});

test("Item data 假全残留含 receiveImg 默认显", () => {
  const d = item(null);
  assert.equal(d.parts.receiveImg.visible, true);
  assert.equal(d.parts.curDay.text, "");
  assert.equal(d.unassigned, 5);
});

test("Item onTouch: cReceiveInvestment 透出 writeByte", () => {
  const d = item({ index: 2, isReceive: 0,
    actID: 92006 }, {}, null, "onTouch");
  assert.ok(d.effects.some((e) =>
    e.includes("send_25_1:92006:"
      + "cReceiveInvestment(14):[2]")
    && e.includes("writeByte")));
  const d2 = item(null, {}, null, "onTouch");
  assert.equal(d2.threw, true);
  assert.equal(d2.throwStage, "onTouch:data.actID");
  const d3 = item({ index: 1, actID: 92006 },
    { confs: {} }, null, "onTouch");
  assert.ok(d3.effects.includes(
    "send_25_1:conf缺失不发"));
});

test("listItemsFor 两路与签名", () => {
  const d = view();
  const f = investmentListItemsFor(d);
  const items = f({ tag: "List",
    attrs: { id: "InvestmentList" } });
  assert.equal(items.length, 3);
  assert.equal(items[0].skinName,
    "InvestmentItemSkin");
  const i = item({ index: 2, isReceive: 0,
    actID: 92006 }, boughtInfo());
  assert.equal(investmentListItemsFor(i)(
    { tag: "List", attrs: { id: "rewards" } })
    .length, 2);
  assert.equal(f({ tag: "Image",
    attrs: { id: "InvestmentList" } }), null);
  assert.equal(typeof investmentSkinSignature(d),
    "string");
  assert.equal(investmentSkinSignature(null),
    "none");
});

test("apply: 赋值落清单, 宿主缺失显形", () => {
  const d = item({ index: 1, isReceive: 1,
    actID: 92006 }, boughtInfo());
  const list = { items: [
    { id: "curDay", tag: "Label", path: "curDay",
      visible: true,
      rect: { x: 0, y: 0, width: 10, height: 10 } },
    { id: "receiveImg", tag: "Image",
      path: "receiveImg", visible: true,
      rect: { x: 0, y: 0, width: 10, height: 10 } },
    { id: "buyButton", tag: "Button",
      path: "buyButton", visible: true,
      button: { label: "领取奖励" },
      rect: { x: 0, y: 0, width: 10, height: 10 } },
  ] };
  const stats = applyInvestmentSkinData(
    list, d, {});
  assert.equal(list.items[0].text, "1");
  assert.equal(list.items[1].visible, true);
  assert.equal(list.items[2].visible, false);
  assert.ok(stats.hostMissing.includes("rewards"));
  assert.equal(stats.unassigned, 0);
  assert.equal(
    INVESTMENT_SAMPLE_DATA.rows[92006][1]
      .consume[0].count, 500);
});
