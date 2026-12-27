// 任务面板 1:1 数据赋值测试: 合成
// TaskDisplayConfig/ActivityPromptConfig/
// LevelUpExp/皮肤镜像真实结构
// (MainTaskWinSkin/MainTaskItemSkin/
// TeamMainItemViewSkin/TaskInfoWinSkin2/
// ItemBaseSkin 的 id 与 visible 默认与
// 真实皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs
// task=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables } from "../src/config_tables.mjs";
import { TaskStore } from "../src/task.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  taskSkinData, taskListItemsFor,
  applyTaskSkinData, taskSkinSignature,
  taskRichSegments,
} from "../src/task_skin_data.mjs";

// 真实表形: TaskDisplayConfig[id][state]
// {name/task/description/tips 富文本,
// tasktype/schedule/needitems/teleport/
// acceptbutton/completebutton/taskbutton/
// tasktarget/awarddisplay}
const tables = new ConfigTables({
  TaskDisplayConfig: {
    1: { 101: { id: 1, state: 101, tasktype: 0,
      name: "|C:0xff7700&T:[主线]||C:0xff7700&U&T:初来乍到|",
      task: "去找NPC|C:0x28ee01&T:老兵|",
      description: "你好勇士", NpcName: "[主线]初来乍到",
      tips: "\n|C:0xfc21ed&T:【特色】|装备打怪爆",
      taskbutton: 1, tasktarget: "找老兵",
      awarddisplay: [{ type: 0, id: 155, count: 1 },
        { type: 5, id: 5, count: 1500 }] } },
    3: { 303: { id: 3, state: 303, tasktype: 0,
      name: "|C:0xff7700&T:[主线]||C:0xff7700&U&T:练级|",
      task: "击败稻草人", schedule: 1,
      flyshoes: 1, acceptbutton: 1,
      teleport: [{ id: 1, name: "训练场" },
        { id: 4, name: "比奇" }] } },
    4: { 402: { id: 4, state: 402, tasktype: 0,
      name: "[主线]升级", task: "升到10级",
      schedule: 1, levelTaskschedule: 1 } },
    13: { 1302: { id: 13, state: 1302, tasktype: 1,
      name: "[支线]转生", task: "收集材料",
      completeSign: 1, completebutton: 1,
      needitems: [
        { item: { type: 0, id: 851, count: 6 },
          text: "魂火[一转]" },
        { item: { type: 2, id: 2, count: 120000 },
          text: "绑金" }] } },
  },
  ActivityPromptConfig: {
    1: { type: 4, ActivityName:
        "|C:0xd6aa0e&T:[进阶]||C:0xd6aa0e&U&T:装备提升|",
      limit: { level: 90 },
      ActivityDescription:
        "前往|E:-2,5&U:&C:0x28ee01&T:装备升星|" },
    2: { type: 1, ActivityId: 7,
      ActivityName: "|C:0xd6aa0e&T:[活动]||C:0xd6aa0e&U&T:地下夺宝|" },
    3: { type: 3, ActivityName: "[直推]福利" },
  },
  LevelUpExp: {
    8: { level: 8, value: 1000 },
    9: { level: 9, value: 2000 },
  },
  StdItems: { 155: { id: 155, name: "青铜戒指",
    icon: 11001, showQuality: 1 } },
  NumericalIcon: { 5: { name: "经验", icon: 13005 } },
});
const storeWith = (rows) => {
  const store = new TaskStore();
  for (const r of rows) store.byId.set(r.taskID, r);
  store.loaded = true;
  return store;
};
const base = {
  store: storeWith([
    { taskID: 13, taskState: 1302, taskLimit: 1,
      taskValue: 0, flyshoes: 0 },
    { taskID: 1, taskState: 101, taskLimit: 0,
      taskValue: 0, flyshoes: 0 },
    { taskID: 3, taskState: 303, taskLimit: 4,
      taskValue: 2, flyshoes: 0 },
    { taskID: 4, taskState: 402, taskLimit: 10,
      taskValue: 8, flyshoes: 0 },
    { taskID: 99, taskState: 9901, taskLimit: 1,
      taskValue: 0, flyshoes: 0 },
  ]),
  tables, level: 8, exp: 400,
  balanceFor: (type, id) =>
    type === 0 && id === 851 ? 3 : 200000,
  activityTimesFor: () => 2,
  checkOpen: (limit) => (limit?.level ?? 0) <= 90,
  teamMembers: [
    { roleId: 11, nickName: "队长甲", level: 80,
      turn: 2, profession: 1, online: 1,
      curHP: 500, maxHP: 1000 },
    { roleId: 12, nickName: "队员乙", level: 75,
      turn: 0, profession: 2, online: 0,
      curHP: 0, maxHP: 800 },
  ],
  teamLeaderId: 11, teamState: 1,
};

