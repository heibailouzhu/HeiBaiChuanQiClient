// sogou 福利双宿主
// FuliSogouVipWinSkin (超级
// VIP 1027x690) +
// FuliSogouWeixinWinSkin
// (微信礼包 1027x690, 两窗
// 各自 RuleIcon 入口、互不
// 引用, 切片以 VIP 窗为主
// 清单、微信窗按
// viewSkinClass 合并; sogou
// 主窗 FuliSogouWin id94 与
// 微端窗不在本步)
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百二十一步,
// tips/common 系统第四十步):
// 旧 main.min.js
// app.FuliSogouVipWin (gIRYTi
// 子类, OPENVIEW_CENTER:
// dragDropUI apay_bg2_png +
// biaoti_chaojivip +
// banner_sougouvip +
// bg_sougouvip_png + closeBtn
// 61x57 内联 apay_x2 +
// rechargeBtn/copyBtn
// Btn26Skin icon
// t_lijichongzhi/t_fuzhi +
// lab/qqLabel, 无 lab2);
// app.FuliSogouWeixinWin
// (gIRYTi 子类, dragDropUI +
// biaoti_weixinlibao +
// bg_sogouwxlb_png + closeBtn
// 内联 apay_x2 + InputCode
// EditableText maxChars120
// prompt「<请输入激活码>」+
// wxBuyBtn Btn0Skin icon
// fl_jhm_btn_1)。
// 入口 PlayFunConfig id94
// icon_sgyxdt view 主窗 cls
// FuliSogouWinRuleIcon sort14、
// id95 icon_wxhb view 微信
// cls FuliSogouWeixinWinRuleIcon
// sort15、id96 icon_4366VIP
// (图标借 4366 照录) view VIP
// cls FuliSogouVipWinRuleIcon
// sort9, 均 pfIDArray[10001]
// openDay1 level1 layer6。
// 真实 PlatformSogouConfig={}
// 空表 (Level/LoginSogouConfig
// 亦空): limit 缺 showLimit=
// undefined, need=undefined-
// 累充=NaN, NaN>0 假走达标
// 分支 (lab 隐/qqLabel 显/
// copyBtn 不灰), 零累充也
// 显示 QQ 号照录; 样本注入
// 合成 limit 核未达标分支。
// qqLabel 值旧类构造器硬编码
// showLabValue (一串 QQ 号),
// 公开仓不复刻真号, env 注入
// 合成值标注 synthetic;
// copyBtn 复制的也是
// showLabValue 而非
// qqLabel.text 照录。
// 数据 fuliSogouInfo
// (FuLi4366Mgr.post_32_24:
// fuliSogouInfo || new 后
// readFuliInfo 原地读入同一
// 对象, 字段序 loginDays/
// isWxGift/microGiftFlag/
// noviceGiftFlag byte、
// loginGiftFlag/levelGiftFlag
// int、phoneBindGiftFlag
// byte) 与 getPayer.propSet.
// getRechargeSum()、
// FuliSogouInfo.loginWay
// (window.userInfo 派生)。
// 核旧怪癖:
// - 两窗 open 均不调
//   super.open; close 调
//   super.close.call(this,
//   arguments 数组) 传数组
//   当单参, 微信 close 另置
//   giftInfo=null。
// - VIP open 序: showLimit=
//   配置.limit (表缺则抛,
//   空表 undefined) -> 绑
//   close/recharge/copy ->
//   qqLabel=showLabValue ->
//   HFTK postPlayerChange ->
//   updateData。initUI 只调
//   super 无事。
// - updateData: need=
//   showLimit-累充; need>0
//   lab=System96 %s 填 need
//   显、qqLabel 隐、copyBtn
//   灰化 (filters 灰, 仍可点
//   弹 System98); 否则 lab
//   隐 (文案残留不清)、
//   qqLabel 显、copyBtn
//   filters=null。getPayer
//   空读 propSet 抛 (open 已
//   绑钮赋 qqLabel)。
// - VIP 点击: closeBtn 走
//   mAYZL.close(this);
//   rechargeBtn RechargeMgr.
//   onPay("") 外部支付只透出;
//   copyBtn qqLabel 显时
//   手机版 (iFbP) IrCm 弹
//   「手机版暂不支持~」、桌面
//   建 input 复制
//   showLabValue 只透出不真
//   复制且无成功提示 (与
//   Ku25 版有「复制成功」
//   不同照录); qqLabel 隐弹
//   System98 富文本「您还
//   不是超级会员」。
// - 微信 open 序: giftInfo=
//   fuliSogouInfo 快照 -> 绑
//   wxBuyBtn/closeBtn -> HFTK
//   postSogouGift/post_26_80,
//   不调 updateActorInfo
//   (已领开窗不自动关)。
//   post_32_24 原地复用同一
//   info 对象, 快照非空时
//   字段更新可见; 快照为空
//   时 post 新建对象快照仍
//   null, 点击与自动关都
//   无事照录。InputCode 代码
//   只读不赋值 (prompt 为
//   皮肤自带) 永未赋值照录。
// - updateActorInfo
//   (postSogouGift): giftInfo
//   && isWxGift 真值自动关窗
//   (含 2)。updateCode
//   (post_26_80): 0==e 发
//   send_32_24(loginWay)
//   重新拉 sogou 信息 (非
//   领取, 与 7game 发
//   send_32_11 不同), 非 0
//   无事。loginWay:
//   userInfo.isLocal 解析为
//   1 -> 1, wanclient mini
//   -> 2/skin -> 3, 否则 0;
//   userInfo 缺读 isLocal 抛。
// - wxBuyBtn (名 buy 实兑换):
//   giftInfo && (0==isWxGift
//   ? InputCode 非空才
//   send_26_63(码) 空码静默
//   无提示 : 弹 Tips124
//   「已经领取过了微信礼包
//   了」); isWxGift=2 点击走
//   已领提示、updateActorInfo
//   真值关窗。
// - RuleIcon 两枚 OGsurv 均
//   [post_26_28,
//   postSogouGift], eAvIy 空,
//   checkShowIcon 均基类 &&
//   fuliSogouInfo ? 挂 : 不挂
//   (已领照样挂、无关窗
//   副作用, 与 7game 微信
//   已领摘图标不同照录),
//   无 checkShowRedPoint
//   覆写走基类。
// 安全: onPay/send_26_63/
// send_32_24/复制 QQ/关窗只
// 透出 pendingSegments,
// 不真发包/不复制/不支付;
// 合成 limit/showLabValue
// 样本标注 synthetic。
// 未核清: gIRYTi 基类调用序/
// showLabValue 真号不入仓
// (样本合成)/limit 真实条目
// 形状 (现网空表)/Btn26Skin
// 与 Btn0Skin 内部/
// post_26_80 结果码语义/
// icon_4366VIP 借图是残留
// 还是共用/主窗与微端窗
// 未做。
import { resolveSource }
  from "./exml.mjs";

