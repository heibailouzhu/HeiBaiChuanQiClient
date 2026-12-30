// 批量使用物品提示窗
// TipsUseItemView2 1:1
// 界面赋值层 (2026-12-30,
// 1:1 界面重写第九十一步,
// tips/common 系统第十步):
// 把旧 TipsUseItemView2
// 赋值规则喂
// TipsUseItemViewSkin2
// (156x250: bg_bosstips1,
// btn_close 60x60 x139 y-9
// 内联 btn_guanbi3/4,
// labTitle"更好的装备"
// size20 0xeee104 y18
// stroke2 hc0, bag_equipk
// vc-35, itemIcon
// source=11000 vc-37 hc0,
// Group y130 x15 w127:
// btnSub w32 y1 内联
// com_jianjian, btnAdd x95
// y1 内联 com_jiajia,
// com_bg_kuang_3 w60 hc0
// scale9Grid15,13,2,3,
// lbCount"100" size20
// 0xffffff hc0 vc0 居中,
// dressEquip label"穿  戴"
// 113x44 hc1.5 vc68 内联
// tips_btn, autoDress 空
// size18 0x28ee01 hc1
// bottom12 stroke2)。
// 选窗理由: 上一步
// TipsUseItemView 下一步
// 其余 tips 之一, 与上窗
// 同上游 showItemUseTips
// 分流 (类型2 本窗),
// GoodEquip 留后续步。
// 核旧 main.min.js 全类
// app.TipsUseItemView2
// (基类 app.BaseView):
// - 构造: _useNum=0,
//   itemNum=0, timeNum=7
//   (无 View1 的 _cdTime),
//   skinName=
//   TipsUseItemViewSkin2,
//   btn_close.name=
//   "closeBtn", dressEquip
//   .name="dressBtn",
//   btnAdd.name="addBtn",
//   btnSub.name="subBtn";
//   构造不改标题/数量/
//   按钮文案 (皮肤默认
//   "更好的装备"/"100"/
//   "穿  戴" 空态残留)。
//   无 updateType 方法
//   (上游 updateType&&
//   调用对本窗跳过)。
// - data setter: 仅 e
//   instanceof userItem 才
//   itemData=e 并查
//   StdItems[wItemId]; 行真
//   才 itemIcon.source=
//   icon+"", labTitle
//   .textColor=GOODS_COLOR
//   [showQuality] (同 View1
//   六色, 越界 undefined
//   照录; 死变量 n=15774976
//   先赋后覆), labTitle
//   .text=name (标题直接
//   变物品名, 本窗无
//   itemName 节点); 再
//   s=ThgMu.getItemData
//   BySeries(e.series)
//   (背包三组按 series
//   字符串比对, 无返 null),
//   s 真才 _useNum=itemNum
//   =s.btCount (背包行数量,
//   可与 curItem.btCount
//   不同); lbCount.text=
//   _useNum+"" 在行真时
//   无条件赋——s 假时显
//   残留 _useNum (首次 0,
//   复用上次值) 且 itemNum
//   不换。行假/非 userItem
//   图标/标题/色/lbCount/
//   _useNum/itemNum 全残留
//   (非 userItem 连
//   itemData 都不换)。
//   无论以上何分支,
//   setter 末尾无条件
//   dressEquip.label=
//   language_Common_213=
//   "批量使用" (连非
//   userItem/行缺失也赋,
//   与 View1 靠 updateType
//   赋文案不同)。
// - addNum: _useNum<
//   itemNum 才 _useNum++
//   并 lbCount=_useNum+"";
//   subNum: _useNum>1 才
//   _useNum-- 并更新
//   lbCount; 守卫不过
//   完全空跑 (lbCount 不
//   重赋)。useNum getter
//   返 _useNum 本身
//   (View1 恒 1 不同)。
//   但全旧 js 无 .useNum
//   消费: itemUseClick
//   dressBtn 用 curItem
//   .btCount 非 useNum,
//   数量加减选择实际不
//   影响使用数量, 照录
//   不修正。
// - showCountDown():
//   无参 (View1 亦参数
//   不用); timeNum=7, 先
//   KHNO.remove(updateTime)
//   摘旧 timer, 再
//   tBiJo(1000,6,updateTime)
//   注册 6 次, 立即
//   updateTime() 一次:
//   autoDress=(--timeNum)+
//   language_Omission_
//   txt138="秒后自动关闭",
//   先显"6秒后自动关闭",
//   后每秒 tick 5/4/3/2/1/0
//   共 6 次。removeTimer
//   只摘 timer, 不清
//   autoDress/timeNum。
// - 上游分流: DAhY
//   .addTipsObj 先按
//   StdItems 行 openDay
//   limit 与 ItemOpenUI
//   Config 可能登记
//   ItemOpenUITips(4), 再
//   UseItemConfig[行.type]
//   存在且 exclude 不含
//   本 id、open/close
//   Limit 过时覆盖登记:
//   useType==1 走
//   UseItemTips3(3), 否则
//   行.dup>1 走
//   UseItemTips2(2) 本窗,
//   否则 UseItemTips(1)。
//   TipsView.showItemUse
//   Tips(e,i): i==
//   EquipTips(0) 用
//   TipsGoodEquipView,
//   i==UseItemTips2(2) 用
//   本窗单例 useItemTip2,
//   其余用 TipsUseItemView;
//   curItem=e (无论类型/
//   是否 userItem),
//   removeTweens, right=
//   getRightMiddlePos
//   (curItemTips).x+
//   (iFbP?220:30), bottom0,
//   alpha1, updateType&&
//   updateType(i) (本窗无
//   跳过), data=curItem,
//   addEventListener
//   TOUCH_TAP itemUseClick
//   (每次 show 都 add 照录
//   计数, Egret 是否去重
//   未核清), 无父才
//   addChild, 本窗
//   showCountDown() 无参,
//   Tween bottom->350
//   120ms、wait 6000、
//   alpha->0 1000ms, 完成
//   回调仅 EquipTips 自动
//   穿戴, 本窗不自动使用,
//   然后 hideItemUseTip。
// - hideItemUseTip:
//   DAhY.removeTipsObj
//   (curItem), curItemTips
//   .removeTimer(),
//   removeRightMiddlePos,
//   removeTweens, Naoc 摘除
//   显示, 摘 TOUCH_TAP 监听
//   一次, curItemTips=null,
//   curItem=null; 不清本窗
//   itemData/图标/标题/色/
//   lbCount/_useNum/
//   itemNum/按钮文案/
//   autoDress/timeNum/
//   right/bottom/alpha
//   全残留。
// - itemUseClick: target 是
//   eui.Button 才 switch
//   target.name: closeBtn->
//   hide+DAhY.showItemTip
//   (!0) 续显下一条;
//   dressBtn->curItem&&
//   wItemId&&series 真才
//   pWFTj.onUseItem(curItem,
//   curItem.btCount) (非
//   useNum, 见上), 然后
//   无论真假都 hide+
//   showItemTip(!0);
//   addBtn->curItemTips
//   .addNum(), subBtn->
//   .subNum() (不 hide 不
//   续显); 非 Button 或
//   未知 name 无意图
//   (switch 无 default)。
// 本窗无红点/无第三方上报/
// 无外链 (全类+调用方核)。
// 未核清: TOUCH_TAP 重复
// add 去重/KHNO timer
// 精确时序/iFbP 判定来源/
// Naoc 入池后残留/
// getItemDataBySeries 背包
// 三组构成, 显形未赋值
// 不编造。
import { resolveSource }
  from "./exml.mjs";
