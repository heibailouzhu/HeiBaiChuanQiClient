// 活动入口 1:1 数据赋值测试:
// 合成活动配置 (真实口径:
// ActivityAscriptionConf 10 行
// activityid 5/7/8/11/9/4/12/14/
// 35(closelimit openDay1)/70,
// 详情 Activity<type>Config 行
// rewardBtn/ruleID/openParam/
// buttoncolor/rewards/Ntipstext,
// ActivityNoticeConfig[1] 时刻)
// + 合成 ActivityStore 状态 +
// 皮肤镜像真实结构
// (ActivityCopiesWinSkin/
// ActivityTabSkin/ItemBaseSkin
// id 与默认显隐一致), 真实
// 资源核对走 tools/
// check_skin_view.mjs
// activitycopies=sample
// [0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  activityCopiesSkinData,
  activityCopiesListItemsFor,
  applyActivityCopiesSkinData,
  activityCopiesSkinSignature,
  activityCopiesCheckOpen,
  activityCopiesCheckClose,
  activityCopiesTabSort,
} from "../src/activity_copies_skin_data.mjs";

const detail = (Id, over = {}) => ({
  Id, rewardBtn: "进入", ruleID: 30 + Id,
  openParam: { openDay: 1, level: 1 },
  buttoncolor: 2,
  rewards: [{ id: 261, type: 0, count: 3 },
    { id: 0, type: 5, count: 250000 }],
  Ntipstext_1: `|C:0xeee104&T:活动：${Id}|`,
  Ntipstext_2: "活动时间：|C:0x2eb52d&T:每日|",
  Ntipstext_3: `介绍${Id}`,
  Ntipstext_4: "需要等级：|C:0x28ee01&T:25级|",
  ...over,
});
const tables = new ConfigTables({
  ActivityAscriptionConf: {
    1: { name: "膜拜", sortact: 2, Id: 1,
      timeType: 2, source: "act_icon2",
      activityid: 5 },
    2: { name: "地下夺宝", sortact: 3, Id: 2,
      timeType: 3, source: "act_icon7",
      activityid: 7 },
    3: { name: "石墓夺宝", sortact: 4, Id: 3,
      timeType: 3, source: "act_icon8",
      activityid: 8 },
    4: { name: "世界boss", sortact: 5, Id: 4,
      timeType: 3, source: "act_icon6",
      activityid: 11 },
    5: { name: "散财鹿", sortact: 6, Id: 5,
      timeType: 3, source: "act_icon9",
      activityid: 9 },
    6: { name: "竞技大乱斗", sortact: 7, Id: 6,
      timeType: 4, source: "act_icon3",
      activityid: 4, actdesc: "每周二、六19:45" },
    7: { name: "独闯天涯", sortact: 8, Id: 7,
      timeType: 4, source: "act_icon4",
      activityid: 12, actdesc: "每周四、日19:45" },
    8: { name: "夜战沃玛三", sortact: 9, Id: 8,
      timeType: 4, source: "act_icon5",
      activityid: 14, actdesc: "每周一、三、五" },
    9: { name: "世界boss", sortact: 5, Id: 9,
      timeType: 3, source: "act_icon6",
      activityid: 35,
      closelimit: { openDay: 1 } },
    10: { name: "苍月大灾变", sortact: 5,
      Id: 10, timeType: 3, source: "act_icon6",
      activityid: 70 },
  },
  ActivitiesConf: {
    4: { Id: 4, ActivityType: 3 },
    5: { Id: 5, ActivityType: 4 },
    7: { Id: 7, ActivityType: 5 },
    8: { Id: 8, ActivityType: 5 },
    9: { Id: 9, ActivityType: 6 },
    11: { Id: 11, ActivityType: 8 },
    12: { Id: 12, ActivityType: 9 },
    14: { Id: 14, ActivityType: 11 },
    35: { Id: 35, ActivityType: 25 },
    70: { Id: 70, ActivityType: 6 },
  },
  Activity3Config: { 4: detail(4,
    { buttoncolor: 1 }) },
  Activity4Config: { 5: detail(5,
    { openParam: { openDay: 1, level: 25 } }) },
  Activity5Config: {
    7: detail(7, { rewardBtn: "飞鞋传送" }),
    8: detail(8, { rewardBtn: "飞鞋传送" }),
  },
  Activity6Config: {
    9: detail(9, { rewardBtn: undefined,
      buttoncolor: undefined,
      Ntipstext_4: undefined }),
    70: detail(70, { buttoncolor: undefined,
      openParam: { openDay: 4, level: 1 } }),
  },
  Activity8Config: { 11: detail(11, {
    buttoncolor: 1,
    // 真实表小写 openday 旧不认
    openParam: { openday: 999, level: 28 } }) },
  Activity9Config: { 12: detail(12,
    { buttoncolor: 1 }) },
  Activity11Config: { 14: detail(14,
    { buttoncolor: 1 }) },
  Activity25Config: { 35: detail(35,
    { buttoncolor: 1 }) },
  ActivityNoticeConfig: { 1: {
    7: { TimeDetail: [
      { StartTime: "0-11:00" },
      { StartTime: "0-14:00" },
      { StartTime: "0-23:00" }],
      isOpenNeed: { openDay: 1, level: 1 } },
    8: { TimeDetail: [{ StartTime: "0-21:00" }],
      isOpenNeed: { openDay: 1, level: 1 } },
    9: { TimeDetail: [{ StartTime: "0-13:00" }],
      isOpenNeed: { openDay: 1, level: 1 } },
    11: { TimeDetail: [{ StartTime: "0-19:30" }],
      isOpenNeed: { openDay: 1, level: 1 } },
    4: { TimeDetail: [
      { StartTime: "2-19:45" },
      { StartTime: "6-19:45" }],
      isOpenNeed: { openDay: 1, level: 1 } },
  } },
  StdItems: {
    261: { id: 261, name: "秘籍", icon: 10261,
      showQuality: 3, iseffect: 1 },
  },
  NumericalIcon: {
    5: { id: 5, name: "经验", icon: 10005 },
  },
});
const player = { level: 80, circle: 3,
  openDay: 10, vip: 0, office: 0,
  ghostLevel: 0, meridian: 0 };
