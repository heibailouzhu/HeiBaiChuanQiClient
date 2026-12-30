// 礼包选择窗 CommonGiftSelectWin
// 1:1 界面赋值层 (2026-12-30,
// 1:1 界面重写第一百零四步,
// tips/common 系统第二十三步):
// 把旧 CommonGiftSelectWin
// 赋值规则喂
// CommonGiftSelectWinSKin
// (全屏 left/right/top/bottom=0:
// rect 遮罩 + 居中 Group 内
// dragDropUI/ViewBgWin5Skin +
// 「请从以下道具中选择一种」
// + itemScroller/itemList
// (TileLayout 2行5列, 渲染器
// ItemSelectBaseSkin 71x71:
// ItemBase 60x60 + isSelect
// apay_gou) + receiveBtn
// 「领取奖励」)。
// 选件理由: common 目录下
// 未做的适中面板 (getProps
// 两窗已完, 其余多为按钮/
// 底框皮肤件); 与
// CommonGiftShowSKin (只展示
// 无选择) 是两窗, 本步只做
// 选择窗。打开入口旧代码
// openUi type1:
// open(e.view, i.wItemId, i)
// (view 来自 StdItems 配置)。
// 核旧 main.min.js 全类
// app.CommonGiftSelectWin
// (基类 gIRYTi) +
// app.ItemSelectBase +
// app.ItemBase.dataChanged
// 的 {type,id,count} 分支:
// - 构造 lastSelected=-1/
//   _itemID=0/curItemData=null/
//   userItemInfo=null +
//   skinName + 四边 0。
// - initUI: dragDropUI.
//   setParent(this) +
//   setTitle(language_System62
//   「礼包选择」) +
//   itemList.itemRenderer=
//   ItemSelectBase。
// - open(...e): 先绑
//   MouseScroller/ITEM_TAP/
//   rect+receiveBtn 点击/
//   post_8_7 closeView, 再
//   e[0] 真才 _itemID=e[0],
//   e[1] 真才 userItemInfo=
//   e[1] (假值残留不清照录);
//   0!=_itemID 宽松才查
//   StdItems[_itemID], 行真且
//   select 真才逐 for-in 把
//   select 值本身 push 成新
//   ArrayCollection 赋
//   itemList.dataProvider
//   (行缺/select 缺列表残留
//   不清; curItemData/
//   lastSelected open 不重置,
//   换礼包残留旧选择照录)。
// - listClick(e): lastSelected
//   >=0 先对旧子项
//   setSelect(新 selectedIndex)
//   (传新下标, 旧项除同下标
//   外隐勾), 再
//   lastSelected=selectedIndex/
//   curItemData=e.item, 再
//   dataProvider 真且下标在
//   [0,length) 才对新子项
//   setSelect(selectedIndex)。
//   旧子项下标越界 getChildAt
//   抛错且停在更新前; 新子项
//   渲染器未建同样抛错但
//   状态已更新 (本层显形)。
// - ItemSelectBase.
//   dataChanged: data 真才
//   itemData.data=data.item +
//   isSelect.visible=false
//   (data 假全残留);
//   setSelect(t): isSelect.
//   visible = itemIndex==t
//   宽松。
// - ItemBase.dataChanged
//   {type,id,count}: 先隐
//   bestEquip/starLabel/
//   imgNuBg+removeEff;
//   0==type 宽松查 StdItems
//   [id] 行真才 itemBg=
//   quality_+showQuality/
//   itemIcon=icon+""/count>1
//   才 itemCount=overLength
//   (count) 否则 ""/imgNuBg=
//   iseffect?yan_+iseffect:""
//   且 visible=!!iseffect
//   (行缺全残留); type 非 0
//   sztgR(type) 真才
//   quality_0/icon=i[1]+""/
//   count 同上; data 假
//   quality_0/icon""/count""。
//   userItem/TradeLineData
//   分支本窗 select.item
//   不走, 未建模显形。
// - onClick rect: 关窗;
//   receiveBtn: curItemData
//   假弹 language_Tips73
//   「请先选择奖励」; 真查
//   BagRemainConfig[10],
//   行缺静默无事; 行真
//   getBagCapacity(bagremain)
//   假弹 bagtips, 真且
//   userItemInfo 真且
//   series 真才 send_8_8
//   (series,true,
//   curItemData.index)
//   (series 假静默不发照录,
//   index 缺传 undefined)。
// - closeView(e): e 真且
//   1==e.isSuccess 宽松才弹
//   language_Tips40
//   「领取成功!」+关窗
//   (post_8_7 回包
//   {itemID:short,isSuccess:
//   byte}, 不核 itemID 照录)。
// - close: $onClose +
//   MouseScroller.unbind +
//   dragDropUI.destroy() 且
//   dragDropUI=null (再 open
//   initUI 不重跑时标题框
//   已毁照录, 本层只标注) +
//   解绑 rect/receiveBtn/
//   ITEM_TAP; _itemID/
//   userItemInfo/curItemData/
//   lastSelected/列表全残留。
// 无第三方上报/外链 (只发
// 游戏内 8_8 使用协议, 本层
// 只出意图不真发)。
// 未接源显形 pending 不编造:
// stdItemFor/itemInfoFor
// (sztgR) 注入; 未核清:
// StdItems select 真实行/
// BagRemainConfig[10] 真实行/
// overLength 大数格式/
// getBagCapacity 背包格数
// (意图层注入布尔), 显形
// 未赋值。
import { resolveSource }
  from "./exml.mjs";

