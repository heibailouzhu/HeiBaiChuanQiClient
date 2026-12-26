// 组队面板 1:1 数据赋值测试: 合成 Store/皮肤镜像
// 真实结构 (TeamViewSkin/TeamViewPageSkin/
// TeamHederSkin/TeamCommonItemSkin/
// CommonTarBtnWinSkin2/CheckBox2 的 id 与 visible
// 默认与真实皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs team=sample[0-3|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { TeamStore } from "../src/team.mjs";
import { FriendStore } from "../src/friend.mjs";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  teamSkinData, teamListItemsFor, applyTeamSkinData,
  teamSkinSignature, teamLevelText, onlineFriendsFor,
  TEAM_COLOR, TEAM_TEXT,
} from "../src/team_skin_data.mjs";

const member = (roleId, nickName, extra = {}) => ({
  roleId, nickName, level: 80, turn: 0, profession: 1,
  sex: 0, online: 1, sceneId: 7, maxHP: 1000, curHP: 800,
  superLv: 0, ...extra });
const sampleStore = () => {
  const store = new TeamStore();
  store.members = [
    member(102, "队员乙", { profession: 2, level: 75,
      online: 0, sceneId: 999 }),
    member(101, "队长甲", { level: 84, turn: 5 }),
    member(103, "队员丙", { profession: 3, level: 70 }),
  ];
  store.leaderId = 101;
  store.loaded = true;
  store.nearTeams = [
    { roleId: 201, nickName: "附近队长甲", level: 82,
      turn: 2, teamNum: 3, guildName: "样本行会" },
    { roleId: 202, nickName: "附近队长乙", level: 66,
      turn: 0, teamNum: 1, guildName: "" },
  ];
  store.nearLoaded = true;
  store.autoTeam = 1;
  return store;
};
const nearPlayerList = [
  { roleId: 301, nickName: "附近甲", profession: 1,
    level: 80, turn: 0, icon: 0, sex: 0,
    guild: "样本行会", superLv: 0, type: "near" },
  { roleId: 302, nickName: "附近乙", profession: 3,
    level: 77, turn: 1, icon: 0, sex: 1,
    guild: "", superLv: 0, type: "near" },
];
const sampleFriends = () => {
  const store = new FriendStore();
  store.friends = [
    { roleId: 401, nickName: "在线好友甲", profession: 2,
      level: 81, turn: 0, online: 1, guild: "样本行会",
      type: 1 },
    { roleId: 402, nickName: "离线好友", profession: 1,
      level: 90, turn: 0, online: 0, guild: "", type: 1 },
    { roleId: 401, nickName: "在线好友甲(重复)",
      profession: 2, level: 81, turn: 0, online: 1,
      guild: "样本行会", type: 1 },
  ];
  return store;
};
const tables = { sceneRow: (id) => id === 7
  ? { sceneid: 7, scencename: "样本场景" } : null };
const dataFor = (tabIndex, extra = {}) => teamSkinData({
  store: sampleStore(), nearPlayerList,
  friendStore: sampleFriends(), tables, tabIndex,
  ...extra });
const labelOf = (item, id) =>
  item.labels.find((l) => l.id === id);

