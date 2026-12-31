// YY 超玩窗双宿主 1:1 数据
// 赋值测试: 事件序列喂状态
// 机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// yychaowan=sample[0-2|-empty]。
// 样本 GameVIPConfig/
// YYchaowanInfo 为合成
// (真实为空表)。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  YY_CHAOWAN_SKIN,
  YY_CHAOWAN_DAILY_SKIN,
  YY_CHAOWAN_MAX_LV,
  YY_CHAOWAN_TEXTS,
  yyChaoWanBit,
  yyChaoWanRedCount,
  yyChaoWanRuleIcon,
  yyChaoWanDailyItemState,
  yyChaoWanSkinData,
  yyChaoWanListItemsFor,
  applyYyChaoWanSkinData,
  yyChaoWanSkinSignature,
} from "../src/yy_chaowan_skin_data.mjs";

// 合成样本: vip6, 特权
// index1已领(bit1)/index2
// 可领/index3等级不足,
// 每日 index1可领/index2
// 已领(bit2)/index3等级不足
const cfg = {
  vipGiftDisplay: {
    a: { index: 1, viplvl: 1,
      rewards: [{ id: 101, type: 0,
        count: 1 }] },
    b: { index: 2, viplvl: 3,
      rewards: [{ id: 102, type: 0,
        count: 1 },
        { id: 103, type: 0, count: 2 }] },
    c: { index: 3, viplvl: 9,
      rewards: [{ id: 104, type: 0,
        count: 1 }] } },
  dailyGiftDisplay: {
    a: { index: 1, viplvl: 1,
      rewards: [{ id: 101, type: 0,
        count: 1 }] },
    b: { index: 2, viplvl: 3,
      rewards: [{ id: 102, type: 0,
        count: 1 }] },
    c: { index: 3, viplvl: 9,
      rewards: [{ id: 103, type: 0,
        count: 1 }] } },
};
const vipEnv = {
  gameVipConfig: cfg,
  yyChaowanInfo: {
    vipGift: 0b001, dailyGift: 0b010 },
  vip: 6,
};

test("空态未赋值: 双皮肤尺寸, curIndex-1, 等级残留9, 未赋值9", () => {
  const d = yyChaoWanSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(YY_CHAOWAN_SKIN.width, 1027);
  assert.equal(YY_CHAOWAN_SKIN.height, 690);
  assert.equal(
    YY_CHAOWAN_DAILY_SKIN.width, 206);
  assert.equal(
    YY_CHAOWAN_DAILY_SKIN.height, 365);
  assert.deepEqual(YY_CHAOWAN_MAX_LV,
    [5, 8, 10]);
  assert.equal(d.className, "YYChaoWanWin");
  assert.equal(d.curIndex, -1);
  assert.equal(d.chaowanLvText, "9");
  assert.equal(d.unassigned, 9);
  assert.equal(yyChaoWanBit(0b101, 3), 1);
  assert.equal(yyChaoWanBit(undefined, 1), 0);
});

test("initUI设三renderer; 部件缺失抛", () => {
  const d = yyChaoWanSkinData({
    events: [{ type: "initUI" }] });
  assert.equal(d.branch, "initUI");
  const bad = yyChaoWanSkinData({
    hosts: { dailyList: false },
    events: [{ type: "initUI" }] });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "dailyList.itemRenderer");
});

