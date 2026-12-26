// 组队面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第二十步, 系统面板第四个, 仿
// friend_skin_data.mjs 范式): 把 TeamStore (+附近
// 玩家/在线好友/Scenes 配置) 按旧 view 赋值规则
// 喂给 buildDrawList 的 listItemsFor, 并对展开项/
// 页内子树做字段赋值。规则核旧 main.min.js 原文件
// TeamView/TeamViewPage/TeamHeaderView/
// TeamCommonItemView/CommonTabBarWin 与 Qskf:
// - TeamView.initUI: dragDropUI.setTitle(
//   language_System18「组队」), setText:
//   txt0=Language_Team_Text3「允许组队」(与表头
//   txt0 同 id, 赋值须按子树区分); open 缺省
//   tabBar.selectedIndex=0, 页签数据
//   ["t_zd_wddw","t_zd_fjwj","t_zd_fjdw",
//   "t_zd_zxhy"] (我的队伍/附近玩家/附近队伍/
//   在线好友), itemRenderer CommonTabBarWin
//   .dataChanged: txtIcon1=data+"1",
//   txtIcon2=data+"2" (选中 down 态 draw list 未
//   切换, 同好友层已知缺口, runtimeData.selected
//   显形)。RuleTipsButton 皮肤无 id/ruleId=18/
//   默认可见, 旧从不碰。
// - setOptShowHide(tab): teamGp_0..3 先全隐;
//   tab0 组常显, addBtn 显, kickBtn/exitBtn 显=
//   我的队伍条数>0 (exitBtn 皮肤 label「退出退伍」
//   错别字照旧); 其余 tab 组显=该页签条数>0,
//   组内按钮旧不碰保持皮肤默认显。计数
//   Qskf.getNumByTab 取四列表长。
// - updateTeamState: autoTeamCB.selected=
//   (myTeamState==1) (16/9; 未收到时皮肤默认
//   未选, 本层 autoTeam=null 同样未选并以 loaded/
//   autoTeam 显形区分); confirmTeamCB 旧代码
//   有引用但 TeamViewSkin 无此节点 (全皮肤目录
//   核实), 且 myTeamConfirmState 从未被赋值 --
//   本层只显形 confirmTeamHostMissing, 不造节点。
//   CheckBox selected 经 eui down 态换
//   iconDisplay com_gou_2/未选 com_gou_1
//   (CheckBox2 source.up/down)。
// - TeamViewPage.updateData(tab): 表头
//   header.setText(tab), TeamHeaderView.setText
//   读 Language_Team_Text<tab==3?1:tab>[0..3]
//   (在线好友页表头同附近玩家 Text1, 旧怪癖);
//   列表源 tab0 myTeamList (sort: 队长在前/在线
//   在前/等级降序)/1 nearPlayerList (sys26/44,
//   已剔除队伍成员)/2 nearTeamList (16/11)/
//   3 onlineFriendList (Qskf.setFriendList:
//   好友 online==1 且 roleId 去重); 空列表
//   noListTipsLb 显 + 四页签各自文案 (见
//   TEAM_TEXT.emptyTips), 非空隐藏。
// - TeamCommonItemView.dataChanged: type 由数据
//   构造处赋 (成员 0/在线好友 1/附近队伍 2/
//   附近玩家 FriendState.Near=4); playerName=
//   nickName, playerLevel=setLevelStyle (turn
//   空/0 只 level, 否则 turn+"转"+level+"级",
//   同好友层); type0: playerGuildorMap=
//   sceneName (Qskf 构造时 Scenes[sceneId]
//   .scencename, 缺行 undefined -> 本层空串+
//   missingScene 计数), 在线色 0xe5ddcf/离线
//   0x807b73, itemIndex==0 队长: captainImg 显
//   + 全字段红 0xe50000 (只认下标不认 leaderId,
//   排序保证队长在首; 队长不在表时首项亦红,
//   旧怪癖复刻), playerProfessionorNum=
//   language_Role_Name_<profession>; type2:
//   playerProfessionorNum=teamNum (数字赋文本),
//   playerGuildorMap=guildName; 其余 type
//   (1/4): 职业名 + guildName -- 但好友/附近
//   条目字段是 guild 不是 guildName, 旧读到
//   undefined 行会列恒空 (旧怪癖, 本层空串+
//   missingGuildName 计数, 不拿 guild 冒充);
//   非 type0 旧不按在线改色保持 0xe5ddcf;
//   斑马底 itemIndex 奇数 state_1/偶数 state_2;
//   选中 selectedBg 显 + 全字段 0xeee104 (旧
//   selected setter, 队长图不因选中隐藏)。
// - 按钮 label 为皮肤值经 eui Button label setter
//   同步 labelDisplay (同好友层); 按钮 icon 属性
//   Btn9Skin 无 iconDisplay, 旧不渲染, 本层不喂。
// 副作用不复刻 (交互层): 旧 open/切页签拉列表
// 发包、添加 (TeamAddView)/踢人/退队/申请/邀请/
// 操作菜单/允许组队与确认开关点击; 本层纯赋值
// 按 Store 现状呈现, 不改 Store 不发包。QQ 平台
// TeamQQItemSkin/blueImg 分支不复刻 (同好友层,
// 皮肤 EXML 声明 TeamCommonItemSkin); 主界面
// TeamMainView 小队条不在本步 (HUD 层)。
// 未核/不赋值: TabBar 选中 down 态、Scroller
// 滚动偏移、confirmTeamCB (皮肤无节点)。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数显形。
import { resolveSource } from "./exml.mjs";
import { sortTeamMembers } from "./team.mjs";

