// 好友面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第十九步, 系统面板第三个, 仿
// mail_skin_data.mjs 范式): 把 FriendStore (+附近
// 列表/Scenes 配置) 按旧 view 赋值规则喂给
// buildDrawList 的 listItemsFor, 并对展开项/页内
// 子树做字段赋值。规则核旧 main.min.js 原文件:
// - FriendView.initUI: dragDropUI.setTitle(
//   language_System13「关系」); setText 空实现。
//   open: tabBar 数据 ["t_gxyq_hy","t_gxyq_fj",
//   "t_gxyq_gz","t_gxyq_hmd","t_gxyq_qq","t_gxyq_zb"]
//   (好友/附近/关注/黑名单/申请/仇人), itemRenderer
//   CommonTabBarWin.dataChanged: txtIcon1=data+"1",
//   txtIcon2=data+"2" (CommonTarBtnWinSkin2 states
//   up/down 控制两图与底图显隐, draw list 项皮肤
//   固定首状态 up, 选中项 down 态未切换 -- 已知
//   缺口, runtimeData.selected 显形); selectedIndex
//   缺省 0, page.updateData(tab), setFunBtns(tab)。
//   ruleTipsButton 皮肤 visible=false, 旧只改
//   ruleId=10+tab 从不打开。
// - setFunBtns(tab): 六组 firendGp_0..5 先全隐;
//   tab0 组显, addBtn 显, operationBtn 显=好友数>0;
//   tab2 组显, addConcernBtn 显, setColorBtn/
//   delConcernBtn 显=关注数>0; 其余 tab (含黑名单
//   tab3 -- 旧第三分支误写 2==e 与第二分支重复,
//   黑名单专属逻辑永不执行, 原文件核实) 组显=
//   该页签条数>0, 组内按钮旧不碰保持皮肤默认显。
//   计数 getListNumbyType 按 tab 取六列表长。
// - FriendViewPage.updateData(tab): setHead 只显
//   gHeader<tab>; friendNumGrp 仅 tab0/2 显,
//   friendNumLab=「好友数量」+":"+n+"/99" (关注页
//   亦用「好友数量」文案, 旧怪癖), onLineFriendLab
//   =「在线好友」+":"+在线数 (tab2 数关注在线);
//   列表源 tab0 friendsList/1 附近/2 concernList/
//   3 blackList/4 applyList/5 reportList; 空列表
//   noListTipsLb 显 + 六页签各自文案 (见
//   FRIEND_TEXT.emptyTips), 非空隐藏。
// - FriendHeaderView.setHeadTxt (init 时全六组):
//   txt{e}PlayerName=角色名, Lv=等级, Job=职业,
//   Guild=所属行会, Sex=性别, ShowColor=显示颜色,
//   Date=日期 (存在才赋值)。
// - FriendCommonItemView.dataChanged: setShowGp
//   (type) 只显 gp_<type> (type6 申请映射 gp_1);
//   type1 好友/6 申请共用 gp_1 字段 (申请的
//   playerGuild 填性别文案, 旧怪癖), 2 黑名单
//   gp_2, 3 关注 gp_3, 4 附近 gp_4, 5 仇人 gp_5。
//   等级 setLevelStyle: turn 空/0 只 level, 否则
//   turn+"转"+level+"级"; 职业 language_Role_
//   Name_<profession> (0通用/1战士/2法师/3道士),
//   性别 language_Role_Sex_<sex> (0男/1女);
//   关注 concern_colorBg.source=color==0?"":
//   "szys_"+color; 斑马底 itemIndex 奇数显
//   state_1 系、偶数显 state_2 系 (各 gp 前缀
//   不同); 在线色 0xe5ddcf / 离线色 0x807b73
//   (好友/关注/黑名单按 online, 附近/申请/仇人
//   旧不按在线改色, 保持 selected=false 写入的
//   0xe5ddcf); 选中 selectedBg 系显 + 文案色
//   0xeee104 (旧 selected setter; 取消选中后
//   关注/黑名单离线色被写成在线色的怪癖属交互
//   状态机, 本层无选中历史不复刻)。
// - 仇人项: report_playerName 富文本 (本层纯文本
//   剥 |C:&T:| 标记, 同邮件层口径): killType0
//   「你被【玩家/BOSS】<昵称>在【<场景>】击败了！」
//   (roleId0 为【BOSS】), killType1「你在<场景>
//   击败了<昵称>！」; 场景名 Scenes[sceneID].
//   scencename, 无场景行或 killType 其他值时
//   文案为空串 (旧 a="" 照赋); report_timer=
//   DateUtils.getFormatBySecond(time,TIME_FORMAT_2)
//   但 format_2 忽略入参取当前时间 (原文件核实,
//   旧怪癖复刻, now 可注入; 签名不含 timer 避免
//   每秒重建, 数据变化重建时刷新)。
// - 按钮 label 为皮肤值经 eui Button label setter
//   同步 labelDisplay (同邮件层)。
// 副作用不复刻 (交互层): 旧 open/切页签拉列表
// 发包、添加/删除/同意/拒绝/全部接受/设色/操作
// 菜单 (颜色菜单 szys_2/3/4, 其中 szys_4 在
// default.res.json 无此资源, 旧菜单选它图缺失)、
// 双击菜单; 本层纯赋值按 Store 现状呈现,
// 不改 Store 不发包。QQ 平台 FriendQQItemSkin 与
// blueImg 分支不复刻 (本服非 QQGame, 皮肤 EXML
// 声明 FriendCommonItemSkin)。
// 未核/不赋值: TabBar 选中 down 态、Scroller
// 滚动偏移、富文本颜色段。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数显形。
import { resolveSource } from "./exml.mjs";
import { FRIEND_STATE } from "./friend.mjs";

