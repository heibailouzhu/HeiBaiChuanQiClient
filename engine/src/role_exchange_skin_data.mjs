// role/exchange 目录两皮肤 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百五十五步):
// RoleExchangSkin + RoleExchangtemSkin
// (web/role/exchange 目录全部皮肤, 本步收官,
// 本体获得修为兑换窗; 协议 sys11 兑换表/
// send_11_1/3 此前 circle.mjs 已接入, 转生
// 主窗 getFunction 未开则 open 本窗)。
// 盘点: EXML 共 615, 类名未在现有 src/tools/
// slice/test/README 提及者本步前 205 (含
// allPlatformFuli 渠道 64 只登记不推进,
// 提及法高估剩余), 本步后 203
// (role/exchange 2->0)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName/itemRendererSkinName 精确
// 引用, 不含自身 class):
// - RoleExchangSkin (381x460, 宿主
//   app.RoleExchangView extends gIRYTi,
//   EXML 引用 0/JS skinName 1, name=
//   RoleExchangView, OPENVIEW_CENTER,
//   reg 层 yCIt.CtcxUT): dragDropUI
//   UIViewFrame currentState=default6
//   skinName=UIViewFrameSkin (381x460,
//   txt_name 标题位/btn_close x344y8),
//   exchange_list Group 336x375 x24y59 内
//   Scroller name=scroller 337x370 +
//   List name=list x2y2 VerticalLayout
//   gap1 (均无 id, ScrollViewContainer
//   getChildByName 取, EXML 无
//   itemRendererSkinName)。
//   initUI 只调 super。open: super.open 后
//   dragDropUI.setCurrentState("default6")/
//   setParent(this)/setTitle(获得修为),
//   new ScrollViewContainer(exchange_list)
//   callFunc([null,null,null],this),
//   scrollPolicyH=OFF/V=AUTO,
//   itemRenderer=RoleExchangItemView,
//   dataProvider=_itemArrayCollection,
//   观察 post_11_1->init/postPlayerChange->
//   refreshData/post_11_3->onRefreshExchange,
//   send_11_1() 拉剩余次数 (列表本身 open
//   不直接 setData, 等回包/属性变化)。
//   setData: dataAry 清空后 for..in
//   exchangeListData 逐项 push (键序),
//   replaceAll。onRefreshExchange:
//   exchangeListData[TYPE_EXCHANGE] 存在才
//   useTimes-=1 钳制>=0 (不看 11/3 回包码,
//   失败也扣, circle.mjs 已折叠同怪癖),
//   replaceItemAt(e, INDEX) (静态默认
//   TYPE=0/INDEX=-1, 点击行写入)。
//   close: super.close 后 dataAry 清空并置
//   null (重开后 setData 读 dataAry.length
//   抛错怪癖照录), _scrollViewContainer
//   itemRenderer/dataProvider 置 null +
//   destory() (拼写照录) + 置 null (未
//   open 先 close 则此处抛错, 后项不到达),
//   dragDropUI 存在才 destroy,
//   _itemArrayCollection.removeAll,
//   removeObserve, $onClose。
// - RoleExchangtemSkin (337x115, 宿主
//   app.RoleExchangItemView extends
//   BaseItemRender, EXML 引用 0/JS
//   skinName 1, 渲染器类由主窗赋值):
//   底图 com_bg_kuang_xian2 scale9
//   3,3,18,18 alpha0.5 337x112, item
//   ItemSlot skinName=ItemSlotSkin x11y26,
//   btn_exchange 内联皮肤 btn_6/btn_5
//   label 皮肤默认「兑换」x243y65,
//   txt_desc1/2/3 皮肤默认空 x74/75
//   y26/48/70 size15 色 0xf4d1a4。
//   childrenCreated 绑 btn_exchange 点击,
//   $onRemoveFromStage 解绑 (btn 缺失抛错
//   照录)。onTouchAp: 静态 TYPE_EXCHANGE=
//   data.type/INDEX=data.idx 后
//   send_11_3(data.type) (无次数/余额
//   拦截, data 空抛错不发包)。
//   dataChanged: visible=(data!=null),
//   data 真才赋值: txt_desc1=「增加|绿
//   value|修为」先行; 2==type (松比较)
//   经验兑换: btn label 先设「兑换」,
//   txt_desc2=cost<=当前经验?绿:红
//   「经验兑换:消耗 cost 经验」,
//   item.setItem(null,0,NumericalIcon[5]
//   .icon,1) (行缺失读 icon 抛错,
//   desc3/按钮覆盖不到达); 否则 id>0
//   物品兑换 (真实 type1 id=259 转生丹):
//   StdItems[id] 有行才 setItem(null,
//   showQuality,icon,1,row) 并查背包数,
//   txt_desc2=「名:剩余|绿/红 o|个」
//   (行缺失 l.name 抛错, item 不赋/
//   desc3 不到达); id<=0 回收积分兑换
//   (真实 type3): txt_desc2=「回收积分:
//   消耗|绿/红 cost|分」(积分>=cost 绿),
//   item.setItem(null,0,NumericalIcon[9]
//   .icon,1)。尾段 btn label 无条件覆盖
//   「使用」(type2 先设「兑换」为死赋值,
//   三行实际同文案), txt_desc3=「今日
//   剩余:|绿/红 useTimes|次」(useTimes>0
//   绿; 红分支赋值表达式 i=... 使 n 同值
//   照录)。ItemSlot.setItem 口径同
//   item_cell 步: resum 后 bg=l 默认
//   quality_0, i(showQuality) 真才覆盖
//   quality_i (真实 259 无 showQuality 字段
//   故 quality_0), icon=n, count 参数未传
//   故 count 隐、bestEquip/starLabel 隐。
// 真实配置 (check 注入不入仓):
// ExchangCircleConfig 3 行 type1/2/3
// (value100/30/10, useLimit50/5/1,
// cost1/200000/30), NumericalIcon[5]
// 经验值 icon13127/[9] 回收积分
// icon13134, StdItems[259] 转生丹
// icon13133 无 showQuality。
// 未核清: ScrollViewContainer/UIViewFrame
// 内层 (setParent/destroy 细节)、qYVI
// 分段语法、replaceItemAt 越界/-1 语义、
// ItemSlot 特效 MovieClip、exchangeListData
// 键序与配置键不一致时 idx 序。
import { resolveSource } from "./exml.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

