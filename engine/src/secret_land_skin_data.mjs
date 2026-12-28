// 秘境打宝面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第五十
// 六步, 系统面板): 把旧
// SecretLandTreasureView +
// SecretLandTreasureRuleIcon 赋值
// 规则喂给
// SecretLandTreasureViewSkin
// (300x350, itemData1-3
// ItemBaseSkin) 绘制清单。
// 规则核旧 main.min.js
// SecretLandTreasureView (构造/
// open/updateView/
// updateJingJiTime/updateTime/
// close) + ActivityManager
// (post_25_15 三分数/
// post_jingjiTime 25/6 子码10/
// getActivityConfigById) +
// RuleIcon (checkShowIcon/
// checkShowRedPoint):
// - actid 构造写死 43 (不读
//   open 入参), ActivityType=28
//   (ISYR.SecretLandTreasure);
//   真实 ActivitiesConf[43]
//   {ActivityType:28,isClosed:1,
//   TimeDetail 每日两场},
//   Activity28Config[43]
//   {name 秘境打宝,fbId:25,
//   Duration:1800,AwardA/B/C
//   各 [{type:0,id,count:1}]
//   秘境/字诀/材料宝箱}。
//   touchEnabled=false; 定位
//   手机 left0/top60, 否则
//   right0/verticalCenter-60。
// - open 只订阅 post_25_15 ->
//   updateView、post_jingjiTime
//   -> updateJingJiTime 并各调
//   一次, 不发包。分数状态在
//   Manager 字段 secretBoxScore/
//   wordsBoxScore/
//   materialsBoxScore (初值 0,
//   25/15 三 u32 覆盖, 25/7
//   结果包类型28 亦覆盖);
//   ActivityStore 已解码真实
//   接线。无分数包时旧视图仍
//   按 0 赋值 (不区分未下发)。
// - updateView: 配置真值才赋;
//   三档各取 AwardX[0] 的
//   {type,id} 喂 itemDataX
//   (count 不带, ItemBase
//   countText 恒空怪癖),
//   itemDescX 富文本
//   名+「：|C:0x28ee01&T:」+
//   分数+「|」 (名走
//   ZAJw.sztgR: type0 StdItems,
//   其余 NumericalIcon[type]
//   忽略 id)。配置缺失时什么
//   都不赋, 皮肤默认三行
//   「秘境宝箱：10」残留计数;
//   AwardX 缺失/名查不到旧
//   读 [0] 抛错, 本层计数
//   不编造。
// - 倒计时: jingjiTime =
//   1000*剩余秒+egret 计时器
//   (25/6 子码10 先跳一字节);
//   本层 ActivityStore 存
//   jingjiDeadlineMs (epoch
//   ms) 等价换算剩余 ms。
//   updateJingJiTime 门槛
//   fubenID>0 且剩余>0 才
//   timeGrp 显+起 1 秒定时器
//   updateTime; 门槛不过什么
//   都不赋 (timeGrp 皮肤默认
//   显、actTime 默认空串残留
//   怪癖计数)。updateTime:
//   actTime=「剩余时间：」
//   (Common_65)+TIME_FORMAT_10
//   (总分钟不进位时: X分Y秒,
//   90 分钟显「90分0秒」);
//   剩余<=0 先赋后清 actTime
//   并隐 timeGrp、停定时器
//   (仅定时器已起才走到,
//   timerStarted 透出)。
// - RuleIcon 透出:
//   checkShowIcon=活动43
//   info 存在 (不存在还顺手
//   关本视图), 红点=
//   info.redDot>0?1:0。
// - 交互层不复刻: 本窗无按钮
//   (touchEnabled=false),
//   入口 RuleIcon/地图346
//   自动开闭、定时器本身。
//   第三方外报审计: 本窗无
//   上报/外链。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { resolveSource }
  from "./exml.mjs";

export const SECRET_LAND_ACT_ID = 43;
export const SECRET_LAND_TYPE = 28;
export const SECRET_LAND_SCORE_COLOR =
  "0x28ee01";
export const SECRET_LAND_TIME_PREFIX =
  "剩余时间：";
const AWARD_KEYS = ["AwardA", "AwardB",
  "AwardC"];
