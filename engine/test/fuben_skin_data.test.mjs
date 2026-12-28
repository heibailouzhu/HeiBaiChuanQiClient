// 副本 1:1 数据赋值测试:
// 合成活动配置 (真实口径:
// ActivitiesConf id4/type3、
// id26/type21、id38/type26、
// id1/type1 PActivity、
// Activity3Config[4].phaseAward、
// Activity21Config 扁平表
// phaseAward、Activity26Config
// [38].Standardscore300) +
// 合成 FubenStore/ActivityStore
// 状态 + 皮肤镜像真实结构
// (FubenSkin id/name/默认显隐
// 与真实皮肤一致), 真实资源
// 核对走 tools/check_skin_view.mjs
// fuben=sample[0-4|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  fubenSkinData, fubenListItemsFor,
  applyFubenSkinData,
  fubenSkinSignature, fubenTimeText,
} from "../src/fuben_skin_data.mjs";

const tables = new ConfigTables({
  ActivitiesConf: {
    4: { Id: 4, ActivityType: 3 },
    24: { Id: 24, ActivityType: 19 },
    26: { Id: 26, ActivityType: 21 },
    38: { Id: 38, ActivityType: 26 },
    12: { Id: 12, ActivityType: 9 },
  },
  PActivitiesConf: {
    1: { Id: 1, ActivityType: 1 },
  },
  Activity3Config: {
    4: { Id: 4, phaseAward: {
      1: { value: 50 }, 2: { value: 100 } } },
  },
  Activity21Config: {
    Id: 26, phaseAward: {
      1: { value: 50 }, 2: { value: 150 } },
  },
  Activity26Config: {
    38: { Id: 38, Standardscore: 300 },
  },
});
const NOW = 1000000;
const rankRows = [
  { playerId: 11, score: 900, name: "甲" },
  { playerId: 12, score: 800, name: "乙" },
  { playerId: 13, score: 700, name: "丙" },
];
const activity = (over = {}) => ({
  currentActId: 4, nextAward: 2,
  rankRows, myRankParam: [120, 5],
  shabakBoxScore: null,
  jingjiDeadlineMs: NOW + 125000,
  zhenyingDeadlineMs: NOW + 65000,
  worldBossDeadlineMs: null,
  towerLoaded: false, towerMonsterNum: 0,
  escapeRoleNum: 0, escapeRoleInfo: [],
  getActivityInfo: () => null,
  ...over,
});
const fuben = (over = {}) => ({
  fubenID: 3, timeRemaining: NOW + 3661000,
  wave: { curWave: 2, allWave: 5,
          surplusMonNum: 7 },
  ...over,
});

test("副本数据: 排行型标签/四行/双倒计时/宝箱达标", () => {
  const data = fubenSkinData({
    fuben: fuben(), activity: activity(),
    tables, nowMs: NOW, isCrossServer: false });
  assert.equal(data.branch, "rank");
  assert.deepEqual(data.labels, {
    fbLabel1: "积分排行",
    fbLabel2: "查看排名",
    fbLabel3: "我的积分" });
  assert.equal(data.rankGroupVisible, true);
  assert.equal(data.timeGrpVisible, true);
  assert.equal(data.campGrpVisible, true);
  assert.equal(data.actTimeText,
    "剩余时间：2分5秒");
  assert.equal(data.campTimeText,
    "阵营转换时间：1分5秒");
  assert.deepEqual(
    data.rankRows.map((r) => r.visible),
    [true, true, true, false]);
  assert.equal(data.rankRows[0].scoreText,
    "900");
  assert.equal(data.myScoreText, "120");
  assert.equal(data.myRankText, "5");
  // nextAward2 目标 100, 120 达标
  // 绿 + 红点 (非跨服)
  assert.equal(data.box.visible, true);
  assert.equal(data.box.scoreText, "/100");
  assert.equal(data.box.color, 2682369);
  assert.equal(data.box.redVisible, true);
  assert.equal(data.box.right, 0);
  assert.equal(data.unassigned, 0);
  assert.equal(fubenTimeText(3661), "61分1秒");
  // 未达标: 默认色无红点; 手机 right186
  const low = fubenSkinData({
    fuben: fuben(), tables, nowMs: NOW,
    isCrossServer: false, isPhone: true,
    activity: activity({
      myRankParam: [60, 9] }) });
  assert.equal(low.box.color, 15064527);
  assert.equal(low.box.redVisible, false);
  assert.equal(low.box.right, 186);
  assert.deepEqual(low.anchor,
    { left: 0, top: 40 });
  // phaseAward 无该档: 宝箱隐,
  // boxScore 不赋值
  const noPhase = fubenSkinData({
    fuben: fuben(), tables, nowMs: NOW,
    isCrossServer: false,
    activity: activity({ nextAward: 9 }) });
  assert.equal(noPhase.box.visible, false);
  assert.equal(noPhase.box.scoreText, null);
  assert.equal(noPhase.box.myScoreText, "120");
});

