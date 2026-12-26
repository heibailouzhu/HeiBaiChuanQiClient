// 行会面板 1:1 数据赋值测试: 合成 Store/皮肤镜像
// 真实结构 (GuildInfoViewSkin/GuildTarBtnItemSkin/
// CommonTarBtnItemSkin1/GuildMemberItemViewSkin/
// GuildApplyItemViewSkin/GuildListItemViewSkin/
// GuildLogItemViewSkin 的 id 与 visible 默认与
// 真实皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs guild=sample[0-5|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { GuildStore } from "../src/guild.mjs";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  guildSkinData, guildListItemsFor, applyGuildSkinData,
  guildSkinSignature, guildLevelText, guildOfflineText,
  guildLogParams, guildRichPlain, GUILD_TEXT,
} from "../src/guild_skin_data.mjs";

const sampleStore = (guildJob = 4) => {
  const store = new GuildStore();
  store.infoLoaded = true;
  store.inGuild = true;
  store.info = {
    guildId: 900, guildName: "样本行会", guildLeader: "样本会长",
    guildNotice: "样本公告", guildLevel: 3, memberNum: 42,
    memberMaxNum: 100, guildMoney: 25000, memberDevote: 777,
    guildJob, guildSetIsApprove: 0, guildSetLv: 60,
  };
  store.members = [
    { roleId: 101, nickName: "样本会长", level: 84, turn: 5,
      job: 1, sex: 0, post: 4, devote: 18000, online: 1,
      loginTime: 0, superLv: 0 },
    { roleId: 102, nickName: "样本成员乙", level: 75, turn: 0,
      job: 2, sex: 1, post: 0, devote: 300, online: 0,
      loginTime: 7200, superLv: 0 },
    { roleId: 103, nickName: "样本长老丙", level: 80, turn: 2,
      job: 3, sex: 0, post: 2, devote: 9000, online: 1,
      loginTime: 0, superLv: 0 },
  ];
  store.applications = [
    { roleId: 201, roleName: "样本申请甲", level: 72, turn: 1,
      job: 2, sex: 1, superLv: 0 },
    { roleId: 202, roleName: "样本申请乙", level: 68, turn: 0,
      job: 3, sex: 0, superLv: 0 },
  ];
  store.guildList = [
    { guildName: "第一行会", guildId: 901, guildRankId: 1,
      guildLeader: "甲会长", guildLevel: 5, guildNumber: 90,
      guildMaxNum: 100, guildDemand: 0, addGuildLevel: 60,
      xuanzhanState: 0, isApply: false },
    { guildName: "样本行会", guildId: 900, guildRankId: 2,
      guildLeader: "样本会长", guildLevel: 3, guildNumber: 42,
      guildMaxNum: 100, guildDemand: 0, addGuildLevel: 60,
      xuanzhanState: 1, isApply: false },
    { guildName: "第三行会", guildId: 902, guildRankId: 3,
      guildLeader: "丙会长", guildLevel: 3, guildNumber: 30,
      guildMaxNum: 80, guildDemand: 1, addGuildLevel: 50,
      xuanzhanState: 1, isApply: false },
    { guildName: "第四行会", guildId: 903, guildRankId: 4,
      guildLeader: "丁会长", guildLevel: 2, guildNumber: 20,
      guildMaxNum: 60, guildDemand: 1, addGuildLevel: 40,
      xuanzhanState: 0, isApply: false },
    { guildName: "第五行会", guildId: 904, guildRankId: 5,
      guildLeader: "戊会长", guildLevel: 1, guildNumber: 10,
      guildMaxNum: 50, guildDemand: 1, addGuildLevel: 30,
      xuanzhanState: 0, isApply: false },
  ];
  store.builds = [
    { type: 1, level: 3 }, { type: 2, level: 5 },
    { type: 3, level: 2 },
  ];
  const base = Math.floor(new Date(2026, 11, 26, 12).getTime()
    / 1000);
  store.logs = [
    { logTime: base, logType: 2, name1: "样本成员乙", name2: "",
      par1: 0, par2: 0, index: 1 },
    { logTime: base - 3600, logType: 6, name1: "样本长老丙",
      name2: "", par1: 2, par2: 0, index: 0 },
    { logTime: base - 7200, logType: 99, name1: "未知", name2: "",
      par1: 0, par2: 0, index: 2 },
  ];
  store.redPos = { redType: 1, redIndex: 4, redState: 1 };
  return store;
};
// 真实表形: GuildBuildConfig[type][level].cost,
// GuildLogConfig[logType].logContent, buildMaxNum=5
const tables = {
  guildBuildRow: (type, level) =>
    level >= 1 && level <= 5
      ? { type, level, cost: (level - 1) * 10000 } : null,
  guildBuildMaxNum: () => 5,
  guildLogRow: (logType) => ({
    2: { id: 2, logContent: "{{name1}}|C:0xe5ddcf&T:加入了行会！|" },
    6: { id: 6,
      logContent: "{{name1}}|C:0xe5ddcf&T:被任命为|{{offcial}}|C:0xe5ddcf&T:！|" },
  })[logType] ?? null,
};
const dataFor = (tabIndex, extra = {}) => guildSkinData({
  store: sampleStore(), tables, tabIndex, myDevote: 12345,
  ...extra });
