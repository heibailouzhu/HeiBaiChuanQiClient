// 锻造历史记录窗 1:1 界面数据
// 赋值层 (2026-12-29, 1:1 界面
// 重写第七十四步, forge 子面板
// 第二步): 把旧 ForgeRecordView
// 赋值规则喂 ForgeRecordSkin
// (478x340: dragDropUI
// ViewBgWin5Skin + 隐藏底图
// chat_bg_bg2 (visible=false,
// 旧代码从不打开, 死节点) +
// msgScroller 435x211 >
// msgList (ForgeRecordItemSkin
// 435x30: bg bg_quyu_1 +
// desc size18) + sure「确 定」
// 内联 tips_btn 皮肤)。构造
// OPENVIEW_CENTER, name=
// language_System34「历史记录」
// (initUI setTitle)。
// 规则核旧 main.min.js
// app.ForgeRecordView (构造/
// initUI/open/updateHistory/
// onTouch/close) +
// app.ForgeRecordItemView
// .dataChanged + ForgeMgr
// post_19_2 history 生成 +
// DateUtils TIME_FORMAT_8 +
// language_Common_33「获得」:
// - initUI: dragDropUI
//   .setParent(this)、
//   setTitle(「历史记录」)、
//   msgList.itemRenderer=
//   ForgeRecordItemView (皮肤
//   经 EXML itemRendererSkinName
//   ForgeRecordItemSkin)。
// - open: MouseScroller.bind
//   (msgScroller)、sure 点击、
//   观察 post_19_2 ->
//   updateHistory、
//   msgScroller.verticalScrollBar
//   .autoVisibility=false 且
//   .visible=false (滚动条恒
//   隐, 列表仍可滚)、
//   updateHistory()。
// - updateHistory 怪癖:
//   history.length>0 才
//   msgList.dataProvider=
//   new ArrayCollection(history),
//   空数组什么都不做: 新窗
//   停皮肤默认空列表 (无空态
//   文案), 重开/19/2 后历史
//   变空则旧 dataProvider
//   残留不清 (prev 显形)。
//   history 本身由 ForgeMgr
//   post_19_2 生成 (src/
//   forge.mjs ForgeStore.history
//   已有, 切片接线注入):
//   每件奖励 StdItems 行存在
//   才 historyIdx+1 (初值 -1,
//   故首条 idx=0), history
//   <200 才 push {desc,idx},
//   满 200 后 idx 照涨不入列
//   (奇偶底图随 idx 跳号)。
//   desc=TIME_FORMAT_8 本地
//   时间「Y-M-D H:mm」(月/日/
//   时不补零, 分 formatTimeNum
//   补零) + 「 获得 |C:
//   0x2eb52d&T:<物品名>|」
//   富文本; forge.mjs 现存
//   desc 为占位拼法 (at 毫秒+
//   language_Common_33 字面),
//   本层 forgeRecordDesc 按
//   旧公式提供, Store 拼法
//   未改 (注明未核清项)。
// - 条目 dataChanged: data
//   真才 desc.textFlow=
//   qYVI(data.desc) 富文本、
//   bg.source=idx%2==0 ?
//   bg_quyu_1 : bg_quyu_2
//   (idx 缺失 undefined%2=NaN
//   !=0 走 bg_quyu_2 照录);
//   data 假全残留皮肤默认
//   (desc 空/bg_quyu_1)。
// - sure 点击只透出关窗意图
//   (mAYZL.close(this));
//   close: 基类 close+$onClose
//   +MouseScroller.unbind+解绑
//   sure+dragDropUI.destroy()
//   后置 null dragDropUI/sure/
//   msgList/maxHight (maxHight
//   皮肤无此节点, 残留赋值
//   照录), 不清 dataProvider/
//   标题 (prev 残留)。
// - 安全: 旧 ForgeRecord*
//   两类 grep 无 http/report/
//   navigate/window.open/
//   location, 无第三方上报/
//   外链, 无需透出。
// 本层纯逻辑: 配置/资源不
// 入仓, 缺失/残留/未赋值
// 计数显形。

import { resolveSource }
  from "./exml.mjs";

export const FORGE_RECORD_TITLE =
  "历史记录";
export const FORGE_RECORD_BUTTONS =
  ["sure"];
export const FORGE_RECORD_MAX = 200;

// 旧 post_19_2 desc 拼法:
// TIME_FORMAT_8 (format_8:
// Y-M-D H:mm, 仅分补零) +
// 「 获得 |C:0x2eb52d&T:名|」。
export function forgeRecordDesc(
    atMs, name) {
  const d = new Date(atMs);
  const mm = d.getMinutes() >= 10
    ? `${d.getMinutes()}`
    : `0${d.getMinutes()}`;
  return `${d.getFullYear()}-`
    + `${d.getMonth() + 1}-`
    + `${d.getDate()} `
    + `${d.getHours()}:${mm}`
    + ` 获得 |C:0x2eb52d&T:`
    + `${name}|`;
}