const SCORE_KEYS = ["secretBoxScore",
  "wordsBoxScore", "materialsBoxScore"];

// 旧 DateUtils TIME_FORMAT_10
// (format_10): 总分钟 X分Y秒,
// 分钟不进位小时、不补零
export function secretFormat10(sec) {
  const s = Math.floor(sec ?? 0);
  const m = Math.floor(s / 60);
  return `${m}分${s - m * 60}秒`;
}

// 单宝箱项赋值派生 (旧 ItemBase.
// dataChanged {type,id} 分支,
// count 未带恒空)
function awardAssign(row, tables) {
  const base = {
    kind: "secretLandAward",
    type: row?.type ?? null,
    id: row?.id ?? null,
    confCount: row?.count ?? null,
    count: null, // 旧 data 不带 count
    name: null,
    bgSource: null, iconSource: null,
    countText: "",
    imgNuSource: null, imgNuVisible: false,
    bestVisible: false, starVisible: false,
    missingConf: false, itemEff: false,
  };
  if (!row || typeof row !== "object")
    return { ...base, missingConf: true };
  const ni = tables?.costNameIcon(
    row.type, row.id) ?? null;
  base.name = ni?.name ?? null;
  if (row.type == 0) { // 旧松比较
    const conf = tables?.itemView(row.id)
      ?? null;
    if (!conf)
      return { ...base, missingConf: true };
    return { ...base,
      bgSource: `quality_${conf.quality ?? 0}`,
      iconSource: conf.icon != null
        ? String(conf.icon) : "",
      imgNuSource: conf.iseffect
        ? `yan_${conf.iseffect}` : "",
      imgNuVisible: !!conf.iseffect,
      itemEff: !!conf.itemEff };
  }
  if (!ni || ni.icon == null)
    return { ...base, missingConf: true };
  return { ...base,
    bgSource: "quality_0",
    iconSource: String(ni.icon) };
}

// tables: ConfigTables 形
// (secretLandConf/ConfMissing/
// itemView/costNameIcon);
// activity: ActivityStore 形
// (三分数/jingjiDeadlineMs/
// getActivityInfo); scores 直给
// 优先 (合成样本, 三分数对象);
// fubenID 当前副本 id (旧
// GameMap.fubenID); 剩余 ms
// 直给优先, 否则 deadline-nowMs;
// timerStarted 定时器已起
// (过期清字隐组才成立);
// isPhone 定位分支。
export function secretLandSkinData({
  tables = null, activity = null,
  scores = undefined,
  fubenID = null,
  jingjiRemainingMs = undefined,
  nowMs = null,
  timerStarted = false,
  isPhone = false,
} = {}) {
  const conf = tables?.secretLandConf?.()
    ?? null;
  const confMissing = tables
    ? (tables.secretLandConfMissing?.()
        ?? !conf)
    : true;
  const scoreVals = SCORE_KEYS.map((k) =>
    scores?.[k] ?? activity?.[k] ?? 0);
  const scoresSource = scores != null
    ? "direct"
    : activity != null ? "activity"
    : "default0";
  const items = [];
  let awardMissing = 0;
  let nameMissing = 0;
  let missingAwardConf = 0;
  let itemEffCount = 0;
  for (let i = 0; i < 3; i++) {
    const row = conf?.[AWARD_KEYS[i]]?.[0]
      ?? null;
    if (!conf) {
      items.push(null);
      continue;
    }
    if (!row) {
      awardMissing++;
      items.push(null);
      continue;
    }
    const award = awardAssign(row, tables);
    if (award.name == null) nameMissing++;
    if (award.missingConf)
      missingAwardConf++;
    if (award.itemEff) itemEffCount++;
    items.push({
      ...award,
      score: scoreVals[i],
      descText: award.name != null
        ? `${award.name}：${scoreVals[i]}`
        : null,
      descFlow: award.name != null
        ? `${award.name}：|C:`
          + `${SECRET_LAND_SCORE_COLOR}`
          + `&T:${scoreVals[i]}|`
        : null,
    });
  }
  const remainingMs =
    jingjiRemainingMs !== undefined
      ? jingjiRemainingMs
      : activity?.jingjiDeadlineMs != null
          && nowMs != null
        ? activity.jingjiDeadlineMs - nowMs
        : null;
  // 倒计时三态: counting 门槛过 /
  // expired 定时器已起且到期 /
  // null 门槛不过未赋值残留
  let phase = null;
  let timeGrpVisible = null;
  let actTimeText = null;
  if (fubenID > 0 && remainingMs > 0) {
    phase = "counting";
    timeGrpVisible = true;
    actTimeText = SECRET_LAND_TIME_PREFIX
      + secretFormat10(
          Math.floor(remainingMs / 1000));
  } else if (timerStarted
      && remainingMs != null
      && remainingMs <= 0) {
    phase = "expired";
    timeGrpVisible = false;
    actTimeText = "";
  }
  const timeUnassigned = phase ? 0 : 1;
  const actInfo = activity
    ?.getActivityInfo?.(SECRET_LAND_ACT_ID)
    ?? null;
  const unassigned =
    (confMissing ? 1 : 0)
    + awardMissing + nameMissing
    + missingAwardConf + timeUnassigned
    + itemEffCount;
  return {
    actID: SECRET_LAND_ACT_ID,
    activityType: SECRET_LAND_TYPE,
    confName: conf?.name ?? null,
    fbId: conf?.fbId ?? null,
    duration: conf?.Duration ?? null,
    confMissing: confMissing ? 1 : 0,
    scores: {
      secretBoxScore: scoreVals[0],
      wordsBoxScore: scoreVals[1],
      materialsBoxScore: scoreVals[2],
    },
    scoresSource,
    items, awardMissing, nameMissing,
    missingAwardConf, itemEffCount,
    fubenID, remainingMs, timerStarted,
    phase, timeGrpVisible, actTimeText,
    timeUnassigned,
    ruleIconShow: activity
      ? !!actInfo : null,
    ruleRedPoint: activity
      ? (actInfo && actInfo.redDot > 0
          ? 1 : 0)
      : null,
    placement: isPhone
      ? { left: 0, top: 60 }
      : { right: 0, verticalCenter: -60 },
    touchEnabled: false,
    unassigned,
  };
}

