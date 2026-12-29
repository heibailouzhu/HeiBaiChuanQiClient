// 回收父壳 RecycleWin 1:1 界面
// 数据赋值层 (2026-12-29, 1:1
// 界面重写第八十一步, forge
// 父壳第三步): 把旧 RecycleWin
// 赋值规则喂 RecycleWinSkin
// (909x645: dragDropUI
// UIViewFrame ViewBgWin1Skin
// 无尺寸 + tab TabBar x=908
// y=50 VerticalLayout gap=-11
// itemRendererSkinName=
// CommonTarBtnWinSkin2 39x111
// states up/down + pageGroup
// 869x558 x=22 y=57)。
// 核旧 main.min.js 全类
// app.RecycleWin (构造/initUI/
// open/onTabTouch/onTabTouching/
// setOpenIndex/checkIsOpen/close
// 七方法, 与 ForgeWin/BaptismWin
// 单子面板壳不同, 本壳双页签
// 双子面板懒创建):
// - 构造: idx=0, recycleTabIdx=1,
//   recycleTabIdx2=1, skinName=
//   RecycleWinSkin, setPostData
//   OPENVIEW_CENTER 居中开,
//   dragDropUI.setParent(this)
//   在构造里就调 (ForgeWin/
//   BaptismWin 在 initUI 里调,
//   照录), name 从不赋值
//   (无字面量也无语言表),
//   注册 mAYZL + yCIt.CtcxUT。
// - initUI: 基类 initUI 后
//   tab.itemRenderer=
//   CommonTabBarWin (dataChanged:
//   txtIcon1.source=data+"1",
//   txtIcon2.source=data+"2"),
//   tab.dataProvider=
//   ["hc_tab_hs","hc_tab_hc"]
//   (皮肤默认 txtIcon 源
//   hc_tab_hc1/2 被逐项覆写;
//   txtIcon1 仅 down 态可见,
//   txtIcon2 仅 up 态可见)。
// - open(...args): 先 while
//   args[0] 是 Array 就解包一层
//   (嵌套数组入参), 再真值才赋
//   idx=args[0]/recycleTabIdx=
//   args[1]/recycleTabIdx2=
//   args[2] (传 0 不能把 idx
//   复位回回收页, 怪癖照录);
//   addChangeEvent(tab,onTabTouch)
//   + addChangingEvent(tab,
//   onTabTouching), tab.
//   selectedIndex=idx,
//   setOpenIndex(idx)。
// - setOpenIndex(0): recycleView
//   已建只 visible=true 不重
//   open (数据可能陈旧, 照录),
//   未建才 new ForgeRecycleView
//   addChild(pageGroup)+open()
//   无参; synthesisPanel 已建
//   则 visible=false;
//   dragDropUI.setTitle(
//   language_Omission_txt55
//   「金币回收」)。
// - setOpenIndex(1): synthesisPanel
//   已建只 visible=true 不重
//   open, 未建才 new
//   SynthesisView addChild+
//   open(recycleTabIdx,
//   recycleTabIdx2); recycleView
//   已建则 visible=false;
//   setTitle(language_System32
//   「合成坊」)。idx 非 0/1
//   无 case: 标题/子面板全不
//   动 (prevTitle 残留)。
// - onTabTouch: selectedIndex
//   回写 + setOpenIndex;
//   onTabTouching: checkIsOpen
//   0/1/2/3 恒 true (只有 2
//   页签, 2/3 死分支), 其余
//   undefined 才 preventDefault。
// - close(...args): 基类 close
//   + $onClose 后 removeEvent
//   Listener(CHANGE/CHANGING,
//   handler, this)——监听经
//   addChangeEvent 挂在 tab 上
//   且是包装函数, 从 this 上按
//   原 handler 摘是空摘 (怪癖
//   照录, 真清理靠 $onClose);
//   recycleView/synthesisPanel
//   已建才 close; dragDropUI
//   不 destroy 不置 null (与
//   ForgeWin/BaptismWin 相反),
//   tab/pageGroup/两子引用全
//   残留, 同实例可再 open
//   (已建子只显形不重 open)。
// 本窗无红点/无第三方上报/
// 无外链; 关闭钮/页签只透出
// 意图不复刻点击。子面板数据
// 经 recycleData/synthesisData
// 直给 (真实数据优先) 或
// recycleInput/synthesisInput
// 转子赋值层建; visited 记
// 此前已建子页 (懒创建残留)。
import { resolveSource }
  from "./exml.mjs";
