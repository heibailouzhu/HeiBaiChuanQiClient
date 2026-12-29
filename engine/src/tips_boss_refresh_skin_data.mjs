// Boss 刷新提示窗
// TipsBossRefreshView 1:1
// 界面赋值层 (2026-12-30,
// 1:1 界面重写第八十九步,
// tips/common 系统第八步):
// 把旧 TipsBossRefreshView
// 赋值规则喂
// TipsBossRefreshSkin
// (156x250: bg_bosstips1 +
// bg_bosstips2
// horizontalCenter0 y45,
// btn_close 60x60 x139 y-9
// 内联 btn_guanbi3/4,
// labTitle size20 0xeee104
// y18 stroke2 hc0,
// itemIcon source=11000
// vc-28.5 hc-0.5, itemName
// size18 0xc9a87b bold hc1.5
// vc22 stroke2, btn_go
// label"前  往" 113x44 hc1.5
// vc59 内联 tips_btn,
// checkLabel x54 y213 size19
// stroke2 0x28ee01, checkBox
// SetUpCheckBoxEui x22 y208
// scale0.8)。
// 选窗理由: 上一步下一步
// 其余 tips 小窗之一;
// Monster 配置表一行 +
// show/hide/tween 时序,
// TipsEquipView 大窗仍拆步。
// 核旧 main.min.js 全类
// app.TipsBossRefreshView
// (基类 app.BaseView):
// - 构造: skinName=
//   TipsBossRefreshSkin,
//   btn_close.name="closeBtn",
//   btn_go.name="goBtn",
//   checkBox.selected=false,
//   labTitle.text=
//   language_Common_209=
//   "BOSS已刷新" (覆盖皮肤
//   "更好的装备"),
//   checkLabel.text=
//   language_Common_210=
//   "不再提示" (与皮肤同文)。
// - data setter: _data=e 先
//   赋, i=Monster[e.entityid]
//   (VlaoF.Monster; e 缺失
//   在此抛错, _data 已赋、
//   图标/名残留、checkBox
//   未重绑); i 真才
//   itemIcon.source=
//   "monhead"+i.modelid、
//   itemName.text=i.name
//   (i 缺失图标/名残留皮肤
//   默认 11000/"手戳" 或
//   上次残留, 照录); 无论
//   i 真假都 checkBox.
//   setCallback(this,
//   clickCheck)+initUI()
//   (重复 setData 重绑照录
//   计数)。checkBox.selected
//   构造后从不重置, 单例
//   复用残留照录 (prev 传)。
// - clickCheck:
//   UyfaJ.isShowTip=
//   !checkBox.selected
//   (静态默认 true,
//   bossSouce={} 拼写照录)。
// - 上游 addBoss(bossId):
//   isShowTip 假直接返回;
//   BossConfig[bossId] 真且
//   showwindow 真才继续
//   (showwindow=2 时已有
//   任一 showwindow=2 条目
//   直接返回防重), showlimit
//   经 isCheckOpen 门控
//   (lv/openday/zslv/viplv),
//   bossSouce[bossId]=
//   {bossId,entityid,
//   showwindow,mold,AutoFly}
//   后 showBossRefreshTips
//   -> TipsView.showBossTip。
// - showBossTip: isShowTip
//   假则 bossSouce={} 返回;
//   isBossWait 真不做事;
//   否则 for..in 取 bossSouce
//   第一条 (bossTipsIndex=
//   键), bossTipView 单例
//   复用, removeTweens,
//   right=getRightMiddlePos
//   (bossTipView).x+30,
//   bottom=0, alpha=1,
//   data=e, 无父才 addChild,
//   isBossWait=true, Tween
//   bottom->350 120ms、
//   wait 10000、alpha->0
//   1000ms, 完成回调先
//   hideBossTip+showBossTip
//   递归下一条, 再判
//   1==e.AutoFly &&
//   150==GameMap.mapID 才
//   自动 bossClick goBtn
//   (此时 data 可能已是
//   下一条/旧残留, 顺序
//   照录, 数据层只透出
//   计划不真发); TOUCH_TAP
//   监听每次 show 都
//   addEventListener (照录
//   计数, Egret 是否去重
//   未核清)。
// - hideBossTip:
//   isBossWait=false, delete
//   bossSouce[bossTipsIndex],
//   removeRightMiddlePos
//   (bossTipView), 摘
//   TOUCH_TAP 监听一次,
//   removeTweens, Naoc 摘除
//   显示; 不清 data/图标/名/
//   checkBox.selected/right/
//   bottom/alpha 残留。
// - bossClick: target 是
//   eui.Button 才 switch
//   target.name: closeBtn->
//   hide+show 下一条;
//   goBtn->1==data.
//   showwindow 发
//   send_49_2(bossId,
//   entityid), 2==showwindow
//   开 BossView[mold,bossId],
//   其余 showwindow 什么
//   都不发, 三者都 hide+
//   show (照录); 非 Button
//   或未知 name 无意图
//   (switch 无 default)。
//   数据层 click intent 只
//   透出意图不真发包不开窗。
// - getRightMiddlePos(t):
//   RightMiddlePosHash 两槽
//   找空槽登记返回 Point
//   (x 累加只在槽被占时:
//   curItemTips/bossTipView
//   在场且非 t 各
//   x+=width+30, 循环内可
//   重复累加照录), 两槽满
//   返回累加 x 不登记;
//   removeRightMiddlePos 清
//   等于 t 的槽。
// 本窗无红点/无第三方上报/
// 无外链 (全类+调用方核)。
// 未核清: monhead 图标图集
// 实际尺寸/SetUpCheckBox
// 勾选图与 initUI 内部/
// TOUCH_TAP 重复 add 去重/
// Naoc 入池后 checkBox
// 回调残留, 显形未赋值
// 不编造。
import { resolveSource }
  from "./exml.mjs";

