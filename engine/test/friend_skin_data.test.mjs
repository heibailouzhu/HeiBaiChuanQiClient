// 好友面板 1:1 数据赋值测试: 合成 Store/皮肤镜像
// 真实结构 (FriendViewSkin/FriendViewPageSkin/
// FriendHederSkin/FriendCommonItemSkin/
// CommonTarBtnWinSkin2 的 id 与 visible 默认与真实
// 皮肤一致), 真实资源核对走 tools/check_skin_view
// .mjs friend=sample[0-5|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { FriendStore } from "../src/friend.mjs";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  friendSkinData, friendListItemsFor, applyFriendSkinData,
  friendSkinSignature, friendLevelText, friendReportText,
  friendReportTimerText, FRIEND_COLOR, FRIEND_TEXT,
} from "../src/friend_skin_data.mjs";

const person = (roleId, nickName, extra = {}) => ({
  roleId, nickName, profession: 1, level: 80, icon: 0,
  sex: 0, color: 0, turn: 0, online: 1, guild: "样本行会",
  time: 0, superLv: 0, ...extra });
const sampleStore = () => {
  const store = new FriendStore();
  store.friends = [
    person(101, "好友甲", { type: 1 }),
    person(102, "好友乙", { type: 1, profession: 2, sex: 1,
      level: 75, online: 0, guild: "" }),
    person(103, "好友丙", { type: 1, profession: 3,
      level: 84, turn: 5 }),
  ];
  store.concernList = [
    person(201, "关注甲", { type: 3, color: 2 }),
    person(202, "关注乙", { type: 3, color: 0, online: 0 }),
  ];
  store.blackList = [person(301, "黑名单甲", { type: 2 })];
  store.applications = [
    { roleId: 401, nickName: "申请甲", level: 72,
      profession: 2, sex: 1, superLv: 0, type: 6 },
  ];
  store.reportList = [
    { roleId: 501, nickName: "仇人甲", time: 0,
      sceneID: 7, killType: 0, type: 5 },
    { roleId: 502, nickName: "仇人乙", time: 0,
      sceneID: 7, killType: 1, type: 5 },
    { roleId: 0, nickName: "样本BOSS", time: 0,
      sceneID: 999, killType: 0, type: 5 },
  ];
  store.loadedTypes = new Set([1, 2, 3]);
  store.reportLoaded = true;
  return store;
};
const nearList = [
  person(601, "附近甲", { type: 4 }),
  person(602, "附近乙", { type: 4, profession: 3, sex: 1,
    level: 77, guild: "" }),
];
const tables = { sceneRow: (id) => id === 7
  ? { sceneid: 7, scencename: "样本场景" } : null };
const NOW = new Date(2026, 11, 27, 5, 6, 7).getTime();
const dataFor = (tabIndex, extra = {}) => friendSkinData({
  store: sampleStore(), nearList, tables, tabIndex,
  now: NOW, ...extra });
const labelOf = (item, id) =>
  item.labels.find((l) => l.id === id);