const labelOf = (item, id) =>
  item.labels.find((l) => l.id === id);

test("信息页: 标题/页签/红点/信息字段/职位色/按钮显隐", () => {
  const data = dataFor(0);
  assert.equal(data.title, "行会");
  assert.deepEqual(data.groups,
    [true, false, false, false, false, false]);
  assert.deepEqual(data.optTabs.map((t) => t.name),
    GUILD_TEXT.optTabs);
  // findPageIndex: redIndex=4 -> 页签下标 3 红点值 1
  assert.deepEqual(data.optTabs.map((t) => t.red),
    [0, 0, 0, 1, 0, 0]);
  assert.equal(data.infoLabels.guildNameLb, "样本行会");
  assert.equal(data.infoLabels.guildLevelLb, "3级");
  assert.equal(data.infoLabels.guildMoneyLb, "25000");
  assert.equal(data.infoLabels.guildMermerNumLb, "42/100");
  assert.equal(data.infoLabels.memberNumLb, "42/100");
  assert.equal(data.infoLabels.guildMyPostLb, "会长");
  assert.equal(data.infoLabels.postColor, "0xf1ed02");
  assert.equal(data.infoLabels.noiceLb, "样本公告");
  assert.deepEqual(data.buttonVisible, {
    editGuildNoticeBtn: true, mgrHallLvBtn: true,
    lgfLvBtn: true, assemblyHallLvBtn: true,
    allRejectBtn: true, allagreeBtn: true, setBtn: true });
  assert.equal(data.devoteAssigned, true);
  // 商店商品项未核不赋值显形
  assert.equal(data.shopAssigned, false);
  assert.deepEqual(data.shopItems, []);
});

test("职位门槛: 长老 edit 隐三钮显, 成员/精英全隐, info 空不赋值", () => {
  const elder = guildSkinData({
    store: sampleStore(2), tables, tabIndex: 3 });
  assert.equal(elder.buttonVisible.editGuildNoticeBtn, false);
  assert.equal(elder.buttonVisible.mgrHallLvBtn, false);
  assert.equal(elder.buttonVisible.allagreeBtn, true);
  assert.equal(elder.applications[0].buttonsVisible, true);
  const elite = guildSkinData({
    store: sampleStore(1), tables, tabIndex: 3 });
  assert.equal(elder.infoLabels.guildMyPostLb, "长老");
  assert.deepEqual(Object.values(elite.buttonVisible),
    [false, false, false, false, false, false, false]);
  assert.equal(elite.applications[0].buttonsVisible, false);
  const empty = guildSkinData({ store: new GuildStore() });
  assert.equal(empty.infoLabels, null);
  assert.equal(empty.buttonVisible, null);
  assert.equal(empty.devoteAssigned, false);
  assert.equal(empty.missingBuilds, 3);
  assert.deepEqual(empty.counts,
    { members: 0, applications: 0, guilds: 0, logs: 0 });
});