test("任务数据: 排序/进度后缀/飞鞋/传送/按钮", () => {
  const data = taskSkinData(base);
  assert.equal(data.loaded, true);
  // 主线 1/3/4 在前, 支线 13, 缺行 99 按
  // 支线, 活动行 concat 在后 (type4 开/
  // type1 次数2/type3 直推)
  assert.deepEqual(data.rows.map(
    (r) => r.taskID ?? `act${r.actType}`),
    [1, 3, 4, 13, 99, "act4", "act1", "act3"]);
  const [r1, r3, r4, r13, r99] = data.rows;
  assert.equal(r1.name.text, "[主线]初来乍到");
  assert.equal(r1.name.segments[1].underline, true);
  assert.equal(r1.content.text, "去找NPC老兵");
  assert.equal(r1.present.taskTips, true);
  assert.equal(r1.btnLabel, null);
  // schedule 拼 (2/4), flyshoes 配置真显
  // 飞鞋, teleport id1/4 两行, accept 按钮
  assert.equal(r3.content.text, "击败稻草人(2/4)");
  assert.equal(r3.flyVisible, true);
  assert.equal(r3.flyLabel.text, "免费传送");
  assert.deepEqual(r3.sends.items.map((s) => s.index),
    [0, 3]);
  assert.equal(r3.sends.secondRow, true);
  assert.equal(r3.btnLabel.text, "接受任务");
  // levelTaskschedule: (1000-400)+2000=2600
  assert.equal(r4.content.text,
    "升到10级还需2600经验");
  // 支线 completeSign 完成图 + complete 按钮
  // + needitems 持有色 (3<6 红 15007744,
  // 绑金够白 16777215)
  assert.equal(r13.completeVisible, true);
  assert.equal(r13.btnLabel.text, "完成任务");
  assert.equal(r13.needItems[0].text, "魂火[一转](3/6)");
  assert.equal(r13.needItems[0].enough, false);
  assert.equal(r13.needItems[0].segments[1].color,
    "15007744");
  assert.equal(r13.needItems[1].enough, true);
  assert.equal(r13.needItems[1].segments[1].color,
    "16777215");
  // 缺行整行不赋计数
  assert.equal(r99.missingConf, true);
  assert.equal(r99.name, null);
  assert.ok(data.missingConf >= 1);
  // 活动行: type4 无后缀, type1 拼 (2次)
  const act4 = data.rows[5], act1 = data.rows[6];
  assert.equal(act4.name.text, "[进阶]装备提升");
  assert.equal(act4.content.text, "前往装备升星");
  assert.equal(act1.name.text, "[活动]地下夺宝(2次)");
  assert.equal(act1.present.taskContent, false);
});

