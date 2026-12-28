// 在线奖励面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第五十
// 五步, 系统面板): 把旧
// OnlineRewardsView +
// OnlineRewardsManager +
// OnlineRewardsTipsView 赋值规则
// 喂给 OnlineRewardsViewSkin
// (707x538, itemData ItemBaseSkin,
// redPoint RedDotSkin) 绘制清单。
// 规则核旧 main.min.js
// OnlineRewardsView (open/onClick/
// updateView/updateCDTime/
// updateGetTime/updateGetTime2/
// close) + Manager (init/updateInfo/
// checkCanShow/updateGetTime/
// rewardNumMax) + TipsView
// (open/onClick) + readData
// onlineRewards 分支 (类型 10038,
// info {time,index}, 解码时
// Manager.init(n.id) 故 actId
// 动态; 真实 ActivitiesConf
// [10408].ActivityType=10038,
// ActivityWelfareConf[2]
// {actId:10408,name 在线豪礼,
// view app.OnlineRewardsView},
// Activity10038Config[10408]
// {name 神秘福袋,isCheckTime:1,
// reward[1-6]{time 1800..3600,
// awards[{type0,id1361-1366,
// count1}]}}):
// - 时间口径: 旧 info.time =
//   N - floor(egret.getTimer()/1e3)
//   (N=已在线秒), 视图
//   getTime = reward.time -
//   (info.time + timerSec) 即
//   剩余 = 档位秒 - 当前在线秒;
//   本层解码 info.time =
//   timeRaw - epochSec (activity
//   .mjs), 故在线秒 =
//   info.time + nowSec, 无 nowSec
//   退 info.timeRaw (解码时点
//   快照); 两者皆缺计数不编造。
// - open(actId): actId 真值才
//   赋值, redPoint/receiveImg 先
//   隐; getActivitConf(actId) 真
//   值才订阅+updateView, 无论
//   配置有无都 send_25_2(actId)
//   (交互层透出)。actId=0 时
//   什么都不赋 (皮肤默认残留:
//   receiveImg 皮肤默认显)。
// - updateView: 无活动/info 时
//   actTime 富文本橙字「已结束」
//   (|C:0xff7700&T:已结束|),
//   其余不赋值。cdTime =
//   endTime - floor(serverTime/
//   1e3); cdTime 真值 (负数也算)
//   才 updateCDTime: e<=0 清空
//   actTime, e>0 actTime =
//   TIME_FORMAT_18 (天>0
//   X天Y时Z分, 否则 Y时Z分,
//   不补零无秒); cdTime 恰 0
//   时 actTime 不赋值 (皮肤默认
//   空串残留计数)。serverTime
//   取不到本层计数不编造。
// - index > rewardNumMax (reward
//   键 parseInt 最大值, Manager
//   缓存, init 换 actId 才清):
//   已领完态 actTime2 先清空后
//   updateGetTime2 赋
//   「%s后奖励刷新」
//   (Common_283, %s=
//   TIME_FORMAT_1 HH:MM:SS 补零,
//   剩余到午夜 86400-今日已过
//   秒, <=0 恒 format(0)),
//   getBtn 隐/redPoint 隐/
//   receiveImg 显, itemData =
//   reward[max].awards[0]
//   (缺行不赋值计数)。
// - index <= max: receiveImg 隐/
//   getBtn 显; reward[index] 存
//   在才赋 itemData=awards[0] +
//   getTime; getTime<=0
//   actTime2=「可领取」
//   (Common_223)+redPoint 显,
//   否则 actTime2=「%s后领取」
//   (Common_224)+redPoint 隐。
//   reward[index] 缺失时
//   actTime2 不赋值、getTime 保
//   初值 0 (onClick 会误发领取
//   怪癖透出), 本层计数。
// - Manager 透出: canGet =
//   index<=max && 在线秒>=
//   reward[index].time (与视图
//   getTime<=0 同界, 旧两处分别
//   写 >= 与 <=0); 达标瞬间旧
//   开 TipsView + 10 秒后自动
//   关, updateGetTime 版还先
//   send_25_2 (交互层不复刻);
//   checkCanShow = 福利表有
//   actId 行 && endTime-
//   serverSec>0; TipsView
//   descLabel=Common_282
//   「恭喜您在线时长已达标,请
//   前往领取奖励」, okButton
//   开 ActivityWlelfareView
//   (拼写照录) 属交互层透出。
// - 交互层不复刻: getBtn
//   getTime<=0 发
//   25_1(actId,cGetPhaseAward=2)
//   否则提示 Tips162
//   「累计在线时长不足」橙字,
//   open 的 send_25_2、Tips
//   前往/关闭、Manager 定时器。
//   第三方外报审计: 本窗无上报/
//   外链。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { resolveSource }
  from "./exml.mjs";
import { mailCountText }
  from "./mail_skin_data.mjs";

