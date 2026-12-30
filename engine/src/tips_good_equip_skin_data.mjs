// 更好装备提示窗
// TipsGoodEquipView 1:1
// 界面赋值层 (2026-12-30,
// 1:1 界面重写第九十二步,
// tips/common 系统第十一步):
// 把旧 TipsGoodEquipView
// 赋值规则喂
// TipsGoodEquipSkin
// (155x223: bg_zbgh,
// bag_equipbg scale9
// 16,17,5,4 153x213
// visible=false, btn_close
// 60x60 x139 y-9 内联
// btn_guanbi3/4, 无 id 标题
// "更好的装备" x30 size20
// 0xeee104 y18 stroke2
// (无 id 永不赋值),
// bag_equipk hc-1 vc-16.5
// visible=false, itemIcon
// source=11000 vc-28.5
// hc-0.5, itemName"手戳"
// size18 0xc9a87b bold hc1
// vc19 stroke2, dressEquip
// label"穿  戴" 113x44 hc1
// vc53 内联 tips_btn, 无 id
// 按钮 label"穿 戴"
// skinName=Btn9Skin bottom33
// hc-1 visible=false,
// autoDress 空 size18
// 0x28ee01 hc1 bottom12
// stroke2)。
// 选窗理由: 上一步下一步
// 其余 tips 首选 GoodEquip;
// 优先候选 TipsUseItem
// View3 旧客户端确无此
// view (main.min.js 计数0,
// 无 Skin3, UseItemTips3=3
// 分流复用 TipsUseItemView
// 已在第九十步覆盖), 故
// 做同上游 showItemUseTips
// 类型0 EquipTips 本窗。
// 核旧 main.min.js 全类
// app.TipsGoodEquipView
// (基类 app.BaseView):
// - 构造: _cdTime=0,
//   timeNum=7, isDress=!1,
//   skinName=
//   TipsGoodEquipSkin,
//   isUsing=!1 (全旧 js 仅
//   构造赋, 无消费死字段),
//   btn_close.name=
//   "closeBtn", dressEquip
//   .name="dressBtn"; 构造
//   不改标题/名/按钮文案
//   (皮肤默认"更好的装备"/
//   "手戳"/"穿  戴" 空态
//   残留)。cdTime 仅
//   getter/setter 存
//   _cdTime, 本窗内外无
//   消费。无 updateType/
//   addNum/subNum/useNum
//   (上游 updateType&&
//   调用跳过; itemUseClick
//   addBtn/subBtn 分支若
//   命中本窗会调不存在
//   方法, 本窗无此二按钮
//   实际不可达)。
// - data setter: 仅 e
//   instanceof userItem 才
//   itemData=e 并查
//   StdItems[wItemId]; 行真
//   才 itemIcon.source=
//   icon+"", itemName
//   .textColor=GOODS_COLOR
//   [showQuality] (同
//   View1 六色, 越界
//   undefined 照录; 死变量
//   n=15774976 先赋后覆),
//   itemName.text=name。
//   行假/非 userItem 图标/
//   名/色全残留 (非
//   userItem 连 itemData
//   都不换)。setter 不赋
//   dressEquip.label (与
//   View1 靠 updateType、
//   View2 setter 末尾无条件
//   赋不同): 按钮文案恒
//   皮肤默认"穿  戴"或
//   复用残留, 永不改。
// - showCountDown(e,
//   isEquip): timeNum=7,
//   isDress=e, 先 KHNO
//   .remove(updateTime) 摘
//   旧 timer; !e 才
//   tBiJo(1000,6,updateTime)
//   注册 6 次并立即
//   updateTime() 一次:
//   autoDress=(--timeNum)+
//   (isDress?language_
//   Omission_txt138="秒后
//   自动关闭":txt139="秒后
//   自动穿戴"), timer 只在
//   !isDress 注册故 txt138
//   分支经此入口为死分支,
//   实显"6秒后自动穿戴"
//   后每秒 tick 5/4/3/2/1/0
//   共 6 次; e&&isEquip 才
//   autoDress="高战力"
//   (硬编码非语言表),
//   timeNum 停 7 无 timer;
//   e&&!isEquip 两分支皆
//   不进, autoDress 残留
//   上次值。removeTimer 只
//   摘 timer, 不清
//   autoDress/timeNum/
//   isDress。
// - 上游分流: DAhY
//   .showItemTip 推荐设置
//   开且 getEquipData()
//   (bPGzk.equipSouce 首条,
//   getIsGoodEquip 按职业/
//   可用状态/部位现装
//   itemScore 比较登记)
//   真时优先 goodEquip
//   Timer 以 EquipTips(0)
//   调 uMEZy.showItemUse
//   Tips, 否则才 useItem
//   队列。TipsView.show
//   ItemUseTips(e,i): i==
//   EquipTips 用本窗单例
//   equipTip1, i==UseItem
//   Tips2(2) 用 View2, 其余
//   用 View1; curItem=e
//   (无论类型/是否
//   userItem), removeTweens,
//   right=getRightMiddlePos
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
//   addChild; EquipTips 时
//   a=!1, 玩家 propSet 真
//   才 r=MzYki() (转生
//   AP_ACTOR_CIRCLE),
//   r>18 才 a=!0, 调
//   showCountDown(a,!0)
//   (转生>18 显"高战力"
//   无倒计时, 否则倒计时
//   自动穿戴; 玩家/propSet
//   缺失 r 停 0 走倒计时);
//   Tween bottom->350
//   120ms、wait 6000、
//   alpha->0 1000ms, 完成
//   回调 EquipTips 且
//   (!a && curItem&&
//   curItem.series) 才
//   caJqU.sendWearEquip
//   (curItem.series) 自动
//   穿戴, 然后
//   hideItemUseTip。a 真
//   (高战力) 不自动穿戴。
// - hideItemUseTip:
//   DAhY.removeTipsObj
//   (curItem) (bagType==1
//   删 equipSouce 同
//   series 条, 否则删
//   tipsList[wItemId]),
//   curItemTips.removeTimer
//   (), removeRightMiddle
//   Pos, removeTweens,
//   Naoc 摘除显示, 摘
//   TOUCH_TAP 监听一次,
//   curItemTips=null,
//   curItem=null; 不清本窗
//   itemData/图标/名/色/
//   按钮文案/autoDress/
//   timeNum/isDress/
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
//   curItem.btCount) (手动
//   点穿戴走 onUseItem 非
//   自动穿戴的 sendWear
//   Equip, 照录), 然后无论
//   真假都 hide+
//   showItemTip(!0);
//   addBtn/subBtn->
//   curItemTips.addNum()/
//   subNum() 本窗无此方法
//   且无此二按钮不可达,
//   intent 标 wouldThrow;
//   非 Button 或未知 name
//   无意图 (无 default)。
// 本窗无红点/无第三方上报/
// 无外链 (全类+调用方核)。
// 未核清: TOUCH_TAP 重复
// add 去重/KHNO timer
// 精确时序/iFbP 判定来源/
// Naoc 入池后残留/
// getIsGoodEquip 分数与
// getItemUseState 判定/
// onUseItem 对装备实际
// 效果, 显形未赋值不编造。
import { resolveSource }
  from "./exml.mjs";