test("任务数据: 队伍页/接任务窗/未知透出", () => {
  const data = taskSkinData({ ...base, tabIndex: 1 });
  assert.equal(data.btnSelect, 2);
  assert.equal(data.team.count, 2);
  assert.equal(data.team.btnGrpVisible, true);
  assert.equal(data.team.btnGrp1Visible, false);
  assert.equal(data.team.slidingVisible, false);
  assert.equal(data.team.isTeamLabel, "允许组队");
  assert.equal(data.team.isTeamSelected, true);
  const [m1, m2] = data.team.members;
  assert.equal(m1.levelText, "2转80");
  assert.equal(m1.leaderVisible, true);
  assert.equal(m1.jobSource, "m_task_zy1");
  assert.equal(m1.hpValue, 50);
  assert.equal(m2.levelText, "Lv75");
  assert.equal(m2.nameColor, "0x808080");
  assert.equal(m2.jobSource, "m_task_zy2h");
  // 空队伍 btnGrp1 显; 满员 sliding 显
  const empty = taskSkinData({ ...base,
    teamMembers: [] });
  assert.equal(empty.team.btnGrp1Visible, true);
  assert.equal(empty.team.teamListVisible, false);
  const full = taskSkinData({ ...base,
    teamMembers: [1, 2, 3, 4].map((i) => ({
      roleId: i, nickName: `员${i}`, level: 80,
      turn: 0, profession: 1, online: 1,
      curHP: 1, maxHP: 1 })) });
  assert.equal(full.team.slidingVisible, true);
  assert.equal(full.team.btnGrpVisible, false);
  // 接任务窗缺省首行 (主线1 taskbutton 真
  // 完成任务/目标隐/奖励两项)
  const info = taskSkinData({ ...base, tabIndex: 2 });
  assert.equal(info.info.title, "[主线]初来乍到");
  assert.equal(info.info.desc.text, "你好勇士");
  assert.equal(info.info.sureLabel, "完成任务");
  assert.equal(info.info.aimsVisible, false);
  assert.equal(info.info.aims, "目标：找老兵");
  assert.equal(info.info.rewards.length, 2);
  assert.equal(info.info.rewards[0].bgSource,
    "quality_1");
  assert.equal(info.info.rewards[1].iconSource,
    "13005");
  assert.equal(info.info.rewards[1].countText, "1500");
  assert.equal(info.info.rewardImgVisible, true);
  // 未喂注入: 活动未知/经验未知/持有未知
  const unknown = taskSkinData({ ...base,
    activityTimesFor: null, checkOpen: null,
    level: null, exp: null, balanceFor: null });
  assert.equal(unknown.actUnknown, 2);
  assert.equal(unknown.expUnknown, 1);
  assert.equal(unknown.balanceUnknown, 2);
  assert.equal(unknown.rows.filter(
    (r) => r.actType != null).length, 1);
  assert.notEqual(taskSkinSignature(data),
    taskSkinSignature(unknown));
});

