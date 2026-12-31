// 360 福利双宿主
// FuLi360WinSkin (大玩家,
// 无宽高) +
// Fuli360AttestationWinSkin
// (实名认证 1027x690, 两窗
// 各自 RuleIcon 入口、互不
// 引用, 切片以认证窗为主
// 清单、大玩家窗按
// viewSkinClass 合并)
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百一十九步,
// tips/common 系统第三十八步):
// 旧 main.min.js
// app.FuLi360Win (gIRYTi 子类,
// OPENVIEW_CENTER, 皮肤无宽高:
// bg_360dawanjia_png +
// descLab 460 宽 + btnClose
// scale0.8 内联 huanying_x +
// btnGetGfit (拼写照录)
// 142x41 内联 btn_lijilingqu
// + redPoint + itemList
// ItemBaseSkin 横排 gap20,
// 皮肤自带 5 个空 Object);
// app.Fuli360AttestationWin
// (gIRYTi 子类, dragDropUI
// apay_bg2_png + 两
// com_bg_kuang_6 scale9 +
// biaoti_smrz + closeBtn
// 61x57 内联 apay_x2 +
// infoGrp (bg_360smrzlb_png
// + descLab + itemList
// FuLi4366ItemSkin 复用 4366
// 行 + getBtn Btn0Skin
// icon fl_jhm_btn_1 +
// redPoint + receiveImg
// apay_yilingqu) + btnScroller
// tabBar 行皮肤
// FuliLuDaShiGiftTabSkin2
// 跨平台复用鲁大师)。
// 入口 PlayFunConfig id80
// icon_360dawanjia view 大玩家
// cls FuLi360RuleIcon
// pfIDArray[10001]
// isShow/isOpen level999
// (等级门永不达, 照录) 与
// id89 icon_360shiming view
// 认证 cls
// Fuli360AttestationRuleIcon
// pfIDArray[10001] level1。
// 真实 Platform360Config={}
// 空表: 大玩家 reward1 缺
// awardArr.replaceAll([])
// 清空皮肤 5 空项; 认证
// authentication 缺 itemList
// dataProvider 永不赋值
// (皮肤无自带集合, 空列)。
// 样本注入合成配置核赋值。
// 数据 fuli360Info
// (Fuli360Info: dawanjiaFlag/
// _fcm/fcmGiftFlag 三 byte,
// post_32_3 读入复用同一
// 对象) 与 window.userInfo.cm。
// 核旧怪癖:
// - 大玩家 open 序: 读配置
//   reward1 逐键 push ->
//   replaceAll -> descLab.
//   textFlow=qYVI(Common265
//   富文本「大玩家」黄字,
//   覆盖皮肤纯文本) -> 绑
//   btnClose/btnGetGfit ->
//   HFTK post_32_3 -> 立即
//   updateInfo。effArr 构造
//   声明后全类未用照录。
// - 大玩家 updateInfo:
//   info && (isGetAllDawanjia
//   (flag!=0) ? mAYZL.close
//   (this) 自动关窗 :
//   redPoint.visible=
//   getRed_dawanjia (flag==0));
//   info 空则红点保持皮肤
//   默认显 (EXML 未写
//   visible=false), 窗不关。
//   btnGetGfit 点击无条件
//   send_32_11 (已领/无 info
//   照发, 只靠自动关窗挡);
//   close 只 $onClose+解绑,
//   不调 super.close (认证窗
//   调, 两窗不一致照录)。
// - 认证 open: giftInfo=
//   fuli360Info 快照引用
//   (post_32_3 原地改字段故
//   能跟新; open 时为空则
//   永远为空), tabBar 单页签
//   [{txt:Omission118
//   「认证礼包」}] selected0,
//   getBtn/receiveImg/redPoint
//   先全隐, itemList 行皮肤
//   FuLi4366ItemView, 配置
//   authentication 有才赋
//   dataProvider, HFTK
//   post_32_3, 绑 closeBtn/
//   getBtn, MouseScroller.
//   bind(btnScroller), 立即
//   updateInfo。updatePag
//   空函数: 切页签什么都不
//   做 (单页签照录)。
// - 认证 updateInfo: 三件先
//   全隐; giftInfo &&
//   (fcmGiftFlag==0 ?
//   getBtn 显+redPoint=
//   getRed_attestation
//   (未领 && fcm!=0) :
//   receiveImg 显); 随后
//   无守卫读 giftInfo.fcm
//   定 descLab (0=txt160
//   未认证长文, 非 0=txt161
//   已认证)——giftInfo 空
//   在此抛, 三件已隐、
//   descLab 残留皮肤文案。
// - Fuli360Info.fcm getter:
//   _fcm 真值直接用; 否则
//   window.userInfo.cm 有则
//   parseInt、无则 0;
//   window.userInfo 本身缺
//   则读 .cm 抛。fcm 非 0
//   非 1 (如 2) 时 descLab
//   走已认证文案、红点亮,
//   但 getBtn 点击判 fcm==1
//   不成立走 ActorInfoFunction
//   分支, 三口径不一致照录。
// - 认证 getBtn 点击:
//   giftInfo && (未领 ?
//   fcm==1 ? send_32_14(1,1)
//   : window.ActorInfoFunction
//   && ActorInfoFunction()
//   (平台实名外链只透出) :
//   弹 language_Tips152
//   「已经领取过了手机礼包
//   了」手机礼包文案残留
//   照录); 已领时 getBtn 已
//   隐但处理函数无 visible
//   守卫, 点之照弹。close:
//   super+$onClose+
//   MouseScroller.unbind+
//   解绑+tabBar CHANGE 解绑
//   +giftInfo=null。
// - RuleIcon: 两者 OGsurv=
//   [post_26_28,post_32_3]
//   eAvIy=[post_32_3]。认证
//   checkShowIcon: 基类过后
//   info 空不挂; 已领实名
//   礼包则顺手 mAYZL.close
//   (认证窗) 且不挂 (检查
//   函数带关窗副作用照录);
//   未领挂。红点 mgr
//   getRed_attestation 1/0。
//   大玩家 checkShowIcon:
//   info 有即挂 (不看已领,
//   与 id80 level999 门叠加);
//   onClick 已领则
//   window.openDawanjia()
//   平台外链只透出、未领走
//   基类开窗; 红点
//   getRed_dawanjia 1/0。
// 安全: send_32_11/14、
// ActorInfoFunction、
// openDawanjia、关窗只透出
// pendingSegments, 不真发包/
// 不打开外链/不做实名上报;
// 合成配置样本不入真实号。
// 未核清: gIRYTi 基类调用序/
// ItemBase 与 FuLi4366ItemView
// data 格式/reward1 与
// authentication 真实条目
// 形状 (现网空表)/
// window.userInfo.cm 与
// ActorInfoFunction/openDawanjia
// 注入来源/Btn0Skin 与
// FuliLuDaShiGiftTabSkin2
// 内部/level999 是渠道裁剪
// 还是残留。
import { resolveSource }
  from "./exml.mjs";