test("我的队伍页: 标题/页签/排序/队长红/在线色/按钮组", () => {
  const data = dataFor(0, { selectedRoleId: 103 });
  assert.equal(data.title, "组队");
  assert.deepEqual(data.counts, [3, 2, 2, 1]);
  assert.deepEqual(data.tabs.map((t) => t.icon1),
    ["t_zd_wddw1", "t_zd_fjwj1", "t_zd_fjdw1",
     "t_zd_zxhy1"]);
  assert.deepEqual(data.header,
    ["角色名", "等级", "职业", "所在地图"]);
  assert.equal(data.emptyTipsVisible, false);
  assert.equal(data.autoTeamSelected, true);
  assert.deepEqual(data.groups.map((g) => g.visible),
    [true, false, false, false]);
  assert.deepEqual(data.groups[0].buttons,
    { addBtn: true, kickBtn: true, exitBtn: true });
  // 排序: 队长首, 其次在线, 离线末
  assert.deepEqual(data.items.map((i) => i.roleId),
    [101, 103, 102]);
  const [cap, sel, off] = data.items;
  assert.equal(cap.captain, true);
  assert.equal(labelOf(cap, "playerName").text, "队长甲");
  assert.equal(labelOf(cap, "playerLevel").text, "5转84级");
  assert.equal(labelOf(cap, "playerProfessionorNum").text,
    "战士");
  assert.equal(labelOf(cap, "playerGuildorMap").text,
    "样本场景");
  assert.equal(labelOf(cap, "playerName").color,
    TEAM_COLOR.captain);
  // 选中色优先于在线色, 队长图只在首项
  assert.equal(labelOf(sel, "playerName").color,
    TEAM_COLOR.selected);
  assert.equal(sel.captain, false);
  // 离线灰 + 缺场景行空串计数
  assert.equal(labelOf(off, "playerName").color,
    TEAM_COLOR.offline);
  assert.equal(labelOf(off, "playerGuildorMap").text, "");
  assert.equal(data.missingScene, 1);
  assert.deepEqual(data.items.map((i) => i.zebraOddVisible),
    [false, true, false]);
  assert.equal(teamLevelText({ turn: null, level: 9 }), "9");
});

test("附近玩家/附近队伍/在线好友页: 表头/字段怪癖", () => {
  const near = dataFor(1);
  assert.deepEqual(near.header,
    ["角色名", "等级", "职业", "所属行会"]);
  assert.equal(near.items[0].type, 4);
  assert.equal(labelOf(near.items[0],
    "playerProfessionorNum").text, "战士");
  // guildName 字段缺失旧怪癖: 行会列恒空 + 计数
  assert.equal(labelOf(near.items[0],
    "playerGuildorMap").text, "");
  assert.equal(near.missingGuildName, 2);
  assert.equal(labelOf(near.items[0], "playerName").color,
    TEAM_COLOR.online);
  assert.deepEqual(near.groups[1],
    { visible: true, buttons: {} });

  const nearTeam = dataFor(2);
  assert.deepEqual(nearTeam.header,
    ["队长名", "等级", "成员人数", "队长行会"]);
  assert.equal(nearTeam.items[0].type, 2);
  assert.equal(labelOf(nearTeam.items[0],
    "playerProfessionorNum").text, "3");
  assert.equal(labelOf(nearTeam.items[0],
    "playerGuildorMap").text, "样本行会");
  assert.equal(labelOf(nearTeam.items[0],
    "playerLevel").text, "2转82级");
  assert.equal(nearTeam.missingGuildName, 0);

  const online = dataFor(3);
  // tab3 表头读 Text1 (旧怪癖, 同附近玩家)
  assert.deepEqual(online.header, near.header);
  // 在线好友: 只留 online==1 且去重
  assert.deepEqual(online.items.map((i) => i.roleId), [401]);
  assert.equal(online.items[0].type, 1);
  assert.equal(online.missingGuildName, 1);
  assert.deepEqual(onlineFriendsFor(sampleFriends().friends)
    .map((f) => f.roleId), [401]);
});

test("空列表/未加载: 空提示/按钮组/开关如实呈现", () => {
  const empty = teamSkinData({ store: new TeamStore(),
    tabIndex: 0 });
  assert.equal(empty.items.length, 0);
  assert.equal(empty.emptyTipsVisible, true);
  assert.equal(empty.emptyTipsText, TEAM_TEXT.emptyTips[0]);
  // tab0 组常显, kick/exit 无队伍隐藏, addBtn 常显
  assert.deepEqual(empty.groups[0],
    { visible: true, buttons: { addBtn: true,
      kickBtn: false, exitBtn: false } });
  assert.equal(empty.autoTeam, null);
  assert.equal(empty.autoTeamSelected, false);
  for (const [tab, tip] of [[1, TEAM_TEXT.emptyTips[1]],
      [2, "当前附近没有队伍"], [3, "当前没有好友在线"]]) {
    const d = teamSkinData({ store: new TeamStore(),
      tabIndex: tab });
    assert.equal(d.emptyTipsText, tip);
    assert.equal(d.groups[tab].visible, false);
  }
  const noStore = teamSkinData({ tabIndex: 9 });
  assert.equal(noStore.tabIndex, 0); // 越界回退我的队伍
  assert.equal(noStore.loaded, false);
  assert.deepEqual(noStore.counts, [0, 0, 0, 0]);
});