// opened=false 未 setData
// 空态 (构造文案已覆盖,
// 图标/名皮肤默认);
// closed=true setData 后
// hideBossTip 残留态;
// entry 为 bossSouce 条目
// {bossId,entityid,
// showwindow,mold,AutoFly}
// (缺失验抛错); tables 须
// 有 monsterRow(entityid)
// 或传 monsterFor 函数;
// prev 为单例复用残留
// {iconSource,itemName,
// checkBoxSelected,
// checkBindCount,
// listenerAdds,
// listenerRemoves,
// isShowTip,data,right,
// bottom,alpha} (取上一次
// 返回同名字段即可);
// checkBoxSelected 入参
// 模拟用户勾选后值,
// clickCheck=true 模拟
// clickCheck 回调翻转
// isShowTip; posX 为
// getRightMiddlePos().x,
// mapID 判 AutoFly 自动
// 前往。unassigned 口径:
// itemIcon.source 本次未赋
// 计 1 + itemName.text
// 本次未赋计 1 (空态 2,
// Monster 缺失/抛错 2,
// 命中 0, hide 后 0——
// 清理已执行不计未赋值,
// 残留值另字段透出)。
export function
    tipsBossRefreshSkinData({
  entry = null,
  tables = null,
  monsterFor = null,
  opened = true,
  closed = false,
  prev = {},
  checkBoxSelected = undefined,
  clickCheck = false,
  posX = 0,
  mapID = undefined,
} = {}) {
  const everOpened = opened || closed;
  let iconSource = prev.iconSource
    ?? "11000";
  let itemName = prev.itemName
    ?? "手戳";
  let selected = prev.checkBoxSelected
    ?? false;
  let isShowTip = prev.isShowTip ?? true;
  let checkBindCount =
    prev.checkBindCount ?? 0;
  let initUICount = prev.initUICount ?? 0;
  let listenerAdds =
    prev.listenerAdds ?? 0;
  let listenerRemoves =
    prev.listenerRemoves ?? 0;
  let data = prev.data ?? null;
  let right = prev.right ?? null;
  let bottom = prev.bottom ?? null;
  let alpha = prev.alpha ?? null;
  let monster = null;
  let iconAssigned = false;
  let nameAssigned = false;
  let threw = false;
  let throwStage = null;
  let isBossWait = false;
  let tweenPlan = [];
  let tweenTotalMs = 0;
  let autoFlyGo = false;
  if (everOpened) {
    // showBossTip: 定位/复位
    // 后 data=e 触发 setter
    right = posX + 30;
    bottom = 0;
    alpha = 1;
    data = entry;
    try {
      const entityid = entry.entityid;
      monster = monsterFor
        ? monsterFor(entityid)
        : tables?.monsterRow(entityid)
          ?? null;
    } catch {
      threw = true;
      throwStage = "dataEntityid";
    }
    if (!threw) {
      if (monster) {
        iconSource = "monhead"
          + monster.modelid;
        itemName = monster.name;
        iconAssigned = true;
        nameAssigned = true;
      }
      // 无论 Monster 真假都重绑
      checkBindCount++;
      initUICount++;
    }
    isBossWait = true;
    tweenPlan = [
      { to: { bottom: 350 }, ms: 120 },
      { wait: 10000 },
      { to: { alpha: 0 }, ms: 1000 },
      { call: ["hideBossTip",
        "showBossTip"] },
    ];
    tweenTotalMs = 120 + 10000 + 1000;
    autoFlyGo = 1 == entry?.AutoFly
      && 150 == mapID;
    listenerAdds++;
  }
  if (checkBoxSelected !== undefined)
    selected = checkBoxSelected;
  if (clickCheck)
    isShowTip = !selected;
  let deletedBossId = null;
  let pooled = false;
  if (closed && everOpened) {
    // hideBossTip: 删条目/摘
    // 监听一次/摘显示, 其余
    // 全残留
    isBossWait = false;
    deletedBossId = entry?.bossId
      ?? prev.bossTipsIndex ?? null;
    listenerRemoves++;
    pooled = true;
    // bottom/alpha 残留 hide
    // 当时值 (tween 完成 hide
    // 为 350/0, 点击 hide 为
    // 中途值), prev 传入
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
    threw,
    throwStage,
    skinName: "TipsBossRefreshSkin",
    labTitle: "BOSS已刷新",
    checkLabel: "不再提示",
    closeBtnName: "closeBtn",
    goBtnName: "goBtn",
    goLabel: "前  往",
    data,
    bossTipsIndex: entry?.bossId
      ?? prev.bossTipsIndex ?? null,
    monster,
    iconSource,
    itemName,
    iconAssigned,
    nameAssigned,
    checkBoxSelected: selected,
    isShowTip,
    checkBindCount,
    initUICount,
    listenerAdds,
    listenerRemoves,
    isBossWait,
    right,
    bottom,
    alpha,
    tweenPlan,
    tweenTotalMs,
    autoFlyGo,
    deletedBossId,
    redDots: 0,
    unassigned,
  };
}

