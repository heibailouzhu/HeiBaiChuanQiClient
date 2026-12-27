// 时装面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第二十八步, 角色子面板第三个,
// 仿 strengthen/title/role/shop_skin_data.mjs
// 范式): 把 FashionStore 已拥有 +
// FashionattributeConfig/FashionupgradeConfig
// 配置 + 余额查询按旧 view 赋值规则喂给
// FashionSkin 绘制清单; tabBar/list/list_cost
// 的 itemRenderer 旧在 initView 代码里指定
// (NewTabBarItemRenderer2/FashionNewItemRender/
// FourImagesCostItem), 本层 listItemsFor 以
// entry.skinName 展开对应皮肤
// (CommonTarBtnItemSkin3/FashionNewListItem/
// FourImagesCostItemSkin); 属性子视图
// FashionAtrrView 旧代码创建 addChild 进
// fashionAtrrGroup (FashionAttrSkin), 本层
// apply 时按该皮肤子节点合成绘制项。
// 规则核旧 main.min.js 原文件 FashionNewView
// (活路径 initView/setTabArray/setOpenIndex/
// setCurFashionCost/updateCurInfo, 角色页签
// FASHION 挂此 view) / FashionNewItemRender.
// dataChanged / FashionAtrrView.setAttr·
// creatItem·creatItem2 / FashionAttrItemRender /
// NewTabBarItemRenderer2.dataChanged·refresh /
// rTRv.getFashionRedPoint / ZAJw.isRedDot
// (每条余额>=count, 空恒 1, 同 strengthen
// costAffordable) / FourImagesCostItem (同
// 强化层) / AttributeData.getItemAttStrByType
// (参数 1/false/true, 色 0xE0AE75/0xcbc2b2,
// 复用 title 层 titleAttrLine 并换值色;
// p 只拷 {type,value} 丢 value2) / CrmPU
// 语言串 (Omission_txt36「展 示」/txt37
// 「不展示」、Common_1「级」、System72
// 「激活后属性加成」/73「下一级属性加成」/
// 74「当前属性加成」、Tips98「当前时装已达
// 满级！」):
// - 页签 setTabArray: FashionattributeConfig
//   整数键升序逐 type 一项, tabImg/tabType 取
//   该 type 首个 tabImg 真值的行 (真实表
//   type1=sz_tab_t2/type2=sz_tab_t1 互换照录,
//   type3=sz_tab_t3), 全无 tabImg 时
//   tabImg=""/tabType=0; isMy 恒 1。页签红点
//   refresh: isMy && getFashionRedPoint
//   (tabType)——按 tabType 查表而非页签键,
//   逐行: 已拥有且下一级行在取 isRedDot
//   (下一级 consume), 已拥有满级不重置 i
//   (沿用上一行结果, 怪癖照录), 未拥有取
//   isRedDot(激活 consume); 任一 1 即红。
//   余额未知 isRedDot 透出 null, 红点隐+
//   redUnknown 计数不冒充。
// - 初始页签/选中: openId>0 时 initView 扫
//   配置定 _curIndex=type 键-1 (未找到保持
//   0), setOpenIndex 内 lastSelected 先复位
//   0, 逐行 id==openId 记下标, 已拥有
//   state==1 记 dressState=1 且 openId 为假
//   时 lastSelected 随佩戴行走 (多行佩戴取
//   最后一行); selectedIndex 参数模拟
//   onItemTap 点击后选中 (wearState 只在
//   选中行, effect 框显)。tabIndex 参数
//   模拟 onTabTouch 切页 (此时 openId 不再
//   参与, 同旧 setOpenIndex(idx) 无第二参)。
// - 列表项 FashionNewItemRender: effect.
//   visible=wearState==1, sign.visible=
//   dressState==1 (佩戴角标 sz_chuandai),
//   txtName=name (真实表无富文本标记),
//   icon.source=con+"", Lv 文本 Lv 真时
//   Lv+"级" 否则 ""; 红点 isMy 时: Lv 真查
//   upgrade[id][Lv+1] 在才 isRedDot(其
//   consume) 满级隐, Lv 假 isRedDot(激活
//   consume)。upgrade 缺该 id 且 Lv 真旧
//   解引用抛错, 本层 missingConf 计数红点
//   隐。quality_0 底图皮肤默认不赋值。
// - setCurFashionCost: list_cost 先显,
//   btn_activat/lvGrp/btn_wear/lvRed 先隐。
//   选中已拥有: activationRed 隐, lvGrp+
//   btn_wear 显, btn_wear.label=state==0?
//   「展 示」:「不展示」 (state 非 0/1 也
//   「不展示」照录), 下一级行在 lvRed=
//   isRedDot(其 consume)+list_cost 喂其
//   consume, 满级 list_cost 隐 (消耗空)。
//   选中未拥有: btn_activat 显,
//   activationRed=isRedDot(激活 consume),
//   list_cost 喂激活 consume。无选中
//   (该 type 无配置行, setOpenIndex 整段
//   跳过) 保持皮肤默认: 四按钮/红点隐、
//   list_cost 显而空、属性子视图 init 态
//   全隐。txt_max/txt_get 活路径从不赋值
//   (皮肤隐/空照旧, unassigned 显形)。
// - 属性 FashionAtrrView.setAttr(id, lv, 1,
//   type==3?1:0): txt_desc 文案套装/普通
//   两版 (见下常量); lv>0: txt_cur_desc
//   「当前属性加成」显、txt_next_desc
//   「下一级属性加成」显、txt_desc 隐;
//   lv==0: txt_cur_desc「激活后属性加成」
//   橙 0xff7700 显、txt_next_desc 隐、
//   txt_desc 显。当前行 upgrade[id][lv]
//   缺失时只剩上述标题显隐、双列表隐。
//   当前行在: 当前属性行逐条文案 (空串
//   过滤); lv>0 且下一级行在: 下一级行
//   同式, 其 attribute 空数组时
//   txt_next_desc 隐 (怪癖), attribute
//   非空但文案全被过滤时 txt_next_desc
//   保持显而 list_next 隐 (怪癖); lv>0
//   满级: txt_next_desc 改「当前时装已达
//   满级！」显 (creatItem2 空表比对
//   text==Tips98 富文本串恒假不隐, 照录)。
//   creatItem 当前行空: list_cur 隐、
//   txt_cur_desc 隐、txt_desc 一并隐
//   (lv==0 时说明文案被吞, 怪癖照录)。
// - 消耗项 FourImagesCostItem 同强化层:
//   txtCost=overLengthChange(余额)+"/"+
//   overLengthChange(count), 余额 MPDpiB
//   分发调用方 balanceFor 注入未知记 0+
//   balanceKnown=false, 色够 0x28ee01/
//   不够 0xe50000 尾 0xe0ae75, iconGoods=
//   convertItemIcon (type0 StdItems icon,
//   其余 NumericalIcon[type].icon), 缺行
//   missingConf 计数不赋图。
// 副作用不复刻 (交互层): initView 发 51/1、
// 激活/佩戴/升级按钮发 51/3·2·4、页签/列表
// 点击、attack/await/walk/run 动作按钮与
// btn_inverse/btn_along 转向、bodyContainer
// 人物模型 (setDisplay 换装预览) 与特效帧,
// 覆盖层只读赋值不改 Store 不发包, 模型/
// 动作按钮 unassigned 计数显形。旧死代码
// 不复刻: OtherPlayerNewFashionView (他人
// 时装, 非本面板) 与 FashionListItemSkin/
// FashionListItem 一代皮肤 (活路径列表
// 渲染器为 FashionNewItemRender+
// FashionNewListItem), 只在头注标注。
// 未核/不赋值: 人物模型与动作、RedDotControl
// 红点控件内部帧 (只赋 visible)、
// Btn17-20Skin 动作按钮 label (皮肤空照旧)、
// scroller 横向滚动偏移 (setScrollerH 公式
// 属布局层未模拟)。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数。
import { resolveSource } from "./exml.mjs";
import { titleAttrLine } from "./title_skin_data.mjs";
import { costAffordable, } from "./strengthen.mjs";
import { strengthenOverLength }
  from "./strengthen_skin_data.mjs";