test("签名: 数据/开关变化才变", () => {
  const a = dataFor(0);
  assert.equal(teamSkinSignature(a),
    teamSkinSignature(dataFor(0)));
  assert.notEqual(teamSkinSignature(a),
    teamSkinSignature(dataFor(1)));
  const store = sampleStore();
  store.autoTeam = 0;
  assert.notEqual(teamSkinSignature(a), teamSkinSignature(
    teamSkinData({ store, nearPlayerList,
      friendStore: sampleFriends(), tables, tabIndex: 0 })));
  assert.equal(teamSkinSignature(null), "none");
});

// 合成皮肤镜像真实 TeamViewSkin 结构 (id/visible 默认)
const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="TeamViewSkin" width="912" height="647" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
 <app:UIViewFrame id="dragDropUI" skinName="ViewBgWin7Skin"/>
 <e:TabBar id="tabBar" width="45" height="552" y="50" x="908" itemRendererSkinName="CommonTarBtnWinSkin2">
  <e:layout><e:VerticalLayout gap="-11"/></e:layout>
 </e:TabBar>
 <e:Image id="bg" source="com_bg_kuang_6_png"/>
 <e:Group width="861" height="560" x="25.34" y="56.68">
  <app:TeamViewPage id="page" width="862" height="488" skinName="TeamViewPageSkin"/>
  <e:Group id="teamGp_0">
   <e:Button id="kickBtn" label="踢出队伍" icon="t_zd_tichuduiwu" skinName="Btn9Skin"/>
   <e:Button id="exitBtn" label="退出退伍" icon="t_zd_tuichuduiwu" skinName="Btn9Skin"/>
   <e:Button id="addBtn" label="添  加" icon="t_zd_tianjia" skinName="Btn9Skin"/>
  </e:Group>
  <e:Group id="teamGp_1" visible="false">
   <e:Button id="operationBtn" label="操  作" icon="t_gx_caozuo" skinName="Btn9Skin"/>
  </e:Group>
  <e:Group id="teamGp_2" visible="false">
   <e:Button id="applyBtn" label="申请入队" icon="t_zd_shenqingrudui" skinName="Btn9Skin"/>
  </e:Group>
  <e:Group id="teamGp_3" visible="false">
   <e:Button id="inviteBtn" label="邀请入队" icon="t_zd_yaoqingrudui" skinName="Btn9Skin"/>
  </e:Group>
  <e:CheckBox id="autoTeamCB" label="" x="133" y="509" width="36" skinName="CheckBox2"/>
  <e:Label id="txt0" text="允许组队" x="34" y="518" size="22"/>
 </e:Group>
 <app:RuleTipsButton label="Button" x="22.36" y="569.65" ruleId="18"/>