export const FULI_SOGOU_VIP_SKIN = {
  name: "FuliSogouVipWinSkin",
  width: 1027, height: 690 };
export const FULI_SOGOU_WX_SKIN = {
  name: "FuliSogouWeixinWinSkin",
  width: 1027, height: 690 };
export const FULI_SOGOU_VIP_CLASS
  = "FuliSogouVipWin";
export const FULI_SOGOU_WX_CLASS
  = "FuliSogouWeixinWin";
export const FULI_SOGOU_ENTRIES = [
  { id: 94, icon: "icon_sgyxdt",
    view: "app.FuliSogouWin",
    cls: "app.FuliSogouWinRuleIcon",
    pfIDArray: [10001],
    openDay: 1, level: 1, sort: 14 },
  { id: 95, icon: "icon_wxhb",
    view: "app.FuliSogouWeixinWin",
    cls: "app.FuliSogouWeixinWinRuleIcon",
    pfIDArray: [10001],
    openDay: 1, level: 1, sort: 15 },
  { id: 96, icon: "icon_4366VIP",
    view: "app.FuliSogouVipWin",
    cls: "app.FuliSogouVipWinRuleIcon",
    pfIDArray: [10001],
    openDay: 1, level: 1, sort: 9 },
];
// language 原文照录
export const FULI_SOGOU_TEXTS = {
  system96:
    "再充值%s元宝就可以显示我的QQ号哦~",
  system98:
    "|C:0xff7700&T:您还不是超级会员|",
  tips124:
    "|C:0xff7700&T:已经领取过了微信礼包了|",
  mobileNoCopy: "手机版暂不支持~",
  inputPrompt: "<请输入激活码>",
};

// FuliSogouInfo.loginWay 纯函数:
// userInfo 缺时读 isLocal 抛
// (旧 window.userInfo 同)。
export function fuliSogouLoginWay(
    userInfo) {
  if (userInfo.isLocal
      && 1 == parseInt(userInfo.isLocal))
    return 1;
  if (userInfo.wanclient) {
    if ("mini" == userInfo.wanclient)
      return 2;
    if ("skin" == userInfo.wanclient)
      return 3;
  }
  return 0;
}