export const FULI360_WIN_SKIN = {
  name: "FuLi360WinSkin",
  width: null, height: null };
export const FULI360_ATTEST_SKIN = {
  name: "Fuli360AttestationWinSkin",
  width: 1027, height: 690 };
export const FULI360_WIN_CLASS
  = "FuLi360Win";
export const FULI360_ATTEST_CLASS
  = "Fuli360AttestationWin";
export const FULI360_ENTRIES = [
  { id: 80, icon: "icon_360dawanjia",
    view: "app.FuLi360Win",
    cls: "app.FuLi360RuleIcon",
    pfIDArray: [10001],
    openDay: 1, level: 999 },
  { id: 89, icon: "icon_360shiming",
    view: "app.Fuli360AttestationWin",
    cls: "app.Fuli360AttestationRuleIcon",
    pfIDArray: [10001],
    openDay: 1, level: 1 },
];
// language 原文照录
export const FULI360_TEXTS = {
  common265:
    "|C:0xeee104&T:大玩家|是360游戏中心的VIP高级用户，在享受游戏给您带来快乐的同时，更享受诸多特权及优质的服务。",
  omission118: "认证礼包",
  omission160:
    "系统检测到您还没有进行实名制认证，根据国家相关政策规定，网游用户必须进行实名制认证。请您尽快完成实名认证，否则将会影响您的正常游戏体验及收益。现在完成实名认证还可以领取实名礼包。",
  omission161:
    "您已完成实名认证，感谢您的配合，点击下方领取按钮即可领取实名认证礼包。",
  // Tips152 手机礼包文案残留
  tips152: "已经领取过了手机礼包了",
};

