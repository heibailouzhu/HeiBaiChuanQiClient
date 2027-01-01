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

// ---- OnlineRewardsTipsViewSkin ----
// (2027-01-02, 1:1 界面重写第一百
// 五十三步): web/onlineRewards 目录
// 剩余一皮肤 (主窗 OnlineRewards-
// ViewSkin 第五十五步已做, 本目录
// 至此收官)。盘点: EXML 共 615,
// 类名未在现有 src/tools/slice/test/
// README 提及者本步前 208 (含
// allPlatformFuli 渠道 64 只登记
// 不推进, 提及法高估剩余), 本步后
// 207 (onlineRewards 1->0)。
// 皮肤与宿主核旧 EXML + main.min.js
// (引用数=EXML skinName 精确引用,
// 不含自身 class):
// - OnlineRewardsTipsViewSkin
//   (426x301, 宿主 app.OnlineRewards-
//   TipsView extends gIRYTi, EXML
//   引用 0/JS skinName 1, reg 层
//   yCIt.CtcxUT, 构造 skinName +
//   setPostData(OPENVIEW_CENTER)):
//   无 id 背景 Image bg_tipstc2_png
//   (无尺寸/位置), descLabel 默认
//   「是否消耗\t测试」测试残留文
//   (y105/size22/0xE5DDCF/宽360
//   居中), btn_close 宽60 无高
//   right-39 top-7 越出皮肤右上,
//   内联底图 btn_guanbi3/down+
//   disabled btn_guanbi4; okButton
//   skinName=Btn9Skin「前   往」
//   x159 y239。无标题/无 states。
//   open(...args 全忽略, 不调
//   super.open): descLabel.text =
//   language_Common_282「恭喜您
//   在线时长已达标,请前往领取
//   奖励」, 再 vKruVZ 绑 btn_close/
//   okButton (赋值先行, descLabel
//   缺失抛错则两钮不绑; btn_close
//   缺失抛错则 okButton 不绑)。
//   onClick: btn_close 只 close(this);
//   okButton 先 open(ActivityWlelfare-
//   View, Manager.actId) 后 close
//   (this) (Wlelfare 拼写照录, 开窗
//   抛错则关窗不到达; Manager 构造
//   不初始化 actId, 未 init 时为
//   undefined 照透); 未知 target
//   无 default 照录 noop。close:
//   super.close.call(this, argsArray)
//   数组作单参不展开 + $onClose +
//   fEHj 解绑 btn_close/okButton
//   (btn_close 缺失抛错则 okButton
//   不解绑), descLabel 文案残留
//   不清, 重开 open 才覆盖。
// - 调用方 OnlineRewardsManager
//   (全 JS TipsView 引用仅此两处
//   触发 + 类定义): init(actId) 首
//   次挂 post_25_2/post_25_4/升级
//   三监听, actId 变化才清
//   _rewardNumMax, doNext(updateInfo)。
//   updateInfo: 先 remove 1 秒
//   updateGetTime 定时, 无活动
//   info/福利表无 actId 行/index>
//   rewardNumMax/reward[index] 缺失
//   任一不满足都不重挂定时 (停摆
//   至下次 post/升级照录); info.
//   index 在判空前读 (actInfo 有而
//   info 缺抛错), rewardNumMax
//   getter 配置缺失 e.reward 抛错
//   (缓存 0 为假值每次重算, 键
//   parseInt 非数字 NaN 不入 max)。
//   达标判定 info.time+floor(timer)
//   >= reward.time, 上升沿
//   (!_isCanGet) 才 open TipsView
//   + rqDkE 10 秒后 ZbzdY 仍开才
//   close (此路不发 25_2), 随后存
//   _rewardIndex/Time/GetTime、
//   _isCanGet=h、重挂 1 秒定时。
//   updateGetTime (1 秒定时): 判定
//   _rewardTime+floor(timer) >
//   _rewardGetTime 严格大于 (比
//   updateInfo 的 >= 晚 1 秒照录),
//   上升沿才 _isCanGet=true + 先
//   send_25_2(actId) + open TipsView
//   + remove 本定时 + 10 秒自动关;
//   未达标什么都不做定时续跑。
//   10 秒自动关定时不随手动关窗
//   取消: 关后 10 秒内重开, 旧定时
//   到点仍 ZbzdY 为真会关掉新窗
//   照录透出。数据来源/配置表同
//   主窗: Activity10038Config
//   [actId].reward[index].time +
//   ActivityWelfareConf actId 行 +
//   sys25 info {time,index}。
// 第三方外报审计: TipsView 全类
// 无 http/report/navigate/window.
// open/ExternalInterface/location,
// 只有开福利窗/关窗 intent 透出。
// 未核清: vKruVZ/fEHj/$onClose/
// ZbzdY/rqDkE/tBiJo 封装、Btn9Skin
// 内层、OPENVIEW_CENTER 精确坐标。
export const ONLINE_REWARDS_TIPS_SKINS = {
  OnlineRewardsTipsViewSkin: {
    width: 426, height: 301,
    host: "app.OnlineRewardsTipsView",
    refs: 0, exmlRefs: 0, jsRefs: 1,
    parts: {
      descLabel: { source: null,
        text: "是否消耗\t测试", visible: true },
      btn_close: { source: null,
        text: "", visible: true },
      okButton: { source: null,
        text: "前   往", visible: true },
    },
  },
};

