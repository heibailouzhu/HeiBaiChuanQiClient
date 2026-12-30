// 页签皮肤组 CommonTarBtn*
// (七皮肤) 1:1 界面赋值层
// (2026-12-31, 1:1 界面重写
// 第一百零七步, tips/common
// 系统第二十六步): 旧
// main.min.js 无 CommonTarBtnWin
// 类, 只有七张页签皮肤 +
// 通用渲染器赋值:
// - CommonTarBtnWinSkin 39x111
//   (role_tab2/role_tab1 底 +
//   txtIcon1 role_tab_js1
//   visible.up=false y=-8 +
//   txtIcon2 role_tab_js2
//   visible.down=false y=-8,
//   currentState=up 显式)
// - CommonTarBtnWinSkin2 39x111
//   (role_tab4/role_tab3 +
//   txtIcon1 hc_tab_hc1 +
//   txtIcon2 hc_tab_hc2,
//   无 y 偏移) 宿主最多:
//   Boss/Friend/Team/TradeLine/
//   Recycle/SoldierSoul/
//   FubenRank/GrowWay/
//   ActivityCopies(visible=false)
//   的 TabBar itemRendererSkinName
// - CommonTarBtnWinSkin3 36x81
//   (cangku_tab1/2 + txtIcon1
//   cangku_tabt1_1 无宽高 +
//   txtIcon2 cangku_tabt1_2)
//   仅 WarehouseWinSkin x=-34
// - CommonTarBtnItemSkin 45x99
//   (common_json.common_yeqian_6/5
//   + tarText friend_json.
//   t_gxyq_hy) 无宿主 EXML 引用,
//   疑似孤儿皮肤
// - CommonTarBtnItemSkin1 46x93
//   (common_yeqian_6/5 scale0.9
//   + barText Label 24宽 size22
//   lineSpacing13 色 up a6a197/
//   down f0c896 + redDot
//   visible=false) 宿主
//   Achievement/Guild(visible=
//   false)/Rank
// - CommonTarBtnItemSkin2 45x107
//   (YY_tab2/YY_tab1 + barText
//   Label bold text="") 无宿主
//   EXML 引用, 疑似孤儿皮肤
// - CommonTarBtnItemSkin3 85x33
//   横版 (sz_tab_1 + 隐藏 Label
//   visible=false + barText
//   Image sz_tab_t1 + sz_tab_2
//   visible.down=false + redDot)
//   宿主 FashionSkin
// 渲染器核旧 (全类照录):
// - CommonTabBarWin (Win/2/3):
//   dataChanged 无守卫
//   txtIcon1.source=data+"1",
//   txtIcon2.source=data+"2";
//   data 为字符串前缀 (好友
//   t_gxyq_hy/仓库 cangku_tabt1_
//   带尾下划线/回收 hc_tab_hc),
//   null→"null1", undefined→
//   "undefined1", 对象→
//   "[object Object]1" 照拼;
//   txtIcon1 缺失先抛错,
//   txtIcon2 不赋。调用方 8 处
//   (Boss/Friend/FuBenRank/
//   GrowWay/Recycle/Team/
//   TradeLine/Warehouse)。
// - FriendTarBtnItem (ItemSkin
//   tarText): dataChanged→
//   loadData, data.selected 真
//   tarText.source=data.down
//   否则 data.up; data 假值
//   读 selected 抛错; 无调用方
//   (FriendView 实际用
//   CommonTabBarWin+WinSkin2),
//   疑似死代码, 不编造调用方。
// - NewTabBarItemRenderer
//   (ItemSkin1/2 barText Label,
//   RankView 用): barText.text=
//   data+"", text 真才按长度
//   3→lineSpacing8/4→0/其余13
//   (空串不改残留 13, null→
//   "null" 长4→0)。
// - NewTabBarItemRenderer4:
//   同上 + text==language_
//   System80 时 redDot.
//   updateShowFunctions=
//   "UyfaJ.isShowRed" (只设
//   函数名, 不等时不清除旧值);
//   childrenCreated redDot.
//   visible=false。无调用方核到。
// - GuildTarBtnView: barText.
//   text=data (不拼串, 不改
//   lineSpacing); ActWarTarBtnView:
//   barText.text=data.str +
//   redDot.param=data.actId/
//   updateShowFunctions=
//   "ActivityWarData.
//   findActRedState"/showMessages=
//   "TQkyOx.post_25_4"。
// - NewTabBarItemRenderer2
//   (ItemSkin3 barText Image,
//   Fashion/OtherPlayerNewFashion
//   用): barText.source=
//   data.tabImg+"", refresh:
//   redDot.visible=data.isMy &&
//   rTRv.getFashionRedPoint(
//   data.tabType) ? true:false;
//   childrenCreated redDot 隐藏。
// - NewTabBarItemRenderer3:
//   barText.source=data+"",
//   childrenCreated redDot 隐藏。
// 状态 up/down 由 TabBar 选中
// 驱动 (selected=down), 本层
// 只按 selected 标注可见:
// Win 组 txtIcon1 只 down 显/
// txtIcon2 只 up 显; ItemSkin3
// sz_tab_2 只 up 显 (down 隐,
// 与 Win 组底图 visible.up=
// false 相反照录)。红点判定
// 函数只记意图不复刻。无第三
// 方上报/外链/支付。未核清:
// language_System80 文案/
// rTRv.getFashionRedPoint 内部/
// ItemSkin/ItemSkin2 孤儿皮肤
// 历史宿主。
import { resolveSource }
  from "./exml.mjs";