export const TEAM_TEXT = {
  title: "组队", // language_System18
  allowTeam: "允许组队", // Language_Team_Text3
  turn: "转", level: "级",
  // Language_Team_Text0/1/2; tab3 读 Text1 (旧怪癖)
  headers: [
    ["角色名", "等级", "职业", "所在地图"],
    ["角色名", "等级", "职业", "所属行会"],
    ["队长名", "等级", "成员人数", "队长行会"],
    ["角色名", "等级", "职业", "所属行会"],
  ],
  emptyTips: [
    "您现在还没有队伍", // language_Team_NoTeam_tips
    "附近没有其他玩家\n去别的地方看看吧", // NoNear
    "当前附近没有队伍", // NearNoTeamList
    "当前没有好友在线", // NoOnlineFriendList
  ],
};
export const TEAM_COLOR = {
  online: 0xe5ddcf, offline: 0x807b73,
  captain: 0xe50000, selected: 0xeee104,
};
// tab 下标 -> 页签图标基名/条目 type (旧构造处赋值)
export const TEAM_TABS = [
  { key: "myteam", icon: "t_zd_wddw", type: 0 },
  { key: "nearplayer", icon: "t_zd_fjwj", type: 4 },
  { key: "nearteam", icon: "t_zd_fjdw", type: 2 },
  { key: "onlinefriend", icon: "t_zd_zxhy", type: 1 },
];
const ROLE_NAME = { 0: "通用", 1: "战士", 2: "法师", 3: "道士" };
const hex = (n) => `0x${n.toString(16)}`;

// setLevelStyle (同好友层)
export function teamLevelText(entry) {
  return !entry.turn ? `${entry.level}`
    : `${entry.turn}${TEAM_TEXT.turn}${entry.level}`
      + TEAM_TEXT.level;
}
// Qskf.setFriendList: 在线好友 + roleId 去重
export function onlineFriendsFor(friends = []) {
  const seen = new Set(), out = [];
  for (const f of friends ?? []) {
    if (f.online !== 1 || seen.has(f.roleId)) continue;
    seen.add(f.roleId);
    out.push(f);
  }
  return out;
}

