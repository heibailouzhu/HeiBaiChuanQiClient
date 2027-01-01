// growway 目录两皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百四十七步):
// GrowWaySkin + GrowWayRendererSkin
// (web/growway 目录全部两皮肤, 本步收官;
// 本体成长之路窗 + 成长项渲染器)。
// 盘点: EXML 共 615, 类名 (文件名口径) 未在
// 现有 src/tools/slice/test/README 提及者
// 本步前 225 (含 allPlatformFuli 渠道 64
// 只登记不推进, 提及法高估剩余), 本步后
// 223 (两皮肤全覆盖, growway 目录收官)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName/itemRendererSkinName 精确
// 引用, 不含自身 class):
// - GrowWaySkin (947x无height, 宿主
//   app.GrowWayView extends gIRYTi,
//   EXML 引用 0, JS 类名 2/皮肤名 1):
//   dragDropUI UIViewFrame
//   skinName=ViewBgWin1Skin; 静态图
//   com_bg_kuang_4_png/bg_czzl/czzl_t1;
//   leftButton x425/rightButton x627
//   scaleX=-1 (内联 Skin growway_jt,
//   label=""); tab TabBar x908
//   itemRendererSkinName=
//   CommonTarBtnWinSkin2 VerticalLayout
//   gap=-11; btnList List 147x555
//   itemRendererSkinName=TradeLineTabSkin
//   VerticalLayout gap=-2; itemList List
//   690x434 itemRendererSkinName=
//   GrowWayRendererSkin VerticalLayout
//   gap=21; pageLabel Label text="1/4"
//   (皮肤旧文)。构造 pagMax=0/btnArr=[]/
//   tabIdxAry=[]/tabIdx=0/btnIdx=0/
//   pagIdx=0, skinName=GrowWaySkin,
//   setPostData(OPENVIEW_CENTER), 无 name,
//   reg yCIt.CtcxUT。
// - GrowWayRendererSkin (690x无height, 宿主
//   app.GrowWayItemRenderer extends
//   eui.ItemRenderer, EXML 引用 1 (Win 的
//   itemList itemRendererSkinName), JS
//   类名 3/皮肤名 1): group Group
//   VerticalLayout gap=11 内含 titleLabel
//   (size22 色0xeee104 无 text)/list List
//   662 itemRendererSkinName=ItemBaseSkin
//   TileLayout gap6/descLabel (size22
//   色0xe5ddcf width680 无 text)。
//   构造 skinName=GrowWayRendererSkin。
// Win 宿主:
// - initUI: 父类 initUI +
//   tab.itemRenderer=CommonTabBarWin +
//   dragDropUI.setParent(this) +
//   setTitle(language_GrowWay_txt0
//   「成长之路」) + btnList.itemRenderer=
//   TradeLineTabView + itemList.
//   itemRenderer=GrowWayItemRenderer。
// - open(...args) 不调父类 open 且参数
//   全忽略: 遍历 GrowWayTabConfig
//   (整数键升序), 行真才取其子行 title
//   末行胜出 (r 逐行覆写) addItem(r) 并
//   tabIdxAry.push(a) (键字符串);
//   tabIdxAry 不清空, 重开重复追加照录
//   (tab 数据重建, 前段下标仍对齐);
//   tab.dataProvider=s, addChangingEvent
//   (tab,clickTab)/(btnList,clickBtnList),
//   vKruVZ(left/right,clickBtn),
//   updatePag()。open 不设 tab.
//   selectedIndex、不重置 tabIdx
//   (btnIdx/pagIdx 由 updatePag 重置),
//   本层按 tabIdx 呈现选中并标注。
// - updatePag: e=GrowWayTabConfig
//   [tabIdxAry[tabIdx]], e 假整段不动
//   btnList/itemList 残留; e 真 btnIdx=0、
//   btnArr 清空 (new ArrayCollection
//   弃置死代码照录), 逐子行
//   tabinfo.slice() 浅拷贝 (内层页数组
//   共享) push {id:index,name:itemname,
//   tabinfo}, btnList.dataProvider=
//   btnArr、selectedIndex=btnIdx、
//   pagIdx=0, s=btnArr[0] 真且 tabinfo
//   真才 pagMax=s.length (s 为按钮对象
//   无 length, pagMax=undefined 怪癖,
//   随后 updateItemList 覆写纠正照录);
//   子行 tabinfo 缺失在 slice 处旧抛错,
//   btnArr 已 push 部分残留、btnList
//   不赋照录计数。
// - clickTab: tabIdx=selectedIndex +
//   updatePag。clickBtnList:
//   btnIdx=selectedIndex (可为 -1)、
//   pagIdx=0、updateItemList。
// - updateItemList: e=btnArr[btnIdx];
//   e 真且 tabinfo 真才 pagMax=
//   tabinfo.length、pagIdx 钳
//   [0,pagMax-1] (pagMax=0 时 pagIdx
//   钳成 -1、pageLabel「0/0」照录)、
//   pageLabel=pagIdx+1+"/"+pagMax,
//   页内 id 逐个查 GrowWayConfig 真才
//   push id (缺行过滤); itemList.
//   dataProvider 恒赋新集合 (e 缺失赋
//   空表、pageLabel 残留照录)。
// - clickBtn: left pagIdx--/right
//   pagIdx++/其它 currentTarget 不动,
//   恒 updateItemList (钳制)。
// - close: 父类 close + $onClose +
//   tab/btnList/itemList.itemRenderer
//   全置 null + removeChangingEvent
//   (tab/btnList) + fEHj(left/right)
//   只透出; 再 open 不重设 itemRenderer
//   (initUI 是否重跑未核清, 本层
//   renderersNull 残留显形)。
// Renderer 宿主:
// - dataChanged: data 为 GrowWayConfig
//   的 id (数字); 先 lEYZI.Naoc 逐个
//   从 group 移除 titleLabel/list/
//   descLabel (parent.removeChild,
//   本层以 present=false/visible=false
//   呈现), 再 row=GrowWayConfig[data],
//   row 缺失 (含 data 空) 在 row.title
//   处旧抛错、三件已移除照录计数。
//   row.title 真才 titleLabel.textFlow=
//   generateTextFlow1(title)+group.
//   addChild; row.items 真才 list.
//   itemRenderer=ItemBase、dataProvider=
//   items、addChild; row.desc 真才
//   descLabel.textFlow+addChild。重加
//   顺序 title/list/desc; 空 title
//   (现行 id5 title="") 假值不重加。
//   textFlow 富文本 |C:色&T:文| 本层
//   原文透出 + ruleRichSegments 纯文本。
// - 内层 ItemBase.dataChanged (items 项
//   {id,type,count}): 先隐 bestEquip/
//   starLabel/imgNuBg+removeEff;
//   type==0 查 StdItems[id] 行真才
//   itemBg=quality_+showQuality
//   (缺省 getter 0)/itemIcon=icon+""/
//   itemCount=count>1?overLength(count)
//   :"" (本层 count 原样, 大数格式
//   未核清)/imgNuBg=iseffect?yan_+
//   iseffect:"" 且 visible=!!iseffect,
//   itemEff 真另播特效 pending 显形;
//   行缺失全残留皮肤默认。type 非 0
//   走 sztgR 未注入 pending (现行
//   items 全 type0)。
// 现行真实配置 (config.xml 本地核对,
// 不入仓; check 注入真实表): GrowWay-
// TabConfig 五页签键 1-5, 子行 title
// 全 czzl_tab_0..4 (CommonTabBarWin
// txtIcon1=czzl_tab_01 类推), 按钮数
// 6/7/5/6/3; GrowWayConfig 46 行
// (id1-18/22-49, 19-21 缺且无人引用),
// 页签引用 46 个 id 全命中无缺行;
// 首开 tab0 按钮「等级成长」页 1/1
// itemList=[1] 仅 desc 段。items 共
// 291 件全 type0/count1, StdItems
// 全命中, iseffect 126 件。标题+
// items 无 desc 行 (套装类)、仅 desc
// 行、title="" 行、三段齐行均存在。
// 调用方: PlayFunConfig[25].view=
// "app.GrowWayView" icon_czzl 经主界面
// 图标通用打开 (全 JS 无直调 open),
// PlayFunConfigPos[65] esc=1
// top55/horizontalCenter0。
// 发包无 (纯展示窗); 监听/开闭只透出。
// 未核清: addChangingEvent/vKruVZ/fEHj/
// $onClose 封装细节、initUI 重跑与
// tab.selectedIndex 默认值、
// generateTextFlow1 与 ruleRichSegments
// 差异、overLength 大数格式、
// ViewBgWin1Skin/CommonTarBtnWinSkin2/
// TradeLineTabSkin/ItemBaseSkin 展开
// 细节 (check 展开核对)。
import { resolveSource } from "./exml.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

