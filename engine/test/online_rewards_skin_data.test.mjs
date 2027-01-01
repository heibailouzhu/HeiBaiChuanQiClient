// 在线奖励面板 1:1 数据赋值测试:
// 合成 Activity10038Config[10408]
// reward[1-3] + ActivityWelfareConf
// + sys25 info {time,index} (time
// 为 timeRaw-epochSec 口径) +
// 皮肤镜像真实结构
// (OnlineRewardsViewSkin/
// ItemBaseSkin/RedDotSkin 的 id
// 与默认与真实皮肤一致), 真实
// 资源核对走
// tools/check_skin_view.mjs
// onlinerewards=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  onlineRewardsSkinData,
  onlineRewardsListItemsFor,
  applyOnlineRewardsSkinData,
  onlineRewardsSkinSignature,
  onlineFormat1, onlineFormat18,
  ONLINE_REWARDS_ACT_ID,
  ONLINE_REWARDS_OPERATE,
  ONLINE_REWARDS_TIPS_SKINS,
  ONLINE_REWARDS_TIPS_TEXT,
  onlineRewardsTipsSkinData,
  onlineRewardsTipsListItemsFor,
  applyOnlineRewardsTipsSkinData,
  onlineRewardsTipsSkinSignature,
} from "../src/online_rewards_skin_data.mjs";

const NOW = 1700000000; // epoch 秒样本
const tables = new ConfigTables({
  StdItems: {
    1361: { id: 1361, name: "福袋一",
      icon: 21001, showQuality: 3 },
    1362: { id: 1362, name: "福袋二",
      icon: 21002, showQuality: 4,
      iseffect: 2 },
    1363: { id: 1363, name: "福袋三",
      icon: 21003, showQuality: 5 },
  },
  ActivitiesConf: {
    10408: { Id: 10408,
      ActivityType: 10038,
      description: "在线豪礼" },
  },
  Activity10038Config: {
    10408: { Id: 10408, name: "神秘福袋",
      isCheckTime: 1,
      reward: {
        1: { time: 1800, awards: [
          { type: 0, id: 1361, count: 1 }] },
        2: { time: 2700, awards: [
          { type: 0, id: 1362, count: 2 }] },
        3: { time: 3600, awards: [
          { type: 0, id: 1363, count: 1 }] },
      } },
  },
  ActivityWelfareConf: {
    1: { Id: 1, actId: 10005,
      name: "每日签到" },
    2: { Id: 2, actId: 10408,
      name: "在线豪礼",
      view: "app.OnlineRewardsView" },
  },
});
// onlineSec = info.time + NOW
const infoOf = (index, onlineSec,
    extra = {}) => ({
  info: { index,
    time: onlineSec - NOW,
    timeRaw: onlineSec },
  endTime: NOW + 90061,
  redDot: 0, ...extra });

test("在线奖励数据: 未达等待态", () => {
  const data = onlineRewardsSkinData({
    tables, nowSec: NOW,
    serverTimeSec: NOW,
    info: infoOf(1, 900) });
  assert.equal(data.actID,
    ONLINE_REWARDS_ACT_ID);
  assert.equal(data.activityType, 10038);
  assert.equal(data.operate,
    ONLINE_REWARDS_OPERATE);
  assert.equal(data.confName, "神秘福袋");
  assert.equal(data.welfareName, "在线豪礼");
  assert.equal(data.rewardNumMax, 3);
  assert.equal(data.phase, "waiting");
  assert.equal(data.canGet, false);
  assert.equal(data.getTime, 900);
  assert.equal(data.actTime2Text,
    "00:15:00后领取");
  assert.equal(data.getBtnVisible, true);
  assert.equal(data.receiveVisible, false);
  assert.equal(data.redPointVisible, false);
  // cd 90061 秒 = 1天1时1分
  assert.equal(data.actTimeText, "1天1时1分");
  assert.equal(data.checkCanShow, true);
  assert.equal(data.award.id, 1361);
  assert.equal(data.award.bgSource,
    "quality_3");
  assert.equal(data.award.countText, "");
  assert.equal(data.unassigned, 0);
  assert.equal(
    tables.onlineRewardsConfMissing(),
    false);
});

