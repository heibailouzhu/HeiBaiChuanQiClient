// 再充面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第五十
// 四步, 系统面板): 把旧
// ActvitySecondChargeView (类名
// Actvity 拼写照录) 赋值规则喂给
// ActivitySecondChargeViewSkin
// (846x439, itemList ItemBaseSkin,
// 无天钮/红点节点) 绘制清单。
// 规则核旧 main.min.js
// ActvitySecondChargeView (initUI/
// open/showCurData/updateInfo/
// onClick/close) + secondChargeId
// =10274 (ISYR.secondCharge 类型
// 10021, 活动实例 id 10274) +
// Operate.cBuy=12 +
// RechargeMgr.onPay("") +
// 真实配置 Activity10021Config
// [10274][职业1-3][1]
// {Count=1,GiftTable[4],weaponeff,
// Description=fc_t6, name 仍
// 「首充」}:
// - open: label.text 恒改
//   language_Common_262「您已完成
//   再次充值」(皮肤默认「您已完成
//   首充」被覆盖); imgDesc.source
//   只取 [10274][1][1].Description
//   (不随职业变, 缺失保皮肤默认
//   fc_t5 计数; 旧直读 [1][1],
//   [10274]/[1] 缺失抛错, 本层
//   计数不崩); mouseMc 动态子件
//   入 effGrp + itemEffGrp 两枚
//   eff_zbk (x=66*a, ADD 混合)
//   均不在皮肤树, 本层计数透出
//   (effGrpVisible 随 weaponeff,
//   特效名透出不播; 无首充的
//   bottomBG/bottomMc)。open 每
//   次 effArr=[] 后新造两枚不销毁
//   旧枚 (重复 open 泄漏照录透出),
//   close 销毁 Mc/effArr 并
//   removeChildren。
// - curDay 恒 1 (构造初值, 无天钮
//   永不改): showCurData(1) 先隐
//   receiveGroup/label; 配置行
//   [job][1] GiftTable for..in 喂
//   itemList (ItemBase 赋值同
//   fuli4366 口径); weaponeff 真值
//   effGrp 显+播, 假值停播+隐。
//   职业桶缺失旧代码 s[e] 抛错,
//   本层空列表+计数不崩。
// - 状态 sys25 活动 10274 info
//   {sum,state} (activity.mjs 对
//   id 10274 硬编码解码, 类型
//   10021 同形; Activities 表无
//   10274 行); 门槛写死 sum>=2
//   (不读配置 Count=1, sum=1 仍
//   未达怪癖照录): 达门槛 label
//   显, state 位1>0 (已领) 则
//   receiveGroup 显且两钮皆隐,
//   未领 btnGetGfit (拼写照录)
//   显/btnCharge 隐; sum<2
//   btnGetGfit 隐/btnCharge 显;
//   无 info 时两钮不赋值 (皮肤
//   默认 btnCharge 显/btnGetGfit
//   隐残留计数); 有活动数据但
//   info 缺失旧代码 l.info.sum
//   抛错, 本层计数。updateInfo
//   由 post_25_3 触发重跑。
// - 入口 ActivitySecondCharge-
//   RuleIcon 同 secondChargeId:
//   红点 redDot 真值, 图标显隐
//   sum>0 && state<1, 本层透出
//   iconRedDot/iconShow 不绘制。
// - 交互层不复刻: btnCharge 调
//   RechargeMgr.onPay("") (充值
//   入口, 不调用)、btnGetGfit 发
//   25_1(10274,12,[1])、btnClose
//   关窗、入口 RuleIcon/Tips。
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

export const SECOND_CHARGE_ACT_ID = 10274;
export const SECOND_CHARGE_TYPE = 10021;
export const SECOND_CHARGE_OPERATE = 12; // cBuy
export const SECOND_CHARGE_CUR_DAY = 1;
export const SECOND_CHARGE_THRESHOLD = 2;
export const SECOND_CHARGE_DONE_TEXT =
  "您已完成再次充值";
export const SECOND_CHARGE_ITEM_EFF =
  "eff_zbk";