import {
  forgeRecycleSkinData,
  forgeRecycleListItemsFor,
  applyForgeRecycleSkinData,
} from "./forge_recycle_skin_data.mjs";
import {
  forgeSynthesisSkinData,
  forgeSynthesisListItemsFor,
  applyForgeSynthesisSkinData,
} from "./forge_synthesis_skin_data.mjs";

export const RECYCLE_WIN_TITLES =
  ["金币回收", "合成坊"];
export const RECYCLE_WIN_TAB_DATA =
  ["hc_tab_hs", "hc_tab_hc"];
export const RECYCLE_WIN_CHILD_SKINS =
  ["ForgeRecycleViewSkin",
   "SynthesisViewSkin"];

// opened=false 未 open 空态
// (initUI 已跑: 页签 provider
// 已赋, 标题未赋值, 子未建);
// closed=true open 后 close
// 残留态 (帧不销毁/引用全留);
// openArgs 给定时按旧解包+
// 真值规则从 idx/recycleTabIdx
// /recycleTabIdx2 初值推导,
// 不给时三值即 open 后状态。
export function recycleWinSkinData({
  tables = null,
  opened = true,
  closed = false,
  openArgs = null,
  idx = 0,
  recycleTabIdx = 1,
  recycleTabIdx2 = 1,
  visited = [],
  prevTitle = null,
  recycleData = null,
  synthesisData = null,
  recycleInput = null,
  synthesisInput = null,
} = {}) {
  const everOpened = opened || closed;
  let curIdx = idx;
  let tabIdx = recycleTabIdx;
  let tabIdx2 = recycleTabIdx2;
  if (openArgs != null) {
    let args = [...openArgs];
    while (args[0] instanceof Array)
      args = args[0];
    if (args[0]) curIdx = args[0];
    if (args[1]) tabIdx = args[1];
    if (args[2]) tabIdx2 = args[2];
  }
  const validIdx = curIdx === 0
    || curIdx === 1;
  const created = new Set(visited);
  const childFresh = everOpened
    && validIdx && !created.has(curIdx);
  if (everOpened && validIdx)
    created.add(curIdx);
  const title = everOpened && validIdx
    ? RECYCLE_WIN_TITLES[curIdx]
    : prevTitle;
  const recycle = created.has(0)
    ? recycleData
      ?? forgeRecycleSkinData({
        tables,
        ...(recycleInput ?? {}),
        opened: true })
    : null;
  const synthesis = created.has(1)
    ? synthesisData
      ?? forgeSynthesisSkinData({
        tables,
        tadIdx: tabIdx,
        tabListIdx: tabIdx2,
        ...(synthesisInput ?? {}),
        opened: true })
    : null;
  const shellUnassigned =
    title == null ? 1 : 0;
  const childUnassigned =
    (recycle?.unassigned ?? 0)
    + (synthesis?.unassigned ?? 0);
  return {
    opened: everOpened && !closed,
    everOpened,
    closed,
    name: null,
    setParentInConstructor: true,
    idx: curIdx,
    recycleTabIdx: tabIdx,
    recycleTabIdx2: tabIdx2,
    title,
    titleAssigned: title != null,
    titleLiteral: false,
    tabs: RECYCLE_WIN_TAB_DATA
      .map((data, i) => ({
        kind: "recycleWinTab",
        index: i,
        data,
        icon1: `${data}1`,
        icon2: `${data}2`,
        selected: everOpened
          && curIdx === i,
      })),
    tabSelectedAssigned: everOpened,
    checkIsOpen: [0, 1, 2, 3]
      .map(() => true),
    // 子面板懒创建/显隐
    recycleCreated: created.has(0),
    synthesisCreated: created.has(1),
    recycleVisible: created.has(0)
      && curIdx === 0,
    synthesisVisible: created.has(1)
      && curIdx === 1,
    childFresh,
    childReopened: false,
    childSkins: RECYCLE_WIN_CHILD_SKINS,
    viewSkinClasses:
      RECYCLE_WIN_CHILD_SKINS,
    // close 不销毁帧/引用全残留
    frameDestroyed: false,
    frameNulled: false,
    childRefsRetained: true,
    closeListenerMismatch: true,
    closeButton: "btn_close",
    redDots: 0,
    recycle,
    synthesis,
    shellUnassigned,
    childUnassigned,
    unassigned: shellUnassigned
      + childUnassigned,
  };
}

