// 7game 福利双宿主
// Fuli7GameVipWinSkin (超级
// VIP 1027x690) +
// Fuli7GameWXGiftWinSkin
// (微信礼包 1027x690, 两窗
// 各自 RuleIcon 入口、互不
// 引用, 切片以 VIP 窗为主
// 清单、微信窗按
// viewSkinClass 合并)
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百二十步,
// tips/common 系统第三十九步):
// 旧 main.min.js
// app.Fuli7GameVipWin (gIRYTi
// 子类, OPENVIEW_CENTER:
// dragDropUI apay_bg2_png +
// biaoti_chaojivip +
// banner_7youvip_png +
// bg_7youjqfuli_png + closeBtn
// 61x57 内联 apay_x2 +
// rechargeBtn/copyBtn
// Btn26Skin icon
// t_lijichongzhi/t_fuzhi +
// lab/lab2/qqLabel);
// app.Fuli7GameWXGiftWin
// (gIRYTi 子类, dragDropUI +
// biaoti_weixinlibao +
// wx_bg_7youxi_png + closeBtn
// 内联 apay_x2 + InputCode
// EditableText maxChars120
// prompt「<请输入激活码>」+
// wxBuyBtn Btn0Skin icon
// fl_jhm_btn_1)。
// 入口 PlayFunConfig id81
// icon_4366VIP (图标借 4366
// 照录) view VIP cls
// Fuli7GameVipRuleIcon、
// id82 icon_wxhb view 微信
// cls Fuli7GameWXGiftRuleIcon、
// id83 icon_7you_chaihongbao
// 无 view cls
// Fuli7GameCaiGiftRuleIcon、
// id84 icon_7you_fuli 无 view
// cls Fuli7GameFuLiQunRuleIcon,
// 均 pfIDArray[10001]
// openDay1 level1 sort9/13/14/15。
// 真实 Platform7youxiConfig={}
// 空表: limit 缺 showLimit=
// undefined, need=undefined-
// 累充=NaN, NaN>0 假走达标
// 分支 (lab 隐/qqLabel 显/
// copyBtn 不灰), 零累充也
// 显示 QQ 号照录; 样本注入
// 合成 limit 核未达标分支。
// 数据 fuli7gameInfo
// (FuLi4366Mgr.post_32_4 读
// 一 byte isWxGift 新建对象)
// 与 Main.vZzwB.kfQQ、
// getPayer.propSet.
// getRechargeSum()。
// 核旧怪癖:
// - 两窗 open 均不调
//   super.open (与 360 大玩家
//   同、认证窗调不一致照录);
//   close 调 super.close.
//   call(this, arguments 数组)
//   传数组当单参。
// - VIP open 序: showLimit=
//   配置.limit (表缺则抛,
//   空表 undefined) -> 绑
//   close/recharge/copy ->
//   lab2=System97 -> qqLabel=
//   Main.vZzwB.kfQQ (vZzwB 缺
//   抛, 三钮已绑 lab2 已赋)
//   -> HFTK postPlayerChange
//   -> updateData。initUI 只
//   调 super 无事。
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
//   绑钮赋 lab2/qqLabel)。
// - VIP 点击: closeBtn 走
//   mAYZL.close(this);
//   rechargeBtn RechargeMgr.
//   onPay("") 外部支付只透出;
//   copyBtn qqLabel 显时
//   手机版 (iFbP) 弹「手机版
//   暂不支持~」、桌面建 input
//   复制 kfQQ 只透出不真复制;
//   qqLabel 隐弹 System98
//   富文本「您还不是超级
//   会员」。
// - 微信 open: 绑 wxBuyBtn/
//   closeBtn, HFTK post_32_4/
//   post_26_80, giftInfo=
//   fuli7gameInfo 快照 (open
//   时空则点击无事, 直到
//   post_32_4 刷新), 不调
//   updateActorInfo (已领开窗
//   不自动关, 靠 RuleIcon
//   检查关)。InputCode 代码
//   只读不赋值 (prompt 为
//   皮肤自带) 永未赋值照录。
// - updateActorInfo (post_32_4):
//   giftInfo 刷新, isWxGift
//   真值自动关窗 (含 2)。
//   updateCode (post_26_80):
//   0==e 发 send_32_11 (与
//   360 大玩家领取同命令号
//   跨平台复用照录), 非 0
//   无事。
// - wxBuyBtn (名 buy 实兑换):
//   giftInfo && (0==isWxGift
//   ? InputCode 非空才
//   send_26_63(码) 空码静默
//   无提示 : 弹 Tips124
//   「已经领取过了微信礼包
//   了」); isWxGift=2 点击走
//   已领提示、updateActorInfo
//   真值关窗、RuleIcon 判
//   1== 不成立照样挂图标,
//   三口径不一致照录。
// - RuleIcon 四枚 OGsurv:
//   VIP/拆红包/福利群
//   [post_26_28]、微信
//   [post_26_28,post_32_4],
//   eAvIy 全空。VIP/拆红包/
//   福利群 checkShowIcon 恒
//   false 永不挂 (id83/84 无
//   view 本就靠点击外链,
//   恒假后连外链都到不了);
//   拆红包 checkShowRedPoint
//   恒 true (图标永不挂红点
//   无从亮); 拆红包 onClick
//   window.open(window.webUrl)、
//   福利群 window.open(
//   window.kfQQGroupUrl) 只
//   透出, VIP 无 onClick 覆写
//   走基类。微信 checkShowIcon:
//   基类 && info ? 1==isWxGift
//   ? 顺手关微信窗且不挂 :
//   挂 : 不挂 (基类假时已领
//   也不关窗)。
// 安全: onPay/send_26_63/
// send_32_11/复制 QQ/
// window.open 外链/关窗只
// 透出 pendingSegments,
// 不真发包/不打开外链/
// 不复制/不支付; 合成
// limit/kfQQ 样本标注
// synthetic 不入真实号。
// 未核清: gIRYTi 基类调用序/
// Main.vZzwB.kfQQ 与
// window.webUrl/kfQQGroupUrl
// 注入来源/limit 真实条目
// 形状 (现网空表)/Btn26Skin
// 与 Btn0Skin 内部/
// post_26_80 结果码语义/
// icon_4366VIP 借图是残留
// 还是共用。
import { resolveSource }
  from "./exml.mjs";