test("open特权页: 等级下划线, 两页签type3, 三行三态, 红点两页", () => {
  const d = yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "initUI" },
      { type: "open" }] });
  assert.equal(d.chaowanLvText, "<u>6</u>");
  assert.deepEqual(
    d.tabData.map((t) => t.txt),
    [YY_CHAOWAN_TEXTS.tab133,
     YY_CHAOWAN_TEXTS.tab134]);
  assert.deepEqual(
    d.tabData.map((t) => t.type), [3, 3]);
  assert.equal(d.otherScrollerVisible, true);
  assert.equal(d.dailyScrollerVisible, false);
  assert.equal(d.otherData.length, 3);
  assert.deepEqual(d.otherData[0][0], {
    rewards: cfg.vipGiftDisplay.a.rewards,
    day: 1, type: 4, lv: 1 });
  // 已领: 钮隐已领图显
  assert.equal(d.giftStates[0].btnVisible,
    false);
  assert.equal(
    d.giftStates[0].receiveImgVisible, true);
  // 可领: 红点亮
  assert.equal(
    d.giftStates[1].redPointVisible, true);
  // 等级不足: 只disabled enabled保持true
  assert.equal(d.giftStates[2].btnState,
    "disabled");
  assert.equal(d.giftStates[2].btnEnabled,
    true);
  assert.match(d.giftStates[1].curDay,
    /VIP3/);
  assert.deepEqual(d.tabBarReds, [1, 1]);
  assert.equal(d.unassigned, 0);
});

test("open payer缺vip0; 真实空表两页replaceAll清空不抛", () => {
  const d = yyChaoWanSkinData({
    env: { gameVipConfig: {},
      yyChaowanInfo: vipEnv.yyChaowanInfo,
      vip: null },
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "tabTouch", index: 1 }] });
  assert.equal(d.threw, false);
  assert.equal(d.chaowanLvText, "<u>0</u>");
  assert.deepEqual(d.otherData, []);
  assert.deepEqual(d.dailyData, []);
  assert.deepEqual(d.tabBarReds, [0, 0]);
});

test("每日页: maxLv映射, title三色, count三态, 钮不改", () => {
  const d = yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "tabTouch", index: 1 }] });
  assert.equal(d.otherScrollerVisible, false);
  assert.equal(d.dailyScrollerVisible, true);
  assert.deepEqual(
    d.dailyData.map((e) => e[0].maxLv),
    [5, 8, 10]);
  assert.equal(d.dailyStates[0].title,
    "|C:0x24D8FF&T:V1-V5专属|");
  assert.equal(d.dailyStates[0].count,
    "今日剩余次数:1/1");
  assert.equal(
    d.dailyStates[0].redPointVisible, true);
  assert.equal(d.dailyStates[1].title,
    "|C:0xFC00FF&T:V3-V8专属|");
  assert.equal(d.dailyStates[1].count,
    "今日剩余次数:0/1");
  assert.equal(
    d.dailyStates[1].redPointVisible, false);
  assert.equal(d.dailyStates[2].title,
    "|C:0xFFE624&T:V9-V10专属|");
  assert.equal(
    d.dailyStates[2].countVisible, false);
  assert.equal(d.dailyStates[2].count, "");
  for (const s of d.dailyStates)
    assert.equal(s.receiveLabel, "立即领取");
});

test("每日index4 maxLv undefined拼文案; data假只重置红点残留", () => {
  const s = yyChaoWanDailyItemState(
    [{ rewards: [], day: 4, lv: 1,
      maxLv: undefined }], vipEnv);
  assert.equal(s.title,
    "|C:0xFFE624&T:V1-Vundefined专属|");
  const prev = yyChaoWanDailyItemState(
    [{ rewards: [{ id: 1 }], day: 1,
      lv: 1, maxLv: 5 }], vipEnv);
  assert.equal(prev.redPointVisible, true);
  const kept = yyChaoWanDailyItemState(
    null, vipEnv, prev);
  assert.equal(kept.redPointVisible, false);
  assert.equal(kept.title, prev.title);
  assert.equal(kept.count, prev.count);
  assert.equal(kept.rewards.length, 1);
});

test("setOpenIndex其余idx两Scroller全显两表残留; tabChanging防", () => {
  const d = yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "tabTouch", index: 1 },
      { type: "tabTouch", index: 5 }] });
  assert.equal(d.otherScrollerVisible, true);
  assert.equal(d.dailyScrollerVisible, true);
  assert.equal(d.otherData.length, 3);
  assert.equal(d.dailyData.length, 3);
  const no = yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "tabChanging",
      index: 2 }] });
  assert.equal(no.prevented, true);
  const ok = yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "tabChanging",
      index: 1 }] });
  assert.equal(ok.prevented, false);
});