// 关闭钮/页签意图透出:
// btn_close 关父窗 (子 close,
// 帧不销毁), 页签切换走
// setOpenIndex (checkIsOpen
// 恒放行), 只透出不复刻。
export function recycleWinClickIntent(
    data, target) {
  if (target === "btn_close")
    return { kind: "closeRecycleWin",
      childClose: true,
      frameDestroy: false,
      reproduced: false };
  if (target === "tab0"
      || target === "tab1")
    return { kind: "recycleWinTab",
      index: target === "tab0" ? 0 : 1,
      title: RECYCLE_WIN_TITLES[
        target === "tab0" ? 0 : 1],
      checkIsOpen: true,
      reproduced: false };
  return { kind: "unknown",
    reproduced: false };
}

export function recycleWinListItemsFor(data) {
  const recycleItems =
    forgeRecycleListItemsFor(
      data?.recycle ?? null);
  const synthesisItems =
    forgeSynthesisListItemsFor(
      data?.synthesis ?? null);
  return (info) => {
    const id = info.attrs?.id
      ?? info.attrs?.name;
    if (info.tag === "TabBar"
        && id === "tab")
      return (data?.tabs ?? []).map(
        (d) => ({ data: d,
          skinName:
            "CommonTarBtnWinSkin2" }));
    return recycleItems(info)
      ?? synthesisItems(info);
  };
}

export function recycleWinSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => k === "entry"
      ? undefined : v) : "none";
}

