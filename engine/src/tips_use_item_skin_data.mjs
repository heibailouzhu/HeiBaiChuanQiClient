// 使用物品提示窗
// TipsUseItemView 1:1
// 界面赋值层 (2026-12-30,
// 1:1 界面重写第九十步,
// tips/common 系统第九步):
// 把旧 TipsUseItemView
// 赋值规则喂
// TipsUseItemViewSkin
// (155x223: bg_zbgh,
// btn_close 60x60 x139 y-9
// 内联 btn_guanbi3/4,
// labTitle"更好的装备"
// size20 0xeee104 y18
// stroke2 hc0, itemIcon
// source=11000 vc-28.5
// hc-0.5, itemName"手戳"
// size18 0xc9a87b bold hc1
// vc19 stroke2, dressEquip
// label"穿  戴" 113x44 hc1
// vc53 内联 tips_btn,
// autoDress 空 size18
// 0x28ee01 hc1 bottom12
// stroke2)。
// 选窗理由: 上一步下一步
// 其余 tips 小窗之一;
// StdItems 一行+类型分支
// +倒计时, View2/GoodEquip
// 留后续步。
// 核旧 main.min.js 全类
// app.TipsUseItemView
// (基类 app.BaseView):
// - 构造: _cdTime=0,
//   timeNum=7, skinName=
//   TipsUseItemViewSkin,
//   btn_close.name=
//   "closeBtn", dressEquip
//   .name="dressBtn"; 构造
//   不改标题/按钮文案
//   (皮肤默认"更好的装备"/
//   "穿  戴" 空态残留)。
// - updateType(e): e==
//   rPHSc.ItemOpenUITips(4)
//   时 labTitle=
//   language_Ghost_Btn3=
//   "前往升级"、dressEquip
//   .label=
//   Language_Guild_Btn_Txt=
//   "升  级"; 否则 (含
//   UseItemTips=1/UseItem
//   Tips3=3/undefined)
//   labTitle=
//   language_Common_211=
//   "快捷使用"、label=
//   language_Common_212=
//   "使  用"。
// - data setter: 仅 e
//   instanceof userItem 才
//   itemData=e 并查
//   StdItems[wItemId]; 行真
//   才 itemIcon.source=
//   icon+"", itemName
//   .textColor=GOODS_COLOR
//   [showQuality]
//   (=[15064527,2682369,
//   26367,16718530,
//   16742144,15007744],
//   showQuality 越界得
//   undefined 照录; 死变量
//   n=15774976 先赋后覆),
//   itemName.text=name;
//   行假/非 userItem 全残留
//   (图标/名/色皮肤默认或
//   上次值, 非 userItem 连
//   itemData 都不换)。
// - showCountDown(e): 参数
//   不用; timeNum=7, 先
//   KHNO.remove(updateTime)
//   摘旧 timer, 再
//   tBiJo(1000,6,updateTime)
//   注册 6 次, 立即
//   updateTime() 一次:
//   autoDress=(--timeNum)+
//   language_Omission_
//   txt138="秒后自动关闭",
//   即先显"6秒后自动关闭",
//   后每秒 tick 5/4/3/2/1/0
//   共 6 次 (0 在第 6 秒)。
//   removeTimer 只摘 timer,
//   不清 autoDress/timeNum。
// - useNum getter 恒 1;
//   全旧 js 无 .useNum 消费
//   (itemUseClick 用
//   curItem.btCount, 见下)。
// - 上游 TipsView.
//   showItemUseTips(e,i):
//   i==EquipTips(0) 用
//   TipsGoodEquipView 单例
//   equipTip1, i==
//   UseItemTips2(2) 用
//   TipsUseItemView2 单例
//   useItemTip2, 其余 (含
//   UseItemTips=1/
//   UseItemTips3=3/
//   ItemOpenUITips=4) 用
//   TipsUseItemView 单例
//   useItemTip; curItem=e
//   (无论类型/是否
//   userItem), removeTweens,
//   right=getRightMiddlePos
//   (curItemTips).x+
//   (iFbP?220:30), bottom0,
//   alpha1, updateType&&
//   updateType(i) (View2 无
//   此方法跳过), data=
//   curItem, addEventListener
//   TOUCH_TAP itemUseClick
//   (每次 show 都 add 照录
//   计数, Egret 是否去重
//   未核清), 无父才
//   addChild, showCountDown
//   (EquipTips 传
//   (a,!0) a=战力>18, 其余
//   无参), Tween bottom->
//   350 120ms、wait 6000、
//   alpha->0 1000ms, 完成
//   回调: 仅 EquipTips 且
//   (!a) 才 sendWearEquip
//   (curItem.series) 自动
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
//   itemData/图标/名/色/
//   标题/按钮/autoDress/
//   timeNum/right/bottom/
//   alpha 全残留。
// - itemUseClick: target 是
//   eui.Button 才 switch
//   target.name: closeBtn->
//   hide+DAhY.showItemTip
//   (!0) 续显下一条;
//   dressBtn->curItem&&
//   wItemId&&series 真才
//   pWFTj.onUseItem(curItem,
//   curItem.btCount) (非
//   useNum; onUseItem 内按
//   openUi/type/bagType 分
//   send_8_11/openUi/
//   sendWearEquip/useItem
//   send_8_8 等, 只透
//   intent 不真发不开窗),
//   然后无论真假都 hide+
//   showItemTip(!0);
//   addBtn/subBtn 是 View2
//   的 addNum/subNum, 本窗
//   无此按钮; 非 Button 或
//   未知 name 无意图
//   (switch 无 default)。
// 本窗无红点/无第三方上报/
// 无外链 (全类+调用方核)。
// 未核清: TOUCH_TAP 重复
// add 去重/KHNO timer
// 精确时序/iFbP 判定来源/
// Naoc 入池后残留, 显形
// 未赋值不编造。
import { resolveSource }
  from "./exml.mjs";