const TIPS_WANT = ["descLabel",
  "btn_close", "okButton"];

export function onlineRewardsTipsSkinData({
  event = null, params = {},
  hosts = {}, prev = null,
} = {}) {
  const meta =
    ONLINE_REWARDS_TIPS_SKINS
      .OnlineRewardsTipsViewSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: "OnlineRewardsTipsViewSkin",
    host: meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false,
    throwStage: null, effects: [],
    pendingSegments: [],
    hostVisible: true, closed: false,
    actId: null, actIdSet: false,
    managerInit: false, isCanGet: false,
    rewardIndex: 0, rewardTime: 0,
    rewardGetTime: 0, rewardNumMax: 0,
    updateTimerArmed: false,
    autoCloseTimers: 0, openCount: 0,
  };
  if (!prev) {
    for (const [id, d]
        of Object.entries(meta.parts))
      st.parts[id] = { ...d };
  }
  const mark = (id) => {
    if (!st.assigned.includes(id))
      st.assigned.push(id);
  };
  const eff = (s) => st.effects.push(s);
  const part = (id) =>
    (hosts[id] ?? true) && st.parts[id]
      ? st.parts[id] : null;
  const openTips = () => {
    st.openCount++;
    st.closed = false;
    st.hostVisible = true;
    st.autoCloseTimers++;
    eff("openOnlineRewardsTipsView透出");
    eff("autoClose10s透出");
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "construct") {
    st.branch = "OnlineRewardsTipsView.construct";
    eff("skinNameSetInConstruct");
    eff("setPostDataOPENVIEW_CENTER");
  } else if (event === "open") {
    st.branch = "OnlineRewardsTipsView.open";
    st.closed = false;
    st.hostVisible = true;
    // args 全忽略, 不调 super.open;
    // descLabel 赋值先行于绑钮
    const desc = part("descLabel");
    if (!desc) {
      st.threw = true;
      st.throwStage = "descLabel.text";
    } else {
      desc.text = "descText" in params
        ? params.descText
        : ONLINE_REWARDS_TIPS_TEXT;
      mark("descLabel");
      if (!part("btn_close")) {
        st.threw = true;
        st.throwStage = "vKruVZ:btn_close";
      } else {
        mark("btn_close");
        eff("tapListen:btn_close");
        if (!part("okButton")) {
          st.threw = true;
          st.throwStage = "vKruVZ:okButton";
        } else {
          mark("okButton");
          eff("tapListen:okButton");
        }
      }
    }
  } else if (event === "tap") {
    st.branch = "OnlineRewardsTipsView.onClick";
    const target = params.target;
    if (target === "btn_close") {
      st.closed = true;
      st.hostVisible = false;
      eff("closeThis透出");
    } else if (target === "okButton") {
      // 先开福利窗后关本窗, actId 未
      // init 时 undefined 照透 (null 显形)
      st.openWelfareActId =
        params.actId ?? st.actId;
      st.openWelfareActIdSet =
        params.actId != null || st.actIdSet;
      eff("openActivityWlelfareView透出");
      if (params.openThrows) {
        st.threw = true;
        st.throwStage = "openActivityWlelfareView";
      } else {
        st.closed = true;
        st.hostVisible = false;
        eff("closeThis透出");
      }
    } else {
      eff("tapNoop");
    }
  } else if (event === "close") {
    st.branch = "OnlineRewardsTipsView.close";
    // super.close 数组作单参, 文案残留
    eff("superCloseArrayArg");
    eff("onClose");
    st.closed = true;
    st.hostVisible = false;
    if (!part("btn_close")) {
      st.threw = true;
      st.throwStage = "fEHj:btn_close";
    } else {
      eff("unbind:btn_close");
      if (!part("okButton")) {
        st.threw = true;
        st.throwStage = "fEHj:okButton";
      } else {
        eff("unbind:okButton");
      }
    }
  } else if (event === "managerInit") {
    st.branch = "OnlineRewardsManager.init";
    if (!st.managerInit) {
      st.managerInit = true;
      eff("listen:post_25_2");
      eff("listen:post_25_4");
      eff("listen:post_updateLevel");
    }
    if (!st.actIdSet
        || st.actId !== params.actId) {
      st.actId = params.actId ?? null;
      st.actIdSet = params.actId != null;
      st.rewardNumMax = 0;
    }
    eff("doNextUpdateInfo透出");
  } else if (event === "managerUpdateInfo") {
    st.branch =
      "OnlineRewardsManager.updateInfo";
    st.updateTimerArmed = false;
    eff("removeUpdateGetTimeTimer");
    const actInfo = params.actInfo ?? null;
    if (!actInfo || !params.welfareRow) {
      // 不重挂 1 秒定时, 停摆照录
      eff("noTimerRearm");
    } else if (!actInfo.info) {
      st.threw = true;
      st.throwStage = "updateInfo:info.index";
    } else {
      const index = actInfo.info.index;
      if (!st.rewardNumMax) {
        const reward = params.reward ?? null;
        if (!reward) {
          st.threw = true;
          st.throwStage = "rewardNumMax:e.reward";
        } else {
          for (const k of Object.keys(reward)) {
            const n = parseInt(k);
            if (n > st.rewardNumMax)
              st.rewardNumMax = n;
          }
        }
      }
      if (!st.threw) {
        const row = index <= st.rewardNumMax
          ? params.reward?.[index] ?? null
          : null;
        if (!row) {
          eff("noTimerRearm");
        } else {
          const h = actInfo.info.time
            + Math.floor(params.timerSec ?? 0)
            >= row.time;
          if (!st.isCanGet && h) openTips();
          st.rewardIndex = index;
          st.rewardTime = actInfo.info.time;
          st.rewardGetTime = row.time;
          st.isCanGet = h;
          st.updateTimerArmed = true;
          eff("armUpdateGetTime1s透出");
        }
      }
    }
  } else if (event === "managerUpdateGetTime") {
    st.branch =
      "OnlineRewardsManager.updateGetTime";
    // 严格大于, 比 updateInfo 晚 1 秒
    const e = st.rewardTime
      + Math.floor(params.timerSec ?? 0)
      > st.rewardGetTime;
    if (!st.isCanGet && e) {
      st.isCanGet = true;
      eff("send_25_2透出");
      openTips();
      st.updateTimerArmed = false;
      eff("removeUpdateGetTimeTimer");
    }
  } else if (event === "autoClose") {
    st.branch = "OnlineRewardsManager.autoClose10s";
    if (st.autoCloseTimers > 0)
      st.autoCloseTimers--;
    if (params.isOpen) {
      // 旧定时不随手动关窗取消,
      // 重开后到点仍关新窗照录
      if (params.reopened)
        eff("staleTimerClosesReopened");
      st.closed = true;
      st.hostVisible = false;
      eff("closeOnlineRewardsTipsView透出");
    } else {
      eff("autoCloseNoop");
    }
  } else {
    if (!st.pendingSegments
        .includes("unknownHostEvent"))
      st.pendingSegments.push("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  st.unassigned = TIPS_WANT.filter(
    (id) => !st.assigned.includes(id)).length;
  st.redDots = 0;
  return st;
}

