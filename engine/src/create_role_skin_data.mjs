// CreateRole 目录四皮肤 1:1
// 界面赋值层 (2027-01-01,
// 1:1 界面重写第一百三十四步):
// CreateRole2Skin/SwitchPlayerSkin/
// SwitchPlayerItemSkin/
// ChangeNameViewSkin (web/CreateRole
// 目录全部皮肤, 此前仅 Btn23 组
// 提及 CreateRoleView2 宿主行为,
// 无独立赋值层)。盘点: EXML 共
// 615, 类名未在现有 src/tools/
// slice/test 提及者 282 (含
// allPlatformFuli 渠道约 91 只
// 登记不推进, 提及法高估剩余);
// 本目录四皮肤为剩余最小成组
// 本体小组 (activityWelfare 三
// 皮肤主窗 102 节点偏大,
// CreateRole 四窗合计约 59 节点)。
// 皮肤与宿主核旧 EXML +
// main.min.js (引用数=EXML
// skinName 精确引用, 不含自身
// class; 四皮肤 EXML 引用均 0,
// JS skinName 赋值各 1):
// - CreateRole2Skin (无宽高
//   percent100, 宿主
//   app.CreateRoleView2): group
//   1344x840 居中, 构造按舞台高
//   缩放 group (高不足等比缩,
//   否则 1); job1/2/3 与 boy/girl
//   构造直写 selected.source
//   login_zs/fs/ds/nan/nv_1
//   (Btn23 selected 部件);
//   open: closeButton.visible=
//   (1==arg0) 宽松等, roleMc/
//   selectMc 挂 roleGrp、
//   createMc 挂 createMcGrp 播
//   create_anniu 循环,
//   isTraditional 换 bgImg
//   login_bg1_jpg+createBtn.icon
//   login_btn1, selectJob=
//   gameMode1 时 1 否则随机 1-3,
//   selectSex 随机 0-1, nickName
//   为 "null"/"" 时 s_255_6 随机
//   名否则 setName, nameInput
//   maxChars7, timeLab 清空。
//   updateRole: roleMc 播
//   create_<job>_<sex>, selectMc
//   播 xuanzhong 一次后隐;
//   gameMode1 时 job1/job3 隐、
//   job2 selected 且 label 借
//   job1「战士」、selected.source
//   =login_zs_1 (与 root 组核旧
//   一致), 否则 job<cur> selected
//   其余 up; boy/girl 按 sex
//   selected/up。怪癖: onClick
//   gameMode1 时 job 三钮只播音
//   直接 return; diceBtn 无 break
//   落穿 nameInput; closeButton
//   关窗传构造器 i 非 this;
//   sendCreateRole 去空格只作
//   非空判定、发送仍用原文
//   (含空格), 空名弹
//   language_Common_191
//   「角色名不能为空！」;
//   updateTiem/createRuselt 旧
//   拼写, 倒计时 ceil 后
//   max(0)+"秒后自动创建"、
//   到 0 自动 sendCreateRole,
//   createRuselt |code|==6 才
//   s_255_6 重随名; perloadProgress
//   空函数; close 销毁 roleMc/
//   selectMc 但不销毁 createMc。
// - SwitchPlayerSkin (431x478,
//   宿主 app.SwitchPlayerView):
//   open 标题 language_Player_
//   Text2「切换角色」, list
//   itemRenderer=SwitchPlayerItem
//   +itemRendererSkinName=
//   SwitchPlayerItemSkin, 按
//   selectRolId 宽松等找 selectIdx
//   (找不到保持构造 0), 直接
//   roles[selectIdx].select=true
//   (空列表在此抛错、标签尚未
//   赋值), createBtn.label=
//   「创建角色」/switchBtn.label=
//   「切换角色」, 角色数>=3 时
//   lEYZI.Naoc(createBtn) 摘除
//   创建钮; list CHANGE 先清旧
//   select 再设新 select 并
//   refresh; switchBtn 选当前
//   角色弹「当前角色无需切换」
//   并 close(i) 传构造器怪癖,
//   否则改 selectRolId 后
//   closesocket(false) 重登只
//   透出; createBtn 开
//   CreateRoleView2 arg=1。
// - SwitchPlayerItemSkin (高110
//   无宽, 宿主 app.SwitchPlayerItem
//   extends eui.ItemRenderer):
//   dataChanged 直读 data.name/
//   job/sex/level/zsLevel/
//   guildName/select (data 空
//   首行抛错), levelLabel=
//   AttributeData.job[job]
//   (0全职业/1战士/2法师/3道士)
//   +" "+(zsLevel?zsLevel+"转":"")
//   +level+"级", hairImage.source=
//   "name_"+job+"_"+sex,
//   selectImg.visible=data.select,
//   guildLabel="行会："+
//   (guildName==""?"无":guildName)
//   (guildName 缺失 undefined
//   照拼)。
// - ChangeNameViewSkin (478x340,
//   宿主 app.ChangeNameWin,
//   name="ChangeNameWin" 四边 0):
//   initUI 标题 language_System60
//   「修改名字」; open arg0 真值
//   才设 itemID (传 0 残留旧值),
//   textInput.maxChars=7;
//   sureBtn: itemID==0 静默无事,
//   text=="" 弹 language_Tips71
//   「请先输入新名字」, 物品
//   缺失静默, 否则 send_26_40
//   (series, text+"") 只透出;
//   closeRect 关窗; closeView
//   code==0 才关窗, 非 0 无事。
// 外部渠道分支只透出不复刻:
// ChangeName/CreateRole 的 QQ/YY
// 文本过滤、closeView 的
// reporting 与 F1/comi17/gameCat
// 外报 (XMLHttpRequest/
// ReportingFunction) 一律记
// pendingSegments, 不连接不发送。
// 未核清: lEYZI.Naoc 摘除细节/
// 随机名 s_255_6 与建角 s_255_4
// 协议本体/roleMc 特效资源/
// close(i) 实际关窗落点。
// 点击/输入/重登属交互层只透出,
// 样本用合成数据。
import { resolveSource }
  from "./exml.mjs";

