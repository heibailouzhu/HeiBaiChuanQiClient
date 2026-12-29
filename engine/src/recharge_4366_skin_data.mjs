// 充值 4366 渠道窗 1:1 界面数据
// 赋值层 (2026-12-29, 1:1 界面重写
// 第六十九步, recharge 子窗第四步):
// 把旧 Recharge4366View 赋值规则喂
// Recharge4366Skin (458x573, 余下四张
// 渠道皮肤 4366/F1/QQ/QRCode 中字节
// 最小 468B、节点最少 4: dragDropUI
// saomachongzhi2_png 整幅背景 +
// closeBtn fuli4366_json.btn_smczx +
// img 174x174 无 source 二维码位 +
// linkLabel「前往官网充值」)。
// 规则核旧 main.min.js
// Recharge4366View (构造/initUI/open/
// linkClick/completeFunction/
// errorFunction/onClick/close):
// - 构造只设 skinName; initUI 只调
//   基类, 无任何赋值。
// - open: 绑 closeBtn, linkLabel.
//   textFlow=qYVI("<u>"+language_
//   Common_192「前往官网充值」+
//   "<u>")——闭合写成第二个 <u>
//   畸形照录 (文案与皮肤默认同值);
//   img.visible=false 后发 GET
//   window.webUrl+"/qrcode?server=
//   <originalSrvid>&uname=<openID>
//   &role_id=<roleId>" 拉二维码图,
//   外部请求只透出意图不发请求、
//   标识不入本层。
// - completeFunction: response 松
//   比较 null/0/"" 时 img 保持隐藏;
//   否则 new Image src=response,
//   onload 才 img.visible=true 并设
//   texture; 无 onerror, 图载入失败
//   img 恒隐藏。errorFunction 空体,
//   请求失败同样恒隐藏。
// - linkClick: window.open(webUrl+
//   "/pay?gid=4650&server=..&uname=
//   ..") 外链只透出意图不打开。
// - 入口 pfID=10004 分支把
//   window["4366Pay"]=pay4366View
//   暴露给外部页面回调开窗, 不复刻。
// - onClick: 不分 target 直接关窗
//   (只绑 closeBtn)。close: 解绑 +
//   httpReq=null, 不清 img.texture/
//   visible 与 linkLabel; 未 open 先
//   close 时 httpReq 未定义, 旧读
//   removeEventListener 抛错显形
//   (closeWithoutOpen)。重开 open
//   重赋 linkLabel 并 img.visible=
//   false, 旧 texture 残留照录。
// 本层纯逻辑: 资源不入仓,
// 未赋值计数显形。
export const RECHARGE_4366_LINK_TEXT =
  "前往官网充值";
export const RECHARGE_4366_LINK_FLOW =
  "<u>" + RECHARGE_4366_LINK_TEXT + "<u>";

// opened=false 未 open 空态 (皮肤
// 默认 linkLabel 文案/img 可见无
// source); qrState=open 后二维码
// 状态 pending/empty/loaded/
// error/loadfail; prev=close 残留。
export function recharge4366SkinData({
  opened = true, qrState = "pending",
  prev = null,
} = {}) {
  const residual = !opened && prev != null;
  if (!opened && !prev) {
    return {
      opened, qrState: null,
      linkText: null, linkFlow: null,
      linkAssigned: false,
      imgVisible: null,
      imgTextureSet: false,
      residual: false,
      closeWithoutOpen: true,
      unassigned: 2,
    };
  }
  if (residual) {
    return {
      opened, qrState: prev.qrState,
      linkText: prev.linkText,
      linkFlow: prev.linkFlow,
      linkAssigned: prev.linkAssigned,
      imgVisible: prev.imgVisible,
      imgTextureSet: prev.imgTextureSet,
      residual: true,
      closeWithoutOpen: false,
      unassigned: 0,
    };
  }
  const loaded = qrState === "loaded";
  return {
    opened, qrState,
    linkText: RECHARGE_4366_LINK_TEXT,
    linkFlow: RECHARGE_4366_LINK_FLOW,
    linkAssigned: true,
    imgVisible: loaded,
    // 重开旧 texture 不清, 新图未到
    // 前残留 (visible=false 不显)
    imgTextureSet: loaded
      || (prev?.imgTextureSet ?? false),
    residual: prev?.imgTextureSet ?? false,
    closeWithoutOpen: false,
    unassigned: 0,
  };
}

// 旧外部二维码请求/官网支付外链/
// window 4366Pay 回调只透出意图:
// 不发请求、不打开、不暴露全局。
export function recharge4366QrIntent() {
  return { kind: "recharge4366QrCode",
    reproduced: false };
}
export function recharge4366LinkIntent() {
  return { kind: "recharge4366PayLink",
    reproduced: false };
}

export function recharge4366ListItemsFor(
    data) {
  return () => null;
}

export function recharge4366SkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: linkLabel
// 文案+畸形 textFlow、img 显隐与
// texture 状态 (二维码图为外部
// 数据不走 resIndex); 最后按父链
// 重算 effectiveVisible。
export function applyRecharge4366SkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    itemsAssigned: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const link = byId("linkLabel");
  if (!link) stats.hostMissing.push(
    "linkLabel");
  if (link && data.linkText != null) {
    stats.itemsAssigned += 1;
    if (link.label)
      link.label = { ...link.label,
        text: data.linkText };
    link.runtimeData = {
      ...(link.runtimeData ?? {}),
      text: data.linkText,
      textFlow: data.linkFlow,
      residual: data.residual };
  }
  const img = byId("img");
  if (!img) stats.hostMissing.push("img");
  if (img && data.imgVisible != null) {
    stats.itemsAssigned += 1;
    img.visible = data.imgVisible;
    img.runtimeData = {
      ...(img.runtimeData ?? {}),
      qrState: data.qrState,
      textureSet: data.imgTextureSet,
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