// 把数据赋值到绘制清单:
// 页签项 txtIcon1/2 按
// data+"1"/"2" 换图, 两子
// 清单 subLists.recycle/
// synthesis 先按子赋值层
// 赋值再合并进 pageGroup
// (坐标偏移 pageGroup rect,
// 路径加 /recycleView 或
// /synthesisPanel 前缀, 非
// 当前页子根 visible=false),
// 壳标题进 dragDropUI/
// txt_name; 最后按父链重算
// effectiveVisible。
export function applyRecycleWinSkinData(
    list, data, { resIndex = null,
    subLists = null } = {}) {
  const stats = {
    title: data.title,
    titleAssigned: false,
    tabItems: 0,
    subNodes: 0,
    recycleItems:
      data.recycle?.items?.length ?? 0,
    synthesisTabs:
      data.synthesis?.tabs?.length ?? 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    shellUnassigned:
      data.shellUnassigned ?? 0,
    childUnassigned:
      data.childUnassigned ?? 0,
    unassigned: data.unassigned ?? 0,
  };
  const shellItems = () => list.items
    .filter((i) => !i.path.includes(
        "/recycleView")
      && !i.path.includes(
        "/synthesisPanel"));
  const byId = (id) => shellItems()
    .find((i) => i.id === id) ?? null;
  const childOf = (host, id) => !host
    ? null
    : shellItems().find(
        (i) => i.id === id
          && (i.path.startsWith(
                `${host.path}@`)
            || i.path.startsWith(
                `${host.path}/`)))
      ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    item.source = source;
    if (resIndex) {
      const resolved =
        resolveSource(resIndex, source);
      item.image = { source, resolved,
        missing: source !== ""
          && !resolved,
        sourceEmpty: source === "" };
      if (resolved) stats.sourceHit++;
      else if (source !== "")
        stats.sourceMissing++;
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source };
  };

  // 页签项图标 CommonTabBarWin
  for (const r of shellItems().filter(
      (i) => i.tag === "ItemRenderer"
        && i.data?.kind
          === "recycleWinTab")) {
    stats.tabItems++;
    r.runtimeData = {
      ...(r.runtimeData ?? {}),
      index: r.data.index,
      selected: r.data.selected };
    setImage(childOf(r, "txtIcon1"),
      r.data.icon1);
    setImage(childOf(r, "txtIcon2"),
      r.data.icon2);
  }
  const tab = need("tab");
  if (tab) tab.runtimeData = {
    ...(tab.runtimeData ?? {}),
    selectedIndex: data.idx,
    tabData: RECYCLE_WIN_TAB_DATA };

  // 两子面板合并进 pageGroup
  const pageGroup = need("pageGroup");
  const mergeChild = (key, child,
      visible, applyFn, prefix) => {
    if (!child) return;
    if (!pageGroup) return;
    const subList = subLists?.[key]
      ?? null;
    if (!subList) {
      stats.hostMissing.push(
        `${prefix}(subList)`);
      return;
    }
    const childStats = applyFn(
      subList, child, { resIndex });
    stats.sourceHit +=
      childStats.sourceHit ?? 0;
    stats.sourceMissing +=
      childStats.sourceMissing ?? 0;
    for (const h of
        childStats.hostMissing ?? [])
      stats.hostMissing.push(
        `${prefix}/${h}`);
    const at = list.items
      .indexOf(pageGroup) + 1
      + stats.subNodes;
    const root = {
      ...pageGroup,
      id: prefix, tag: "Group",
      path: `${pageGroup.path}/${prefix}`,
      depth: pageGroup.depth + 1,
      rect: { ...pageGroup.rect },
      visible, effectiveVisible: visible,
      source: null, label: null,
      data: null,
      runtimeData: { subView: prefix,
        childVisible: visible,
        childClosed: data.closed } };
    const merged = [root,
      ...subList.items.map((item) => ({
        ...item,
        path: `${pageGroup.path}`
          + `/${prefix}`
          + (item.path
            ? `/${item.path}` : ""),
        depth: (item.depth ?? 0)
          + pageGroup.depth + 1,
        rect: { ...item.rect,
          x: item.rect.x
            + pageGroup.rect.x,
          y: item.rect.y
            + pageGroup.rect.y },
        clip: item.clip
          ?? pageGroup.clip ?? null,
        runtimeData: {
          ...(item.runtimeData ?? {}),
          subView: prefix,
          childVisible: visible,
          childClosed: data.closed },
      }))];
    stats.subNodes += merged.length;
    list.items.splice(at, 0, ...merged);
  };
  mergeChild("recycle", data.recycle,
    data.recycleVisible,
    applyForgeRecycleSkinData,
    "recycleView");
  mergeChild("synthesis",
    data.synthesis,
    data.synthesisVisible,
    applyForgeSynthesisSkinData,
    "synthesisPanel");
  if (pageGroup)
    pageGroup.runtimeData = {
      ...(pageGroup.runtimeData ?? {}),
      recycleCreated:
        data.recycleCreated,
      synthesisCreated:
        data.synthesisCreated,
      childRefsRetained:
        data.childRefsRetained };

  // 标题 dragDropUI.setTitle
  const frame = need("dragDropUI");
  if (frame) {
    frame.runtimeData = {
      ...(frame.runtimeData ?? {}),
      title: data.title,
      frameDestroyed:
        data.frameDestroyed,
      frameNulled: data.frameNulled,
      idx: data.idx };
    const txtName = childOf(
      frame, "txt_name");
    if (!txtName)
      stats.hostMissing.push(
        "dragDropUI/txt_name");
    else if (data.title != null) {
      if (txtName.label)
        txtName.label = {
          ...txtName.label,
          text: data.title };
      txtName.runtimeData = {
        ...(txtName.runtimeData ?? {}),
        text: data.title };
      stats.titleAssigned = true;
    }
    const btnClose = childOf(
      frame, "btn_close");
    if (!btnClose)
      stats.hostMissing.push(
        "dragDropUI/btn_close");
    else btnClose.runtimeData = {
      ...(btnClose.runtimeData ?? {}),
      action: "closeRecycleWin" };
  }

  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentOf = (item) => {
    let p = item.path;
    while (true) {
      const idx = Math.max(
        p.lastIndexOf("/"),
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
      (parent ? parent.effectiveVisible
        : true) && item.visible;
  }
  return stats;
}
