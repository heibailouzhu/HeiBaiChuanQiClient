// Ku25 超级 VIP 窗
// Ku25SuperVipSkin
// (1027x690, 单宿主+RuleIcon;
// Ku25 主窗 Ku25BoxRewardsWin
// id91 五页签不在本步, 拆宿主
// 先做超级 VIP 子窗)
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百二十三步,
// tips/common 系统第四十二步):
// 旧 main.min.js
// app.Ku25BoxSuperVipView
// (gIRYTi 子类, initUI
// OPENVIEW_CENTER:
// dragDropUI apay_bg2_png +
// biaoti_chaojivip +
// banner_ku25vip +
// bg_ku25vip_png + closeBtn
// 内联 apay_x2 + rechargeBtn/
// copyBtn Btn26Skin icon
// t_lijichongzhi/t_fuzhi
// (copyBtn 0.75 缩放) +
// qqLabel 皮肤默认硬编码
// 文本, 真号不入仓)。
// 入口: PlayFunConfig id92
// view=Ku25BoxSuperVipView
// cls/phoneCls=
// FuLiKu25SuperVipRuleIcon
// icon=icon_4366VIP (借 4366
// 图照录) pfIDArray[10001]
// layer6 sort14。
// 真实 PlatformKU25Config={}
// 空表: limit 缺失
// showLimit=undefined,
// rechargeSum>=undefined
// 恒假, qqLabel 恒隐照录;
// 样本注入合成 limit/kfQQ
// (synthetic, 真号不入仓)。
// 数据 getPayer.propSet
// .getRechargeSum() (累计
// 充值口径未核清)、
// Main.vZzwB.kfQQ (渠道注入
// 来源未核清)、
// KdbLz.qOtrbE.iFbP (手机版
// 标记)。
// 核旧怪癖:
// - open 不调 super.open;
//   序: 绑 recharge/close/copy
//   三钮 -> qqLabel.visible
//   =false -> showLimit=
//   config.limit (config 缺
//   在此抛, 三钮已绑 qq 已隐)
//   -> payer/propSet 存在且
//   getRechargeSum()>=
//   showLimit 才 qqLabel.text
//   =kfQQ 且 visible=true
//   (等号达标; 未达标 text
//   不动, 皮肤默认硬编码
//   文本残留但隐藏)。
// - copyBtn: qqLabel.visible
//   假只弹 language_System98
//   (文案未核清, 只透出码名);
//   显且手机版弹「手机版暂
//   不支持~」不复制; 显且非
//   手机建临时 input 复制
//   qqLabel.text 后弹
//   「复制成功」, 复制只透出。
// - rechargeBtn:
//   RechargeMgr.onPay("")
//   空参支付只透出不打开。
// - onClick switch 无 default,
//   未知 target 无动作;
//   closeBtn 关窗。
// - close: super.close 传
//   arguments 数组当单参,
//   解绑序 recharge/close/
//   copy, qqLabel 显隐/文本
//   不复位残留照录。
// - RuleIcon OGsurv=
//   [post_26_28]、eAvIy 空;
//   checkShowIcon 恒假 (入口
//   图标永不挂, 与 PlayFun
//   id92 配置矛盾照录),
//   checkShowRedPoint 恒 0。
// 安全: onPay/复制/关窗只
// 透出 pendingSegments,
// 不真支付不写剪贴板;
// 合成 limit/kfQQ 标注
// synthetic。
// 未核清: gIRYTi 基类调用序/
// limit 真实值 (现网空表)/
// getRechargeSum 口径/
// kfQQ 注入来源/Btn26Skin
// 内部/language_System98
// 文案/icon_4366VIP 借图是
// 残留还是共用/RuleIcon 恒
// 假时 id92 入口实际可达性。
import { resolveSource }
  from "./exml.mjs";

export const KU25_SUPER_VIP_SKIN = {
  name: "Ku25SuperVipSkin",
  width: 1027, height: 690 };
export const KU25_SUPER_VIP_CLASS
  = "Ku25BoxSuperVipView";
export const KU25_SUPER_VIP_ENTRY = {
  id: 92, layer: 6, sort: 14,
  icon: "icon_4366VIP",
  cls: "FuLiKu25SuperVipRuleIcon",
  pfIDArray: [10001] };

// RuleIcon: checkShowIcon 恒假、
// 红点恒 0 照录。
export function ku25SuperVipRuleIcon() {
  return { showIcon: false,
    redPoint: 0,
    ogSurv: ["post_26_28"],
    eAvIy: [] };
}

