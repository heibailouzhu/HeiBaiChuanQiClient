// sogou 福利微端窗
// FuliSogouMicroWinSkin
// (微端礼包 739x424, 单宿主+
// RuleIcon 入口; sogou 主窗
// FuliSogouWin id94 与其
// Binding/Novice/Level/Login
// 礼包子窗不在本步, 拆宿主
// 先做微端窗)
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百二十二步,
// tips/common 系统第四十一步):
// 旧 main.min.js
// app.FuliSogouMicroWin
// (gIRYTi 子类, OPENVIEW_CENTER:
// dragDropUI bg_zhuanshupifu_png
// + rewards List ItemBaseSkin
// 横排 + receiveImg
// apay_yilingqu + receiveBtn
// 内联 lingqu_bt 144x62 +
// microDownBtn Btn31Skin icon
// txt_djxz + closeBtn 61x57
// 内联 apay_x2 + redPoint
// RedDotControl)。
// 入口: PlayFunConfig 无
// 微端条目 (sogou 只有 id94
// 主窗/id95 微信/id96 VIP,
// 均 pfIDArray[10001]),
// FuliSogouMicroRuleIcon 类
// 存在但无配置引用照录;
// 主窗内是否挂此窗未核清。
// 真实 PlatformSogouConfig={}
// 空表: reward2 缺 rewards
// 赋空 ArrayCollection 照录;
// 样本注入合成 reward2 行
// (synthetic, 行形状未核清)。
// 数据 fuliSogouInfo
// .microGiftFlag (byte)、
// FuliSogouInfo.loginWay
// (window.userInfo 派生,
// 3=skin 微端)、getPayer
// .propSet.mBjV() (等级口径
// 未核清, >50 显红点)、
// FuLi4366Mgr.isDown (初值
// 0)、window.loginWay
// (index.js 写 1, 与
// FuliSogouInfo.loginWay
// 不同源照录)、
// window.MicroDownFunction
// (页面注入, 本地 index.js
// 未见赋值未核清)。
// 核旧怪癖:
// - initUI: super 后
//   rewards.itemRenderer=
//   ItemBase (皮肤已声明
//   ItemBaseSkin, 代码再赋)。
// - open 不调 super.open;
//   序: giftInfo=fuliSogouInfo
//   快照 -> redPoint/
//   microDownBtn/receiveBtn
//   三件先全隐 -> loginWay
//   ==3 显 receiveBtn、
//   flag!=1 显 redPoint;
//   否则显 microDownBtn、
//   flag!=1 且 payer/propSet
//   存在且 mBjV()>50 显
//   redPoint -> receiveImg
//   .visible=(1==flag) ->
//   绑 receive/microDown/
//   close 三钮 -> rewards
//   .dataProvider=config&&
//   config.reward2?reward2:[]
//   (config 缺不抛, 与 VIP
//   窗 config.limit 抛不同)。
// - giftInfo 空: 三件全隐后
//   读 microGiftFlag 抛
//   (loginWay==3 时
//   receiveBtn 已显、否则
//   microDownBtn 已显,
//   receiveImg/绑钮/rewards
//   均未到) 照录。
// - 已领口径不一致: open
//   红点/receiveImg 按
//   flag==1 判, RuleIcon
//   isGetAllMicro 按 flag!=0
//   判 (flag=2 时图标摘除
//   并关窗, 但开窗红点照显
//   receiveImg 不显);
//   receiveBtn 点击只判
//   loginWay==3, 已领照样
//   send_32_25 (无已领守卫,
//   无提示)。
// - microDownBtn 点击:
//   MicroDownFunction 存在
//   才调 (外部下载只透出),
//   isDown=1, FzTZ.reporting
//   MICROTERMS_DOWNLOAD
//   第三方上报只透出不真发。
// - closeBtn 点击:
//   mAYZL.close(this) 后
//   window.loginWay!=1 且
//   isDown==0 时再触发
//   MicroDownFunction+
//   reporting (关窗也弹
//   下载), 且不置 isDown=1
//   照录; index.js
//   window.loginWay=1 时
//   不触发。
// - close: super.close 传
//   arguments 数组当单参,
//   解绑三钮, giftInfo=null。
// - RuleIcon OGsurv=
//   [post_26_28,
//   postSogouGift], eAvIy
//   空; checkShowIcon 基类
//   假直接假, info 空假,
//   isGetAllMicro 真摘图标
//   并关微端窗 (副作用),
//   否则挂; 无红点覆写
//   (getRed_microGift 在
//   info 类: flag==0 且
//   (loginWay==3 或等级
//   >50) 才红, 与 open
//   红点口径同)。
// 安全: send_32_25/下载/
// reporting/关窗只透出
// pendingSegments, 不真发包
// 不下载不上报; 合成
// reward2 样本标注
// synthetic。
// 未核清: gIRYTi 基类调用序/
// 主窗是否挂微端窗入口/
// reward2 真实行形状 (现网
// 空表)/mBjV 等级口径/
// Btn31Skin 内部/
// MicroDownFunction 页面
// 注入方/post_32_25 结果
// 语义/flag=2 来源。
import { resolveSource }
  from "./exml.mjs";

