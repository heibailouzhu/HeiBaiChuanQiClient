// 首充面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第五十
// 三步, 系统面板): 把旧
// ActvityFirstChargeView (类名
// Actvity 拼写照录) 赋值规则喂给
// ActivityFirstChargeViewSkin
// (846x439, itemList ItemBaseSkin)
// 绘制清单。规则核旧 main.min.js
// ActvityFirstChargeView (initUI/
// open/showCurData/updateInfo/
// onClick/close) + ISYR.firstCharge
// =10003 + Operate.cBuy=12 +
// RechargeMgr.onPay("") +
// 真实配置 Activity10003Config
// [10003][职业1-3][天1-3]
// {Count1,GiftTable[4],weaponeff,
// Description 仅 [1][1]=fc_t4}:
// - open: imgDesc.source 只取
//   [10003][1][1].Description
//   (不随职业/天变, 缺失保皮肤
//   默认 fc_t3 计数); effGrp 动态
//   子件 bottomBG(weapon_bottom_bg
//   x-125 y90)/bottomMc(x10 y165)/
//   mouseMc + itemEffGrp 两枚
//   eff_zbk (x=66*a, ADD 混合)
//   均不在皮肤树, 本层计数透出
//   (effGrpVisible 随 weaponeff,
//   特效名透出不播)。close 销毁
//   Mc 但 bottomBG 只置 null 不
//   removeChild (残留怪癖照录)。
// - open 选天: o 初值 1, info.sum
//   真值时取 redDot 首个置位天
//   (1-3); 0==o 分支恒假死代码
//   (原意 state 回退永不执行,
//   sum 真值无红点恒选第一天
//   怪癖照录); sum 假值/无 info
//   选第一天。btnDay<o>.selected
//   =true 但不复位其余两钮
//   (视图复用残留照录, 本层
//   selectedDays 按单选呈现 +
//   prevSelectedDays 透出残留)。
// - showCurData(day): receiveGroup/
//   label 先恒隐; 配置行
//   [job][day] GiftTable for..in
//   喂 itemList (ItemBase 赋值同
//   fuli4366 口径); weaponeff 真值
//   effGrp 显+播武器/底座特效,
//   假值停播+隐; chargeCount=
//   s.Count 只存不显 (皮肤无对应
//   标签, 透出)。职业桶/天行缺失
//   旧代码 s.Count 抛错, 本层空
//   列表+计数不崩。
// - 状态 sys25 firstCharge 类型
//   10003 info {sum,state} +
//   redDot 位图 (ActivityStore 已
//   解码); 有 info 时 redPoint1-3
//   按 redDot 位显隐; sum>=Count
//   时 label「您已完成首充」显,
//   state 当天位>0 (已领) 则
//   receiveGroup 显且两钮皆隐,
//   未领 btnGetGfit (拼写照录)
//   显/btnCharge 隐; sum<Count
//   btnGetGfit 隐/btnCharge 显;
//   无 info 时红点/两钮不赋值
//   (皮肤默认: btnCharge 显、
//   btnGetGfit 隐、红点默认态
//   残留计数)。updateInfo 由
//   post_25_3 触发重跑当前天。
// - 交互层不复刻: btnCharge 调
//   RechargeMgr.onPay("") (充值
//   入口, 不调用)、btnGetGfit 发
//   25_1(10003,12,[curDay])、
//   btnDay1-3 切换、btnClose 关
//   窗、入口 FirstChargeRuleIcon。
//   第三方外报审计: 本窗无上报/
//   外链 (onPay 渠道支付属交互层
//   未复刻, 只透出)。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { resolveSource }
  from "./exml.mjs";
import { getValueAtBit }
  from "./global.mjs";
import { mailCountText }
  from "./mail_skin_data.mjs";

export const FIRST_CHARGE_ACT_ID = 10003;
export const FIRST_CHARGE_OPERATE = 12; // cBuy
export const FIRST_CHARGE_DAYS = [1, 2, 3];
export const FIRST_CHARGE_DAY_LABELS =
  ["第一天", "第二天", "第三天"];
export const FIRST_CHARGE_DONE_TEXT =
  "您已完成首充";
export const FIRST_CHARGE_BOTTOM_BG =
  "weapon_bottom_bg";
export const FIRST_CHARGE_BOTTOM_EFF =
  "weapon_bottom_eff";
export const FIRST_CHARGE_ITEM_EFF =
  "eff_zbk";

