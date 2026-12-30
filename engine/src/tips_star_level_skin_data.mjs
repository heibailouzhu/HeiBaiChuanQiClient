// 星级子件 TipsStarLevel
// 1:1 界面赋值层 (2026-12-30,
// 1:1 界面重写第九十六步,
// tips/common 系统第十五步):
// 把旧 TipsStarLevel 赋值规则喂
// TipsStarLevelSkin (25x23,
// 无 id Image common_xx_bg 无宽高
// 默认可见 + starLv 25x23
// source=common_xx visible=false)。
// 选件理由: 上一步下一步首选
// TipsStarLevel 子件单核, 核实
// 真实存在 (main.min.js 计数 7,
// 皮肤 TipsStarLevelSkin.exml),
// 规模最小可一轮核完;
// TipsEquipView 大窗留后续拆步。
// 核旧 main.min.js 全类
// app.TipsStarLevel (基类
// eui.Component, 非 TipsBase/
// BaseView, 不入 ObjectPool):
// - 构造只设 skinName=
//   TipsStarLevelSkin, 不关 touch
//   (与多数 tips 子件不同,
//   touchEnabled/touchChildren
//   永不赋值, 无监听照录)。
// - childrenCreated 只调 super,
//   $onRemoveFromStage 只调
//   super: 无初始化、无清理、
//   无重置, 移出舞台后
//   source/visible 全残留
//   (调用方每次 new 不复用,
//   手工复用则残留照录)。
// - 只有两个只写 setter, 无
//   getter: starLvImg 直接
//   this.starLv.source=t (任意值
//   不校验, 空值照赋),
//   starLvVis 直接
//   this.starLv.visible=t;
//   starLv 皮肤件未就绪时
//   赋值抛错属 Egret 时序
//   未核清, 不猜。底图
//   common_xx_bg 无 id 永不
//   赋值, starLvVis=false 时
//   仍显空星槽底图照录。
// - 四调用方同构 (对比窗/
//   时装窗/装备大窗 wStar,
//   兵魂窗 soulStar): 行组
//   width300 HorizontalLayout
//   gap0 (兵魂 gap-2 例外),
//   for(o=1;o<=wStar;o++)
//   new 后先 starLvImg
//   (wStar<=6 forge_xx1 否则
//   common_xx, 后者与皮肤
//   默认同值照赋) 再
//   starLvVis=(o<=wStar);
//   循环条件保证 o<=wStar
//   恒真, false 分支为死分支,
//   每颗恒可见照录; wStar<=0/
//   缺失零颗, 小数截尾颗数
//   (2.5 出 2 颗), 行宽
//   25*颗数+gap*(颗数-1)
//   超 300 不裁剪属布局语义
//   未核清。
// 无红点/第三方上报/外链,
// 无点击意图 (intent 恒 none)。
// 未核清: starLv 未就绪赋值
// 抛错时序/touch 默认值/
// 底图 intrinsic 尺寸/行组
// 超宽布局, 显形未赋值不编造。
import { resolveSource }
  from "./exml.mjs";

export const STAR_SKIN_W = 25;
export const STAR_SKIN_H = 23;
export const STAR_BG_SOURCE =
  "common_xx_bg";
export const STAR_DEFAULT_SOURCE =
  "common_xx";
export const STAR_FORGE_SOURCE =
  "forge_xx1";
export const STAR_COMMON_SOURCE =
  "common_xx";
export const STAR_FORGE_MAX = 6;
export const STAR_ROW_WIDTH = 300;

// 四调用方星行派生: 循环
// o=1..wStar, 图按 wStar
// 总数阈值 (非单颗序号),
// vis 条件 o<=wStar 恒真。
export function
    tipsStarLevelRowData({
  wStar = undefined,
  gap = 0,
} = {}) {
  const stars = [];
  for (let o = 1; o <= wStar; o++)
    stars.push({
      index: o,
      source: wStar <= STAR_FORGE_MAX
        ? STAR_FORGE_SOURCE
        : STAR_COMMON_SOURCE,
      visible: o <= wStar,
    });
  return {
    wStar: wStar ?? null,
    gap,
    rowWidth: STAR_ROW_WIDTH,
    count: stars.length,
    stars,
    totalWidth: stars.length
      ? stars.length * STAR_SKIN_W
        + gap * (stars.length - 1)
      : 0,
    deadFalseBranch: true,
    setterOrder:
      ["starLvImg", "starLvVis"],
  };
}

