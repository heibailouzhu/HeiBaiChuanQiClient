// 充值 QRCode 渠道窗 1:1 界面数据
// 赋值层 (2026-12-29, 1:1 界面重写
// 第七十步, recharge 子窗第五步):
// 把旧 RechargeQRCodeView 赋值规则喂
// RechargeQRCodeSkin (458x573, 1110B:
// dragDropUI saomachongzhi2_png 整幅
// 背景 + closeBtn fuli4366_json.
// btn_smczx + rect 190x190 白底 +
// img 174x174 无 source 二维码位 +
// pf37 Group visible=false +
// linkLabel「+更多充值方式」x311
// visible=false + unusualGroup
// visible=false 内 unusualLabel
// 「渠道异常」)。注意另有
// Recharge37QRCodeView 共用同一皮肤,
// pf37/unusualGroup 是 37 窗的,
// 本窗从不赋值。
// 规则核旧 main.min.js
// app.RechargeQRCodeView (构造/
// initUI/open/linkClick/
// completeFunction/createImage/
// errorFunction/orderCompleteHttp/
// orderErrHttp/onClick/close):
// - 构造只设 skinName; initUI 只调
//   基类, 无任何赋值。
// - open(...args): n=args[0];
//   pfID==SOUGOU 时 dragDropUI.
//   source="saomachongzhi3_png"
//   (其它渠道不恢复默认, 重开残留
//   照录); 绑 closeBtn; rect.
//   visible=true; 新建 httpReq 绑
//   complete/error; img.visible=
//   false; linkLabel.visible=false、
//   x=311; 再按渠道分支:
//   ludashi 读 n.price/n.prodId 发
//   GET payUrl 拉码 (无参 open 时 n
//   未定义读 price 抛错, 基础赋值
//   已生效、请求未发, missingArg
//   显形), link 保持隐藏; sougou
//   link visible=true、textFlow=
//   "<u>"+language_Common_192
//   「前往官网充值」+"<u>" (畸形
//   闭合照录) 绑 linkClick, 读
//   n.price 发 GET (无参同样在赋
//   link 后抛错); aqiyi link 同显
//   x=192、textFlow="<u>更多充值
//   <u>", window.iqiyiPay=
//   createImage 全局回调 +
//   RechargeMgr.recharge; pf2144
//   link 同 aqiyi, GET payQRcode
//   包 payUrl2 拉码; shunwang
//   rect.visible=false、link 同
//   aqiyi, 另发订单号请求链
//   (orderCompleteHttp/orderErrHttp
//   再 XHR 拉码 createImage);
//   其它 pfID 无分支无请求, img/
//   link 隐藏、rect 显示。
// - completeFunction: response 松
//   比较 null/0/"" 时 img.visible=
//   false; 否则按渠道取图 (ludashi
//   JSON.parse 后 window.getQrcode、
//   sougou 直接 response、pf2144
//   "data:png;base64,"+response)
//   createImage, 异常弹「支付错误」
//   只透出; createImage t 为假不做
//   事, Image onload 才 img.visible
//   =true+texture, 无 onerror 载入
//   失败恒隐藏。errorFunction 弹
//   「支付接口请求错误」, 订单错误
//   同理只透出意图。
// - linkClick: sougou/aqiyi/
//   shunwang window.open 外链、
//   pf2144 调 RechargeMgr.recharge,
//   全只透出意图不打开不发请求。
//   所有外部请求/外链/全局回调只
//   透出意图, 标识 (uid/role_id/
//   token 等) 不入本层、不进日志。
// - close: 解绑 closeBtn/linkLabel、
//   httpReq=null, 不清 img.texture/
//   visible、linkLabel 文案/显隐/x、
//   dragDropUI.source、rect.visible,
//   残留照录; 未 open 先 close 读
//   httpReq 未定义抛错显形
//   (closeWithoutOpen)。重开 img 先
//   隐藏旧 texture 残留; linkLabel
//   先隐藏 x 复位 311 再按渠道赋
//   (文案不复位, ludashi/other 重开
//   旧文案残留但隐藏); rect 先 true
//   再 shunwang 置 false; dragDropUI
//   非 sougou 重开不恢复 (残留)。
// 未赋值口径: pf37/unusualGroup/
// unusualLabel 本窗恒不赋值计 3;
// dragDropUI 仅 sougou 赋 (或残留
// 已赋) 否则再计 1; 未 open 空态
// dragDropUI/rect/img/linkLabel
// 亦未赋再计 4 (合计 7)。
// 本层纯逻辑: 资源不入仓,
// 未赋值计数显形。
import { resolveSource } from "./exml.mjs";

