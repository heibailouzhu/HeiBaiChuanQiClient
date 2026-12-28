// 累计在线面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第五十
// 一步, 系统面板): 把旧
// CumulativeOnlineView/
// CumulativeOnlineItem/
// CumulativeOnlineItem2 与 edHC
// getRedCumulativeOnline(ById) 赋值
// 规则喂给 CumulativeOnlineViewSkin
// (1027x690, list
// CumulativeOnlineItemSkin 140x300
// + list2 CumulativeOnlineItemSkin2)
// 绘制清单。规则核旧 main.min.js
// 原文件 CumulativeOnlineView
// (open/updateInfo/updateCumulTime/
// updateListPos/updateBar/
// updateCurrIndex/onClick/
// getCurrTimeData/close) +
// CumulativeOnlineItem.dataChanged
// (+updateCountdownTime) +
// CumulativeOnlineItem2.dataChanged
// + edHC post_26_85/send_26_70/
// send_26_71/getRedCumulativeOnline
// (ById) + CumulativeOnlineRuleIcon
// checkShowIcon (入口红点/倒计时,
// 非本窗赋值只透出) + 语言串 +
// 真实配置 OnlineTimeRewardConfig:
// - 配置 OnlineTimeRewardConfig
//   [type][key]{type,id,onlineTimes,
//   LimitTxt,reward[{type,id,count}]}
//   (真实 type1 七行 id1-7 在线
//   600/1800/3600/5400/7200/9000/
//   10800 秒, type2 一行 id10
//   onlineTimes2「次日登录」)。
//   open for..in 两型拼 award1/2
//   (整数键升序), list/list2
//   itemRenderer 旧代码指定
//   Item/Item2; send_26_70 拉取后
//   立即 updateInfo (状态未到旧
//   解引用 received 抛错, 本层
//   stateMissing 计数显形不冒充)。
// - 状态 26/85 {time:u32,day:u32,
//   received:i32 位图,time2 本地
//   计时} (GlobalStore 已解码);
//   累计秒 = time+floor((now-time2)
//   /1000) (旧 egret.getTimer 口径,
//   本层 nowMs 注入)。领取位
//   getValueAtBit(received,id)=
//   received>>(id-1)&1 (type2 id10
//   用 bit9)。
// - 红点 ById: 已领 0; type2 行
//   存在只看 day>=2 (硬编码 2,
//   不读行 onlineTimes 怪癖照录);
//   否则 type1 同 id 行在线秒>=
//   onlineTimes (旧遍历取 [id] 行
//   非遍历行, 等价); 两型皆无行
//   旧抛错本层 red=null 计数。
//   id 两型皆有行时 type2 优先。
// - Item (type1): ItemData.data=
//   reward[0] (多奖励只显首个,
//   extraRewards 计数; 空 reward
//   旧抛错本层 missingConf),
//   txtDesc=LimitTxt 字色重置
//   0xeee104; 已领 descGrp 灰滤镜/
//   getBtn 隐/txtTimer 隐/
//   receiveImg 显/imgBar 隐 (按钮
//   label 不重置残留怪癖照录,
//   label=null 标注); 可领按钮
//   「领取奖励」touchEnabled、
//   txtDesc 0x28ee01、imgBar
//   lj_jdt3、redPoint 显、effGrp
//   eff_ljjl MovieClip 循环; 未达
//   按钮「未达成」灰滤镜、imgBar
//   lj_jdt4。倒计时与状态无关恒
//   算: onlineTimes-累计秒>0 时
//   txtTimer「剩余HH:MM:SS」
//   (TIME_FORMAT_12 补零, 已领隐
//   藏但文本仍更新怪癖照录),
//   <=0「已达成」。
// - Item2 (type2): 无 desc/timer;
//   receiveImg=已领、redPoint=
//   可领; 已领按钮仍显「已领取」
//   灰滤镜 (与 Item 隐藏按钮不
//   一致怪癖照录), 可领「领取
//   奖励」+eff_ljjl, 未达按钮
//   label=LimitTxt 灰滤镜。
// - 主窗: timeLab 富文本
//   |C:0x1EC605&T:累计在线时间：%s|
//   %s=TIME_FORMAT_9「H小时M分钟
//   S秒」不补零; 每秒先显后 ++
//   (updateBar 用自增前秒数)。
//   进度段 getCurrTimeData 按
//   onlineTimes 分段 (id=parseInt
//   (配置键) 非行 id, 键/id 不一
//   致时箭头/段宽按键怪癖照录):
//   首段 barStart0 宽 itemWidth/2
//   =70, 其余段 start=(id-2)*140
//   +70 宽140, 全过 start=barBg
//   .width 宽0; imgArrow.x=(id-1)
//   *140 (覆写皮肤 x280)。
//   barBg.width=list.width
//   (=140*type1 行数, 真实 980),
//   bar.width=barBg-4, barMask
//   .width 段内线性插值 (恰达末
//   档 onlineTimes 时段仍按末档
//   算 mask=910 非满格怪癖照录,
//   超过才 980)。updateInfo 滚到
//   首个未领 type1 (id-1)*140
//   clamp[0,list.width-620]
//   (620=itemScroller 皮肤宽),
//   全领不滚。
// - 怪癖照录计数: Item.
//   getCurrTimeId 从未调用死代码,
//   close 只摘 closeBtn/定时器不
//   摘 leftBtn/rightBtn 监听,
//   updateBar 越段每秒 replaceAll
//   list 重刷, open 不复位 scroll/
//   cumulTime (视图复用残留),
//   list2 皮肤无 width/height。
// - 交互层不复刻: getBtn 发
//   26/71(type:i8,id:i32) 领取、
//   left/rightBtn 按 140 步进
//   Tween 200ms 滚动、closeBtn
//   关窗、eff_ljjl 特效播放
//   (effUnassigned 计数)。第三方
//   外报审计: 本窗无上报/外链
//   (edHC 文本过滤 HTTP 在 global
//   层已审计不复刻, 与本窗无关)。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { mailCountText }
  from "./mail_skin_data.mjs";