export const TIPS_USE_ITEM_TYPE = {
  EquipTips: 0,
  UseItemTips: 1,
  UseItemTips2: 2,
  UseItemTips3: 3,
  ItemOpenUITips: 4,
};
export const TIPS_USE_ITEM_GOODS_COLOR =
  [15064527, 2682369, 26367,
   16718530, 16742144, 15007744];

// opened=false 未 show
// 空态 (皮肤默认文案);
// closed=true show 后
// hideItemUseTip 残留态;
// item 为 curItem
// {wItemId,series,btCount,
// bagType,isUserItem}
// (isUserItem!==true 模拟
// 非 userItem, data setter
// 全跳过但 curItem 已换);
// type 为 rPHSc 值; tables
// 须有 stdItemRow(id) 或传
// stdItemFor 函数; prev 为
// 单例复用残留 (取上一次
// 返回同名字段即可);
// posX 为 getRightMiddlePos
// ().x, iFbP 真 right+220
// 否则 +30; ticks 为
// showCountDown 立即显示后
// 已发生的 1 秒 tick 数
// (0..6, 超出按 timer 已
// 停不再变)。unassigned
// 口径: itemIcon.source
// 本次未赋计 1 + itemName
// .text 本次未赋计 1 (空态
// /非 userItem/StdItems
// 缺失 2, 命中 0, hide 后
// 0——清理已执行不计未
// 赋值, 残留值另字段透出;
// textColor 与名同赋同缺,
// 另 assigned 标记透出)。
export function
    tipsUseItemSkinData({
  item = null,
  type = 1,
  tables = null,
  stdItemFor = null,
  opened = true,
  closed = false,
  prev = {},
  posX = 0,
  iFbP = false,
  ticks = 0,
} = {}) {
  const everOpened = opened || closed;
  let labTitle = prev.labTitle
    ?? "更好的装备";
  let dressLabel = prev.dressLabel
    ?? "穿  戴";
  let iconSource = prev.iconSource
    ?? "11000";
  let itemName = prev.itemName
    ?? "手戳";
  let itemNameColor =
    prev.itemNameColor ?? 0xc9a87b;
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
  let iconAssigned = false;
  let nameAssigned = false;
  let colorAssigned = false;
  let tweenPlan = [];
  let tweenTotalMs = 0;
  if (everOpened) {
    // showItemUseTips: curItem
    // 先换, 定位/复位后
    // updateType 再 data
    curItem = item;
    right = posX + (iFbP ? 220 : 30);
    bottom = 0;
    alpha = 1;
    if (type
        == TIPS_USE_ITEM_TYPE
          .ItemOpenUITips) {
      labTitle = "前往升级";
      dressLabel = "升  级";
    } else {
      labTitle = "快捷使用";
      dressLabel = "使  用";
    }
    if (item?.isUserItem === true) {
      itemData = item;
      stdItem = stdItemFor
        ? stdItemFor(item.wItemId)
        : tables?.stdItemRow?.(
            item.wItemId) ?? null;
      if (stdItem) {
        iconSource = stdItem.icon + "";
        itemNameColor =
          TIPS_USE_ITEM_GOODS_COLOR[
            stdItem.showQuality];
        itemName = stdItem.name;
        iconAssigned = true;
        nameAssigned = true;
        colorAssigned = true;
      }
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
      + (nameAssigned ? 0 : 1);
  return {
    opened: everOpened && !closed,
    everOpened,
    closed,
    pooled,
    skinName: "TipsUseItemViewSkin",
    labTitle,
    dressLabel,
    closeBtnName: "closeBtn",
    dressBtnName: "dressBtn",
    type,
    curItem,
    itemData,
    stdItem,
    iconSource,
    itemName,
    itemNameColor,
    iconAssigned,
    nameAssigned,
    colorAssigned,
    autoDress,
    timeNum,
    cdTime: 0,
    useNum: 1,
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

// 上游 showItemUseTips 分流
// 计划: EquipTips(0)->
// TipsGoodEquipView,
// UseItemTips2(2)->
// TipsUseItemView2, 其余
// (含 1/3/4) 本窗; 三者
// 各自单例字段复用。
export function
    tipsUseItemShowPlan(type) {
  if (type
      == TIPS_USE_ITEM_TYPE.EquipTips)
    return { view: "TipsGoodEquipView",
      singleton: "equipTip1",
      hasUpdateType: true,
      showCountDownArgs:
        ["powerOver18", true],
      autoWearOnTweenEnd: true };
  if (type
      == TIPS_USE_ITEM_TYPE.UseItemTips2)
    return { view: "TipsUseItemView2",
      singleton: "useItemTip2",
      hasUpdateType: false,
      showCountDownArgs: [],
      autoWearOnTweenEnd: false };
  return { view: "TipsUseItemView",
    singleton: "useItemTip",
    hasUpdateType: true,
    showCountDownArgs: [],
    autoWearOnTweenEnd: false };
}

// itemUseClick 意图: 只透出
// 不真发包/不开窗。
// curItem 为上游当前物品,
// targetName 为按钮 name,
// isButton 假或未知 name
// 无意图 (无 default)。
export function
    tipsUseItemClickIntent(
    curItem, targetName,
    { isButton = true } = {}) {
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
      hide: true, showItemTip: true,
      reproduced: false };
  }
  return { kind: "none",
    target: targetName ?? null,
    reproduced: false };
}

export function
    tipsUseItemListItemsFor(data) {
  return () => null;
}

export function
    tipsUseItemSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => k === "item"
      ? undefined : v) : "none";
}

// 把数据赋值到绘制清单:
// labTitle/dressEquip label/
// autoDress 文案, itemIcon
// source 与 itemName
// text/textColor 命中才赋
// (缺失残留皮肤默认/上次),
// btn_close/dressEquip 记
// name; 清单 Image source
// 与 itemIcon 当前 source
// 按 resIndex 核命中。
export function
    applyTipsUseItemSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    iconAssigned: data.iconAssigned,
    nameAssigned: data.nameAssigned,
    colorAssigned: data.colorAssigned,
    iconSource: data.iconSource,
    itemName: data.itemName,
    itemNameColor: data.itemNameColor,
    labTitle: data.labTitle,
    dressLabel: data.dressLabel,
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
  setLabel("itemName", data.itemName);
  const nameItem = byId("itemName");
  if (nameItem) {
    if (nameItem.label)
      nameItem.label = {
        ...nameItem.label,
        textColor: data.itemNameColor };
    nameItem.runtimeData = {
      ...nameItem.runtimeData,
      textColor: data.itemNameColor,
      assigned: data.nameAssigned };
  }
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
       ["dressEquip", data.dressBtnName]]) {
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
      useNum: data.useNum };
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