export const FASHION_DESC_NORMAL =
  "时装激活后无需展示也可享永久属性加成！";
export const FASHION_DESC_SUIT =
  "套装展示后将覆盖原来的衣服和武器时装，"
  + "套装激活后无需展示也可享永久属性加成！";
const COST_GREEN = "0x28ee01";
const COST_LACK = "0xe50000";
const COST_TAIL = "0xe0ae75";
const ATTR_VALUE_COLOR = "0xcbc2b2";

// 属性行文案: title 层同参数组合, 值色换
// 0xcbc2b2 (旧 setAttr 传参), value2 已被
// 旧 p 拷贝丢弃故恒 0
function attrLines(attribute) {
  const all = (attribute ?? []).map((a) => ({
    type: a.type, value: a.value }));
  return all.map((a) => {
    const line = titleAttrLine(a, all);
    if (!line) return null;
    return { ...line, segments: line.segments.map(
      (s) => s.color === "0x28ee01"
        ? { ...s, color: ATTR_VALUE_COLOR } : s) };
  }).filter(Boolean);
}

function costItemFor(cost, ctx) {
  const rawHave = ctx.balanceFor
    ? ctx.balanceFor(cost.type, cost.id) : null;
  const haveKnown = rawHave != null;
  const have = haveKnown ? rawHave : 0;
  const enough = have >= cost.count;
  const icon = ctx.tables?.costNameIcon(
    cost.type, cost.id)?.icon ?? null;
  const haveText = strengthenOverLength(have);
  const needText = strengthenOverLength(cost.count);
  return {
    kind: "fashionCost", type: cost.type,
    id: cost.id, count: cost.count, have,
    haveKnown, enough,
    text: `${haveText}/${needText}`,
    segments: [
      { text: haveText,
        color: enough ? COST_GREEN : COST_LACK },
      { text: `/${needText}`, color: COST_TAIL }],
    iconSource: icon == null ? null : `${icon}`,
    missingConf: icon == null,
  };
}