test("好友页: 标题/页签图标/数量组/按钮组/项字段与在线色", () => {
  const data = dataFor(0, { selectedRoleId: 103 });
  assert.equal(data.title, "关系");
  assert.deepEqual(data.counts, [3, 2, 2, 1, 1, 3]);
  assert.deepEqual(data.tabs.map((t) => t.icon1),
    ["t_gxyq_hy1", "t_gxyq_fj1", "t_gxyq_gz1",
     "t_gxyq_hmd1", "t_gxyq_qq1", "t_gxyq_zb1"]);
  assert.deepEqual(data.tabs.map((t) => t.selected),
    [true, false, false, false, false, false]);
  assert.equal(data.friendNumText, "好友数量:3/99");
  assert.equal(data.onlineNumText, "在线好友:2");
  assert.equal(data.emptyTipsVisible, false);
  assert.equal(data.ruleId, 10);
  assert.deepEqual(data.groups.map((g) => g.visible),
    [true, false, false, false, false, false]);
  assert.deepEqual(data.groups[0].buttons,
    { addBtn: true, operationBtn: true });
  const [a, b, c] = data.items;
  assert.equal(labelOf(a, "playerName").text, "好友甲");
  assert.equal(labelOf(a, "playerLevel").text, "80");
  assert.equal(labelOf(a, "playerProfession").text, "战士");
  assert.equal(labelOf(a, "playerGuild").text, "样本行会");
  assert.equal(labelOf(a, "playerName").color,
    FRIEND_COLOR.online);
  assert.equal(labelOf(b, "playerName").color,
    FRIEND_COLOR.offline);
  assert.equal(labelOf(b, "playerGuild").text, "");
  // 选中项: 选中色 (转生等级文案)
  assert.equal(labelOf(c, "playerLevel").text, "5转84级");
  assert.equal(labelOf(c, "playerName").color,
    FRIEND_COLOR.selected);
  assert.equal(c.selected, true);
  // 斑马底: 偶数下标显 state_2, 奇数显 state_1
  assert.deepEqual(data.items.map((i) => i.zebra.oddVisible),
    [false, true, false]);
  assert.equal(a.selectedBgId, "selectedBg");
});

test("关注/黑名单/附近/申请页: gp 映射与字段怪癖", () => {
  const concern = dataFor(2);
  assert.equal(concern.friendNumText, "好友数量:2/99");
  assert.equal(concern.onlineNumText, "在线好友:1");
  assert.deepEqual(concern.groups[2].buttons,
    { addConcernBtn: true, setColorBtn: true,
      delConcernBtn: true });
  assert.equal(concern.items[0].gp, 3);
  assert.equal(concern.items[0].colorBgSource, "szys_2");
  assert.equal(concern.items[1].colorBgSource, "");
  assert.equal(labelOf(concern.items[1],
    "concern_playerName").color, FRIEND_COLOR.offline);
  assert.equal(concern.items[0].selectedBgId, "selectedBg1");

  const black = dataFor(3);
  assert.equal(black.items[0].gp, 2);
  assert.equal(labelOf(black.items[0],
    "black_playerName").text, "黑名单甲");
  assert.equal(black.numGrpVisible, false);
  assert.equal(black.friendNumText, null);
  // setFunBtns 重复 2==e 怪癖: 黑名单组走 else,
  // 有条目才显, 组内按钮旧不碰 (buttons 空)
  assert.deepEqual(black.groups[3],
    { visible: true, buttons: {} });

  const near = dataFor(1);
  assert.equal(near.items[0].gp, 4);
  assert.equal(labelOf(near.items[1], "near_playerSex").text,
    "女");
  assert.equal(labelOf(near.items[1],
    "near_playerProfession").text, "道士");
  // 附近旧不按在线改色
  assert.equal(labelOf(near.items[0], "near_playerName").color,
    FRIEND_COLOR.online);

  const apply = dataFor(4);
  assert.equal(apply.items[0].gp, 1); // type6 映射 gp_1
  // 申请 playerGuild 填性别 (旧怪癖)
  assert.equal(labelOf(apply.items[0], "playerGuild").text,
    "女");
  assert.deepEqual(apply.groups[4],
    { visible: true, buttons: {} });
});