// 本窗无 List, 与其余面板同形
// 导出供切片/check 统一接线
export function secretLandListItemsFor() {
  return () => null;
}

export function secretLandSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改
// label/visible/image 并加
// runtimeData 标注), 最后按父链
// 重算 effectiveVisible。
export function applySecretLandSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    awardItems: 0,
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
      item.label = { ...item.label, text };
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

  for (const id of ["timeGrp", "actTime",
      "itemDesc1", "itemDesc2", "itemDesc3",
      "itemData1", "itemData2", "itemData3"])
    need(id);
  setVisible(byId("timeGrp"),
    data.timeGrpVisible,
    { phase: data.phase,
      remainingMs: data.remainingMs,
      fubenID: data.fubenID });
  setLabel(byId("actTime"), data.actTimeText,
    { phase: data.phase });
  for (let i = 0; i < 3; i++) {
    const a = data.items[i];
    setLabel(byId(`itemDesc${i + 1}`),
      a?.descText ?? null,
      { score: a?.score ?? null,
        scoreColor: SECRET_LAND_SCORE_COLOR,
        descFlow: a?.descFlow ?? null });
    const host = byId(`itemData${i + 1}`);
    if (!host || !a) continue;
    stats.awardItems++;
    setImage(childOf(host, "itemBg"),
      a.bgSource);
    setImage(childOf(host, "itemIcon"),
      a.iconSource);
    setLabel(childOf(host, "itemCount"),
      a.countText);
    setImage(childOf(host, "imgNuBg"),
      a.imgNuSource);
    setVisible(childOf(host, "imgNuBg"),
      a.imgNuVisible);
    setVisible(childOf(host, "bestEquip"),
      a.bestVisible);
    setVisible(childOf(host, "starLabel"),
      a.starVisible);
    setVisible(childOf(host, "compareImg"),
      false);
    host.runtimeData = {
      ...(host.runtimeData ?? {}),
      type: a.type, id: a.id,
      count: a.count,
      confCount: a.confCount,
      missingConf: a.missingConf };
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