// [width,height,host,exmlRefs,
//  jsRefs,parts]
const S = (width, height, host,
    exmlRefs, jsRefs, parts) =>
  ({ width, height, host,
    refs: exmlRefs, exmlRefs, jsRefs,
    parts });
const P = (source = null, text = null,
    visible = null) =>
  ({ source, text, visible });

export const CREATE_ROLE_SKINS = {
  CreateRole2Skin: S(null, null,
    "app.CreateRoleView2", 0, 1, {
      bgImg: P("login_bg2_jpg"),
      timeLab: P(null, ""),
      job1: P("login_zs_2", "战士"),
      job2: P("login_fs_2", "法师"),
      job3: P("login_ds_2", "道士"),
      boy: P("login_nan_2", "男"),
      girl: P("login_nv_2", "女"),
      createBtn: P("login_btn", "按钮"),
      diceBtn: P("login_suiji", "按钮"),
      nameInput: P(null, ""),
      closeButton: P(null, "Button",
        false),
    }),
  SwitchPlayerSkin: S(431, 478,
    "app.SwitchPlayerView", 0, 1, {
      dragDropUI: P(),
      createBtn: P(null, ""),
      switchBtn: P(null, ""),
      list: P(),
    }),
  SwitchPlayerItemSkin: S(null, 110,
    "app.SwitchPlayerItem", 0, 1, {
      selectImg: P(
        "common_liebiaoxuanzhong",
        null, false),
      hairImage: P("name_1_0"),
      nameLabel: P(null, ""),
      levelLabel: P(null, ""),
      guildLabel: P(null, ""),
    }),
  ChangeNameViewSkin: S(478, 340,
    "app.ChangeNameWin", 0, 1, {
      dragDropUI: P(),
      textInput: P(null, ""),
      sureBtn: P(null, "确认修改"),
      closeRect: P(),
    }),
};

export const CREATE_ROLE_JOB_NAMES = [
  "全职业", "战士", "法师", "道士",
];