import {
  TIPS_USE_ITEM_GOODS_COLOR,
} from "./tips_use_item_skin_data.mjs";

export {
  TIPS_USE_ITEM_GOODS_COLOR
    as TIPS_GOOD_EQUIP_GOODS_COLOR,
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
// 全跳过但 curItem 已换);
// type 为 rPHSc 值 (本窗恒
// 0, 传别值只透出不分支);
// tables 须有 stdItemRow
// (id) 或传 stdItemFor;
// circle 为玩家转生
// MzYki() (null=玩家/
// propSet 缺失 r 停 0);
// isEquip 为 showCountDown
// 第二参 (上游恒 true,
// 传 false 显 e&&!isEquip
// 残留分支); prev 为单例
// 复用残留 (取上一次返回
// 同名字段即可); posX 为
// getRightMiddlePos().x,
// iFbP 真 right+220 否则
// +30; ticks 为
// showCountDown 立即显示
// 后已发生的 1 秒 tick 数
// (0..6, 超出按 timer 已
// 停不再变, 高战力无
// timer ticks 不生效)。
// unassigned 口径:
// itemIcon.source/
// itemName.text 本次未赋
// 各计 1 (空态/非
// userItem/StdItems 缺失
// 2, 行命中 0, hide 后 0
// 清理已执行不计未赋值,
// 残留值另字段透出;
// textColor 与名同赋同缺,
// 另 assigned 标记透出;
// dressLabel 永不赋不计,
// 无 id 标题永不赋不计)。
export function
    tipsGoodEquipSkinData({
  item = null,
  type = 0,
  tables = null,
  stdItemFor = null,
  opened = true,
  closed = false,
  prev = {},
  posX = 0,
  iFbP = false,
  ticks = 0,
  circle = null,
  isEquip = true,
} = {}) {
  const everOpened = opened || closed;
  const titleText = "更好的装备";
  let itemName = prev.itemName
    ?? "手戳";
  let itemNameColor =
    prev.itemNameColor ?? 0xc9a87b;
  let dressLabel = prev.dressLabel
    ?? "穿  戴";
  let iconSource = prev.iconSource
    ?? "11000";
  let autoDress = prev.autoDress ?? "";
  let timeNum = prev.timeNum ?? 7;
  let isDress = prev.isDress ?? false;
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
  let highPower = false;
  let autoWear = null;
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
    // EquipTips: a=circle>18,
    // showCountDown(a,isEquip)
    const a = circle != null
      && circle > 18;
    highPower = a;
    timeNum = 7;
    isDress = a;
    timerRemoves++;
    if (!a) {
      timerActive = true;
      const appliedTicks = Math.min(
        Math.max(ticks, 0), 6);
      timeNum -= 1 + appliedTicks;
      autoDress = timeNum
        + "秒后自动穿戴";
    } else if (isEquip) {
      autoDress = "高战力";
    }
    // e&&!isEquip: autoDress
    // 残留 prev 不动
    autoWear = !a && curItem?.series
      ? { sendWearEquip:
          curItem.series }
      : null;
    tweenPlan = [
      { to: { bottom: 350 }, ms: 120 },
      { wait: 6000 },
      { to: { alpha: 0 }, ms: 1000 },
      { call: ["autoWear",
        "hideItemUseTip"] },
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
    skinName: "TipsGoodEquipSkin",
    titleText,
    itemName,
    itemNameColor,
    dressLabel,
    dressAssigned: false,
    closeBtnName: "closeBtn",
    dressBtnName: "dressBtn",
    type,
    circle,
    highPower,
    isDress,
    isUsing: false,
    cdTime: prev.cdTime ?? 0,
    curItem,
    itemData,
    stdItem,
    iconSource,
    iconAssigned,
    nameAssigned,
    colorAssigned,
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
    autoWear,
    removedTipsObj,
    redDots: 0,
    unassigned,
  };
}

// 上游 EquipTips
// showCountDown 入参:
// 玩家/propSet 缺失
// (circle=null) r 停 0,
// 转生>18 才 a=true;
// 第二参恒 true。
export function
    tipsGoodEquipCountDownArgs(
    circle) {
  return {
    isDress: circle != null
      && circle > 18,
    isEquip: true,
  };
}

// itemUseClick 意图: 只透出
// 不真发包/不开窗。
// dressBtn 手动走
// onUseItem(curItem,
// btCount) 非自动穿戴
// sendWearEquip; addBtn/
// subBtn 本窗无方法无按钮
// 不可达, 标 wouldThrow;
// 非 Button 或未知 name
// 无意图 (无 default)。
export function
    tipsGoodEquipClickIntent(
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
      sendWearEquip: null,
      hide: true, showItemTip: true,
      reproduced: false };
  }
  if (targetName === "addBtn"
      || targetName === "subBtn")
    return { kind: targetName
        === "addBtn"
        ? "addNum" : "subNum",
      wouldThrow: true,
      hide: false, showItemTip: false,
      reproduced: false };
  return { kind: "none",
    target: targetName ?? null,
    reproduced: false };
}