test("副本数据: Boss 型覆盖倒计时/宝箱隐/排行可点", () => {
  const data = fubenSkinData({
    fuben: fuben(), tables, nowMs: NOW,
    isCrossServer: false,
    activity: activity({
      currentActId: 24,
      worldBossDeadlineMs: NOW + 30000 }) });
  assert.equal(data.branch, "boss");
  assert.equal(data.actSource, "worldBoss");
  assert.equal(data.actTimeText,
    "剩余时间：0分30秒");
  assert.equal(data.campGrpVisible, false);
  assert.equal(data.box.visible, false);
  assert.equal(data.box.updated, false);
  assert.equal(data.rankTouch, true);
  assert.equal(data.myScoreText, "120");
});

test("副本数据: PActivity 波次/倒计时与未启动怪癖", () => {
  const data = fubenSkinData({
    fuben: fuben(), tables, nowMs: NOW,
    isCrossServer: false,
    activity: activity({ currentActId: 1 }) });
  assert.equal(data.branch, "fuben");
  assert.equal(data.rankGroupVisible, false);
  assert.equal(data.actTimeText,
    "剩余时间：61分1秒");
  assert.equal(data.wave.waveText,
    "当前波数：2/5");
  assert.equal(data.wave.monsterText,
    "当前剩余怪物：7");
  // 倒计时未下发: timeGrp 隐,
  // 波次组赋值但 effective 隐
  const noTime = fubenSkinData({
    fuben: fuben({ timeRemaining: 0 }),
    tables, nowMs: NOW,
    isCrossServer: false,
    activity: activity({ currentActId: 1 }) });
  assert.equal(noTime.timeGrpVisible, false);
  assert.equal(noTime.actTimeText, null);
  assert.equal(noTime.timerUnknown, 1);
  assert.ok(noTime.wave);
});

test("副本数据: 逃脱试炼达标/已逃脱行/富文本", () => {
  const data = fubenSkinData({
    fuben: fuben(), tables, nowMs: NOW,
    isCrossServer: false,
    activity: activity({
      currentActId: 38,
      myRankParam: [320, 2],
      escapeRoleNum: 3,
      escapeRoleInfo: [12] }) });
  assert.equal(data.branch, "escape");
  assert.equal(data.escape.canEscapeNum, 300);
  assert.equal(data.escape.canEscape, true);
  assert.equal(data.escape.enterGray, false);
  assert.equal(data.escape.effect, "eff_djtt");
  assert.equal(data.escape.groupVisible, true);
  assert.equal(data.myScoreText, "320 / 300");
  assert.equal(data.myRankText, null);
  assert.equal(data.myRankParamStale, true);
  assert.equal(data.rankRows[1].scoreText,
    "已逃脱");
  assert.equal(data.escape.roleNumText,
    "逃脱人数：3");
  // 未达标灰钮无特效
  const low = fubenSkinData({
    fuben: fuben(), tables, nowMs: NOW,
    isCrossServer: false,
    activity: activity({
      currentActId: 38,
      myRankParam: [100, 8] }) });
  assert.equal(low.escape.enterGray, true);
  assert.equal(low.escape.effect, null);
  assert.equal(low.myScoreText, "100 / 300");
});

