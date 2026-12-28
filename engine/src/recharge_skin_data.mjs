// 充值主窗 1:1 界面数据赋值层
// (2026-12-29, 1:1 界面重写第六十六步,
// recharge 子窗首步): 把旧 RechargeView
// 赋值规则喂给 RechargeSkin (1027x696,
// dragDropUI 为整幅背景图 apay_bg2_png
// 而非 ViewBg 框, 标题 biaoti_cz + 八格
// cz_bg1 + icon1-8 皮肤默认 cz_icon1-8
// + lab1-8 + buyButton1-8 皮肤默认
// label「10 元」+ closeBtn 内联皮肤)。
// recharge 共 8 皮肤, 本步只做主窗;
// 4366/F1/QQ/GameCat(+Item)/QRCode/
// Request 七张渠道皮肤后续逐张。
// 规则核旧 main.min.js RechargeView
// (initUI/open/onClick/onPay/close) +
// RechargeMgr.payFunction 审计 +
// language_System92「元」:
// - initUI: confgAry=[]。open: 清
//   confgAry, 绑 closeBtn+buyButton1-8,
//   n=ProdItemMapConf[pfID+""], for..in
//   逐行 push 后按 price 升序 sort,
//   逐 r 赋 lab(r+1).text=ItemName、
//   buyButton(r+1).label=price/100+" 元"。
//   icon1-8 从不赋值 (恒皮肤默认图,
//   与档位无关, iconStatic 计数)。
// - 真实配置: ProdItemMapConf 31 个
//   pfID 组, 每组 8 或 10 行。10 行组
//   (如 10007/10010) 旧循环 r=8 时
//   this.lab9 为 undefined 抛错截断:
//   前 8 档已赋值、余 2 档永不显示
//   (threwStage=slotOverflow 显形)。
// - pfID 组缺失: for..in undefined
//   不抛错, confgAry 空, lab/button
//   全残留 (首次为皮肤默认空 lab+
//   「10 元」, 重开为 prev 残留照录);
//   行数 <8 时尾部槽同理残留不清空。
// - onPay(e): confgAry[e] 假值直接
//   返回; 真值读 RechargeConf[ItemId]
//   .Num (缺行旧抛错) 后调
//   RechargeMgr.payFunction({prodId,
//   price,itemName,description,
//   rechargeNum})。payFunction 按渠道
//   走 Native_onClickPay/360/官网等
//   外部支付, 本层只透出 payIntent
//   不复刻、不打开任何支付通道。
// - close: confgAry 清空+解绑, 不清
//   lab/button 赋值 (残留 prev)。
// 本层纯逻辑: 配置/资源不入仓,
// 缺组/溢出/未赋值计数显形。

export const RECHARGE_SLOT_COUNT = 8;
export const RECHARGE_YUAN_TEXT = "元";
export const RECHARGE_SAMPLE_PF_ID = 10001;
export const RECHARGE_OVERFLOW_PF_ID = 10007;
export const RECHARGE_MISSING_PF_ID = 99999;
export const RECHARGE_DEFAULT_BUTTON_LABEL =
  "10 元";