test("任务富文本: 色/下划线/事件/截断", () => {
  const rich = taskRichSegments(
    "甲|C:0x28ee01&U&T:乙||E:-2,5&U:&C:0xff0000&T:丙|丁");
  assert.equal(rich.text, "甲乙丙丁");
  assert.equal(rich.segments[1].color, "0x28ee01");
  assert.equal(rich.segments[1].underline, true);
  assert.equal(rich.segments[2].event, "-2,5");
  assert.equal(rich.segments[2].color, "0xff0000");
  // <u> 平文段 + &T: 二次出现截断照录
  const u = taskRichSegments("<u>免费传送</u>");
  assert.equal(u.text, "免费传送");
  assert.equal(u.segments[0].underline, true);
  const cut = taskRichSegments("|C:1&T:甲&T:乙|");
  assert.equal(cut.text, "甲");
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="MainTaskWinSkin" width="320" height="236"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
 <e:Button id="shrinkBtn" label="" icon="m_task_bg1"
   skinName="Btn0Skin" right="1" y="-5" width="48"
   height="109"/>
 <e:Button id="unfoldBtn" label="" icon="m_task_bg3"
   skinName="Btn0Skin" right="-1" width="50"
   height="50"/>
 <e:Button id="teamBtn" label="Button" x="271" y="132"
   skinName="Btn0Skin" icon="m_task_bg2" width="48"
   height="104"/>
 <e:Image id="taskRect" x="270" y="-7"
   source="m_task_bgh" visible="false"/>
 <e:Image id="teamRect" x="270" y="244"
   source="m_task_bgh"/>
 <e:Image id="bgImg" source="m_task_k" width="253"
   x="19" height="233" y="0"/>
 <e:Group id="unfoldGrp" x="24" y="7">
  <e:Scroller id="taskScroller" width="242"
    height="220">
   <e:List id="taskList"
     itemRendererSkinName="MainTaskItemSkin">
    <e:layout><e:VerticalLayout gap="-2"/></e:layout>
   </e:List>
  </e:Scroller>
 </e:Group>
 <e:Group id="effGrp" x="63" y="29"/>
 <e:Group id="teamGrp" width="245" height="221"
   x="23" y="9" visible="false">
  <e:Scroller width="233" height="202" x="4" y="3">
   <e:List id="teamList"
     itemRendererSkinName="TeamMainItemViewSkin">
    <e:layout><e:VerticalLayout gap="2"/></e:layout>
   </e:List>
  </e:Scroller>
  <e:Image id="slidingImg" y="207"
    source="m_task_jiantou"/>
  <e:Group id="btnGrp" y="185" x="2">
   <e:Button id="inviteTeamBtn" label="邀请组队"
     width="121" height="34"/>
   <e:Button id="invitePlayerBtn" label="附近玩家"
     width="121" height="34"/>
  </e:Group>
  <e:Group id="btnGrp1" y="31" x="60">
   <e:Button id="inviteTeamBtn1" label="邀请组队"
     width="129" height="44"/>
   <e:Button id="invitePlayerBtn1" label="附近队伍"
     width="129" height="44"/>
   <app:SetUpCheckBoxEui id="isTeam" x="0" y="107"
     skinName="SetUpCheckBox"/>
  </e:Group>
 </e:Group>
</e:Skin>`;
const ITEM_SKIN = `<?xml version="1.0"?>
<e:Skin class="MainTaskItemSkin" width="236"
  xmlns:e="http://ns.egret.com/eui">
 <e:Rect id="rect" left="0" right="9" top="0"
   bottom="6" fillAlpha="0"/>
 <e:Image id="isSelectImg"
   source="m_task_xuanzhongkuang" left="0" right="0"
   top="0" bottom="6"/>
 <e:Group x="3">
  <e:Group id="allGrp" x="3" y="0">
   <e:Label id="taskName" text="" size="36" y="10"
     x="1" scaleX="0.5" scaleY="0.5"/>
   <e:Label id="taskContent" text="" x="60" y="59"
     size="36" width="454" scaleX="0.5"
     scaleY="0.5"/>
   <e:Group id="taskCirceGrp" x="10" y="10"/>
   <e:Group id="taskSendGrp" x="0" y="0" width="228">
    <e:Group id="taskflyGrp0" x="26" y="4">
     <e:Label id="taskSend0" text="" size="36"
       scaleX="0.5" scaleY="0.5"/>
     <e:Label id="taskSend1" text="" size="36"
       scaleX="0.5" scaleY="0.5"/>
     <e:Label id="taskSend2" text="" size="36"
       scaleX="0.5" scaleY="0.5"/>
    </e:Group>
    <e:Group id="taskflyGrp1" x="36" y="14">
     <e:Label id="taskSend3" text="" size="36"
       scaleX="0.5" scaleY="0.5"/>
     <e:Label id="taskSend4" text="" size="36"
       scaleX="0.5" scaleY="0.5"/>
     <e:Label id="taskSend5" text="" size="36"
       scaleX="0.5" scaleY="0.5"/>
    </e:Group>
   </e:Group>
   <e:Label id="taskTips" text="" x="80" y="79"
     size="36" width="464" scaleX="0.5"
     scaleY="0.5"/>
   <e:Label id="taskBtn" text="" x="80" y="79"
     size="36" scaleX="0.5" scaleY="0.5"/>
  </e:Group>
  <e:Image source="m_task_fengexian" bottom="0"/>
 </e:Group>
 <e:Group id="flyGrp" right="3" visible="false">
  <e:Image source="13132" width="40" height="40"/>
  <e:Label id="flyShoeLab" text="免费传送" size="15"
    visible="false"/>
 </e:Group>
 <e:Image id="completeImg" source="m_task_yiwancheng"
   right="9" top="1" visible="false"/>
</e:Skin>`;
const TEAM_ITEM_SKIN = `<?xml version="1.0"?>
<e:Skin class="TeamMainItemViewSkin" width="233"
  height="52" xmlns:e="http://ns.egret.com/eui">
 <e:Label id="lbPlayerName" text="斩你个娃儿"
   size="20" left="59" y="7"/>
 <e:Image id="iconLeader" y="2"
   source="m_task_duizhang" right="7"/>
 <e:Image id="lbJob" x="5" y="4" source="m_task_zy1"/>
 <e:Label id="playerLevel" text="4转125" size="15"
   y="30"/>
 <e:ProgressBar id="hpBar" value="100" x="60" y="33"
   width="100" height="10">
  <e:Skin>
   <e:Image source="m_task_hp1" width="100%"
     height="100%"/>
   <e:Image id="thumb" height="100%" width="100%"
     source="m_task_hp2"/>
  </e:Skin>
 </e:ProgressBar>
</e:Skin>`;
const INFO_SKIN = `<?xml version="1.0"?>
<e:Skin class="TaskInfoWinSkin2" width="469"
  height="478" xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
 <e:Image id="dragDropUI" source="task_k1_png"/>
 <e:Label id="title" text="标题" y="15" size="24"/>
 <e:Image id="rewardImg" left="36" bottom="197"
   source="task_rwjj"/>
 <e:Label id="taskDesc" text="" size="22" width="362"
   height="114"/>
 <e:Label id="taskAims" text="" size="22" width="353"/>
 <e:Scroller width="348" bottom="120">
  <e:List id="rewardList"
    itemRendererSkinName="ItemBaseSkin">
   <e:layout><e:HorizontalLayout gap="12"/></e:layout>
  </e:List>
 </e:Scroller>
 <e:Button id="sureBtn" label="接收任务" bottom="53"
   width="113" height="46"/>
 <e:Group id="effGrp" x="205" y="401"/>
 <e:Label id="autoTask" text="无操作2秒后自动点击"
   size="15" y="427"/>
 <e:Button id="closeBtn" label="" x="404" y="-9"
   width="60" height="60"/>
</e:Skin>`;
const ITEMBASE_SKIN = `<?xml version="1.0"?>
<e:Skin class="ItemBaseSkin" width="60" height="60"
  xmlns:e="http://ns.egret.com/eui">
 <e:Image id="itemBg" source="quality_1"/>
 <e:Image id="itemIcon" source="11000" width="60"
   height="60"/>
 <e:Image id="compareImg" source="quality_sheng"
   visible="false"/>
 <e:Label id="itemCount" text="30" y="43"/>
 <e:Image id="imgNuBg" source="yan_1" visible="false"/>
 <e:Image id="bestEquip" source="quality_jipin"
   visible="false"/>
 <e:BitmapLabel id="starLabel" text=""
   visible="false"/>
</e:Skin>`;
const BTN_SKIN = `<?xml version="1.0"?>
<e:Skin class="Btn0Skin" states="up,down"
  xmlns:e="http://ns.egret.com/eui">
 <e:Image source="btn_bg"/>
 <e:Label id="labelDisplay" text=""/>
</e:Skin>`;
const CHECK_SKIN = `<?xml version="1.0"?>
<e:Skin class="SetUpCheckBox" states="up,down"
  xmlns:e="http://ns.egret.com/eui">
 <e:Label id="labelDisplay" text=""/>
</e:Skin>`;
const SKINS = { MainTaskItemSkin: ITEM_SKIN,
  TeamMainItemViewSkin: TEAM_ITEM_SKIN,
  ItemBaseSkin: ITEMBASE_SKIN, Btn0Skin: BTN_SKIN,
  SetUpCheckBox: CHECK_SKIN };
const build = (data, skin = SKIN) => buildDrawList(
  parseExmlSkin(skin), {
    skinFor: (name) => SKINS[name]
      ? parseExmlSkin(SKINS[name]) : null,
    listItemsFor: taskListItemsFor(data),
  });

test("任务赋值: 清单任务行/两页显隐", () => {
  const data = taskSkinData(base);
  const list = build(data);
  const stats = applyTaskSkinData(list, data);
  assert.equal(stats.taskItems, 5);
  assert.equal(stats.actItems, 3);
  assert.equal(stats.teamItems, 2);
  assert.equal(stats.needItemLabels, 2);
  assert.equal(stats.sendLabels, 2);
  assert.equal(stats.completeImgs, 1);
  assert.equal(stats.flyGrps, 1);
  assert.deepEqual(stats.hostMissing, []);
  const names = list.items
    .filter((i) => i.id === "taskName")
    .map((i) => i.runtimeData?.text ?? null);
  assert.deepEqual(names, ["[主线]初来乍到",
    "[主线]练级", "[主线]升级", "[支线]转生",
    null, "[进阶]装备提升", "[活动]地下夺宝(2次)",
    "(undefined次)"]); // type3 无 times+名字无尾竖线旧拼串怪癖
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  // 任务页: unfoldGrp 显 teamGrp 隐
  // teamRect 显 taskRect 隐
  assert.equal(byId("unfoldGrp").visible, true);
  assert.equal(byId("teamGrp").visible, false);
  assert.equal(byId("teamRect").visible, true);
  assert.equal(byId("taskRect").visible, false);
  assert.equal(byId("bgImg").visible, true);
  assert.equal(byId("isTeam").runtimeData.label,
    "允许组队");
  assert.equal(byId("isTeam").runtimeData.selected,
    true);
  // 队伍页 + 收起态
  const teamData = taskSkinData({ ...base,
    tabIndex: 1 });
  const teamList = build(teamData);
  applyTaskSkinData(teamList, teamData);
  const tById = (id) => teamList.items.find(
    (i) => i.id === id);
  assert.equal(tById("teamGrp").visible, true);
  assert.equal(tById("unfoldGrp").visible, false);
  assert.equal(tById("taskRect").visible, true);
  assert.equal(tById("btnGrp").visible, true);
  assert.equal(tById("btnGrp1").visible, false);
  const folded = taskSkinData({ ...base,
    unfolded: false });
  const foldedList = build(folded);
  applyTaskSkinData(foldedList, folded);
  const fById = (id) => foldedList.items.find(
    (i) => i.id === id);
  assert.equal(fById("unfoldGrp").visible, false);
  assert.equal(fById("bgImg").visible, false);
  assert.equal(fById("unfoldBtn").runtimeData.scaleX,
    -1);
});

test("任务赋值: 接任务窗清单/空态", () => {
  const data = taskSkinData({ ...base, tabIndex: 2 });
  const list = build(data, INFO_SKIN);
  const stats = applyTaskSkinData(list, data);
  assert.equal(stats.rewardItems, 2);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("title").runtimeData.text,
    "[主线]初来乍到");
  assert.equal(byId("taskDesc").runtimeData.text,
    "你好勇士");
  assert.equal(byId("taskAims").visible, false);
  assert.equal(byId("rewardImg").visible, true);
  assert.equal(byId("autoTask").visible, false);
  assert.equal(byId("sureBtn").runtimeData.label,
    "完成任务");
  const counts = list.items
    .filter((i) => i.id === "itemCount")
    .map((i) => i.runtimeData.text);
  assert.deepEqual(counts, ["", "1500"]);
  // 空态: 无 store/配置行仍出队伍空态,
  // 任务行 0, info null
  const empty = taskSkinData({});
  assert.equal(empty.loaded, false);
  assert.equal(empty.rows.length, 0);
  assert.equal(empty.info, null);
  assert.equal(empty.team.btnGrp1Visible, true);
  const emptyList = build(empty);
  const emptyStats = applyTaskSkinData(
    emptyList, empty);
  assert.equal(emptyStats.taskItems, 0);
  assert.deepEqual(emptyStats.hostMissing, []);
});
