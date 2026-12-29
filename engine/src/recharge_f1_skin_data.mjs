// 充值 F1 渠道窗 1:1 界面数据
// 赋值层 (2026-12-29, 1:1 界面重写
// 第七十二步, recharge 子窗第七步,
// 亦 recharge 8 皮肤最后一张):
// 把旧 RechargeF1View 赋值规则喂
// RechargeF1Skin (1027x696, 7329B:
// dragDropUI apay_bg2_png 整幅背景 +
// biaoti_cz 标题 + Scroller 865x540
// 内十格 grp1-10 visible=false
// (cz_bg1+lab1-10+icon1-10 皮肤默认
// cz_icon1-8, icon9/10 同 cz_icon8 +
// buyButton1-10 Btn32Skin 皮肤默认
// label「10 元」) + closeBtn 内联
// 皮肤)。同皮肤另被 RechargeComiView
// (pf10008 comi17) 共用: open/onClick/
// close 与 F1 逐字相同, 仅 onPay 渠道
// 参数不同 (见下), 本层以 view 参数
// 区分透出意图。
// 规则核旧 main.min.js
// app.RechargeF1View 与
// app.RechargeComiView (构造/initUI/
// open/onClick/onPay/close) +
// PlatFormID.F1=10007/comi17=10008 +
// language_System92「元」:
// - 构造只设 skinName; initUI 设
//   confgAry=[] (无 OPENVIEW_CENTER,
//   与 QQ 窗不同)。
// - open: 清 confgAry, 只绑 closeBtn+
//   buyButton1-8 (皮肤有十格但
//   buyButton9/10 从不绑定, 见下),
//   n=ProdItemMapConf[pfID+""],
//   for..in 逐行 push 后按 price
//   升序 sort; 逐 r 赋 grp(r+1).
//   visible=true、lab(r+1).text=
//   ItemName、buyButton(r+1).label=
//   price+"元" (无空格, 非主窗
//   price/100、非 QQ ￥price/10;
//   真实 pf10007 十行 50..10000 ->
//   50元..10000元)。
// - 怪癖: 真实 F1/comi 组均十行,
//   grp9/10 被点亮赋值、Scroller 内
//   第三行 y539 可滚见, 但 buyButton9/
//   10 无点击绑定恒死按钮 (deadButton
//   计数显形, payIntent 恒 null);
//   icon1-10 从不赋值 (恒皮肤默认,
//   iconStatic 计数)。
// - 行数 >10 时 grp11 undefined 抛错
//   截断 (threwStage=slotOverflow,
//   前十档已赋值); pf 组缺失
//   for..in undefined 不抛错, 全格
//   残留 (首开皮肤默认 grp 隐藏+空
//   lab+「10 元」, 重开 prev 残留);
//   行数 <10 尾部格残留不清空、
//   grp 显隐亦不复位 (旧 open 从不
//   写 visible=false)。
// - onClick: buyButton k(1-8) ->
//   onPay(k-1)。onPay(e): confgAry[e]
//   假值静默; F1 组装 game_id=60/
//   params="F1|price|price|price|pfID"
//   后 Native_onClickPay 或 GET
//   payUrl 签名再 window.recharge;
//   Comi 为 game_id=17026/params=
//   "comi|..." 且签名请求多带
//   item_id/role_id。外部请求/全局
//   回调/标识只透出意图不复刻,
//   标识不入层。
// - close: confgAry 清空+解绑
//   (同样只解 1-8), 不清 grp/lab/
//   button 赋值 (残留 prev)。
// 本层纯逻辑: 配置/资源不入仓,
// 缺组/溢出/死按钮/未赋值计数显形。

export const RECHARGE_F1_SLOT_COUNT = 10;
export const RECHARGE_F1_BOUND_COUNT = 8;
export const RECHARGE_F1_PF_ID = 10007;
export const RECHARGE_F1_COMI_PF_ID =
  10008;
export const RECHARGE_F1_MISSING_PF_ID =
  99999;
export const RECHARGE_F1_DEFAULT_LABEL =
  "10 元";
export const RECHARGE_F1_YUAN_TEXT = "元";

