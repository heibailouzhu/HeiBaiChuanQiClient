// 充值 Request 等待窗 1:1 界面数据
// 赋值层 (2026-12-29, 1:1 界面重写
// 第六十八步, recharge 子窗第三步):
// 把旧 RechargeRequestView 赋值规则喂
// RechargeRequestSkin (400x300, 全
// recharge 皮肤最小: Rect 100%x100%
// fillAlpha=0.3 半透明遮罩 + tipsLabel
// text="" size=26 width=100% 居中)。
// 选此张理由: 余下五张渠道皮肤
// (4366/F1/QQ/QRCode/Request) 中
// 字节最小 (329B)、节点最少 (2)、
// 无配置表/列表/渠道分支, 最独立。
// 规则核旧 main.min.js
// RechargeRequestView (构造/initUI/
// close, 无 open 覆写):
// - 构造: percentWidth=100、
//   percentHeight=100 (覆盖皮肤
//   400x300 撑满父容器), skinName=
//   RechargeRequestSkin。
// - initUI: 唯一赋值 tipsLabel.text=
//   language_Error_101「正在拉起
//   支付...\n如果长时间无响应，请
//   检测网络状况重新购买」(文案在
//   main.min.js 语言表, 非 config)。
// - close: 只调基类 close, 不清
//   tipsLabel; 重开 initUI 不重跑,
//   文案残留照录 (与首次赋值同值,
//   外观无差, 本层以 residual 显形)。
// - 无 closeBtn/点击处理: 本窗由
//   RechargeMgr 拉订单 HttpRequest
//   前 open, complete/error/10 秒
//   超时 close; 订单请求与支付通道
//   只透出意图不复刻、不发请求。
// 本层纯逻辑: 资源不入仓,
// 未赋值计数显形。
export const RECHARGE_REQUEST_TIPS_TEXT =
  "正在拉起支付...\n"
  + "如果长时间无响应，请检测网络状况重新购买";

// inited=false 未 initUI 空态 (皮肤
// 默认 tipsLabel=""); prev=close 后
// 残留 {tipsText}; inited=true 且
// prev 已有文案为重开残留不重赋值。
export function rechargeRequestSkinData({
  inited = true, prev = null,
} = {}) {
  const prevText = prev?.tipsText ?? null;
  let tipsText = prevText;
  let tipsAssigned = false;
  if (inited && prevText == null) {
    tipsText = RECHARGE_REQUEST_TIPS_TEXT;
    tipsAssigned = true;
  }
  return {
    inited,
    percentWidth: 100,
    percentHeight: 100,
    tipsText,
    tipsAssigned,
    residual: prevText != null,
    unassigned: tipsText == null ? 1 : 0,
  };
}

// 旧 RechargeMgr 拉订单意图透出:
// 本窗只作等待遮罩, 订单 HttpRequest
// 与后续支付不复刻、不发请求。
export function rechargeRequestOrderIntent() {
  return { kind: "rechargeRequestOrder",
    reproduced: false };
}

export function rechargeRequestListItemsFor(
    data) {
  return () => null;
}

export function rechargeRequestSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: tipsLabel
// 文案 (空态不赋值保留皮肤默认 "");
// 最后按父链重算 effectiveVisible。
export function applyRechargeRequestSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    itemsAssigned: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const tips = byId("tipsLabel");
  if (!tips) stats.hostMissing.push(
    "tipsLabel");
  if (tips && data.tipsText != null) {
    stats.itemsAssigned = 1;
    if (tips.label)
      tips.label = { ...tips.label,
        text: data.tipsText };
    tips.runtimeData = {
      ...(tips.runtimeData ?? {}),
      text: data.tipsText,
      residual: data.residual };
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentOf = (item) => {
    let p = item.path;
    while (true) {
      const idx = Math.max(
        p.lastIndexOf("/"),
        p.lastIndexOf("@"));
      if (idx <= 0) return null;
      p = p.slice(0, idx);
      const parent = byPath.get(p);
      if (parent && parent !== item)
        return parent;
    }
  };
  for (const item of list.items) {
    const parent = parentOf(item);
    item.effectiveVisible =
      (parent ? parent.effectiveVisible
        : true) && item.visible;
  }
  return stats;
}