test("副本数据: 沙巴克分支 rankGroup 后显/整表回退宝箱", () => {
  const base = {
    currentActId: 0, rankRows: null,
    myRankParam: null, shabakBoxScore: 200,
    getActivityInfo: (id) =>
      id === 26 ? { id: 26, redDot: 1 } : null,
  };
  const data = fubenSkinData({
    fuben: fuben(), tables, nowMs: NOW,
    isCrossServer: true,
    activity: activity(base) });
  assert.equal(data.branch, "shabak");
  assert.equal(data.labels.fbLabel3,
    "我的行会积分");
  // 排行/我的排名未到达: rankGroup
  // 不置显怪癖, 宝箱靠整表回退
  // phaseAward[2]=150 达标但跨服无红点
  assert.equal(data.rankGroupVisible, false);
  assert.equal(data.box.visible, true);
  assert.equal(data.box.scoreText, "/150");
  assert.equal(data.box.color, 2682369);
  assert.equal(data.box.redVisible, false);
  assert.equal(data.rankUnknown, 1);
  // 排行到达后 rankGroup 显
  const withRank = fubenSkinData({
    fuben: fuben(), tables, nowMs: NOW,
    isCrossServer: true,
    activity: activity({ ...base, rankRows }) });
  assert.equal(withRank.rankGroupVisible, true);
  // 非跨服无当前活动: none 全隐
  const none = fubenSkinData({
    fuben: fuben(), tables, nowMs: NOW,
    isCrossServer: false,
    activity: activity({ currentActId: 0 }) });
  assert.equal(none.branch, "none");
  assert.equal(none.rankGroupVisible, false);
  assert.equal(none.timeGrpVisible, false);
  assert.equal(none.labels.fbLabel1, null);
});

test("副本数据: 塔/缺配置/未接线计数", () => {
  const tower = fubenSkinData({
    fuben: fuben(), tables, nowMs: NOW,
    isCrossServer: false, mapID: 100,
    activity: activity({
      currentActId: 12, towerLoaded: true,
      towerMonsterNum: 15 }) });
  assert.equal(tower.branch, "tower");
  assert.equal(tower.actTimeText,
    "已击败：10/10");
  assert.equal(tower.lbDctyVisible, true);
  assert.equal(tower.timeGrpVisible, true);
  const tower174 = fubenSkinData({
    fuben: fuben(), tables, nowMs: NOW,
    isCrossServer: false, mapID: 174,
    activity: activity({
      currentActId: 12, towerLoaded: true,
      towerMonsterNum: 3 }) });
  assert.equal(tower174.timeGrpVisible, false);
  assert.equal(tower174.actGrpVisible, false);
  // currentActId 有值但配置缺行:
  // 旧抛错, 本层计数按 none
  const missing = fubenSkinData({
    fuben: fuben(), tables, nowMs: NOW,
    activity: activity({ currentActId: 999 }) });
  assert.equal(missing.branch, "none");
  assert.equal(missing.confMissing, 1);
  assert.equal(missing.crossUnknown, 1);
  assert.ok(missing.unassigned >= 2);
});