// 单礼包项赋值派生 (旧 ItemBase.
// dataChanged {type,id,count} 分支,
// 同 fuli4366 rewardAssign 口径)
function giftAssign(row, tables, index) {
  const base = {
    kind: "secondChargeGift", index,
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
// (secondChargeConf/itemView/
// costNameIcon); activity:
// ActivityStore 形
// (getActivityInfo(10274)); info
// 直给优先 (合成样本); job 自己
// 职业 (AP_JOB)。
export function secondChargeSkinData({
  tables = null, activity = null,
  info = undefined, job = null,
} = {}) {
  const actData = info !== undefined
    ? info
    : activity?.getActivityInfo?.(
        SECOND_CHARGE_ACT_ID) ?? null;
  const actInfo = actData?.info ?? null;
  const conf = tables?.secondChargeConf?.()
    ?? null;
  const confMissing = tables
    ? (tables.secondChargeConfMissing?.()
        ?? !conf)
    : true;
  const descRow = conf?.[1]?.[1] ?? null;
  const descSource = descRow?.Description
    ? String(descRow.Description) : null;
  const day = SECOND_CHARGE_CUR_DAY;
  const jobRow = job != null
    ? conf?.[job] ?? null : null;
  const row = jobRow ? jobRow[day] ?? null
    : null;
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
    ? row.Count ?? null : null;
  // 按钮/label (无 info 不赋值;
  // 门槛写死 2 不读 Count)
  const hasInfo = !!actData;
  const infoMissing =
    hasInfo && !actInfo ? 1 : 0;
  const stateMissing = hasInfo ? 0 : 1;
  let labelVisible = false;
  let receiveVisible = false;
  let btnChargeVisible = null;
  let btnGetVisible = null;
  let claimed = null;
  let sumReached = null;
  if (hasInfo && actInfo) {
    sumReached = actInfo.sum
      >= SECOND_CHARGE_THRESHOLD;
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
  const unassigned = stateMissing
    + infoMissing
    + (confMissing ? 1 : 0)
    + (descSource == null ? 1 : 0)
    + rowMissing + missingGiftConf
    + (btnChargeVisible == null ? 1 : 0);
  return {
    actID: SECOND_CHARGE_ACT_ID,
    activityType: SECOND_CHARGE_TYPE,
    operate: SECOND_CHARGE_OPERATE,
    loaded: hasInfo,
    hasInfo: !!actInfo,
    stateMissing, infoMissing,
    confMissing: confMissing ? 1 : 0,
    descSource,
    job: job ?? null,
    day,
    confName: row?.name ?? null,
    chargeCount,
    threshold: SECOND_CHARGE_THRESHOLD,
    items, missingGiftConf,
    weaponEff, effGrpVisible,
    itemEff: SECOND_CHARGE_ITEM_EFF,
    itemEffCount: 2,
    sum: actInfo?.sum ?? null,
    state: actInfo?.state ?? null,
    redDot: actData?.redDot ?? null,
    iconRedDot: actData
      ? !!actData.redDot : null,
    iconShow: actInfo
      ? actInfo.sum > 0 && actInfo.state < 1
      : null,
    sumReached, claimed,
    labelVisible,
    labelText: SECOND_CHARGE_DONE_TEXT,
    receiveVisible,
    btnChargeVisible, btnGetVisible,
    rowMissing,
    unassigned,
  };
}

// itemList (ItemBaseSkin) 按 id 区分
export function secondChargeListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List") return null;
    const id = info.attrs?.id ?? info.attrs?.name;
    if (id === "itemList")
      return (data?.items ?? []).map(
        (d) => ({ data: d }));
    return null;
  };
}

export function secondChargeSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改
// label/visible/image 并加
// runtimeData 标注), 最后按父链
// 重算 effectiveVisible。
export function applySecondChargeSkinData(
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
      "label"])
    need(id);
  setImage(byId("imgDesc"), data.descSource);
  setVisible(byId("effGrp"),
    data.effGrpVisible,
    { weaponEff: data.weaponEff });
  setVisible(byId("itemEffGrp"), true,
    { itemEff: data.itemEff,
      itemEffCount: data.itemEffCount });
  setLabel(byId("label"), data.labelText);
  setVisible(byId("label"), data.labelVisible,
    { sum: data.sum,
      threshold: data.threshold,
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

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    const d = r.data;
    if (d.kind === "secondChargeGift") {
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
