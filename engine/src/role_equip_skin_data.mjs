// role/equip 目录剩余两皮肤 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百五十六步):
// RoleAttrItemSkin + StateSkin
// (web/role/equip 目录其余皮肤 AttrSkin/
// EquipSkin/RoleStateItemSkin 等此前 role 步
// 已覆盖, 本步收官该目录; 本体角色属性行 +
// 状态面板, 无新协议)。
// 盘点: EXML 共 615, 类名未在现有 src/tools/
// slice/test/README 提及者本步前 203 (含
// allPlatformFuli 渠道 64 只登记不推进,
// 提及法高估剩余), 本步后 201
// (role/equip 2->0)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName/itemRendererSkinName 精确
// 引用, 不含自身 class):
// - RoleAttrItemSkin (232x28, EXML 引用 0/
//   JS skinName 2, 双宿主同皮): 底图
//   role_sx_bg2 scale9 116,11,5,7 x105.68y3
//   宽120, txt_name 皮肤默认「药品回复率:」
//   x1y5 size18 色 0xE0AE75, txt_value 默认
//   「1000」x110y5 色 0xc3af98 (默认文为
//   残留样本, dataChanged 全覆盖)。
//   宿主一 app.RoleAttrItemView extends
//   eui.ItemRenderer (AttrView 与
//   OtherPlayerAttrView 的 attrList 实际
//   itemRenderer 都是它): touchEnabled=false
//   /touchChildren=true; childrenCreated
//   移动端 (KdbLz.qOtrbE.iFbP) 绑 TOUCH_TAP
//   ->onOver, 桌面绑 MOUSE_OUT/OVER->onOver;
//   dataChanged: visible=(data!=null), data
//   真才 txt_name=attr_name (无冒号, 冒号在
//   HumanAttrConfig attrName 外由行值格式
//   带) /txt_value=attr_value/func=data.func;
//   onOver: MOUSE_OUT 关 tips, 否则 data&&
//   attrConfigVo 才 LJzNt TIPS_SKILL_DESC
//   传 {desc} 对象; onClickHandler:
//   func&&func(data.attr_explain) (data 空
//   先读 attr_explain 抛错), 但本宿主
//   addListener/removeListener 均为空函数,
//   onClickHandler 从未绑定 (滚动容器
//   onScrollerChange/End 调 add/remove
//   Listener 全为 no-op, func 恒死);
//   destroy 按移动/桌面解绑 onOver + Naoc。
//   宿主二 app.OtherPlayerAttrtemView extends
//   eui.ItemRenderer (拼写 Attrtem 照录):
//   全仓只有定义+reflect, 无任何
//   itemRenderer 引用 (OtherPlayerAttrView
//   用的也是 RoleAttrItemView), 为死宿主;
//   与宿主一差异照录: childrenCreated 不分
//   移动/桌面恒绑 MOUSE_OUT/OVER,
//   dataChanged txt_name=attr_name+「：」
//   (全角冒号), onOver tips 传 n.desc 原始
//   字符串 (非 {desc} 对象),
//   add/removeListener 真绑/解 TOUCH_TAP
//   ->onClickHandler。两宿主 dataChanged
//   txt_name 缺失先抛错 txt_value 不到达。
// - StateSkin (194x573, 宿主 app.StateView
//   extends BaseView, EXML 引用 0/JS
//   skinName 1): attrGroup 内底图
//   role_zt_bg scale9 8,8,50,50 191x573,
//   scroller 186x526 x3y41 scrollPolicyH
//   off, list 356x200 x169y134 (位置尺寸
//   与 scroller 不对齐照录)
//   itemRendererSkinName=RoleStateItemSkin
//   (198x23, role 步已覆盖其行逻辑),
//   btn_close ButtonCloseSkin x163y1.9;
//   EXML 注释内还有一整套旧 scroller/list/
//   VSlider 死标记不渲染。StateView 全仓
//   只有定义+reflect, 无实例化/注册
//   (角色状态实际走 AttrView 内嵌
//   stateList, role 步已建模), 为死宿主
//   但赋值逻辑完整照录: 构造 dataAry=[]/
//   _itemArrayCollection=new; childrenCreated
//   ->init: list.itemRenderer=
//   RoleStateItemView (覆盖 EXML
//   itemRendererSkinName), _itemArray
//   Collection 重新 new (构造那份弃用),
//   list.dataProvider=collection,
//   refreshData(), vKruVZ(btn_close,onClose)
//   (btn_close 缺失则 refreshData 已赋行后
//   抛错, MouseScroller.bind 不到达),
//   MouseScroller.bind(scroller)。
//   refreshData: 遍历 CrmPU.stateName
//   18 项 (0..17), getStateValueByIndex
//   (propSet,i) 真值才入行 (attr_name=
//   GetStateName(i)=stateName[i] 富文本原样,
//   attr_value=值, attr_explain="",
//   CrmPU.stateArr{i} 存在才 attrConfigVo=
//   {name,desc}, 仅 2/11/14/15/16/17 有);
//   值口径同 role 步: 0等级/1当前经验/
//   2升级经验差/3转生 (等级<50 返回
//   undefined 整行跳过)/4本服编号
//   serverAlias/5开服时间「: N天」
//   (冒号在富文本段内)/6金币/7绑定金币/
//   8元宝/9银两/10战令币 (MPDpiB 货币
//   格式化)/11交易额度 (editionConf 缺失
//   undefined 跳过, Button 真给额度值,
//   假给 language_Common_53「无限制」)/
//   12飞鞋/13喇叭 case 空跳过/14PK值/
//   15活跃度 case 空跳过/16复活加速原始
//   值/17次元钥匙; case18 行会等级因
//   stateName 只有 18 项永不达。
//   setData->creatItem: dataAry 清空逐项
//   push 后 replaceAll。onClose 只
//   sendEvent(ROLE_ATTR_CLOSE) 无参不自关
//   (AttrView 的 btn_close 带 !0 参不同)。
//   $onClose: super 先行, 逐个 removeChild
//   +行 destroy, collection.removeAll 后
//   置 null (此后再 refreshData/setData
//   replaceAll 读 null 抛错, dataAry 已填),
//   MouseScroller.unbind(scroller),
//   Naoc(attrGroup); list 缺失则 super 后
//   抛错后项不到达。
//   行宿主 RoleStateItemView.dataChanged
//   (role 步已述, 本层为 StateSkin 列表
//   复用同口径): visible=(data!=null);
//   attr_name=="复活加速" 特判: 名/值
//   textFlow 蓝 0x3794fb, 值不读 attr_value
//   而重算 getResurrection: -1「永久」/
//   0「0时」/>0 倒计时 (formatMiniDateTime
//   与服务器时间未核, pending 显形不冒充);
//   否则 txt_name/txt_value textFlow=qYVI
//   (attr_name/attr_value)。onOver tips
//   传 {desc:「【name】desc」}。
// 真实配置 (check 注入不入仓):
// HumanAttrConfig 31 行 (首行体力值
// attrID5, 物攻行带 tips), editionConf
// Button=0 故交易额度行恒「无限制」。
// 未核清: qYVI 分段语法、MPDpiB 大数
// 格式化、MouseScroller/vKruVZ/Naoc 内层、
// 复活加速 >0 倒计时格式、serverAlias
// 来源、StateView 死宿主是否有动态字符串
// 实例化路径 (静态搜索无)。
import { resolveSource } from "./exml.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";
import { ROLE_STATE_NAMES }
  from "./role_skin_data.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