// 单礼包项赋值派生 (旧 ItemBase.
// dataChanged {type,id,count} 分支,
// 同 fuli4366 rewardAssign 口径)
function giftAssign(row, tables, index) {
  const base = {
    kind: "firstChargeGift", index,
    type: row?.type ?? null,
    id: row?.id ?? null,
    count: row?.count ?? null,
    bgSource: null, iconSource: null,
    countText: null,
    imgNuSource: null, imgNuVisible: false,
    bestVisible: false, starVisible: false,
    missingConf: false, itemEff: false,
  };
  if (!row || typeof row !== "object")
    return { ...base, missingConf: true };
  const countText = row.count > 1
    ? mailCountText(row.count) : "";
  if (row.type == 0) { // 旧松比较
    const conf = tables?.itemView(row.id)
      ?? null;
    if (!conf)
      return { ...base, missingConf: true };
    return { ...base,
      bgSource: `quality_${conf.quality ?? 0}`,
      iconSource: conf.icon != null
        ? String(conf.icon) : "",
      countText,
      imgNuSource: conf.iseffect
        ? `yan_${conf.iseffect}` : "",
      imgNuVisible: !!conf.iseffect,
      itemEff: !!conf.itemEff };
  }
  const ni = tables?.costNameIcon(
    row.type, row.id) ?? null;
  if (!ni || ni.icon == null)
    return { ...base, missingConf: true };
  return { ...base,
    bgSource: "quality_0",
    iconSource: String(ni.icon),
    countText };
}

// tables: ConfigTables 形
// (firstChargeConf/itemView/
// costNameIcon); activity:
// ActivityStore 形
// (getActivityInfo(10003)); info
// 直给优先 (合成样本); job 自己
// 职业 (AP_JOB); curDay 直给为
// 点选天, null 按旧 open 选天
// 逻辑; prevSelectedDays 视图
// 复用残留选中天 (open 不复位)。
export function firstChargeSkinData({
  tables = null, activity = null,
  info = undefined, job = null,
  curDay = null, prevSelectedDays = [],
} = {}) {
  const actData = info !== undefined
    ? info
    : activity?.getActivityInfo?.(
        FIRST_CHARGE_ACT_ID) ?? null;
  const actInfo = actData?.info ?? null;
  const conf = tables?.firstChargeConf?.()
    ?? null;
  const confMissing = tables
    ? (tables.firstChargeConfMissing?.()
        ?? !conf)
    : true;
  const descRow = conf?.[1]?.[1] ?? null;
  const descSource = descRow?.Description
    ? String(descRow.Description) : null;
  // open 选天 (0==o 死分支照录)
  let openDay = 1;
  let openDayFromRedDot = false;
  if (actData && actInfo?.sum) {
    for (const a of FIRST_CHARGE_DAYS) {
      if (getValueAtBit(actData.redDot, a)
          > 0) {
        openDay = a;
        openDayFromRedDot = true;
        break;
      }
    }
  }
  const day = curDay ?? openDay;
  const dayValid =
    FIRST_CHARGE_DAYS.includes(day);
  const jobRow = job != null
    ? conf?.[job] ?? null : null;
  const row = dayValid && jobRow
    ? jobRow[day] ?? null : null;
  const rowMissing = row ? 0 : 1;
  const giftRows = row?.GiftTable
    && typeof row.GiftTable === "object"
    ? Object.values(row.GiftTable) : [];
  const items = giftRows.map(
    (r, i) => giftAssign(r, tables, i));
  const missingGiftConf = items
    .filter((i) => i.missingConf).length;
  const weaponEff = row?.weaponeff
    ? String(row.weaponeff) : null;
  const effGrpVisible = !!weaponEff;
  const chargeCount = row
    ? row.Count ?? undefined : undefined;
  const countMissing =
    row && row.Count == null ? 1 : 0;
  // 红点/按钮/label (无 info 不赋值)
  const hasInfo = !!actData;
  const infoMissing =
    hasInfo && !actInfo ? 1 : 0;
  const stateMissing = hasInfo ? 0 : 1;
  const redPoints = hasInfo
    ? FIRST_CHARGE_DAYS.map((d) =>
        getValueAtBit(actData.redDot, d) > 0)
    : [null, null, null];
  let labelVisible = false;
  let receiveVisible = false;
  let btnChargeVisible = null;
  let btnGetVisible = null;
  let claimed = null;
  let sumReached = null;
  if (hasInfo && actInfo && row
      && dayValid) {
    sumReached = actInfo.sum >= row.Count;
    if (sumReached) {
      labelVisible = true;
      claimed = getValueAtBit(
        actInfo.state, day) > 0;
      receiveVisible = claimed;
      btnGetVisible = !claimed;
      btnChargeVisible = false;
    } else {
      claimed = getValueAtBit(
        actInfo.state, day) > 0;
      btnGetVisible = false;
      btnChargeVisible = true;
    }
  }
  const selectedDays = dayValid ? [day] : [];
  const staleSelectedDays =
    prevSelectedDays.filter(
      (d) => d !== day);
  const unassigned = stateMissing
    + infoMissing
    + (confMissing ? 1 : 0)
    + (descSource == null ? 1 : 0)
    + rowMissing + countMissing
    + missingGiftConf
    + (dayValid ? 0 : 1)
    + (btnChargeVisible == null ? 1 : 0)
    + (hasInfo ? 0 : 3); // 红点三枚未赋值
  return {
    actID: FIRST_CHARGE_ACT_ID,
    operate: FIRST_CHARGE_OPERATE,
    loaded: hasInfo,
    hasInfo: !!actInfo,
    stateMissing, infoMissing,
    confMissing: confMissing ? 1 : 0,
    descSource,
    job: job ?? null,
    day, dayValid, openDay,
    openDayFromRedDot,
    selectedDays, staleSelectedDays,
    dayLabels: FIRST_CHARGE_DAY_LABELS,
    confName: row?.name ?? null,
    chargeCount: chargeCount ?? null,
    countMissing,
    items, missingGiftConf,
    weaponEff, effGrpVisible,
    bottomBg: FIRST_CHARGE_BOTTOM_BG,
    bottomEff: effGrpVisible
      ? FIRST_CHARGE_BOTTOM_EFF : null,
    itemEff: FIRST_CHARGE_ITEM_EFF,
    itemEffCount: 2,
    sum: actInfo?.sum ?? null,
    state: actInfo?.state ?? null,
    redDot: actData?.redDot ?? null,
    redPoints,
    sumReached, claimed,
    labelVisible,
    labelText: FIRST_CHARGE_DONE_TEXT,
    receiveVisible,
    btnChargeVisible, btnGetVisible,
    rowMissing,
    unassigned,
  };
}