// 单颗状态: starImg/starVis
// undefined 表示本轮不赋
// (prev 残留或皮肤默认),
// 赋空值/任意字符串照录;
// rowWStar 给定时附带
// 调用方星行派生 (gap 可选)。
export function
    tipsStarLevelSkinData({
  starImg = undefined,
  starVis = undefined,
  rowWStar = undefined,
  rowGap = 0,
  prev = null,
} = {}) {
  let source = prev?.source
    ?? STAR_DEFAULT_SOURCE;
  let visible = prev?.visible
    ?? false;
  let imgAssigned =
    prev?.imgAssigned ?? false;
  let visAssigned =
    prev?.visAssigned ?? false;
  if (starImg !== undefined) {
    source = starImg;
    imgAssigned = true;
  }
  if (starVis !== undefined) {
    visible = starVis;
    visAssigned = true;
  }
  const branch =
    !imgAssigned && !visAssigned
      ? "empty"
      : visible === false
        ? "hidden"
        : source === STAR_FORGE_SOURCE
          ? "forge"
          : source
              === STAR_COMMON_SOURCE
            ? "common"
            : "custom";
  return {
    skinName: "TipsStarLevelSkin",
    width: STAR_SKIN_W,
    height: STAR_SKIN_H,
    bgSource: STAR_BG_SOURCE,
    bgVisible: true,
    bgAssigned: false,
    source,
    visible,
    imgAssigned,
    visAssigned,
    branch,
    writeOnly: true,
    hasGetter: false,
    touchAssigned: false,
    cleanupOnRemove: false,
    pooled: false,
    row: rowWStar !== undefined
      ? tipsStarLevelRowData({
          wStar: rowWStar,
          gap: rowGap })
      : null,
    redDots: 0,
    unassigned:
      (imgAssigned ? 0 : 1)
      + (visAssigned ? 0 : 1),
  };
}

// 无监听无点击: intent 恒 none,
// 不真发协议/不开窗。
export function
    tipsStarLevelClickIntent(
      data, target) {
  return { kind: "none",
    target: target ?? null,
    reproduced: false };
}

export function
    tipsStarLevelListItemsFor(data) {
  return () => null;
}

export function
    tipsStarLevelSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// starLv 赋 source (仅赋过时)
// 与 visible, 底图无 id 按
// common_xx_bg 定位记永不赋,
// 静态图按 resIndex 核命中。
export function
    applyTipsStarLevelSkinData(
      list, data,
      { resIndex = null } = {}) {
  const stats = {
    imgAssigned: data.imgAssigned,
    visAssigned: data.visAssigned,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const star = list.items
    .find((i) => i.id === "starLv")
    ?? null;
  if (!star)
    stats.hostMissing.push("starLv");
  else {
    if (data.imgAssigned && star.image)
      star.image = { ...star.image,
        source: data.source };
    star.visible = data.visible;
    star.effectiveVisible =
      !!data.visible;
    star.runtimeData = {
      ...(star.runtimeData ?? {}),
      source: data.source,
      visible: data.visible,
      branch: data.branch,
      imgAssigned: data.imgAssigned,
      visAssigned: data.visAssigned };
  }
  const bg = list.items.find((i) =>
    i.tag === "Image" && i.id !== "starLv"
    && (i.image?.source ?? i.source)
      === STAR_BG_SOURCE) ?? null;
  if (!bg)
    stats.hostMissing.push(STAR_BG_SOURCE);
  else bg.runtimeData = {
    ...(bg.runtimeData ?? {}),
    bgAssigned: false,
    bgVisible: true };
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
