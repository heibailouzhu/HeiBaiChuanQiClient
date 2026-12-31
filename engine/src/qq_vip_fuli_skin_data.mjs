// QQ 超级会员福利窗双宿主
// QQVipFuLiSkin + QQVipCodeSkin
// (二维码子窗, 主窗 EXML 不引用,
// codeBtn 点开 mAYZL.open)
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百一十八步,
// tips/common 系统第三十七步):
// 旧 main.min.js
// app.QQVipFuLiView
// (gIRYTi 子类, 构造
// showLimit=1e4, 皮肤 1027x690:
// dragDropUI apay_bg2_png +
// biaoti_4366vip 标题 (复用
// 4366 标题图, 非 QQ 专属) +
// banner_qqdating1 + bg_qqvip_png
// + closeBtn 61x57 x924 y57 内联
// apay_x2 + rechargeBtn/copyBtn/
// codeBtn 三钮 137x56 Btn26Skin
// (tq_btn 底 + iconDisplay,
// icon=t_lijichongzhi/t_fuzhi/
// t_erweima) + lab/lab2 居中
// 777 宽 + qqLabel);
// app.QQVipCodeView
// (gIRYTi 子类, percentWidth/
// Height=100, 皮肤 QQVipCodeSkin
// 无宽高: dialogMask alpha0.3
// scale9 + Group top227 宽420
// 内 bg_tipstc2_png scale9 +
// titleLabel「vip客服微信二维码」
// + weixincode_qq_png 230x230
// scale0.7 + dialogCloseBtn
// 60x60 内联 btn_guanbi3/4)。
// 入口 PlayFunConfig id77
// icon_4366VIP (图标亦复用
// 4366) view 本窗、cls
// QQVipFuLiRuleIcon, showNeed
// openDay1 level30。
// 真实数据: 累充
// propSet.getRechargeSum()
// =AP_DRAW_YB_COUNT, kfQQ
// =Main.vZzwB.kfQQ (渠道注入,
// 样本合成值不入仓真实号)。
// 核旧怪癖:
// - RuleIcon checkShowIcon
//   写死恒 return false:
//   入口永不挂主界面 (与
//   QQ 大厅特权窗同型残留),
//   OGsurv=[post_26_28,
//   post_updateLevel] 照挂
//   无 eAvIy 红点源。
// - open(...args 忽略): 依次
//   绑 closeBtn/rechargeBtn/
//   copyBtn/codeBtn onClick,
//   lab2.text=language_System97
//   验证提示, qqLabel.text=
//   kfQQ (未达门槛也先赋值,
//   仅靠 visible 遮), HFTK
//   postPlayerChange 绑
//   updateData 后立即调一次。
//   绑钮顺序在赋值前: 任一钮
//   缺失抛则 lab2/qqLabel/
//   updateData 全不执行。
// - updateData: need=showLimit
//   (10000) - getRechargeSum();
//   need>0: lab.text=
//   language_System102 替 %s
//   need——文案是「再充值%s
//   元宝就可以显示我的微信号
//   哦~」微信号而非 QQ 号
//   (QQ 版 System96 存在却
//   未用, 复制粘贴残留照录),
//   lab 显、qqLabel 隐、
//   copyBtn/codeBtn filters=
//   ARRAY_GRAY_FILTER 灰化
//   但 enabled 不动仍可点
//   (点之弹 System98);
//   rechargeBtn 永不灰化。
//   need<=0 (恰 10000 即达):
//   lab 隐 (text 残留不清)、
//   qqLabel 显、两钮 filters=
//   null。getPayer/propSet 缺
//   读 getRechargeSum 抛
//   (lab2/qqLabel 已赋值)。
// - onClick: closeBtn→
//   mAYZL.close(this) 只透出;
//   rechargeBtn→RechargeMgr.
//   onPay("") 空参只透出
//   (未达/已达都可点);
//   copyBtn 以 qqLabel.visible
//   为门 (非直接查累充):
//   显则建临时 input 填 kfQQ
//   execCommand("Copy") 复制,
//   无「复制成功」提示 (其余
//   平台同型窗有, 本窗缺照录),
//   隐则弹 language_System98
//   「您还不是超级会员」;
//   codeBtn 同门: 显则
//   mAYZL.open(QQVipCodeView)
//   只透出, 隐弹 System98。
//   qqLabel 皮肤默认 visible
//   =true: open 抛在
//   updateData 前时门误开。
// - QQVipCodeView open 只绑
//   dialogCloseBtn, 点之
//   mAYZL.close(this); 二维码
//   图静态 weixincode_qq_png
//   不赋值。close 两窗均
//   super+$onClose+解绑
//   (HFTK postPlayerChange
//   不显式解)。
// 安全: onPay/复制 QQ 号/
// 打开二维码子窗只透出
// pendingSegments, 不真支付/
// 不写剪贴板/不打开外链;
// kfQQ 样本合成、真实号
// 不入仓/报告。
// 未核清: gIRYTi 基类调用序/
// Main.vZzwB.kfQQ 注入来源/
// AP_DRAW_YB_COUNT 口径
// (累计充值元宝)/Btn26Skin
// iconDisplay 赋值时机/
// checkShowIcon 恒假是渠道
// 裁剪还是残留。
import { resolveSource }
  from "./exml.mjs";