export const FRIEND_TEXT = {
  title: "关系", // language_System13
  friendNum: "好友数量", // language_Omission_txt84
  onlineNum: "在线好友", // language_Omission_txt85
  turn: "转", level: "级",
  header: { PlayerName: "角色名", Lv: "等级", Job: "职业",
    Guild: "所属行会", Sex: "性别", ShowColor: "显示颜色",
    Date: "日期" },
  emptyTips: [
    "您现在还没有好友\n快去添加吧", // NoGoodFriend
    "附近没有其他玩家\n去别的地方看看吧", // NoNear
    "您现在还没有关注别人\n快去添加吧！", // NoConcern
    "当前未添加玩家进入黑名单", // NoBlackList
    "当前无好友申请", // NoFriend_Apply
    "当前没有战报", // NoReport
  ],
};
export const FRIEND_COLOR = {
  online: 0xe5ddcf, offline: 0x807b73, selected: 0xeee104,
};
// tab 下标 -> 页签图标基名/列表 type
export const FRIEND_TABS = [
  { key: "friend", icon: "t_gxyq_hy", type: FRIEND_STATE.Friend },
  { key: "near", icon: "t_gxyq_fj", type: FRIEND_STATE.Near },
  { key: "concern", icon: "t_gxyq_gz", type: FRIEND_STATE.Concern },
  { key: "black", icon: "t_gxyq_hmd", type: FRIEND_STATE.BlackList },
  { key: "apply", icon: "t_gxyq_qq", type: FRIEND_STATE.Other },
  { key: "report", icon: "t_gxyq_zb", type: FRIEND_STATE.Report },
];
const ROLE_NAME = { 0: "通用", 1: "战士", 2: "法师", 3: "道士" };
const ROLE_SEX = { 0: "男", 1: "女" };
const hex = (n) => `0x${n.toString(16)}`;