export const COMMON_TAR_BTN_SKINS = {
  CommonTarBtnWinSkin: {
    family: "win", width: 39,
    height: 111,
    defaults: { txtIcon1: "role_tab_js1",
      txtIcon2: "role_tab_js2" } },
  CommonTarBtnWinSkin2: {
    family: "win", width: 39,
    height: 111,
    defaults: { txtIcon1: "hc_tab_hc1",
      txtIcon2: "hc_tab_hc2" } },
  CommonTarBtnWinSkin3: {
    family: "win", width: 36,
    height: 81,
    defaults: {
      txtIcon1: "cangku_tabt1_1",
      txtIcon2: "cangku_tabt1_2" } },
  CommonTarBtnItemSkin: {
    family: "tarText", width: 45,
    height: 99,
    defaults: {
      tarText: "friend_json.t_gxyq_hy" } },
  CommonTarBtnItemSkin1: {
    family: "barLabel", width: 46,
    height: 93, redDot: true,
    defaults: { barText: null } },
  CommonTarBtnItemSkin2: {
    family: "barLabel", width: 45,
    height: 107, redDot: false,
    defaults: { barText: "" } },
  CommonTarBtnItemSkin3: {
    family: "barImage", width: 85,
    height: 33, redDot: true,
    defaults: { barText: "sz_tab_t1" } },
};

export const COMMON_TAR_BTN_RENDERERS = [
  "CommonTabBarWin", "FriendTarBtnItem",
  "NewTabBarItemRenderer",
  "NewTabBarItemRenderer2",
  "NewTabBarItemRenderer3",
  "NewTabBarItemRenderer4",
  "GuildTarBtnView", "ActWarTarBtnView",
];

// NewTabBarItemRenderer(4) 行距规则
export function commonTarBtnLineSpacing(
    text, prev = 13) {
  if (!text) return prev;
  return text.length === 3 ? 8
    : text.length === 4 ? 0 : 13;
}