// CrmPU.stateArr{i} 仅此六项有定义
export const ROLE_EQUIP_STATE_ARR = {
  2: ["升级经验", "升到下一级所需剩余经验"],
  11: ["交易额度",
    "支付元宝(寄售行、自由交易)需要消耗额度，橙卡及以上会员不消耗交易额度。充值可提升交易额度"],
  14: ["PK值",
    "恶意PK触犯谋杀罪会增加PK值，PK值达到100会受到红名惩罚"],
  15: ["活跃",
    "游戏内参与副本、活动、击败BOSS等可提升活跃度"],
  16: ["复活加速",
    "特权剩余的时间。使用特权卡可提升时间，橙星会员享永久特权。特权期间所有场景复活时间减半(原服从10秒降为5秒，跨服从12秒降为6秒)"],
  17: ["次元钥匙",
    "开启跨服次元宝箱时消耗的道具。开服2天起每天可获得3枚，也可以使用道具获得，合服时会按开服天数差额补偿"],
};
// 合成样本 (结构仿真实 propSet, 非真实数据)
export const ROLE_EQUIP_SAMPLE_STATE = {
  level: 80, exp: 123456, levelUpExp: 200000,
  zsLevel: 5, serverAlias: "合成服", openDay: 30,
  coin: 100000, bindCoin: 20000, yuanbao: 3000,
  bindYb: 400, warNumber: 50, tradeQuota: 999,
  editionButton: 0, flyshoes: 123, pkValue: 0,
  resurrection: -1, dimensionKey: 3,
};
export const ROLE_EQUIP_SAMPLE_ATTR = {
  attr_name: "合成物攻", attr_value: "100-200",
  attr_explain: "",
  attrConfigVo: { name: "", desc: "合成说明" },
};