test("建筑页: 位置取/下一级 cost/满级取本级/进度值/缺行计数", () => {
  const data = dataFor(1);
  // e[0] 3级 -> 下一级 4 cost 30000; e[1] 5级满 -> 本级
  // cost 40000; e[2] 2级 -> 3 cost 20000
  assert.deepEqual(data.builds.map((b) => b.cost),
    [30000, 40000, 20000]);
  assert.deepEqual(data.builds.map((b) => b.levelText),
    ["3级", "5级", "2级"]);
  assert.deepEqual(data.builds.map((b) => b.maximum),
    [30000, 40000, 20000]);
  assert.deepEqual(data.builds.map((b) => b.value),
    [25000, 25000, 25000]);
  assert.equal(data.missingBuildConf, 0);
  const noConf = guildSkinData({ store: sampleStore() });
  assert.equal(noConf.missingBuildConf, 3);
  assert.deepEqual(noConf.builds.map((b) => b.cost),
    [null, null, null]);
  // 日志: 模板替换/原始序斑马/未知类型缺行
  assert.equal(labelOf(data.logs[0], "logInfoLb").text
    .endsWith("[样本成员乙]加入了行会！"), true);
  assert.equal(data.logs[0].imgBgSource, "bg_quyu_2"); // index1
  assert.equal(data.logs[1].imgBgSource, "bg_quyu_1"); // index0
  assert.equal(labelOf(data.logs[1], "logInfoLb").text
    .endsWith("[样本长老丙]被任命为长老！"), true);
  assert.equal(data.logs[2].missingConf, true);
  assert.equal(labelOf(data.logs[2], "logInfoLb").text, null);
  assert.equal(data.missingLogConf, 1);
  // offcial/offical 拼写按 logType 分
  assert.equal(guildLogParams({ logType: 6, name1: "甲", par1: 2 })
    .offcial, "长老");
  assert.equal(guildLogParams({ logType: 14, name1: "甲", par1: 1 })
    .offical, "精英");
});

test("成员/申请项: 性别职业/等级恒带级/在线色/离线公式/选中反转", () => {
  const data = dataFor(2, { selectedRoleId: 103 });
  const [leader, offline, elder] = data.members;
  assert.equal(labelOf(leader, "rolePrensionLb").text, "男战士");
  assert.equal(labelOf(leader, "roleLevelLb").text, "5转84级");
  assert.equal(labelOf(leader, "job").text, "会长");
  assert.equal(labelOf(leader, "job").color, "0xf1ed02");
  assert.equal(labelOf(leader, "onlineLb").text, "在线");
  assert.equal(labelOf(leader, "onlineLb").color, "0x28ee01");
  assert.equal(leader.bgVisible, true);
  assert.equal(labelOf(offline, "rolePrensionLb").text, "女法师");
  assert.equal(labelOf(offline, "roleLevelLb").text, "75级");
  // format_4(loginTime*1000): 7200 -> 2小时前
  assert.equal(labelOf(offline, "onlineLb").text, "2小时前");
  assert.equal(guildOfflineText(1800), "30分钟前");
  assert.equal(guildOfflineText(172800), "2天前");
  // 选中项 bg 隐露 selectedBg (setSelected 反转)
  assert.equal(elder.selected, true);
  assert.equal(elder.bgVisible, false);
  assert.equal(guildLevelText({ turn: 0, level: 9 }), "9级");
  const app = data.applications[0];
  assert.equal(labelOf(app, "roleNameLb").text, "样本申请甲");
  assert.equal(labelOf(app, "roleLevelLb").text, "1转72级");
  assert.deepEqual(app.buttonLabels,
    { rejectBtn: "拒绝", agreeBtn: "同意" });
  assert.deepEqual(guildRichPlain("|C:0x0fee27&T:精英|"),
    { text: "精英", color: "0x0fee27" });
});