export const GROW_WAY_TITLE = "成长之路";
// 合成样本配置 (结构仿真实表, 非真实
// 配置; 真实表只在 check 本地注入)
export const GROW_SAMPLE_TAB_CONFIG = {
  1: {
    1: { index: 1, id: 1, tabinfo: [[1]],
      itemname: "按钮甲", title: "grow_tab_0" },
    2: { index: 2, id: 1, tabinfo: [[2]],
      itemname: "按钮乙", title: "grow_tab_0" },
  },
  2: {
    1: { index: 1, id: 2, tabinfo: [[3, 4], [5]],
      itemname: "套装甲", title: "grow_tab_1" },
  },
};
export const GROW_SAMPLE_CONFIG = {
  1: { id: 1,
    desc: "|C:0xf0c896&T:合成说明甲|\n第二行" },
  2: { id: 2, title: "", desc: "合成说明乙" },
  3: { id: 3, title: "合成套装甲",
    items: [{ id: 9001, type: 0, count: 1 },
      { id: 9002, type: 0, count: 2 }] },
  4: { id: 4, title: "合成套装乙",
    items: [{ id: 9003, type: 0, count: 1 }] },
  5: { id: 5, title: "合成三段",
    items: [{ id: 9004, type: 0, count: 1 }],
    desc: "|C:0x28ee01&T:合成描述|" },
};
export const GROW_SAMPLE_STD_ITEMS = {
  9001: { icon: 12001, showQuality: 1 },
  9002: { icon: 12002, showQuality: 2, iseffect: 1 },
  9003: { icon: 12003 },
  9004: { icon: 12004, showQuality: 5, itemEff: 5 },
};