import {
  TIPS_USE_ITEM_GOODS_COLOR,
} from "./tips_use_item_skin_data.mjs";

export {
  TIPS_USE_ITEM_GOODS_COLOR
    as TIPS_USE_ITEM2_GOODS_COLOR,
};

// opened=false 未 show
// 空态 (皮肤默认文案);
// closed=true show 后
// hideItemUseTip 残留态;
// item 为 curItem
// {wItemId,series,btCount,
// bagType,isUserItem}
// (isUserItem!==true 模拟
// 非 userItem, data setter
// 除 dressLabel 外全跳过
// 但 curItem 已换); type
// 为 rPHSc 值 (本窗恒 2,
// 传别值只透出不分支);
// tables 须有 stdItemRow
// (id) 或传 stdItemFor;
// bagItem 为
// getItemDataBySeries
// (series) 结果: undefined
// 时 bagItemFor(series)
// 或缺省取 item 本身
// (假定在背包), null 为
// 背包查无 (lbCount 显
// 残留 _useNum); numClicks
// 为 show 后 add/sub 点击
// 序列 (hide 前), 守卫
// 不过空跑; prev 为单例
// 复用残留 (取上一次返回
// 同名字段即可); posX 为
// getRightMiddlePos().x,
// iFbP 真 right+220 否则
// +30; ticks 为
// showCountDown 立即显示
// 后已发生的 1 秒 tick 数
// (0..6, 超出按 timer 已
// 停不再变)。unassigned
// 口径: itemIcon.source/
// labTitle.text/lbCount
// .text 本次未赋各计 1
// (空态/非 userItem/
// StdItems 缺失 3, 行命中
// 0——背包查无时 lbCount
// 仍赋残留值计已赋,
// hide 后 0 清理已执行
// 不计未赋值, 残留值另
// 字段透出; textColor 与
// 标题同赋同缺, 另
// assigned 标记透出;
// dressLabel setter 内
// 无条件赋不计)。
export function
    tipsUseItem2SkinData({
  item = null,
  type = 2,
  tables = null,
  stdItemFor = null,
  bagItem = undefined,
  bagItemFor = null,
  opened = true,
  closed = false,
  prev = {},
  posX = 0,
  iFbP = false,
  ticks = 0,
  numClicks = [],
} = {}) {
  const everOpened = opened || closed;
  let labTitle = prev.labTitle
    ?? "更好的装备";
  let labTitleColor =
    prev.labTitleColor ?? 0xeee104;
  let dressLabel = prev.dressLabel
    ?? "穿  戴";
  let iconSource = prev.iconSource
    ?? "11000";
  let lbCount = prev.lbCount ?? "100";
  let useNum = prev.useNum ?? 0;
  let itemNum = prev.itemNum ?? 0;
  let autoDress = prev.autoDress ?? "";
  let timeNum = prev.timeNum ?? 7;
  let itemData = prev.itemData ?? null;
  let curItem = prev.curItem ?? null;
  let right = prev.right ?? null;
  let bottom = prev.bottom ?? null;
  let alpha = prev.alpha ?? null;
  let listenerAdds =
    prev.listenerAdds ?? 0;
  let listenerRemoves =
    prev.listenerRemoves ?? 0;
  let timerRemoves =
    prev.timerRemoves ?? 0;
  let timerActive = false;
  let stdItem = null;
  let bagFound = null;
  let iconAssigned = false;
  let titleAssigned = false;
  let colorAssigned = false;
  let countAssigned = false;
  let dressAssigned = false;
  let tweenPlan = [];
  let tweenTotalMs = 0;
  if (everOpened) {
    // showItemUseTips: curItem
    // 先换, 定位/复位后
    // data (无 updateType)
    curItem = item;
    right = posX + (iFbP ? 220 : 30);
    bottom = 0;
    alpha = 1;
    if (item?.isUserItem === true) {
      itemData = item;
      stdItem = stdItemFor
        ? stdItemFor(item.wItemId)
        : tables?.stdItemRow?.(
            item.wItemId) ?? null;
      if (stdItem) {
        iconSource = stdItem.icon + "";
        labTitleColor =
          TIPS_USE_ITEM_GOODS_COLOR[
            stdItem.showQuality];
        labTitle = stdItem.name;
        iconAssigned = true;
        titleAssigned = true;
        colorAssigned = true;
        const bag = bagItem !== undefined
          ? bagItem
          : bagItemFor
            ? bagItemFor(item.series)
            : item;
        bagFound = !!bag;
        if (bag) {
          useNum = itemNum = bag.btCount;
        }
        lbCount = useNum + "";
        countAssigned = true;
      }
    }
    // setter 末尾无条件赋
    dressLabel = "批量使用";
    dressAssigned = true;
    // add/sub 点击 (hide 前)
    for (const click of numClicks) {
      const next = tipsUseItem2AdjustNum(
        { useNum, itemNum, lbCount },
        click);
      useNum = next.useNum;
      lbCount = next.lbCount;
    }
    listenerAdds++;
    // showCountDown: 摘旧
    // timer+注册 6 次+立即
    // updateTime (7->6),
    // ticks 次 1 秒 tick 续减
    timerRemoves++;
    timerActive = true;
    timeNum = 7;
    const appliedTicks = Math.min(
      Math.max(ticks, 0), 6);
    timeNum -= 1 + appliedTicks;
    autoDress = timeNum
      + "秒后自动关闭";
    tweenPlan = [
      { to: { bottom: 350 }, ms: 120 },
      { wait: 6000 },
      { to: { alpha: 0 }, ms: 1000 },
      { call: ["hideItemUseTip"] },
    ];
    tweenTotalMs = 120 + 6000 + 1000;
  }
  let pooled = false;
  let removedTipsObj = null;
  if (closed && everOpened) {
    // hideItemUseTip: 删
    // tipsObj/摘 timer/摘
    // 监听一次/摘显示,
    // curItem 清空, 本窗
    // 字段全残留
    removedTipsObj = curItem;
    timerRemoves++;
    timerActive = false;
    listenerRemoves++;
    pooled = true;
    curItem = null;
    bottom = prev.bottom ?? bottom;
    alpha = prev.alpha ?? alpha;
  }
  const unassigned = closed
    && everOpened ? 0
    : (iconAssigned ? 0 : 1)
      + (titleAssigned ? 0 : 1)
      + (countAssigned ? 0 : 1);
  return {
    opened: everOpened && !closed,
    everOpened,
    closed,
    pooled,
    skinName: "TipsUseItemViewSkin2",
    labTitle,
    labTitleColor,
    dressLabel,
    closeBtnName: "closeBtn",
    dressBtnName: "dressBtn",
    addBtnName: "addBtn",
    subBtnName: "subBtn",
    type,
    curItem,
    itemData,
    stdItem,
    bagFound,
    iconSource,
    lbCount,
    useNum,
    itemNum,
    iconAssigned,
    titleAssigned,
    colorAssigned,
    countAssigned,
    dressAssigned,
    autoDress,
    timeNum,
    timerActive,
    timerRemoves,
    listenerAdds,
    listenerRemoves,
    right,
    bottom,
    alpha,
    tweenPlan,
    tweenTotalMs,
    removedTipsObj,
    redDots: 0,
    unassigned,
  };
}

