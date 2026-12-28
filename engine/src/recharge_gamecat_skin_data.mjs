// 充值 GameCat 渠道窗 1:1 界面数据
// 赋值层 (2026-12-29, 1:1 界面重写
// 第六十七步, recharge 子窗第二步):
// 把旧 RechargeGameCatView +
// RechargeGameCatItemView 赋值规则喂给
// RechargeGameCatSkin (1027x696, 与主窗
// 同 apay_bg2_png 整幅背景+biaoti_cz
// 标题, closeBtn 内联皮肤, payScroller
// > rechargeList TileLayout 4 列,
// itemRendererSkinName=
// RechargeGameCatItemSkin 213x228:
// cz_bg1 九宫格+icon 皮肤默认 cz_icon8
// +buyButton Btn32Skin 默认「10 元」
// +lab+rebateImg cz_10bei1, 底部
// rebateTxt「任意档位充值，立享10倍
// 超额返利！」静态文案)。
// 规则核旧 main.min.js
// RechargeGameCatView (initUI/open/
// onClick/close) + ItemView
// (childrenCreated/onTouch/dataChanged):
// - open: rebateTxt.visible 先置 true,
//   pfID 属 Potato(10025)/BaYe(10038)/
//   xiuLuoBaYe(10039)/HuoYan(10046)
//   四渠道则置 false; confgAry 清空,
//   ProdItemMapConf[pfID+""] for..in
//   逐行 push 后按 price 升序 sort,
//   逐档组 {idx,itemName,
//   btnLab=price/100+" "+language_
//   System92「元」,cfgInfo} 喂
//   rechargeList.dataProvider。与主窗
//   不同: List 渲染无八槽上限, 10 档
//   组全显 (idx 8/9 icon 封顶
//   cz_icon8), 不抛错不截断。
// - pfID 组缺失: for..in undefined
//   不抛错, dataProvider 空数组,
//   列表清空 (与主窗残留不同),
//   rebateTxt 仍按渠道赋值。
// - ItemView.dataChanged: data 假值
//   整段跳过 (皮肤默认残留);
//   rebateImg.visible 先 true 后四
//   渠道置 false (与 rebateTxt 同
//   条件), lab.text=itemName,
//   buyButton.label=btnLab,
//   icon.source=idx>7?"cz_icon8":
//   "cz_icon"+(idx+1)。
// - onTouch: data/cfgInfo 假值返回;
//   真值读 RechargeConf[ItemId].Num
//   (缺行旧抛错) 后调 RechargeMgr.
//   payFunction, 本层只透出 payIntent
//   不复刻、不打开任何支付通道。
// - close: confgAry 清空+解绑
//   MouseScroller, 不清 dataProvider/
//   rebateTxt (残留 prev 照录)。
// 本层纯逻辑: 配置/资源不入仓,
// 缺组/未赋值计数显形。
import { resolveSource }
  from "./exml.mjs";

export const RECHARGE_GAMECAT_REBATE_HIDE_PF_IDS =
  [10025, 10038, 10039, 10046];
export const RECHARGE_GAMECAT_SAMPLE_PF_ID =
  10001;
export const RECHARGE_GAMECAT_TEN_PF_ID =
  10007;
export const RECHARGE_GAMECAT_REBATE_HIDE_SAMPLE_PF_ID =
  10025;
export const RECHARGE_GAMECAT_MISSING_PF_ID =
  99999;
export const RECHARGE_GAMECAT_YUAN_TEXT =
  "元";

