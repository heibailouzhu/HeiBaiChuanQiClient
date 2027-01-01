// team 目录剩余两皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百四十五步):
// TeamMainViewSkin + TeamAddViewSkin
// (web/team 目录此前未覆盖的剩余两皮肤,
// 其余 team 皮肤 team/task 步已覆盖; 本体
// 主界面小队条 + 邀请组队输入窗)。
// 盘点: EXML 共 615, 类名未在现有 src/tools/
// slice/test/README 提及者本步前 229 (含
// allPlatformFuli 渠道 64 只登记不推进,
// 提及法高估剩余), 本步后 227 (两皮肤
// 全覆盖, team 目录收官)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName 精确引用, 不含自身 class):
// - TeamMainViewSkin (194x67, 宿主
//   app.TeamMainView extends gIRYTi,
//   EXML 引用 0, JS 类名 4): bg Image
//   source=team_json.team_bg scale9
//   0,39,308,18 h67 touchEnabled=false
//   visible=false; gList Group w194
//   x1 y34 TileLayout verticalGap=2,
//   touchChildren/touchEnabled=false
//   touchThrough=true。构造 teamArr=[],
//   left=5, top=230; reg yCIt.CtcxUT。
// - TeamAddViewSkin (478x344, 宿主
//   app.TeamAddView extends gIRYTi,
//   EXML 引用 0, JS 类名 4): dragDropUI
//   UIViewFrame skinName=ViewBgWin5Skin;
//   无 id Image chat_json.bg_bg2
//   visible=false; 无 id Image
//   chat_json.ltk_4 输入框底; playerNameText
//   TextInput 360x32 skinName=TextInputSkin;
//   typeLb Label text="" size18
//   horizontalCenter=0 y98; ConfirmBtn
//   Button label「确 定」109x44 内嵌皮肤
//   tips_btn + labelDisplay size20
//   0xf0c896 stroke2。构造
//   setPostData(OPENVIEW_CENTER),
//   reg yCIt.VdZy。
// TeamMainView 怪癖 (死小队条):
// - 全 JS 无 open(TeamMainView) 调用
//   (类名 4 处=构造 skinName/close 调用/
//   赋值/reflect+reg), 只有组队解散
//   post_onReceiveDestroyMsg 里
//   close(TeamMainView); 从未打开照录
//   不恢复功能。
// - initUI: teamArr=[] 重置,
//   touchEnabled=false。
// - open 只 HFTK 挂四监听
//   (post_onReceiveMyTeamMsg/AddMbMsg/
//   DelMbMsg/UpdateOnlineState ->
//   updateNearTeamList), 不调
//   updateNearTeamList, 打开瞬间恒空
//   直到下一条消息照录。
// - updateNearTeamList: teamArr=
//   Qskf.myTeamList (引用非拷贝),
//   gList 子项全 removeChildAt(0)
//   (i=null 无效赋值照录), 逐个
//   new TeamMainItemView + setData(成员)
//   + addChild; 但 TeamMainItemView.
//   setData 是空函数 {} (data 从未赋值,
//   dataChanged 守卫 this.data 恒假),
//   故每项恒显示皮肤旧文 (lbPlayerName
//   「斩你个娃儿」/playerLevel「4转125」/
//   iconLeader 显/hpBar 100) 照录不纠正。
//   validateNow 后 height=37+gList.height,
//   bg.height=height; bg visible=false
//   从未置 true, 高度赋值不可见照录。
//   gList.height 本层按 TileLayout
//   verticalGap2 + 项高 52 一列估算
//   (项宽 233>gList 宽 194), 可注入
//   gListHeight 覆盖, 实测待像素对照。
// - close: $onClose 后清 gList 子项,
//   teamArr=[] 后 =null; open 挂的四
//   HFTK 本方法不解 (靠 $onClose 与否
//   未核清), height/bg.height 残留。
// TeamAddView:
// - initUI: typeLb.text=
//   language_Team_Add_Team_Text
//   「请输入想要邀请入队的玩家名字」;
//   setTxt 空函数 {}。
// - open 不调父类 open: dragDropUI.
//   setParent(this) + setTitle
//   (language_System52「邀请组队」) +
//   vKruVZ(ConfirmBtn,onClick);
//   playerNameText 不清, 上次输入残留
//   照录。close 后 dragDropUI=null,
//   再 open 旧解引用 setParent 抛错。
// - close: 父类 close + $onClose +
//   dragDropUI.destroy() + =null +
//   fEHj(ConfirmBtn,onClick) 解绑;
//   二次 close 在 destroy 处抛错,
//   其后解绑不达照录。
// - onClick (ConfirmBtn): playerNameText
//   .text.trim() 非空才
//   onSendInviteJoinTeam(0, 原文未 trim)
//   只透出 (旧发包 writeString(name)
//   后 writeUnsignedInt(roleId), 序与
//   形参相反) + mAYZL.close(TeamAddView)
//   只透出; 空/纯空白整段无操作,
//   无提示不关窗照录。
// 调用方: TeamView.onClick addBtn ->
// open(TeamAddView) 唯一打开处;
// onSendInviteJoinTeam 其余调用方传
// (roleId,"") 按 id 邀请, 本窗传
// (0,name) 按名字邀请。
// 发包/监听/开闭只透出不真执行。
// 未核清: $onClose/HFTK/vKruVZ/fEHj
// 封装细节、TileLayout 实测 gList
// 高度、ViewBgWin5Skin/TextInputSkin
// 展开细节 (check 展开核对)。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