test("行会列表项: 排名图标/宣战/自己行会与成员职位全隐", () => {
  const data = dataFor(4);
  const [first, mine, war, fourth, fifth] = data.guilds;
  assert.equal(labelOf(first, "guildNameLb").text, "<第一行会>");
  assert.equal(first.levelIconSource, "guild_pm_1");
  assert.equal(first.levelIconVisible, true);
  assert.equal(first.rankLbVisible, false);
  assert.equal(first.fightVisible, true);
  assert.equal(first.xuanzhanVisible, false);
  assert.equal(labelOf(first, "rolePrensionLevelLb").text, "甲会长");
  assert.equal(labelOf(first, "guildMemberNumLb").text, "90/100");
  // 自己行会: 宣战中也不显
  assert.equal(mine.xuanzhanVisible, false);
  assert.equal(mine.fightVisible, false);
  assert.equal(war.xuanzhanVisible, true);
  assert.equal(war.fightVisible, false);
  assert.equal(fourth.rankLbVisible, true);
  assert.equal(labelOf(fourth, "rankLb").text, "4");
  assert.equal(fifth.levelIconVisible, false);
  // 职位成员 (0): 全部两隐; 精英 (1) 不受此限
  const common = guildSkinData({
    store: sampleStore(0), tables, tabIndex: 4 });
  assert.equal(common.guilds[0].fightVisible, false);
  assert.equal(common.guilds[2].xuanzhanVisible, false);
  const elite = guildSkinData({
    store: sampleStore(1), tables, tabIndex: 4 });
  assert.equal(elite.guilds[0].fightVisible, true);
  assert.equal(elite.guilds[2].xuanzhanVisible, true);
});