export function
    tipsGoodEquipListItemsFor(data) {
  return () => null;
}

export function
    tipsGoodEquipSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => k === "item"
      ? undefined : v) : "none";
}

// 把数据赋值到绘制清单:
// itemName text/textColor、
// autoDress 文案,
// itemIcon source 命中才
// 赋 (缺失残留皮肤默认/
// 上次), 两按钮记 name
// (dressEquip 另记 label,
// 永不赋只透出); 清单
// Image source 与
// itemIcon 当前 source 按
// resIndex 核命中。
export function
    applyTipsGoodEquipSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    iconAssigned: data.iconAssigned,
    nameAssigned: data.nameAssigned,
    colorAssigned: data.colorAssigned,
    dressAssigned: data.dressAssigned,
    iconSource: data.iconSource,
    titleText: data.titleText,
    itemName: data.itemName,
    itemNameColor: data.itemNameColor,
    dressLabel: data.dressLabel,
    autoDress: data.autoDress,
    timeNum: data.timeNum,
    isDress: data.isDress,
    highPower: data.highPower,
    autoWear: data.autoWear,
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
  setLabel("itemName", data.itemName);
  setLabel("autoDress", data.autoDress);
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
      autoWear: data.autoWear,
      closed: data.closed,
      listenerAdds: data.listenerAdds,
      listenerRemoves:
        data.listenerRemoves,
      timerRemoves: data.timerRemoves,
      isDress: data.isDress,
      highPower: data.highPower };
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