import { resolveSource }
  from "./exml.mjs";

export const CUMUL_ITEM_WIDTH = 140;
export const CUMUL_SCROLLER_WIDTH = 620;
export const CUMUL_DESC_COLOR = 0xeee104;
export const CUMUL_DESC_CLAIM_COLOR =
  0x28ee01;
export const CUMUL_TIME_RICH =
  "|C:0x1EC605&T:累计在线时间：%s|";
export const CUMUL_LABEL_CLAIM = "领取奖励";
export const CUMUL_LABEL_RECEIVED = "已领取";
export const CUMUL_LABEL_LOCKED = "未达成";
export const CUMUL_LABEL_REMAIN = "剩余";
export const CUMUL_LABEL_REACHED = "已达成";
export const CUMUL_EFF = "eff_ljjl";

// 旧 MathUtils.getValueAtBit
export function cumulBit(received, id) {
  return received >> (id - 1) & 1;
}
// 旧 DateUtils TIME_FORMAT_9:
// H小时M分钟S秒 (不补零)
export function cumulFormat9(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec - h * 3600) / 60);
  const s = Math.floor(sec - h * 3600 - m * 60);
  return `${h}小时${m}分钟${s}秒`;
}
// 旧 DateUtils TIME_FORMAT_12:
// HH:MM:SS (formatTimeNum 补零)
export function cumulFormat12(sec) {
  const pad = (n) => String(n).padStart(2, "0");
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec - h * 3600) / 60);
  const s = Math.floor(sec - h * 3600 - m * 60);
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

