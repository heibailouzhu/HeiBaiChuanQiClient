// 属性飘字子件 TipsAttrItem
// 1:1 界面赋值层 (2026-12-30,
// 1:1 界面重写第九十七步,
// tips/common 系统第十六步):
// 把旧 TipsAttrItem 赋值规则喂
// TipsAttrItemSkin (根无宽高,
// viewGrp 257x58: imgBg
// fightnum_bg2 + strImg numsx_3
// + valueStr BitmapLabel
// num_4_fnt "+1500" + attrImg
// sx_num_p)。
// 选件理由: 上一步下一步的
// TipsAttrItem/TipsSkin 先核实
// -- TipsSkin 在 main.min.js
// 仅 RankTipsSkin 子串出现 1 次,
// 无独立类/调用方, 皮肤为孤儿
// 不做; TipsAttrItem 真实存在
// (计数 4: 类定义+reflect+
// ObjectPool.pop), 规模最小
// 独立故做本件, TipsEquipView
// 大窗留拆步。
// 核旧 main.min.js 全类
// app.TipsAttrItem (基类
// BaseView, 入 ObjectPool):
// - 构造 _cdTime=0 +
//   skinName=TipsAttrItemSkin +
//   touchEnabled=touchChildren
//   =false, 无 initUI/open/close,
//   无监听。
// - attrImgSource 只写 setter
//   无 getter, 直接
//   attrImg.source=t 不校验;
//   cdTime 有 get/set 但全仓
//   无人给本件赋值, checkTime()
//   (getTimer>_cdTime) 无调用方,
//   两者死代码照录。
// - labelText(str,attrNum) 是
//   普通方法非 setter (与
//   TipsArticlesItem 同名字段
//   不同): imgBg.source=
//   "fightnum_bg2" (与皮肤默认
//   同值照赋), strImg.source=str
//   (实为 numsx_* 属性图名非
//   文本), valueStr.text=
//   "+"+attrNum (负数拼 "+-5"
//   不校验), viewGrp.x=y=
//   alpha=0 后 removeTweens
//   (viewGrp) 再 Tween 150ms
//   到 x=-130/alpha=1 (y 不
//   进 tween 恒 0); addToEvent
//   假才置真并排 3000ms 后
//   Naoc, 已真则不重排
//   (重复 labelText 销毁时点
//   不顺延照录)。
// - Naoc: addToEvent=false,
//   移除自身, Tween.
//   removeTweens(this) -- 注意
//   是 this 非 viewGrp, viewGrp
//   的 tween 不在此清; 入池
//   不清 source/text/cdTime,
//   池复用残留照录 (正常复用
//   由调用方全量重赋覆盖)。
// - 唯一调用方 TipsView.
//   playTips (队列 150ms 节流
//   shift 一条): pop 池件,
//   attrImgSource=attrType==1
//   ?"sx_num_p":"sx_num_j"
//   (宽松相等), labelText(str,
//   attrNum), horizontalCenter
//   =-260, bottom=触屏400/
//   否则500, alpha=1, 入
//   attrList 头部; 全列 tween
//   bottom=base+45*序号
//   (100ms) wait 1000+100*
//   (列长-序号) 后
//   horizontalCenter=-310/
//   alpha=0 (200ms); 移出时
//   removeAttrTips 把
//   horizontalCenter/bottom
//   置 NaN 再入池。
// - 唯一生产者 showPlayerAttr:
//   str=PropertySet.
//   getPlayerTips 按职业查
//   tipsAttr 三表得 numsx_*
//   图名 (查不到 null 不发),
//   attrNum=新旧差 r, 仅 r>0
//   才发 (负增长不飘字),
//   AP_POPULARITY/AP_VALUE
//   空语句跳过; attrType p
//   初值 1 且 r>0 分支仍赋 1,
//   恒为 1 -- playTips 的
//   sx_num_j 分支为死分支
//   照录; 速度药分支门控文案
//   用百分比, 但 attrNum 仍传
//   原始差值, valueStr 显示
//   原始值非百分比照录。
// 无红点/第三方上报/外链,
// 无点击意图 (intent 恒 none)。
// 未核清: BitmapLabel 测宽/
// addToEvent 基类初值/
// lEYZI.Naoc 精确语义/
// Tween 与 3000ms 定时竞态,
// 显形未赋值不编造。
import { resolveSource }
  from "./exml.mjs";