export const FULI7GAME_VIP_SKIN = {
  name: "Fuli7GameVipWinSkin",
  width: 1027, height: 690 };
export const FULI7GAME_WX_SKIN = {
  name: "Fuli7GameWXGiftWinSkin",
  width: 1027, height: 690 };
export const FULI7GAME_VIP_CLASS
  = "Fuli7GameVipWin";
export const FULI7GAME_WX_CLASS
  = "Fuli7GameWXGiftWin";
export const FULI7GAME_ENTRIES = [
  { id: 81, icon: "icon_4366VIP",
    view: "app.Fuli7GameVipWin",
    cls: "app.Fuli7GameVipRuleIcon",
    pfIDArray: [10001],
    openDay: 1, level: 1, sort: 9 },
  { id: 82, icon: "icon_wxhb",
    view: "app.Fuli7GameWXGiftWin",
    cls: "app.Fuli7GameWXGiftRuleIcon",
    pfIDArray: [10001],
    openDay: 1, level: 1, sort: 13 },
  { id: 83,
    icon: "icon_7you_chaihongbao",
    view: null,
    cls: "app.Fuli7GameCaiGiftRuleIcon",
    pfIDArray: [10001],
    openDay: 1, level: 1, sort: 14 },
  { id: 84, icon: "icon_7you_fuli",
    view: null,
    cls: "app.Fuli7GameFuLiQunRuleIcon",
    pfIDArray: [10001],
    openDay: 1, level: 1, sort: 15 },
];
// language 原文照录
export const FULI7GAME_TEXTS = {
  system96:
    "再充值%s元宝就可以显示我的QQ号哦~",
  system97:
    "验证填写信息：角色名，服务器，充值金额等，验证成功后，即可享受贴心服务。",
  system98:
    "|C:0xff7700&T:您还不是超级会员|",
  tips124:
    "|C:0xff7700&T:已经领取过了微信礼包了|",
  mobileNoCopy: "手机版暂不支持~",
  inputPrompt: "<请输入激活码>",
};

// 四 RuleIcon: info 注入
// {isWxGift} 或 null,
// baseShow 基类 checkShowIcon。
export function fuli7gameRuleIcons({
  info = null, baseShow = true,
} = {}) {
  const claimed = !!info
    && info.isWxGift == 1;
  return {
    // 恒假永不挂, 无 onClick 覆写
    vip: {
      showIcon: false,
      ogSurv: ["post_26_28"],
      redPoint: null,
      clickAction: "base" },
    wx: {
      showIcon: !!(baseShow && info
        && !claimed),
      // 已领检查顺手关微信窗
      closeWxOnCheck:
        !!(baseShow && info && claimed),
      ogSurv: ["post_26_28", "post_32_4"],
      redPoint: null },
    // 恒假永不挂, 红点恒真无从亮
    cai: {
      showIcon: false,
      ogSurv: ["post_26_28"],
      redPoint: true,
      clickAction: "openWebUrl" },
    qun: {
      showIcon: false,
      ogSurv: ["post_26_28"],
      redPoint: null,
      clickAction: "openKfQQGroupUrl" },
  };
}