</e:Skin>`;
const ITEM_SKINS = {
  ViewBgWin7Skin: `<e:Skin class="ViewBgWin7Skin" width="912" height="647" xmlns:e="http://ns.egret.com/eui">
    <e:Group><e:Label id="txt_name" size="24" top="17" horizontalCenter="0"/></e:Group></e:Skin>`,
  TeamViewPageSkin: `<e:Skin class="TeamViewPageSkin" width="862" height="484.67" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
    <e:Group id="gHeader" width="862" height="42">
     <app:TeamHeaderView id="header" width="862" height="42" skinName="TeamHederSkin"/>
    </e:Group>
    <e:Group id="gp" width="855" height="443" x="1" y="41">
     <e:Scroller id="scroller" width="855" height="440" scrollPolicyH="off">
      <e:List id="gList" itemRendererSkinName="TeamCommonItemSkin"/>
     </e:Scroller>
     <e:Label id="noListTipsLb" text="当前未添加玩家成为好友" size="24"/>
    </e:Group></e:Skin>`,
  TeamHederSkin: `<e:Skin class="TeamHederSkin" width="862" height="42" xmlns:e="http://ns.egret.com/eui">
    <e:Group id="gHeader0" width="862" height="42">
     <e:Label id="txt0" text="" size="22"/><e:Label id="txt1" text="" size="22"/>
     <e:Label id="txt2" text="" size="22"/><e:Label id="txt3" text="" size="22"/>
    </e:Group></e:Skin>`,
  TeamCommonItemSkin: `<e:Skin class="TeamCommonItemSkin" width="855" height="48" currentState="common" states="common" xmlns:e="http://ns.egret.com/eui">
    <e:Group id="gCommon" width="855" height="48" includeIn="common">
     <e:Image id="state_1" source="bg_quyu_1"/><e:Image id="state_2" source="bg_quyu_2"/>
     <e:Image id="selectedBg" source="liebiaoxuanzhong"/>
     <e:Label id="playerName" text="" size="22"/>
     <e:Label id="playerLevel" text="等级" size="22"/>
     <e:Label id="playerProfessionorNum" text="感觉你和功能" size="22"/>
     <e:Label id="playerGuildorMap" text="干了拿过来" size="22"/>
     <e:Image id="captainImg" source="team_duizhang"/>
    </e:Group></e:Skin>`,
  CommonTarBtnWinSkin2: `<e:Skin class="CommonTarBtnWinSkin2" states="up,down" width="39" height="111" xmlns:e="http://ns.egret.com/eui">
    <e:Image id="txtIcon1" width="39" height="111" visible.up="false" source="hc_tab_hc1"/>
    <e:Image id="txtIcon2" width="39" height="111" visible.down="false" source="hc_tab_hc2"/></e:Skin>`,
  Btn9Skin: `<e:Skin class="Btn9Skin" states="up,down" xmlns:e="http://ns.egret.com/eui">
    <e:Image source="tips_btn" source.down="tips_btn1"/>
    <e:Label id="labelDisplay" text="button" size="18"/></e:Skin>`,
  CheckBox2: `<e:Skin class="CheckBox2" states="up,down,disabled" currentState="up" width="37" height="36" xmlns:e="http://ns.egret.com/eui">
    <e:Group height="50" width="50"/>
    <e:Image id="iconDisplay" source.up="com_gou_1" source.down="com_gou_2"/></e:Skin>`,
};
const skinFor = (name) => ITEM_SKINS[name]
  ? parseExmlSkin(ITEM_SKINS[name]) : null;
const RES = parseResIndex({ resources: [
  "t_zd_wddw1", "t_zd_wddw2", "t_zd_fjwj1", "t_zd_fjwj2",
  "t_zd_fjdw1", "t_zd_fjdw2", "t_zd_zxhy1", "t_zd_zxhy2",
  "bg_quyu_1", "bg_quyu_2", "liebiaoxuanzhong",
  "team_duizhang", "tips_btn", "com_gou_1", "com_gou_2",
  "com_bg_kuang_6_png",
].map((name) => ({ name, type: "image", url: `${name}.png` })) });
const build = (data) => {
  const list = buildDrawList(parseExmlSkin(SKIN), {
    resIndex: RES, skinFor, listItemsFor: teamListItemsFor(data),
  });
  const stats = applyTeamSkinData(list, data, { resIndex: RES });
  return { list, stats };
};
const find = (list, id, nth = 0) =>
  list.items.filter((i) => i.id === id)[nth];

test("清单赋值: 标题/页签/表头/队长/按钮组/开关/label传播", () => {
  const { list, stats } = build(dataFor(0,
    { selectedRoleId: 103 }));
  assert.equal(stats.tabItems, 4);
  assert.equal(stats.teamItems, 3);
  assert.equal(stats.titleAssigned, true);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.confirmTeamHostMissing, true);
  assert.equal(find(list, "txt_name").label.text, "组队");
  assert.deepEqual(list.items.filter((i) => i.id === "txtIcon1")
    .map((i) => i.image.source),
    ["t_zd_wddw1", "t_zd_fjwj1", "t_zd_fjdw1", "t_zd_zxhy1"]);
  assert.equal(stats.sourceMissing, 0);
  // 表头 txt0..3 与底部 txt0 同 id 按子树区分
  assert.deepEqual([0, 1, 2, 3].map((i) =>
    list.items.filter((x) => x.id === `txt${i}`)[0].label.text),
    ["角色名", "等级", "职业", "所在地图"]);
  assert.equal(list.items.filter((x) => x.id === "txt0")
    .at(-1).label.text, "允许组队");
  // 队长图只在首项, 选中底只在选中项
  assert.deepEqual(list.items.filter((i) => i.id === "captainImg")
    .map((i) => i.visible), [true, false, false]);
  assert.deepEqual(list.items.filter((i) => i.id === "selectedBg")
    .map((i) => i.visible), [false, true, false]);
  assert.deepEqual(list.items.filter((i) => i.id === "playerName")
    .map((i) => i.label.textColor),
    ["0xe50000", "0xeee104", "0x807b73"]);
  assert.equal(find(list, "noListTipsLb").visible, false);
  assert.equal(find(list, "teamGp_0").visible, true);
  assert.equal(find(list, "teamGp_1").visible, false);
  assert.equal(find(list, "kickBtn").visible, true);
  // autoTeam=1 勾选 com_gou_2
  const autoCB = find(list, "autoTeamCB");
  assert.equal(autoCB.runtimeData.selected, true);
  const icon = list.items.find((i) => i.id === "iconDisplay"
    && i.path.startsWith(`${autoCB.path}@`));
  assert.equal(icon.image.source, "com_gou_2");
  // RuleTipsButton 无 id 默认可见 ruleId=18
  const rule = list.items.find((i) => i.tag === "RuleTipsButton");
  assert.equal(rule.visible, true);
  assert.equal(rule.runtimeData.ruleId, 18);
  // 按钮 label 传播 (exitBtn 皮肤错别字照旧)
  const exitBtn = find(list, "exitBtn");
  const display = list.items.find((i) => i.id === "labelDisplay"
    && i.path.startsWith(`${exitBtn.path}@`));
  assert.equal(display.label.text, "退出退伍");
});

test("清单赋值: 空队伍提示/kick隐藏/未勾选/附近队伍字段", () => {
  const empty = build(teamSkinData({
    store: new TeamStore(), tabIndex: 0 }));
  assert.equal(empty.stats.teamItems, 0);
  assert.equal(find(empty.list, "noListTipsLb").visible, true);
  assert.equal(find(empty.list, "noListTipsLb").label.text,
    "您现在还没有队伍");
  assert.equal(find(empty.list, "kickBtn").visible, false);
  assert.equal(find(empty.list, "exitBtn").visible, false);
  assert.equal(find(empty.list, "addBtn").visible, true);
  const autoCB = find(empty.list, "autoTeamCB");
  const icon = empty.list.items.find(
    (i) => i.id === "iconDisplay"
      && i.path.startsWith(`${autoCB.path}@`));
  assert.equal(icon.image.source, "com_gou_1");

  const nearTeam = build(dataFor(2));
  assert.equal(find(nearTeam.list, "teamGp_2").visible, true);
  assert.deepEqual(nearTeam.list.items
    .filter((i) => i.id === "playerProfessionorNum")
    .map((i) => i.label.text), ["3", "1"]);
  assert.deepEqual(nearTeam.list.items
    .filter((i) => i.id === "captainImg")
    .map((i) => i.visible), [false, false]);

  const near = build(dataFor(1));
  assert.equal(near.stats.missingGuildName, 2);
  assert.deepEqual(near.list.items
    .filter((i) => i.id === "playerGuildorMap")
    .map((i) => i.label.text), ["", ""]);
});