const recordItemData = (entry) => {
  if (!entry) {
    // data 假: dataChanged 不跑,
    // 残留皮肤默认
    return {
      kind: "forgeRecord",
      desc: null, idx: null,
      assigned: false,
      descText: "",
      bgSource: "bg_quyu_1",
    };
  }
  return {
    kind: "forgeRecord",
    desc: entry.desc ?? null,
    idx: entry.idx ?? null,
    assigned: entry.desc != null,
    // textFlow 富文本原文透出,
    // label 纯文本剥 |C:..&T:..|
    descText: entry.desc == null
      ? ""
      : String(entry.desc).replace(
          /\|C:[^&]*&T:([^|]*)\|/g,
          "$1"),
    // idx 缺失 NaN!=0 走 _2 照录
    bgSource: entry.idx % 2 === 0
      ? "bg_quyu_1" : "bg_quyu_2",
  };
};

// history: ForgeStore.history 形
// [{desc,idx,...}] 注入, null
// 未下发/未 open; opened=false
// 未 initUI/open 皮肤默认态;
// prev=close 后重开残留
// (空历史 updateHistory 不动
// dataProvider)。
export function forgeRecordSkinData({
  opened = true, history = null,
  prev = null,
} = {}) {
  const data = {
    opened,
    title: prev?.title ?? null,
    titleAssigned: false,
    sureLabel: "确 定",
    // chat_bg_bg2 皮肤默认隐,
    // 旧代码从不打开
    bgVisible: false,
    scrollBarVisible: true,
    scrollBarAutoVisibility: true,
    historyLength: Array.isArray(history)
      ? history.length : null,
    providerAssigned: false,
    residual: false,
    items: prev?.items ?? [],
    buttons: [...FORGE_RECORD_BUTTONS],
  };
  if (!opened) {
    data.unassigned =
      (data.titleAssigned ? 0 : 1) + 1;
    return data;
  }
  // initUI setTitle
  data.title = FORGE_RECORD_TITLE;
  data.titleAssigned = true;
  // open 滚动条恒隐
  data.scrollBarVisible = false;
  data.scrollBarAutoVisibility = false;
  // updateHistory: 空不动
  if (Array.isArray(history)
      && history.length > 0) {
    data.items = history.map(
      recordItemData);
    data.providerAssigned = true;
  } else if (prev?.items?.length) {
    data.residual = true;
  }
  data.unassigned =
    data.providerAssigned ? 0 : 1;
  return data;
}

// sure 点击透出: 不关窗不发包。
export function forgeRecordClickIntent(
    data, button) {
  if (!data?.opened) return null;
  if (button === "sure")
    return { kind: "closeForgeRecord",
      reproduced: false };
  return null;
}

export function forgeRecordListItemsFor(
    data) {
  return (info) => {
    const id = info.attrs?.id
      ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    if (id === "msgList")
      return (data?.items ?? []).map(
        (d) => ({ data: d,
          skinName:
            "ForgeRecordItemSkin" }));
    return null;
  };
}

export function forgeRecordSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// dragDropUI 标题透出 +
// msgScroller 滚动条显隐 +
// sure action + msgList 条目
// bg/desc; 最后按父链重算
// effectiveVisible。
export function applyForgeRecordSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    recordItems: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => !host
    ? null
    : list.items.find((i) => i.id === id
        && (i.path.startsWith(
              `${host.path}@`)
            || i.path.startsWith(
              `${host.path}/`))) ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const setLabel = (item, text,
      extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved =
        resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "")
        stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== ""
          && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source,
        resolved: null, missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source };
  };
  const frame = need("dragDropUI");
  if (frame) {
    frame.runtimeData = {
      ...(frame.runtimeData ?? {}),
      title: data.title,
      titleAssigned: data.titleAssigned };
    // setTitle 落 ViewBgWin5Skin
    // txt_name (旧守卫, 缺显形)
    const txtName = childOf(
      frame, "txt_name");
    if (!txtName)
      stats.hostMissing.push("txt_name");
    else setLabel(txtName, data.title);
  }
  const scroller = need("msgScroller");
  if (scroller) scroller.runtimeData = {
    ...(scroller.runtimeData ?? {}),
    scrollBarVisible:
      data.scrollBarVisible,
    scrollBarAutoVisibility:
      data.scrollBarAutoVisibility };
  const msgList = need("msgList");
  if (msgList) msgList.runtimeData = {
    ...(msgList.runtimeData ?? {}),
    providerAssigned:
      data.providerAssigned,
    residual: data.residual,
    historyLength: data.historyLength };
  const sure = need("sure");
  if (sure) sure.runtimeData = {
    ...(sure.runtimeData ?? {}),
    action: "sure",
    label: data.sureLabel };
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    if (r.data.kind !== "forgeRecord")
      continue;
    stats.recordItems++;
    setVisible(r, true);
    setImage(childOf(r, "bg"),
      r.data.bgSource);
    setLabel(childOf(r, "desc"),
      r.data.descText, {
        desc: r.data.desc,
        idx: r.data.idx,
        assigned: r.data.assigned });
    r.runtimeData = {
      ...(r.runtimeData ?? {}),
      desc: r.data.desc,
      idx: r.data.idx,
      assigned: r.data.assigned };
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