export const RECHARGE_QRCODE_CHANNELS =
  ["ludashi", "sougou", "aqiyi",
   "pf2144", "shunwang", "other"];
export const RECHARGE_QRCODE_BG_DEFAULT =
  "saomachongzhi2_png";
export const RECHARGE_QRCODE_BG_SOUGOU =
  "saomachongzhi3_png";
export const RECHARGE_QRCODE_LINK_SOUGOU =
  "前往官网充值";
export const RECHARGE_QRCODE_LINK_MORE =
  "更多充值";
// 闭合误写第二个 <u> 畸形照录
export const rechargeQrCodeLinkFlow =
  (text) => "<u>" + text + "<u>";

// opened=false 未 open 空态 (皮肤
// 默认 drag 2_png/rect 显/img 显无
// source/link 隐藏 x311 默认文案);
// channel=渠道枚举; hasArg=open
// 是否带档位参数 (ludashi/sougou
// 无参抛错); qrState=open 后二维
// 码状态 pending/empty/loaded/
// error/loadfail/payerror/ordererror
// (仅 loaded 显 img); prev=close
// 残留。
export function rechargeQrCodeSkinData({
  opened = true, channel = "sougou",
  hasArg = true, qrState = "pending",
  prev = null,
} = {}) {
  const residual = !opened && prev != null;
  if (!opened && !prev) {
    return {
      opened, channel: null,
      qrState: null, missingArg: false,
      dragSource: null,
      rectVisible: null,
      imgVisible: null,
      imgTextureSet: false,
      linkVisible: null, linkX: null,
      linkText: null, linkFlow: null,
      linkAssigned: false,
      residual: false,
      closeWithoutOpen: true,
      unassigned: 7,
    };
  }
  if (residual) {
    return {
      opened, channel: prev.channel,
      qrState: prev.qrState,
      missingArg: prev.missingArg,
      dragSource: prev.dragSource,
      rectVisible: prev.rectVisible,
      imgVisible: prev.imgVisible,
      imgTextureSet: prev.imgTextureSet,
      linkVisible: prev.linkVisible,
      linkX: prev.linkX,
      linkText: prev.linkText,
      linkFlow: prev.linkFlow,
      linkAssigned: prev.linkAssigned,
      residual: true,
      closeWithoutOpen: false,
      unassigned: prev.unassigned,
    };
  }
  const ch = RECHARGE_QRCODE_CHANNELS
    .includes(channel) ? channel : "other";
  const missingArg = !hasArg
    && (ch === "ludashi" || ch === "sougou");
  // sougou 换背景图; 其它渠道不恢复
  // 默认, 沿用 prev 残留 (首开默认)
  const dragSource = ch === "sougou"
    ? RECHARGE_QRCODE_BG_SOUGOU
    : (prev?.dragSource
       ?? RECHARGE_QRCODE_BG_DEFAULT);
  const dragAssigned = dragSource
    !== RECHARGE_QRCODE_BG_DEFAULT;
  const linkText = ch === "sougou"
    ? RECHARGE_QRCODE_LINK_SOUGOU
    : (ch === "aqiyi" || ch === "pf2144"
       || ch === "shunwang")
    ? RECHARGE_QRCODE_LINK_MORE
    // ludashi/other 不赋文案, 旧文案
    // 残留但 link 隐藏
    : (prev?.linkText ?? null);
  const linkAssigned = ch !== "ludashi"
    && ch !== "other";
  const loaded = qrState === "loaded"
    && !missingArg;
  return {
    opened, channel: ch,
    qrState, missingArg,
    dragSource,
    rectVisible: ch !== "shunwang",
    imgVisible: loaded,
    // 重开旧 texture 不清, 新图未到
    // 前残留 (visible=false 不显)
    imgTextureSet: loaded
      || (prev?.imgTextureSet ?? false),
    linkVisible: linkAssigned,
    linkX: (ch === "aqiyi"
      || ch === "pf2144"
      || ch === "shunwang") ? 192 : 311,
    linkText,
    linkFlow: linkText != null
      ? rechargeQrCodeLinkFlow(linkText)
      : null,
    linkAssigned,
    residual: (prev?.imgTextureSet
      ?? false) || (prev != null
      && dragAssigned && ch !== "sougou")
      || (prev?.linkText != null
        && !linkAssigned),
    closeWithoutOpen: false,
    unassigned: 3 + (dragAssigned ? 0 : 1),
  };
}