test("仇人页: 两 killType 文案/缺场景行/timer 取当前时间", () => {
  const report = dataFor(5);
  assert.equal(report.items[0].gp, 5);
  assert.equal(labelOf(report.items[0],
    "report_playerName").text,
    "你被【玩家】仇人甲在【样本场景】击败了！");
  assert.equal(labelOf(report.items[1],
    "report_playerName").text,
    "你在样本场景击败了仇人乙！");
  // 缺场景行: 文案空串 + 计数显形
  assert.equal(labelOf(report.items[2],
    "report_playerName").text, "");
  assert.equal(report.missingScene, 1);
  // format_2 忽略条目 time 取 now (旧怪癖)
  assert.equal(labelOf(report.items[0], "report_timer").text,
    "2026-12-27 05:06:07");
  assert.equal(friendReportTimerText(NOW),
    "2026-12-27 05:06:07");
  assert.equal(friendReportText(
    { roleId: 0, nickName: "B", killType: 0 }, "场景"),
    "你被【BOSS】B在【场景】击败了！");
  assert.equal(friendReportText(
    { roleId: 1, nickName: "B", killType: 9 }, "场景"), "");
  assert.equal(friendLevelText({ turn: null, level: 9 }), "9");
});

test("空列表/未加载: 空提示文案/按钮组/数量组如实呈现", () => {
  const empty = friendSkinData({ store: new FriendStore(),
    tabIndex: 0, now: NOW });
  assert.equal(empty.items.length, 0);
  assert.equal(empty.emptyTipsVisible, true);
  assert.equal(empty.emptyTipsText,
    FRIEND_TEXT.emptyTips[0]);
  assert.equal(empty.friendNumText, "好友数量:0/99");
  // 好友页组常显, operationBtn 无好友隐藏
  assert.deepEqual(empty.groups[0].buttons,
    { addBtn: true, operationBtn: false });
  const emptyBlack = friendSkinData({
    store: new FriendStore(), tabIndex: 3, now: NOW });
  assert.equal(emptyBlack.emptyTipsText,
    "当前未添加玩家进入黑名单");
  // 黑名单空: 组隐藏 (else 分支 count>0 才显)
  assert.equal(emptyBlack.groups[3].visible, false);
  const noStore = friendSkinData({ tabIndex: 9, now: NOW });
  assert.equal(noStore.tabIndex, 0); // 越界回退好友页
  assert.equal(noStore.loaded, false);
  assert.deepEqual(noStore.counts, [0, 0, 0, 0, 0, 0]);
});

test("签名: 数据变化才变, report_timer 不进签名", () => {
  const a = dataFor(5);
  const b = friendSkinData({ store: sampleStore(), nearList,
    tables, tabIndex: 5, now: NOW + 60000 });
  assert.equal(friendSkinSignature(a), friendSkinSignature(b));
  const c = dataFor(0);
  assert.notEqual(friendSkinSignature(a),
    friendSkinSignature(c));
  assert.equal(friendSkinSignature(null), "none");
});

// 合成皮肤镜像真实 FriendViewSkin 结构 (id/visible 默认)
const headerGroup = (e, suffixes) =>
  `<e:Group id="gHeader${e}" width="862" height="42">`
  + suffixes.map((s) =>
    `<e:Label id="txt${e}${s}" text="" size="22"/>`).join("")
  + "</e:Group>";