// 主状态机: events 喂 initUI/
// openVip/openWx/playerChange/
// clickVipClose/clickRecharge/
// clickCopy/clickWxBuy{input}/
// clickWxClose/post32_4{info}/
// post26_80{code}/closeVip/
// closeWx, env 注入 config
// (Platform7youxiConfig, 缺省
// 真实空表, null=表缺)/
// rechargeSum (null=无 payer)/
// kfQQ (undefined=vZzwB 缺)/
// isMobile/info (fuli7gameInfo
// 或 null), hosts 覆盖部件
// 存在性, prev 承接残留。
export function fuli7gameSkinData({
  events = [], hosts = {},
  prev = null, env = {},
} = {}) {
  const part = {
    vipCloseBtn: true,
    vipRechargeBtn: true,
    vipCopyBtn: true,
    vipLab: true, vipLab2: true,
    vipQqLabel: true,
    wxBuyBtn: true, wxCloseBtn: true,
    wxInputCode: true,
    ...hosts };
  const E = {
    config: {}, rechargeSum: 0,
    kfQQ: "SYNTH-QQ", isMobile: false,
    info: null,
    ...env };
  const st = prev ? { ...prev } : {
    skinName: FULI7GAME_VIP_SKIN.name,
    className: FULI7GAME_VIP_CLASS,
    branch: "empty",
    // VIP 窗
    vipOpen: false,
    showLimit: null,
    need: null,
    labText: "",
    labVisible: true,
    lab2Text: "",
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
      st.labText = FULI7GAME_TEXTS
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
        throwAt("vip:Platform7youxiConfig.limit");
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
      if (!part.vipLab2) {
        throwAt("vip:lab2.text");
        st.branch = "openVipThrow";
        continue;
      }
      st.lab2Text = FULI7GAME_TEXTS.system97;
      mark("vip:lab2");
      if (E.kfQQ === undefined) {
        throwAt("vip:Main.vZzwB.kfQQ");
        st.branch = "openVipThrow";
        continue;
      }
      if (!part.vipQqLabel) {
        throwAt("vip:qqLabel.text");
        st.branch = "openVipThrow";
        continue;
      }
      st.qqText = E.kfQQ;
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
      // giftInfo 快照, 不调
      // updateActorInfo 照录
      st.wxGiftInfoNull = !E.info;
      st.wxOpen = true;
      st.wxAutoClosed = false;
      st.viewSkinClass
        = FULI7GAME_WX_SKIN.name;
      st.branch = "openWx";
    } else if (ev.type === "post32_4") {
      E.info = ev.info ?? null;
      st.wxGiftInfoNull = !E.info;
      if (st.wxOpen && E.info
          && E.info.isWxGift) {
        st.wxOpen = false;
        st.wxAutoClosed = true;
        st.viewSkinClass = null;
        pend("closeView:Fuli7GameWXGiftWin");
        st.branch = "post32_4AutoClose";
      } else {
        st.branch = "post32_4";
      }
    } else if (ev.type === "post26_80") {
      if (!st.wxOpen) {
        st.branch = "post26_80NoWx";
        continue;
      }
      // 0==e 发 32_11 跨平台复用
      if (ev.code == 0) {
        st.action = "send32_11";
        pend("send:32_11");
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
      pend("closeView:Fuli7GameVipWin");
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
          st.tip = FULI7GAME_TEXTS
            .mobileNoCopy;
          st.action = "tip";
          pend("tip");
        } else {
          // 复制 kfQQ 只透出不真复制
          st.action = "copyKfQQ";
          pend("external:copyKfQQ");
        }
      } else {
        // 灰化仍可点弹 System98
        st.tip = FULI7GAME_TEXTS.system98;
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
        st.tip = FULI7GAME_TEXTS.tips124;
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
      pend("closeView:Fuli7GameWXGiftWin");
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
    "vip:copyBtn", "vip:lab2",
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

export function fuli7gameListItemsFor(data) {
  // 两窗无 List/TabBar
  return () => null;
}

export function fuli7gameSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => typeof v === "number"
      && Number.isNaN(v) ? "NaN" : v)
    : "none";
}

// 把数据赋值到绘制清单: 主清单
// VIP 窗 lab/lab2/qqLabel 文案
// 与显隐、copyBtn 灰化、三钮
// 绑钮; 微信窗 subList
// (Fuli7GameWXGiftWinSkin 清单)
// wxOpen 时合并追加 (路径加
// fuli7game/ 前缀) 两钮绑钮、
// InputCode prompt 皮肤自带
// 显形未赋值; 静态图按
// resIndex 核 source 命中
// (含内联/Btn 皮肤闭包图)。
export function applyFuli7gameSkinData(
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
      && !i.path.includes("fuli7game/"))
    ?? null;
  for (const id of ["closeBtn",
      "rechargeBtn", "copyBtn", "lab",
      "lab2", "qqLabel"])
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
  const lab2 = vip("lab2");
  if (lab2 && data.lab2Text)
    lab2.text = data.lab2Text;
  set(lab2, { text: data.lab2Text });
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
        path: "fuli7game"
          + (item.path
            ? `/${item.path}` : ""),
        depth: (item.depth ?? 0) + 1,
        runtimeData: {
          ...(item.runtimeData ?? {}),
          subView: FULI7GAME_WX_CLASS },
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
      prompt: FULI7GAME_TEXTS
        .inputPrompt });
    stats.subNodes = merged.length;
    list.items.push(...merged);
  } else if (data.wxOpen) {
    stats.hostMissing.push(
      "fuli7game(subList)");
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