export const QQ_VIP_FULI_SKIN = {
  name: "QQVipFuLiSkin",
  width: 1027, height: 690 };
export const QQ_VIP_CODE_SKIN = {
  name: "QQVipCodeSkin",
  width: null, height: null };
export const QQ_VIP_FULI_CLASS
  = "QQVipFuLiView";
export const QQ_VIP_CODE_CLASS
  = "QQVipCodeView";
export const QQ_VIP_FULI_ENTRY = {
  id: 77, icon: "icon_4366VIP",
  view: "app.QQVipFuLiView",
  cls: "app.QQVipFuLiRuleIcon",
  openDay: 1, level: 30 };
export const QQ_VIP_FULI_SHOW_LIMIT
  = 10000;
// language_System96/97/98/102
// 原文照录 (96 QQ 版未用)
export const QQ_VIP_FULI_TEXTS = {
  system96:
    "再充值%s元宝就可以显示我的QQ号哦~",
  system97:
    "验证填写信息：角色名，服务器，充值金额等，验证成功后，即可享受贴心服务。",
  system98:
    "|C:0xff7700&T:您还不是超级会员|",
  system102:
    "再充值%s元宝就可以显示我的微信号哦~",
  codeTitle: "vip客服微信二维码",
};

// QQVipFuLiRuleIcon:
// checkShowIcon 写死恒假,
// 入口永不挂; OGsurv 两消息。
export function qqVipFuLiRuleIcon() {
  return {
    showIcon: false,
    ogSurv: ["post_26_28",
      "post_updateLevel"],
    redPoint: 0 };
}