export const GROW_WAY_SKINS = {
  GrowWaySkin: S(947, null,
    "app.GrowWayView", 0, 2, {
      dragDropUI: P(),
      leftButton: P(null, ""),
      rightButton: P(null, ""),
      tab: P(),
      btnList: P(),
      itemList: P(),
      pageLabel: P(null, "1/4"),
    }),
  GrowWayRendererSkin: S(690, null,
    "app.GrowWayItemRenderer", 1, 3, {
      group: P(),
      titleLabel: P(),
      list: P(),
      descLabel: P(),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(GROW_WAY_SKINS))
  WANT[name] = Object.keys(meta.parts);

const ctxOf = (params) => ({
  tabConfig: params.tabConfig === undefined
    ? GROW_SAMPLE_TAB_CONFIG : params.tabConfig,
  growConfig: params.growConfig === undefined
    ? GROW_SAMPLE_CONFIG : params.growConfig,
  stdItems: params.stdItems === undefined
    ? GROW_SAMPLE_STD_ITEMS : params.stdItems,
});

// ItemBase 单格派生 (残留为皮肤默认)
function itemBaseView(entry, ctx, pend) {
  const v = {
    kind: "growItemBase", entry: entry ?? null,
    itemBgSource: "quality_1",
    itemIconSource: "11000",
    itemCountText: "30",
    imgNuBgSource: "yan_1",
    imgNuBgVisible: false,
    bestEquipVisible: false,
    starLabelVisible: false,
    stdMissing: false, pending: null,
  };
  if (!entry) {
    v.itemBgSource = "quality_0";
    v.itemIconSource = "";
    v.itemCountText = "";
    return v;
  }
  if (0 == entry.type) {
    if (!ctx.stdItems) {
      v.pending = "stdItems";
      pend("stdItems");
      return v;
    }
    const row = ctx.stdItems[entry.id] ?? null;
    if (!row) { v.stdMissing = true; return v; }
    v.itemBgSource = "quality_"
      + (row.showQuality ?? 0);
    v.itemIconSource = `${row.icon}`;
    v.itemCountText = entry.count > 1
      ? `${entry.count}` : "";
    v.imgNuBgSource = row.iseffect
      ? `yan_${row.iseffect}` : "";
    v.imgNuBgVisible = !!row.iseffect;
    if (row.itemEff) {
      v.pending = "itemEff";
      pend("itemEff");
    }
  } else {
    v.pending = "itemInfo";
    pend("itemInfo");
  }
  return v;
}

// 单项 dataChanged 求值 (Win 列表项与
// Renderer 直挂共用): 返回三段 present
// + 赋值面 + 抛错段, 不真执行。
function itemView(id, ctx, pend, prev = null) {
  const v = {
    id: id ?? null,
    titlePresent: false, listPresent: false,
    descPresent: false, children: [],
    titleRaw: prev?.titleRaw ?? null,
    titleText: prev?.titleText ?? null,
    descRaw: prev?.descRaw ?? null,
    descText: prev?.descText ?? null,
    itemEntries: prev?.itemEntries ?? [],
    threw: false, throwStage: null,
  };
  const row = ctx.growConfig
    ? ctx.growConfig[id] ?? null : undefined;
  if (row === undefined) {
    v.threw = true;
    v.throwStage = "GrowWayConfig[data]";
    return v;
  }
  if (!row) {
    v.threw = true;
    v.throwStage = "GrowWayConfig[data].title";
    return v;
  }
  if (row.title) {
    v.titlePresent = true;
    v.titleRaw = row.title;
    v.titleText = ruleRichSegments(row.title).text;
    v.children.push("titleLabel");
  }
  if (row.items) {
    v.listPresent = true;
    v.itemEntries = row.items.map(
      (e) => itemBaseView(e, ctx, pend));
    v.children.push("list");
  }
  if (row.desc) {
    v.descPresent = true;
    v.descRaw = row.desc;
    v.descText = ruleRichSegments(row.desc).text;
    v.children.push("descLabel");
  }
  return v;
}

export function growWaySkinData({
  skin = "GrowWaySkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = GROW_WAY_SKINS[skin]
    ?? GROW_WAY_SKINS.GrowWaySkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true, drawState: null,
    title: null, closed: false,
    tabIdx: 0, btnIdx: 0, pagIdx: 0, pagMax: 0,
    pagMaxQuirk: null,
    tabIdxAry: [], tabData: null,
    btnArr: [], btnSelectedIndex: null,
    items: null, itemViews: [],
    renderersNull: false,
    data: null, view: null,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        textFlow: null };
  }
  st.skinName = skin;
  st.host = host ?? meta.host;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id)) st.assigned.push(id);
  };
  const eff = (s) => st.effects.push(s);
  const part = (id) =>
    (hosts[id] ?? true) && st.parts[id]
      ? st.parts[id] : null;
  const setPart = (id, patch) => {
    const p = part(id);
    if (p) { Object.assign(p, patch); mark(id); }
    return p;
  };
  const ctx = ctxOf(params);

  const applyViewToParts = (v) => {
    setPart("group", {});
    setPart("titleLabel", {
      visible: v.titlePresent,
      ...(v.titlePresent
        ? { text: v.titleText, textFlow: v.titleRaw }
        : {}) });
    setPart("list", { visible: v.listPresent });
    setPart("descLabel", {
      visible: v.descPresent,
      ...(v.descPresent
        ? { text: v.descText, textFlow: v.descRaw }
        : {}) });
    // 未重加段不算赋值 (unassigned 显形)
    st.assigned = st.assigned.filter((id) =>
      id === "group"
      || (id === "titleLabel" && v.titlePresent)
      || (id === "list" && v.listPresent)
      || (id === "descLabel" && v.descPresent)
      || !["titleLabel", "list", "descLabel"]
        .includes(id));
  };

  const updateItemList = () => {
    const e = st.btnArr[st.btnIdx] ?? null;
    const items = [];
    if (e && e.tabinfo) {
      st.pagMax = e.tabinfo.length;
      st.pagIdx = st.pagIdx < 0 ? 0 : st.pagIdx;
      st.pagIdx = st.pagIdx > st.pagMax - 1
        ? st.pagMax - 1 : st.pagIdx;
      setPart("pageLabel", {
        text: `${st.pagIdx + 1}/${st.pagMax}` });
      const n = e.tabinfo[st.pagIdx] ?? null;
      if (n) {
        if (!ctx.growConfig) {
          st.threw = true;
          st.throwStage = "GrowWayConfig[id]";
          return;
        }
        for (const id of n)
          if (ctx.growConfig[id]) items.push(id);
      }
    }
    st.items = items;
    st.itemViews = items.map(
      (id) => itemView(id, ctx, pend));
    setPart("itemList", {});
    eff(`itemList.dataProvider:${items.length}透出`);
  };

  const updatePag = () => {
    if (!ctx.tabConfig) {
      st.threw = true;
      st.throwStage = "GrowWayTabConfig[tabIdxAry]";
      return;
    }
    const e = ctx.tabConfig[st.tabIdxAry[st.tabIdx]]
      ?? null;
    if (!e) return; // btnList/itemList 残留
    st.btnIdx = 0;
    st.btnArr = [];
    for (const i of Object.keys(e)
        .sort((a, b) => Number(a) - Number(b))) {
      const row = e[i];
      if (!row?.tabinfo) {
        st.threw = true;
        st.throwStage = "tabinfo.slice";
        return;
      }
      st.btnArr.push({
        id: row.index, name: row.itemname,
        tabinfo: row.tabinfo.slice() });
    }
    const s = st.btnArr[st.btnIdx] ?? null;
    setPart("btnList", {});
    eff(`btnList.dataProvider:${st.btnArr.length}透出`);
    st.btnSelectedIndex = st.btnIdx;
    st.pagIdx = 0;
    if (s && s.tabinfo) {
      // 旧 pagMax=s.length (undefined)
      st.pagMax = undefined;
      st.pagMaxQuirk = "s.length=undefined";
    }
    updateItemList();
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    st.branch = `${meta.host}.initUI`;
    st.title = GROW_WAY_TITLE;
    st.renderersNull = false;
    setPart("dragDropUI", {});
    setPart("tab", {});
    setPart("btnList", {});
    setPart("itemList", {});
    eff("tab.itemRenderer=CommonTabBarWin透出");
    eff("dragDropUI.setParent透出");
    eff(`dragDropUI.setTitle:${GROW_WAY_TITLE}透出`);
    eff("btnList.itemRenderer=TradeLineTabView透出");
    eff("itemList.itemRenderer=GrowWayItemRenderer透出");
  } else if (event === "open") {
    st.branch = `${meta.host}.open`;
    st.closed = false;
    const tabData = [];
    if (ctx.tabConfig) {
      for (const a of Object.keys(ctx.tabConfig)
          .sort((x, y) => Number(x) - Number(y))) {
        const n = ctx.tabConfig[a];
        if (n) {
          let r = "";
          for (const o of Object.keys(n)
              .sort((x, y) => Number(x) - Number(y)))
            r = n[o].title;
          tabData.push(r);
          st.tabIdxAry.push(a);
        }
      }
    }
    st.tabData = tabData;
    setPart("tab", {});
    eff(`tab.dataProvider:${tabData.length}透出`);
    eff("addChangingEvent:tab,clickTab透出");
    eff("addChangingEvent:btnList,clickBtnList透出");
    eff("bind:leftButton,clickBtn透出");
    eff("bind:rightButton,clickBtn透出");
    updatePag();
  } else if (event === "clickTab") {
    st.branch = `${meta.host}.clickTab`;
    st.tabIdx = params.selectedIndex ?? 0;
    updatePag();
  } else if (event === "clickBtnList") {
    st.branch = `${meta.host}.clickBtnList`;
    st.btnIdx = params.selectedIndex ?? 0;
    st.pagIdx = 0;
    updateItemList();
  } else if (event === "clickBtn") {
    st.branch = `${meta.host}.clickBtn`;
    if (params.which === "left") st.pagIdx--;
    else if (params.which === "right") st.pagIdx++;
    updateItemList();
  } else if (event === "updatePag") {
    st.branch = `${meta.host}.updatePag`;
    updatePag();
  } else if (event === "updateItemList") {
    st.branch = `${meta.host}.updateItemList`;
    updateItemList();
  } else if (event === "close") {
    st.branch = `${meta.host}.close`;
    eff("superClose透出");
    eff("$onClose透出");
    st.renderersNull = true;
    eff("tab/btnList/itemList.itemRenderer=null透出");
    eff("removeChangingEvent:tab,btnList透出");
    eff("unbind:leftButton,rightButton透出");
    st.closed = true;
  } else if (event === "dataChanged") {
    st.branch = `${meta.host}.dataChanged`;
    st.data = params.data ?? null;
    const v = itemView(st.data, ctx, pend, st.view);
    st.view = v;
    if (v.threw) {
      st.threw = true;
      st.throwStage = v.throwStage;
    }
    applyViewToParts(v);
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  st.redDots = 0;
  return st;
}