export const FULI_SOGOU_MICRO_SKIN = {
  name: "FuliSogouMicroWinSkin",
  width: 739, height: 424 };
export const FULI_SOGOU_MICRO_CLASS
  = "FuliSogouMicroWin";
// PlayFunConfig 无微端条目照录
export const FULI_SOGOU_MICRO_ENTRY
  = null;

// info.getRed_microGift 纯函数:
// flag==0 且 (loginWay==3 或
// payer 等级>50) 才红。
export function fuliSogouMicroRed({
  info = null, loginWay = 0,
  payerLevel = null,
} = {}) {
  if (!info || info.microGiftFlag != 0)
    return false;
  if (loginWay == 3) return true;
  return payerLevel != null
    && payerLevel > 50;
}

// RuleIcon: info 注入
// {microGiftFlag} 或 null,
// baseShow 基类 checkShowIcon。
// isGetAllMicro (flag!=0) 摘
// 图标并关微端窗照录。
export function fuliSogouMicroRuleIcon({
  info = null, baseShow = true,
} = {}) {
  const ogSurv = ["post_26_28",
    "postSogouGift"];
  if (!baseShow)
    return { showIcon: false,
      closeMicroOnCheck: false,
      ogSurv, redPoint: null };
  if (!info)
    return { showIcon: false,
      closeMicroOnCheck: false,
      ogSurv, redPoint: null };
  const getAll = info.microGiftFlag != 0;
  return { showIcon: !getAll,
    closeMicroOnCheck: getAll,
    ogSurv, redPoint: null };
}