// tables: ConfigTables 形
// (prodItemRows/rechargeRow);
// opened=false 未 open 空态 (皮肤
// 默认: rebateTxt 可见/列表无数据);
// prev=close 残留 {items,rebateTxtVisible}。
export function rechargeGameCatSkinData({
  tables = null, opened = true,
  pfID = RECHARGE_GAMECAT_SAMPLE_PF_ID,
  prev = null,
} = {}) {
  const rebateHide =
    RECHARGE_GAMECAT_REBATE_HIDE_PF_IDS
      .includes(pfID);
  let items = prev?.items ?? [];
  let rebateTxtVisible =
    prev?.rebateTxtVisible ?? true;
  let rowCount = items.length;
  let pfMissing = false;
  let tableMissing = false;
  if (opened) {
    rebateTxtVisible = !rebateHide;
    const got = tables?.prodItemRows
      ? tables.prodItemRows(pfID) : null;
    let rows = [];
    if (got == null) {
      tableMissing = true;
      pfMissing = true;
    } else {
      pfMissing = got.length === 0
        && !!(tables?.prodItemPfMissing
          ?.call(tables, pfID));
      rows = [...got].sort(
        (a, b) => a.price - b.price);
    }
    rowCount = rows.length;
    items = rows.map((row, idx) => {
      const rec = tables?.rechargeRow
        ? tables.rechargeRow(row.ItemId)
        : null;
      return {
        kind: "rechargeGameCat",
        idx,
        itemName: row.ItemName ?? null,
        btnLab: row.price / 100 + " "
          + RECHARGE_GAMECAT_YUAN_TEXT,
        iconSource: idx > 7
          ? "cz_icon8"
          : "cz_icon" + (idx + 1),
        rebateVisible: !rebateHide,
        prodId: row.ProdId ?? null,
        price: row.price ?? null,
        description: row.description
          ?? null,
        itemId: row.ItemId ?? null,
        rechargeNum: rec?.Num ?? null,
        rechargeMissing: !rec,
      };
    });
  }
  return {
    opened, pfID, items,
    rowCount,
    itemCount: items.length,
    rebateHide, rebateTxtVisible,
    pfMissing, tableMissing,
    unassigned: opened ? 0 : 1,
    rechargeConfigMissing: tables
      ? !!tables.rechargeConfigMissing
      : true,
  };
}

// 旧 ItemView.onTouch 透出: 无档
// 返回 null; RechargeConf 缺行旧
// 抛错显形; 其余给 payFunction
// 入参形意图, 不调用支付通道。
export function rechargeGameCatPayIntent(
    data, index) {
  const item = data?.items?.[index];
  if (!item) return null;
  if (item.rechargeMissing)
    return { threwStage: "rechargeConf",
      itemId: item.itemId };
  return {
    prodId: item.prodId,
    price: item.price,
    itemName: item.itemName,
    description: item.description,
    rechargeNum: item.rechargeNum,
  };
}

export function rechargeGameCatListItemsFor(
    data) {
  return (info) => {
    const id = info.attrs?.id
      ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    if (id === "rechargeList")
      return (data?.items ?? []).map(
        (d) => ({ data: d,
          skinName:
            "RechargeGameCatItemSkin" }));
    return null;
  };
}

export function rechargeGameCatSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: rebateTxt
// 显隐 + 每档 lab/buyButton label
// (含其皮肤内 labelDisplay)/icon
// 换图/rebateImg 显隐; 最后按父链
// 重算 effectiveVisible。
export function applyRechargeGameCatSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    itemsAssigned: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => !host
    ? null
    : list.items.find((i) => i.id === id
        && (i.path.startsWith(
              `${host.path}@`)
            || i.path.startsWith(
              `${host.path}/`))) ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const setLabel = (item, text,
      extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved =
        resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "")
        stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== ""
          && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source,
        resolved: null, missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source };
  };
  need("dragDropUI");
  setVisible(need("rebateTxt"),
    data.rebateTxtVisible);
  need("rechargeList");
  const closeBtn = byId("closeBtn");
  if (closeBtn) closeBtn.runtimeData = {
    ...(closeBtn.runtimeData ?? {}),
    action: "close" };
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    if (r.data.kind !== "rechargeGameCat")
      continue;
    stats.itemsAssigned++;
    setVisible(r, true);
    setLabel(childOf(r, "lab"),
      r.data.itemName,
      { idx: r.data.idx });
    const btn = childOf(r, "buyButton");
    if (btn) {
      if (btn.button)
        btn.button = { ...btn.button,
          label: r.data.btnLab };
      setLabel(childOf(btn, "labelDisplay"),
        r.data.btnLab, { idx: r.data.idx });
      btn.runtimeData = {
        ...(btn.runtimeData ?? {}),
        label: r.data.btnLab,
        idx: r.data.idx,
        itemId: r.data.itemId,
        price: r.data.price,
        payIntent:
          rechargeGameCatPayIntent(
            data, r.data.idx) };
    }
    setImage(childOf(r, "icon"),
      r.data.iconSource);
    setVisible(childOf(r, "rebateImg"),
      r.data.rebateVisible);
    r.runtimeData = {
      ...(r.runtimeData ?? {}),
      idx: r.data.idx,
      itemName: r.data.itemName,
      kind: r.data.kind };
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