// store: FashionStore 形 (dic Map/loaded);
// tables: ConfigTables 形 (fashionTypes/
// fashionRowsByType/fashionUpgradeRow/
// costNameIcon); balanceFor(type,id)->余额
// |null (旧 MPDpiB); tabIndex 切页下标
// (缺省 null 走 openId/0 初始); openId
// 打开指定时装; selectedIndex 点击后选中
export function fashionSkinData({
  store = null, tables = null, balanceFor = null,
  tabIndex = null, openId = 0, selectedIndex = null,
} = {}) {
  const owned = new Map();
  if (store?.dic) {
    for (const e of store.dic.values())
      if (e != null) owned.set(e.id, e);
  }
  const types = tables?.fashionTypes?.() ?? [];
  let redUnknown = 0;
  const redDot = (consume) => {
    const v = costAffordable(consume, balanceFor);
    if (v == null) { redUnknown++; return false; }
    return v === 1;
  };
  // 页签 (旧 setTabArray + refresh 红点)
  const tabs = types.map((type, i) => {
    const rows = tables.fashionRowsByType(type);
    const first = rows.find((r) => r.tabImg);
    const tabType = first?.type ?? 0;
    // getFashionRedPoint(tabType): 满级已拥有
    // 不重置 i 沿用上一行 (怪癖)
    let red = 0;
    for (const row of tables.fashionRowsByType(tabType)) {
      const entry = owned.get(row.id);
      if (entry) {
        const next = tables.fashionUpgradeRow(
          row.id, entry.lv + 1);
        if (next) red = costAffordable(
          next.consume, balanceFor);
      } else {
        red = costAffordable(row.consume, balanceFor);
      }
      if (red === 1) break;
    }
    if (red == null) redUnknown++;
    return {
      kind: "fashionTab", index: i, type,
      tabType, tabImg: first?.tabImg ?? "",
      isMy: 1, redVisible: red === 1,
      redKnown: red != null,
    };
  });
  // 初始页签 (旧 initView openId 扫描)
  let curIndex = 0;
  if (tabIndex != null) curIndex = tabIndex;
  else if (openId > 0) {
    for (const type of types) {
      if (tables.fashionRowsByType(type)
          .some((r) => r.id === openId)) {
        curIndex = type - 1;
        break;
      }
    }
  }
  const curType = curIndex + 1;
  const rows = tables?.fashionRowsByType(curType) ?? [];
  const effOpenId = tabIndex != null ? 0 : openId;
  let lastSelected = 0;
  const items = rows.map((row, i) => {
    const entry = owned.get(row.id) ?? null;
    if (row.id === effOpenId) lastSelected = i;
    let dressState = 0;
    if (entry && entry.state === 1) {
      dressState = 1;
      if (!effOpenId) lastSelected = i;
    }
    return { row, entry, dressState };
  });
  if (selectedIndex != null
      && selectedIndex >= 0
      && selectedIndex < items.length)
    lastSelected = selectedIndex;
  let missingConf = 0;
  const listItems = items.map(({ row, entry, dressState }, i) => {
    const lv = entry?.lv ?? 0;
    let redVisible = false;
    if (lv) {
      const next = tables.fashionUpgradeRow(row.id, lv + 1);
      if (!next && !tables.fashionUpgradeRow(row.id, lv)
          && tables.fashionMaxLv?.(row.id) == null)
        missingConf++;
      if (next) redVisible = redDot(next.consume);
    } else {
      redVisible = redDot(row.consume);
    }
    return {
      kind: "fashionItem", index: i, id: row.id,
      type: row.type ?? curType, name: row.name ?? "",
      iconSource: `${row.con ?? ""}`,
      lv, lvText: lv ? `${lv}级` : "",
      owned: !!entry, state: entry?.state ?? null,
      wearState: i === lastSelected && items.length ? 1 : 0,
      dressState,
      effectVisible: i === lastSelected && items.length > 0,
      signVisible: dressState === 1,
      redVisible, isMy: 1,
    };
  });
  const cur = items.length ? items[lastSelected] : null;
  const data = {
    loaded: !!store?.loaded,
    tabIndex: curIndex, curType, openId: effOpenId,
    tabs, items: listItems,
    selectedIndex: items.length ? lastSelected : null,
    selectedId: cur?.row.id ?? null,
    ownedCount: owned.size,
    // setCurFashionCost 显隐 (无选中=皮肤默认)
    btnActivatVisible: false, btnWearVisible: false,
    btnWearLabel: null, lvGrpVisible: false,
    lvRedVisible: false, activationRedVisible: false,
    listCostVisible: true, costs: [],
    attr: null, missingConf, redUnknown,
    balanceUnknown: 0, unassigned: 0,
  };
  if (!cur) {
    // 属性子视图 init 态全隐
    data.attr = {
      id: null, lv: null, suit: false,
      descText: FASHION_DESC_NORMAL,
      descVisible: false, curDescText: null,
      curDescVisible: false, curDescColor: null,
      nextDescText: null, nextDescVisible: false,
      nextDescColor: null, curLines: [], nextLines: [],
      listCurVisible: false, listNextVisible: false,
      curRowExists: null, nextRowExists: null,
    };
    data.unassigned = 2; // txt_max/txt_get
    return data;
  }
  const { row, entry } = cur;
  let consume = null;
  let attrLv = 0;
  if (entry) {
    data.lvGrpVisible = true;
    data.btnWearVisible = true;
    data.btnWearLabel = entry.state === 0
      ? "展 示" : "不展示";
    attrLv = entry.lv;
    const next = tables.fashionUpgradeRow(
      row.id, entry.lv + 1);
    if (next) {
      data.lvRedVisible = redDot(next.consume);
      consume = next.consume ?? [];
    } else {
      data.listCostVisible = false;
    }
  } else {
    data.btnActivatVisible = true;
    data.activationRedVisible = redDot(row.consume);
    consume = row.consume ?? [];
  }
  if (consume) {
    const ctx = { tables, balanceFor };
    data.costs = consume.map((c) => costItemFor(c, ctx));
    data.missingConf += data.costs.filter(
      (c) => c.missingConf).length;
    data.balanceUnknown = data.costs.filter(
      (c) => !c.haveKnown).length;
  }
  // FashionAtrrView.setAttr(row.id, attrLv, 1,
  // row.type==3?1:0)
  const suit = row.type === 3;
  const attr = {
    id: row.id, lv: attrLv, suit,
    descText: suit ? FASHION_DESC_SUIT
      : FASHION_DESC_NORMAL,
    descVisible: false, curDescText: null,
    curDescVisible: false, curDescColor: null,
    nextDescText: null, nextDescVisible: false,
    nextDescColor: null, curLines: [], nextLines: [],
    listCurVisible: false, listNextVisible: false,
    curRowExists: null, nextRowExists: null,
  };
  if (attrLv > 0) {
    attr.curDescVisible = true;
    attr.curDescText = "当前属性加成";
    attr.curDescColor = "0xcbc2b1";
    attr.nextDescVisible = true;
    attr.nextDescText = "下一级属性加成";
    attr.nextDescColor = "0x28ee01";
    attr.descVisible = false;
  } else {
    attr.curDescVisible = true;
    attr.curDescText = "激活后属性加成";
    attr.curDescColor = "0xff7700";
    attr.nextDescVisible = false;
    attr.descVisible = true;
  }
  const curRow = tables.fashionUpgradeRow(row.id, attrLv);
  const nextRow = tables.fashionUpgradeRow(
    row.id, attrLv + 1);
  attr.curRowExists = !!curRow;
  attr.nextRowExists = !!nextRow;
  if (curRow) {
    attr.listCurVisible = true;
    attr.curLines = attrLines(curRow.attribute);
    if (!attr.descVisible) {
      if (nextRow) {
        attr.nextDescVisible = true;
        attr.listNextVisible = true;
        if (!(nextRow.attribute?.length))
          attr.nextDescVisible = false;
        attr.nextLines = attrLines(nextRow.attribute);
      } else {
        attr.nextDescText = "当前时装已达满级！";
        attr.nextDescColor = "0xff7700";
        attr.nextDescVisible = true;
      }
    }
    // creatItem: 当前行空吞标题与说明
    if (!attr.curLines.length) {
      attr.listCurVisible = false;
      attr.curDescVisible = false;
      attr.descVisible = false;
    } else {
      attr.listCurVisible = true;
      attr.curDescVisible = true;
    }
    // creatItem2: 下一级空隐列表, 标题除
    // Tips98 比对恒假外保持 setAttr 结果
    if (!attr.nextLines.length) {
      attr.listNextVisible = false;
    } else {
      attr.listNextVisible = true;
      attr.nextDescVisible = true;
    }
  }
  data.attr = attr;
  data.redUnknown = redUnknown;
  data.unassigned = 2; // txt_max/txt_get
  return data;
}

