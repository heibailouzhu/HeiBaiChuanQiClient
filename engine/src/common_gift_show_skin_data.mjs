// 礼包展示窗 ShowGiftView
// (CommonGiftShowSKin)
// 1:1 界面赋值层 (2026-12-30,
// 1:1 界面重写第一百零五步,
// tips/common 系统第二十四步):
// 把旧 ShowGiftView 赋值规则喂
// CommonGiftShowSKin (rect
// 全屏遮罩 fillAlpha0.3 + 居中
// Group 内 dragDropUI/
// ViewBgWin5Skin +
// itemScroller 389x178/
// itemList (TileLayout 2行6列,
// 皮肤写 itemRendererSkinName=
// ItemSelectBaseSkin 71x71) +
// btnConfim「确 定」113x44,
// 拼写 Confim 缺 r 照录)。
// 选件理由: 上一步点名的
// common 未做只展示窗, 与
// CommonGiftSelectWin (选择+
// 领取) 区分。打开入口旧代码
// ActivityCopiesItem2.btnMore:
// itemCfg 真才 open(ShowGiftView,
// itemCfg.rewards) (btnMore
// 仅 rewards.length>3 时显,
// 本窗本身不核长度)。
// 核旧 main.min.js 全类
// app.ShowGiftView (基类
// gIRYTi, reg 到 CtcxUT 层) +
// app.ItemBase.dataChanged
// {type,id,count} 分支:
// - 构造只 skinName +
//   setPostData(OPENVIEW_CENTER),
//   无四边 0 (与选择窗不同),
//   无状态字段。
// - initUI: super +
//   MouseScroller.bind(
//   itemScroller) +
//   itemList.itemRenderer=
//   ItemBase (类优先覆盖皮肤
//   ItemSelectBaseSkin, 实际
//   渲染器 ItemBaseSkin 60x60
//   无 isSelect 勾, 照录;
//   标题不在 initUI)。
// - open(...e) 顺序照录:
//   e[0] 真才 itemList.
//   dataProvider=new
//   ArrayCollection(e[0])
//   (假值残留不清; 空数组 []
//   真值赋空列表; 非数组真值
//   ArrayCollection._source=
//   该值 length=undefined),
//   再无条件 itemScroller.
//   verticalScrollBar.
//   autoVisibility=false +
//   visible=false, 再
//   dragDropUI.setParent(this)+
//   setTitle(language_System81
//   「奖励预览」), 最后绑
//   btnConfim 点击。rect 无
//   点击绑定 (点遮罩不关),
//   itemList 无 ITEM_TAP。
//   close 后 dragDropUI=null
//   再 open 且 initUI 不重跑:
//   列表与滚动条已赋值后
//   dragDropUI.setParent 抛错,
//   标题/按钮绑定不到达。
// - ItemBase.dataChanged:
//   先隐 bestEquip/starLabel/
//   imgNuBg+removeEff; data
//   为 rewards 项本身 (非
//   select 的 data.item);
//   0==type 宽松查 StdItems
//   [id] 行真才 itemBg=
//   quality_+showQuality/
//   itemIcon=icon+""/count>1
//   才 itemCount=overLength
//   (count) 否则 ""/imgNuBg=
//   iseffect?yan_+iseffect:""
//   且 visible=!!iseffect
//   (行缺全残留, itemEff 真
//   另播 MovieClip 特效未建模
//   pending); type 非 0
//   sztgR(type) 真才
//   quality_0/icon=i[1]+""/count
//   同上 (info 缺残留);
//   data 假 quality_0/icon""/
//   count"" (imgNuBg.source
//   残留只隐藏)。userItem/
//   TradeLineData 实例分支
//   rewards 配置项不走,
//   检出 wItemId 无 type 时
//   pending 显形未建模。
// - onClick 不核 currentTarget
//   直接 close(this) (只绑
//   btnConfim)。
// - close 顺序: super.close
//   (传参数数组本身) +
//   $onClose + MouseScroller.
//   unbind + dragDropUI.
//   destroy() 且置 null +
//   解绑 btnConfim; 列表/标题
//   残留。二次 close 时
//   dragDropUI 已 null,
//   destroy 抛错且解绑不到达。
// 无第三方上报/外链/支付
// (只展示, 确定只关窗)。
// 未接源显形 pending 不编造:
// stdItemFor/itemInfoFor
// (sztgR) 注入; 未核清:
// Activity*Config rewards
// 真实行/itemEff 特效文件/
// overLength 大数格式/
// MouseScroller 内部, 显形
// 未赋值。
import { resolveSource }
  from "./exml.mjs";