export const ROLE_EXCHANGE_TITLE = "获得修为";
// 合成样本 (结构仿真实表, 非真实配置;
// 真实表只在 check 本地注入)
export const ROLE_EXCHANGE_SAMPLE_ENTRIES = [
  { idx: 0, type: 1, value: 100, cost: 1,
    useTimes: 50, useLimit: 50, id: 259 },
  { idx: 1, type: 2, value: 30, cost: 200000,
    useTimes: 5, useLimit: 5, id: 0 },
  { idx: 2, type: 3, value: 10, cost: 30,
    useTimes: 1, useLimit: 1, id: 0 },
];
export const ROLE_EXCHANGE_SAMPLE_STD_ITEMS = {
  259: { id: 259, name: "合成转生丹", icon: 91001 },
};
export const ROLE_EXCHANGE_SAMPLE_NUMERICAL = {
  5: { id: 5, name: "合成经验", icon: 91005 },
  9: { id: 9, name: "合成积分", icon: 91009 },
};

export const ROLE_EXCHANGE_SKINS = {
  RoleExchangSkin: S(381, 460,
    "app.RoleExchangView", 0, 1, {
      dragDropUI: P(),
      exchange_list: P(),
    }),
  RoleExchangtemSkin: S(337, 115,
    "app.RoleExchangItemView", 0, 1, {
      item: P(),
      btn_exchange: P(null, "兑换"),
      txt_desc1: P(null, ""),
      txt_desc2: P(null, ""),
      txt_desc3: P(null, ""),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(ROLE_EXCHANGE_SKINS))
  WANT[name] = Object.keys(meta.parts);

// 单行 dataChanged 派生 (赋值序/抛错点照录)
function exchangeItemView(entry, ctx, pend) {
  const v = {
    kind: "roleExchangeItem",
    entry: entry ?? null,
    visible: entry != null,
    branch: "empty",
    desc1: null, desc1Text: null,
    desc2: null, desc2Text: null,
    desc3: null, desc3Text: null,
    btnLabel: "兑换", // 皮肤默认
    slot: null, threw: false, throwStage: null,
  };
  if (!entry) return v;
  const setDesc = (n, raw) => {
    v[`desc${n}`] = raw;
    v[`desc${n}Text`] = ruleRichSegments(raw).text;
  };
  const setSlot = (quality, icon) => {
    v.slot = {
      bgSource: quality
        ? `quality_${quality}` : "quality_0",
      iconSource: icon == null ? "" : `${icon}`,
      countText: "", countVisible: false,
      bestEquipVisible: false,
      starLabelVisible: false,
    };
  };
  const r = entry;
  setDesc(1, "增加|C:0x28ee01&T:" + r.value
    + "|C:0xF4D1A4&T:修为");
  // 旧松比较照录: "2" 也进经验分支
  if (2 == r.type) {
    v.branch = "exp";
    v.btnLabel = "兑换"; // 死赋值, 尾段覆盖
    setDesc(2, r.cost <= ctx.exp
      ? "经验兑换：消耗|C:0x28ee01&T:" + r.cost
        + "|C:0xF4D1A4&T:经验|"
      : "经验兑换：消耗|C:0xe50000&T:" + r.cost
        + "|C:0xF4D1A4&T:经验|");
    const row = ctx.numericalIcons?.[5] ?? null;
    if (!row) {
      v.threw = true;
      v.throwStage = "dataChanged:NumericalIcon[5]";
      return v;
    }
    setSlot(0, row.icon);
  } else if (r.id > 0) {
    v.branch = "item";
    const row = ctx.stdItems?.[r.id] ?? null;
    let count = 0;
    if (row) {
      setSlot(row.showQuality, row.icon);
      count = ctx.itemCounts?.[row.id ?? r.id] ?? 0;
    }
    if (!row) {
      // 旧 l.name 读缺失行抛错, desc2/3 不赋
      v.threw = true;
      v.throwStage = "dataChanged:StdItems.name";
      return v;
    }
    setDesc(2, row.name + ":剩余"
      + (count > 0
        ? "|C:0x28ee01&T:" + count
        : "|C:0xe50000&T:" + count)
      + "|C:0xF4D1A4&T:个");
  } else {
    v.branch = "recycle";
    const o = ctx.recycleIntegral;
    setDesc(2, "回收积分:消耗"
      + (o >= r.cost
        ? "|C:0x28ee01&T:" + r.cost
        : "|C:0xe50000&T:" + r.cost)
      + "|C:0xF4D1A4&T:分");
    const row = ctx.numericalIcons?.[9] ?? null;
    if (!row) {
      v.threw = true;
      v.throwStage = "dataChanged:NumericalIcon[9]";
      return v;
    }
    setSlot(0, row.icon);
  }
  v.btnLabel = "使用";
  setDesc(3, "今日剩余:"
    + (r.useTimes > 0
      ? "|C:0x28ee01&T:" + r.useTimes
      : "|C:0xe50000&T:" + r.useTimes)
    + "|C:0xF4D1A4&T:次");
  pend("qYVIParseDetail");
  return v;
}

export function roleExchangeSkinData({
  skin = "RoleExchangSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = ROLE_EXCHANGE_SKINS[skin]
    ?? ROLE_EXCHANGE_SKINS.RoleExchangSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true, closed: false,
    title: null, listItems: null, itemView: null,
    dataAryNull: false, scrollContainer: false,
    typeExchange: 0, index: -1,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        state: null, textFlow: null };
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
  const throwAt = (stage) => {
    st.threw = true;
    st.throwStage = stage;
  };
  const ctx = {
    exp: params.exp ?? 0,
    recycleIntegral: params.recycleIntegral ?? 0,
    itemCounts: params.itemCounts ?? {},
    stdItems: params.stdItems === undefined
      ? ROLE_EXCHANGE_SAMPLE_STD_ITEMS
      : params.stdItems,
    numericalIcons: params.numericalIcons === undefined
      ? ROLE_EXCHANGE_SAMPLE_NUMERICAL
      : params.numericalIcons,
  };
  const entries = params.entries === undefined
    ? ROLE_EXCHANGE_SAMPLE_ENTRIES : params.entries;
  const rebuildList = () => {
    if (st.dataAryNull) {
      throwAt("setData:dataAry.length");
      return false;
    }
    st.listItems = (entries ?? []).map(
      (e) => exchangeItemView(e, ctx, pend));
    mark("exchange_list");
    return true;
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    st.branch = "RoleExchangView.initUI";
    eff("super.initUI透出");
  } else if (event === "open") {
    st.branch = "RoleExchangView.open";
    if (!setPart("dragDropUI",
        { state: "default6", text: ROLE_EXCHANGE_TITLE })) {
      throwAt("open:dragDropUI");
    } else if (!part("exchange_list")) {
      throwAt("open:exchange_list");
    } else {
      st.title = ROLE_EXCHANGE_TITLE;
      st.scrollContainer = true;
      setPart("exchange_list",
        { state: "RoleExchangItemView" });
      eff("ScrollViewContainer.callFunc[null,null,null]透出");
      eff("observe:post_11_1/postPlayerChange/post_11_3透出");
      eff("send_11_1透出");
      // open 不直接 setData, 等 post_11_1
      if (params.withData) rebuildList();
    }
  } else if (event === "setData" || event === "init"
      || event === "refreshData") {
    st.branch = `RoleExchangView.${event}`;
    rebuildList();
  } else if (event === "onRefreshExchange") {
    st.branch = "RoleExchangView.onRefreshExchange";
    const type = params.typeExchange ?? st.typeExchange;
    const idx = params.index ?? st.index;
    const list = (entries ?? []).map((e) => ({ ...e }));
    const e = list.find((x) => x.type == type) ?? null;
    if (e) {
      e.useTimes -= 1;
      e.useTimes = e.useTimes < 0 ? 0 : e.useTimes;
      eff(`replaceItemAt:${idx}透出`);
      if (idx < 0 || idx >= list.length)
        pend("replaceItemAtOutOfRange");
      st.listItems = list.map(
        (x) => exchangeItemView(x, ctx, pend));
      mark("exchange_list");
    } else {
      eff("onRefreshExchange无行不动透出");
    }
  } else if (event === "close") {
    st.branch = "RoleExchangView.close";
    st.dataAryNull = true;
    if (!st.scrollContainer) {
      throwAt("close:_scrollViewContainer");
    } else {
      st.scrollContainer = false;
      eff("ScrollViewContainer.destory透出");
      if (part("dragDropUI"))
        eff("dragDropUI.destroy透出");
      eff("removeAll/removeObserve/$onClose透出");
      st.closed = true;
    }
  } else if (event === "childrenCreated") {
    st.branch = "RoleExchangItemView.childrenCreated";
    if (!setPart("btn_exchange", { state: "bound" }))
      throwAt("childrenCreated:btn_exchange");
  } else if (event === "dataChanged") {
    st.branch = "RoleExchangItemView.dataChanged";
    const data = params.data ?? null;
    st.hostVisible = data != null;
    const view = exchangeItemView(data, ctx, pend);
    st.itemView = view;
    if (data) {
      setPart("txt_desc1",
        { text: view.desc1Text, textFlow: view.desc1 });
      if (view.slot) mark("item");
      if (view.desc2 != null)
        setPart("txt_desc2",
          { text: view.desc2Text, textFlow: view.desc2 });
      setPart("btn_exchange", { text: view.btnLabel });
      if (view.desc3 != null)
        setPart("txt_desc3",
          { text: view.desc3Text, textFlow: view.desc3 });
      if (view.threw) throwAt(view.throwStage);
    }
  } else if (event === "tap" || event === "onTouchAp") {
    st.branch = "RoleExchangItemView.onTouchAp";
    const data = params.data ?? null;
    if (!data) {
      throwAt("onTouchAp:data.type");
    } else {
      st.typeExchange = data.type;
      st.index = data.idx;
      eff(`send_11_3:${data.type}透出`);
    }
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

export function roleExchangeListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List" || !data?.listItems)
      return null;
    if (info.attrs?.name !== "list"
        && info.itemRendererSkinName
          !== "RoleExchangtemSkin")
      return null;
    return data.listItems.map((view) => ({
      skinName: "RoleExchangtemSkin",
      data: view,
    }));
  };
}

export function roleExchangeSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyRoleExchangeSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [], exchangeItems: 0,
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
  const applyItem = (hostItem, view) => {
    if (!hostItem || !view) return;
    stats.exchangeItems++;
    setVisible(hostItem, view.visible,
      { entry: view.entry, branch: view.branch });
    const slot = childOf(hostItem, "item");
    if (slot && view.slot) {
      setImage(childOf(slot, "bg"), view.slot.bgSource);
      setImage(childOf(slot, "icon"),
        view.slot.iconSource);
      setLabel(childOf(slot, "count"),
        view.slot.countText);
      setVisible(childOf(slot, "count"),
        view.slot.countVisible);
      setVisible(childOf(slot, "bestEquip"), false);
      setVisible(childOf(slot, "starLabel"), false);
    }
    setLabel(childOf(hostItem, "txt_desc1"),
      view.desc1Text, { textFlow: view.desc1 });
    setLabel(childOf(hostItem, "txt_desc2"),
      view.desc2Text, { textFlow: view.desc2 });
    setLabel(childOf(hostItem, "txt_desc3"),
      view.desc3Text, { textFlow: view.desc3 });
    const btn = childOf(hostItem, "btn_exchange");
    if (btn) {
      btn.runtimeData = {
        ...(btn.runtimeData ?? {}),
        text: view.btnLabel };
      setLabel(childOf(btn, "labelDisplay"),
        view.btnLabel);
    }
  };

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data
        && i.data.kind === "roleExchangeItem"))
    applyItem(r, r.data);
  // 项皮肤单独展开时部件在顶层
  if (data.itemView && data.skinName
      === "RoleExchangtemSkin") {
    const top = list.items[0] ?? null;
    // 顶层无宿主项节点, 按 id 直赋
    const view = data.itemView;
    stats.exchangeItems++;
    const slot = byId("item");
    if (slot && view.slot) {
      setImage(childOf(slot, "bg"), view.slot.bgSource);
      setImage(childOf(slot, "icon"),
        view.slot.iconSource);
      setVisible(childOf(slot, "count"),
        view.slot.countVisible);
      setVisible(childOf(slot, "bestEquip"), false);
      setVisible(childOf(slot, "starLabel"), false);
    }
    setLabel(byId("txt_desc1"), view.desc1Text,
      { textFlow: view.desc1 });
    setLabel(byId("txt_desc2"), view.desc2Text,
      { textFlow: view.desc2 });
    setLabel(byId("txt_desc3"), view.desc3Text,
      { textFlow: view.desc3 });
    const btn = byId("btn_exchange");
    if (btn) setLabel(childOf(btn, "labelDisplay"),
      view.btnLabel);
    void top;
  }
  // 主窗标题进 UIViewFrame txt_name
  if (data.title) {
    const frame = byId("dragDropUI");
    setLabel(childOf(frame, "txt_name"), data.title);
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
      visible: item.visible, state: p.state ?? null,
      branch: data.branch, title: data.title,
      closed: data.closed,
      listCount: data.listItems?.length ?? null };
    if (item.tag === "Button" && p.text != null)
      setLabel(childOf(item, "labelDisplay"), p.text);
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
        const hostPath = p.slice(0, at);
        if (byPath.has(hostPath)) return hostPath;
        p = hostPath;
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