// 给 buildDrawList 的 listItemsFor: tabBar
// 喂页签, list 喂时装项, list_cost 喂消耗项
// (渲染器皮肤旧 initView 代码指定)
export function fashionListItemsFor(data) {
  return (info) => {
    if (info.tag === "TabBar"
        && info.attrs?.id === "tabBar")
      return (data?.tabs ?? []).map((d) => ({
        data: d, skinName: "CommonTarBtnItemSkin3" }));
    if (info.tag !== "List") return null;
    if (info.attrs?.id === "list")
      return (data?.items ?? []).map((d) => ({
        data: d, skinName: "FashionNewListItem" }));
    if (info.attrs?.id === "list_cost")
      return (data?.costs ?? []).map((d) => ({
        data: d, skinName: "FourImagesCostItemSkin" }));
    return null;
  };
}

export function fashionSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 页签 barText/红点、
// 列表项名/图标/Lv/选中框/佩戴角标/红点、
// 按钮显隐与 btn_wear label、消耗项, 并在
// fashionAtrrGroup 下合成 FashionAttrSkin
// 子树 (bg/三标题/当前·下一级属性行),
// 最后按父链重算 effectiveVisible。重复
// apply 同一清单会重复合成, 调用方每轮
// buildDrawList 后只 apply 一次。
export function applyFashionSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    tabItems: 0, fashionItems: 0, costItems: 0,
    attrItems: 0, synthImages: 0, synthLabels: 0,
    synthGroups: 0, sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    missingConf: data.missingConf ?? 0,
    redUnknown: data.redUnknown ?? 0,
    balanceUnknown: data.balanceUnknown ?? 0,
    loaded: data.loaded, tabIndex: data.tabIndex,
    selectedId: data.selectedId,
    btnActivatVisible: data.btnActivatVisible,
    btnWearVisible: data.btnWearVisible,
    lvGrpVisible: data.lvGrpVisible,
    listCostVisible: data.listCostVisible,
    unassigned: data.unassigned ?? 0,
    modelUnassigned: 1, actionBtnUnassigned: 6,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id
      && (i.path.startsWith(`${host.path}@`)
        || i.path.startsWith(`${host.path}/`))) ?? null;
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label) item.label = { ...item.label, text };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = { ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const imageOf = (source) => {
    if (resIndex) {
      const resolved = resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "") stats.sourceMissing++;
      return { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    }
    return { source, resolved: null, missing: null,
      sourceEmpty: source === "" };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    item.image = imageOf(source);
    item.runtimeData = { ...(item.runtimeData ?? {}),
      source };
  };

  // 展开项: 页签/时装/消耗
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "fashionTab") {
      stats.tabItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, tabType: d.tabType,
        selected: d.index === data.tabIndex };
      setImage(childOf(r, "barText"), d.tabImg);
      setVisible(childOf(r, "redDot"), d.redVisible);
    } else if (d.kind === "fashionItem") {
      stats.fashionItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        id: d.id, lv: d.lv, owned: d.owned,
        dressState: d.dressState,
        wearState: d.wearState };
      setLabel(childOf(r, "txtName"), d.name);
      setLabel(childOf(r, "Lv"), d.lvText);
      setImage(childOf(r, "icon"), d.iconSource);
      setVisible(childOf(r, "effect"), d.effectVisible);
      setVisible(childOf(r, "sign"), d.signVisible);
      setVisible(childOf(r, "redPoint"), d.redVisible);
    } else if (d.kind === "fashionCost") {
      stats.costItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, id: d.id, count: d.count,
        have: d.have, enough: d.enough,
        missingConf: d.missingConf };
      setLabel(childOf(r, "txtCost"), d.text,
        { segments: d.segments });
      if (d.iconSource != null)
        setImage(childOf(r, "iconGoods"), d.iconSource);
    }
  }
  // 按钮/红点控件显隐 (旧 setCurFashionCost)
  const btnActivat = byId("btn_activat");
  if (!btnActivat) stats.hostMissing.push("btn_activat");
  else setVisible(btnActivat, data.btnActivatVisible);
  const btnWear = byId("btn_wear");
  if (!btnWear) stats.hostMissing.push("btn_wear");
  else {
    setVisible(btnWear, data.btnWearVisible);
    if (data.btnWearLabel != null)
      setLabel(childOf(btnWear, "labelDisplay"),
        data.btnWearLabel);
  }
  const lvGrp = byId("lvGrp");
  if (!lvGrp) stats.hostMissing.push("lvGrp");
  else setVisible(lvGrp, data.lvGrpVisible);
  const lvRed = byId("lvRed");
  if (lvRed) setVisible(lvRed, data.lvRedVisible);
  const activationRed = byId("activationRed");
  if (activationRed)
    setVisible(activationRed, data.activationRedVisible);
  const listCost = byId("list_cost");
  if (!listCost) stats.hostMissing.push("list_cost");
  else setVisible(listCost, data.listCostVisible);
  // 从不赋值: txt_max/txt_get/模型/动作按钮
  for (const id of ["txt_max", "txt_get",
      "bodyContainer", "attack", "await", "walk",
      "run", "btn_inverse", "btn_along"]) {
    const item = byId(id);
    if (item) item.runtimeData = {
      ...(item.runtimeData ?? {}), unassigned: true };
  }
  // 属性子视图合成 (FashionAttrSkin 子节点
  // 坐标: attrGroup 1,0; bg 259.67x568;
  // txt_cur_desc 9,8; txt_next_desc 5,286;
  // txt_desc 17.31,282; scroller_cur 10,34
  // 239x243; scroller_next 10,317; 属性项
  // FashionAttrItemSkin 222x31 txt 4,4)
  const host = byId("fashionAtrrGroup");
  if (!host) stats.hostMissing.push("fashionAtrrGroup");
  else if (data.attr) {
    const a = data.attr;
    const ox = host.rect.x + 1, oy = host.rect.y;
    const synth = [];
    const mk = (parentPath, field, tag, visible,
        x, y, w, h, extra = {}) => ({
      path: `${parentPath}/${field}`, id: field,
      ns: host.ns, tag, depth: (host.depth ?? 0) + 1,
      rect: { x, y, width: w, height: h },
      visible, effectiveVisible: visible,
      sizeKnown: false, layoutPlaced: false,
      measured: null,
      renderable: tag !== "Group"
        && tag !== "ItemRenderer",
      attrs: {}, stateAttrs: {}, bindings: [],
      clip: host.clip ?? null,
      transform: { scaleX: null, scaleY: null,
        rotation: null, alpha: null },
      runtimeData: { ...extra.runtimeData },
    });
    const groupPath = `${host.path}/attrGroup`;
    synth.push(mk(host.path, "attrGroup", "Group",
      true, ox, oy, 258.33, 568,
      { runtimeData: { synth: "FashionAtrrView",
          id: a.id, lv: a.lv, suit: a.suit } }));
    stats.synthGroups++;
    const bg = mk(groupPath, "bg", "Image", true,
      ox, oy, 259.67, 568,
      { runtimeData: { synth: "FashionAttrSkin",
          source: "role_zt_bg",
          scale9Grid: "8,8,50,50" } });
    bg.image = imageOf("role_zt_bg");
    synth.push(bg); stats.synthImages++;
    const label = (id, text, x, y, color, visible) => {
      if (text == null) return;
      const item = mk(groupPath, id, "Label", visible,
        ox + x, oy + y, 223, 24,
        { runtimeData: { synth: "FashionAtrrView",
            text, visible } });
      item.label = { text, size: 20, textColor: color,
        stroke: 0, strokeColor: "0x000000",
        fontFamily: "Microsoft YaHei",
        textAlign: "left", verticalAlign: null,
        bold: false, italic: false, lineSpacing: 0,
        wordWrap: false, measured: null };
      synth.push(item); stats.synthLabels++;
    };
    label("txt_cur_desc", a.curDescText, 9, 8,
      a.curDescColor, a.curDescVisible);
    label("txt_next_desc", a.nextDescText, 5, 286,
      a.nextDescColor, a.nextDescVisible);
    label("txt_desc", a.descText, 17.31, 282,
      "0x3794fb", a.descVisible);
    const attrList = (lines, listId, y, visible) => {
      lines.forEach((line, i) => {
        const itemPath = `${groupPath}/${listId}[${i}]`;
        synth.push(mk(groupPath, `${listId}[${i}]`,
          "ItemRenderer", visible, ox + 10,
          oy + y + i * 31, 222, 31,
          { runtimeData: {
              synth: "FashionAttrItemRender",
              text: line.text,
              segments: line.segments } }));
        const txt = mk(itemPath, "txt", "Label",
          visible, ox + 14, oy + y + i * 31 + 4,
          218, 20,
          { runtimeData: { text: line.text,
              segments: line.segments } });
        txt.label = { text: line.text, size: 20,
          textColor: "0xf56f00", stroke: 0,
          strokeColor: "0x000000",
          fontFamily: "Microsoft YaHei",
          textAlign: "left", verticalAlign: "middle",
          bold: false, italic: false, lineSpacing: 0,
          wordWrap: false, measured: null };
        synth.push(txt);
        stats.attrItems++;
        stats.synthLabels++;
      });
    };
    attrList(a.curLines, "list_cur", 34,
      a.listCurVisible);
    attrList(a.nextLines, "list_next", 317,
      a.listNextVisible);
    list.items.push(...synth);
  }
  // effectiveVisible 按父链重算 (同 title 层)
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentOf = (item) => {
    let p = item.path;
    while (true) {
      const idx = Math.max(p.lastIndexOf("/"),
        p.lastIndexOf("@"));
      if (idx <= 0) return null;
      p = p.slice(0, idx);
      const parent = byPath.get(p);
      if (parent && parent !== item) return parent;
    }
  };
  for (const item of list.items) {
    const parent = parentOf(item);
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
