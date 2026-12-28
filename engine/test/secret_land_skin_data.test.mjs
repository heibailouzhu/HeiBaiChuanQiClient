// 秘境打宝面板 1:1 数据赋值测试:
// 合成 Activity28Config[43]
// AwardA/B/C + sys25 三分数
// (25/15) + 竞技倒计时
// (25/6 子码10) + 皮肤镜像
// 真实结构 (SecretLandTreasure-
// ViewSkin/ItemBaseSkin 的 id
// 与默认与真实皮肤一致), 真实
// 资源核对走
// tools/check_skin_view.mjs
// secretland=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  secretLandSkinData,
  secretLandListItemsFor,
  applySecretLandSkinData,
  secretLandSkinSignature,
  secretFormat10,
  SECRET_LAND_ACT_ID,
} from "../src/secret_land_skin_data.mjs";

const tables = new ConfigTables({
  StdItems: {
    1346: { id: 1346, name: "秘境宝箱",
      icon: 13754, showQuality: 3,
      itemEff: 3 },
    1347: { id: 1347, name: "字诀宝箱",
      icon: 13753, showQuality: 3 },
    1348: { id: 1348, name: "材料宝箱",
      icon: 13752, showQuality: 4,
      iseffect: 2 },
  },
  ActivitiesConf: {
    43: { Id: 43, ActivityType: 28,
      isClosed: 1 },
  },
  Activity28Config: {
    43: { Id: 43, name: "秘境打宝",
      fbId: 25, Duration: 1800,
      AwardA: [{ type: 0, id: 1346,
        count: 1 }],
      AwardB: [{ type: 0, id: 1347,
        count: 1 }],
      AwardC: [{ type: 0, id: 1348,
        count: 1 }] },
  },
});
const scores = { secretBoxScore: 3,
  wordsBoxScore: 2, materialsBoxScore: 1 };

test("秘境打宝数据: 倒计时中三宝箱", () => {
  const data = secretLandSkinData({
    tables, scores, fubenID: 25,
    jingjiRemainingMs: 125000 });
  assert.equal(data.actID,
    SECRET_LAND_ACT_ID);
  assert.equal(data.activityType, 28);
  assert.equal(data.confName, "秘境打宝");
  assert.equal(data.fbId, 25);
  assert.equal(data.duration, 1800);
  assert.equal(data.phase, "counting");
  assert.equal(data.timeGrpVisible, true);
  assert.equal(data.actTimeText,
    "剩余时间：2分5秒");
  assert.deepEqual(data.items.map(
    (i) => i.descText),
    ["秘境宝箱：3", "字诀宝箱：2",
     "材料宝箱：1"]);
  assert.equal(data.items[0].descFlow,
    "秘境宝箱：|C:0x28ee01&T:3|");
  // data 不带 count: confCount
  // 透出但 count/countText 恒空
  assert.equal(data.items[0].confCount, 1);
  assert.equal(data.items[0].count, null);
  assert.equal(data.items[0].countText, "");
  assert.equal(data.items[0].bgSource,
    "quality_3");
  assert.equal(data.items[2].imgNuSource,
    "yan_2");
  // itemEff 动态特效子件计数 1
  assert.equal(data.itemEffCount, 1);
  assert.equal(data.unassigned, 1);
  assert.equal(
    tables.secretLandConfMissing(), false);
});

test("秘境打宝数据: 门槛不过未赋值残留", () => {
  // fubenID=0 即使剩余>0 也不赋
  const noFuben = secretLandSkinData({
    tables, scores, fubenID: 0,
    jingjiRemainingMs: 125000 });
  assert.equal(noFuben.phase, null);
  assert.equal(noFuben.timeGrpVisible,
    null);
  assert.equal(noFuben.actTimeText, null);
  assert.equal(noFuben.timeUnassigned, 1);
  // 剩余恰 0 且定时器未起: 同样不赋
  const zero = secretLandSkinData({
    tables, scores, fubenID: 25,
    jingjiRemainingMs: 0 });
  assert.equal(zero.phase, null);
  assert.equal(zero.timeUnassigned, 1);
  // 无分数包: Manager 初值 0 仍赋值
  const empty = secretLandSkinData({
    tables });
  assert.equal(empty.scoresSource,
    "default0");
  assert.deepEqual(empty.items.map(
    (i) => i.descText),
    ["秘境宝箱：0", "字诀宝箱：0",
     "材料宝箱：0"]);
  assert.equal(empty.timeUnassigned, 1);
});

test("秘境打宝数据: 定时器到期清字隐组", () => {
  const data = secretLandSkinData({
    tables, scores, fubenID: 25,
    jingjiRemainingMs: -500,
    timerStarted: true });
  assert.equal(data.phase, "expired");
  assert.equal(data.timeGrpVisible, false);
  assert.equal(data.actTimeText, "");
  assert.equal(data.timeUnassigned, 0);
  // 剩余 90 分钟总分钟不进位
  const long = secretLandSkinData({
    tables, scores, fubenID: 25,
    jingjiRemainingMs: 5400000 });
  assert.equal(long.actTimeText,
    "剩余时间：90分0秒");
  assert.equal(secretFormat10(3661),
    "61分1秒");
  assert.equal(secretFormat10(0), "0分0秒");
});