// showBossTip 门控计划:
// isShowTip 假清 bossSouce,
// isBossWait 真等待, 否则
// for..in 取第一条。
export function
    tipsBossRefreshShowPlan({
  isShowTip = true,
  isBossWait = false,
  bossSouce = {},
} = {}) {
  if (!isShowTip)
    return { kind: "clearSource",
      bossSouce: {} };
  if (isBossWait)
    return { kind: "wait" };
  for (const k in bossSouce)
    return { kind: "show",
      bossTipsIndex: k,
      entry: bossSouce[k] };
  return { kind: "empty" };
}

// getRightMiddlePos 纯逻辑:
// hash 两槽 (null 或标识
// 字符串), self/curItemTips/
// bossTipView 为标识,
// widths 为在场宽度。
export function
    tipsBossRefreshRightMiddlePos({
  hash = [null, null],
  self = "bossTipView",
  curItemTips = null,
  bossTipView = null,
  curItemTipsWidth = 0,
  bossTipViewWidth = 156,
} = {}) {
  const next = [...hash];
  let x = 0;
  for (let i = 0; i < 2; i++) {
    if (!next[i]) {
      next[i] = self;
      return { x, hash: next,
        slot: i };
    }
    if (curItemTips && self !== curItemTips)
      x += curItemTipsWidth + 30;
    if (bossTipView && self !== bossTipView)
      x += bossTipViewWidth + 30;
  }
  return { x, hash: next, slot: -1 };
}

