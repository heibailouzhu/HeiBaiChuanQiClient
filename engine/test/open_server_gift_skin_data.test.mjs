// openServerGift 三皮肤 1:1 数据赋值测试:
// OpenServerGiftWin 父窗 + OpenServerGiftView
// 礼包面板 + OpenServerGiftItemView 礼包项,
// check opengift=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  OPEN_SERVER_GIFT_SKINS,
  OPEN_SERVER_GIFT_SAMPLE_DATA,
  openServerGiftSkinData,
  openServerGiftListItemsFor,
  applyOpenServerGiftSkinData,
  openServerGiftSkinSignature,
} from "../src/open_server_gift_skin_data.mjs";

const NOW = 1700000000000;
const view = (params = {}, prev, event = "open") =>
  openServerGiftSkinData({
    event, params: { arg: [92001],
      serverTimeMs: NOW, ...params }, prev });
const win = (params = {}, prev, event = "open") =>
  openServerGiftSkinData({
    skin: "OpenServerGiftWinSkin",
    event, params, prev });
const item = (data, params = {}, prev) =>
  openServerGiftSkinData({
    skin: "OpenServerGiftItemSkin",
    event: "dataChanged",
    params: { data, ...params }, prev });

test("皮肤元数据: 三皮肤/宿主/引用数/尺寸/残留默认", () => {
  assert.equal(
    Object.keys(OPEN_SERVER_GIFT_SKINS).length, 3);
  const w = OPEN_SERVER_GIFT_SKINS
    .OpenServerGiftWinSkin;
  assert.equal(w.host, "app.OpenServerGiftWin");
  assert.equal(w.width, 1027);
  assert.equal(w.height, 690);
  assert.equal(w.exmlRefs, 0);
  assert.equal(w.jsRefs, 1);
  assert.equal(w.parts.titleImg.source,
    "biaoti_kaifuhaoli");
  const v = OPEN_SERVER_GIFT_SKINS
    .OpenServerGiftViewSkin;
  assert.equal(v.host, "app.OpenServerGiftView");
  assert.equal(v.width, 707);
  assert.equal(v.height, 538);
  assert.equal(v.exmlRefs, 0);
  assert.equal(v.jsRefs, 1);
  assert.equal(v.parts.giftIcon.source, "kf_lb_p1");
  // buyImg 皮肤默认显 (无 visible=false)
  assert.equal(v.parts.buyImg.visible, null);
  const i = OPEN_SERVER_GIFT_SKINS
    .OpenServerGiftItemSkin;
  assert.equal(i.host, "app.OpenServerGiftItemView");
  assert.equal(i.width, 142);
  assert.equal(i.height, 227);
  assert.equal(i.exmlRefs, 1);
  assert.equal(i.jsRefs, 0);
  assert.equal(i.parts.openDesc.text, "开服第4天开启");
  assert.equal(i.parts.unopenedImg.visible, false);
  assert.equal(i.parts.buyImg.visible, false);
});

test("空态: 三皮肤未赋值全件", () => {
  assert.equal(openServerGiftSkinData({})
    .unassigned, 9);
  assert.equal(openServerGiftSkinData({
    skin: "OpenServerGiftWinSkin" }).unassigned, 6);
  assert.equal(openServerGiftSkinData({
    skin: "OpenServerGiftItemSkin" }).unassigned, 6);
});

test("View open 正常: state 判定/排序/首项详情/倒计时", () => {
  const d = view();
  assert.equal(d.threw, false);
  assert.equal(d.actId, 92001);
  // sectionOpenDay=2: id1 已购 state1, id2 可购
  // state2, id3 未开启 state0; 排序 2,1,0
  assert.deepEqual(
    d.giftItems.map((g) => [g.giftId, g.state]),
    [[2, 2], [1, 1], [3, 0]]);
  assert.equal(d.giftItems[0].isVis, true);
  assert.equal(d.lastSelected, 0);
  assert.equal(d.curItemData.giftId, 2);
  assert.equal(d.parts.giftIcon.source, "kf_lb_p2");
  assert.equal(d.parts.giftMoney.text, 200);
  assert.match(d.parts.giftDesc.textFlow, /200/);
  assert.match(d.parts.giftDesc.textFlow,
    /合成技能礼包/);
  assert.equal(d.rewardsData.length, 2);
  assert.equal(d.parts.buyImg.visible, false);
  assert.equal(d.parts.receiveBtn.visible, true);
  assert.equal(d.parts.actTime.text,
    "剩余时间：1天1时1分");
  assert.equal(d.timerRunning, true);
  assert.ok(d.effects.includes(
    "observe:post_25_3->updateList"));
  assert.ok(d.effects.includes(
    "observe:post_25_5->updateList"));
});