// 皮肤镜像: id/name/默认显隐同真实
// FubenSkin (288x444)
const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="FubenSkin" xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*" width="288" height="444">
 <e:Group id="timeGrp" width="288" height="73">
  <e:Group id="campGrp" width="281" height="31" y="42" x="4">
   <e:Image source="Act_dld_djs" width="281" height="31"/>
   <e:Label id="campTime" text="" size="20"/>
  </e:Group>
  <e:Group id="actGrp" width="281" height="31" y="6" x="4">
   <e:Image source="Act_dld_djs" width="281" height="31"/>
   <e:Image id="lbDctyImg" source="Act_dld_djs"
     width="281" height="31" y="32" visible="false"/>
   <e:Label id="actTime" text="" size="20"/>
   <e:Label id="lbDcty" text="地图中央NPC可前往下一层"
     size="20" y="37" visible="false"/>
  </e:Group>
  <e:Group id="waveNumGrp" width="281" height="31"
    y="78" x="4" visible="false">
   <e:Image source="Act_dld_djs" width="281" height="31"/>
   <e:Label id="waveNum" text="" size="20"/>
  </e:Group>
  <e:Group id="monsterGrp" width="281" height="31"
    y="114" x="4" visible="false">
   <e:Image source="Act_dld_djs" width="281" height="31"/>
   <e:Label id="monsterNum" text="" size="20"/>
  </e:Group>
  <e:Label id="crossSeverBossLab" text="双击角色名攻击"
    size="20" y="47" visible="false"/>
 </e:Group>
 <e:Group id="rankGroup" width="288" height="243" y="80">
  <e:Image source="9s_tipsbg" width="289" height="241"/>
  <e:Group x="192" y="14">
   <e:Label id="fbLabel2" size="20" text=""/>
  </e:Group>
  <e:Label id="fbLabel1" x="15" y="14" size="20" text=""/>
  <e:Label id="fbLabel3" x="48" y="208" size="18" text=""/>
  <e:Label id="myScore" y="208" size="18" text=""/>
  <e:Label id="myRank" y="208" size="18" x="23" text=""/>
  ${[0, 1, 2, 3].map((i) => `
  <e:Group id="rankGrp${i}" name="group${i}"
    width="274" x="9" y="${42 + i * 42}" visible="false">
   <e:Image source="common_liebiaoxuanzhong"
     name="selectImg" visible="false"
     width="274" height="40"/>
   <e:Label name="nameLab" x="40" y="10" size="18" text=""/>
   <e:Label name="score" y="10" size="18" text=""/>
  </e:Group>`).join("")}
  <e:Group id="boxGroup" y="244" width="102" right="0">
   <e:Image id="boxBg" source="Act_dld_icon2" y="64"
     width="100" height="30"/>
   <e:Image id="boxImage" source="Act_dld_icon" y="-4"
     width="60" height="60"/>
   <app:RedDotControl id="redPoint" x="80" y="1"
     visible="false"/>
   <e:Label id="boxMyScore" text="" size="18"/>
   <e:Label id="boxScore" text="" size="18"/>
  </e:Group>
  <e:Group id="escapeGroup" y="244" right="0"
    visible="false">
   <e:Button id="enterFb" label="完成试炼" x="20"/>
   <e:Label id="labEscapeRoleNum" text="逃脱人数：100"
     size="18" x="150"/>
  </e:Group>
 </e:Group>
</e:Skin>`;

test("副本赋值: 绘制清单赋值与 effectiveVisible", () => {
  const skin = parseExmlSkin(SKIN);
  const list = buildDrawList(skin, {
    listItemsFor: fubenListItemsFor() });
  const data = fubenSkinData({
    fuben: fuben(), activity: activity(),
    tables, nowMs: NOW, isCrossServer: false });
  const stats = applyFubenSkinData(list, data);
  assert.equal(stats.branch, "rank");
  assert.equal(stats.rankItems, 3);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) =>
    list.items.find((i) => i.id === id);
  assert.equal(byId("fbLabel1").label.text,
    "积分排行");
  assert.equal(byId("actTime").label.text,
    "剩余时间：2分5秒");
  assert.equal(byId("campTime").label.text,
    "阵营转换时间：1分5秒");
  assert.equal(byId("rankGrp0").visible, true);
  assert.equal(byId("rankGrp3").visible, false);
  assert.equal(byId("redPoint").visible, true);
  assert.equal(byId("boxScore").label.text,
    "/100");
  assert.equal(byId("escapeGroup").visible,
    false);
  assert.equal(byId("crossSeverBossLab")
    .visible, false);
  // 波次组非 fuben 分支不赋值保隐
  assert.equal(byId("waveNumGrp").visible,
    false);
  assert.ok(fubenSkinSignature(data)
    .includes('"branch":"rank"'));
  assert.equal(fubenSkinSignature(null), "none");
});