test("config null抛; updateCurInfo -1 noop, post/playerChange重刷不改等级", () => {
  const bad = yyChaoWanSkinData({
    env: { gameVipConfig: null },
    events: [{ type: "open" }] });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "gameVipConfig.vipGiftDisplay");
  const idle = yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "updateCurInfo" }] });
  assert.deepEqual(idle.otherData, []);
  const d = yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "post25_11" },
      { type: "playerChange" }] });
  assert.equal(d.otherData.length, 3);
  assert.equal(d.chaowanLvText, "<u>6</u>");
});

test("三处openChaoWanVip只透出; 未绑/close后不触", () => {
  for (const type of ["clickExchange",
      "clickMoreGift", "clickChaowanLv"]) {
    const d = yyChaoWanSkinData({
      env: vipEnv,
      events: [{ type: "open" },
        { type }] });
    assert.equal(d.action, "openChaoWanVip");
    assert.deepEqual(d.pendingSegments,
      ["openChaoWanVip"]);
  }
  const unbound = yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "clickExchange" }] });
  assert.equal(unbound.action, "none");
  const closed = yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "close" },
      { type: "clickMoreGift" },
      { type: "clickClose" }] });
  assert.equal(closed.action, "none");
  assert.equal(closed.boundTab, false);
});

test("特权行点击: 可领/已领照样send25_10, 不足Tips95, 缺行抛", () => {
  const claim = yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "clickGift", index: 1 }] });
  assert.equal(claim.lastSend, "send_25_10");
  assert.deepEqual(claim.pendingSegments,
    ["send25_10"]);
  const again = yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "clickGift", index: 0 }] });
  assert.equal(again.lastSend, "send_25_10");
  const low = yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "clickGift", index: 2 }] });
  assert.equal(low.action, "tip");
  assert.equal(low.tip,
    YY_CHAOWAN_TEXTS.tips95);
  assert.equal(low.sendCount, 0);
  const missing = yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "clickGift", index: 9 }] });
  assert.equal(missing.threw, true);
  assert.equal(missing.throwStage,
    "data[0].type");
});

test("每日点击: 未领send25_11, 已领Tips100, 不足/info缺Tips101", () => {
  const open1 = [{ type: "open" },
    { type: "tabTouch", index: 1 }];
  const claim = yyChaoWanSkinData({
    env: vipEnv,
    events: [...open1,
      { type: "clickDaily", index: 0 }] });
  assert.equal(claim.lastSend, "send_25_11");
  const done = yyChaoWanSkinData({
    env: vipEnv,
    events: [...open1,
      { type: "clickDaily", index: 1 }] });
  assert.equal(done.tip,
    YY_CHAOWAN_TEXTS.tips100);
  assert.equal(done.sendCount, 0);
  const low = yyChaoWanSkinData({
    env: vipEnv,
    events: [...open1,
      { type: "clickDaily", index: 2 }] });
  assert.equal(low.tip,
    YY_CHAOWAN_TEXTS.tips101);
  const noInfo = yyChaoWanSkinData({
    env: { ...vipEnv,
      yyChaowanInfo: null },
    events: [...open1,
      { type: "clickDaily", index: 9 }] });
  assert.equal(noInfo.threw, false);
  assert.equal(noInfo.tip,
    YY_CHAOWAN_TEXTS.tips101);
  const missing = yyChaoWanSkinData({
    env: vipEnv,
    events: [...open1,
      { type: "clickDaily", index: 9 }] });
  assert.equal(missing.threw, true);
  assert.equal(missing.throwStage,
    "data[0].lv");
});