// addNum/subNum 纯逻辑:
// add 守卫 useNum<itemNum,
// sub 守卫 useNum>1, 过
// 才改 useNum 并重赋
// lbCount, 不过空跑原样
// 返回 (changed=false)。
export function
    tipsUseItem2AdjustNum(
    { useNum, itemNum, lbCount },
    dir) {
  if (dir === "add"
      && useNum < itemNum) {
    const next = useNum + 1;
    return { useNum: next, itemNum,
      lbCount: next + "",
      changed: true };
  }
  if (dir === "sub" && useNum > 1) {
    const next = useNum - 1;
    return { useNum: next, itemNum,
      lbCount: next + "",
      changed: true };
  }
  return { useNum, itemNum, lbCount,
    changed: false };
}

// 上游 addTipsObj 类型
// 路由: UseItemConfig 行
// useType==1 走类型3,
// 否则 StdItems.dup>1 走
// 类型2 本窗, 否则类型1;
// exclude/openLimit 等
// 前置条件不在此判。
export function
    tipsUseItem2Route({
  useType = null,
  dup = null,
} = {}) {
  if (useType == 1)
    return { type: 3,
      view: "TipsUseItemView" };
  if (dup > 1)
    return { type: 2,
      view: "TipsUseItemView2" };
  return { type: 1,
    view: "TipsUseItemView" };
}