// 本地 10:00 (旧 new Date(serverTime)
// 取本地时分)
const SERVER_10 = new Date(2026, 11, 28,
  10, 0, 0).getTime();
const infos = {
  5: { id: 5, redDot: 1, info: { times: 2 } },
  7: { id: 7, redDot: 1, info: null },
};
const activity = (map = infos) => ({
  getActivityInfo: (id) => map[id] ?? null,
});
const base = (over = {}) =>
  activityCopiesSkinData({
    activity: activity(), tables, player,
    serverTimeMs: SERVER_10, ...over });

test("活动入口数据: 页签拼装排序/closelimit/状态文案/红点", () => {
  const data = base();
  // closelimit openDay1 已达标剔除 35;
  // 有 info 的 7/5 在前且 sortact 降序,
  // 其余 sortact 升序 (11/70 同 5 稳定)
  assert.deepEqual(
    data.tabs.map((t) => t.activityid),
    [7, 5, 8, 11, 70, 9, 4, 12, 14]);
  const byId = Object.fromEntries(
    data.tabs.map((t) => [t.activityid, t]));
  assert.equal(byId[7].stateKind, "ongoing");
  assert.equal(byId[7].stateText, "活动进行中");
  assert.equal(byId[7].onGoingImgVisible, true);
  assert.equal(byId[7].openImgVisible, false);
  assert.equal(byId[7].redVisible, true);
  assert.equal(byId[7].redSource,
    "common_chengdian");
  assert.equal(byId[5].stateText, "剩余2次");
  assert.equal(byId[5].redSource,
    "common_chengdian");
  // 无 info 已开放: 双图隐/双色 f0c896,
  // type3 通知今日时刻
  assert.equal(byId[8].stateKind, "open");
  assert.equal(byId[8].stateText, "今日 21:00");
  assert.equal(byId[8].openImgVisible, false);
  assert.equal(byId[8].onGoingImgVisible,
    false);
  assert.equal(byId[8].stateColor, 15779990);
  assert.equal(byId[8].redVisible, false);
  // openday 小写不认: level28 达标即开放
  assert.equal(byId[11].stateKind, "open");
  assert.equal(byId[11].stateText, "今日 19:30");
  // type4 无红点取 actdesc
  assert.equal(byId[4].stateText, "每周二、六19:45");
  assert.equal(data.curIndex, 0);
  assert.equal(data.selectedActivityId, 7);
  assert.equal(data.unassigned, 0);
  // 服务器 22:00: 8 已过今日时刻 -> 明日
  const late = base({
    serverTimeMs: new Date(2026, 11, 28,
      22, 0, 0).getTime() });
  assert.equal(late.tabs.find(
    (t) => t.activityid === 8).stateText,
    "明日 21:00");
});