test("View open arg 假: actId 残留 0, 空列表抛", () => {
  const d = view({ arg: [0] });
  assert.equal(d.actId, 0);
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "updateList:listInfo[0].isVis");
  assert.equal(d.giftItems, null);
  assert.equal(d.lastSelected, -1);
});

test("View updateList info 缺失: 抛且旧列表残留", () => {
  const prev = view();
  const d = view({ activityInfo: null }, prev,
    "updateList");
  assert.equal(d.threw, true);
  assert.equal(d.giftItems.length, 3);
  assert.equal(d.lastSelected, 0);
  assert.equal(d.parts.giftMoney.text, 200);
});

test("View updateList 配置行缺失/BuyDayLmt 缺失落 state0", () => {
  const rows = structuredClone(
    OPEN_SERVER_GIFT_SAMPLE_DATA.rows[92001]);
  delete rows[2].BuyDayLmt;
  const d = view({
    rows,
    activityInfo: { endTime: NOW / 1000 + 3600,
      info: [{ id: 2, times: 1 },
        { id: 99, times: 1 }] } });
  assert.deepEqual(
    d.giftItems.map((g) => [g.giftId, g.state]),
    [[2, 0], [99, 0]]);
});

test("View times 缺失落 state2, times 字符串 0 落 state1", () => {
  const d = view({
    activityInfo: { endTime: NOW / 1000 + 3600,
      info: [{ id: 1 }, { id: 2, times: "0" }] } });
  assert.deepEqual(
    d.giftItems.map((g) => [g.giftId, g.state]),
    [[1, 2], [2, 1]]);
});

test("View cdTime=0 不启定时 actTime 残留, 负值清空", () => {
  const prev = view();
  const d0 = view({
    activityInfo: { endTime: NOW / 1000,
      info: [{ id: 1, times: 1 }] } }, prev,
    "updateList");
  assert.equal(d0.cdTime, 0);
  assert.equal(d0.parts.actTime.text,
    "剩余时间：1天1时1分");
  const dn = view({
    activityInfo: { endTime: NOW / 1000 - 5,
      info: [{ id: 1, times: 1 }] } }, prev,
    "updateList");
  assert.equal(dn.parts.actTime.text, "");
  assert.equal(dn.timerRunning, false);
});

test("View updateView state1: buyImg 显 receiveBtn 隐", () => {
  const prev = view();
  const d = view({ index: 1 }, prev, "updateView");
  assert.equal(d.curItemData.giftId, 1);
  assert.equal(d.parts.giftMoney.text, 100);
  assert.equal(d.parts.buyImg.visible, true);
  assert.equal(d.parts.receiveBtn.visible, false);
});

test("View updateView 无 GiftBoxNum 匹配: 详情残留仅显隐重置", () => {
  const prev = view({ index: 1 }, view(),
    "updateView");
  const d = view({
    listInfo: [{ giftId: 77, state: 1,
      actID: 92001, isVis: true }],
    index: 0 }, prev, "updateView");
  assert.equal(d.threw, false);
  assert.equal(d.curItemData.giftId, 1);
  assert.equal(d.parts.giftMoney.text, 100);
  assert.equal(d.parts.buyImg.visible, false);
  assert.equal(d.parts.receiveBtn.visible, true);
});

test("View updateView GiftBoxNum 与键分叉: 按 GiftBoxNum 扫描", () => {
  const rows = {
    5: { GiftBoxNum: 2, BuyDayLmt: 1, name: "叉",
      actlogo: "kf_lb_p9", titleImg: "kf_lb_t9",
      price: [{ count: 42 }], award: [] } };
  const d = view({ rows,
    listInfo: [{ giftId: 2, state: 2,
      actID: 92001, isVis: true }],
    index: 0 }, null, "updateView");
  assert.equal(d.parts.giftIcon.source, "kf_lb_p9");
  assert.equal(d.parts.giftMoney.text, 42);
});