// 主状态机: data 为渲染器
// this.data 原样 (可假值/对象),
// renderer 决定赋值规则,
// hosts 覆盖部件存在性,
// prev 承接残留 (lineSpacing/
// redDot 函数名/source)。
export function commonTarBtnSkinData({
  skin = "CommonTarBtnWinSkin2",
  renderer = "CommonTabBarWin",
  data = undefined,
  hasData = false,
  selected = false,
  hosts = {},
  system80Text = null,
  fashionRedPoint = null,
  prev = null,
} = {}) {
  const meta = COMMON_TAR_BTN_SKINS[skin]
    ?? COMMON_TAR_BTN_SKINS
      .CommonTarBtnWinSkin2;
  const host = {
    txtIcon1: true, txtIcon2: true,
    tarText: true, barText: true,
    redDot: !!meta.redDot,
    ...hosts };
  const st = prev ? { ...prev } : {
    skinName: skin,
    family: meta.family,
    renderer,
    selected: !!selected,
    state: selected ? "down" : "up",
    txtIcon1Source:
      meta.defaults.txtIcon1 ?? null,
    txtIcon2Source:
      meta.defaults.txtIcon2 ?? null,
    tarTextSource:
      meta.defaults.tarText ?? null,
    barTextText:
      meta.family === "barLabel"
        ? meta.defaults.barText : null,
    barTextSource:
      meta.family === "barImage"
        ? meta.defaults.barText : null,
    lineSpacing: 13,
    redDotVisible: false,
    redDotParam: null,
    redDotUpdateShowFunctions: null,
    redDotShowMessages: null,
    assigned: [],
    branch: "empty",
    threw: false,
    throwStage: null,
    pendingSegments: [] };
  st.skinName = skin;
  st.family = meta.family;
  st.renderer = renderer;
  st.selected = !!selected;
  st.state = selected ? "down" : "up";
  st.assigned = [...(prev?.assigned ?? [])];
  st.pendingSegments
    = [...(prev?.pendingSegments ?? [])];
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id))
      st.assigned.push(id);
  };
  const fail = (stage) => {
    st.threw = true;
    st.throwStage = stage;
    st.branch = renderer;
  };

  if (!hasData) {
    st.branch = prev ? prev.branch : "empty";
  } else if (renderer === "CommonTabBarWin") {
    // 无守卫顺序赋 txtIcon1→2
    if (!host.txtIcon1) fail("txtIcon1");
    else {
      st.txtIcon1Source = data + "1";
      mark("txtIcon1");
      if (!host.txtIcon2) fail("txtIcon2");
      else {
        st.txtIcon2Source = data + "2";
        mark("txtIcon2");
        st.branch = renderer;
      }
    }
  } else if (renderer === "FriendTarBtnItem") {
    if (data == null) fail("dataSelected");
    else if (!host.tarText) fail("tarText");
    else {
      st.tarTextSource = data.selected
        ? data.down : data.up;
      mark("tarText");
      st.branch = renderer;
    }
  } else if (renderer
      === "NewTabBarItemRenderer"
      || renderer
        === "NewTabBarItemRenderer4") {
    if (renderer.endsWith("4")
        && host.redDot)
      st.redDotVisible = false;
    if (!host.barText) fail("barText");
    else {
      st.barTextText = data + "";
      mark("barText");
      st.lineSpacing
        = commonTarBtnLineSpacing(
          st.barTextText, st.lineSpacing);
      if (renderer.endsWith("4")
          && system80Text != null
          && st.barTextText === system80Text) {
        st.redDotUpdateShowFunctions
          = "UyfaJ.isShowRed";
        pend("redDotShowFunction");
      }
      st.branch = renderer;
    }
  } else if (renderer === "GuildTarBtnView") {
    if (!host.barText) fail("barText");
    else {
      st.barTextText = data;
      mark("barText");
      st.branch = renderer;
    }
  } else if (renderer
      === "ActWarTarBtnView") {
    if (data == null) fail("dataStr");
    else if (!host.barText) fail("barText");
    else {
      st.barTextText = data.str;
      mark("barText");
      st.redDotParam = data.actId;
      st.redDotUpdateShowFunctions
        = "ActivityWarData.findActRedState";
      st.redDotShowMessages
        = "TQkyOx.post_25_4";
      pend("redDotShowFunction");
      st.branch = renderer;
    }
  } else if (renderer
      === "NewTabBarItemRenderer2") {
    if (host.redDot) st.redDotVisible = false;
    if (data == null) fail("dataTabImg");
    else if (!host.barText) fail("barText");
    else {
      st.barTextSource = data.tabImg + "";
      mark("barText");
      st.redDotVisible = !!(data.isMy
        && fashionRedPoint);
      if (data.isMy
          && fashionRedPoint == null)
        pend("fashionRedPoint");
      st.branch = renderer;
    }
  } else if (renderer
      === "NewTabBarItemRenderer3") {
    if (host.redDot) st.redDotVisible = false;
    if (!host.barText) fail("barText");
    else {
      st.barTextSource = data + "";
      mark("barText");
      st.branch = renderer;
    }
  } else {
    pend("unknownRenderer");
    st.branch = "unknownRenderer";
  }

  const want = meta.family === "win"
    ? ["txtIcon1", "txtIcon2"]
    : meta.family === "tarText"
      ? ["tarText"] : ["barText"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  st.redDots = st.redDotVisible ? 1 : 0;
  return st;
}