function itemFor(entry, index, { tabType, selectedRoleId,
                                 tables }) {
  const type = tabType;
  const selected = selectedRoleId != null
    && entry.roleId === selectedRoleId;
  const captain = type === 0 && index === 0;
  const online = entry.online === 1;
  // 文案色: 选中优先; type0 队长红/离线灰/在线;
  // 其余旧不改色保持 0xe5ddcf
  const color = selected ? TEAM_COLOR.selected
    : captain ? TEAM_COLOR.captain
    : type === 0 && !online ? TEAM_COLOR.offline
    : TEAM_COLOR.online;
  let professionOrNum = null, guildOrMap = null;
  let missingScene = false, missingGuildName = false;
  if (type === 0) {
    professionOrNum = ROLE_NAME[entry.profession] ?? null;
    guildOrMap = tables?.sceneRow(entry.sceneId)
      ?.scencename ?? entry.sceneName ?? "";
    missingScene = !guildOrMap;
  } else if (type === 2) {
    professionOrNum = `${entry.teamNum}`;
    guildOrMap = entry.guildName ?? "";
  } else {
    professionOrNum = ROLE_NAME[entry.profession] ?? null;
    // 旧读 guildName, 好友/附近条目只有 guild (怪癖)
    guildOrMap = entry.guildName ?? "";
    missingGuildName = entry.guildName == null;
  }
  const labels = [
    ["playerName", entry.nickName],
    ["playerLevel", teamLevelText(entry)],
    ["playerProfessionorNum", professionOrNum],
    ["playerGuildorMap", guildOrMap],
  ].map(([id, text]) => ({ id, text, color }));
  return {
    kind: "team", roleId: entry.roleId, index, type,
    selected, captain, online, labels,
    zebraOddVisible: index % 2 === 1,
    missingScene, missingGuildName,
  };
}

// store: TeamStore 形; nearPlayerList: 附近玩家
// (sys26/44); onlineFriendList 缺省由 friendStore
// .friends 按 setFriendList 规则派生; tables:
// ConfigTables 形 (sceneRow); tabIndex 0..3
// (旧 open 缺省 0); confirmTeam: 本地确认开关值
// (皮肤无节点, 只显形)。
export function teamSkinData({
  store = null, nearPlayerList = [],
  onlineFriendList = null, friendStore = null,
  tables = null, tabIndex = 0, selectedRoleId = null,
  confirmTeam = null,
} = {}) {
  const tab = TEAM_TABS[tabIndex] ? tabIndex : 0;
  const members = sortTeamMembers(
    store?.members ?? [], store?.leaderId ?? null);
  const lists = [
    members, nearPlayerList ?? [],
    store?.nearTeams ?? [],
    onlineFriendList
      ?? onlineFriendsFor(friendStore?.friends ?? []),
  ];
  const counts = lists.map((l) => l.length);
  const items = lists[tab].map((entry, index) => itemFor(
    entry, index, { tabType: TEAM_TABS[tab].type,
                    selectedRoleId, tables }));
  // setOptShowHide
  const groups = counts.map((count, i) => {
    if (i !== tab) return { visible: false, buttons: {} };
    if (tab === 0) return { visible: true, buttons: {
      addBtn: true, kickBtn: count > 0,
      exitBtn: count > 0 } };
    return { visible: count > 0, buttons: {} };
  });
  return {
    title: TEAM_TEXT.title,
    loaded: !!store?.loaded, nearLoaded: !!store?.nearLoaded,
    leaderId: store?.leaderId ?? null,
    tabIndex: tab, counts,
    tabs: TEAM_TABS.map((t, i) => ({
      kind: "tab", index: i, key: t.key,
      icon1: `${t.icon}1`, icon2: `${t.icon}2`,
      selected: i === tab })),
    items,
    header: TEAM_TEXT.headers[tab],
    emptyTipsVisible: items.length < 1,
    emptyTipsText: TEAM_TEXT.emptyTips[tab],
    groups,
    allowTeamText: TEAM_TEXT.allowTeam,
    autoTeam: store?.autoTeam ?? null,
    autoTeamSelected: store?.autoTeam === 1,
    confirmTeamSelected: confirmTeam === true
      || confirmTeam === 1,
    ruleId: 18,
    missingScene: items.filter((i) => i.missingScene).length,
    missingGuildName: items
      .filter((i) => i.missingGuildName).length,
  };
}