export const GIFT_SHOW_TITLE
  = "奖励预览";
export const GIFT_SHOW_CONFIRM
  = "确 定";
export const GIFT_SHOW_ITEM_W = 60;
export const GIFT_SHOW_ITEM_H = 60;

// ItemBase 渲染器派生:
// entry 为 rewards 项本身;
// prev 为残留。
export function giftShowItemData(
    entry, index = 0,
    stdItemFor = null,
    itemInfoFor = null,
    prev = null) {
  const base = {
    entry: prev?.entry ?? null,
    index,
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
    bestEquipVisible: false,
    starLabelVisible: false,
    assigned: prev?.assigned ?? false,
    pending: false,
    pendingReason: null };
  if (!entry) {
    // data 假分支: 三项清,
    // imgNuBg.source 残留
    return { ...base, entry: null,
      itemBgSource: "quality_0",
      itemIconSource: "",
      itemCountText: "",
      assigned: true };
  }
  const out = { ...base, entry,
    assigned: true };
  if (entry.wItemId !== undefined
      && entry.type === undefined) {
    out.pending = true;
    out.pendingReason = "userItem";
    return out;
  }
  if (0 == entry.type) {
    if (!stdItemFor) {
      out.pending = true;
      out.pendingReason = "stdItems";
      return out;
    }
    const row = stdItemFor(entry.id);
    if (row) {
      out.itemBgSource = "quality_"
        + row.showQuality;
      out.itemIconSource
        = row.icon + "";
      out.itemCountText = entry.count > 1
        ? String(entry.count) : "";
      out.imgNuBgSource = row.iseffect
        ? "yan_" + row.iseffect
        : "";
      out.imgNuBgVisible
        = !!row.iseffect;
      if (row.itemEff) {
        out.pending = true;
        out.pendingReason = "itemEff";
      }
    }
  } else {
    if (!itemInfoFor) {
      out.pending = true;
      out.pendingReason = "itemInfo";
      return out;
    }
    const info = itemInfoFor(entry.type);
    if (info) {
      out.itemBgSource = "quality_0";
      out.itemIconSource = info[1] + "";
      out.itemCountText = entry.count > 1
        ? String(entry.count) : "";
    }
  }
  return out;
}

// onClick 意图: 不核
// currentTarget, 只关窗。
export function giftShowClickIntent(
    which) {
  return which === "btnConfim"
    ? { kind: "close",
        reproduced: false }
    : { kind: "none",
        reproduced: false };
}

