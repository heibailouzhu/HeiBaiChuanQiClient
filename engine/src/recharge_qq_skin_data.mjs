// 充值 QQ 渠道窗 1:1 界面数据
// 赋值层 (2026-12-29, 1:1 界面重写
// 第七十一步, recharge 子窗第六步):
// 把旧 RechargeQQView 赋值规则喂
// RechargeQQSkin (1027x696, 6380B:
// dragDropUI apay_bg2_png 整幅背景 +
// banner_lzchongzhi/biaoti_cz 标题 +
// 八格 cz_bg1 + icon1-8 皮肤默认
// cz_icon1-8 + lab1-8 + buyButton1-8
// 皮肤默认 label「10 元」+ closeBtn
// 内联皮肤 + discountGrp1-8
// visible=false 内 discountLab1-8 +
// openBlue 蓝钻按钮 lz_ktlzbt)。
// recharge 8 皮肤余 F1 一张。
// 规则核旧 main.min.js
// app.RechargeQQView (构造/initUI/
// open/onClick/onPay/close):
// - 构造只设 skinName; initUI 设
//   OPENVIEW_CENTER + confgAry=[]。
// - open: 清 confgAry, 绑 closeBtn+
//   buyButton1-8+openBlue,
//   n=ProdItemMapConf[pfID+""],
//   for..in 逐行 push 后按 price
//   升序 sort; blueDiamond.
//   is_blue_vip 时 r=1 但 r 全程未用
//   (死变量照录 blueFlag 透出);
//   逐 o 赋 lab(o+1).text=ItemName、
//   buyButton(o+1).labelDisplay.
//   textColor=15655172 (0xeee104)、
//   buyButton(o+1).label="￥"+
//   price/10 (注意 /10 非主窗 /100,
//   QQ 组 price 以角计: 真实组
//   pf10006 八行 100..50000 ->
//   ￥10..￥5000)。循环内
//   this.buyButton1.labelDisplay
//   裸表达式无副作用照录。
// - icon1-8 从不赋值 (恒皮肤默认,
//   iconStatic 计数); discountGrp/
//   Lab1-8 从不赋值 (恒隐藏空文案,
//   计未赋值 16); openBlue 只绑
//   点击不赋值。
// - 行数 >8 时 lab9 undefined 抛错
//   截断 (threwStage=slotOverflow,
//   前 8 档已赋值); pf 组缺失
//   for..in undefined 不抛错, 全槽
//   残留 (首开皮肤默认空 lab+
//   「10 元」, 重开 prev 残留);
//   行数 <8 尾部槽残留不清空。
// - onClick: buyButton k -> onPay
//   (k-1); openBlue 调全局
//   window.openBlueFunction 只透出
//   意图不复刻。onPay(e):
//   confgAry[e] 真值且 pfID==
//   QQGame(10006) 才调
//   RechargeMgr.qqPayFun(row),
//   非 QQ 渠道静默无事; 本层只
//   透出 payIntent 不调用支付。
// - close: confgAry 清空+解绑,
//   不清 lab/button 赋值 (残留)。
// 本层纯逻辑: 配置/资源不入仓,
// 缺组/溢出/未赋值计数显形。

export const RECHARGE_QQ_SLOT_COUNT = 8;
export const RECHARGE_QQ_PF_ID = 10006;
export const RECHARGE_QQ_OVERFLOW_PF_ID =
  10007;
export const RECHARGE_QQ_MISSING_PF_ID =
  99999;
export const RECHARGE_QQ_LABEL_COLOR =
  15655172; // 0xeee104
export const RECHARGE_QQ_DEFAULT_LABEL =
  "10 元";