// tables: ConfigTables 形
// (prodItemRows/prodItemPfMissing);
// opened=false 未 open 空态 (皮肤
// 默认); view="f1"|"comi" 同皮肤
// 两 view (赋值相同, onPay 意图
// 不同); prev=close/open 残留
// {slots:[{grpVisible,labText,
// buttonLabel}]}。
export function rechargeF1SkinData({
  tables = null, opened = true,
  pfID = RECHARGE_F1_PF_ID,
  view = "f1", prev = null,
} = {}) {
  const slots = Array.from(
    { length: RECHARGE_F1_SLOT_COUNT },
    (_, i) => ({
      slot: i + 1,
      grpVisible:
        prev?.slots?.[i]?.grpVisible
        ?? false,
      labText: prev?.slots?.[i]?.labText
        ?? "",
      buttonLabel:
        prev?.slots?.[i]?.buttonLabel
        ?? RECHARGE_F1_DEFAULT_LABEL,
      assigned: false,
      residual: !!prev?.slots?.[i],
      bound: i < RECHARGE_F1_BOUND_COUNT,
      itemName: null, price: null,
      prodId: null,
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
      rows.length, RECHARGE_F1_SLOT_COUNT);
    if (rows.length
        > RECHARGE_F1_SLOT_COUNT) {
      threwStage = "slotOverflow";
      overflowCount = rows.length
        - RECHARGE_F1_SLOT_COUNT;
    }
    for (let r = 0; r < assignCount; r++) {
      const row = rows[r];
      slots[r] = {
        slot: r + 1,
        grpVisible: true,
        labText: row.ItemName,
        // 旧 price+"元" 无空格照录
        buttonLabel: row.price
          + RECHARGE_F1_YUAN_TEXT,
        assigned: true,
        residual: false,
        bound: r < RECHARGE_F1_BOUND_COUNT,
        itemName: row.ItemName ?? null,
        price: row.price ?? null,
        prodId: row.ProdId ?? null,
      };
    }
  }
  const assignedCount = slots.filter(
    (s) => s.assigned).length;
  return {
    opened, pfID, view, slots,
    rowCount: rows.length,
    assignedCount,
    visibleCount: slots.filter(
      (s) => s.grpVisible).length,
    // 赋值却无绑定的 9/10 格死按钮
    deadButtonCount: slots.filter(
      (s) => s.assigned && !s.bound).length,
    pfMissing, tableMissing,
    threwStage, overflowCount,
    iconStatic: RECHARGE_F1_SLOT_COUNT,
    unassigned: RECHARGE_F1_SLOT_COUNT
      - assignedCount,
  };
}

// 旧 onPay 透出: 无档或 9/10 死按钮
// 静默 null; F1/Comi 意图区分,
// 本层不发签名请求不调支付回调。
export function rechargeF1PayIntent(
    data, index) {
  const slot = data?.slots?.[index];
  if (!slot?.assigned || !slot.bound)
    return null;
  return {
    kind: data.view === "comi"
      ? "rechargeComiPay"
      : "rechargeF1Pay",
    index, itemName: slot.itemName,
    price: slot.price,
    prodId: slot.prodId,
    pfID: data.pfID,
    reproduced: false };
}

export function rechargeF1ListItemsFor() {
  // RechargeF1Skin 无 List/TabBar
  return () => null;
}

export function rechargeF1SkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: grp1-10
// visible + lab1-10 文本 +
// buyButton1-10 label (含皮肤内
// labelDisplay 文案, 9/10 标 dead);
// icon 恒皮肤默认只标 static;
// closeBtn 标 action; 最后按父链
// 重算 effectiveVisible。
export function applyRechargeF1SkinData(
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
    const grp = need(`grp${slot.slot}`);
    if (grp) {
      grp.visible = slot.grpVisible;
      grp.runtimeData = {
        ...(grp.runtimeData ?? {}),
        assigned: slot.assigned,
        residual: slot.residual };
    }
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
      const disp = childOf(btn,
        "labelDisplay");
      setLabel(disp, slot.buttonLabel, {
        assigned: slot.assigned });
      btn.runtimeData = {
        ...(btn.runtimeData ?? {}),
        label: slot.buttonLabel,
        assigned: slot.assigned,
        residual: slot.residual,
        bound: slot.bound,
        dead: slot.assigned
          && !slot.bound,
        price: slot.price,
        payIntent: rechargeF1PayIntent(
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