// bossClick 意图: 只透出
// 不真发包/不开窗。
// targetName 为按钮 name,
// isButton 假或未知 name
// 无意图 (无 default)。
export function
    tipsBossRefreshClickIntent(
    data, targetName,
    { isButton = true } = {}) {
  if (!isButton)
    return { kind: "none",
      target: targetName ?? null,
      reproduced: false };
  const entry = data?.data ?? data;
  if (targetName === "closeBtn")
    return { kind: "close",
      hide: true, showNext: true,
      reproduced: false };
  if (targetName === "goBtn") {
    if (1 == entry?.showwindow)
      return { kind: "go",
        send_49_2: {
          bossId: entry.bossId,
          entityid: entry.entityid },
        openBossView: null,
        hide: true, showNext: true,
        reproduced: false };
    if (2 == entry?.showwindow)
      return { kind: "go",
        send_49_2: null,
        openBossView: {
          mold: entry.mold,
          bossId: entry.bossId },
        hide: true, showNext: true,
        reproduced: false };
    return { kind: "go",
      send_49_2: null,
      openBossView: null,
      hide: true, showNext: true,
      reproduced: false };
  }
  return { kind: "none",
    target: targetName ?? null,
    reproduced: false };
}

export function
    tipsBossRefreshListItemsFor(
    data) {
  return () => null;
}

export function
    tipsBossRefreshSkinSignature(
    data) {
  return data ? JSON.stringify(data,
    (k, v) => k === "entry"
      ? undefined : v) : "none";
}

// 把数据赋值到绘制清单:
// labTitle/checkLabel 构造
// 文案, itemIcon source 与
// itemName text 命中才赋
// (缺失残留皮肤默认),
// btn_close/btn_go 记 name,
// checkBox 记 selected/重绑
// 计数; 清单 Image source
// 与 itemIcon 当前 source
// 按 resIndex 核命中。
export function
    applyTipsBossRefreshSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    iconAssigned: data.iconAssigned,
    nameAssigned: data.nameAssigned,
    iconSource: data.iconSource,
    itemName: data.itemName,
    checkBoxSelected:
      data.checkBoxSelected,
    isShowTip: data.isShowTip,
    checkBindCount: data.checkBindCount,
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
  setLabel("checkLabel",
    data.checkLabel);
  // 未赋时清单显残留值
  // (单例复用上次/皮肤默认
  // 本就在屏), assigned
  // 标记区分本次是否赋值
  setLabel("itemName", data.itemName);
  const nameItem = byId("itemName");
  if (nameItem) nameItem.runtimeData = {
    ...nameItem.runtimeData,
    assigned: data.nameAssigned };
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
       ["btn_go", data.goBtnName]]) {
    const btn = need(id);
    if (btn) btn.runtimeData = {
      ...(btn.runtimeData ?? {}),
      name,
      data: data.data,
      right: data.right,
      bottom: data.bottom,
      alpha: data.alpha,
      tweenPlan: data.tweenPlan,
      tweenTotalMs: data.tweenTotalMs,
      autoFlyGo: data.autoFlyGo,
      closed: data.closed,
      threw: data.threw,
      throwStage: data.throwStage,
      listenerAdds: data.listenerAdds,
      listenerRemoves:
        data.listenerRemoves };
  }
  const check = need("checkBox");
  if (check) check.runtimeData = {
    ...(check.runtimeData ?? {}),
    selected: data.checkBoxSelected,
    isShowTip: data.isShowTip,
    checkBindCount: data.checkBindCount,
    initUICount: data.initUICount };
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