// tables: ConfigTables 形
// (prodItemRows/prodItemPfMissing);
// opened=false 未 open 空态 (皮肤
// 默认); blueVip=userInfo.
// blueDiamond.is_blue_vip (死变量);
// prev=close/open 残留
// {slots:[{labText,buttonLabel,
// labelColor}]}。
export function rechargeQqSkinData({
  tables = null, opened = true,
  pfID = RECHARGE_QQ_PF_ID,
  blueVip = false, prev = null,
} = {}) {
  const slots = Array.from(
    { length: RECHARGE_QQ_SLOT_COUNT },
    (_, i) => ({
      slot: i + 1,
      labText: prev?.slots?.[i]?.labText
        ?? "",
      buttonLabel:
        prev?.slots?.[i]?.buttonLabel
        ?? RECHARGE_QQ_DEFAULT_LABEL,
      labelColor:
        prev?.slots?.[i]?.labelColor
        ?? null,
      assigned: false,
      residual: !!prev?.slots?.[i],
      itemName: null, price: null,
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
      rows.length, RECHARGE_QQ_SLOT_COUNT);
    if (rows.length
        > RECHARGE_QQ_SLOT_COUNT) {
      threwStage = "slotOverflow";
      overflowCount = rows.length
        - RECHARGE_QQ_SLOT_COUNT;
    }
    for (let o = 0; o < assignCount; o++) {
      const row = rows[o];
      slots[o] = {
        slot: o + 1,
        labText: row.ItemName,
        // 旧 /10 非 /100 照录
        buttonLabel: "￥" + row.price / 10,
        labelColor: RECHARGE_QQ_LABEL_COLOR,
        assigned: true,
        residual: false,
        itemName: row.ItemName ?? null,
        price: row.price ?? null,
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
    // r 死变量: 算了不用
    blueFlag: blueVip ? 1 : 0,
    iconStatic: RECHARGE_QQ_SLOT_COUNT,
    discountStatic:
      RECHARGE_QQ_SLOT_COUNT * 2,
    unassigned: RECHARGE_QQ_SLOT_COUNT
      - assignedCount
      + RECHARGE_QQ_SLOT_COUNT * 2,
  };
}

// 旧 onPay 透出: 无档或非 QQ 渠道
// 静默 null; QQ 渠道给 qqPayFun
// 意图, 本层不调用任何支付通道。
export function rechargeQqPayIntent(
    data, index) {
  const slot = data?.slots?.[index];
  if (!slot?.assigned) return null;
  if (data.pfID !== RECHARGE_QQ_PF_ID)
    return null;
  return { kind: "rechargeQqPay",
    index, itemName: slot.itemName,
    price: slot.price,
    reproduced: false };
}
// openBlue 全局回调只透出意图。
export function rechargeQqOpenBlueIntent(
    data) {
  if (!data?.opened) return null;
  return { kind: "rechargeQqOpenBlue",
    reproduced: false };
}

export function rechargeQqListItemsFor() {
  // RechargeQQSkin 无 List/TabBar
  return () => null;
}

export function rechargeQqSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: lab1-8 文本
// + buyButton1-8 label (含皮肤内
// labelDisplay 文案+textColor);
// icon/discount 恒皮肤默认只标
// static; openBlue/closeBtn 标
// action; 最后按父链重算
// effectiveVisible。
export function applyRechargeQqSkinData(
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
      const disp = childOf(btn,
        "labelDisplay");
      setLabel(disp, slot.buttonLabel, {
        assigned: slot.assigned,
        textColor: slot.labelColor });
      if (disp && slot.labelColor != null
          && disp.label)
        disp.label = { ...disp.label,
          textColor: slot.labelColor };
      btn.runtimeData = {
        ...(btn.runtimeData ?? {}),
        label: slot.buttonLabel,
        labelColor: slot.labelColor,
        assigned: slot.assigned,
        residual: slot.residual,
        price: slot.price,
        payIntent: rechargeQqPayIntent(
          data, slot.slot - 1) };
      if (slot.assigned)
        stats.slotsAssigned++;
    }
    const icon = need(`icon${slot.slot}`);
    if (icon) icon.runtimeData = {
      ...(icon.runtimeData ?? {}),
      static: true };
    const grp = need(
      `discountGrp${slot.slot}`);
    if (grp) grp.runtimeData = {
      ...(grp.runtimeData ?? {}),
      static: true };
    const dlab = need(
      `discountLab${slot.slot}`);
    if (dlab) dlab.runtimeData = {
      ...(dlab.runtimeData ?? {}),
      static: true };
  }
  const openBlue = need("openBlue");
  if (openBlue) openBlue.runtimeData = {
    ...(openBlue.runtimeData ?? {}),
    action: "openBlue",
    intent: rechargeQqOpenBlueIntent(
      data) };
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