test("活动入口数据: 锁定/未赋值/openActID 选中与滚动", () => {
  const low = base({
    player: { ...player, level: 10 } });
  const byId = Object.fromEntries(
    low.tabs.map((t) => [t.activityid, t]));
  // 有 info 恒 ongoing 不看 openParam
  assert.equal(byId[5].stateKind, "ongoing");
  assert.equal(byId[11].stateKind, "locked");
  assert.equal(byId[11].nameColor, 8420211);
  assert.equal(byId[11].stateColor, 8420211);
  assert.equal(byId[11].openImgVisible, true);
  assert.equal(byId[11].onGoingImgVisible,
    false);
  // openActID 命中定下标, >6 滚到底;
  // 找不到保持 0
  const opened = base({ openActID: 14 });
  assert.equal(opened.curIndex, 8);
  assert.equal(opened.scrollBottom, true);
  assert.equal(opened.selectedActivityId, 14);
  assert.equal(base({ openActID: 999 })
    .curIndex, 0);
  // 显式下标模拟点选
  const picked = base({ selectedIndex: 5 });
  assert.equal(picked.selectedActivityId, 9);
  assert.equal(picked.tabs[5].selected, true);
  // 详情无 openParam 且无 info: 状态不赋值
  const noParam = new ConfigTables({
    ActivityAscriptionConf: {
      1: { name: "甲", sortact: 1, timeType: 1,
        source: "act_icon2", activityid: 5,
        actdesc: "说明" } },
    ActivitiesConf: {
      5: { Id: 5, ActivityType: 4 } },
    Activity4Config: { 5: detail(5, {
      openParam: undefined }) },
  });
  const stale = activityCopiesSkinData({
    activity: activity({}), tables: noParam,
    player, serverTimeMs: SERVER_10 });
  assert.equal(stale.tabs[0].stateKind,
    "unassigned");
  assert.equal(stale.tabs[0].stateText, null);
  assert.equal(stale.tabs[0].openImgVisible,
    null);
  assert.equal(stale.stateUnassigned, 1);
});