test("秘境打宝数据: 配置缺失皮肤默认", () => {
  const data = secretLandSkinData({
    scores, fubenID: 25,
    jingjiRemainingMs: 60000 });
  assert.equal(data.confMissing, 1);
  assert.deepEqual(data.items,
    [null, null, null]);
  assert.equal(data.phase, "counting");
  // 配置缺失 1 + itemEff 0
  assert.equal(data.unassigned, 1);
  const noTables = secretLandSkinData({});
  assert.equal(noTables.confMissing, 1);
  assert.equal(noTables.timeUnassigned, 1);
  assert.equal(noTables.ruleIconShow,
    null);
});

test("秘境打宝数据: 活动直读与入口透出", () => {
  const activity = {
    secretBoxScore: 5, wordsBoxScore: 4,
    materialsBoxScore: 3,
    jingjiDeadlineMs: 1000000,
    getActivityInfo: (id) => id === 43
      ? { redDot: 1 } : null };
  const data = secretLandSkinData({
    tables, activity, fubenID: 25,
    nowMs: 875000, isPhone: true });
  assert.equal(data.scoresSource,
    "activity");
  assert.equal(data.remainingMs, 125000);
  assert.equal(data.actTimeText,
    "剩余时间：2分5秒");
  assert.equal(data.items[0].descText,
    "秘境宝箱：5");
  assert.equal(data.ruleIconShow, true);
  assert.equal(data.ruleRedPoint, 1);
  assert.deepEqual(data.placement,
    { left: 0, top: 60 });
  assert.equal(data.touchEnabled, false);
  const noInfo = secretLandSkinData({
    tables,
    activity: { ...activity,
      getActivityInfo: () => null } });
  assert.equal(noInfo.ruleIconShow, false);
  assert.equal(noInfo.ruleRedPoint, 0);
  assert.deepEqual(noInfo.placement,
    { right: 0, verticalCenter: -60 });
});

test("秘境打宝数据: 签名与无 List", () => {
  const data = secretLandSkinData({
    tables, scores });
  assert.equal(
    secretLandSkinSignature(data),
    JSON.stringify(data));
  assert.equal(
    secretLandSkinSignature(null), "none");
  assert.equal(
    secretLandListItemsFor(data)({}), null);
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
const winSkin = parseExmlSkin(
  `<e:Skin class="SecretLandTreasureViewSkin"
     width="300" height="350"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <e:Group id="timeGrp" height="50">
     <e:Image source="Act_dld_djs"/>
     <e:Label id="actTime" text=""/>
   </e:Group>
   <e:Group>
     <e:Label text="获得宝箱："/>
     <e:Label id="itemDesc1"
       text="秘境宝箱：10"/>
     <e:Label id="itemDesc2"
       text="秘境宝箱：10"/>
     <e:Label id="itemDesc3"
       text="秘境宝箱：10"/>
   </e:Group>
   <app:ItemBase id="itemData1"
     skinName="ItemBaseSkin"/>
   <app:ItemBase id="itemData2"
     skinName="ItemBaseSkin"/>
   <app:ItemBase id="itemData3"
     skinName="ItemBaseSkin"/>
  </e:Skin>`);
const skinFor = (name) => ({
  ItemBaseSkin: itemBaseSkin,
}[name] ?? null);

test("秘境打宝赋值: 倒计时态落清单", () => {
  const data = secretLandSkinData({
    tables, scores, fubenID: 25,
    jingjiRemainingMs: 125000 });
  const list = buildDrawList(winSkin,
    { skinFor,
      listItemsFor:
        secretLandListItemsFor(data) });
  const stats = applySecretLandSkinData(
    list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.awardItems, 3);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("timeGrp").visible,
    true);
  assert.equal(byId("actTime").label.text,
    "剩余时间：2分5秒");
  assert.equal(byId("itemDesc1").label.text,
    "秘境宝箱：3");
  assert.equal(byId("itemDesc3").label.text,
    "材料宝箱：1");
  assert.equal(byId("itemData2")
    .runtimeData.id, 1347);
  const icons = list.items.filter(
    (i) => i.id === "itemIcon");
  assert.deepEqual(icons.map(
    (i) => i.image.source),
    ["13754", "13753", "13752"]);
});

test("秘境打宝赋值: 空态/到期残留对照", () => {
  const empty = secretLandSkinData({
    tables });
  const list1 = buildDrawList(winSkin,
    { skinFor,
      listItemsFor:
        secretLandListItemsFor(empty) });
  const stats1 = applySecretLandSkinData(
    list1, empty);
  const byId1 = (id) => list1.items.find(
    (i) => i.id === id);
  // 门槛不过: timeGrp 皮肤默认显/
  // actTime 空残留, desc 已赋 0
  assert.equal(byId1("timeGrp").visible,
    true);
  assert.equal(byId1("actTime").label.text,
    "");
  assert.equal(byId1("itemDesc1").label.text,
    "秘境宝箱：0");
  assert.equal(stats1.unassigned,
    empty.unassigned);

  const expired = secretLandSkinData({
    tables, scores, fubenID: 25,
    jingjiRemainingMs: -1,
    timerStarted: true });
  const list2 = buildDrawList(winSkin,
    { skinFor,
      listItemsFor:
        secretLandListItemsFor(expired) });
  applySecretLandSkinData(list2, expired);
  const byId2 = (id) => list2.items.find(
    (i) => i.id === id);
  assert.equal(byId2("timeGrp").visible,
    false);
  assert.equal(byId2("actTime")
    .effectiveVisible, false);
});