export const ATTR_VIEW_W = 257;
export const ATTR_VIEW_H = 58;
export const ATTR_BG_SOURCE =
  "fightnum_bg2";
export const ATTR_DEFAULT_STR =
  "numsx_3";
export const ATTR_DEFAULT_VALUE =
  "+1500";
export const ATTR_DEFAULT_IMG =
  "sx_num_p";
export const ATTR_IMG_P = "sx_num_p";
export const ATTR_IMG_J = "sx_num_j";
export const ATTR_DESTROY_MS = 3000;
export const ATTR_TWEEN_MS = 150;
export const ATTR_TWEEN_X = -130;
export const ATTR_HCENTER = -260;
export const ATTR_HCENTER_OUT = -310;
export const ATTR_BOTTOM_TOUCH = 400;
export const ATTR_BOTTOM_DESKTOP = 500;

// playTips 的 attrImg 派生:
// 宽松相等照录 ("1" 亦走 p),
// 生产者恒传 1 故 j 为死分支。
export function
    tipsAttrImgForType(attrType) {
  return attrType == 1
    ? ATTR_IMG_P : ATTR_IMG_J;
}

// 生产者 showPlayerAttr 派生:
// str 缺失/差值非正不发 (null),
// attrType 恒 1; 速度药百分比
// 只作门控文案, attrNum 原始差。
export function
    tipsAttrItemProducerData({
  str = null, delta = 0,
  skipProp = false,
  isSpeedMedicine = false,
  percentText = null,
} = {}) {
  if (skipProp || str == null
      || !(delta > 0)) return null;
  return {
    str, attrNum: delta,
    attrType: 1,
    attrImgSource: ATTR_IMG_P,
    deadJBranch: true,
    gateText: isSpeedMedicine
      ? percentText : null,
    valueShowsRawDelta: true,
  };
}

// 单件状态: str/attrNum 任一
// 给定即 labelText 全量赋三件
// (缺失参数按旧拼接照录
// undefined), attrType/
// attrImgSource 给定即赋
// attrImg; 全不给为 prev 残留
// 或皮肤默认空态; destroyed
// 表示 Naoc 入池后残留。
export function
    tipsAttrItemSkinData({
  attrType = undefined,
  attrImgSource = undefined,
  str = undefined,
  attrNum = undefined,
  isTouch = false,
  listIndex = 0,
  listLength = 1,
  destroyed = false,
  prev = null,
} = {}) {
  let bgSource = prev?.bgSource
    ?? ATTR_BG_SOURCE;
  let strSource = prev?.strSource
    ?? ATTR_DEFAULT_STR;
  let valueText = prev?.valueText
    ?? ATTR_DEFAULT_VALUE;
  let attrSource = prev?.attrSource
    ?? ATTR_DEFAULT_IMG;
  let bgAssigned =
    prev?.bgAssigned ?? false;
  let strAssigned =
    prev?.strAssigned ?? false;
  let valueAssigned =
    prev?.valueAssigned ?? false;
  let attrAssigned =
    prev?.attrAssigned ?? false;
  let addToEvent =
    prev?.addToEvent ?? false;
  let timerScheduled = false;
  const labelCalled =
    str !== undefined
    || attrNum !== undefined;
  if (attrImgSource !== undefined
      || attrType !== undefined) {
    attrSource =
      attrImgSource !== undefined
        ? attrImgSource
        : tipsAttrImgForType(attrType);
    attrAssigned = true;
  }
  if (labelCalled) {
    bgSource = ATTR_BG_SOURCE;
    bgAssigned = true;
    strSource = str;
    strAssigned = true;
    valueText = "+" + attrNum;
    valueAssigned = true;
    if (!addToEvent) {
      addToEvent = true;
      timerScheduled = true;
    }
  }
  if (destroyed) addToEvent = false;
  const anyAssigned = bgAssigned
    || strAssigned || valueAssigned
    || attrAssigned;
  const branch = !anyAssigned
    ? "empty"
    : destroyed ? "pooled"
    : attrSource === ATTR_IMG_J
      ? "j"
      : attrSource === ATTR_IMG_P
        ? "p" : "custom";
  const bottom = isTouch
    ? ATTR_BOTTOM_TOUCH
    : ATTR_BOTTOM_DESKTOP;
  return {
    skinName: "TipsAttrItemSkin",
    viewWidth: ATTR_VIEW_W,
    viewHeight: ATTR_VIEW_H,
    bgSource, strSource, valueText,
    attrSource,
    bgAssigned, strAssigned,
    valueAssigned, attrAssigned,
    branch,
    viewGrp: labelCalled
      ? { fromX: 0, fromY: 0,
          fromAlpha: 0,
          toX: ATTR_TWEEN_X,
          toAlpha: 1,
          durationMs: ATTR_TWEEN_MS,
          yInTween: false }
      : prev?.viewGrp ?? null,
    placement: anyAssigned
      ? { horizontalCenter:
            ATTR_HCENTER,
          bottom, alpha: 1 }
      : null,
    listTween: anyAssigned
      ? { bottom:
            bottom + 45 * listIndex,
          moveMs: 100,
          waitMs: 1000 + 100
            * (listLength - listIndex),
          toHorizontalCenter:
            ATTR_HCENTER_OUT,
          toAlpha: 0, fadeMs: 200 }
      : null,
    addToEvent,
    timerScheduled,
    destroyAfterMs: ATTR_DESTROY_MS,
    cdTime: prev?.cdTime ?? 0,
    cdTimeDead: true,
    checkTimeDead: true,
    pooled: destroyed,
    touchEnabled: false,
    touchChildren: false,
    redDots: 0,
    unassigned:
      (bgAssigned ? 0 : 1)
      + (strAssigned ? 0 : 1)
      + (valueAssigned ? 0 : 1)
      + (attrAssigned ? 0 : 1),
  };
}