// itemList (ItemBaseSkin) 按 id 区分
export function firstChargeListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List") return null;
    const id = info.attrs?.id ?? info.attrs?.name;
    if (id === "itemList")
      return (data?.items ?? []).map(
        (d) => ({ data: d }));
    return null;
  };
}

export function firstChargeSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改
// label/visible/image 并加
// runtimeData 标注), 最后按父链
// 重算 effectiveVisible。
export function applyFirstChargeSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    itemItems: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => !host ? null
    : list.items.find(
        (i) => i.id === id
          && (i.path.startsWith(`${host.path}@`)
            || i.path.startsWith(
              `${host.path}/`))) ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text,
        ...(extra.textColor != null
          ? { textColor: extra.textColor }
          : {}) };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible,
                      extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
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
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source, resolved: null,
        missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source };
  };
  const applyItemBase = (host, assign) => {
    if (!host || !assign) return;
    setImage(childOf(host, "itemBg"),
      assign.bgSource);
    setImage(childOf(host, "itemIcon"),
      assign.iconSource);
    setLabel(childOf(host, "itemCount"),
      assign.countText);
    setImage(childOf(host, "imgNuBg"),
      assign.imgNuSource);
    setVisible(childOf(host, "imgNuBg"),
      assign.imgNuVisible);
    setVisible(childOf(host, "bestEquip"),
      assign.bestVisible);
    setVisible(childOf(host, "starLabel"),
      assign.starVisible);
    setVisible(childOf(host, "compareImg"),
      false);
    host.runtimeData = {
      ...(host.runtimeData ?? {}),
      type: assign.type, id: assign.id,
      count: assign.count,
      missingConf: assign.missingConf };
  };

  for (const id of ["dragDropUI", "effGrp",
      "imgDesc", "btnClose", "btnCharge",
      "btnGetGfit", "itemList",
      "receiveGroup", "itemEffGrp",
      "btnDay1", "btnDay2", "btnDay3",
      "redPoint1", "redPoint2",
      "redPoint3", "label"])
    need(id);
  setImage(byId("imgDesc"), data.descSource);
  setVisible(byId("effGrp"),
    data.effGrpVisible,
    { weaponEff: data.weaponEff,
      bottomBg: data.bottomBg,
      bottomEff: data.bottomEff });
  setVisible(byId("itemEffGrp"), true,
    { itemEff: data.itemEff,
      itemEffCount: data.itemEffCount });
  setVisible(byId("label"), data.labelVisible,
    { sum: data.sum,
      chargeCount: data.chargeCount });
  setVisible(byId("receiveGroup"),
    data.receiveVisible,
    { claimed: data.claimed, day: data.day });
  setVisible(byId("btnCharge"),
    data.btnChargeVisible,
    { sumReached: data.sumReached });
  setVisible(byId("btnGetGfit"),
    data.btnGetVisible,
    { claimed: data.claimed, day: data.day });
  FIRST_CHARGE_DAYS.forEach((d, i) => {
    setVisible(byId(`redPoint${d}`),
      data.redPoints[i],
      { redDot: data.redDot });
    const btn = byId(`btnDay${d}`);
    if (btn) btn.runtimeData = {
      ...(btn.runtimeData ?? {}),
      selected: data.selectedDays.includes(d),
      staleSelected:
        data.staleSelectedDays.includes(d),
      label: data.dayLabels[i] };
  });

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    const d = r.data;
    if (d.kind === "firstChargeGift") {
      stats.itemItems++;
      setVisible(r, true, { index: d.index });
      applyItemBase(r, d);
    }
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentOf = (item) => {
    let p = item.path;
    while (true) {
      const idx = Math.max(p.lastIndexOf("/"),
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
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