test("在线奖励数据: 达标可领态红点显", () => {
  const data = onlineRewardsSkinData({
    tables, nowSec: NOW,
    serverTimeSec: NOW,
    info: infoOf(2, 2700) });
  assert.equal(data.phase, "canGet");
  assert.equal(data.canGet, true);
  assert.equal(data.getTime, 0);
  assert.equal(data.actTime2Text, "可领取");
  assert.equal(data.redPointVisible, true);
  assert.equal(data.getBtnVisible, true);
  assert.equal(data.award.id, 1362);
  assert.equal(data.award.countText, "2");
  assert.equal(data.award.imgNuSource,
    "yan_2");
  assert.equal(data.unassigned, 0);
});

test("在线奖励数据: index 超 max 已领完", () => {
  const data = onlineRewardsSkinData({
    tables, nowSec: NOW,
    serverTimeSec: NOW,
    todayPassedSec: 3600,
    info: infoOf(4, 9999) });
  assert.equal(data.phase, "finished");
  assert.equal(data.canGet, false);
  assert.equal(data.getBtnVisible, false);
  assert.equal(data.receiveVisible, true);
  assert.equal(data.redPointVisible, false);
  // itemData 取 reward[max] 档
  assert.equal(data.award.id, 1363);
  assert.equal(data.getTime, 82800);
  assert.equal(data.actTime2Text,
    "23:00:00后奖励刷新");
  assert.equal(data.unassigned, 0);
});

test("在线奖励数据: 无 info 已结束橙字", () => {
  const data = onlineRewardsSkinData({
    tables, nowSec: NOW,
    serverTimeSec: NOW, info: null });
  assert.equal(data.loaded, false);
  assert.equal(data.phase, null);
  assert.equal(data.actTimeText, "已结束");
  assert.equal(data.actTimeColor,
    "0xff7700");
  // open 先隐两件, getBtn/actTime2
  // 不赋值皮肤默认残留
  assert.equal(data.redPointVisible, false);
  assert.equal(data.receiveVisible, false);
  assert.equal(data.getBtnVisible, null);
  assert.equal(data.actTime2Text, null);
  assert.equal(data.award, null);
  assert.equal(data.unassigned, 1);
});

test("在线奖励数据: cd 恰0/负数/reward 缺行", () => {
  const cd0 = onlineRewardsSkinData({
    tables, nowSec: NOW,
    serverTimeSec: NOW,
    info: infoOf(1, 900,
      { endTime: NOW }) });
  assert.equal(cd0.cdSec, 0);
  assert.equal(cd0.actTimeText, null);
  assert.equal(cd0.actTimeUnassigned, 1);
  assert.equal(cd0.checkCanShow, false);
  const cdNeg = onlineRewardsSkinData({
    tables, nowSec: NOW,
    serverTimeSec: NOW,
    info: infoOf(1, 900,
      { endTime: NOW - 5 }) });
  // cd 负数真值进 updateCDTime 清空
  assert.equal(cdNeg.actTimeText, "");
  assert.equal(cdNeg.actTimeUnassigned, 0);
  // index=0 无 reward 行: actTime2
  // 不赋值, getTime 保初值 0
  const noRow = onlineRewardsSkinData({
    tables, nowSec: NOW,
    serverTimeSec: NOW,
    info: infoOf(0, 900) });
  assert.equal(noRow.phase, null);
  assert.equal(noRow.rewardRowMissing, 1);
  assert.equal(noRow.getTime, 0);
  assert.equal(noRow.actTime2Text, null);
  assert.equal(noRow.getBtnVisible, true);
  const noTables = onlineRewardsSkinData({});
  assert.equal(noTables.confMissing, 1);
  assert.equal(noTables.rewardNumMax, 0);
  assert.ok(noTables.unassigned >= 2);
});

test("在线奖励数据: 格式/签名/活动直读", () => {
  assert.equal(onlineFormat1(3661),
    "01:01:01");
  assert.equal(onlineFormat1(0),
    "00:00:00");
  assert.equal(onlineFormat18(90061),
    "1天1时1分");
  assert.equal(onlineFormat18(3661),
    "1时1分");
  const data = onlineRewardsSkinData({
    tables, nowSec: NOW,
    serverTimeSec: NOW,
    activity: { getActivityInfo: (id) =>
      id === 10408
        ? infoOf(1, 1800) : null } });
  assert.equal(data.loaded, true);
  assert.equal(data.phase, "canGet");
  assert.equal(
    onlineRewardsSkinSignature(data),
    JSON.stringify(data));
  assert.equal(
    onlineRewardsSkinSignature(null),
    "none");
  assert.equal(
    onlineRewardsListItemsFor(data)({}),
    null);
});