// 给 buildDrawList 的 listItemsFor: TabBar#tabBar 喂
// 四页签, List#gList 喂当前页签条目。
export function teamListItemsFor(data) {
  return (info) => {
    if (info.tag === "TabBar"
        && (info.attrs?.id === "tabBar"
          || info.itemRendererSkinName
            === "CommonTarBtnWinSkin2")) {
      return (data?.tabs ?? []).map((d) => ({ data: d }));
    }
    if (info.tag === "List"
        && (info.attrs?.id === "gList"
          || info.itemRendererSkinName
            === "TeamCommonItemSkin")) {
      return (data?.items ?? []).map((d) => ({ data: d }));
    }
    return null;
  };
}

const BUTTON_IDS = new Set(["kickBtn", "exitBtn", "addBtn",
  "operationBtn", "applyBtn", "inviteBtn"]);

// 把数据赋值到绘制清单 (原地改 label/image/visible
// 并加 runtimeData 标注), 最后按父链重算
// effectiveVisible。返回统计。
export function applyTeamSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    tabItems: 0, teamItems: 0,
    missingScene: data.missingScene ?? 0,
    missingGuildName: data.missingGuildName ?? 0,
    sourceHit: 0, sourceMissing: 0, hostMissing: [],
    titleAssigned: false,
    emptyTipsVisible: data.emptyTipsVisible,
    autoTeamSelected: data.autoTeamSelected,
    confirmTeamHostMissing: false,
  };
  const byPath = new Map(list.items.map((i) => [i.path, i]));
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label) item.label = { ...item.label, text };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item) return;
    item.visible = visible;
    item.runtimeData = { ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved = resolveSource(resIndex, source);
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
      if (resolved) stats.sourceHit++;
      else if (source !== "") stats.sourceMissing++;
    } else {
      item.image = { source, resolved: null, missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = { ...(item.runtimeData ?? {}), source };
  };
  const byId = (id) => list.items.find((i) => i.id === id) ?? null;
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id && (i.path.startsWith(`${host.path}@`)
      || i.path.startsWith(`${host.path}/`))) ?? null;

  // 标题 dragDropUI.setTitle(language_System18)
  const frame = byId("dragDropUI");
  if (!frame) stats.hostMissing.push("dragDropUI");
  else {
    frame.runtimeData = { ...(frame.runtimeData ?? {}),
      title: data.title };
    const txtName = childOf(frame, "txt_name");
    if (!txtName) stats.hostMissing.push("dragDropUI/txt_name");
    else { setLabel(txtName, data.title);
           stats.titleAssigned = true; }
  }

  // 表头 txt0..3 (TeamHederSkin 子树内, 与底部
  // 「允许组队」txt0 同 id 须按宿主区分)
  const header = byId("header");
  if (!header) stats.hostMissing.push("header");
  else data.header.forEach((text, i) => {
    const node = childOf(header, `txt${i}`);
    if (!node) stats.hostMissing.push(`header/txt${i}`);
    else setLabel(node, text);
  });

  // 空列表提示
  const tips = byId("noListTipsLb");
  if (!tips) stats.hostMissing.push("noListTipsLb");
  else {
    if (data.emptyTipsVisible) setLabel(tips, data.emptyTipsText);
    setVisible(tips, data.emptyTipsVisible);
  }

  // 底部按钮组 setOptShowHide
  data.groups.forEach((g, i) => {
    const node = byId(`teamGp_${i}`);
    if (!node) { stats.hostMissing.push(`teamGp_${i}`); return; }
    setVisible(node, g.visible);
    for (const [id, visible] of Object.entries(g.buttons)) {
      const btn = byId(id);
      if (!btn) stats.hostMissing.push(id);
      else setVisible(btn, visible);
    }
  });

  // 允许组队: txt0 (非表头子树) + autoTeamCB 选中态
  const allowLabel = list.items.find((i) => i.id === "txt0"
    && !(header && (i.path.startsWith(`${header.path}@`)
      || i.path.startsWith(`${header.path}/`)))) ?? null;
  if (!allowLabel) stats.hostMissing.push("txt0(允许组队)");
  else setLabel(allowLabel, data.allowTeamText);
  const autoCB = byId("autoTeamCB");
  if (!autoCB) stats.hostMissing.push("autoTeamCB");
  else {
    autoCB.runtimeData = { ...(autoCB.runtimeData ?? {}),
      selected: data.autoTeamSelected,
      autoTeam: data.autoTeam };
    setImage(childOf(autoCB, "iconDisplay"),
      data.autoTeamSelected ? "com_gou_2" : "com_gou_1");
  }
  // confirmTeamCB 皮肤无节点 (旧怪癖显形, 不造节点)
  const confirmCB = byId("confirmTeamCB");
  stats.confirmTeamHostMissing = !confirmCB;
  if (confirmCB) {
    confirmCB.runtimeData = { ...(confirmCB.runtimeData ?? {}),
      selected: data.confirmTeamSelected };
    setImage(childOf(confirmCB, "iconDisplay"),
      data.confirmTeamSelected ? "com_gou_2" : "com_gou_1");
  }
  // RuleTipsButton 无 id, 旧不碰 (默认可见 ruleId=18)
  const rule = list.items.find(
    (i) => i.tag === "RuleTipsButton") ?? null;
  if (rule) rule.runtimeData = { ...(rule.runtimeData ?? {}),
    ruleId: data.ruleId };

  // 展开项: 页签图标 / 列表项字段
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "tab") {
      stats.tabItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        selected: d.selected, tabKey: d.key };
      setImage(childOf(r, "txtIcon1"), d.icon1);
      setImage(childOf(r, "txtIcon2"), d.icon2);
      continue;
    }
    if (d.kind !== "team") continue;
    stats.teamItems++;
    r.runtimeData = { ...(r.runtimeData ?? {}),
      roleId: d.roleId, type: d.type,
      selected: d.selected, captain: d.captain,
      online: d.online };
    setVisible(childOf(r, "state_1"), d.zebraOddVisible);
    setVisible(childOf(r, "state_2"), !d.zebraOddVisible);
    setVisible(childOf(r, "selectedBg"), d.selected);
    setVisible(childOf(r, "captainImg"), d.captain);
    for (const { id, text, color } of d.labels) {
      const node = childOf(r, id);
      if (!node) { stats.hostMissing.push(`item/${id}`); continue; }
      setLabel(node, text, { textColor: hex(color) });
      if (node.label && text != null) {
        node.label = { ...node.label, textColor: hex(color) };
      }
    }
  }

  // Button label -> labelDisplay (只碰本视图按钮)
  for (const item of list.items) {
    if (item.tag !== "Button" || !BUTTON_IDS.has(item.id)
        || item.button?.label == null) continue;
    const display = childOf(item, "labelDisplay");
    if (display) setLabel(display, item.button.label);
  }

  // 按父链重算 effectiveVisible (清单为 DFS 序)
  const parentPathOf = (path) => {
    let p = path;
    while (p.includes("/")) {
      p = p.slice(0, p.lastIndexOf("/"));
      if (byPath.has(p)) return p;
      const at = p.lastIndexOf("@");
      if (at > p.lastIndexOf("/")) {
        const host = p.slice(0, at);
        if (byPath.has(host)) return host;
        p = host;
      }
    }
    return null;
  };
  for (const item of list.items) {
    const parentPath = parentPathOf(item.path);
    const parent = parentPath ? byPath.get(parentPath) : null;
    item.effectiveVisible = (parent
      ? parent.effectiveVisible : true) && item.visible;
  }
  return stats;
}

// 覆盖层重建签名: 只含影响绘制的数据面。
export function teamSkinSignature(data) {
  if (!data) return "none";
  return JSON.stringify({
    title: data.title, loaded: data.loaded,
    nearLoaded: data.nearLoaded, leaderId: data.leaderId,
    tabIndex: data.tabIndex, counts: data.counts,
    items: data.items.map((i) => [i.roleId, i.type,
      i.selected, i.captain, i.online,
      i.labels.map((l) => [l.id, l.text, l.color])]),
    header: data.header,
    emptyTipsVisible: data.emptyTipsVisible,
    groups: data.groups,
    autoTeam: data.autoTeam,
    autoTeamSelected: data.autoTeamSelected,
    confirmTeamSelected: data.confirmTeamSelected,
  });
}