const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="FriendViewSkin" width="912" height="646" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
 <app:UIViewFrame id="dragDropUI" skinName="ViewBgWin7Skin"/>
 <e:TabBar id="tabBar" x="908" y="50" itemRendererSkinName="CommonTarBtnWinSkin2">
  <e:layout><e:VerticalLayout gap="-15"/></e:layout>
 </e:TabBar>
 <e:Group width="873" height="567" x="19" y="51">
  <app:FriendViewPage id="page" width="862" skinName="FriendViewPageSkin" x="5.66" y="2"/>
  <e:Group id="firendGp_0" x="625" y="512">
   <e:Button id="addBtn" label="添  加" skinName="Btn9Skin"/>
   <e:Button id="operationBtn" label="操作" skinName="Btn9Skin"/>
  </e:Group>
  <e:Group id="firendGp_1" x="749" y="512">
   <e:Button id="operationBtn0" label="操  作" skinName="Btn9Skin"/>
  </e:Group>
  <e:Group id="firendGp_2" x="503" y="512">
   <e:Button id="setColorBtn" label="设置颜色" skinName="Btn9Skin"/>
   <e:Button id="delConcernBtn" label="取消关注" skinName="Btn9Skin"/>
   <e:Button id="addConcernBtn" label="添加关注" skinName="Btn9Skin"/>
  </e:Group>
  <e:Group id="firendGp_3" x="625" y="513">
   <e:Button id="addBlackBtn" label="添  加" skinName="Btn9Skin"/>
   <e:Button id="blackDelBtn" label="删  除" skinName="Btn9Skin"/>
  </e:Group>
  <e:Group id="firendGp_4">
   <e:Button id="allAcceptBtn" label="全部接受" skinName="Btn9Skin"/>
   <e:Button id="acceptBtn" label="接  受" skinName="Btn9Skin"/>
   <e:Button id="rejectBtn" label="拒  绝" skinName="Btn9Skin"/>
  </e:Group>
  <e:Group id="firendGp_5" x="746" y="513">
   <e:Button id="operationBtn5" label="操作" skinName="Btn9Skin"/>
  </e:Group>
 </e:Group>
 <app:RuleTipsButton id="ruleTipsButton" label="Button" x="60" y="574" ruleId="10" visible="false"/>