test("活动入口数据: 详情赋值/奖励格/无按钮与空路径", () => {
  const data = base();
  assert.equal(data.title, "活动");
  assert.equal(data.detail.enterVisible, true);
  assert.equal(data.detail.enterLabel, "飞鞋传送");
  assert.equal(data.detail.ruleVisible, true);
  assert.equal(data.detail.ruleId, 37);
  assert.equal(data.detail.titleText, "活动：7");
  assert.equal(data.detail.timeText,
    "活动时间：每日");
  assert.equal(data.detail.descText, "介绍7");
  assert.equal(data.detail.pathText,
    "需要等级：25级");
  const [r0, r1] = data.detail.rewards;
  assert.equal(r0.bgSource, "quality_3");
  assert.equal(r0.iconSource, "10261");
  assert.equal(r0.countText, "3");
  assert.equal(r0.imgNuSource, "yan_1");
  assert.equal(r0.imgNuVisible, true);
  assert.equal(r1.bgSource, "quality_0");
  assert.equal(r1.iconSource, "10005");
  assert.equal(r1.countText, "25万");
  // 散财鹿: 无 rewardBtn 按钮隐,
  // 无 Ntipstext_4 路径空串
  const deer = base({ selectedIndex: 5 });
  assert.equal(deer.detail.enterVisible, false);
  assert.equal(deer.detail.enterLabel, "");
  assert.equal(deer.detail.pathText, "");
  assert.equal(deer.detail.ruleVisible, true);
  // 奖励缺行旧不赋值计数
  const missing = new ConfigTables({
    ActivityAscriptionConf: {
      1: { name: "甲", sortact: 1, timeType: 1,
        source: "act_icon2", activityid: 5 } },
    ActivitiesConf: {
      5: { Id: 5, ActivityType: 4 } },
    Activity4Config: { 5: detail(5, {
      rewards: [{ id: 999999, type: 0,
        count: 1 }, { id: 0, type: 99,
        count: 2 }] }) },
  });
  const miss = activityCopiesSkinData({
    activity: activity({ 5: infos[5] }),
    tables: missing, player,
    serverTimeMs: SERVER_10 });
  assert.equal(miss.rewardMissing, 2);
  assert.equal(miss.detail.rewards[0].bgSource,
    null);
  assert.equal(miss.detail.rewards[1]
    .iconSource, null);
});

test("活动入口数据: 红点 0/19/3 特殊分支与未接线计数", () => {
  const special = new ConfigTables({
    ActivityAscriptionConf: {
      1: { name: "材料", sortact: 1, timeType: 1,
        source: "act_icon2", activityid: 0 },
      2: { name: "驻守", sortact: 2, timeType: 1,
        source: "act_icon2", activityid: 19 },
      3: { name: "水晶鉴定", sortact: 3,
        timeType: 2, source: "act_icon2",
        activityid: 3 },
    },
    ActivitiesConf: {
      0: { Id: 0, ActivityType: 12 },
      19: { Id: 19, ActivityType: 13 },
      3: { Id: 3, ActivityType: 2 },
    },
    Activity12Config: {
      0: detail(0, { buttoncolor: undefined }),
      15: detail(15, { buttoncolor: 1 }),
      16: detail(16, { buttoncolor: 2 }),
    },
    Activity13Config: {
      17: detail(17, { buttoncolor: 2 }),
      19: detail(19, { buttoncolor: 2 }),
    },
    Activity2Config: {
      3: detail(3, { buttoncolor: 2 }),
    },
  });
  const map = {
    0: { id: 0, redDot: 0 },
    19: { id: 19, redDot: 0 },
    3: { id: 3, redDot: 0,
      info: { times: 0 } },
    15: { id: 15, redDot: 1 },
    17: { id: 17, redDot: 1 },
  };
  const data = activityCopiesSkinData({
    activity: activity(map), tables: special,
    player, serverTimeMs: SERVER_10,
    appraisalRedFor: () => true });
  const byId = Object.fromEntries(
    data.tabs.map((t) => [t.activityid, t]));
  // 0 遍历非 0 行首个红点行 15 色1
  assert.equal(byId[0].redVisible, true);
  assert.equal(byId[0].redSource,
    "common_hongdian");
  assert.equal(byId[0].redSourceId, 15);
  // 19 遍历非 19 行 17 色2
  assert.equal(byId[19].redSource,
    "common_chengdian");
  assert.equal(byId[19].redSourceId, 17);
  // 3 水晶鉴定 appraisal 注入
  assert.equal(byId[3].redVisible, true);
  assert.equal(byId[3].stateText, "剩余0次");
  // 未注入 appraisal 计数显形
  const noAppraisal = activityCopiesSkinData({
    activity: activity(map), tables: special,
    player, serverTimeMs: SERVER_10 });
  assert.equal(noAppraisal.appraisalUnknown, 1);
  assert.equal(noAppraisal.tabs.find(
    (t) => t.activityid === 3).redVisible,
    false);
});