test("View updateView price 缺失: 图标已赋后抛", () => {
  const rows = {
    1: { GiftBoxNum: 1, BuyDayLmt: 1, name: "无价",
      actlogo: "kf_lb_p1", titleImg: "kf_lb_t1",
      award: [{ id: 1, type: 0, count: 1 }] } };
  const d = view({ rows,
    listInfo: [{ giftId: 1, state: 1,
      actID: 92001, isVis: true }],
    index: 0 }, null, "updateView");
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "updateView:price[0].count");
  assert.equal(d.parts.giftIcon.source, "kf_lb_p1");
  assert.equal(d.rewardsData.length, 1);
  // state1 的 buyImg 尚未显
  assert.equal(d.parts.buyImg.visible, false);
});

test("View listClick state0 全忽略", () => {
  const prev = view();
  const d = view({
    item: prev.giftItems[2], selectedIndex: 2 },
    prev, "listClick");
  assert.equal(d.lastSelected, 0);
  assert.equal(d.curItemData.giftId, 2);
  assert.equal(d.giftItems[0].isVis, true);
});

test("View listClick 正常切换 isVis 与详情", () => {
  const prev = view();
  const d = view({
    item: prev.giftItems[1], selectedIndex: 1 },
    prev, "listClick");
  assert.equal(d.lastSelected, 1);
  assert.equal(d.giftItems[0].isVis, false);
  assert.equal(d.giftItems[1].isVis, true);
  assert.equal(d.curItemData.giftId, 1);
  assert.equal(d.parts.buyImg.visible, true);
});

test("View listClick lastSelected 越界抛", () => {
  const prev = view();
  const d = view({
    item: prev.giftItems[1], selectedIndex: 1,
    lastSelected: 9 }, prev, "listClick");
  assert.equal(d.threw, true);
  assert.match(d.throwStage, /lastSelected/);
});

test("View onClick: cBuy 透出 writeByte, 无 curItemData 无-op", () => {
  const d = view({}, view(), "onClick");
  assert.ok(d.effects.some((e) =>
    e.includes("send_25_1:92001:cBuy(12):[2]")
    && e.includes("writeByte")));
  const d2 = view({ curItemData: null }, null,
    "onClick");
  assert.equal(d2.effects.some((e) =>
    e.includes("send_25_1")), false);
});

test("View onClick conf 缺失不发, 非名单类型 writeInt", () => {
  const d = view({ confs: {} }, view(), "onClick");
  assert.ok(d.effects.includes(
    "send_25_1:conf缺失不发"));
  const d2 = view({
    confs: { 92001: { ActivityType: 10019 } } },
    view(), "onClick");
  assert.ok(d2.effects.some((e) =>
    e.includes("writeInt恒真分支")));
});

test("View close: 解绑停定时, 状态不重置", () => {
  const d = view({}, view(), "close");
  assert.equal(d.timerRunning, false);
  assert.equal(d.actId, 92001);
  assert.equal(d.curItemData.giftId, 2);
  assert.ok(d.effects.includes(
    "removeEvent:giftList.ITEM_TAP"));
});

test("Win initUI: 页签项/绑 close/六观察", () => {
  const d = win({}, null, "initUI");
  assert.ok(d.effects.includes(
    "tabBar.itemRenderer:OpenServerTabItemView"));
  for (const p of ["post_26_28", "post_25_1",
      "post_25_2", "post_25_3", "post_25_4",
      "post_25_5"])
    assert.ok(d.effects.includes(
      `observe:${p}->getAllTabList`));
});

test("Win open: arg 忽略, 页签过滤, 面板按 view 建", () => {
  const d = win({
    arg: [999],
    activityInfos: {
      92001: { endTime: 1, info: [] },
      92002: null } });
  assert.equal(d.tabs.length, 1);
  assert.equal(d.tabs[0].actId, 92001);
  assert.equal(d.selectedIndex, 0);
  assert.equal(d.curPanel, "app.OpenServerGiftView");
  assert.equal(d.panelActId, 92001);
  assert.equal(d.parts.titleImg.source,
    "biaoti_kaifuhaoli");
});