// tables: ConfigTables 形
// (prodItemRows/rechargeRow);
// opened=false 未 open 空态 (皮肤
// 默认); prev=close/open 残留
// {slots:[{labText,buttonLabel}]}。
export function rechargeSkinData({
  tables = null, opened = true,
  pfID = RECHARGE_SAMPLE_PF_ID,
  prev = null,
} = {}) {
  const slots = Array.from(
    { length: RECHARGE_SLOT_COUNT },
    (_, i) => ({
      slot: i + 1,
      labText: prev?.slots?.[i]?.labText
        ?? "",
      buttonLabel:
        prev?.slots?.[i]?.buttonLabel
        ?? RECHARGE_DEFAULT_BUTTON_LABEL,
      assigned: false,
      residual: !!prev?.slots?.[i],
      itemName: null, price: null,
      prodId: null, itemId: null,
      description: null,
      rechargeNum: null,
      rechargeMissing: false,
    }));
  let rows = [];
  let pfMissing = false;
  let tableMissing = false;
  let threwStage = null;
  let overflowCount = 0;
  if (opened) {
    const got = tables?.prodItemRows
      ? tables.prodItemRows(pfID) : null;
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
    const assignCount = Math.min(
      rows.length, RECHARGE_SLOT_COUNT);
    if (rows.length > RECHARGE_SLOT_COUNT) {
      threwStage = "slotOverflow";
      overflowCount = rows.length
        - RECHARGE_SLOT_COUNT;
    }
    for (let r = 0; r < assignCount; r++) {
      const row = rows[r];
      const rec = tables?.rechargeRow
        ? tables.rechargeRow(row.ItemId)
        : null;
      slots[r] = {
        slot: r + 1,
        labText: row.ItemName,
        buttonLabel: row.price / 100
          + " " + RECHARGE_YUAN_TEXT,
        assigned: true,
        residual: false,
        itemName: row.ItemName ?? null,
        price: row.price ?? null,
        prodId: row.ProdId ?? null,
        itemId: row.ItemId ?? null,
        description: row.description
          ?? null,
        rechargeNum: rec?.Num ?? null,
        rechargeMissing: !rec,
      };
    }
  }
  const assignedCount = slots.filter(
    (s) => s.assigned).length;
  return {
    opened, pfID, slots,
    rowCount: rows.length,
    assignedCount,
    pfMissing, tableMissing,
    threwStage, overflowCount,
    iconStatic: RECHARGE_SLOT_COUNT,
    unassigned: RECHARGE_SLOT_COUNT
      - assignedCount,
    rechargeConfigMissing: tables
      ? !!tables.rechargeConfigMissing
      : true,
  };
}

// 旧 onPay 透出: 无档返回 null;
// RechargeConf 缺行旧抛错显形;
// 其余给 payFunction 入参形意图,
// 本层不调用任何支付通道。
export function rechargePayIntent(
    data, index) {
  const slot = data?.slots?.[index];
  if (!slot?.assigned) return null;
  if (slot.rechargeMissing)
    return { threwStage: "rechargeConf",
      itemId: slot.itemId };
  return {
    prodId: slot.prodId,
    price: slot.price,
    itemName: slot.itemName,
    description: slot.description,
    rechargeNum: slot.rechargeNum,
  };
}

export function rechargeListItemsFor() {
  // RechargeSkin 无 List/TabBar
  return () => null;
}

export function rechargeSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: lab1-8 文本
// + buyButton1-8 label (含其皮肤内
// labelDisplay); icon 恒皮肤默认只标
// static; 最后按父链重算
// effectiveVisible。
export function applyRechargeSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    slotsAssigned: 0,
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
  need("dragDropUI");
  for (const slot of data.slots) {
    const lab = need(`lab${slot.slot}`);
    setLabel(lab, slot.labText, {
      assigned: slot.assigned,
      residual: slot.residual });
    const btn = need(
      `buyButton${slot.slot}`);
    if (btn) {
      if (btn.button)
        btn.button = { ...btn.button,
          label: slot.buttonLabel };
      setLabel(childOf(btn, "labelDisplay"),
        slot.buttonLabel, {
          assigned: slot.assigned });
      btn.runtimeData = {
        ...(btn.runtimeData ?? {}),
        label: slot.buttonLabel,
        assigned: slot.assigned,
        residual: slot.residual,
        itemId: slot.itemId,
        price: slot.price,
        payIntent: rechargePayIntent(
          data, slot.slot - 1) };
      if (slot.assigned)
        stats.slotsAssigned++;
    }
    const icon = need(`icon${slot.slot}`);
    if (icon) icon.runtimeData = {
      ...(icon.runtimeData ?? {}),
      static: true };
  }
  const closeBtn = byId("closeBtn");
  if (closeBtn) closeBtn.runtimeData = {
    ...(closeBtn.runtimeData ?? {}),
    action: "close" };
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