export const GIFT_SELECT_TITLE
  = "礼包选择";
export const GIFT_SELECT_PROMPT
  = "请从以下道具中选择一种";
export const GIFT_SELECT_RECEIVE
  = "领取奖励";
export const GIFT_SELECT_TOAST_NO_PICK
  = "|C:0xff7700&T:请先选择奖励|";
export const GIFT_SELECT_TOAST_OK
  = "|C:0x28ee01&T:领取成功!|";
export const GIFT_SELECT_ITEM_W = 71;
export const GIFT_SELECT_ITEM_H = 71;

// ItemSelectBase+ItemBase
// 渲染器派生: entry 为
// select 值; prev 为残留。
export function giftSelectItemData(
    entry, index = 0,
    stdItemFor = null,
    itemInfoFor = null,
    prev = null) {
  const base = {
    entry: prev?.entry ?? null,
    index,
    itemDataData:
      prev?.itemDataData ?? null,
    isSelectVisible:
      prev?.isSelectVisible ?? true,
    itemBgSource:
      prev?.itemBgSource
      ?? "quality_1",
    itemIconSource:
      prev?.itemIconSource ?? "11000",
    itemCountText:
      prev?.itemCountText ?? "30",
    imgNuBgSource:
      prev?.imgNuBgSource ?? "yan_1",
    imgNuBgVisible: false,
    assigned: prev?.assigned ?? false,
    pending: false };
  if (!entry) return base;
  const d = entry.item;
  const out = { ...base, entry,
    itemDataData: d ?? null,
    isSelectVisible: false,
    assigned: true };
  if (!d) {
    out.itemBgSource = "quality_0";
    out.itemIconSource = "";
    out.itemCountText = "";
    out.imgNuBgSource = "";
    return out;
  }
  if (0 == d.type) {
    if (!stdItemFor) {
      out.pending = true;
      return out;
    }
    const row = stdItemFor(d.id);
    if (row) {
      out.itemBgSource = "quality_"
        + row.showQuality;
      out.itemIconSource
        = row.icon + "";
      out.itemCountText = d.count > 1
        ? String(d.count) : "";
      out.imgNuBgSource = row.iseffect
        ? "yan_" + row.iseffect : "";
      out.imgNuBgVisible
        = !!row.iseffect;
    }
  } else {
    if (!itemInfoFor) {
      out.pending = true;
      return out;
    }
    const info = itemInfoFor(d.type);
    if (info) {
      out.itemBgSource = "quality_0";
      out.itemIconSource = info[1] + "";
      out.itemCountText = d.count > 1
        ? String(d.count) : "";
    }
  }
  return out;
}

// setSelect 宽松 ==。
export function giftSelectSetSelect(
    itemIndex, selectedIndex) {
  return itemIndex == selectedIndex;
}