export const ONLINE_REWARDS_ACT_ID = 10408;
export const ONLINE_REWARDS_TYPE = 10038;
export const ONLINE_REWARDS_OPERATE = 2;
export const ONLINE_REWARDS_ENDED_TEXT = "已结束";
export const ONLINE_REWARDS_ENDED_COLOR =
  "0xff7700";
export const ONLINE_REWARDS_CAN_GET_TEXT =
  "可领取";
export const ONLINE_REWARDS_WAIT_TEXT =
  "%s后领取";
export const ONLINE_REWARDS_REFRESH_TEXT =
  "%s后奖励刷新";
export const ONLINE_REWARDS_TIPS_TEXT =
  "恭喜您在线时长已达标,请前往领取奖励";
export const ONLINE_REWARDS_TIP_NOT_ENOUGH =
  "累计在线时长不足";

// 旧 DateUtils TIME_FORMAT_1:
// HH:MM:SS (formatTimeNum 补零)
export function onlineFormat1(sec) {
  const pad = (n) => String(n).padStart(2, "0");
  let s = Math.floor(sec ?? 0);
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  s -= m * 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
// 旧 DateUtils TIME_FORMAT_18
// (format_18_1): 天>0「X天Y时Z分」
// 否则「Y时Z分」, 不补零无秒
export function onlineFormat18(sec) {
  let s = Math.floor(sec ?? 0);
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  return d > 0 ? `${d}天${h}时${m}分`
    : `${h}时${m}分`;
}

// 单奖励项赋值派生 (旧 ItemBase.
// dataChanged {type,id,count} 分支,
// 同 secondCharge giftAssign 口径)
function awardAssign(row, tables) {
  const base = {
    kind: "onlineRewardsAward",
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
// (onlineRewardsConf/
// activityWelfareRow/itemView/
// costNameIcon); activity:
// ActivityStore 形
// (getActivityInfo(actId)); info
// 直给优先 (合成样本, 形同
// ActvityData {info:{time,index},
// endTime,redDot}); nowSec 当前
// epoch 秒 (在线秒换算),
// serverTimeSec 服务器 epoch 秒
// (cd/今日已过/可显示判定),
// todayPassedSec 今日已过秒
// (缺省由 serverTimeSec 本地
// 时区推, 同旧 getTodayPassed-
// Second2 用本地 Date)。
export function onlineRewardsSkinData({
  tables = null, activity = null,
  info = undefined,
  actId = ONLINE_REWARDS_ACT_ID,
  nowSec = null, serverTimeSec = null,
  todayPassedSec = null,
} = {}) {
  const actData = info !== undefined
    ? info
    : activity?.getActivityInfo?.(actId)
      ?? null;
  const actInfo = actData?.info ?? null;
  const conf = tables?.onlineRewardsConf?.(actId)
    ?? null;
  const confMissing = tables
    ? (tables.onlineRewardsConfMissing?.(actId)
        ?? !conf)
    : true;
  const reward = conf?.reward
    && typeof conf.reward === "object"
    ? conf.reward : null;
  let rewardNumMax = 0;
  if (reward) {
    for (const k of Object.keys(reward)) {
      const n = parseInt(k);
      if (n > rewardNumMax) rewardNumMax = n;
    }
  }
  const welfareRow = tables
    ?.activityWelfareRow?.(actId) ?? null;
  const hasInfo = !!actData && !!actInfo;
  const stateMissing = hasInfo ? 0 : 1;
  const index = actInfo?.index ?? null;
  const onlineSec = !actInfo ? null
    : actInfo.time != null && nowSec != null
      ? actInfo.time + nowSec
      : actInfo.timeRaw ?? null;
  const endTime = actData?.endTime ?? null;
  const cdSec = endTime != null
      && serverTimeSec != null
    ? endTime - Math.floor(serverTimeSec)
    : null;
  // actTime: 无 info 橙字已结束;
  // cd 真值才赋 (<=0 清空, >0
  // format18); cd 恰 0/取不到
  // 不赋值计数
  let actTimeText = null;
  let actTimeColor = null;
  let actTimeUnassigned = 0;
  if (!hasInfo) {
    actTimeText = ONLINE_REWARDS_ENDED_TEXT;
    actTimeColor = ONLINE_REWARDS_ENDED_COLOR;
  } else if (cdSec == null || cdSec === 0) {
    actTimeUnassigned = 1;
  } else {
    actTimeText = cdSec > 0
      ? onlineFormat18(cdSec) : "";
  }
  const checkCanShow = actData && welfareRow
      && cdSec != null
    ? cdSec > 0 : null;
  // 三态: finished 已领完 /
  // waiting 未达 / canGet 可领;
  // 无 info 或 reward 行缺失为
  // null (未赋值显形)
  let phase = null;
  let getBtnVisible = null;
  let receiveVisible = null;
  let redPointVisible = null;
  let actTime2Text = null;
  let getTime = null;
  let award = null;
  let rewardRowMissing = 0;
  if (actId) {
    // open 先隐两件 (无 info 也赋)
    redPointVisible = false;
    receiveVisible = false;
  }
  if (hasInfo && index != null) {
    if (index > rewardNumMax) {
      phase = "finished";
      getBtnVisible = false;
      redPointVisible = false;
      receiveVisible = true;
      const row = reward?.[rewardNumMax]
        ?? null;
      if (row?.awards?.[0])
        award = awardAssign(
          row.awards[0], tables);
      else rewardRowMissing = 1;
      const passed = todayPassedSec
        ?? (serverTimeSec != null
          ? (() => {
              const d = new Date(
                serverTimeSec * 1000);
              return d.getHours() * 3600
                + d.getMinutes() * 60
                + d.getSeconds();
            })()
          : null);
      getTime = passed != null
        ? 86400 - passed : null;
      actTime2Text = getTime != null
        ? ONLINE_REWARDS_REFRESH_TEXT
            .replace("%s", onlineFormat1(
              getTime > 0 ? getTime : 0))
        : null;
    } else {
      receiveVisible = false;
      getBtnVisible = true;
      const row = reward?.[index] ?? null;
      if (row && onlineSec != null) {
        if (row.awards?.[0])
          award = awardAssign(
            row.awards[0], tables);
        else rewardRowMissing = 1;
        getTime = row.time - onlineSec;
        if (getTime <= 0) {
          phase = "canGet";
          actTime2Text =
            ONLINE_REWARDS_CAN_GET_TEXT;
          redPointVisible = true;
        } else {
          phase = "waiting";
          actTime2Text =
            ONLINE_REWARDS_WAIT_TEXT
              .replace("%s",
                onlineFormat1(getTime));
          redPointVisible = false;
        }
      } else {
        // reward 行缺失/在线秒取不到:
        // actTime2 不赋值, getTime
        // 保初值 0 怪癖透出
        rewardRowMissing = row ? 0 : 1;
        getTime = 0;
      }
    }
  }
  const canGet = phase === "canGet"
    ? true
    : phase === "waiting"
      || phase === "finished" ? false
    : null;
  const missingAwardConf =
    award?.missingConf ? 1 : 0;
  const unassigned = stateMissing
    + (confMissing ? 1 : 0)
    + rewardRowMissing + missingAwardConf
    + actTimeUnassigned
    + (hasInfo && actTime2Text == null
        ? 1 : 0)
    + (hasInfo && !award
        && !rewardRowMissing ? 1 : 0);
  return {
    actID: actId,
    activityType: ONLINE_REWARDS_TYPE,
    operate: ONLINE_REWARDS_OPERATE,
    loaded: hasInfo,
    stateMissing,
    confMissing: confMissing ? 1 : 0,
    confName: conf?.name ?? null,
    isCheckTime: conf?.isCheckTime ?? null,
    welfareName: welfareRow?.name ?? null,
    rewardNumMax,
    index, onlineSec,
    endTime, cdSec, checkCanShow,
    phase, canGet, getTime,
    award, missingAwardConf,
    rewardRowMissing,
    actTimeText, actTimeColor,
    actTimeUnassigned,
    actTime2Text,
    getBtnVisible, receiveVisible,
    redPointVisible,
    redDot: actData?.redDot ?? null,
    tipsText: ONLINE_REWARDS_TIPS_TEXT,
    unassigned,
  };
}

// 本窗无 List (itemData 为单个
// ItemBase 宿主), 与其余面板同形
// 导出供切片/check 统一接线
export function onlineRewardsListItemsFor() {
  return () => null;
}

export function onlineRewardsSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改
// label/visible/image 并加
// runtimeData 标注), 最后按父链
// 重算 effectiveVisible。
export function applyOnlineRewardsSkinData(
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

  for (const id of ["bgImg", "itemData",
      "getBtn", "receiveImg", "redPoint",
      "timeLab", "actTime", "actTime2"])
    need(id);
  setLabel(byId("actTime"), data.actTimeText,
    { textColor: data.actTimeColor,
      cdSec: data.cdSec });
  setLabel(byId("actTime2"), data.actTime2Text,
    { phase: data.phase,
      getTime: data.getTime,
      index: data.index,
      rewardNumMax: data.rewardNumMax });
  setVisible(byId("getBtn"),
    data.getBtnVisible,
    { canGet: data.canGet });
  setVisible(byId("receiveImg"),
    data.receiveVisible,
    { phase: data.phase });
  setVisible(byId("redPoint"),
    data.redPointVisible,
    { canGet: data.canGet });

  const host = byId("itemData");
  if (host && data.award) {
    stats.awardItems = 1;
    const a = data.award;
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