// 两 RuleIcon: info 注入
// {dawanjiaFlag,fcmGiftFlag,
// fcm} 或 null, baseShow 基类
// checkShowIcon 结果。
export function fuli360RuleIcons({
  info = null, baseShow = true,
} = {}) {
  const daw = {
    showIcon: !!(baseShow && info),
    ogSurv: ["post_26_28", "post_32_3"],
    redPoint: info
      && info.dawanjiaFlag === 0 ? 1 : 0,
    // 已领点击走 openDawanjia
    clickAction: info
      && info.dawanjiaFlag !== 0
      ? "openDawanjia" : "openView",
  };
  const claimed = !!info
    && info.fcmGiftFlag !== 0;
  const att = {
    showIcon: !!(baseShow && info
      && !claimed),
    // 已领时检查顺手关认证窗
    closeAttestOnCheck:
      !!(baseShow && claimed),
    ogSurv: ["post_26_28", "post_32_3"],
    redPoint: info
      && info.fcmGiftFlag === 0
      && (info.fcm ?? 0) !== 0 ? 1 : 0,
  };
  return { dawanjia: daw, attestation: att };
}

// 主状态机: events 喂 initUI/
// openDawanjia/openAttest/
// post32_3/clickDawanjiaGet/
// clickDawanjiaClose/
// clickAttestGet/clickAttestClose/
// tabChange/closeDawanjia/
// closeAttest, env 注入
// config (Platform360Config,
// 缺省真实空表)/info
// (fuli360Info 或 null)/
// userCm (window.userInfo.cm,
// undefined=window.userInfo
// 缺、null=cm 缺)/
// hasActorInfoFn, hosts 覆盖
// 部件存在性, prev 承接残留。
export function fuli360SkinData({
  events = [], hosts = {},
  prev = null, env = {},
} = {}) {
  const part = {
    dawBtnClose: true, dawBtnGet: true,
    dawDescLab: true, dawItemList: true,
    dawRedPoint: true,
    attTabBar: true, attGetBtn: true,
    attReceiveImg: true,
    attRedPoint: true, attDescLab: true,
    attItemList: true, attCloseBtn: true,
    attBtnScroller: true,
    ...hosts };
  const E = {
    config: {}, info: null,
    userCm: null, hasActorInfoFn: true,
    ...env };
  const st = prev ? { ...prev } : {
    skinName: FULI360_ATTEST_SKIN.name,
    className: FULI360_ATTEST_CLASS,
    branch: "empty",
    // 大玩家窗
    dawOpen: false,
    dawAutoClosed: false,
    dawDescText: "",
    dawAwardData: null,
    // 皮肤默认红点显
    dawRedVisible: true,
    dawBoundClose: false,
    dawBoundGet: false,
    // 认证窗
    attOpen: false,
    attGiftInfoNull: true,
    attTabData: null,
    attTabSelected: null,
    attGetVisible: true,
    attReceiveVisible: true,
    attRedVisible: true,
    attDescText: "",
    attItemData: null,
    attBoundClose: false,
    attBoundGet: false,
    viewSkinClass: null,
    tip: null,
    action: "none",
    assigned: [],
    threw: false,
    throwStage: null,
    pendingSegments: [] };
  st.assigned = [...(prev?.assigned ?? [])];
  st.pendingSegments
    = [...(prev?.pendingSegments ?? [])];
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
  // Fuli360Info.fcm getter:
  // 返回 {value} 或 {threw}
  const fcmOf = (info) => {
    if (info.fcm) return { value: info.fcm };
    if (E.userCm === undefined)
      return { threw: "fcm:window.userInfo" };
    return { value: E.userCm
      ? parseInt(E.userCm, 10) : 0 };
  };
  const dawUpdateInfo = () => {
    const info = E.info;
    if (!info) return;
    if (info.dawanjiaFlag !== 0) {
      // 已领自动关窗只透出
      st.dawOpen = false;
      st.dawAutoClosed = true;
      st.viewSkinClass = null;
      pend("closeView:FuLi360Win");
    } else {
      st.dawRedVisible = true;
      mark("daw:redPoint");
    }
  };
  const attUpdateInfo = () => {
    st.attGetVisible = false;
    st.attReceiveVisible = false;
    st.attRedVisible = false;
    mark("att:getBtn");
    mark("att:receiveImg");
    mark("att:redPoint");
    const info = st.attGiftInfoNull
      ? null : E.info;
    if (info) {
      if (info.fcmGiftFlag === 0) {
        st.attGetVisible = true;
        const f = fcmOf(info);
        if (f.threw) {
          throwAt(f.threw);
          return false;
        }
        st.attRedVisible = f.value !== 0;
      } else {
        st.attReceiveVisible = true;
      }
    }
    // 无守卫读 giftInfo.fcm
    if (!info) {
      throwAt("giftInfo.fcm");
      return false;
    }
    const f = fcmOf(info);
    if (f.threw) {
      throwAt(f.threw);
      return false;
    }
    if (!part.attDescLab) {
      throwAt("att:descLab.text");
      return false;
    }
    st.attDescText = f.value === 0
      ? FULI360_TEXTS.omission160
      : FULI360_TEXTS.omission161;
    mark("att:descLab");
    return true;
  };

  for (const ev of events) {
    if (ev.type === "initUI") {
      st.branch = "initUI";
    } else if (ev.type === "openDawanjia") {
      const cfg = E.config;
      const reward = cfg && cfg.reward1;
      const arr = [];
      if (reward)
        for (const k in reward)
          arr.push(reward[k]);
      if (!part.dawItemList) {
        throwAt("daw:itemList.replaceAll");
        st.branch = "openDawanjiaThrow";
        continue;
      }
      // 空表 replaceAll([]) 清空
      st.dawAwardData = arr;
      mark("daw:itemList");
      if (!part.dawDescLab) {
        throwAt("daw:descLab.textFlow");
        st.branch = "openDawanjiaThrow";
        continue;
      }
      st.dawDescText
        = FULI360_TEXTS.common265;
      mark("daw:descLab");
      let bad = null;
      for (const [id, key, markId] of [
          ["dawBtnClose", "dawBoundClose",
            "daw:btnClose"],
          ["dawBtnGet", "dawBoundGet",
            "daw:btnGetGfit"]]) {
        if (!part[id]) { bad = markId; break; }
        st[key] = true;
        mark(markId);
      }
      if (bad) {
        throwAt(`${bad}.bind`);
        st.branch = "openDawanjiaThrow";
        continue;
      }
      st.dawOpen = true;
      st.dawAutoClosed = false;
      st.viewSkinClass
        = FULI360_WIN_SKIN.name;
      dawUpdateInfo();
      st.branch = st.dawAutoClosed
        ? "openDawanjiaAutoClose"
        : "openDawanjia";
    } else if (ev.type === "openAttest") {
      // giftInfo 快照: 空则永空
      st.attGiftInfoNull = !E.info;
      if (!part.attTabBar) {
        throwAt("att:tabBar.dataProvider");
        st.branch = "openAttestThrow";
        continue;
      }
      st.attTabData = [{ txt:
        FULI360_TEXTS.omission118 }];
      st.attTabSelected = 0;
      mark("att:tabBar");
      st.attGetVisible = false;
      st.attReceiveVisible = false;
      st.attRedVisible = false;
      mark("att:getBtn");
      mark("att:receiveImg");
      mark("att:redPoint");
      const cfg = E.config;
      if (cfg && cfg.authentication) {
        if (!part.attItemList) {
          throwAt("att:itemList.dataProvider");
          st.branch = "openAttestThrow";
          continue;
        }
        st.attItemData = cfg.authentication;
        mark("att:itemList");
      }
      // authentication 缺: itemList
      // 永不赋值照录
      let bad = null;
      for (const [id, key, markId] of [
          ["attCloseBtn", "attBoundClose",
            "att:closeBtn"],
          ["attGetBtn", "attBoundGet",
            "att:getBtn"]]) {
        if (!part[id]) { bad = markId; break; }
        st[key] = true;
        mark(markId);
      }
      if (bad) {
        throwAt(`${bad}.bind`);
        st.branch = "openAttestThrow";
        continue;
      }
      if (!part.attBtnScroller) {
        throwAt("att:btnScroller.bind");
        st.branch = "openAttestThrow";
        continue;
      }
      mark("att:btnScroller");
      st.attOpen = true;
      const ok = attUpdateInfo();
      st.branch = ok ? "openAttest"
        : "openAttestThrow";
    } else if (ev.type === "post32_3") {
      // 两窗 HFTK 同消息各自刷新
      if (st.dawOpen) dawUpdateInfo();
      let ok = true;
      if (st.attOpen) ok = attUpdateInfo();
      st.branch = ok ? "post32_3"
        : "post32_3Throw";
    } else if (ev.type === "clickDawanjiaGet") {
      if (!st.dawBoundGet) {
        st.action = "none";
        st.branch = "clickDawanjiaGetUnbound";
        continue;
      }
      // 无条件 send_32_11 只透出
      st.action = "send32_11";
      pend("send:32_11");
      st.branch = "clickDawanjiaGet";
    } else if (ev.type
        === "clickDawanjiaClose") {
      if (!st.dawBoundClose) {
        st.action = "none";
        st.branch
          = "clickDawanjiaCloseUnbound";
        continue;
      }
      st.dawOpen = false;
      st.viewSkinClass = null;
      st.action = "closeDawanjia";
      pend("closeView:FuLi360Win");
      st.branch = "clickDawanjiaClose";
    } else if (ev.type === "clickAttestGet") {
      if (!st.attBoundGet) {
        st.action = "none";
        st.branch = "clickAttestGetUnbound";
        continue;
      }
      const info = st.attGiftInfoNull
        ? null : E.info;
      if (!info) {
        st.action = "none";
        st.branch = "clickAttestGetNoInfo";
        continue;
      }
      if (info.fcmGiftFlag !== 0) {
        // Tips152 手机礼包文案照录
        st.tip = FULI360_TEXTS.tips152;
        st.action = "tip";
        pend("tip");
        st.branch = "clickAttestGet";
        continue;
      }
      const f = fcmOf(info);
      if (f.threw) {
        throwAt(f.threw);
        st.branch = "clickAttestGetThrow";
        continue;
      }
      if (f.value === 1) {
        st.action = "send32_14";
        pend("send:32_14:1,1");
      } else if (E.hasActorInfoFn) {
        // 平台实名外链只透出
        st.action = "actorInfoFunction";
        pend("external:ActorInfoFunction");
      } else {
        st.action = "none";
      }
      st.branch = "clickAttestGet";
    } else if (ev.type
        === "clickAttestClose") {
      if (!st.attBoundClose) {
        st.action = "none";
        st.branch = "clickAttestCloseUnbound";
        continue;
      }
      st.attOpen = false;
      st.action = "closeAttest";
      pend("closeView:Fuli360AttestationWin");
      st.branch = "clickAttestClose";
    } else if (ev.type === "tabChange") {
      // updatePag 空函数照录
      st.action = "none";
      st.branch = "tabChangeNoop";
    } else if (ev.type === "closeDawanjia") {
      // 只 $onClose+解绑, 无 super
      st.dawBoundClose = false;
      st.dawBoundGet = false;
      st.dawOpen = false;
      st.viewSkinClass = null;
      st.action = "close";
      st.branch = "closeDawanjia";
    } else if (ev.type === "closeAttest") {
      st.attBoundClose = false;
      st.attBoundGet = false;
      st.attOpen = false;
      st.attGiftInfoNull = true;
      st.action = "close";
      st.branch = "closeAttest";
    } else {
      pend("unknownEvent");
      st.branch = "unknownEvent";
    }
  }

  const want = [
    "daw:btnClose", "daw:btnGetGfit",
    "daw:descLab", "daw:itemList",
    "daw:redPoint",
    "att:tabBar", "att:getBtn",
    "att:receiveImg", "att:redPoint",
    "att:descLab", "att:itemList",
    "att:closeBtn", "att:btnScroller"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function fuli360ListItemsFor(data) {
  return (info) => {
    if (!data) return null;
    const path = String(info.path ?? "");
    // 两窗 itemList 同 id: 子清单
    // 构建时 path 未加前缀, 靠行
    // 皮肤名区分 (大玩家
    // ItemBaseSkin/认证
    // FuLi4366ItemSkin)
    if (path.includes("fuli360/")
        || info.itemRendererSkinName
          === "ItemBaseSkin") {
      if (info.id === "itemList")
        return Array.isArray(data.dawAwardData)
          ? data.dawAwardData
              .map((d) => ({ data: d }))
          : null;
      return null;
    }
    if (info.id === "tabBar")
      return Array.isArray(data.attTabData)
        ? data.attTabData
            .map((d) => ({ data: d }))
        : null;
    if (info.id === "itemList")
      return Array.isArray(data.attItemData)
        ? data.attItemData
            .map((d) => ({ data: d }))
        : null;
    return null;
  };
}

export function fuli360SkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: 主清单
// 认证窗 tabBar/itemList 行数、
// descLab 文案、三件显隐、两钮
// 绑钮; 大玩家窗 subList
// (FuLi360WinSkin 清单)
// dawOpen 时合并追加 (路径加
// fuli360/ 前缀) descLab/
// itemList/redPoint/两钮;
// 静态图按 resIndex 核 source
// 命中 (含内联/行皮肤闭包图)。
export function applyFuli360SkinData(
    list, data,
    { resIndex = null,
      subList = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    subNodes: 0,
    unassigned: data.unassigned ?? 0,
    pendingSegments:
      data.pendingSegments ?? [],
  };
  const att = (id) => list.items
    .find((i) => i.id === id
      && !i.path.includes("fuli360/"))
    ?? null;
  for (const id of ["tabBar", "itemList",
      "descLab", "getBtn", "receiveImg",
      "redPoint", "closeBtn",
      "btnScroller"])
    if (!att(id))
      stats.hostMissing.push(`att:${id}`);
  const set = (item, patch) => {
    if (!item) return;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      ...patch };
  };
  const desc = att("descLab");
  if (desc) {
    if (data.attDescText)
      desc.text = data.attDescText;
    set(desc, { text: data.attDescText });
  }
  const get = att("getBtn");
  if (get) get.visible = data.attGetVisible;
  set(get, { bound: data.attBoundGet,
    visible: data.attGetVisible,
    action: data.action });
  const recv = att("receiveImg");
  if (recv)
    recv.visible = data.attReceiveVisible;
  set(recv,
    { visible: data.attReceiveVisible });
  const red = att("redPoint");
  if (red) red.visible = data.attRedVisible;
  set(red, { visible: data.attRedVisible });
  set(att("closeBtn"),
    { bound: data.attBoundClose });
  set(att("tabBar"), {
    selectedIndex: data.attTabSelected,
    count: data.attTabData?.length ?? null });
  set(att("itemList"), {
    count: data.attItemData?.length
      ?? null });
  if (data.dawOpen && subList) {
    const merged = subList.items
      .map((item) => ({
        ...item,
        path: "fuli360"
          + (item.path
            ? `/${item.path}` : ""),
        depth: (item.depth ?? 0) + 1,
        runtimeData: {
          ...(item.runtimeData ?? {}),
          subView: FULI360_WIN_CLASS },
      }));
    const sub = (id) => merged
      .find((i) => i.id === id) ?? null;
    for (const id of ["btnClose",
        "btnGetGfit", "descLab",
        "itemList", "redPoint"])
      if (!sub(id))
        stats.hostMissing.push(`daw:${id}`);
    const dDesc = sub("descLab");
    if (dDesc) {
      if (data.dawDescText)
        dDesc.text = data.dawDescText;
      set(dDesc, { text: data.dawDescText });
    }
    const dRed = sub("redPoint");
    if (dRed)
      dRed.visible = data.dawRedVisible;
    set(dRed, { visible: data.dawRedVisible });
    set(sub("btnClose"),
      { bound: data.dawBoundClose });
    set(sub("btnGetGfit"), {
      bound: data.dawBoundGet,
      action: data.action });
    set(sub("itemList"), {
      count: data.dawAwardData?.length
        ?? null });
    stats.subNodes = merged.length;
    list.items.push(...merged);
  } else if (data.dawOpen) {
    stats.hostMissing.push(
      "fuli360(subList)");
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