// listClick 意图: state 需
// lastSelected/entries 长度;
// childCount 为已建渲染器数
// (缺省=entries 长度)。
export function giftSelectListClick(
    state, selectedIndex, item,
    childCount = null) {
  const len = state.entries?.length
    ?? 0;
  const kids = childCount ?? len;
  const calls = [];
  if (state.lastSelected >= 0) {
    if (state.lastSelected >= kids)
      return { calls,
        lastSelected: state.lastSelected,
        curItemData: state.curItemData,
        threw: true,
        stage: "listClickPrev" };
    calls.push({
      child: state.lastSelected,
      arg: selectedIndex });
  }
  const lastSelected = selectedIndex;
  const curItemData = item;
  if (state.listAssigned
      && lastSelected > -1
      && lastSelected < len) {
    if (lastSelected >= kids)
      return { calls, lastSelected,
        curItemData, threw: true,
        stage: "listClickNew" };
    calls.push({ child: lastSelected,
      arg: selectedIndex });
  }
  return { calls, lastSelected,
    curItemData, threw: false,
    stage: null };
}

// onClick 意图: bagCfg 为
// BagRemainConfig[10] 行,
// bagCapacity 为
// getBagCapacity 结果。
export function giftSelectClickIntent(
    state, which,
    { bagCfg = null,
      bagCapacity = null } = {}) {
  if (which === "rect")
    return { kind: "close",
      reproduced: false };
  if (which !== "receiveBtn")
    return { kind: "none",
      reproduced: false };
  if (!state.curItemData)
    return { kind: "toast",
      text: GIFT_SELECT_TOAST_NO_PICK,
      reproduced: false };
  if (!bagCfg)
    return { kind: "none",
      reason: "bagCfgMissing",
      reproduced: false };
  if (!bagCapacity)
    return { kind: "toast",
      text: bagCfg.bagtips,
      reproduced: false };
  if (state.userItemInfo
      && state.userItemInfo.series)
    return { kind: "send_8_8",
      series:
        state.userItemInfo.series,
      use: true,
      index: state.curItemData.index,
      reproduced: false };
  return { kind: "none",
    reason: "seriesMissing",
    reproduced: false };
}

// closeView 意图: 1==isSuccess
// 宽松, 不核 itemID。
export function
    giftSelectCloseViewIntent(e) {
  return e && 1 == e.isSuccess
    ? { kind: "toastClose",
        text: GIFT_SELECT_TOAST_OK,
        reproduced: false }
    : { kind: "none",
        reproduced: false };
}

// 主窗状态: openArgs 未给为
// 未打开空态/prev 残留; 数组
// 为 open(...args); clicks 为
// open 后依次 listClick
// [{selectedIndex,item?}]
// (item 缺省取 entries 下标);
// closed 为 close 后
// (dragDropUI=null, 其余残留)。
export function giftSelectSkinData({
  openArgs = undefined,
  stdItemFor = null,
  itemInfoFor = null,
  clicks = [],
  closed = false,
  prev = null,
} = {}) {
  const pendingSegments = [];
  const pend = (s) => {
    if (!pendingSegments.includes(s))
      pendingSegments.push(s);
  };
  let itemID = prev?.itemID ?? 0;
  let userItemInfo =
    prev?.userItemInfo ?? null;
  let lastSelected =
    prev?.lastSelected ?? -1;
  let curItemData =
    prev?.curItemData ?? null;
  let entries = prev?.entries ?? [];
  let listAssigned =
    prev?.listAssigned ?? false;
  let selectVisible =
    prev?.items?.map(
      (i) => i.isSelectVisible)
    ?? entries.map(() => false);
  let dragDropUINull =
    prev?.dragDropUINull ?? false;
  let threw = false;
  let throwStage = null;
  let branch = prev ? "residual"
    : "empty";

  if (closed) {
    dragDropUINull = true;
    branch = "closed";
    return finish();
  }
  if (openArgs === undefined)
    return finish();
  branch = "open";
  const e = openArgs;
  if (e[0]) itemID = e[0];
  if (e[1]) userItemInfo = e[1];
  if (0 != itemID) {
    if (!stdItemFor) {
      pend("stdItems");
      branch = "openPending";
    } else {
      const row = stdItemFor(itemID);
      if (row && row.select) {
        const s = [];
        for (const a in row.select)
          s.push(row.select[a]);
        entries = s;
        listAssigned = true;
        // 新 ArrayCollection:
        // dataChanged 隐勾全清,
        // cur/lastSelected 不清
        selectVisible
          = entries.map(() => false);
      } else branch = "openNoSelect";
    }
  } else branch = "openZeroItem";

  for (const c of clicks) {
    const r = giftSelectListClick(
      { lastSelected, curItemData,
        entries, listAssigned },
      c.selectedIndex,
      c.item ?? entries[c.selectedIndex]
        ?? null,
      c.childCount ?? null);
    for (const call of r.calls)
      selectVisible[call.child]
        = giftSelectSetSelect(
            call.child, call.arg);
    lastSelected = r.lastSelected;
    curItemData = r.curItemData;
    if (r.threw) {
      threw = true;
      throwStage = r.stage;
      break;
    }
  }
  return finish();

  function finish() {
    const items = entries.map(
      (entry, i) => {
        const d = giftSelectItemData(
          entry, i, stdItemFor,
          itemInfoFor);
        d.isSelectVisible
          = selectVisible[i] ?? false;
        return d;
      });
    if (items.some((i) => i.pending))
      pend("itemBase");
    return {
      skinName:
        "CommonGiftSelectWinSKin",
      title: GIFT_SELECT_TITLE,
      itemID, userItemInfo,
      lastSelected, curItemData,
      entries, items, listAssigned,
      dragDropUINull,
      branch, threw, throwStage,
      pendingSegments, closed,
      redDots: 0,
      unassigned: listAssigned
        ? 0 : 1 };
  }
}