// 皮肤镜像 (真实 id/默认)
const itemBaseSkin = parseExmlSkin(
  `<e:Skin class="ItemBaseSkin" width="60"
     height="60"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image id="itemBg" source="quality_1"/>
   <e:Image id="itemIcon" source="11000"
     width="60" height="60"/>
   <e:Image id="compareImg"
     source="quality_sheng" visible="false"/>
   <e:Label id="itemCount" text="30"/>
   <e:Image id="imgNuBg" source="yan_1"
     visible="false"/>
   <e:Image id="bestEquip"
     source="quality_jipin" visible="false"/>
   <e:BitmapLabel id="starLabel" text=""
     visible="false"/>
  </e:Skin>`);
const redDotSkin = parseExmlSkin(
  `<e:Skin class="RedDotSkin"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image id="img"
     source="common_hongdian"/>
  </e:Skin>`);
const winSkin = parseExmlSkin(
  `<e:Skin class="OnlineRewardsViewSkin"
     width="707" height="538"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <e:Image id="bgImg"
     source="banner_fudai_png"/>
   <e:Image source="bg_fudai_png"/>
   <app:ItemBase id="itemData" y="269"
     skinName="ItemBaseSkin" x="332"/>
   <e:Button id="getBtn" label="" y="414"
     icon="fl_jhm_btn_1"
     skinName="Btn0Skin" width="137"
     height="56" x="290"/>
   <e:Image id="receiveImg"
     source="apay_yilingqu"/>
   <app:RedDotControl id="redPoint"
     x="413" y="412"
     skinName="RedDotSkin"/>
   <e:Label id="timeLab" text="剩余时间："/>
   <e:Label id="actTime" text=""/>
   <e:Label id="actTime2" text=""/>
  </e:Skin>`);
const skinFor = (name) => ({
  ItemBaseSkin: itemBaseSkin,
  RedDotSkin: redDotSkin,
}[name] ?? null);

test("在线奖励赋值: 可领态落清单", () => {
  const data = onlineRewardsSkinData({
    tables, nowSec: NOW,
    serverTimeSec: NOW,
    info: infoOf(2, 2700) });
  const list = buildDrawList(winSkin,
    { skinFor,
      listItemsFor:
        onlineRewardsListItemsFor(data) });
  const stats = applyOnlineRewardsSkinData(
    list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.awardItems, 1);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("actTime").label.text,
    "1天1时1分");
  assert.equal(byId("actTime2").label.text,
    "可领取");
  assert.equal(byId("getBtn").visible, true);
  assert.equal(byId("receiveImg").visible,
    false);
  assert.equal(byId("redPoint").visible,
    true);
  assert.equal(byId("itemData")
    .runtimeData.id, 1362);
  const icon = list.items.find(
    (i) => i.id === "itemIcon");
  assert.equal(icon.image.source, "21002");
});

test("在线奖励赋值: 已领完/无 info 残留", () => {
  const fin = onlineRewardsSkinData({
    tables, nowSec: NOW,
    serverTimeSec: NOW,
    todayPassedSec: 3600,
    info: infoOf(4, 9999) });
  const list1 = buildDrawList(winSkin,
    { skinFor,
      listItemsFor:
        onlineRewardsListItemsFor(fin) });
  applyOnlineRewardsSkinData(list1, fin);
  const byId1 = (id) => list1.items.find(
    (i) => i.id === id);
  assert.equal(byId1("receiveImg").visible,
    true);
  assert.equal(byId1("getBtn").visible,
    false);
  assert.equal(byId1("actTime2").label.text,
    "23:00:00后奖励刷新");

  const empty = onlineRewardsSkinData({
    tables, nowSec: NOW,
    serverTimeSec: NOW, info: null });
  const list2 = buildDrawList(winSkin,
    { skinFor,
      listItemsFor:
        onlineRewardsListItemsFor(empty) });
  const stats2 = applyOnlineRewardsSkinData(
    list2, empty);
  const byId2 = (id) => list2.items.find(
    (i) => i.id === id);
  // 皮肤默认残留: getBtn 显/
  // actTime2 空; open 已隐
  // receiveImg/redPoint
  assert.equal(byId2("getBtn").visible,
    true);
  assert.equal(byId2("receiveImg").visible,
    false);
  assert.equal(byId2("redPoint").visible,
    false);
  assert.equal(byId2("actTime").label.text,
    "已结束");
  assert.equal(byId2("actTime2").label.text,
    "");
  assert.equal(stats2.unassigned, 1);
  assert.equal(stats2.awardItems, 0);
});