// ---- 皮肤镜像清单赋值 ----
const SKIN = `<e:Skin class="GuildInfoViewSkin" width="912" height="646" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
 <app:UIViewFrame id="dragDropUI" skinName="ViewBgWin7Skin"/>
 <e:TabBar id="tabBar" width="45" height="594" itemRendererSkinName="CommonTarBtnItemSkin1" visible="false"/>
 <e:TabBar id="optTab" height="556" itemRendererSkinName="GuildTarBtnItemSkin"/>
 <e:Group id="gp_0" width="694" height="560">
  <e:Label id="noiceLb" text="" size="22"/>
  <e:Label id="guildNameLb" text="冰雪无敌帮" size="22"/>
  <e:Label id="guildPresident" text="冰雪无敌" size="22"/>
  <e:Label id="guildLevelLb" text="1级" size="22"/>
  <e:Label id="guildMoneyLb" text="1000" size="22"/>
  <e:Label id="guildMyDevoteLb" text="50000" size="22"/>
  <e:Label id="guildMermerNumLb" text="50/100" size="22"/>
  <e:Label id="guildMyPostLb" text="副" size="22"/>
  <e:Button id="editGuildNoticeBtn" label="编辑公告" skinName="Btn9Skin"/>
  <e:Button id="devoteBtn" label="捐献物资" skinName="Btn9Skin"/>
  <app:RuleTipsButton id="ruleBtn" label="Button" ruleId="21"/>
 </e:Group>
 <e:Group id="gp_1" width="694" height="560" visible="false">
  ${Array.from({ length: 13 }, (_, i) =>
    `<e:Label id="txtBuild${i}" text="" size="18"/>`).join("")}
  <e:Label id="hallBuildLevelLb" text="" size="18"/>
  <e:Label id="hallNeedMoneyLb" text="" size="18"/>
  <e:ProgressBar id="hallBuildpb" width="195" height="22" value="50"/>
  <e:Button id="mgrHallLvBtn" label="" skinName="Btn9Skin"/>
  <e:Label id="liangongBuildLevelLb" text="" size="18"/>
  <e:Label id="lgfNeedMoneyLb" text="" size="18"/>
  <e:ProgressBar id="lgfBuildpb" width="195" height="22" value="50"/>
  <e:Button id="lgfLvBtn" label="" skinName="Btn9Skin"/>
  <e:Label id="assemblyHallLb" text="" size="18"/>
  <e:Label id="assNeedMoneyLb" text="" size="18"/>
  <e:ProgressBar id="assemblyHallBuildpb" width="195" height="22" value="50"/>
  <e:Button id="assemblyHallLvBtn" label="" skinName="Btn9Skin"/>
  <e:Scroller id="scroller_log" width="665" height="183">
   <e:List id="guildLogList" itemRendererSkinName="GuildLogItemViewSkin"/>
  </e:Scroller>
 </e:Group>
 <e:Group id="gp_2" width="694" height="560" visible="false">
  <e:Label id="txtInfo0" text="我的职位:" size="22"/>
  <e:Label id="txtInfo1" text="我的贡献：" size="22"/>
  <e:Label id="myDevoteLb" text="99999" size="22"/>
  <e:Label id="myPostLB" text="99999" size="22"/>
  <e:Button id="exitGuildBtn" label="" skinName="Btn9Skin"/>
  <e:Button id="optGuildBtn" label="" skinName="Btn9Skin"/>
  <e:Scroller id="scroller_member" width="685" height="478">
   <e:List id="memberList" itemRendererSkinName="GuildMemberItemViewSkin"/>
  </e:Scroller>
  <app:RuleTipsButton id="ruleBtn0" label="Button" ruleId="22"/>
 </e:Group>
 <e:Group id="gp_3" width="694" height="560" visible="false">
  <e:Label id="txtInfo2" text="成员数量：" size="22"/>
  <e:Label id="memberNumLb" text="50/100" size="22"/>
  <e:Button id="allRejectBtn" label="" skinName="Btn9Skin"/>
  <e:Button id="setBtn" label="" skinName="Btn9Skin"/>
  <e:Button id="allagreeBtn" label="" skinName="Btn9Skin"/>
  <e:Scroller id="scroller_app" width="685" height="481">
   <e:List id="memberAppList" itemRendererSkinName="GuildApplyItemViewSkin"/>
  </e:Scroller>
 </e:Group>
 <e:Group id="gp_4" width="694" height="560" visible="false">
  <e:Scroller id="scroller_guildList" width="685" height="544">
   <e:List id="guildList" itemRendererSkinName="GuildListItemViewSkin"/>
  </e:Scroller>
 </e:Group>
 <e:Group id="gp_5" width="694" height="560">
  <e:Scroller width="682" height="474">
   <e:List id="guildShopList" itemRendererSkinName="ShopItemViewSkin"/>
  </e:Scroller>
  <e:Label id="guildContributionLab" text="0" size="22"/>
  <app:RuleTipsButton label="Button" ruleId="17"/>
 </e:Group>
</e:Skin>`;
const ITEM_SKINS = {
  ViewBgWin7Skin: `<e:Skin class="ViewBgWin7Skin" width="912" height="647" xmlns:e="http://ns.egret.com/eui">
    <e:Group><e:Label id="txt_name" size="24"/></e:Group></e:Skin>`,
  CommonTarBtnItemSkin1: `<e:Skin class="CommonTarBtnItemSkin1" states="up,down" width="46" height="93" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
    <e:Label id="barText" text="" size="22"/>
    <app:RedDotControl id="redDot" width="20" height="20" visible="false"/></e:Skin>`,
  GuildTarBtnItemSkin: `<e:Skin class="GuildTarBtnItemSkin" states="down,up" width="147" height="59" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
    <e:Image id="select" includeIn="up" source="tab_01_2"/>
    <e:Image id="selected" includeIn="down" source="tab_01_1"/>
    <e:Label id="labelDisplay" text="" size="22"/>
    <app:RedDotControl id="redDot" width="20" height="20"/></e:Skin>`,
  GuildMemberItemViewSkin: `<e:Skin class="GuildMemberItemViewSkin" width="685" height="81" xmlns:e="http://ns.egret.com/eui">
    <e:Group id="gp" width="685" height="81">
     <e:Image id="selectedBg" source="guild_lbbg3"/>
     <e:Image id="bg" source="guild_lbbg2"/>
     <e:Label id="roleLevelLb" text="32级" size="20"/>
     <e:Label id="rolePrensionLb" text="女法师" size="20"/>
     <e:Label id="roleNameLb" text="冰雪真好玩" size="24"/>
     <e:Label id="txt0" text="贡献度:" size="20"/>
     <e:Label id="txt1" text="职位:" size="20"/>
     <e:Label id="job" text="成员" size="20"/>
     <e:Label id="txt2" text="上次在线:" size="20"/>
     <e:Label id="onlineLb" text="在线" size="20"/>
     <e:Label id="devoteLb" text="18000" size="20"/>
    </e:Group></e:Skin>`,
  GuildApplyItemViewSkin: `<e:Skin class="GuildApplyItemViewSkin" width="685" height="81" xmlns:e="http://ns.egret.com/eui">
    <e:Group id="gp" width="685" height="81">
     <e:Image id="bg0" source="guild_lbbg2"/>
     <e:Label id="roleNameLb" text="冰雪真好玩" size="22"/>
     <e:Label id="roleLevelLb" text="32级" size="20"/>
     <e:Label id="rolePrensionLb" text="女法师" size="20"/>
     <e:Button id="rejectBtn" label="" skinName="Btn9Skin"/>
     <e:Button id="agreeBtn" label="" skinName="Btn9Skin"/>
    </e:Group></e:Skin>`,
  GuildListItemViewSkin: `<e:Skin class="GuildListItemViewSkin" width="685" height="81" xmlns:e="http://ns.egret.com/eui">
    <e:Group id="gp" width="685" height="81">
     <e:Image id="bg" source="guild_lbbg2"/>
     <e:Label id="guildNameLb" text="" size="24"/>
     <e:Label id="guildLevelLb" text="" size="24"/>
     <e:Label id="rankLb" text="" size="30"/>
     <e:Label id="rolePrensionLevelLb" text="" size="20"/>
     <e:Label id="txt0" text="" size="20"/>
     <e:Label id="xuanzhanLb" text="" size="24"/>
     <e:Label id="txt1" text="" size="20"/>
     <e:Label id="txt2" text="" size="20"/>
     <e:Label id="roleLevelLb" text="" size="20"/>
     <e:Label id="guildMemberNumLb" text="" size="20"/>
     <e:Image id="levelIcon" source="guild_json.guild_pm_1"/>
     <e:Button id="fightBtn" label="" skinName="Btn9Skin"/>
    </e:Group></e:Skin>`,
  GuildLogItemViewSkin: `<e:Skin class="GuildLogItemViewSkin" width="665" height="32" xmlns:e="http://ns.egret.com/eui">
    <e:Image id="imgBg" source="bg_quyu_1"/>
    <e:Label id="logInfoLb" text="{data}" size="20"/></e:Skin>`,
  Btn9Skin: `<e:Skin class="Btn9Skin" states="up,down" xmlns:e="http://ns.egret.com/eui">
    <e:Image source="tips_btn" source.down="tips_btn1"/>
    <e:Label id="labelDisplay" text="button" size="18"/></e:Skin>`,
};
const skinFor = (name) => ITEM_SKINS[name]
  ? parseExmlSkin(ITEM_SKINS[name]) : null;
