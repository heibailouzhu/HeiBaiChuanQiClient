// 装备提示窗 TipsEquipView
// 1:1 界面赋值层拆步一
// (2026-12-30, 1:1 界面重写
// 第九十八步, tips/common
// 系统第十七步): 大窗拆步,
// 本步只做构造/inItFunction/
// updateSurplusUseCount/
// updateStr 入口分流与头部
// 基础字段 (splitData/itemId/
// imgBg/itemMc/useCountLab+
// 监听+send_8_13 意图)/close
// 清理与残留/split-use 意图;
// 正文 nameLab/bindLab 富文本、
// starGrp 星行、拆分/使用按钮
// 创建与 getAllAttrs/setAttr/
// getEquipSuitAttr 等留后续步,
// 显形未赋值不冒充。
// 皮肤 TipsEquipSKin 宽 334:
// 9s_tipsbg 底 + imgBg
// bag_piliangbg_1 (scale9
// 13,89,2,0) + 9s_tipsk 框 +
// effGrp + nameLab「星王项链」
// + tipsScroller (maxHeight
// 500) 内 strGrp>useCountLab/
// bindLab。
// 核旧 main.min.js 全类
// app.TipsEquipView (基类
// TipsBase, 入 ObjectPool,
// 调用方 TipsView 按
// TIPS_EQUIP=2/TIPS_ROLE_
// EQUIP=5 pop 后 updateStr):
// - 构造 skinName=TipsEquip
//   SKin; iFbP 真 touch 双开,
//   假 touch 双关且构造期
//   tipsScroller.maxHeight=
//   1e4 (皮肤 500 被改);
//   inItFunction 空方法。
// - updateStr(i,n,s,a): i
//   falsy 直接返回 (连
//   onResizeUI 都不调);
//   userItem/TradeLineData
//   分支: s==TIPS_ROLE_EQUIP
//   时 r=getItemDataBySeries
//   (i.series,a), s==TIPS_
//   EQUIP 时 r=i, s 不匹配
//   两者 r 保持 undefined
//   静默无赋值 (仍调
//   onResizeUI+scrollV=0);
//   r.wItemId 真才进, 先
//   splitData=r 再查 StdItems
//   [r.wItemId], 查不到 l
//   静默 (splitData 已赋
//   残留照录)。
// - 头部 (两分支复制粘贴):
//   itemId=l.id; imgBg 先
//   visible=false, showQuality
//   >0 才 visible=true+
//   source=bag_piliangbg_+
//   showQuality (<=0 时 source
//   残留上一件); type<100 且
//   showQuality>1 才建/复用
//   itemMc (scale1/touch关/
//   ADD 混合/effGrp 子) 并
//   playFileEff(eff_kuang+
//   showQuality,-1), 条件不
//   满足时旧 itemMc 不停播
//   不移除残留 (close 才
//   destroy); useCountLab.
//   text="" 先清, UseLimit
//   真才 textFlow=绿色
//   「今日剩余次数：」+u
//   (u=surplusUseCount[id],
//   undefined 回退
//   CanUseCount) 并每次
//   addListener(post_8_13)
//   +send_8_13(id) (重复
//   注册是否去重未核清)。
// - StdItems 分支怪癖: 不设
//   splitData (残留旧值,
//   close 才清, split/use
//   意图可能拿残留/null);
//   imgBg/itemMc 只在
//   packageType==1 时处理,
//   否则 imgBg 可见性与
//   itemMc 全残留上一件;
//   useCount 逻辑与另一分支
//   复制粘贴相同。
// - updateSurplusUseCount(e):
//   e==itemId 宽松相等才
//   更新 textFlow, 且不回退
//   CanUseCount -- surplus
//   缺失拼「undefined」
//   与 updateStr 不一致照录。
// - close: removeAll(this)、
//   nameLab/bindLab text=""
//   (textFlow 是否残留未核
//   清)、starGrp/splitBtn/
//   useItemBtn Naoc 置 null、
//   splitData=null、itemMc
//   destroy 置 null; 不清
//   itemId/imgBg/useCountLab
//   残留照录。
// - splitFun/useItemFun:
//   以 splitData 开拆分窗/
//   用物品后 closeTips,
//   本层只透意图不执行。
// 无第三方上报/外链 (全类
// 无 http), 无红点。
// 未核清: iFbP 精确语义/
// 构造期 tipsScroller 就绪
// 时序/addListener 去重/
// text 与 textFlow 残留/
// onResizeUI 基类行为/
// 正文全部 (后续步)。
import { resolveSource }
  from "./exml.mjs";