export function
    tipsAttrItemClickIntent(
      data, target) {
  return { kind: "none",
    target: target ?? null,
    reproduced: false };
}

export function
    tipsAttrItemListItemsFor(data) {
  return () => null;
}

export function
    tipsAttrItemSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// 三 Image 仅赋过时换 source,
// valueStr 仅赋过时换 text,
// viewGrp 记 tween 终态;
// 静态图按 resIndex 核命中。
export function
    applyTipsAttrItemSkinData(
      list, data,
      { resIndex = null } = {}) {
  const stats = {
    bgAssigned: data.bgAssigned,
    strAssigned: data.strAssigned,
    valueAssigned: data.valueAssigned,
    attrAssigned: data.attrAssigned,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items
    .find((i) => i.id === id) ?? null;
  const img = (id, source, assigned,
      extra) => {
    const item = byId(id);
    if (!item) {
      stats.hostMissing.push(id);
      return;
    }
    if (assigned && item.image)
      item.image = { ...item.image,
        source };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source, assigned, ...extra };
  };
  img("imgBg", data.bgSource,
    data.bgAssigned, {});
  img("strImg", data.strSource,
    data.strAssigned, {});
  img("attrImg", data.attrSource,
    data.attrAssigned,
    { branch: data.branch });
  const value = byId("valueStr");
  if (!value)
    stats.hostMissing.push("valueStr");
  else {
    if (data.valueAssigned) {
      // BitmapLabel 无 label 字段
      // (TEXT_TAGS 不含), 合成
      // 近似并标注位图字体,
      // 测宽未核清不编造。
      value.label = {
        ...(value.label ?? {}),
        text: data.valueText,
        bitmapFont: "num_4_fnt" };
      if (value.attrs)
        value.attrs = { ...value.attrs,
          text: data.valueText };
    }
    value.runtimeData = {
      ...(value.runtimeData ?? {}),
      text: data.valueText,
      assigned: data.valueAssigned };
  }
  const grp = byId("viewGrp");
  if (!grp)
    stats.hostMissing.push("viewGrp");
  else grp.runtimeData = {
    ...(grp.runtimeData ?? {}),
    viewGrp: data.viewGrp,
    placement: data.placement,
    branch: data.branch,
    pooled: data.pooled };
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source
        ?? item.source;
      if (item.tag !== "Image"
          || !source) continue;
      const resolved = resolveSource(
        resIndex, source);
      if (resolved) stats.sourceHit++;
      else stats.sourceMissing++;
    }
  }
  return stats;
}