export const TEAM_ADD_TYPE_TEXT =
  "请输入想要邀请入队的玩家名字";
export const TEAM_ADD_TITLE = "邀请组队";
// TeamMainItemView.setData 空函数, 项恒皮肤旧文
export const TEAM_MAIN_ITEM_DEFAULTS = {
  lbPlayerName: "斩你个娃儿",
  playerLevel: "4转125",
  iconLeaderVisible: true,
  hpBarValue: 100,
};

export const TEAM_MAIN_ADD_SKINS = {
  TeamMainViewSkin: S(194, 67,
    "app.TeamMainView", 0, 4, {
      bg: P("team_json.team_bg", null, false),
      gList: P(),
    }),
  TeamAddViewSkin: S(478, 344,
    "app.TeamAddView", 0, 4, {
      dragDropUI: P(),
      playerNameText: P(null, ""),
      typeLb: P(null, ""),
      ConfirmBtn: P(null, "确 定"),
    }),
};

const isAdd = (skin) => skin === "TeamAddViewSkin";

const WANT = {};
for (const [name, meta]
    of Object.entries(TEAM_MAIN_ADD_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function teamMainAddSkinData({
  skin = "TeamMainViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = TEAM_MAIN_ADD_SKINS[skin]
    ?? TEAM_MAIN_ADD_SKINS.TeamMainViewSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true,
    drawState: null,
    left: null, top: null, touchEnabled: null,
    teamArr: null, children: 0, height: null,
    bgHeight: null, title: null,
    dragDropUINull: false, closed: false,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        textFlow: null };
  }
  st.skinName = skin;
  st.host = host ?? meta.host;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id)) st.assigned.push(id);
  };
  const eff = (s) => st.effects.push(s);
  const part = (id) =>
    (hosts[id] ?? true) && st.parts[id]
      ? st.parts[id] : null;
  const setPart = (id, patch) => {
    const p = part(id);
    if (p) { Object.assign(p, patch); mark(id); }
    return p;
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    st.branch = `${meta.host}.initUI`;
    if (isAdd(skin)) {
      setPart("typeLb", { text: TEAM_ADD_TYPE_TEXT });
    } else {
      st.left = 5;
      st.top = 230;
      st.teamArr = [];
      st.touchEnabled = false;
    }
  } else if (event === "open") {
    st.branch = `${meta.host}.open`;
    st.closed = false;
    if (isAdd(skin)) {
      if (st.dragDropUINull) {
        st.threw = true;
        st.throwStage = "dragDropUI.setParent";
      } else {
        st.title = TEAM_ADD_TITLE;
        setPart("dragDropUI", {});
        eff("dragDropUI.setParent透出");
        eff(`dragDropUI.setTitle:${TEAM_ADD_TITLE}透出`);
        eff("bindConfirmBtn透出");
        // playerNameText 不清, 残留照录
      }
    } else {
      // 只挂四监听, 不调 updateNearTeamList
      eff("listen:post_onReceiveMyTeamMsg透出");
      eff("listen:post_onReceiveAddMbMsg透出");
      eff("listen:post_onReceiveDelMbMsg透出");
      eff("listen:post_onReceiveUpdateOnlineState透出");
    }
  } else if (event === "updateNearTeamList") {
    st.branch = `${meta.host}.updateNearTeamList`;
    const members = params.myTeamList ?? [];
    st.teamArr = members.map((m) => ({ ...m }));
    st.children = members.length;
    // setData 空函数: 每项 data 恒 null,
    // 恒皮肤旧文
    st.itemDefaults = members.map(
      () => ({ ...TEAM_MAIN_ITEM_DEFAULTS }));
    const gListHeight = params.gListHeight
      ?? (members.length
        ? members.length * 52
          + (members.length - 1) * 2
        : 0);
    st.gListHeight = gListHeight;
    st.height = 37 + gListHeight;
    st.bgHeight = st.height;
    setPart("gList", {});
    setPart("bg", {}); // 只改 height, visible 恒 false
    eff(`newTeamMainItemView:${members.length}透出`);
  } else if (event === "input") {
    st.branch = `${meta.host}.input`;
    setPart("playerNameText",
      { text: params.text ?? "" });
  } else if (event === "setTxt") {
    st.branch = `${meta.host}.setTxt`;
    // 空函数, 无操作
  } else if (event === "confirm") {
    st.branch = `${meta.host}.onClick`;
    const text = params.text
      ?? st.parts.playerNameText?.text ?? "";
    if (text.trim() !== "") {
      eff(`onSendInviteJoinTeam:0,${text}透出`);
      eff("close:TeamAddView透出");
      st.closed = true;
    }
    // 空/纯空白: 无提示不关窗
  } else if (event === "close") {
    st.branch = `${meta.host}.close`;
    if (isAdd(skin)) {
      eff("superClose透出");
      eff("$onClose透出");
      if (st.dragDropUINull) {
        st.threw = true;
        st.throwStage = "dragDropUI.destroy";
      } else {
        eff("dragDropUI.destroy透出");
        st.dragDropUINull = true;
        eff("unbindConfirmBtn透出");
        st.closed = true;
      }
    } else {
      eff("$onClose透出");
      st.children = 0;
      st.itemDefaults = [];
      st.teamArr = null;
      st.closed = true;
      // 四 HFTK 本方法不解, height 残留
    }
  } else if (event === "destroyMsg") {
    st.branch = "Qskf.post_onReceiveDestroyMsg";
    st.teamArr = [];
    eff("close:TeamMainView透出");
    eff("updateNaemColor透出");
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  st.redDots = 0;
  return st;
}