export const EQUIP_VIEW_W = 334;
export const EQUIP_TIPS_EQUIP = 2;
export const EQUIP_TIPS_ROLE = 5;
export const EQUIP_BG_PREFIX =
  "bag_piliangbg_";
export const EQUIP_BG_DEFAULT =
  "bag_piliangbg_1";
export const EQUIP_EFF_PREFIX =
  "eff_kuang";
export const EQUIP_USE_COUNT_TEXT =
  "今日剩余次数：";
export const EQUIP_USE_COUNT_COLOR =
  "0x28ee01";
export const EQUIP_SCROLLER_MAX =
  500;
export const EQUIP_SCROLLER_MAX_OFF =
  10000;
// 正文未做项: nameLab/bindLab/
// starGrp/按钮 (后续步)。
export const EQUIP_BODY_PENDING = 4;

function useCountFlow(u) {
  return "|C:" + EQUIP_USE_COUNT_COLOR
    + "&T:" + EQUIP_USE_COUNT_TEXT
    + u + "|";
}

// updateSurplusUseCount 派生:
// 宽松相等才更新, 不回退
// CanUseCount (undefined 照拼)。
export function
    tipsEquipSurplusUpdate({
  eventId = undefined,
  itemId = undefined,
  surplus = undefined,
} = {}) {
  if (!(eventId == itemId))
    return null;
  return { textFlow: useCountFlow(surplus),
    text: EQUIP_USE_COUNT_TEXT + surplus };
}

// 单件状态: kind=null 表示
// updateStr 未调/i falsy 空态;
// kind=userItem|tradeLine 时
// tipsType 决定 r 来源
// (roleItem 为 ROLE_EQUIP 时
// getItemDataBySeries 结果,
// item 为 i 本身), stdRow 为
// StdItems[wItemId] 查表结果
// (null=查不到); kind=
// stdItems 时 item 即配置行。
// closed 表示 close 后残留。
export function
    tipsEquipSkinData({
  kind = null,
  tipsType = null,
  item = null,
  roleItem = null,
  stdRow = null,
  surplus = undefined,
  isTouch = false,
  closed = false,
  prev = null,
} = {}) {
  let imgBgVisible =
    prev?.imgBgVisible ?? true;
  let imgBgSource =
    prev?.imgBgSource
    ?? EQUIP_BG_DEFAULT;
  let imgBgAssigned =
    prev?.imgBgAssigned ?? false;
  let itemMcEff = prev?.itemMcEff
    ?? null;
  let itemMcAssigned =
    prev?.itemMcAssigned ?? false;
  let useCountText =
    prev?.useCountText ?? "";
  let useCountFlowText =
    prev?.useCountFlowText ?? null;
  let useCountAssigned =
    prev?.useCountAssigned ?? false;
  let itemId = prev?.itemId ?? null;
  let splitDataSet =
    prev?.splitDataSet ?? false;
  let listenerAdded = false;
  let send813 = null;
  let branch = "empty";
  let entered = false;
  const head = (row, doImg) => {
    if (doImg) {
      imgBgVisible = false;
      imgBgAssigned = true;
      if (row.showQuality > 0) {
        imgBgVisible = true;
        imgBgSource = EQUIP_BG_PREFIX
          + row.showQuality;
      }
      if (row.type < 100
          && row.showQuality > 1) {
        itemMcEff = EQUIP_EFF_PREFIX
          + row.showQuality;
        itemMcAssigned = true;
      }
    }
    useCountText = "";
    useCountFlowText = null;
    useCountAssigned = true;
    if (row.UseLimit) {
      const u = surplus === undefined
        ? row.UseLimit.CanUseCount
        : surplus;
      useCountText =
        EQUIP_USE_COUNT_TEXT + u;
      useCountFlowText =
        useCountFlow(u);
      listenerAdded = true;
      send813 = row.id;
    }
  };
  if (kind === "userItem"
      || kind === "tradeLine") {
    let r = null;
    if (tipsType
        && tipsType == EQUIP_TIPS_ROLE)
      r = roleItem;
    if (tipsType
        && tipsType == EQUIP_TIPS_EQUIP)
      r = item;
    if (r && r.wItemId) {
      splitDataSet = true;
      entered = true;
      if (stdRow) {
        itemId = stdRow.id;
        head(stdRow, true);
        branch = "equip";
      } else branch = "std-missing";
    } else branch = "no-match";
  } else if (kind === "stdItems"
      && item) {
    entered = true;
    itemId = item.id;
    // 不设 splitData 残留照录;
    // imgBg 只 packageType==1。
    head(item, item.packageType == 1);
    branch = item.packageType == 1
      ? "std-package" : "std-plain";
  }
  if (closed) {
    splitDataSet = false;
    itemMcEff = null;
    branch = "closed";
  }
  const anyAssigned = imgBgAssigned
    || itemMcAssigned
    || useCountAssigned;
  return {
    skinName: "TipsEquipSKin",
    viewWidth: EQUIP_VIEW_W,
    branch, entered,
    touchEnabled: !!isTouch,
    touchChildren: !!isTouch,
    scrollerMaxHeight: isTouch
      ? EQUIP_SCROLLER_MAX
      : EQUIP_SCROLLER_MAX_OFF,
    itemId, splitDataSet,
    imgBgVisible, imgBgSource,
    imgBgAssigned,
    itemMcEff, itemMcAssigned,
    itemMcPlaying: itemMcEff != null,
    useCountText, useCountFlowText,
    useCountAssigned,
    listenerAdded, send813,
    bodyPending: EQUIP_BODY_PENDING,
    closed,
    redDots: 0,
    unassigned:
      (imgBgAssigned ? 0 : 1)
      + (itemMcAssigned ? 0 : 1)
      + (useCountAssigned ? 0 : 1)
      + EQUIP_BODY_PENDING,
    anyAssigned,
  };
}