// ---- OnlineRewardsTipsViewSkin ----
// (第一百五十三步, check
// onlinerewardstips=sample[0-2|-empty])
const tipsReward = {
  1: { time: 1800 }, 2: { time: 2700 },
  3: { time: 3600 }, x: { time: 1 } };
const tipsOpen = (extra = {}) =>
  onlineRewardsTipsSkinData({
    event: "open", ...extra });

test("Tips 皮肤元数据: 426x301/宿主/引用/默认残留文", () => {
  const m = ONLINE_REWARDS_TIPS_SKINS
    .OnlineRewardsTipsViewSkin;
  assert.equal(Object.keys(
    ONLINE_REWARDS_TIPS_SKINS).length, 1);
  assert.equal(m.width, 426);
  assert.equal(m.height, 301);
  assert.equal(m.host,
    "app.OnlineRewardsTipsView");
  assert.equal(m.exmlRefs, 0);
  assert.equal(m.jsRefs, 1);
  const d = onlineRewardsTipsSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 3);
  assert.equal(d.parts.descLabel.text,
    "是否消耗\t测试");
  assert.equal(d.parts.okButton.text, "前   往");
  assert.equal(d.actIdSet, false);
});

test("Tips construct 只设 skinName/居中, open 赋文绑两钮", () => {
  const a = onlineRewardsTipsSkinData({
    event: "construct" });
  assert.equal(a.unassigned, 3);
  assert.ok(a.effects.includes(
    "setPostDataOPENVIEW_CENTER"));
  const b = onlineRewardsTipsSkinData({
    event: "open", prev: a,
    params: { args: [999] } });
  assert.equal(b.parts.descLabel.text,
    ONLINE_REWARDS_TIPS_TEXT);
  assert.deepEqual(b.assigned,
    ["descLabel", "btn_close", "okButton"]);
  assert.equal(b.unassigned, 0);
  assert.equal(b.threw, false);
});

test("Tips open 缺 descLabel 抛错两钮不绑, 缺 btn_close ok 不绑", () => {
  const a = tipsOpen({
    hosts: { descLabel: false } });
  assert.equal(a.threw, true);
  assert.equal(a.throwStage, "descLabel.text");
  assert.deepEqual(a.assigned, []);
  assert.equal(a.unassigned, 3);
  const b = tipsOpen({
    hosts: { btn_close: false } });
  assert.equal(b.throwStage, "vKruVZ:btn_close");
  assert.deepEqual(b.assigned, ["descLabel"]);
  const c = tipsOpen({
    hosts: { okButton: false } });
  assert.equal(c.throwStage, "vKruVZ:okButton");
  assert.deepEqual(c.assigned,
    ["descLabel", "btn_close"]);
});

test("Tips tap btn_close 只关, 未知 target noop", () => {
  const a = onlineRewardsTipsSkinData({
    event: "tap", prev: tipsOpen(),
    params: { target: "btn_close" } });
  assert.equal(a.closed, true);
  assert.ok(!a.effects.some(
    (e) => e.includes("Wlelfare")));
  const b = onlineRewardsTipsSkinData({
    event: "tap", prev: tipsOpen(),
    params: { target: "descLabel" } });
  assert.equal(b.closed, false);
  assert.ok(b.effects.includes("tapNoop"));
});

test("Tips tap okButton 先开福利窗后关, actId 未 init 照透", () => {
  const a = onlineRewardsTipsSkinData({
    event: "tap", prev: tipsOpen(),
    params: { target: "okButton" } });
  assert.equal(a.openWelfareActId, null);
  assert.equal(a.openWelfareActIdSet, false);
  assert.equal(a.closed, true);
  assert.ok(a.effects.indexOf(
      "openActivityWlelfareView透出")
    < a.effects.indexOf("closeThis透出"));
  const init = onlineRewardsTipsSkinData({
    event: "managerInit",
    params: { actId: 10408 } });
  const b = onlineRewardsTipsSkinData({
    event: "tap",
    prev: onlineRewardsTipsSkinData({
      event: "open", prev: init }),
    params: { target: "okButton" } });
  assert.equal(b.openWelfareActId, 10408);
  assert.equal(b.openWelfareActIdSet, true);
});