const WANT = {};
for (const [name, meta]
    of Object.entries(CREATE_ROLE_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function createRoleSkinData({
  skin = "CreateRole2Skin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = CREATE_ROLE_SKINS[skin]
    ?? CREATE_ROLE_SKINS.CreateRole2Skin;
  const st = prev ? structuredClone(prev)
    : {
      skinName: skin,
      host: host ?? meta.host,
      parts: {}, assigned: [],
      branch: "empty", threw: false,
      throwStage: null, effects: [],
      pendingSegments: [],
      hostVisible: true,
      currentState: null,
      title: null, maxChars: null,
      selectJob: 0, selectSex: 0,
      gameMode: null, groupScale: null,
      closeVisible: false,
      nameText: "", timeText: "",
      roleEff: null, selectEff: null,
      isAutoEnter: false,
      selectedSources: {},
      roles: [], selectIdx: 0,
      selectedRoleId: null,
      createBtnRemoved: false,
      itemID: 0, qqHallIsSend: false,
      lastSend: null, tip: null,
    };
  if (!prev) {
    for (const [id, d] of Object.entries(
        meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        state: null };
  }
  st.skinName = skin;
  st.host = host ?? meta.host;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id))
      st.assigned.push(id);
  };
  const eff = (s) => st.effects.push(s);
  const hostHas = (id) => hosts[id] ?? true;
  const part = (id) =>
    hostHas(id) && st.parts[id]
      ? st.parts[id] : null;
  const setPart = (id, patch) => {
    const p = part(id);
    if (p) {
      Object.assign(p, patch);
      mark(id);
    }
    return p;
  };

  const updateRole = () => {
    st.roleEff = "create_" + st.selectJob
      + "_" + st.selectSex;
    st.selectEff = "xuanzhong";
    for (let s = 1; s <= 3; s++)
      setPart("job" + s, { state: "up" });
    if (st.gameMode == 1) {
      setPart("job1", { visible: false });
      setPart("job3", { visible: false });
      setPart("job2", {
        state: "selected",
        text: st.parts.job1?.text,
        visible: true });
      st.selectedSources.job2 =
        "login_zs_1";
    } else {
      setPart("job" + st.selectJob,
        { state: "selected",
          visible: true });
      for (let s = 1; s <= 3; s++)
        if (s !== st.selectJob)
          setPart("job" + s,
            { visible: true });
    }
    setPart("boy", {
      state: st.selectSex == 0
        ? "selected" : "up" });
    setPart("girl", {
      state: st.selectSex == 0
        ? "up" : "selected" });
    st.selectedSources.job1 = "login_zs_1";
    st.selectedSources.job2 ??=
      "login_fs_1";
    st.selectedSources.job3 = "login_ds_1";
    st.selectedSources.boy = "login_nan_1";
    st.selectedSources.girl = "login_nv_1";
  };

  const sendCreateRole = (name, channel) => {
    const text = name ?? st.nameText;
    st.nameText = text;
    setPart("nameInput", { text });
    if (text.replace(/\s/g, "").length) {
      st.timeText = "";
      setPart("timeLab", { text: "" });
      if (channel === "qq"
          || channel === "yy") {
        // 渠道文本过滤只透出不复刻
        pend("externalChannelFilter");
        eff("channelFilter透出");
      } else {
        st.lastSend = {
          cmd: "s_255_4", name: text,
          sex: st.selectSex,
          job: st.selectJob };
        eff("sendCreateRole透出");
      }
    } else {
      st.tip = "角色名不能为空！";
      eff("emptyNameTip");
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "open"
      && skin === "CreateRole2Skin") {
    st.branch = "CreateRoleView2.open";
    st.gameMode = params.gameMode ?? null;
    st.closeVisible = 1 == params.showClose;
    setPart("closeButton",
      { visible: st.closeVisible });
    if (params.stageH !== undefined)
      st.groupScale = params.stageH < 840
        ? params.stageH / 840 : 1;
    if (params.traditional) {
      setPart("bgImg",
        { source: "login_bg1_jpg" });
      setPart("createBtn",
        { source: "login_btn1" });
    } else {
      setPart("bgImg",
        { source: "login_bg2_jpg" });
      setPart("createBtn",
        { source: "login_btn" });
    }
    setPart("diceBtn",
      { source: "login_suiji" });
    st.selectJob = st.gameMode == 1
      ? 1 : (params.job ?? 1);
    st.selectSex = params.sex ?? 0;
    updateRole();
    st.maxChars = 7;
    st.timeText = "";
    setPart("timeLab", { text: "" });
    const nick = params.nickName;
    if (nick === "null" || nick === ""
        || nick === undefined) {
      eff("randomName s_255_6透出");
      setPart("nameInput",
        { text: st.nameText });
    } else {
      st.nameText = nick;
      setPart("nameInput", { text: nick });
    }
  } else if (event === "clickJob") {
    st.branch = "CreateRoleView2.onClickJob";
    if (params.gameMode !== undefined)
      st.gameMode = params.gameMode;
    if (st.gameMode == 1) {
      // gameMode1 job 钮只播音 return
      eff("gameModeJobClickIgnored");
    } else {
      st.selectJob = params.job;
      updateRole();
    }
  } else if (event === "clickSex") {
    st.branch = "CreateRoleView2.onClickSex";
    st.selectSex = params.sex;
    updateRole();
  } else if (event === "dice") {
    st.branch = "CreateRoleView2.dice";
    eff("randomName s_255_6透出");
    // diceBtn 无 break 落穿 nameInput
    eff("diceFallthroughNameInput");
  } else if (event === "setName") {
    st.branch = "CreateRoleView2.setName";
    st.nameText = params.name;
    setPart("nameInput",
      { text: params.name });
    if (st.isAutoEnter)
      sendCreateRole(params.name,
        params.channel);
  } else if (event === "sendCreate") {
    st.branch = "CreateRoleView2.sendCreate";
    sendCreateRole(params.name,
      params.channel);
  } else if (event === "updateTiem") {
    // 旧拼写照录
    st.branch = "CreateRoleView2.updateTiem";
    const t = Math.ceil(params.remainSec);
    st.timeText = Math.max(t, 0)
      + "秒后自动创建";
    setPart("timeLab", { text: st.timeText });
    if (0 >= t) {
      st.isAutoEnter = true;
      sendCreateRole(params.name,
        params.channel);
    }
  } else if (event === "createRuselt") {
    st.branch = "CreateRoleView2.createRuselt";
    if (6 === Math.abs(params.code))
      eff("randomName s_255_6透出");
  } else if (event === "open"
      && skin === "SwitchPlayerSkin") {
    st.branch = "SwitchPlayerView.open";
    st.title = "切换角色";
    setPart("dragDropUI",
      { text: st.title });
    st.roles = structuredClone(
      params.roles ?? []);
    const selId = params.selectRolId;
    st.selectedRoleId = selId ?? null;
    st.selectIdx = 0;
    for (let a = 0; a < st.roles.length;
        a++)
      if (selId == st.roles[a].id) {
        st.selectIdx = a;
        break;
      }
    if (!st.roles[st.selectIdx]) {
      // roles[selectIdx].select 抛错,
      // 标签尚未赋值
      st.threw = true;
      st.throwStage = "openSelect";
      eff("openEmptyRolesThrow");
    } else {
      st.roles[st.selectIdx].select = true;
      setPart("list", {});
      setPart("createBtn",
        { text: "创建角色" });
      setPart("switchBtn",
        { text: "切换角色" });
      st.createBtnRemoved =
        st.roles.length >= 3;
      if (st.createBtnRemoved) {
        setPart("createBtn",
          { visible: false });
        eff("createBtnRemovedNaoc");
      }
    }
  } else if (event === "selectRole") {
    st.branch = "SwitchPlayerView.select";
    if (st.roles[st.selectIdx])
      st.roles[st.selectIdx].select = false;
    st.selectIdx = params.index;
    if (!st.roles[st.selectIdx]) {
      st.threw = true;
      st.throwStage = "selectRole";
      eff("selectOutOfRangeThrow");
    } else {
      st.roles[st.selectIdx].select = true;
      eff("arrayCollectionRefresh");
    }
  } else if (event === "clickCreate") {
    st.branch = "SwitchPlayerView.create";
    eff("openCreateRoleView2 arg1透出");
  } else if (event === "clickSwitch") {
    st.branch = "SwitchPlayerView.switch";
    const role = st.roles[st.selectIdx];
    if (!role) {
      st.threw = true;
      st.throwStage = "clickSwitch";
    } else if (st.selectedRoleId == role.id) {
      st.tip = "当前角色无需切换";
      eff("sameRoleTip");
      // close(i) 传构造器怪癖照录
      eff("closeCtorArg");
    } else {
      st.selectedRoleId = role.id;
      eff("closesocketRelogin透出");
    }
  } else if (event === "dataChanged") {
    st.branch = "SwitchPlayerItem.dataChanged";
    const d = params.data;
    if (!d) {
      st.threw = true;
      st.throwStage = "dataChanged";
      eff("dataNullThrow");
    } else {
      setPart("nameLabel", { text: d.name });
      const jobName =
        CREATE_ROLE_JOB_NAMES[d.job];
      setPart("levelLabel", {
        text: jobName + " "
          + (d.zsLevel
            ? d.zsLevel + "转" : "")
          + d.level + "级" });
      setPart("hairImage", {
        source: "name_" + d.job
          + "_" + d.sex });
      setPart("selectImg",
        { visible: !!d.select });
      setPart("guildLabel", {
        text: "行会："
          + ("" == d.guildName
            ? "无" : d.guildName) });
    }
  } else if (event === "open"
      && skin === "ChangeNameViewSkin") {
    st.branch = "ChangeNameWin.open";
    st.title = "修改名字";
    setPart("dragDropUI",
      { text: st.title });
    // arg0 真值才设, 传 0 残留旧值
    if (params.itemID)
      st.itemID = params.itemID;
    st.maxChars = 7;
    setPart("textInput",
      { text: params.text ?? "" });
    setPart("sureBtn",
      { text: "确认修改" });
    setPart("closeRect", {});
  } else if (event === "sure") {
    st.branch = "ChangeNameWin.sure";
    const text = params.text ?? "";
    setPart("textInput", { text });
    if (0 == st.itemID) {
      eff("sureIgnoredItemID0");
    } else if ("" == text) {
      st.tip = "|C:0xff7700&T:请先输入新名字|";
      eff("emptyNameTip");
    } else if (params.itemSeries == null) {
      eff("itemMissingSilent");
    } else if (params.channel === "qq"
        || params.channel === "yy") {
      pend("externalChannelFilter");
      st.qqHallIsSend = true;
      eff("channelFilter透出");
    } else {
      st.lastSend = {
        cmd: "send_26_40",
        series: params.itemSeries,
        name: text + "" };
      eff("sendChangeName透出");
    }
  } else if (event === "closeRect") {
    st.branch = "ChangeNameWin.closeRect";
    eff("close透出");
  } else if (event === "closeView") {
    st.branch = "ChangeNameWin.closeView";
    if (0 == params.code) {
      eff("close透出");
      // reporting/外报只透出不复刻
      pend("externalReporting");
    } else eff("closeViewNonZeroNoop");
  } else if (event === "close") {
    st.branch = "close";
    if (skin === "CreateRole2Skin")
      // createMc 未销毁怪癖照录
      eff("createMcNotDestroyed");
    eff("close透出");
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id))
    .length;
  st.redDots = 0;
  return st;
}

export function createRoleListItemsFor(data) {
  // SwitchPlayer list 行走
  // SwitchPlayerItemSkin 独立样本,
  // 本层不展开行清单
  return () => null;
}

export function createRoleSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v)
    : "none";
}

// 把数据赋值到绘制清单:
// Image 部件落 source, Label/
// Button/EditableText 落 text,
// 各部件落 visible; 无 id 底图
// 恒默认不赋值。
export function applyCreateRoleSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    pendingSegments:
      data.pendingSegments ?? [],
  };
  const byId = (id) => list.items
    .find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  for (const [id, p] of Object.entries(
      data.parts)) {
    const item = byId(id);
    if (!item) continue;
    if (p.source != null
        && item.tag === "Image") {
      const resolved = resIndex
        ? resolveSource(resIndex, p.source)
        : null;
      item.image = { source: p.source,
        resolved,
        missing: resIndex
          ? p.source !== "" && !resolved
          : null,
        sourceEmpty: p.source === "" };
      item.source = p.source;
    }
    if (p.text != null && item.label)
      item.label = { ...item.label,
        text: p.text };
    item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source, text: p.text,
      visible: item.visible,
      state: p.state ?? null,
      hostVisible: data.hostVisible,
      selectJob: data.selectJob,
      selectSex: data.selectSex,
      selectIdx: data.selectIdx,
      title: data.title,
      tip: data.tip };
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source
        ?? item.source;
      if (item.tag !== "Image"
          || !source) continue;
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
      (parent
        ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