export function
    tipsEquipClickIntent(data, target) {
  if (target === "splitBtn")
    return { kind: "split",
      hasSplitData:
        !!data?.splitDataSet,
      reproduced: false };
  if (target === "useItemBtn")
    return { kind: "useItem",
      hasSplitData:
        !!data?.splitDataSet,
      reproduced: false };
  return { kind: "none",
    target: target ?? null,
    reproduced: false };
}

export function
    tipsEquipListItemsFor(data) {
  return () => null;
}

export function
    tipsEquipSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// imgBg 仅赋过时换 source/
// visible, useCountLab 仅赋过
// 时换 text; nameLab/bindLab
// 正文未做不赋值; effGrp/
// tipsScroller 记运行时状态;
// 静态图按 resIndex 核命中。
export function
    applyTipsEquipSkinData(
      list, data,
      { resIndex = null } = {}) {
  const stats = {
    imgBgAssigned: data.imgBgAssigned,
    itemMcAssigned:
      data.itemMcAssigned,
    useCountAssigned:
      data.useCountAssigned,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    bodyPending: data.bodyPending,
  };
  const byId = (id) => list.items
    .find((i) => i.id === id) ?? null;
  const imgBg = byId("imgBg");
  if (!imgBg) stats.hostMissing
    .push("imgBg");
  else {
    if (data.imgBgAssigned
        && imgBg.image)
      imgBg.image = { ...imgBg.image,
        source: data.imgBgSource };
    imgBg.visible = data.imgBgVisible;
    imgBg.runtimeData = {
      ...(imgBg.runtimeData ?? {}),
      source: data.imgBgSource,
      visible: data.imgBgVisible,
      assigned: data.imgBgAssigned };
  }
  const use = byId("useCountLab");
  if (!use) stats.hostMissing
    .push("useCountLab");
  else {
    if (data.useCountAssigned
        && use.label)
      use.label = { ...use.label,
        text: data.useCountText };
    use.runtimeData = {
      ...(use.runtimeData ?? {}),
      text: data.useCountText,
      textFlow: data.useCountFlowText,
      assigned: data.useCountAssigned,
      listenerAdded: data.listenerAdded,
      send813: data.send813 };
  }
  for (const id of ["effGrp",
      "tipsScroller", "nameLab",
      "bindLab", "strGrp"]) {
    const item = byId(id);
    if (!item) {
      stats.hostMissing.push(id);
      continue;
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      branch: data.branch,
      itemMcEff: data.itemMcEff,
      scrollerMaxHeight:
        data.scrollerMaxHeight,
      bodyPending: data.bodyPending };
  }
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