test("Tips okButton 开窗抛错关窗不到达", () => {
  const a = onlineRewardsTipsSkinData({
    event: "tap", prev: tipsOpen(),
    params: { target: "okButton",
      openThrows: true } });
  assert.equal(a.threw, true);
  assert.equal(a.throwStage,
    "openActivityWlelfareView");
  assert.equal(a.closed, false);
});

test("Tips close 数组单参/解绑序/文案残留, 缺 btn_close ok 不解", () => {
  const a = onlineRewardsTipsSkinData({
    event: "close", prev: tipsOpen() });
  assert.equal(a.closed, true);
  assert.equal(a.parts.descLabel.text,
    ONLINE_REWARDS_TIPS_TEXT);
  assert.ok(a.effects.includes(
    "superCloseArrayArg"));
  assert.ok(a.effects.indexOf("unbind:btn_close")
    < a.effects.indexOf("unbind:okButton"));
  const b = onlineRewardsTipsSkinData({
    event: "close", prev: tipsOpen(),
    hosts: { btn_close: false } });
  assert.equal(b.throwStage, "fEHj:btn_close");
  assert.ok(!b.effects.includes("unbind:okButton"));
});

test("Manager init 首挂三监听, actId 变才清 max", () => {
  const a = onlineRewardsTipsSkinData({
    event: "managerInit",
    params: { actId: 10408 } });
  assert.equal(a.actId, 10408);
  assert.equal(a.effects.filter(
    (e) => e.startsWith("listen:")).length, 3);
  const seeded = { ...a, rewardNumMax: 3 };
  const same = onlineRewardsTipsSkinData({
    event: "managerInit", prev: seeded,
    params: { actId: 10408 } });
  assert.equal(same.rewardNumMax, 3);
  assert.equal(same.effects.filter(
    (e) => e.startsWith("listen:")).length, 3);
  const diff = onlineRewardsTipsSkinData({
    event: "managerInit", prev: seeded,
    params: { actId: 10005 } });
  assert.equal(diff.rewardNumMax, 0);
});

test("Manager updateInfo >= 达标上升沿开窗不发 25_2, 重挂定时", () => {
  const a = onlineRewardsTipsSkinData({
    event: "managerUpdateInfo",
    params: { welfareRow: true,
      reward: tipsReward, timerSec: 100,
      actInfo: { info: { index: 1,
        time: 1700 } } } });
  // 1700+100 >= 1800 恰达标
  assert.equal(a.isCanGet, true);
  assert.equal(a.openCount, 1);
  assert.equal(a.autoCloseTimers, 1);
  assert.equal(a.updateTimerArmed, true);
  assert.equal(a.rewardNumMax, 3);
  assert.ok(!a.effects.includes("send_25_2透出"));
  // 已达标再 updateInfo 不重复开窗
  const b = onlineRewardsTipsSkinData({
    event: "managerUpdateInfo", prev: a,
    params: { welfareRow: true,
      reward: tipsReward, timerSec: 200,
      actInfo: { info: { index: 1,
        time: 1700 } } } });
  assert.equal(b.openCount, 1);
});

test("Manager updateInfo 未达标存档挂定时, 条件缺不重挂停摆", () => {
  const a = onlineRewardsTipsSkinData({
    event: "managerUpdateInfo",
    params: { welfareRow: true,
      reward: tipsReward, timerSec: 0,
      actInfo: { info: { index: 2,
        time: 100 } } } });
  assert.equal(a.isCanGet, false);
  assert.equal(a.rewardGetTime, 2700);
  assert.equal(a.updateTimerArmed, true);
  for (const params of [
    { welfareRow: true, reward: tipsReward,
      actInfo: null },
    { welfareRow: false, reward: tipsReward,
      actInfo: { info: { index: 1, time: 0 } } },
    { welfareRow: true, reward: tipsReward,
      actInfo: { info: { index: 9, time: 0 } } },
  ]) {
    const d = onlineRewardsTipsSkinData({
      event: "managerUpdateInfo", prev: a,
      params });
    assert.equal(d.updateTimerArmed, false);
    assert.ok(d.effects.includes("noTimerRearm"));
  }
});