// 主窗状态: openArgs 未给为
// 未打开空态/prev 残留; 数组
// 为 open(...args); closed 为
// close 后 (dragDropUI=null,
// 列表/标题残留)。
export function giftShowSkinData({
  openArgs = undefined,
  stdItemFor = null,
  itemInfoFor = null,
  closed = false,
  prev = null,
} = {}) {
  const pendingSegments = [];
  const pend = (s) => {
    if (!pendingSegments.includes(s))
      pendingSegments.push(s);
  };
  let entries = prev?.entries ?? [];
  let listAssigned =
    prev?.listAssigned ?? false;
  let rawSource = prev?.rawSource ?? null;
  let titleAssigned =
    prev?.titleAssigned ?? false;
  let scrollBarHidden =
    prev?.scrollBarHidden ?? false;
  let btnBound = prev?.btnBound ?? false;
  let dragDropUINull =
    prev?.dragDropUINull ?? false;
  let threw = false;
  let throwStage = null;
  let branch = prev ? "residual"
    : "empty";

  if (closed) {
    if (dragDropUINull) {
      // 二次 close: destroy
      // 抛错, 解绑不到达
      threw = true;
      throwStage = "closeDragDropUI";
      branch = "closeThrew";
    } else {
      dragDropUINull = true;
      btnBound = false;
      branch = "closed";
    }
    return finish();
  }
  if (openArgs === undefined)
    return finish();
  branch = "open";
  const e = openArgs;
  if (e[0]) {
    listAssigned = true;
    rawSource = e[0];
    if (Array.isArray(e[0])) {
      entries = [...e[0]];
    } else {
      // ArrayCollection._source
      // =非数组, length undefined
      entries = [];
      branch = "openNonArray";
      pend("nonArraySource");
    }
  } else branch = "openFalsyResidual";
  // 无条件隐藏滚动条
  scrollBarHidden = true;
  if (dragDropUINull) {
    threw = true;
    throwStage = "openDragDropUI";
    branch = "openThrew";
    return finish();
  }
  titleAssigned = true;
  btnBound = true;
  return finish();

  function finish() {
    const items = entries.map(
      (entry, i) => giftShowItemData(
        entry, i, stdItemFor,
        itemInfoFor));
    for (const i of items)
      if (i.pending)
        pend(i.pendingReason
          ?? "itemBase");
    return {
      skinName: "CommonGiftShowSKin",
      title: GIFT_SHOW_TITLE,
      confirmLabel: GIFT_SHOW_CONFIRM,
      entries, items, listAssigned,
      rawSource, titleAssigned,
      scrollBarHidden, btnBound,
      dragDropUINull,
      branch, threw, throwStage,
      pendingSegments, closed,
      redDots: 0,
      unassigned:
        (listAssigned ? 0 : 1)
        + (titleAssigned ? 0 : 1) };
  }
}

export function giftShowListItemsFor(
    data) {
  // initUI itemRenderer=ItemBase
  // 覆盖皮肤 ItemSelectBaseSkin
  return (info) => info.id === "itemList"
      && data?.listAssigned
    ? data.items.map((d) => ({
        skinName: "ItemBaseSkin",
        data: d }))
    : null;
}

export function giftShowSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// dragDropUI 标题标注,
// itemScroller 滚动条隐藏标注,
// itemList 条目数, 列表项
// ItemBase itemBg/itemIcon/
// itemCount/imgNuBg/bestEquip/
// starLabel; 未赋只标注残留。
export function applyGiftShowSkinData(
    list, data,
    { resIndex = null } = {}) {
  const stats = {
    listAssigned: data.listAssigned,
    listItems: 0,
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
      "itemList", "btnConfim"]) {
    if (!byId(id))
      stats.hostMissing.push(id);
  }
  const drag = byId("dragDropUI");
  if (drag)
    drag.runtimeData = {
      ...(drag.runtimeData ?? {}),
      title: data.titleAssigned
        ? data.title : null,
      dragDropUINull:
        data.dragDropUINull };
  const scroller = byId("itemScroller");
  if (scroller)
    scroller.runtimeData = {
      ...(scroller.runtimeData ?? {}),
      scrollBarHidden:
        data.scrollBarHidden };
  const itemList = byId("itemList");
  if (itemList)
    itemList.runtimeData = {
      ...(itemList.runtimeData ?? {}),
      entryCount: data.entries.length,
      listAssigned: data.listAssigned };
  const btn = byId("btnConfim");
  if (btn)
    btn.runtimeData = {
      ...(btn.runtimeData ?? {}),
      label: data.confirmLabel,
      bound: data.btnBound };

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer")) {
    if (r.skinRef?.className
        !== "ItemBaseSkin"
        || !r.data) continue;
    const d = r.data;
    stats.listItems++;
    r.runtimeData = {
      ...(r.runtimeData ?? {}),
      entry: d.entry };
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
      setVisible(descOf(r, "bestEquip"),
        d.bestEquipVisible);
      setVisible(descOf(r, "starLabel"),
        d.starLabelVisible);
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