export function giftSelectListItemsFor(
    data) {
  return (info) => info.id === "itemList"
      && data?.listAssigned
    ? data.items.map((d) => ({
        skinName: "ItemSelectBaseSkin",
        data: d }))
    : null;
}

export function giftSelectSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// dragDropUI 标题标注,
// itemList 条目数, 列表项
// isSelect 显隐 + ItemBase
// itemBg/itemIcon/itemCount/
// imgNuBg; 未赋只标注残留。
export function applyGiftSelectSkinData(
    list, data,
    { resIndex = null } = {}) {
  const stats = {
    listAssigned: data.listAssigned,
    listItems: 0,
    selectedIndex: data.lastSelected,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    pendingSegments:
      data.pendingSegments ?? [],
  };
  const byId = (id) => list.items
    .find((i) => i.id === id) ?? null;
  const descOf = (host, id) =>
    list.items.find((i) => i.id === id
      && (i.path.startsWith(
            `${host.path}@`)
        || i.path.startsWith(
            `${host.path}/`))) ?? null;
  const setLabel = (item, text) => {
    if (!item) return;
    if (item.label)
      item.label = { ...item.label,
        text };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text };
  };
  const setVisible = (item, visible,
      extra = {}) => {
    if (!item) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const setImage = (item, source) => {
    if (!item) return;
    if (item.image)
      item.image = { ...item.image,
        source };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source };
  };

  for (const id of ["rect",
      "dragDropUI", "itemScroller",
      "itemList", "receiveBtn"]) {
    if (!byId(id))
      stats.hostMissing.push(id);
  }
  const drag = byId("dragDropUI");
  if (drag)
    drag.runtimeData = {
      ...(drag.runtimeData ?? {}),
      title: data.title,
      dragDropUINull:
        data.dragDropUINull };
  const itemList = byId("itemList");
  if (itemList)
    itemList.runtimeData = {
      ...(itemList.runtimeData ?? {}),
      entryCount: data.entries.length,
      listAssigned: data.listAssigned,
      lastSelected: data.lastSelected };

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer")) {
    if (r.skinRef?.className
        !== "ItemSelectBaseSkin"
        || !r.data) continue;
    const d = r.data;
    stats.listItems++;
    r.runtimeData = {
      ...(r.runtimeData ?? {}),
      entry: d.entry,
      isSelectVisible:
        d.isSelectVisible };
    setVisible(descOf(r, "isSelect"),
      d.isSelectVisible);
    if (d.assigned) {
      setImage(descOf(r, "itemBg"),
        d.itemBgSource);
      setImage(descOf(r, "itemIcon"),
        d.itemIconSource);
      setLabel(descOf(r, "itemCount"),
        d.itemCountText);
      setImage(descOf(r, "imgNuBg"),
        d.imgNuBgSource);
      setVisible(descOf(r, "imgNuBg"),
        d.imgNuBgVisible);
    }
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
    const parentPath =
      parentPathOf(item.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent
        ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