test("Manager updateInfo info 缺/配置缺判空前抛错", () => {
  const a = onlineRewardsTipsSkinData({
    event: "managerUpdateInfo",
    params: { welfareRow: true,
      reward: tipsReward, actInfo: {} } });
  assert.equal(a.throwStage,
    "updateInfo:info.index");
  const b = onlineRewardsTipsSkinData({
    event: "managerUpdateInfo",
    params: { welfareRow: true, reward: null,
      actInfo: { info: { index: 1, time: 0 } } } });
  assert.equal(b.throwStage, "rewardNumMax:e.reward");
  assert.equal(b.updateTimerArmed, false);
});

test("Manager updateGetTime 严格 > 晚 1 秒, 先发 25_2 再开窗", () => {
  const base = onlineRewardsTipsSkinData({
    event: "managerUpdateInfo",
    params: { welfareRow: true,
      reward: tipsReward, timerSec: 0,
      actInfo: { info: { index: 1,
        time: 1700 } } } });
  // 1700+100 == 1800 不 > , 不触发
  const eq = onlineRewardsTipsSkinData({
    event: "managerUpdateGetTime", prev: base,
    params: { timerSec: 100 } });
  assert.equal(eq.isCanGet, false);
  assert.equal(eq.openCount, 0);
  assert.equal(eq.updateTimerArmed, true);
  const gt = onlineRewardsTipsSkinData({
    event: "managerUpdateGetTime", prev: base,
    params: { timerSec: 101 } });
  assert.equal(gt.isCanGet, true);
  assert.equal(gt.openCount, 1);
  assert.equal(gt.updateTimerArmed, false);
  assert.ok(gt.effects.indexOf("send_25_2透出")
    < gt.effects.indexOf(
      "openOnlineRewardsTipsView透出"));
});

test("Manager 10 秒自动关: 仍开才关, 已关 noop, 旧定时关重开窗", () => {
  const opened = onlineRewardsTipsSkinData({
    event: "managerUpdateInfo",
    params: { welfareRow: true,
      reward: tipsReward, timerSec: 100,
      actInfo: { info: { index: 1,
        time: 1700 } } } });
  const a = onlineRewardsTipsSkinData({
    event: "autoClose", prev: opened,
    params: { isOpen: true } });
  assert.equal(a.closed, true);
  assert.equal(a.autoCloseTimers, 0);
  const b = onlineRewardsTipsSkinData({
    event: "autoClose", prev: opened,
    params: { isOpen: false } });
  assert.equal(b.closed, false);
  assert.ok(b.effects.includes("autoCloseNoop"));
  const c = onlineRewardsTipsSkinData({
    event: "autoClose", prev: opened,
    params: { isOpen: true, reopened: true } });
  assert.equal(c.closed, true);
  assert.ok(c.effects.includes(
    "staleTimerClosesReopened"));
});

test("Tips apply 到皮肤镜像: 文案/宿主缺失/签名", () => {
  const skin = parseExmlSkin(`<e:Skin `
    + `class="OnlineRewardsTipsViewSkin" `
    + `width="426" height="301" `
    + `xmlns:e="http://ns.egret.com/eui">`
    + `<e:Image source="bg_tipstc2_png" />`
    + `<e:Label id="descLabel" `
    + `text="是否消耗\t测试" y="105" />`
    + `<e:Button id="btn_close" label="" `
    + `width="60" right="-39" top="-7" />`
    + `<e:Button id="okButton" `
    + `label="前   往" y="239" x="159" />`
    + `</e:Skin>`);
  const data = tipsOpen();
  const list = buildDrawList(skin, {
    listItemsFor:
      onlineRewardsTipsListItemsFor(data) });
  const stats = applyOnlineRewardsTipsSkinData(
    list, data);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("descLabel").label.text,
    ONLINE_REWARDS_TIPS_TEXT);
  assert.equal(byId("okButton").button.label,
    "前   往");
  assert.equal(byId("okButton")
    .runtimeData.text, "前   往");
  assert.equal(stats.unassigned, 0);
  assert.deepEqual(stats.hostMissing, []);
  assert.notEqual(
    onlineRewardsTipsSkinSignature(data), "none");
  const empty = onlineRewardsTipsSkinData({});
  const list2 = buildDrawList(skin, {
    listItemsFor:
      onlineRewardsTipsListItemsFor(empty) });
  const stats2 = applyOnlineRewardsTipsSkinData(
    list2, empty);
  assert.equal(stats2.unassigned, 3);
  assert.equal(list2.items.find(
    (i) => i.id === "descLabel").label.text,
    "是否消耗\t测试");
});