// 主状态机: events 喂 initUI/
// open/updateData/
// postPlayerChange/clickClose/
// clickRecharge/clickCopy/
// clickCode/codeClose/close,
// env 注入 rechargeSum
// (getRechargeSum)/kfQQ
// (样本合成)/hasPlayer,
// hosts 覆盖部件存在性,
// prev 承接残留。
export function qqVipFuLiSkinData({
  events = [], hosts = {},
  prev = null, env = {},
} = {}) {
  const part = {
    closeBtn: true, rechargeBtn: true,
    copyBtn: true, codeBtn: true,
    lab: true, lab2: true,
    qqLabel: true,
    dialogCloseBtn: true,
    ...hosts };
  const E = {
    rechargeSum: 0,
    kfQQ: "",
    hasPlayer: true, ...env };
  const st = prev ? { ...prev } : {
    skinName: QQ_VIP_FULI_SKIN.name,
    className: QQ_VIP_FULI_CLASS,
    branch: "empty",
    showLimit: QQ_VIP_FULI_SHOW_LIMIT,
    need: null,
    labText: "",
    labVisible: true,
    lab2Text: "",
    qqLabelText: "",
    // 皮肤默认 visible=true
    qqLabelVisible: true,
    copyGray: false,
    codeGray: false,
    boundClose: false,
    boundRecharge: false,
    boundCopy: false,
    boundCode: false,
    codeViewOpen: false,
    viewSkinClass: null,
    copied: false,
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
  const tip98 = () => {
    st.tip = QQ_VIP_FULI_TEXTS.system98;
    st.action = "tip";
    pend("tip");
  };
  const updateData = () => {
    if (!E.hasPlayer) {
      throwAt("getRechargeSum");
      return false;
    }
    const need = st.showLimit
      - E.rechargeSum;
    st.need = need;
    if (need > 0) {
      // System102 微信号文案照录
      st.labText = QQ_VIP_FULI_TEXTS
        .system102.replace("%s", need);
      mark("lab");
      st.labVisible = true;
      st.qqLabelVisible = false;
      mark("qqLabel");
      st.copyGray = true;
      st.codeGray = true;
      mark("copyBtn");
      mark("codeBtn");
    } else {
      // lab text 残留不清
      st.labVisible = false;
      mark("lab");
      st.qqLabelVisible = true;
      mark("qqLabel");
      st.copyGray = false;
      st.codeGray = false;
      mark("copyBtn");
      mark("codeBtn");
    }
    return true;
  };

  for (const ev of events) {
    if (ev.type === "initUI") {
      st.branch = "initUI";
    } else if (ev.type === "open") {
      let bad = null;
      for (const [id, key] of [
          ["closeBtn", "boundClose"],
          ["rechargeBtn", "boundRecharge"],
          ["copyBtn", "boundCopy"],
          ["codeBtn", "boundCode"]]) {
        if (!part[id]) { bad = id; break; }
        st[key] = true;
        mark(id);
      }
      if (bad) {
        throwAt(`${bad}.bind`);
        st.branch = "openThrow";
        continue;
      }
      if (!part.lab2) {
        throwAt("lab2.text");
        st.branch = "openThrow";
        continue;
      }
      st.lab2Text
        = QQ_VIP_FULI_TEXTS.system97;
      mark("lab2");
      if (!part.qqLabel) {
        throwAt("qqLabel.text");
        st.branch = "openThrow";
        continue;
      }
      // 未达门槛也先赋 kfQQ
      st.qqLabelText = E.kfQQ;
      mark("qqLabel");
      const ok = updateData();
      st.branch = ok ? "open" : "openThrow";
    } else if (ev.type === "updateData"
        || ev.type === "postPlayerChange") {
      const ok = updateData();
      st.branch = ok ? ev.type
        : "updateDataThrow";
    } else if (ev.type === "clickClose") {
      if (!st.boundClose) {
        st.action = "none";
        st.branch = "clickCloseUnbound";
        continue;
      }
      st.action = "closeSelf";
      pend("closeView:self");
      st.branch = "clickClose";
    } else if (ev.type === "clickRecharge") {
      if (!st.boundRecharge) {
        st.action = "none";
        st.branch = "clickRechargeUnbound";
        continue;
      }
      // onPay("") 空参只透出
      st.action = "onPay";
      pend("onPay:");
      st.branch = "clickRecharge";
    } else if (ev.type === "clickCopy") {
      if (!st.boundCopy) {
        st.action = "none";
        st.branch = "clickCopyUnbound";
        continue;
      }
      if (st.qqLabelVisible) {
        // execCommand Copy 只透出,
        // 无复制成功提示照录
        st.copied = true;
        st.action = "copyQQ";
        pend("copy:kfQQ");
      } else tip98();
      st.branch = "clickCopy";
    } else if (ev.type === "clickCode") {
      if (!st.boundCode) {
        st.action = "none";
        st.branch = "clickCodeUnbound";
        continue;
      }
      if (st.qqLabelVisible) {
        st.codeViewOpen = true;
        st.viewSkinClass
          = QQ_VIP_CODE_SKIN.name;
        st.action = "openCodeView";
        pend("openView:QQVipCodeView");
        mark("dialogCloseBtn");
      } else tip98();
      st.branch = "clickCode";
    } else if (ev.type === "codeClose") {
      if (!st.codeViewOpen) {
        st.action = "none";
        st.branch = "codeCloseUnopened";
        continue;
      }
      st.codeViewOpen = false;
      st.viewSkinClass = null;
      st.action = "closeCodeView";
      pend("closeView:QQVipCodeView");
      st.branch = "codeClose";
    } else if (ev.type === "close") {
      st.boundClose = false;
      st.boundRecharge = false;
      st.boundCopy = false;
      st.boundCode = false;
      st.action = "close";
      st.branch = "close";
    } else {
      pend("unknownEvent");
      st.branch = "unknownEvent";
    }
  }

  const want = ["closeBtn", "rechargeBtn",
    "copyBtn", "codeBtn", "lab", "lab2",
    "qqLabel", "dialogCloseBtn"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function qqVipFuLiListItemsFor() {
  return () => null;
}

export function qqVipFuLiSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: 主窗
// lab/lab2/qqLabel 文案显隐、
// 四钮绑钮/灰化; 二维码子窗
// subList (QQVipCodeSkin 清单)
// codeViewOpen 时合并追加
// (路径加 qqVipCode/ 前缀);
// 静态图按 resIndex 核 source
// 命中 (含 Btn26Skin 闭包图)。
export function applyQqVipFuLiSkinData(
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
  const win = (id) => list.items
    .find((i) => i.id === id
      && !i.path.includes("qqVipCode/"))
    ?? null;
  for (const id of ["closeBtn",
      "rechargeBtn", "copyBtn",
      "codeBtn", "lab", "lab2",
      "qqLabel"])
    if (!win(id))
      stats.hostMissing.push(id);
  const set = (item, patch) => {
    if (!item) return;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      ...patch };
  };
  const lab = win("lab");
  if (lab) {
    lab.visible = data.labVisible;
    if (data.labText) lab.text = data.labText;
    set(lab, { text: data.labText,
      visible: data.labVisible,
      need: data.need });
  }
  const lab2 = win("lab2");
  if (lab2) {
    if (data.lab2Text)
      lab2.text = data.lab2Text;
    set(lab2, { text: data.lab2Text });
  }
  const qq = win("qqLabel");
  if (qq) {
    qq.visible = data.qqLabelVisible;
    if (data.qqLabelText)
      qq.text = data.qqLabelText;
    set(qq, { text: data.qqLabelText,
      visible: data.qqLabelVisible });
  }
  set(win("closeBtn"), {
    bound: data.boundClose,
    action: data.action });
  set(win("rechargeBtn"), {
    bound: data.boundRecharge,
    gray: false });
  const copy = win("copyBtn");
  set(copy, { bound: data.boundCopy,
    gray: data.copyGray,
    // 灰化但 enabled 不动
    enabled: true });
  const code = win("codeBtn");
  set(code, { bound: data.boundCode,
    gray: data.codeGray,
    enabled: true });
  if (data.codeViewOpen && subList) {
    const merged = subList.items
      .map((item) => ({
        ...item,
        path: "qqVipCode"
          + (item.path
            ? `/${item.path}` : ""),
        depth: (item.depth ?? 0) + 1,
        runtimeData: {
          ...(item.runtimeData ?? {}),
          subView: QQ_VIP_CODE_CLASS,
          ...(item.id === "dialogCloseBtn"
            ? { bound: true } : {}) },
      }));
    stats.subNodes = merged.length;
    list.items.push(...merged);
  } else if (data.codeViewOpen) {
    stats.hostMissing.push(
      "qqVipCode(subList)");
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
