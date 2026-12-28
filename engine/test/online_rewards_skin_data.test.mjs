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