export function teamMainAddListItemsFor(data) {
  // 两皮肤无 List/TabBar (gList 为 Group
  // 手工 addChild, 不经 List 展开)
  return () => null;
}

export function teamMainAddSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyTeamMainAddSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    redDots: 0,
    unassigned: data.unassigned ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  const childOf = (hostItem, id) => list.items.find(
    (i) => i.id === id
      && (i.path.startsWith(`${hostItem.path}@`)
        || i.path.startsWith(`${hostItem.path}/`)))
    ?? null;
  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image") {
      const resolved = resIndex
        ? resolveSource(resIndex, p.source) : null;
      item.image = { source: p.source, resolved,
        missing: resIndex
          ? p.source !== "" && !resolved : null,
        sourceEmpty: p.source === "" };
      item.source = p.source;
    }
    if (p.text != null && item.label)
      item.label = { ...item.label, text: p.text };
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      visible: item.visible,
      branch: data.branch,
      children: data.children,
      height: data.height,
      bgHeight: data.bgHeight,
      title: data.title,
      closed: data.closed };
  }
  // dragDropUI.setTitle -> txt_name (存在才赋值)
  const frame = byId("dragDropUI");
  if (frame && data.title != null) {
    const txt = childOf(frame, "txt_name");
    if (txt?.label)
      txt.label = { ...txt.label, text: data.title };
    if (txt)
      txt.runtimeData = {
        ...(txt.runtimeData ?? {}), text: data.title };
  }
  // ConfirmBtn label -> labelDisplay
  const btn = byId("ConfirmBtn");
  if (btn) {
    const ld = childOf(btn, "labelDisplay");
    const label = btn.button?.label
      ?? data.parts.ConfirmBtn?.text;
    if (ld?.label && label != null)
      ld.label = { ...ld.label, text: label };
    if (ld && label != null)
      ld.runtimeData = {
        ...(ld.runtimeData ?? {}), text: label };
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source ?? item.source;
      if (item.tag !== "Image" || !source) continue;
      if (resolveSource(resIndex, source))
        stats.sourceHit++;
      else stats.sourceMissing++;
    }
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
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
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