test("Win getAllTabList: 无玩家全滤, selectIdx 负值/越界", () => {
  const infos = { 92001: { info: [] },
    92002: { info: [] } };
  assert.equal(win({ activityInfos: infos,
    hasPlayer: false }, null, "getAllTabList")
    .tabs.length, 0);
  assert.equal(win({ activityInfos: infos,
    selectIdx: -1 }, null, "getAllTabList")
    .selectedIndex, -1);
  assert.equal(win({ activityInfos: infos,
    selectIdx: 9 }, null, "getAllTabList")
    .selectedIndex, 0);
  assert.equal(win({ activityInfos: infos,
    selectIdx: null }, null, "getAllTabList")
    .selectedIndex, null);
});

test("Win updatePag: 每次重建面板, 项缺失旧面板残留", () => {
  const prev = win({ activityInfos: {
    92001: { info: [] }, 92002: { info: [] } } });
  const d = win({ selectedIndex: 1 }, prev,
    "updatePag");
  assert.equal(d.curPanel, "app.SevenDayLoginView");
  assert.ok(d.effects.some((e) =>
    e.includes("curPanel:Naoc+close")));
  const d2 = win({ selectedIndex: 9 }, d,
    "updatePag");
  assert.equal(d2.curPanel, "app.SevenDayLoginView");
  assert.equal(d2.selectIdx, 9);
});

test("Win updatePag 定义缺失: 旧面板已关引用残留", () => {
  const prev = win({ activityInfos: {
    92001: { info: [] } } });
  const d = win({ selectedIndex: 0,
    definitions: {} }, prev, "updatePag");
  assert.equal(d.curPanel, "app.OpenServerGiftView");
  assert.ok(d.effects.some((e) =>
    e.includes("getDefinitionByName缺失")));
});

test("Win tabDataChanged: 无 redpoint 按 info.redDot", () => {
  const d = win({
    data: { name: "开服礼包", actId: 92001 },
    activityInfos: { 92001: { redDot: 1 } } },
    null, "tabDataChanged");
  assert.equal(d.tabLabel, "开服礼包");
  assert.equal(d.tabRedVisible, true);
  const d2 = win({
    data: { name: "x", actId: 92001 },
    activityInfos: { 92001: null } },
    null, "tabDataChanged");
  assert.equal(d2.tabRedVisible, false);
});

test("Win tabDataChanged redpoint: 投资已购/未购/info 缺失", () => {
  const data = { name: "投资", actId: 92001,
    redpoint: "red_1" };
  const bought = win({ data,
    activityInfos: { 92001: { id: 10006,
      redDot: 0, info: { IsBuy: 1 } } } },
    null, "tabDataChanged");
  assert.equal(bought.tabRedVisible, false);
  assert.equal(bought.tabRedImg, null);
  const notBought = win({ data,
    activityInfos: { 92001: { id: 10006,
      redDot: 0, info: { IsBuy: 0 } } } },
    null, "tabDataChanged");
  assert.equal(notBought.tabRedVisible, true);
  assert.equal(notBought.tabRedImg, "red_1");
  const noInfo = win({ data,
    activityInfos: { 92001: { id: 10006,
      redDot: 1 } } }, null, "tabDataChanged");
  assert.equal(noInfo.tabRedVisible, false);
});

test("Win tabDataChanged data 缺失: 红点已隐后抛", () => {
  const d = win({ data: null }, null,
    "tabDataChanged");
  assert.equal(d.threw, true);
  assert.equal(d.tabRedVisible, false);
});

test("Win close: selectIdx 置 null, curPanel 引用残留", () => {
  const prev = win({ activityInfos: {
    92001: { info: [] } } });
  const d = win({}, prev, "close");
  assert.equal(d.selectIdx, null);
  assert.equal(d.curPanel, "app.OpenServerGiftView");
});

test("Item state2 可购: 图标标题赋, 遮罩全隐", () => {
  const d = item({ giftId: 2, state: 2,
    actID: 92001, isVis: true });
  assert.equal(d.parts.giftIcon.source, "kf_lb_p2");
  assert.equal(d.parts.giftTitle.source, "kf_lb_t2");
  assert.equal(d.parts.isSelectImg.visible, true);
  assert.equal(d.parts.unopenedImg.visible, false);
  assert.equal(d.parts.buyImg.visible, false);
  assert.equal(d.parts.openDesc.visible, false);
  assert.equal(d.unassigned, 0);
});