export function commonTarBtnListItemsFor(
    data) {
  // 页签皮肤本身无 List/TabBar
  return () => null;
}

export function commonTarBtnSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// win 组 txtIcon1/2 source +
// 按 state 可见; tarText/
// barText 按 family; redDot
// 可见。未赋只标注残留。
export function applyCommonTarBtnSkinData(
    list, data,
    { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    pendingSegments:
      data.pendingSegments ?? [],
  };
  const byId = (id) => list.items
    .find((i) => i.id === id) ?? null;
  const want = data.family === "win"
    ? ["txtIcon1", "txtIcon2"]
    : data.family === "tarText"
      ? ["tarText"] : ["barText"];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  const setImage = (item, source, extra) => {
    if (!item) return;
    if (source != null) {
      const resolved = resIndex
        ? resolveSource(resIndex, source)
        : null;
      item.image = { source, resolved,
        missing: resIndex
          ? source !== "" && !resolved
          : null,
        sourceEmpty: source === "" };
      item.source = source;
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source, ...extra };
  };
  if (data.family === "win") {
    const i1 = byId("txtIcon1");
    const i2 = byId("txtIcon2");
    setImage(i1, data.txtIcon1Source,
      { state: data.state });
    setImage(i2, data.txtIcon2Source,
      { state: data.state });
    // visible.up=false / down=false
    if (i1) i1.visible
      = data.state === "down";
    if (i2) i2.visible
      = data.state === "up";
  } else if (data.family === "tarText") {
    setImage(byId("tarText"),
      data.tarTextSource,
      { state: data.state });
  } else if (data.family === "barImage") {
    setImage(byId("barText"),
      data.barTextSource,
      { state: data.state });
  } else {
    const bar = byId("barText");
    if (bar && data.barTextText != null) {
      if (bar.label)
        bar.label = { ...bar.label,
          text: data.barTextText,
          lineSpacing: data.lineSpacing };
      bar.runtimeData = {
        ...(bar.runtimeData ?? {}),
        text: data.barTextText,
        lineSpacing: data.lineSpacing,
        state: data.state };
    }
  }
  const dot = byId("redDot");
  if (dot) {
    dot.visible = data.redDotVisible;
    dot.runtimeData = {
      ...(dot.runtimeData ?? {}),
      visible: data.redDotVisible,
      param: data.redDotParam,
      updateShowFunctions:
        data.redDotUpdateShowFunctions,
      showMessages:
        data.redDotShowMessages };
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
    const parentPath
      = parentPathOf(item.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent
        ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