// setLevelStyle
export function friendLevelText(entry) {
  return !entry.turn ? `${entry.level}`
    : `${entry.turn}${FRIEND_TEXT.turn}${entry.level}`
      + FRIEND_TEXT.level;
}
// DateUtils.format_2: 忽略入参取当前时间 (旧怪癖),
// 本地时区 Y-MM-DD HH:MM:SS (月日时分秒补零)
export function friendReportTimerText(nowMs) {
  const d = new Date(nowMs);
  const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
    + `-${pad(d.getDate())} ${pad(d.getHours())}`
    + `:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}
// 仇人文案纯文本 (剥富文本标记); sceneName 缺失或
// killType 其他值时空串 (旧 a="")
export function friendReportText(entry, sceneName) {
  if (!sceneName) return "";
  if (entry.killType === 0) {
    const who = entry.roleId === 0 ? "【BOSS】" : "【玩家】";
    return `你被${who}${entry.nickName}在【${sceneName}】击败了！`;
  }
  if (entry.killType === 1) {
    return `你在${sceneName}击败了${entry.nickName}！`;
  }
  return "";
}

// 各 gp 字段布局: labels [节点id, 取值键], 斑马底
// [奇数id, 偶数id], 选中底 id
const GP_LAYOUT = {
  1: { zebra: ["state_1", "state_2"], selectedBg: "selectedBg" },
  2: { zebra: ["black_state_1", "black_state_2"],
       selectedBg: "selectedBg2" },
  3: { zebra: ["concern_state_1", "concern_state_2"],
       selectedBg: "selectedBg1" },
  4: { zebra: ["near_state_1", "near_state_2"],
       selectedBg: "selectedBg3" },
  5: { zebra: ["report_state_1", "report_state_2"],
       selectedBg: "selectedBg0" },
};

function itemFor(entry, index, { tabType, selectedRoleId,
                                 tables, now }) {
  const type = entry.type ?? tabType;
  const gp = type === FRIEND_STATE.Other ? 1 : type;
  const selected = selectedRoleId != null
    && entry.roleId === selectedRoleId;
  const online = entry.online === 1;
  // 文案色: 选中优先; 好友/关注/黑名单按在线,
  // 其余旧不改色保持 0xe5ddcf
  const byOnline = [FRIEND_STATE.Friend, FRIEND_STATE.Concern,
    FRIEND_STATE.BlackList].includes(type);
  const color = selected ? FRIEND_COLOR.selected
    : byOnline && !online ? FRIEND_COLOR.offline
    : FRIEND_COLOR.online;
  const level = friendLevelText(entry);
  const profession = ROLE_NAME[entry.profession] ?? null;
  const sex = ROLE_SEX[entry.sex] ?? null;
  let labels = [], colorBgSource = null, missingScene = false;
  if (gp === 1) {
    labels = [["playerName", entry.nickName],
      ["playerLevel", level],
      ["playerProfession", profession],
      // 申请 (type6) playerGuild 填性别 (旧怪癖)
      ["playerGuild", type === FRIEND_STATE.Other
        ? sex : entry.guild ?? null]];
  } else if (gp === 2) {
    labels = [["black_playerName", entry.nickName],
      ["black_playerLevel", level]];
  } else if (gp === 3) {
    labels = [["concern_playerName", entry.nickName],
      ["concern_playerLevel", level],
      ["concern_playerProfession", profession]];
    colorBgSource = !entry.color ? "" : `szys_${entry.color}`;
  } else if (gp === 4) {
    labels = [["near_playerName", entry.nickName],
      ["near_playerLevel", level],
      ["near_playerProfession", profession],
      ["near_playerSex", sex],
      ["near_playerGuild", entry.guild ?? null]];
  } else if (gp === 5) {
    const sceneName = tables?.sceneRow(entry.sceneID)
      ?.scencename ?? null;
    missingScene = !sceneName;
    labels = [["report_playerName",
        friendReportText(entry, sceneName)],
      ["report_timer", friendReportTimerText(now)]];
  }
  const layout = GP_LAYOUT[gp] ?? GP_LAYOUT[1];
  return {
    kind: "friend", roleId: entry.roleId, index, type, gp,
    selected, online,
    labels: labels.map(([id, text]) => ({ id, text, color })),
    zebra: { oddId: layout.zebra[0], evenId: layout.zebra[1],
             oddVisible: index % 2 === 1 },
    selectedBgId: layout.selectedBg,
    colorBgSource, missingScene,
  };
}

// store: FriendStore 形; nearList: 附近条目 (sys26/44,
// type 缺省按 Near); tables: ConfigTables 形
// (sceneRow); tabIndex 0..5 (旧 open 缺省 0)。
export function friendSkinData({
  store = null, nearList = [], tables = null,
  tabIndex = 0, selectedRoleId = null, now = Date.now(),
} = {}) {
  const tab = FRIEND_TABS[tabIndex] ? tabIndex : 0;
  const lists = [
    store?.friends ?? [], nearList ?? [],
    store?.concernList ?? [], store?.blackList ?? [],
    store?.applications ?? [], store?.reportList ?? [],
  ];
  const counts = lists.map((l) => l.length);
  const items = lists[tab].map((entry, index) => itemFor(
    entry, index, { tabType: FRIEND_TABS[tab].type,
                    selectedRoleId, tables, now }));
  const numGrpVisible = tab === 0 || tab === 2;
  const onlineNum = lists[tab]
    .filter((e) => e.online === 1).length;
  // setFunBtns (含 tab3 重复分支怪癖: 走 else)
  const groups = counts.map((count, i) => {
    if (i !== tab) return { visible: false, buttons: {} };
    if (tab === 0) return { visible: true, buttons: {
      addBtn: true, operationBtn: count > 0 } };
    if (tab === 2) return { visible: true, buttons: {
      addConcernBtn: true, setColorBtn: count > 0,
      delConcernBtn: count > 0 } };
    return { visible: count > 0, buttons: {} };
  });
  return {
    title: FRIEND_TEXT.title,
    loaded: !!store?.loaded, tabIndex: tab, counts,
    tabs: FRIEND_TABS.map((t, i) => ({
      kind: "tab", index: i, key: t.key,
      icon1: `${t.icon}1`, icon2: `${t.icon}2`,
      selected: i === tab })),
    items,
    emptyTipsVisible: items.length < 1,
    emptyTipsText: FRIEND_TEXT.emptyTips[tab],
    headerVisible: tab,
    numGrpVisible,
    friendNumText: numGrpVisible
      ? `${FRIEND_TEXT.friendNum}:${counts[tab]}/99` : null,
    onlineNumText: numGrpVisible
      ? `${FRIEND_TEXT.onlineNum}:${onlineNum}` : null,
    groups, ruleId: 10 + tab, ruleTipsVisible: false,
    missingScene: items.filter((i) => i.missingScene).length,
  };
}

// 给 buildDrawList 的 listItemsFor: TabBar#tabBar 喂
// 六页签, List#gList 喂当前页签条目。
export function friendListItemsFor(data) {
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
            === "FriendCommonItemSkin")) {
      return (data?.items ?? []).map((d) => ({ data: d }));
    }
    return null;
  };
}

const BUTTON_IDS = new Set(["addBtn", "operationBtn",
  "operationBtn0", "setColorBtn", "delConcernBtn",
  "addConcernBtn", "addBlackBtn", "blackDelBtn",
  "allAcceptBtn", "acceptBtn", "rejectBtn",
  "operationBtn5"]);

// 把数据赋值到绘制清单 (原地改 label/image/visible
// 并加 runtimeData 标注), 最后按父链重算
// effectiveVisible。返回统计。
export function applyFriendSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    tabItems: 0, friendItems: 0,
    missingScene: data.missingScene ?? 0,
    sourceHit: 0, sourceMissing: 0, hostMissing: [],
    titleAssigned: false,
    emptyTipsVisible: data.emptyTipsVisible,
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

  // 标题 dragDropUI.setTitle(language_System13)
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

  // 表头: setHead 只显当前组; setHeadTxt 全六组赋值
  for (let e = 0; e < 6; e++) {
    const g = byId(`gHeader${e}`);
    if (!g) { stats.hostMissing.push(`gHeader${e}`); continue; }
    setVisible(g, e === data.headerVisible);
    for (const [suffix, text]
        of Object.entries(FRIEND_TEXT.header)) {
      const node = byId(`txt${e}${suffix}`);
      if (node) setLabel(node, text);
    }
  }

  // 页内: 空列表提示 / 数量组
  const tips = byId("noListTipsLb");
  if (!tips) stats.hostMissing.push("noListTipsLb");
  else {
    if (data.emptyTipsVisible) setLabel(tips, data.emptyTipsText);
    setVisible(tips, data.emptyTipsVisible);
  }
  const numGrp = byId("friendNumGrp");
  if (!numGrp) stats.hostMissing.push("friendNumGrp");
  else {
    setVisible(numGrp, data.numGrpVisible);
    if (data.friendNumText != null) {
      setLabel(byId("friendNumLab"), data.friendNumText);
      setLabel(byId("onLineFriendLab"), data.onlineNumText);
    }
  }

  // 底部按钮组 setFunBtns + ruleTipsButton
  data.groups.forEach((g, i) => {
    const node = byId(`firendGp_${i}`);
    if (!node) { stats.hostMissing.push(`firendGp_${i}`); return; }
    setVisible(node, g.visible);
    for (const [id, visible] of Object.entries(g.buttons)) {
      const btn = byId(id);
      if (!btn) stats.hostMissing.push(id);
      else setVisible(btn, visible);
    }
  });
  const rule = byId("ruleTipsButton");
  if (rule) setVisible(rule, data.ruleTipsVisible,
    { ruleId: data.ruleId });

  // 展开项: 页签图标 / 列表项 gp 子树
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
    if (d.kind !== "friend") continue;
    stats.friendItems++;
    r.runtimeData = { ...(r.runtimeData ?? {}),
      roleId: d.roleId, type: d.type, gp: d.gp,
      selected: d.selected, online: d.online };
    for (let i = 1; i < 6; i++) {
      setVisible(childOf(r, `gp_${i}`), i === d.gp);
    }
    setVisible(childOf(r, d.zebra.oddId), d.zebra.oddVisible);
    setVisible(childOf(r, d.zebra.evenId), !d.zebra.oddVisible);
    setVisible(childOf(r, d.selectedBgId), d.selected);
    if (d.colorBgSource != null) {
      setImage(childOf(r, "concern_colorBg"), d.colorBgSource);
    }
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

// 覆盖层重建签名: 只含影响绘制的数据面; 仇人
// report_timer 为当前时间不进签名 (旧只在
// dataChanged 时刷新, 避免每秒重建)。
export function friendSkinSignature(data) {
  if (!data) return "none";
  return JSON.stringify({
    title: data.title, loaded: data.loaded,
    tabIndex: data.tabIndex, counts: data.counts,
    items: data.items.map((i) => [i.roleId, i.type,
      i.selected, i.online, i.colorBgSource,
      i.labels.filter((l) => l.id !== "report_timer")
        .map((l) => [l.id, l.text, l.color])]),
    emptyTipsVisible: data.emptyTipsVisible,
    numGrpVisible: data.numGrpVisible,
    friendNumText: data.friendNumText,
    onlineNumText: data.onlineNumText,
    groups: data.groups,
  });
}