export function growWayListItemsFor(data) {
  return (info) => {
    if (info.tag === "TabBar"
        || info.itemRendererSkinName
          === "CommonTarBtnWinSkin2") {
      if (info.id !== "tab"
          && info.itemRendererSkinName
            !== "CommonTarBtnWinSkin2")
        return null;
      return (data?.tabData ?? []).map((value, i) => ({
        data: { kind: "growTab", value,
          selected: i === data.tabIdx } }));
    }
    if (info.tag !== "List") return null;
    if (info.itemRendererSkinName
        === "TradeLineTabSkin") {
      return (data?.btnArr ?? []).map((b, i) => ({
        data: { kind: "growBtn", id: b.id,
          name: b.name,
          selected: i === data.btnIdx } }));
    }
    if (info.itemRendererSkinName
        === "GrowWayRendererSkin") {
      return (data?.items ?? []).map((id, i) => ({
        data: { kind: "growItem", id,
          view: data.itemViews?.[i] ?? null } }));
    }
    if (info.itemRendererSkinName
        === "ItemBaseSkin") {
      const m = /item\[(\d+)\]@GrowWayRendererSkin/
        .exec(info.path ?? "");
      const view = m
        ? data?.itemViews?.[Number(m[1])]
        : (data?.view
          ?? data?.itemViews?.[0] ?? null);
      if (!view?.listPresent) return [];
      return view.itemEntries.map(
        (entry) => ({ data: entry }));
    }
    return null;
  };
}