// 旧外部二维码请求/订单链/全局回调/
// 官网外链只透出意图: 不发请求、
// 不打开、不暴露全局, 标识不入层。
export function rechargeQrCodeQrIntent(
    data) {
  if (!data?.opened || data.missingArg)
    return null;
  const kind = {
    ludashi: "rechargeQrCodeFetch",
    sougou: "rechargeQrCodeFetch",
    pf2144: "rechargeQrCodeFetch",
    aqiyi: "rechargeQrCodeIqiyiPay",
    shunwang: "rechargeQrCodeOrderChain",
  }[data.channel];
  return kind ? { kind,
    channel: data.channel,
    reproduced: false } : null;
}
export function rechargeQrCodeLinkIntent(
    data) {
  if (!data?.opened) return null;
  const kind = {
    sougou: "rechargeQrCodePayLink",
    aqiyi: "rechargeQrCodePayLink",
    shunwang: "rechargeQrCodePayLink",
    pf2144: "rechargeQrCodeMgrRecharge",
  }[data.channel];
  return kind ? { kind,
    channel: data.channel,
    reproduced: false } : null;
}

export function rechargeQrCodeListItemsFor(
    data) {
  return () => null;
}

export function rechargeQrCodeSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: dragDropUI
// 换图 (仅 sougou/残留非默认时)、
// rect/img 显隐、linkLabel 显隐/x/
// 文案+畸形 textFlow (二维码图为
// 外部数据不走 resIndex); pf37/
// unusualGroup 本窗不赋保持皮肤
// 默认隐藏; 最后按父链重算
// effectiveVisible。
export function applyRechargeQrCodeSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    itemsAssigned: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  for (const id of ["dragDropUI", "rect",
      "img", "linkLabel", "pf37",
      "unusualGroup", "unusualLabel"]) {
    if (!byId(id)) stats.hostMissing.push(id);
  }
  const drag = byId("dragDropUI");
  if (drag && data.dragSource != null
      && data.dragSource
        !== RECHARGE_QRCODE_BG_DEFAULT) {
    stats.itemsAssigned += 1;
    if (resIndex) {
      const resolved = resolveSource(
        resIndex, data.dragSource);
      if (resolved) stats.sourceHit++;
      else stats.sourceMissing++;
      drag.image = {
        source: data.dragSource, resolved,
        missing: !resolved,
        sourceEmpty: false };
    } else {
      drag.image = {
        source: data.dragSource,
        resolved: null, missing: null,
        sourceEmpty: false };
    }
    drag.runtimeData = {
      ...(drag.runtimeData ?? {}),
      source: data.dragSource,
      channel: data.channel,
      residual: data.residual };
  }
  const rect = byId("rect");
  if (rect && data.rectVisible != null) {
    stats.itemsAssigned += 1;
    rect.visible = data.rectVisible;
    rect.runtimeData = {
      ...(rect.runtimeData ?? {}),
      visible: data.rectVisible,
      channel: data.channel };
  }
  const img = byId("img");
  if (img && data.imgVisible != null) {
    stats.itemsAssigned += 1;
    img.visible = data.imgVisible;
    img.runtimeData = {
      ...(img.runtimeData ?? {}),
      qrState: data.qrState,
      textureSet: data.imgTextureSet,
      missingArg: data.missingArg,
      residual: data.residual };
  }
  const link = byId("linkLabel");
  if (link && data.linkVisible != null) {
    stats.itemsAssigned += 1;
    link.visible = data.linkVisible;
    if (data.linkX != null)
      link.rect = { ...link.rect,
        x: data.linkX };
    if (data.linkText != null && link.label)
      link.label = { ...link.label,
        text: data.linkText };
    link.runtimeData = {
      ...(link.runtimeData ?? {}),
      visible: data.linkVisible,
      x: data.linkX,
      text: data.linkText,
      textFlow: data.linkFlow,
      assigned: data.linkAssigned,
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