test("活动入口数据: 开放/关闭判定与 tabSort 原样", () => {
  assert.equal(activityCopiesCheckOpen(
    { level: 10, openDay: 2 }, player), true);
  assert.equal(activityCopiesCheckOpen(
    { level: 99 }, player), false);
  assert.equal(activityCopiesCheckOpen(
    { openday: 999 }, player), true);
  assert.equal(activityCopiesCheckOpen(
    { vip: 1 },
    { ...player, vip: null }), null);
  assert.equal(activityCopiesCheckOpen(
    null, player), true);
  assert.equal(activityCopiesCheckOpen(
    { level: 1 }, null), null);
  assert.equal(activityCopiesCheckClose(
    { openDay: 1 }, player), true);
  assert.equal(activityCopiesCheckClose(
    { openDay: 99 }, player), false);
  assert.equal(activityCopiesCheckClose(
    { smLevel: 1 }, player), false);
  const sort = activityCopiesTabSort(
    (id) => infos[id] ?? null);
  // 两有 info sortact 降序
  assert.equal(sort(
    { activityid: 7, sortact: 3 },
    { activityid: 5, sortact: 2 }), -1);
  // 都无 sortact 升序; 相等 undefined
  assert.equal(sort(
    { activityid: 8, sortact: 4 },
    { activityid: 11, sortact: 5 }), -1);
  assert.equal(sort(
    { activityid: 11, sortact: 5 },
    { activityid: 70, sortact: 5 }), undefined);
});

test("活动入口数据: 空态/未接线计数不冒充", () => {
  const empty = activityCopiesSkinData({});
  assert.deepEqual(empty.tabs, []);
  assert.equal(empty.detail, null);
  assert.equal(empty.tabsMissing, 1);
  assert.equal(empty.detailMissing, 1);
  assert.equal(empty.unassigned, 2);
  // player/serverTime 未喂: closelimit
  // 不剔除, 开放判定未知计数,
  // type3 通知文案空串计数
  const unknown = activityCopiesSkinData({
    activity: activity({}), tables });
  assert.equal(unknown.tabCount, 10);
  assert.ok(unknown.playerUnknown > 0);
  assert.ok(unknown.tabs.every(
    (t) => t.stateKind === "unknown"
      || t.stateKind === "unassigned"));
  assert.ok(activityCopiesSkinSignature(
    unknown).includes('"tabCount":10'));
  assert.equal(
    activityCopiesSkinSignature(null), "none");
});

// 皮肤镜像: id/默认显隐同真实
// ActivityCopiesWinSkin (908x646) /
// ActivityTabSkin (261x81) /
// ItemBaseSkin (60x60)
const frameSkin = parseExmlSkin(
  `<e:Skin class="ViewBgWin7Skin" width="908"
     height="646"
     xmlns:e="http://ns.egret.com/eui">
   <e:Label id="txt_name" text="" size="24"/>
  </e:Skin>`);
const tabSkin = parseExmlSkin(
  `<e:Skin class="ActivityTabSkin" width="261"
     height="81" states="up,down"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <e:Image source="act_tab1"/>
   <e:Image id="onGoingImg" source="act_tab2"/>
   <e:Image id="openImg" source="act_tab3"/>
   <e:Image id="actIconImg" source="act_icon2"/>
   <e:Image source="act_tab4" visible.up="false"/>
   <e:Label id="actName" text="水晶鉴定"
     size="20"/>
   <e:Label id="actState" text="活动进行中"
     size="20"/>
   <app:RedDotControl id="redPoint" width="20"
     height="20" x="239" y="6"/>
  </e:Skin>`);
const redDotSkin = parseExmlSkin(
  `<e:Skin class="RedDotSkin"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image id="img" source="common_hongdian"/>
  </e:Skin>`);
const itemBaseSkin = parseExmlSkin(
  `<e:Skin class="ItemBaseSkin" width="60"
     height="60"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image id="itemBg" source="quality_1"/>
   <e:Image id="itemIcon" source="11000"/>
   <e:Image id="compareImg"
     source="quality_sheng" visible="false"/>
   <e:Label id="itemCount" text="30" size="15"/>
   <e:Group id="effGrp"/>
   <e:Image id="imgNuBg" source="yan_1"
     visible="false"/>
   <e:Image id="bestEquip"
     source="quality_jipin" visible="false"/>
   <e:BitmapLabel id="starLabel" text=""
     visible="false"/>
  </e:Skin>`);