export function growWaySkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyGrowWaySkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [], tabItems: 0, btnItems: 0,
    growItems: 0, itemBaseItems: 0,
    redDots: 0,
    unassigned: data.unassigned ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  const childOf = (hostItem, id) => hostItem
    ? list.items.find(
      (i) => i.id === id
        && (i.path.startsWith(`${hostItem.path}@`)
          || i.path.startsWith(`${hostItem.path}/`)))
      ?? null
    : null;
  const setImage = (item, source) => {
    if (!item || source == null) return;
    const resolved = resIndex
      ? resolveSource(resIndex, source) : null;
    item.image = { source, resolved,
      missing: resIndex
        ? source !== "" && !resolved : null,
      sourceEmpty: source === "" };
    item.source = source;
  };
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text, ...extra };
    item.runtimeData = {
      ...(item.runtimeData ?? {}), text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
  };

  // 展开项赋值 (页签/按钮/成长项/物品格)
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "growTab") {
      stats.tabItems++;
      setVisible(r, true, { selected: d.selected });
      setImage(childOf(r, "txtIcon1"), `${d.value}1`);
      setImage(childOf(r, "txtIcon2"), `${d.value}2`);
      setVisible(childOf(r, "txtIcon1"), d.selected);
      setVisible(childOf(r, "txtIcon2"), !d.selected);
      const selBg = list.items.find(
        (i) => i.path.startsWith(`${r.path}@`)
          && i.image?.source === "role_tab3")
        ?? null;
      if (selBg) setVisible(selBg, d.selected);
    } else if (d.kind === "growBtn") {
      stats.btnItems++;
      setVisible(r, true,
        { selected: d.selected, id: d.id });
      setLabel(childOf(r, "label"), d.name,
        { textColor: d.selected
            ? 0xe5ddcf : 0xf0c896 });
      const selBg = list.items.find(
        (i) => i.path.startsWith(`${r.path}@`)
          && i.image?.source === "tab_01_1")
        ?? null;
      if (selBg) setVisible(selBg, d.selected);
    } else if (d.kind === "growItem") {
      stats.growItems++;
      const v = d.view;
      setVisible(r, true, { id: d.id });
      if (v) {
        const title = childOf(r, "titleLabel");
        setVisible(title, v.titlePresent);
        if (v.titlePresent)
          setLabel(title, v.titleText,
            { textFlow: v.titleRaw });
        setVisible(childOf(r, "list"),
          v.listPresent);
        const desc = childOf(r, "descLabel");
        setVisible(desc, v.descPresent);
        if (v.descPresent)
          setLabel(desc, v.descText,
            { textFlow: v.descRaw });
      }
    } else if (d.kind === "growItemBase") {
      stats.itemBaseItems++;
      setVisible(r, true,
        { entry: d.entry, pending: d.pending });
      setImage(childOf(r, "itemBg"), d.itemBgSource);
      setImage(childOf(r, "itemIcon"),
        d.itemIconSource);
      setLabel(childOf(r, "itemCount"),
        d.itemCountText);
      setImage(childOf(r, "imgNuBg"),
        d.imgNuBgSource);
      setVisible(childOf(r, "imgNuBg"),
        d.imgNuBgVisible);
      setVisible(childOf(r, "bestEquip"), false);
      setVisible(childOf(r, "starLabel"), false);
    }
  }

  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image")
      setImage(item, p.source);
    if (p.text != null && item.label)
      item.label = { ...item.label, text: p.text };
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      textFlow: p.textFlow ?? null,
      visible: item.visible,
      branch: data.branch,
      title: data.title,
      tabIdx: data.tabIdx, btnIdx: data.btnIdx,
      pagIdx: data.pagIdx, pagMax: data.pagMax,
      items: data.items, closed: data.closed };
  }
  // Renderer 直挂内层物品格 (无 growItem
  // 展开层时 list 项已由上面 growItemBase
  // 分支赋值; 三段 present 已在 parts)
  // dragDropUI.setTitle -> txt_name
  const frame = byId("dragDropUI");
  if (frame && data.title != null) {
    const txt = childOf(frame, "txt_name");
    if (txt?.label)
      txt.label = { ...txt.label, text: data.title };
    if (txt)
      txt.runtimeData = {
        ...(txt.runtimeData ?? {}), text: data.title };
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source ?? item.source;
      if (item.tag !== "Image" || !source) continue;
      if (resolveSource(resIndex, source))
        stats.sourceHit++;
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
    const parentPath = parentPathOf(item.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