test("Item state1 已购: 遮罩+已购买同显", () => {
  const d = item({ giftId: 1, state: 1,
    actID: 92001, isVis: false });
  assert.equal(d.parts.unopenedImg.visible, true);
  assert.equal(d.parts.buyImg.visible, true);
  assert.equal(d.parts.openDesc.visible, false);
});

test("Item state0 未开启: 遮罩+开启天数文案", () => {
  const d = item({ giftId: 3, state: 0,
    actID: 92001, isVis: false });
  assert.equal(d.parts.unopenedImg.visible, true);
  assert.equal(d.parts.openDesc.visible, true);
  assert.equal(d.parts.openDesc.text, "开服第4天开启");
  assert.equal(d.parts.buyImg.visible, false);
});

test("Item 配置行缺失: 图标标题残留显隐已重置", () => {
  const prev = item({ giftId: 1, state: 1,
    actID: 92001, isVis: true });
  const d = item({ giftId: 99, state: 2,
    actID: 92001, isVis: false }, {}, prev);
  assert.equal(d.parts.giftIcon.source, "kf_lb_p1");
  assert.equal(d.parts.buyImg.visible, false);
  assert.equal(d.parts.unopenedImg.visible, false);
  assert.equal(d.parts.isSelectImg.visible, false);
});

test("Item data 假全残留, actlogo 缺失拼 undefined", () => {
  const prev = item({ giftId: 1, state: 1,
    actID: 92001, isVis: true });
  const d = item(null, {}, prev);
  assert.equal(d.parts.buyImg.visible, true);
  assert.equal(d.parts.isSelectImg.visible, true);
  const rows = { 1: { GiftBoxNum: 1,
    BuyDayLmt: 1 } };
  const d2 = item({ giftId: 1, state: 2,
    actID: 92001, isVis: undefined }, { rows });
  assert.equal(d2.parts.giftIcon.source, "undefined");
  assert.equal(d2.parts.giftTitle.source, "undefined");
  assert.equal(d2.parts.isSelectImg.visible,
    undefined);
});

test("Item 其余 state 与 state2 同貌", () => {
  const d = item({ giftId: 2, state: 7,
    actID: 92001, isVis: false });
  assert.equal(d.parts.unopenedImg.visible, false);
  assert.equal(d.parts.buyImg.visible, false);
  assert.equal(d.parts.openDesc.visible, false);
});

test("listItemsFor 三路与签名", () => {
  const d = view();
  const f = openServerGiftListItemsFor(d);
  const gifts = f({ tag: "List",
    attrs: { id: "giftList" } });
  assert.equal(gifts.length, 3);
  assert.equal(gifts[0].skinName,
    "OpenServerGiftItemSkin");
  assert.equal(f({ tag: "List",
    attrs: { id: "rewards" } }).length, 2);
  const w = win({ activityInfos: {
    92001: { info: [] } } });
  assert.equal(openServerGiftListItemsFor(w)(
    { tag: "TabBar", attrs: { id: "tabBar" } })
    [0].skinName, "ActivityPayButtonSkin");
  assert.equal(f({ tag: "Image",
    attrs: { id: "giftList" } }), null);
  assert.equal(typeof openServerGiftSkinSignature(d),
    "string");
  assert.equal(openServerGiftSkinSignature(null),
    "none");
});

test("apply: 赋值落清单, 宿主缺失显形", () => {
  const d = item({ giftId: 1, state: 1,
    actID: 92001, isVis: true });
  const list = { items: [
    { id: "giftIcon", tag: "Image",
      path: "giftIcon", visible: true,
      rect: { x: 0, y: 0, width: 10, height: 10 } },
    { id: "buyImg", tag: "Image", path: "buyImg",
      visible: false,
      rect: { x: 0, y: 0, width: 10, height: 10 } },
  ] };
  const stats = applyOpenServerGiftSkinData(
    list, d, {});
  assert.equal(list.items[0].source, "kf_lb_p1");
  assert.equal(list.items[1].visible, true);
  assert.ok(stats.hostMissing.includes("giftTitle"));
  assert.equal(stats.unassigned, 0);
});