const winSkin = parseExmlSkin(
  `<e:Skin class="ActivityCopiesWinSkin"
     width="908" height="646"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <app:UIViewFrame id="dragDropUI"
     skinName="ViewBgWin7Skin"/>
   <e:TabBar id="tab" x="907" height="30" y="41"
     itemRendererSkinName="CommonTarBtnWinSkin2"
     visible="false"/>
   <e:Scroller id="tabScroller" width="261"
     height="553">
    <e:List id="tabList"
      itemRendererSkinName="ActivityTabSkin">
     <e:layout>
      <e:VerticalLayout gap="-1"/>
     </e:layout>
    </e:List>
   </e:Scroller>
   <e:Label id="actTitle" text="活动入口:"
     size="20"/>
   <e:Label id="actTime" text="活动时间："
     size="20"/>
   <e:Label id="actDesc" text="藏宝库" size="20"/>
   <e:Label id="actPath" text="前往路径："
     size="20"/>
   <e:Scroller width="530" height="134">
    <e:List id="rewardsList"
      itemRendererSkinName="ItemBaseSkin"
      width="530" height="134">
     <e:layout>
      <e:TileLayout/>
     </e:layout>
    </e:List>
   </e:Scroller>
   <e:Button id="enterBtn" label=""
     skinName="Btn9Skin"/>
   <app:RuleTipsButton id="ruleTips"
     label="Button"/>
  </e:Skin>`);
const skinFor = (name) => ({
  ViewBgWin7Skin: frameSkin,
  ActivityTabSkin: tabSkin,
  ItemBaseSkin: itemBaseSkin,
  RedDotSkin: redDotSkin,
}[name] ?? null);

test("活动入口赋值: 绘制清单赋值与 effectiveVisible", () => {
  const data = base();
  const list = buildDrawList(winSkin, {
    skinFor,
    listItemsFor:
      activityCopiesListItemsFor(data) });
  const stats = applyActivityCopiesSkinData(
    list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.tabItems, 9);
  assert.equal(stats.rewardItems, 2);
  assert.equal(stats.redTabs, 2);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("txt_name").runtimeData
    .text, "活动");
  assert.equal(byId("tab").visible, false);
  assert.equal(byId("actTitle").label.text,
    "活动：7");
  assert.equal(byId("actPath").label.text,
    "需要等级：25级");
  assert.equal(byId("enterBtn").visible, true);
  assert.equal(byId("enterBtn").button.label,
    "飞鞋传送");
  assert.equal(byId("ruleTips").visible, true);
  assert.equal(byId("ruleTips").runtimeData
    .ruleId, 37);
  const tabs = list.items.filter(
    (i) => i.data?.kind === "activityTab");
  const child = (host, id) => list.items.find(
    (i) => i.id === id
      && i.path.startsWith(`${host.path}@`));
  assert.equal(child(tabs[0], "actName")
    .label.text, "地下夺宝");
  assert.equal(child(tabs[0], "actState")
    .label.text, "活动进行中");
  assert.equal(child(tabs[0], "actIconImg")
    .image.source, "act_icon7");
  assert.equal(child(tabs[0], "redPoint")
    .visible, true);
  assert.equal(child(tabs[2], "redPoint")
    .visible, false);
  // 选中项 act_tab4 显, 未选中隐
  const selBg = (host) => list.items.find(
    (i) => i.path.startsWith(`${host.path}@`)
      && i.image?.source === "act_tab4");
  assert.equal(selBg(tabs[0]).visible, true);
  assert.equal(selBg(tabs[1]).visible, false);
  const rewards = list.items.filter(
    (i) => i.data?.kind === "activityReward");
  assert.equal(child(rewards[0], "itemBg")
    .image.source, "quality_3");
  assert.equal(child(rewards[0], "itemCount")
    .label.text, "3");
  assert.equal(child(rewards[1], "itemIcon")
    .image.source, "10005");
});