// 主状态机: events 喂 initUI/
// open/clickRecharge/clickCopy/
// clickClose/close, env 注入
// config (PlatformKU25Config,
// 缺省真实空表, null=表缺)/
// rechargeSum (null=无 payer
// 或 propSet)/kfQQ (合成)/
// isMobile, hosts 覆盖部件
// 存在性, prev 承接残留。
export function ku25SuperVipSkinData({
  events = [], hosts = {},
  prev = null, env = {},
} = {}) {
  const part = {
    rechargeBtn: true, closeBtn: true,
    copyBtn: true, qqLabel: true,
    ...hosts };
  const E = {
    config: {}, rechargeSum: null,
    kfQQ: "", isMobile: false,
    ...env };
  const st = prev ? { ...prev } : {
    skinName: KU25_SUPER_VIP_SKIN.name,
    className: KU25_SUPER_VIP_CLASS,
    branch: "empty",
    open: false,
    qqVisible: true,
    qqText: null,
    showLimit: null,
    boundRecharge: false,
    boundClose: false,
    boundCopy: false,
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

  for (const ev of events) {
    if (ev.type === "initUI") {
      st.branch = "initUI";
    } else if (ev.type === "open") {
      // 绑三钮序 recharge/close/copy
      let bad = null;
      for (const [id, key] of [
          ["rechargeBtn", "boundRecharge"],
          ["closeBtn", "boundClose"],
          ["copyBtn", "boundCopy"]]) {
        if (!part[id]) { bad = id; break; }
        st[key] = true;
        mark(id);
      }
      if (bad) {
        throwAt(`${bad}.bind`);
        st.branch = "openThrow";
        continue;
      }
      if (!part.qqLabel) {
        throwAt("qqLabel.visible");
        st.branch = "openThrow";
        continue;
      }
      st.qqVisible = false;
      mark("qqLabel.visible");
      // config 缺在此抛 (三钮已绑
      // qq 已隐照录); 空表 limit
      // 为 undefined 不抛
      if (!E.config) {
        throwAt("open:config.limit");
        st.branch = "openThrow";
        continue;
      }
      st.showLimit = E.config.limit;
      mark("showLimit");
      // 等号达标才赋 kfQQ 并显;
      // limit undefined/NaN 或无
      // payer 恒假, text 不动
      if (E.rechargeSum != null
          && E.rechargeSum >= st.showLimit) {
        st.qqText = E.kfQQ;
        mark("qqLabel.text");
        st.qqVisible = true;
      }
      st.open = true;
      st.branch = "open";
    } else if (ev.type === "clickRecharge") {
      if (!st.boundRecharge) {
        st.action = "none";
        st.branch = "clickRechargeUnbound";
        continue;
      }
      // onPay("") 支付只透出
      st.action = "onPay";
      pend("external:onPay:");
      st.branch = "clickRecharge";
    } else if (ev.type === "clickCopy") {
      if (!st.boundCopy) {
        st.action = "none";
        st.branch = "clickCopyUnbound";
        continue;
      }
      if (!st.qqVisible) {
        st.tip = "language_System98";
        st.action = "tipSystem98";
      } else if (E.isMobile) {
        st.tip = "手机版暂不支持~";
        st.action = "tipMobile";
      } else {
        // 复制 qqLabel.text 只透出
        pend("external:copy:qqLabel");
        st.tip = "复制成功";
        st.action = "copy";
      }
      st.branch = "clickCopy";
    } else if (ev.type === "clickClose") {
      if (!st.boundClose) {
        st.action = "none";
        st.branch = "clickCloseUnbound";
        continue;
      }
      st.open = false;
      st.action = "close";
      pend("closeView:Ku25BoxSuperVipView");
      st.branch = "clickClose";
    } else if (ev.type === "close") {
      st.boundRecharge = false;
      st.boundClose = false;
      st.boundCopy = false;
      st.open = false;
      // qqLabel 显隐/文本不复位
      st.action = "close";
      st.branch = "close";
    } else {
      pend("unknownEvent");
      st.branch = "unknownEvent";
    }
  }

  const want = [
    "rechargeBtn", "closeBtn",
    "copyBtn", "qqLabel.visible",
    "showLimit", "qqLabel.text"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function ku25SuperVipListItemsFor() {
  // 本窗无 List, 恒不展开
  return () => null;
}

export function ku25SuperVipSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// qqLabel 显隐/文本 (未赋值
// 不动皮肤默认)、三钮绑钮;
// 静态图按 resIndex 核
// source 命中 (含内联/
// Btn26Skin 闭包图)。
export function applyKu25SuperVipSkinData(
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
  for (const id of ["rechargeBtn",
      "closeBtn", "copyBtn", "qqLabel"])
    if (!find(id))
      stats.hostMissing.push(id);
  const set = (item, patch) => {
    if (!item) return;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      ...patch };
  };
  const qq = find("qqLabel");
  if (qq) qq.visible = data.qqVisible;
  set(qq, { visible: data.qqVisible,
    ...(data.qqText != null
      ? { text: data.qqText } : {}) });
  set(find("rechargeBtn"), {
    bound: data.boundRecharge,
    action: data.action });
  set(find("closeBtn"),
    { bound: data.boundClose });
  set(find("copyBtn"), {
    bound: data.boundCopy,
    action: data.action });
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