// 两 RuleIcon: info 注入
// {isWxGift} 或 null,
// baseShow 基类 checkShowIcon。
// 已领照样挂、无副作用照录。
export function fuliSogouRuleIcons({
  info = null, baseShow = true,
} = {}) {
  const show = !!(baseShow && info);
  return {
    vip: {
      showIcon: show,
      ogSurv: ["post_26_28",
        "postSogouGift"],
      redPoint: null },
    wx: {
      showIcon: show,
      closeWxOnCheck: false,
      ogSurv: ["post_26_28",
        "postSogouGift"],
      redPoint: null },
  };
}

// 主状态机: events 喂 initUI/
// openVip/openWx/playerChange/
// clickVipClose/clickRecharge/
// clickCopy/clickWxBuy{input}/
// clickWxClose/
// postSogouGift{info}/
// post26_80{code}/closeVip/
// closeWx, env 注入 config
// (PlatformSogouConfig, 缺省
// 真实空表, null=表缺)/
// rechargeSum (null=无 payer)/
// showLabValue (合成)/isMobile/
// info (fuliSogouInfo 或 null)/
// loginWay, hosts 覆盖部件
// 存在性, prev 承接残留。
export function fuliSogouSkinData({
  events = [], hosts = {},
  prev = null, env = {},
} = {}) {
  const part = {
    vipCloseBtn: true,
    vipRechargeBtn: true,
    vipCopyBtn: true,
    vipLab: true,
    vipQqLabel: true,
    wxBuyBtn: true, wxCloseBtn: true,
    wxInputCode: true,
    ...hosts };
  const E = {
    config: {}, rechargeSum: 0,
    showLabValue: "SYNTH-QQ",
    isMobile: false,
    info: null, loginWay: 0,
    ...env };
  const st = prev ? { ...prev } : {
    skinName: FULI_SOGOU_VIP_SKIN.name,
    className: FULI_SOGOU_VIP_CLASS,
    branch: "empty",
    // VIP 窗
    vipOpen: false,
    showLimit: null,
    need: null,
    labText: "",
    labVisible: true,
    qqText: "",
    qqVisible: true,
    copyGray: false,
    vipBoundClose: false,
    vipBoundRecharge: false,
    vipBoundCopy: false,
    // 微信窗
    wxOpen: false,
    wxAutoClosed: false,
    wxGiftInfoNull: true,
    wxBoundBuy: false,
    wxBoundClose: false,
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
  const vipUpdateData = () => {
    if (E.rechargeSum == null) {
      throwAt("vip:getPayer.propSet");
      return false;
    }
    // 空表 limit undefined ->
    // need NaN, NaN>0 假走达标
    const need = st.showLimit
      - E.rechargeSum;
    st.need = need;
    if (need > 0) {
      if (!part.vipLab) {
        throwAt("vip:lab.text");
        return false;
      }
      st.labText = FULI_SOGOU_TEXTS
        .system96.replace("%s", need);
      st.labVisible = true;
      mark("vip:lab");
      st.qqVisible = false;
      st.copyGray = true;
    } else {
      // lab 文案残留不清照录
      st.labVisible = false;
      mark("vip:lab");
      st.qqVisible = true;
      st.copyGray = false;
    }
    mark("vip:qqLabel.visible");
    mark("vip:copyBtn.filters");
    return true;
  };

  for (const ev of events) {
    if (ev.type === "initUI") {
      st.branch = "initUI";
    } else if (ev.type === "openVip") {
      if (E.config == null) {
        throwAt("vip:PlatformSogouConfig.limit");
        st.branch = "openVipThrow";
        continue;
      }
      st.showLimit = E.config.limit;
      let bad = null;
      for (const [id, key, markId] of [
          ["vipCloseBtn", "vipBoundClose",
            "vip:closeBtn"],
          ["vipRechargeBtn",
            "vipBoundRecharge",
            "vip:rechargeBtn"],
          ["vipCopyBtn", "vipBoundCopy",
            "vip:copyBtn"]]) {
        if (!part[id]) { bad = markId; break; }
        st[key] = true;
        mark(markId);
      }
      if (bad) {
        throwAt(`${bad}.bind`);
        st.branch = "openVipThrow";
        continue;
      }
      if (!part.vipQqLabel) {
        throwAt("vip:qqLabel.text");
        st.branch = "openVipThrow";
        continue;
      }
      // 硬编码 showLabValue 合成注入
      st.qqText = E.showLabValue;
      mark("vip:qqLabel");
      st.vipOpen = true;
      const ok = vipUpdateData();
      st.branch = ok ? "openVip"
        : "openVipThrow";
    } else if (ev.type === "playerChange") {
      if (!st.vipOpen) {
        st.branch = "playerChangeNoVip";
        continue;
      }
      const ok = vipUpdateData();
      st.branch = ok ? "playerChange"
        : "playerChangeThrow";
    } else if (ev.type === "openWx") {
      // giftInfo 快照在绑钮之前,
      // 不调 updateActorInfo 照录
      st.wxGiftInfoNull = !E.info;
      let bad = null;
      for (const [id, key, markId] of [
          ["wxBuyBtn", "wxBoundBuy",
            "wx:wxBuyBtn"],
          ["wxCloseBtn", "wxBoundClose",
            "wx:closeBtn"]]) {
        if (!part[id]) { bad = markId; break; }
        st[key] = true;
        mark(markId);
      }
      if (bad) {
        throwAt(`${bad}.bind`);
        st.branch = "openWxThrow";
        continue;
      }
      st.wxOpen = true;
      st.wxAutoClosed = false;
      st.viewSkinClass
        = FULI_SOGOU_WX_SKIN.name;
      st.branch = "openWx";
    } else if (ev.type === "postSogouGift") {
      // post_32_24 原地复用同一
      // 对象: 快照非空字段更新
      // 可见; 快照空仍 null 照录
      const snapshotNull
        = st.wxGiftInfoNull;
      E.info = ev.info ?? null;
      if (!snapshotNull)
        st.wxGiftInfoNull = !E.info;
      if (st.wxOpen && !snapshotNull
          && E.info && E.info.isWxGift) {
        st.wxOpen = false;
        st.wxAutoClosed = true;
        st.viewSkinClass = null;
        pend("closeView:FuliSogouWeixinWin");
        st.branch = "postSogouGiftAutoClose";
      } else {
        st.branch = "postSogouGift";
      }
    } else if (ev.type === "post26_80") {
      if (!st.wxOpen) {
        st.branch = "post26_80NoWx";
        continue;
      }
      // 0==e 发 32_24(loginWay)
      // 重新拉信息, 非领取
      if (ev.code == 0) {
        st.action = "send32_24";
        pend(`send:32_24:${E.loginWay}`);
      } else {
        st.action = "none";
      }
      st.branch = "post26_80";
    } else if (ev.type === "clickVipClose") {
      if (!st.vipBoundClose) {
        st.action = "none";
        st.branch = "clickVipCloseUnbound";
        continue;
      }
      st.vipOpen = false;
      st.action = "closeVip";
      pend("closeView:FuliSogouVipWin");
      st.branch = "clickVipClose";
    } else if (ev.type === "clickRecharge") {
      if (!st.vipBoundRecharge) {
        st.action = "none";
        st.branch = "clickRechargeUnbound";
        continue;
      }
      // 外部支付只透出
      st.action = "onPay";
      pend("external:onPay:");
      st.branch = "clickRecharge";
    } else if (ev.type === "clickCopy") {
      if (!st.vipBoundCopy) {
        st.action = "none";
        st.branch = "clickCopyUnbound";
        continue;
      }
      if (st.qqVisible) {
        if (E.isMobile) {
          st.tip = FULI_SOGOU_TEXTS
            .mobileNoCopy;
          st.action = "tip";
          pend("tip");
        } else {
          // 复制 showLabValue 只
          // 透出不真复制, 无成功提示
          st.action = "copyShowLabValue";
          pend("external:copyShowLabValue");
        }
      } else {
        // 灰化仍可点弹 System98
        st.tip = FULI_SOGOU_TEXTS.system98;
        st.action = "tip";
        pend("tip");
      }
      st.branch = "clickCopy";
    } else if (ev.type === "clickWxBuy") {
      if (!st.wxBoundBuy) {
        st.action = "none";
        st.branch = "clickWxBuyUnbound";
        continue;
      }
      const info = st.wxGiftInfoNull
        ? null : E.info;
      if (!info) {
        st.action = "none";
        st.branch = "clickWxBuyNoInfo";
        continue;
      }
      if (info.isWxGift == 0) {
        const input = ev.input ?? "";
        if (input !== "") {
          st.action = "send26_63";
          pend("send:26_63");
        } else {
          // 空码静默无提示照录
          st.action = "none";
        }
      } else {
        st.tip = FULI_SOGOU_TEXTS.tips124;
        st.action = "tip";
        pend("tip");
      }
      st.branch = "clickWxBuy";
    } else if (ev.type === "clickWxClose") {
      if (!st.wxBoundClose) {
        st.action = "none";
        st.branch = "clickWxCloseUnbound";
        continue;
      }
      st.wxOpen = false;
      st.viewSkinClass = null;
      st.action = "closeWx";
      pend("closeView:FuliSogouWeixinWin");
      st.branch = "clickWxClose";
    } else if (ev.type === "closeVip") {
      st.vipBoundClose = false;
      st.vipBoundRecharge = false;
      st.vipBoundCopy = false;
      st.vipOpen = false;
      st.action = "close";
      st.branch = "closeVip";
    } else if (ev.type === "closeWx") {
      st.wxBoundBuy = false;
      st.wxBoundClose = false;
      st.wxOpen = false;
      // close 置 giftInfo=null
      st.wxGiftInfoNull = true;
      st.viewSkinClass = null;
      st.action = "close";
      st.branch = "closeWx";
    } else {
      pend("unknownEvent");
      st.branch = "unknownEvent";
    }
  }

  const want = [
    "vip:closeBtn", "vip:rechargeBtn",
    "vip:copyBtn",
    "vip:qqLabel", "vip:lab",
    "vip:qqLabel.visible",
    "vip:copyBtn.filters",
    "wx:wxBuyBtn", "wx:closeBtn",
    // InputCode 只读永不赋值照录
    "wx:InputCode"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function fuliSogouListItemsFor(data) {
  // 两窗无 List/TabBar
  return () => null;
}

export function fuliSogouSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => typeof v === "number"
      && Number.isNaN(v) ? "NaN" : v)
    : "none";
}

// 把数据赋值到绘制清单: 主清单
// VIP 窗 lab/qqLabel 文案与
// 显隐、copyBtn 灰化、三钮
// 绑钮; 微信窗 subList
// (FuliSogouWeixinWinSkin 清单)
// wxOpen 时合并追加 (路径加
// fulisogou/ 前缀) 两钮绑钮、
// InputCode prompt 皮肤自带
// 显形未赋值; 静态图按
// resIndex 核 source 命中
// (含内联/Btn 皮肤闭包图)。
export function applyFuliSogouSkinData(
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
  const vip = (id) => list.items
    .find((i) => i.id === id
      && !i.path.includes("fulisogou/"))
    ?? null;
  for (const id of ["closeBtn",
      "rechargeBtn", "copyBtn", "lab",
      "qqLabel"])
    if (!vip(id))
      stats.hostMissing.push(`vip:${id}`);
  const set = (item, patch) => {
    if (!item) return;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      ...patch };
  };
  const lab = vip("lab");
  if (lab) {
    if (data.labText) lab.text = data.labText;
    lab.visible = data.labVisible;
  }
  set(lab, { text: data.labText,
    visible: data.labVisible,
    need: Number.isNaN(data.need)
      ? "NaN" : data.need });
  const qq = vip("qqLabel");
  if (qq) {
    if (data.qqText) qq.text = data.qqText;
    qq.visible = data.qqVisible;
  }
  set(qq, { text: data.qqText,
    visible: data.qqVisible });
  set(vip("closeBtn"),
    { bound: data.vipBoundClose });
  set(vip("rechargeBtn"), {
    bound: data.vipBoundRecharge,
    action: data.action });
  set(vip("copyBtn"), {
    bound: data.vipBoundCopy,
    gray: data.copyGray,
    action: data.action });
  if (data.wxOpen && subList) {
    const merged = subList.items
      .map((item) => ({
        ...item,
        path: "fulisogou"
          + (item.path
            ? `/${item.path}` : ""),
        depth: (item.depth ?? 0) + 1,
        runtimeData: {
          ...(item.runtimeData ?? {}),
          subView: FULI_SOGOU_WX_CLASS },
      }));
    const sub = (id) => merged
      .find((i) => i.id === id) ?? null;
    for (const id of ["wxBuyBtn",
        "closeBtn", "InputCode"])
      if (!sub(id))
        stats.hostMissing.push(`wx:${id}`);
    set(sub("wxBuyBtn"), {
      bound: data.wxBoundBuy,
      action: data.action });
    set(sub("closeBtn"),
      { bound: data.wxBoundClose });
    // InputCode 只读未赋值显形
    set(sub("InputCode"), {
      assigned: false,
      prompt: FULI_SOGOU_TEXTS
        .inputPrompt });
    stats.subNodes = merged.length;
    list.items.push(...merged);
  } else if (data.wxOpen) {
    stats.hostMissing.push(
      "fulisogou(subList)");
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