const RES = parseResIndex({ resources: [
  "tab_01_1", "tab_01_2", "guild_lbbg2", "guild_lbbg3",
  "guild_pm_1", "guild_pm_2", "guild_pm_3",
  "bg_quyu_1", "bg_quyu_2", "tips_btn",
].map((name) => ({ name, type: "image", url: `${name}.png` })) });
const build = (data) => {
  const list = buildDrawList(parseExmlSkin(SKIN), {
    resIndex: RES, skinFor, listItemsFor: guildListItemsFor(data),
  });
  const stats = applyGuildSkinData(list, data, { resIndex: RES });
  return { list, stats };
};
const find = (list, id, nth = 0) =>
  list.items.filter((i) => i.id === id)[nth];

test("清单赋值: 标题/页签/分组/信息/建筑/贡献/label传播", () => {
  const { list, stats } = build(dataFor(1));
  assert.equal(stats.tarItems, 1);
  assert.equal(stats.optTabItems, 6);
  assert.equal(stats.memberItems, 3);
  assert.equal(stats.applyItems, 2);
  assert.equal(stats.guildItems, 5);
  assert.equal(stats.logItems, 3);
  assert.equal(stats.titleAssigned, true);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(find(list, "txt_name").label.text, "行会");
  assert.equal(find(list, "barText").label.text, "行会");
  // optTab labelDisplay 与按钮 labelDisplay 同 id 按子树区分:
  // 前 6 个为页签
  assert.deepEqual(list.items.filter((i) => i.id === "labelDisplay")
    .slice(0, 6).map((i) => i.label.text), GUILD_TEXT.optTabs);
  // setCrrentGp(1): 只 gp_1 显 (皮肤默认 gp_5 同显被隐)
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((i) =>
    find(list, `gp_${i}`).visible),
    [false, true, false, false, false, false]);
  assert.equal(find(list, "guildNameLb").label.text, "样本行会");
  assert.equal(find(list, "guildMyPostLb").label.textColor,
    "0xf1ed02");
  assert.equal(find(list, "txtBuild12").label.text, "行会日志");
  assert.equal(find(list, "hallNeedMoneyLb").label.text, "30000");
  assert.equal(find(list, "hallBuildpb").runtimeData.maximum, 30000);
  assert.equal(find(list, "hallBuildpb").runtimeData.value, 25000);
  // 三处贡献同值
  for (const id of ["guildContributionLab", "guildMyDevoteLb",
    "myDevoteLb"]) {
    assert.equal(find(list, id).label.text, "12345");
  }
  // 按钮 label 传播: 升级钮旧赋值/捐献皮肤值/申请项内钮
  const mgr = find(list, "mgrHallLvBtn");
  assert.equal(list.items.find((i) => i.id === "labelDisplay"
    && i.path.startsWith(`${mgr.path}@`)).label.text, "升  级");
  const devote = find(list, "devoteBtn");
  assert.equal(list.items.find((i) => i.id === "labelDisplay"
    && i.path.startsWith(`${devote.path}@`)).label.text, "捐献物资");
  const reject = find(list, "rejectBtn");
  assert.equal(list.items.find((i) => i.id === "labelDisplay"
    && i.path.startsWith(`${reject.path}@`)).label.text, "拒绝");
  assert.equal(find(list, "ruleBtn").runtimeData.ruleId, 21);
  assert.equal(find(list, "ruleBtn0").runtimeData.ruleId, 22);
  // 日志斑马图赋值命中
  assert.deepEqual(list.items.filter((i) => i.id === "imgBg")
    .map((i) => i.image.source),
    ["bg_quyu_2", "bg_quyu_1", "bg_quyu_1"]);
  // 排名图标旧赋值不带图集前缀
  assert.deepEqual(list.items.filter((i) => i.id === "levelIcon")
    .map((i) => i.image.source),
    ["guild_pm_1", "guild_pm_2", "guild_pm_3",
     "guild_json.guild_pm_1", "guild_json.guild_pm_1"]);
  assert.equal(stats.sourceMissing, 0);
});

test("清单赋值: 空 Store 占位保留/签名稳定与变化", () => {
  const empty = build(guildSkinData({ store: new GuildStore() }));
  assert.equal(empty.stats.memberItems, 0);
  assert.equal(empty.stats.infoAssigned, false);
  // info 空旧不碰: 皮肤占位文案保留
  assert.equal(find(empty.list, "guildNameLb").label.text,
    "冰雪无敌帮");
  assert.equal(find(empty.list, "gp_0").visible, true);
  assert.equal(find(empty.list, "gp_5").visible, false);
  assert.equal(guildSkinSignature(null), "none");
  assert.equal(guildSkinSignature(dataFor(0)),
    guildSkinSignature(dataFor(0)));
  assert.notEqual(guildSkinSignature(dataFor(0)),
    guildSkinSignature(dataFor(1)));
  assert.notEqual(guildSkinSignature(dataFor(0)),
    guildSkinSignature(dataFor(0, { myDevote: 999 })));
});