// itemUseClick 意图: 只透出
// 不真发包/不开窗。
// dressBtn 数量用 curItem
// .btCount 非 useNum
// (useNum 入参只证明被
// 忽略); addBtn/subBtn
// 只调 addNum/subNum 不
// hide; 非 Button 或未知
// name 无意图 (无 default)。
export function
    tipsUseItem2ClickIntent(
    curItem, targetName,
    { isButton = true,
      useNum = null } = {}) {
  if (!isButton)
    return { kind: "none",
      target: targetName ?? null,
      reproduced: false };
  if (targetName === "closeBtn")
    return { kind: "close",
      onUseItem: null,
      hide: true, showItemTip: true,
      reproduced: false };
  if (targetName === "dressBtn") {
    const usable = !!(curItem
      && curItem.wItemId
      && curItem.series);
    return { kind: "dress",
      onUseItem: usable
        ? { item: curItem,
            count: curItem.btCount }
        : null,
      ignoredUseNum: useNum,
      hide: true, showItemTip: true,
      reproduced: false };
  }
  if (targetName === "addBtn")
    return { kind: "addNum",
      hide: false, showItemTip: false,
      reproduced: false };
  if (targetName === "subBtn")
    return { kind: "subNum",
      hide: false, showItemTip: false,
      reproduced: false };
  return { kind: "none",
    target: targetName ?? null,
    reproduced: false };
}