</e:Skin>`;
const gpSkin = (gp, inner) =>
  `<e:Group id="gp_${gp}" width="858" height="48">${inner}</e:Group>`;
const ITEM_SKINS = {
  ViewBgWin7Skin: `<e:Skin class="ViewBgWin7Skin" width="912" height="646" xmlns:e="http://ns.egret.com/eui">
    <e:Group><e:Label id="txt_name" size="24" top="17" horizontalCenter="0"/></e:Group></e:Skin>`,
  FriendViewPageSkin: `<e:Skin class="FriendViewPageSkin" width="862" height="565" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
    <e:Group id="gHeader" height="42" width="858">
     <app:FriendHeaderView id="header" height="42" skinName="FriendHederSkin" width="862"/>
    </e:Group>
    <e:Group id="gp" width="858" height="443" x="1" y="41">
     <e:Scroller id="scroller" width="858" height="440" scrollPolicyH="off">
      <e:List id="gList" itemRendererSkinName="FriendCommonItemSkin"/>
     </e:Scroller>
     <e:Label id="noListTipsLb" text="皮肤空提示" size="24"/>
    </e:Group>
    <e:Group id="friendNumGrp" x="40" y="523">
     <e:Label id="friendNumLab" text="好友数量:30/50" size="22"/>
     <e:Label id="onLineFriendLab" text="在线好友:5" size="22"/>
    </e:Group></e:Skin>`,
  FriendHederSkin: `<e:Skin class="FriendHederSkin" width="862" height="42" xmlns:e="http://ns.egret.com/eui">
    ${headerGroup(0, ["PlayerName", "Lv", "Job", "Guild"])}
    ${headerGroup(1, ["PlayerName", "Lv", "Job", "Sex", "Guild"])}
    ${headerGroup(2, ["PlayerName", "Lv", "Job", "ShowColor"])}
    ${headerGroup(3, ["PlayerName", "Lv"])}
    ${headerGroup(4, ["PlayerName", "Lv", "Job", "Sex"])}
    ${headerGroup(5, ["PlayerName", "Date"])}
    </e:Skin>`,
  FriendCommonItemSkin: `<e:Skin class="FriendCommonItemSkin" width="858" height="48" xmlns:e="http://ns.egret.com/eui">
    ${gpSkin(1, `<e:Image id="state_1" source="bg_quyu_1"/><e:Image id="state_2" source="bg_quyu_2"/>
      <e:Image id="selectedBg" source="liebiaoxuanzhong" visible="false"/>
      <e:Label id="playerName" text="" size="22"/><e:Label id="playerLevel" text="" size="22"/>
      <e:Label id="playerProfession" text="" size="22"/><e:Label id="playerGuild" text="" size="22"/>`)}
    ${gpSkin(2, `<e:Image id="black_state_1" source="bg_quyu_1"/><e:Image id="black_state_2" source="bg_quyu_2"/>
      <e:Image id="selectedBg2" source="liebiaoxuanzhong" visible="false"/>
      <e:Label id="black_playerName" text="" size="22"/><e:Label id="black_playerLevel" text="" size="22"/>`)}
    ${gpSkin(3, `<e:Image id="concern_state_1" source="bg_quyu_1"/><e:Image id="concern_state_2" source="bg_quyu_2"/>
      <e:Image id="selectedBg1" source="liebiaoxuanzhong" visible="false"/>
      <e:Label id="concern_playerName" text="" size="22"/><e:Label id="concern_playerLevel" text="" size="22"/>
      <e:Label id="concern_playerProfession" text="" size="22"/>
      <e:Image id="concern_colorBg" source="szys_1"/>`)}
    ${gpSkin(4, `<e:Image id="near_state_1" source="bg_quyu_1"/><e:Image id="near_state_2" source="bg_quyu_2"/>
      <e:Image id="selectedBg3" source="liebiaoxuanzhong" visible="false"/>
      <e:Label id="near_playerName" text="" size="22"/><e:Label id="near_playerLevel" text="" size="22"/>
      <e:Label id="near_playerProfession" text="" size="22"/><e:Label id="near_playerSex" text="" size="22"/>
      <e:Label id="near_playerGuild" text="" size="22"/>`)}
    ${gpSkin(5, `<e:Image id="report_state_1" source="bg_quyu_1"/><e:Image id="report_state_2" source="bg_quyu_2"/>
      <e:Image id="selectedBg0" source="liebiaoxuanzhong" visible="false"/>
      <e:Label id="report_playerName" text="" size="22"/><e:Label id="report_timer" text="" size="22"/>`)}
    </e:Skin>`,
  CommonTarBtnWinSkin2: `<e:Skin class="CommonTarBtnWinSkin2" states="up,down" width="39" height="111" xmlns:e="http://ns.egret.com/eui">
    <e:Image id="txtIcon1" width="39" height="111" visible.up="false" source="hc_tab_hc1"/>
    <e:Image id="txtIcon2" width="39" height="111" visible.down="false" source="hc_tab_hc2"/></e:Skin>`,
  Btn9Skin: `<e:Skin class="Btn9Skin" states="up,down" xmlns:e="http://ns.egret.com/eui">
    <e:Image source="tips_btn" source.down="tips_btn1"/>
    <e:Label id="labelDisplay" text="button" size="18"/></e:Skin>`,
};
const skinFor = (name) => ITEM_SKINS[name]
  ? parseExmlSkin(ITEM_SKINS[name]) : null;
const RES = parseResIndex({ resources: [
  "t_gxyq_hy1", "t_gxyq_hy2", "t_gxyq_fj1", "t_gxyq_fj2",
  "t_gxyq_gz1", "t_gxyq_gz2", "t_gxyq_hmd1", "t_gxyq_hmd2",
  "t_gxyq_qq1", "t_gxyq_qq2", "t_gxyq_zb1", "t_gxyq_zb2",
  "bg_quyu_1", "bg_quyu_2", "liebiaoxuanzhong",
  "szys_1", "szys_2", "tips_btn",
].map((name) => ({ name, type: "image", url: `${name}.png` })) });
const build = (data) => {
  const list = buildDrawList(parseExmlSkin(SKIN), {
    resIndex: RES, skinFor, listItemsFor: friendListItemsFor(data),
  });
  const stats = applyFriendSkinData(list, data, { resIndex: RES });
  return { list, stats };
};
const find = (list, id, nth = 0) =>
  list.items.filter((i) => i.id === id)[nth];

test("清单赋值: 标题/页签/表头/列表项 gp/按钮组/label传播", () => {
  const { list, stats } = build(dataFor(0,
    { selectedRoleId: 103 }));
  assert.equal(stats.tabItems, 6);
  assert.equal(stats.friendItems, 3);
  assert.equal(stats.titleAssigned, true);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(find(list, "txt_name").label.text, "关系");
  // 页签图标赋值 (down 态未切换, 选中显形 runtimeData)
  assert.deepEqual(list.items.filter((i) => i.id === "txtIcon1")
    .map((i) => i.image.source),
    ["t_gxyq_hy1", "t_gxyq_fj1", "t_gxyq_gz1",
     "t_gxyq_hmd1", "t_gxyq_qq1", "t_gxyq_zb1"]);
  assert.equal(stats.sourceMissing, 0);
  // 表头只显 gHeader0, 全组文案已赋值
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(
    (e) => find(list, `gHeader${e}`).visible),
    [true, false, false, false, false, false]);
  assert.equal(find(list, "txt0PlayerName").label.text, "角色名");
  assert.equal(find(list, "txt2ShowColor").label.text, "显示颜色");
  assert.equal(find(list, "txt5Date").label.text, "日期");
  // 列表项只显 gp_1, 选中底只在选中项
  assert.deepEqual(list.items.filter((i) => i.id === "gp_1")
    .map((i) => i.visible), [true, true, true]);
  assert.deepEqual(list.items.filter((i) => i.id === "gp_3")
    .map((i) => i.visible), [false, false, false]);
  assert.deepEqual(list.items.filter((i) => i.id === "selectedBg")
    .map((i) => i.visible), [false, false, true]);
  assert.deepEqual(list.items.filter((i) => i.id === "playerName")
    .map((i) => i.label.textColor),
    ["0xe5ddcf", "0x807b73", "0xeee104"]);
  // 空提示隐/数量组显/按钮组
  assert.equal(find(list, "noListTipsLb").visible, false);
  assert.equal(find(list, "friendNumLab").label.text,
    "好友数量:3/99");
  assert.equal(find(list, "firendGp_0").visible, true);
  assert.equal(find(list, "firendGp_3").visible, false);
  assert.equal(find(list, "operationBtn").visible, true);
  assert.equal(find(list, "ruleTipsButton").visible, false);
  assert.equal(find(list, "ruleTipsButton").runtimeData.ruleId,
    10);
  // 按钮 label 传播 labelDisplay
  const addBtn = find(list, "addBtn");
  const display = list.items.find((i) => i.id === "labelDisplay"
    && i.path.startsWith(`${addBtn.path}@`));
  assert.equal(display.label.text, "添  加");
});

test("清单赋值: 空列表提示显/关注颜色图/仇人缺场景计数", () => {
  const empty = build(friendSkinData({
    store: new FriendStore(), tabIndex: 0, now: NOW }));
  assert.equal(empty.stats.friendItems, 0);
  assert.equal(find(empty.list, "noListTipsLb").visible, true);
  assert.equal(find(empty.list, "noListTipsLb").label.text,
    "您现在还没有好友\n快去添加吧");
  assert.equal(find(empty.list, "operationBtn").visible, false);

  const concern = build(dataFor(2));
  assert.deepEqual(concern.list.items
    .filter((i) => i.id === "concern_colorBg")
    .map((i) => i.image.source), ["szys_2", ""]);
  assert.equal(find(concern.list, "gHeader2").visible, true);
  assert.equal(find(concern.list, "setColorBtn").visible, true);

  const report = build(dataFor(5));
  assert.equal(report.stats.missingScene, 1);
  assert.deepEqual(report.list.items
    .filter((i) => i.id === "report_playerName")
    .map((i) => i.label.text),
    ["你被【玩家】仇人甲在【样本场景】击败了！",
     "你在样本场景击败了仇人乙！", ""]);
});