test("updateYYRed type3两页; info缺/其余n恒0; RuleIcon只查特权页", () => {
  assert.equal(yyChaoWanRedCount(1, vipEnv),
    1);
  assert.equal(yyChaoWanRedCount(2, vipEnv),
    1);
  assert.equal(yyChaoWanRedCount(3, vipEnv),
    0);
  assert.equal(yyChaoWanRedCount(1,
    { ...vipEnv, yyChaowanInfo: null }), 0);
  // 特权全领、每日可领: 页签每日亮,
  // RuleIcon 循环只查 index1 不亮
  const env2 = { ...vipEnv,
    yyChaowanInfo: {
      vipGift: 0b111, dailyGift: 0 } };
  assert.equal(yyChaoWanRedCount(2, env2),
    1);
  const icon = yyChaoWanRuleIcon(env2);
  assert.equal(icon.showIcon, false);
  assert.equal(icon.redPoint, 0);
  assert.equal(
    yyChaoWanRuleIcon(vipEnv).redPoint, 1);
});

test("apply仿皮肤核赋值; listItems三表+嵌套rewards; signature", () => {
  const skin = parseExmlSkin(
    `<e:Skin class="YYChaoWanWinSkin" `
    + `xmlns:e="http://ns.egret.com/eui" `
    + `xmlns:app="app.*" `
    + `width="1027" height="690">`
    + `<e:Image id="dragDropUI" `
    + `source="apay_bg2_png"/>`
    + `<e:Button id="closeBtn" `
    + `width="61" height="57"/>`
    + `<e:Group id="infoGrp" `
    + `width="878" height="556">`
    + `<e:Image id="exchangeChaoWan" `
    + `source="CW_t2"/>`
    + `<e:Image id="moreGift" `
    + `source="CW_t3"/>`
    + `<e:Label id="chaowanLv" text="9"/>`
    + `<e:Scroller id="otherScroller" `
    + `height="359">`
    + `<e:List id="otherList" `
    + `itemRendererSkinName="YYLobbyPrivilegesGiftItemSkin"/>`
    + `</e:Scroller>`
    + `<e:Scroller id="dailyScroller" `
    + `height="359">`
    + `<e:List id="dailyList" `
    + `itemRendererSkinName="YYChaoWanDailyItemSkin"/>`
    + `</e:Scroller>`
    + `<e:Scroller id="btnScroller" `
    + `width="185" height="388">`
    + `<e:TabBar id="tabBar" `
    + `width="200" height="200" `
    + `itemRendererSkinName="YYLobbyPrivilegesTabSkin"/>`
    + `</e:Scroller></e:Group></e:Skin>`);
  const data = yyChaoWanSkinData({
    env: vipEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "tabTouch", index: 1 }] });
  const list = buildDrawList(skin, {
    listItemsFor:
      yyChaoWanListItemsFor(data) });
  const stats = applyYyChaoWanSkinData(
    list, data, {});
  assert.equal(stats.hostMissing.length, 0);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items
    .find((i) => i.id === id
      && !i.path.includes("item["));
  assert.equal(
    byId("tabBar").runtimeData.items, 2);
  assert.equal(
    byId("otherList").runtimeData.items, 3);
  assert.equal(
    byId("dailyList").runtimeData.items, 3);
  assert.equal(byId("chaowanLv").text,
    "<u>6</u>");
  assert.equal(
    byId("otherScroller").visible, false);
  assert.equal(
    byId("dailyScroller").visible, true);
  const items = yyChaoWanListItemsFor(data);
  assert.equal(items({ id: "tabBar" }).length,
    2);
  assert.equal(
    items({ id: "rewards",
      path: "dailyList/item[0]/rewards" })
      .length, 1);
  assert.equal(
    items({ id: "rewards",
      path: "otherList/item[1]/rewards" })
      .length, 2);
  assert.match(
    yyChaoWanSkinSignature(data),
    /YYChaoWanWin/);
  assert.equal(
    yyChaoWanSkinSignature(null), "none");
});