export function
    tipsUseItem2ListItemsFor(data) {
  return () => null;
}

export function
    tipsUseItem2SkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => k === "item"
      ? undefined : v) : "none";
}

// 把数据赋值到绘制清单:
// labTitle text/textColor、
// lbCount/autoDress 文案,
// itemIcon source 命中才
// 赋 (缺失残留皮肤默认/
// 上次), 四按钮记 name
// (dressEquip 另记 label);
// 清单 Image source 与
// itemIcon 当前 source 按
// resIndex 核命中。
export function
    applyTipsUseItem2SkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    iconAssigned: data.iconAssigned,
    titleAssigned: data.titleAssigned,
    colorAssigned: data.colorAssigned,
    countAssigned: data.countAssigned,
    dressAssigned: data.dressAssigned,
    iconSource: data.iconSource,
    labTitle: data.labTitle,
    labTitleColor: data.labTitleColor,
    dressLabel: data.dressLabel,
    lbCount: data.lbCount,
    useNum: data.useNum,
    itemNum: data.itemNum,
    autoDress: data.autoDress,
    timeNum: data.timeNum,
    listenerAdds: data.listenerAdds,
    listenerRemoves:
      data.listenerRemoves,
    sourceHit: 0, sourceMissing: 0,
    iconHit: null,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items
    .find((i) => i.id === id) ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const setLabel = (id, text) => {
    const item = need(id);
    if (!item) return;
    if (item.label)
      item.label = { ...item.label,
        text };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text };
  };
  setLabel("labTitle", data.labTitle);
  setLabel("autoDress", data.autoDress);
  setLabel("lbCount", data.lbCount);
  const titleItem = byId("labTitle");
  if (titleItem) {
    if (titleItem.label)
      titleItem.label = {
        ...titleItem.label,
        textColor: data.labTitleColor };
    titleItem.runtimeData = {
      ...titleItem.runtimeData,
      textColor: data.labTitleColor,
      assigned: data.titleAssigned };
  }
  const countItem = byId("lbCount");
  if (countItem)
    countItem.runtimeData = {
      ...countItem.runtimeData,
      useNum: data.useNum,
      itemNum: data.itemNum,
      assigned: data.countAssigned };
  const icon = need("itemIcon");
  if (icon) {
    if (icon.image)
      icon.image = { ...icon.image,
        source: data.iconSource };
    icon.source = data.iconSource;
    icon.runtimeData = {
      ...(icon.runtimeData ?? {}),
      source: data.iconSource,
      assigned: data.iconAssigned };
  }
  for (const [id, name] of
      [["btn_close", data.closeBtnName],
       ["dressEquip", data.dressBtnName],
       ["btnAdd", data.addBtnName],
       ["btnSub", data.subBtnName]]) {
    const btn = need(id);
    if (btn) btn.runtimeData = {
      ...(btn.runtimeData ?? {}),
      name,
      label: id === "dressEquip"
        ? data.dressLabel : undefined,
      curItem: data.curItem,
      itemData: data.itemData,
      right: data.right,
      bottom: data.bottom,
      alpha: data.alpha,
      tweenPlan: data.tweenPlan,
      tweenTotalMs: data.tweenTotalMs,
      closed: data.closed,
      listenerAdds: data.listenerAdds,
      listenerRemoves:
        data.listenerRemoves,
      timerRemoves: data.timerRemoves,
      useNum: data.useNum,
      itemNum: data.itemNum };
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
    stats.iconHit = !!resolveSource(
      resIndex, data.iconSource);
  }
  return stats;
}