// 主状态机: events 喂 initUI/
// open/clickReceive/
// clickMicroDown/clickClose/
// close, env 注入 config
// (PlatformSogouConfig, 缺省
// 真实空表, null=表缺)/info
// (fuliSogouInfo 或 null)/
// loginWay/payerLevel
// (null=无 payer 或 propSet)/
// windowLoginWay/isDown/
// hasMicroDown, hosts 覆盖
// 部件存在性, prev 承接残留。
export function fuliSogouMicroSkinData({
  events = [], hosts = {},
  prev = null, env = {},
} = {}) {
  const part = {
    rewards: true, redPoint: true,
    microDownBtn: true,
    receiveBtn: true,
    receiveImg: true, closeBtn: true,
    ...hosts };
  const E = {
    config: {}, info: null,
    loginWay: 0, payerLevel: null,
    windowLoginWay: 1, isDown: 0,
    hasMicroDown: true,
    ...env };
  const st = prev ? { ...prev } : {
    skinName: FULI_SOGOU_MICRO_SKIN.name,
    className: FULI_SOGOU_MICRO_CLASS,
    branch: "empty",
    open: false,
    giftInfoNull: true,
    microGiftFlag: null,
    redVisible: true,
    microDownVisible: true,
    receiveVisible: true,
    receiveImgVisible: true,
    rewardCount: null,
    rewardRows: [],
    boundReceive: false,
    boundMicroDown: false,
    boundClose: false,
    isDown: E.isDown,
    tip: null,
    action: "none",
    assigned: [],
    threw: false,
    throwStage: null,
    pendingSegments: [] };
  st.assigned = [...(prev?.assigned ?? [])];
  st.pendingSegments
    = [...(prev?.pendingSegments ?? [])];
  st.rewardRows = [...(st.rewardRows ?? [])];
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id))
      st.assigned.push(id);
  };
  const throwAt = (stage) => {
    st.threw = true;
    st.throwStage = stage;
  };

  for (const ev of events) {
    if (ev.type === "initUI") {
      if (!part.rewards) {
        throwAt("rewards.itemRenderer");
        st.branch = "initUIThrow";
        continue;
      }
      mark("rewards.itemRenderer");
      st.branch = "initUI";
    } else if (ev.type === "open") {
      // giftInfo 快照后三件先全隐
      st.giftInfoNull = !E.info;
      st.microGiftFlag
        = E.info?.microGiftFlag ?? null;
      let bad = null;
      for (const [id, key, markId] of [
          ["redPoint", "redVisible",
            "redPoint.visible"],
          ["microDownBtn",
            "microDownVisible",
            "microDownBtn.visible"],
          ["receiveBtn", "receiveVisible",
            "receiveBtn.visible"]]) {
        if (!part[id]) { bad = markId; break; }
        st[key] = false;
        mark(markId);
      }
      if (bad) {
        throwAt(bad);
        st.branch = "openThrow";
        continue;
      }
      // loginWay==3 显领取钮,
      // 否则显下载钮; 显钮在读
      // flag 之前, info 空抛时
      // 已显照录
      if (E.loginWay == 3)
        st.receiveVisible = true;
      else
        st.microDownVisible = true;
      if (!E.info) {
        throwAt("open:giftInfo.microGiftFlag");
        st.branch = "openThrow";
        continue;
      }
      const flag = E.info.microGiftFlag;
      if (E.loginWay == 3) {
        if (flag != 1) st.redVisible = true;
      } else if (flag != 1
          && E.payerLevel != null
          && E.payerLevel > 50) {
        st.redVisible = true;
      }
      if (!part.receiveImg) {
        throwAt("receiveImg.visible");
        st.branch = "openThrow";
        continue;
      }
      st.receiveImgVisible = flag == 1;
      mark("receiveImg.visible");
      bad = null;
      for (const [id, key, markId] of [
          ["receiveBtn", "boundReceive",
            "receiveBtn"],
          ["microDownBtn", "boundMicroDown",
            "microDownBtn"],
          ["closeBtn", "boundClose",
            "closeBtn"]]) {
        if (!part[id]) { bad = markId; break; }
        st[key] = true;
        mark(markId);
      }
      if (bad) {
        throwAt(`${bad}.bind`);
        st.branch = "openThrow";
        continue;
      }
      if (!part.rewards) {
        throwAt("rewards.dataProvider");
        st.branch = "openThrow";
        continue;
      }
      // config 缺/空表赋空列表不抛
      st.rewardRows
        = E.config && E.config.reward2
          ? [...E.config.reward2] : [];
      st.rewardCount = st.rewardRows.length;
      mark("rewards");
      st.open = true;
      st.branch = "open";
    } else if (ev.type === "clickReceive") {
      if (!st.boundReceive) {
        st.action = "none";
        st.branch = "clickReceiveUnbound";
        continue;
      }
      // 只判 loginWay==3, 已领
      // 照样 send_32_25 只透出
      if (E.loginWay == 3) {
        st.action = "send32_25";
        pend("send:32_25");
      } else {
        st.action = "none";
      }
      st.branch = "clickReceive";
    } else if (ev.type === "clickMicroDown") {
      if (!st.boundMicroDown) {
        st.action = "none";
        st.branch = "clickMicroDownUnbound";
        continue;
      }
      // 外部下载+第三方上报只透出
      if (E.hasMicroDown)
        pend("external:MicroDownFunction");
      st.isDown = 1;
      pend("external:reporting:"
        + "MICROTERMS_DOWNLOAD");
      st.action = "microDown";
      st.branch = "clickMicroDown";
    } else if (ev.type === "clickClose") {
      if (!st.boundClose) {
        st.action = "none";
        st.branch = "clickCloseUnbound";
        continue;
      }
      st.open = false;
      st.action = "close";
      pend("closeView:FuliSogouMicroWin");
      // 关窗也弹下载: window
      // .loginWay!=1 且未下载,
      // 且不置 isDown 照录
      if (E.windowLoginWay != 1
          && st.isDown == 0) {
        if (E.hasMicroDown)
          pend("external:MicroDownFunction");
        pend("external:reporting:"
          + "MICROTERMS_DOWNLOAD");
        st.action = "closeMicroDown";
      }
      st.branch = "clickClose";
    } else if (ev.type === "close") {
      st.boundReceive = false;
      st.boundMicroDown = false;
      st.boundClose = false;
      st.open = false;
      // close 置 giftInfo=null
      st.giftInfoNull = true;
      st.action = "close";
      st.branch = "close";
    } else {
      pend("unknownEvent");
      st.branch = "unknownEvent";
    }
  }

  const want = [
    "rewards.itemRenderer",
    "redPoint.visible",
    "microDownBtn.visible",
    "receiveBtn.visible",
    "receiveImg.visible",
    "receiveBtn", "microDownBtn",
    "closeBtn", "rewards"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function fuliSogouMicroListItemsFor(
    data) {
  return (info) => {
    const id = info.attrs?.id
      ?? info.attrs?.name;
    if (info.tag === "List"
        && id === "rewards")
      return (data?.rewardRows ?? [])
        .map((d) => ({ data: d,
          skinName: "ItemBaseSkin" }));
    return null;
  };
}

export function fuliSogouMicroSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// redPoint/receiveImg/
// receiveBtn/microDownBtn
// 显隐、三钮绑钮、rewards
// 行数; 静态图按 resIndex
// 核 source 命中 (含内联/
// Btn31Skin 闭包图)。
export function applyFuliSogouMicroSkinData(
    list, data,
    { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    subNodes: 0,
    unassigned: data.unassigned ?? 0,
    pendingSegments:
      data.pendingSegments ?? [],
  };
  const find = (id) => list.items
    .find((i) => i.id === id) ?? null;
  for (const id of ["rewards", "redPoint",
      "microDownBtn", "receiveBtn",
      "receiveImg", "closeBtn"])
    if (!find(id))
      stats.hostMissing.push(id);
  const set = (item, patch) => {
    if (!item) return;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      ...patch };
  };
  const vis = (id, visible) => {
    const item = find(id);
    if (item) item.visible = visible;
    set(item, { visible });
  };
  vis("redPoint", data.redVisible);
  vis("microDownBtn",
    data.microDownVisible);
  vis("receiveBtn", data.receiveVisible);
  vis("receiveImg",
    data.receiveImgVisible);
  set(find("receiveBtn"), {
    bound: data.boundReceive,
    action: data.action });
  set(find("microDownBtn"), {
    bound: data.boundMicroDown,
    action: data.action });
  set(find("closeBtn"),
    { bound: data.boundClose });
  set(find("rewards"), {
    rewardCount: data.rewardCount,
    rows: data.rewardRows });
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
        const hostPath = p.slice(0, at);
        if (byPath.has(hostPath))
          return hostPath;
        p = hostPath;
      }
    }
    return null;
  };
  for (const item of list.items) {
    const parentPath
      = parentPathOf(item.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent
        ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