export function onlineRewardsTipsListItemsFor() {
  return () => null;
}

export function onlineRewardsTipsSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v)
    : "none";
}

export function applyOnlineRewardsTipsSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  for (const id of TIPS_WANT)
    if (!byId(id)) stats.hostMissing.push(id);
  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.text != null && item.label)
      item.label = { ...item.label, text: p.text };
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text: p.text ?? null,
      visible: item.visible,
      hostVisible: data.hostVisible,
      branch: data.branch,
      closed: data.closed,
      actId: data.actId,
      isCanGet: data.isCanGet,
      rewardIndex: data.rewardIndex,
      rewardNumMax: data.rewardNumMax,
      updateTimerArmed: data.updateTimerArmed,
      autoCloseTimers: data.autoCloseTimers,
      openCount: data.openCount };
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source ?? item.source;
      if (item.tag !== "Image" || !source) continue;
      if (resolveSource(resIndex, source))
        stats.sourceHit++;
      else stats.sourceMissing++;
    }
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentPathOf = (path) => {
    let p = path;
    while (p.includes("/")) {
      p = p.slice(0, p.lastIndexOf("/"));
      if (byPath.has(p)) return p;
      const at = p.lastIndexOf("@");
      if (at > p.lastIndexOf("/")) {
        const host = p.slice(0, at);
        if (byPath.has(host)) return host;
        p = host;
      }
    }
    return null;
  };
  for (const item of list.items) {
    const parentPath = parentPathOf(item.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