// 单奖励行赋值派生 (旧 ItemBase.
// dataChanged {type,id,count} 分支,
// 同 fuli4366 rewardAssign 口径)
function rewardAssign(row, tables) {
  const base = {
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
// (cumulativeOnlineRows/
// cumulativeOnlineConfMissing/
// itemView/costNameIcon);
// state: 26/85 状态 {time,day,
// received,time2} (store 直给优先
// 于 store.cumulativeOnlineData,
// 皆无为未加载); nowMs 本地计时
// (旧 egret.getTimer, 缺省
// Date.now); scrollH 当前滚动
// (left/right 步进基准, 缺省 0)。
export function cumulativeOnlineSkinData({
  tables = null, store = null, state = null,
  nowMs = null, scrollH = 0,
} = {}) {
  const st = state
    ?? store?.cumulativeOnlineData ?? null;
  const now = nowMs ?? Date.now();
  const rows1 = tables
    ?.cumulativeOnlineRows?.(1) ?? null;
  const rows2 = tables
    ?.cumulativeOnlineRows?.(2) ?? null;
  const confMissing = tables
    ?.cumulativeOnlineConfMissing?.()
    ?? { type1: !tables, type2: !tables };
  const stateMissing = st ? 0 : 1;
  const cumulTime = st
    ? st.time
      + Math.floor((now - st.time2) / 1000)
    : null;
  const byId1 = new Map((rows1 ?? [])
    .map((r) => [r.id, r]));
  const byId2 = new Map((rows2 ?? [])
    .map((r) => [r.id, r]));
  // 旧 getRedCumulativeOnlineById
  const redById = (id) => {
    if (!st) return null;
    if (cumulBit(st.received, id)) return 0;
    if (byId2.has(id))
      return st.day >= 2 ? 1 : 0;
    const row1 = byId1.get(id) ?? null;
    if (!row1) return null; // 旧抛错
    return cumulTime >= row1.onlineTimes
      ? 1 : 0;
  };
  let rewardMissing = 0;
  let extraRewards = 0;
  let effUnassigned = 0;
  let redMissing = 0;
  const mkItem = (row, index, kind) => {
    const rewards = Array.isArray(row.reward)
      ? row.reward : [];
    if (rewards.length > 1)
      extraRewards += rewards.length - 1;
    const reward = rewardAssign(
      rewards[0] ?? null, tables);
    if (reward.missingConf) rewardMissing++;
    const bit = st
      ? cumulBit(st.received, row.id) : null;
    const red = redById(row.id);
    if (st && red == null) redMissing++;
    const stateName = !st ? "unknown"
      : bit === 1 ? "received"
      : red > 0 ? "claimable" : "locked";
    const eff = stateName === "claimable"
      ? CUMUL_EFF : null;
    if (eff) effUnassigned++;
    const base = {
      kind, index, key: row.key,
      type: row.type, id: row.id,
      limitTxt: row.LimitTxt ?? null,
      onlineTimes: row.onlineTimes ?? null,
      reward, extraRewards:
        Math.max(0, rewards.length - 1),
      receivedBit: bit, red,
      state: stateName, eff,
      receiveImgVisible: st ? bit > 0 : null,
      redVisible: st
        ? (red == null ? null : red > 0)
        : null,
    };
    if (kind === "cumulItem") {
      const countdown = st
        && row.onlineTimes != null
        ? row.onlineTimes - cumulTime : null;
      return { ...base,
        descText: row.LimitTxt ?? null,
        descColor: stateName === "claimable"
          ? CUMUL_DESC_CLAIM_COLOR
          : CUMUL_DESC_COLOR,
        descGray: st ? bit === 1 : null,
        getBtnVisible: st ? bit !== 1 : null,
        // 已领 label 不重置 (残留),
        // 未知态旧抛错皆 null
        getBtnLabel: stateName === "claimable"
          ? CUMUL_LABEL_CLAIM
          : stateName === "locked"
            ? CUMUL_LABEL_LOCKED : null,
        getBtnTouch: stateName === "claimable",
        getBtnGray: stateName === "locked"
          ? true : stateName === "unknown"
            ? null : false,
        txtTimerVisible: st ? bit !== 1 : null,
        countdown,
        txtTimerText: countdown == null ? null
          : countdown > 0
            ? CUMUL_LABEL_REMAIN
              + cumulFormat12(countdown)
            : CUMUL_LABEL_REACHED,
        imgBarVisible: st ? bit !== 1 : null,
        imgBarSource: stateName === "claimable"
          ? "lj_jdt3"
          : stateName === "locked"
            ? "lj_jdt4" : null,
      };
    }
    return { ...base,
      // Item2 已领按钮仍显 (怪癖)
      getBtnVisible: true,
      getBtnLabel: stateName === "received"
        ? CUMUL_LABEL_RECEIVED
        : stateName === "claimable"
          ? CUMUL_LABEL_CLAIM
          : stateName === "locked"
            ? (row.LimitTxt ?? null) : null,
      getBtnTouch: stateName === "claimable",
      getBtnGray: stateName === "received"
          || stateName === "locked"
        ? true : stateName === "unknown"
          ? null : false,
    };
  };
  const items1 = (rows1 ?? []).map(
    (r, i) => mkItem(r, i, "cumulItem"));
  const items2 = (rows2 ?? []).map(
    (r, i) => mkItem(r, i, "cumulItem2"));
  // 主窗进度段 (旧 getCurrTimeData/
  // updateCurrIndex/updateBar)
  const listWidth = CUMUL_ITEM_WIDTH
    * (rows1?.length ?? 0);
  const barBgWidth = listWidth;
  const barWidth = barBgWidth - 4;
  let curr = null;
  if (st && rows1?.length) {
    let start = 0;
    let seg = null;
    for (const r of rows1) {
      if (cumulTime < r.onlineTimes
          && cumulTime >= start) {
        seg = { id: parseInt(r.key),
          startTime: start,
          endTime: r.onlineTimes };
        break;
      }
      start = r.onlineTimes;
    }
    if (!seg) {
      const last = rows1[rows1.length - 1];
      seg = { id: parseInt(last.key),
        startTime: start, endTime: start };
    }
    let barStart, segWidth;
    if (cumulTime > seg.endTime) {
      barStart = barBgWidth; segWidth = 0;
    } else if (seg.id === 1) {
      barStart = 0;
      segWidth = CUMUL_ITEM_WIDTH / 2;
    } else {
      barStart = (seg.id - 2) * CUMUL_ITEM_WIDTH
        + CUMUL_ITEM_WIDTH / 2;
      segWidth = CUMUL_ITEM_WIDTH;
    }
    const barMaskWidth = cumulTime < seg.endTime
      ? barStart
        + (cumulTime - seg.startTime)
          / (seg.endTime - seg.startTime)
          * segWidth
      : barStart + segWidth;
    curr = { ...seg, barStart,
      barWidth: segWidth, barMaskWidth,
      arrowX: (seg.id - 1) * CUMUL_ITEM_WIDTH };
  }
  // updateInfo 滚动目标: 首个未领
  // type1 (id-1)*140 clamp; 全领
  // 不滚 (null); 状态未知旧抛错
  let scrollTarget = null;
  let firstUnreceivedId = null;
  if (st && rows1) {
    for (const r of rows1) {
      if (cumulBit(st.received, r.id) === 0) {
        firstUnreceivedId = r.id;
        scrollTarget = Math.max(Math.min(
          (parseInt(r.id) - 1)
            * CUMUL_ITEM_WIDTH,
          listWidth - CUMUL_SCROLLER_WIDTH), 0);
        break;
      }
    }
  }
  const timeText = cumulTime == null ? null
    : `累计在线时间：${cumulFormat9(cumulTime)}`;
  const timeRich = cumulTime == null ? null
    : CUMUL_TIME_RICH.replace("%s",
        cumulFormat9(cumulTime));
  const redTotal = !st ? null
    : [...items1, ...items2]
        .some((i) => i.red > 0) ? 1 : 0;
  const deadGetCurrTimeId = 1;
  const closeListenerLeak = 1;
  const unassigned = (confMissing.type1 ? 1 : 0)
    + (confMissing.type2 ? 1 : 0)
    + stateMissing
    + (timeText == null ? 1 : 0)
    + (curr == null ? 1 : 0)
    + rewardMissing + redMissing
    + effUnassigned;
  return {
    loaded: !!st,
    day: st?.day ?? null,
    received: st?.received ?? null,
    cumulTime, timeText, timeRich,
    items1, items2, curr,
    itemWidth: CUMUL_ITEM_WIDTH,
    listWidth, barBgWidth, barWidth,
    scrollerWidth: CUMUL_SCROLLER_WIDTH,
    scrollH, scrollTarget, firstUnreceivedId,
    redTotal, confMissing, stateMissing,
    rewardMissing, extraRewards,
    effUnassigned, redMissing,
    deadGetCurrTimeId, closeListenerLeak,
    unassigned,
  };
}

// list/list2 两 List 按
// itemRendererSkinName 区分
// (CumulativeOnlineItemSkin /
// CumulativeOnlineItemSkin2)
export function cumulativeOnlineListItemsFor(
    data) {
  return (info) => {
    if (info.tag !== "List") return null;
    if (info.itemRendererSkinName
        === "CumulativeOnlineItemSkin")
      return (data?.items1 ?? [])
        .map((d) => ({ data: d }));
    if (info.itemRendererSkinName
        === "CumulativeOnlineItemSkin2")
      return (data?.items2 ?? [])
        .map((d) => ({ data: d }));
    return null;
  };
}

export function cumulativeOnlineSkinSignature(
    data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改
// label/visible/image/rect 并加
// runtimeData 标注), 最后按父链
// 重算 effectiveVisible。
export function applyCumulativeOnlineSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    item1Items: 0, item2Items: 0,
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
  const setBtn = (host, d) => {
    const btn = childOf(host, "getBtn");
    if (!btn) return;
    setVisible(btn, d.getBtnVisible, {
      state: d.state,
      touchEnabled: d.getBtnTouch,
      grayFilter: d.getBtnGray,
      labelStale: d.getBtnLabel == null });
    if (d.getBtnLabel != null)
      setLabel(childOf(btn, "labelDisplay"),
        d.getBtnLabel);
    btn.runtimeData = {
      ...(btn.runtimeData ?? {}),
      type: d.type, id: d.id,
      label: d.getBtnLabel,
      touchEnabled: d.getBtnTouch,
      grayFilter: d.getBtnGray };
  };

  for (const id of ["dragDropUI", "titleImg",
      "closeBtn", "timeLab", "itemScroller",
      "list", "list2", "imgArrow", "barMask",
      "barBg", "bar", "leftBtn", "rightBtn"])
    need(id);
  setLabel(byId("timeLab"), data.timeText,
    { richText: data.timeRich,
      cumulTime: data.cumulTime });
  const scroller = byId("itemScroller");
  if (scroller)
    scroller.runtimeData = {
      ...(scroller.runtimeData ?? {}),
      scrollTarget: data.scrollTarget,
      firstUnreceivedId:
        data.firstUnreceivedId };
  const arrow = byId("imgArrow");
  if (arrow && data.curr) {
    arrow.rect = { ...arrow.rect,
      x: arrow.rect.x
        + (data.curr.arrowX - 280) };
    arrow.runtimeData = {
      ...(arrow.runtimeData ?? {}),
      arrowX: data.curr.arrowX,
      currId: data.curr.id };
  }
  const barBg = byId("barBg");
  if (barBg) {
    barBg.rect = { ...barBg.rect,
      width: data.barBgWidth };
    barBg.runtimeData = {
      ...(barBg.runtimeData ?? {}),
      width: data.barBgWidth };
  }
  const bar = byId("bar");
  if (bar) {
    bar.rect = { ...bar.rect,
      width: data.barWidth };
    bar.runtimeData = {
      ...(bar.runtimeData ?? {}),
      width: data.barWidth,
      mask: "barMask",
      maskWidth: data.curr?.barMaskWidth
        ?? null };
  }
  const mask = byId("barMask");
  if (mask && data.curr) {
    mask.rect = { ...mask.rect,
      width: data.curr.barMaskWidth };
    mask.runtimeData = {
      ...(mask.runtimeData ?? {}),
      width: data.curr.barMaskWidth,
      barStart: data.curr.barStart,
      segWidth: data.curr.barWidth };
  }

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    const d = r.data;
    if (d.kind === "cumulItem") {
      stats.item1Items++;
      setVisible(r, true, {
        index: d.index, id: d.id,
        state: d.state });
      applyItemBase(childOf(r, "ItemData"),
        d.reward);
      const descGrp = childOf(r, "descGrp");
      if (descGrp)
        descGrp.runtimeData = {
          ...(descGrp.runtimeData ?? {}),
          grayFilter: d.descGray };
      setLabel(childOf(r, "txtDesc"),
        d.descText,
        { textColor: d.descColor });
      setVisible(childOf(r, "receiveImg"),
        d.receiveImgVisible);
      setLabel(childOf(r, "txtTimer"),
        d.txtTimerText,
        { countdown: d.countdown });
      setVisible(childOf(r, "txtTimer"),
        d.txtTimerVisible);
      const imgBar = childOf(r, "imgBar");
      setVisible(imgBar, d.imgBarVisible);
      if (d.imgBarSource != null)
        setImage(imgBar, d.imgBarSource);
      setBtn(r, d);
      setVisible(childOf(r, "redPoint"),
        d.redVisible);
      const effGrp = childOf(r, "effGrp");
      if (effGrp)
        effGrp.runtimeData = {
          ...(effGrp.runtimeData ?? {}),
          eff: d.eff,
          effUnassigned: !!d.eff };
    } else if (d.kind === "cumulItem2") {
      stats.item2Items++;
      setVisible(r, true, {
        index: d.index, id: d.id,
        state: d.state });
      applyItemBase(childOf(r, "ItemData"),
        d.reward);
      setVisible(childOf(r, "receiveImg"),
        d.receiveImgVisible);
      setBtn(r, d);
      setVisible(childOf(r, "redPoint"),
        d.redVisible);
      const effGrp = childOf(r, "effGrp");
      if (effGrp)
        effGrp.runtimeData = {
          ...(effGrp.runtimeData ?? {}),
          eff: d.eff,
          effUnassigned: !!d.eff };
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