export const ROLE_EQUIP_SKINS = {
  StateSkin: S(194, 573,
    "app.StateView", 0, 1, {
      attrGroup: P(),
      scroller: P(),
      list: P(),
      btn_close: P(null, ""),
    }),
  RoleAttrItemSkin: S(232, 28,
    "app.RoleAttrItemView", 0, 2, {
      txt_name: P(null, "药品回复率:"),
      txt_value: P(null, "1000"),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(ROLE_EQUIP_SKINS))
  WANT[name] = Object.keys(meta.parts);

// getStateValueByIndex 逐 case (undefined=跳行)
function stateValueByIndex(i, p) {
  const grey = (v) => `|C:0xa6937c&T:: ${v}|`;
  const green = (v) => `|C:0x00ab08&T:: ${v}|`;
  const blue = (v) => `|C:0x3794fb&T:: ${v}|`;
  switch (i) {
    case 0: return grey(p.level);
    case 1: return grey(p.exp);
    case 2: return grey(p.levelUpExp - p.exp);
    case 3: return p.level >= 50
      ? grey(p.zsLevel) : undefined;
    case 4: return grey(p.serverAlias);
    case 5: return `|C:0xa6937c&T:: ${p.openDay}天|`;
    case 6: return green(p.coin);
    case 7: return green(p.bindCoin);
    case 8: return green(p.yuanbao);
    case 9: return green(p.bindYb);
    case 10: return green(p.warNumber);
    case 11:
      if (p.editionConfMissing) return undefined;
      return green(p.editionButton
        ? p.tradeQuota : "无限制");
    case 12: return blue(p.flyshoes);
    case 13: return undefined; // 喇叭 case 空
    case 14: return blue(p.pkValue);
    case 15: return undefined; // 活跃度 case 空
    case 16: return blue(p.resurrection);
    case 17: return blue(p.dimensionKey);
    default: return undefined; // 18 永不达
  }
}

// StateView.refreshData 行集
function buildStateEntries(p) {
  const rows = [];
  for (let i = 0; i < ROLE_STATE_NAMES.length; i++) {
    const v = stateValueByIndex(i, p);
    if (!v) continue;
    const row = {
      idx: i,
      attr_name: ROLE_STATE_NAMES[i],
      attr_value: v,
      attr_explain: "",
    };
    const arr = ROLE_EQUIP_STATE_ARR[i];
    if (arr) row.attrConfigVo =
      { name: arr[0], desc: arr[1] };
    rows.push(row);
  }
  return rows;
}

// RoleStateItemView.dataChanged 派生
function stateItemView(entry, p, pend) {
  const v = {
    kind: "roleEquipStateItem",
    entry: entry ?? null,
    visible: entry != null,
    branch: "empty",
    nameFlow: null, nameText: null,
    valueFlow: null, valueText: null,
  };
  if (!entry) return v;
  if (entry.attr_name === "复活加速") {
    v.branch = "resurrection";
    v.nameFlow = "|C:0x3794fb&T:复活加速 |";
    v.nameText = ruleRichSegments(v.nameFlow).text;
    const r = p.resurrection;
    if (r === -1 || r === 0) {
      v.valueFlow = "|C:0x3794fb&T:: "
        + (r === -1 ? "永久" : "0时") + "|";
      v.valueText = ruleRichSegments(v.valueFlow).text;
    } else {
      // >0 倒计时 formatMiniDateTime 未核
      pend("resurrectionCountdown");
    }
    return v;
  }
  v.branch = "normal";
  v.nameFlow = entry.attr_name;
  v.nameText = ruleRichSegments(entry.attr_name).text;
  v.valueFlow = entry.attr_value;
  v.valueText = ruleRichSegments(entry.attr_value).text;
  pend("qYVIParseDetail");
  return v;
}

export function roleEquipSkinData({
  skin = "StateSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = ROLE_EQUIP_SKINS[skin]
    ?? ROLE_EQUIP_SKINS.StateSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true, closed: false,
    listItems: null, entries: null, itemView: null,
    collectionNull: false, funcBound: false,
    tips: null,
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
  const stateParams = {
    ...ROLE_EQUIP_SAMPLE_STATE, ...params };
  const other = st.host
    === "app.OtherPlayerAttrtemView";
  const creatItem = (entries) => {
    st.entries = entries;
    if (st.collectionNull) {
      throwAt("creatItem:replaceAll");
      return false;
    }
    st.listItems = entries.map(
      (e) => stateItemView(e, stateParams, pend));
    mark("list");
    return true;
  };
  const refreshData = () => {
    if (params.noPlayer) {
      throwAt("refreshData:propSet");
      return false;
    }
    return creatItem(buildStateEntries(stateParams));
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "childrenCreated"
      && skin === "StateSkin") {
    st.branch = "StateView.init";
    if (!setPart("list",
        { state: "RoleStateItemView" })) {
      throwAt("init:list");
    } else if (!refreshData()) {
      // refreshData 抛错, 绑钮/bind 不到达
    } else if (!setPart("btn_close",
        { state: "bound" })) {
      throwAt("init:btn_close");
    } else if (!setPart("scroller",
        { state: "MouseScroller.bind" })) {
      throwAt("init:scroller");
    } else {
      mark("attrGroup");
      eff("MouseScroller.bind透出");
    }
  } else if (event === "refreshData") {
    st.branch = "StateView.refreshData";
    refreshData();
  } else if (event === "setData") {
    st.branch = "StateView.setData";
    creatItem(params.entries ?? []);
  } else if (event === "onClose") {
    st.branch = "StateView.onClose";
    eff("sendEvent:ROLE_ATTR_CLOSE无参透出");
  } else if (event === "$onClose") {
    st.branch = "StateView.$onClose";
    eff("super.$onClose透出");
    if (!part("list")) {
      throwAt("$onClose:list");
    } else {
      st.listItems = [];
      st.collectionNull = true;
      eff("removeAll/MouseScroller.unbind/Naoc透出");
      st.closed = true;
    }
  } else if (event === "childrenCreated") {
    st.branch = other
      ? "OtherPlayerAttrtemView.childrenCreated"
      : "RoleAttrItemView.childrenCreated";
    eff(other
      ? "bind:MOUSE_OUT/OVER恒定透出"
      : params.mobile
        ? "bind:TOUCH_TAP->onOver透出"
        : "bind:MOUSE_OUT/OVER透出");
  } else if (event === "dataChanged") {
    st.branch = other
      ? "OtherPlayerAttrtemView.dataChanged"
      : "RoleAttrItemView.dataChanged";
    const data = params.data === undefined
      ? ROLE_EQUIP_SAMPLE_ATTR : params.data;
    st.hostVisible = data != null;
    st.itemView = data ? {
      kind: "roleEquipAttrItem",
      entry: data, visible: true,
      nameText: other
        ? data.attr_name + "：" : data.attr_name,
      valueText: data.attr_value,
      hasFunc: !!data.func,
    } : { kind: "roleEquipAttrItem", entry: null,
      visible: false, nameText: null,
      valueText: null, hasFunc: false };
    if (data) {
      if (!setPart("txt_name",
          { text: st.itemView.nameText })) {
        throwAt("dataChanged:txt_name");
      } else if (!setPart("txt_value",
          { text: st.itemView.valueText })) {
        throwAt("dataChanged:txt_value");
      } else {
        st.funcBound = !!data.func;
      }
    }
  } else if (event === "onOver") {
    st.branch = other
      ? "OtherPlayerAttrtemView.onOver"
      : "RoleAttrItemView.onOver";
    const data = params.data ?? null;
    if (params.mouseOut) {
      eff("closeTips透出");
      st.tips = null;
    } else if (data && data.attrConfigVo) {
      // 死宿主传原始字符串, 活宿主传 {desc}
      st.tips = other ? data.attrConfigVo.desc
        : { desc: data.attrConfigVo.desc };
      eff("LJzNt:TIPS_SKILL_DESC透出");
    }
  } else if (event === "onOverState") {
    st.branch = "RoleStateItemView.onOver";
    const data = params.data ?? null;
    if (params.mouseOut) {
      eff("closeTips透出");
      st.tips = null;
    } else if (data && data.attrConfigVo) {
      st.tips = { desc: "【" + data.attrConfigVo.name
        + "】" + data.attrConfigVo.desc };
      eff("LJzNt:TIPS_SKILL_DESC透出");
    }
  } else if (event === "onClickHandler") {
    st.branch = other
      ? "OtherPlayerAttrtemView.onClickHandler"
      : "RoleAttrItemView.onClickHandler";
    const data = params.data ?? null;
    if (!data) throwAt("onClickHandler:data");
    else if (data.func)
      eff(`func:${data.attr_explain}透出`);
  } else if (event === "addListener"
      || event === "removeListener") {
    st.branch = (other
      ? "OtherPlayerAttrtemView."
      : "RoleAttrItemView.") + event;
    eff(other
      ? `${event}:TOUCH_TAP透出`
      : `${event}:空函数no-op透出`);
  } else if (event === "destroy") {
    st.branch = "RoleAttrItemView.destroy";
    eff("unbind/Naoc透出");
    st.closed = true;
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

export function roleEquipListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List" || !data?.listItems)
      return null;
    if (info.attrs?.id !== "list"
        && info.itemRendererSkinName
          !== "RoleStateItemSkin")
      return null;
    return data.listItems.map((view) => ({
      skinName: "RoleStateItemSkin",
      data: view,
    }));
  };
}

export function roleEquipSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyRoleEquipSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [], stateItems: 0, attrItems: 0,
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

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data
        && i.data.kind === "roleEquipStateItem")) {
    stats.stateItems++;
    setVisible(r, r.data.visible,
      { idx: r.data.entry?.idx ?? null,
        branch: r.data.branch });
    setLabel(childOf(r, "txt_name"), r.data.nameText,
      { textFlow: r.data.nameFlow });
    setLabel(childOf(r, "txt_value"), r.data.valueText,
      { textFlow: r.data.valueFlow });
  }
  // 属性行皮肤单独展开时部件在顶层
  if (data.itemView && data.skinName
      === "RoleAttrItemSkin") {
    stats.attrItems++;
    setLabel(byId("txt_name"), data.itemView.nameText);
    setLabel(byId("txt_value"),
      data.itemView.valueText);
  }

  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image")
      setImage(item, p.source);
    if (p.text != null && item.label
        && !(data.skinName === "RoleAttrItemSkin"
          && data.itemView))
      item.label = { ...item.label, text: p.text };
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      textFlow: p.textFlow ?? null,
      visible: item.visible, state: p.state ?? null,
      branch: data.branch, host: data.host,
      closed: data.closed,
      listCount: data.listItems?.length ?? null };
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
