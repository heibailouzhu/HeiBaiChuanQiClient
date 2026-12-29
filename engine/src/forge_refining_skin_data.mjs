// 锻造洗炼窗 1:1 界面数据赋值层
// (2026-12-29, 1:1 界面重写
// 第七十六步, forge 子面板
// 第四步): 把旧 ForgeRefiningView
// 赋值规则喂 ForgeRefiningSkin
// (875x558: 左 scroller>tabEq
// ForgeRefiningButtonSkin
// 229x81 装备列 + 中 item
// ItemBase + listCurAttr
// ForgeRefiningCurrAttrItemSkin
// + 右 listNewAttr
// ForgeRefiningAttrItemSkin
// 232x23 + 下 listMoney
// ForgeRefiningMoneyItemSkin
// 254x27 + listGoods
// ForgeRefiningNeedGoodsItem
// 75x124 + btnRefining「洗  炼」
// /btnReplace「替  换」
// (皮肤默认隐) + lbShowDesc
// 「查看详情」+ lbFail/lbReplace
// State/iconNo/txt_get0/txt_get1
// (皮肤默认隐) + ruleTips
// ruleId=78)。父壳 BaptismWin
// (ForgeWinSkin 919x644,
// dragDropUI 标题 language_
// System88「洗炼」, open 时壳
// ruleTips 恒隐, 本窗 left/right/
// top/bottom 全 0 填 viewStack
// 869x558, 皮肤宽 875 照实)。
// 规则核旧 main.min.js
// app.ForgeRefiningView (构造/
// childrenCreated/showGetProps
// View/onGetProps/onClick/
// refreshReplace/showCurrentEquip/
// refiningmaterialsGetData/
// updateLeftList/updateList/
// onBarItemTap/refresh/update/
// refiningBind/refiningNewAttr
// Bind/updateCost/open/close) +
// ForgeRefiningEquipItem/Money
// Item/CostGoodsItem/CurrAttr
// Item/NewAttrItem/TabItem/
// AttrShowView + ItemBase
// .dataChanged + AttributeData
// .getRiningItemAttStrByType/
// getAttrStrByType (language_
// ATTROBJ) + MathUtils
// .GetPercent + UpstarData
// .sortEquipXiLian/RefiningData
// .sortEquip/getPosList +
// getItemIDByCost2 + language_
// System88/Refining_Text1-6/
// Equip_Type_*/CURRENCY_NAME_2/
// Tips21:
// - childrenCreated: 五个
//   ArrayCollection 建好喂
//   tabEq/listCurAttr/listGoods/
//   listMoney/listNewAttr;
//   tabItem 渲染器 TabItem +
//   provider=language_Refining_
//   Text1 [「已装备」,「背包」],
//   但 tabItem 皮肤 visible=false
//   且全类从不置 true (页签恒
//   不可见, selectedIndex 照样
//   决定发包 tab+1 怪癖);
//   equipArr=sortEquipXiLian
//   (身上装备+suitEquips) 只留
//   RefiningmaterialsConfig 有行
//   者, sortId 按 StdItems.type
//   映射 (4->3/7->4/6->5/3->6/
//   8->7/9->8/11->10/12->11/
//   13->12/14->13/余=type) 再
//   itemlevel 降序; tabEq
//   .selectedIndex=0 后
//   showCurrentEquip();
//   lbShowDesc 富文本下划线
//   「查看详情」; refresh()
//   空函数。open 只绑观察
//   (19/4 update/19/5 show
//   CurrentEquip/8_6/7_4
//   updateList/8_4 与玩家变化
//   updateCost/8_3/8_1
//   updateLeftList) + seletePos=0
//   + moneyArr=RefiningReplace
//   Config 过 isCheckOpen
//   (showlimit) 按 id 升序
//   (真实 6 行 id1-6, showlimit
//   openDay 1/1/1/1/15/85);
//   open 不重拉装备列 (重开
//   残留旧列, 靠 8_3/8_1 刷)。
// - showGetPropsView 定义了
//   但本类从未调用 (itemCosts
//   [932,951] 死配置): txt_get0/
//   txt_get1 恒皮肤默认
//   visible=false/text="", 
//   onGetProps 不可达。close
//   还去解绑从未绑过的
//   txt_get 点击。txt_get 计
//   未赋值 2。
// - showCurrentEquip: 无选中
//   装备时清 currAttr/costGoods/
//   newAttr 三列、item.data=null
//   (ItemBase quality_0/空图/
//   空数)、iconNo 显、btnRefining
//   隐、seletePos=0; moneyArr/
//   btnReplace/lbFail/lbReplace
//   State 不碰残留。有选中:
//   btnRefining 显/iconNo 隐、
//   item.data=装备实例、
//   topLine==refining 时把
//   refining 清成 "" (相等即
//   无待替换, 照录变异)、
//   refiningBind(topLine)、
//   refiningNewAttrBind(topLine,
//   refining)、refining 真才显
//   btnReplace; 此后查
//   RefiningmaterialsConfig
//   [wItemId] 缺行才清 curr/cost/
//   money/new 四列+seletePos=0
//   返回 (item/btnReplace 已赋
//   不回滚); 有行 costGoods=
//   consume 逐项 {type,id,count,
//   isShowMoneyTxt=Refining
//   ReplaceConfig[id] 有行}。
// - refiningBind(e): e 假清列;
//   否则 "type,value|..." 逐项
//   attrStr=getRiningItemAttStr
//   ByType(attr, attrColor[type],
//   同色): attrColor 只 10 个
//   type (5/11/15/19/23/27/29/
//   31/33/35) 有色, 命中拼
//   "|C:色&T:名：||C:色&T:+值|",
//   未命中色 undefined 走无色
//   "名： +值" (冒号后多一
//   空格); 百分比 type 集
//   (6/54/59/65/66/69/70/74/75/
//   79/80/81/82/83/84/136/138/
//   141/144) 值走 GetPercent
//   (v,1e4)=round(v/1e4*1e4)
//   /100+"%"; 名查 language_
//   ATTROBJ, 查不到 null 拼成
//   "null" 照录; attrStr=="" 才
//   过滤 (实际恒非空)。
// - refiningNewAttrBind(e,i):
//   i 假清列; 否则逐项 sort
//   初值 1 (升), 与旧串同 type
//   行比: 大 1/小 2/等 0, 同
//   type 多行后行覆盖判定;
//   旧串无此 type 时 sort 残留
//   1 显上升箭头 (怪癖)。
//   条目 iconFlat/iconUp/iconDown
//   按 sort 0/1/其余三选一显
//   (sort 缺失/异常全走 down)。
//   CurrAttrItem 只赋 txt_next
//   富文本 (皮肤默认 text=""),
//   NewAttrItem 皮肤默认
//   「生命值上限：+2」残留。
// - update (19/4 结果): errcode
//   !=0 什么都不做; =0 先
//   lbFail 隐、refiningBind
//   (currAttr)、costGoods 按
//   当前选中装备材料行重刷
//   (无选中/缺行旧抛错, 本层
//   显形 threwStage); replace
//   真: lbReplaceState 显、
//   btnReplace 隐、newAttrBind
//   (currAttr,currAttr) 全平;
//   否则 newAttr 真: 写回装备
//   refining、btnReplace 显、
//   弹「洗炼成功」; 否则 lbFail
//   显「很遗憾您洗炼失败了」、
//   newAttrArr 清、弹富文本
//   「洗炼失败」。
// - 装备条目: item.data=装备
//   实例 (ItemBase userItem
//   分支: starLabel wStar>0 显
//   "+wStar"、bestEquip topLine
//   非空显、quality/icon/btCount
//   >1 overLength/imgNuBg
//   iseffect/itemEff 特效只
//   透出), lbEquip=language_
//   Equip_Type_<items.type>,
//   labelDisplay=items.name;
//   redDot 从不赋值恒隐;
//   data/items 缺失旧抛错显形。
//   皮肤默认 labelDisplay
//   「紫色长跑」/lbEquip「武器」。
// - 材料条目: this.id=data.id,
//   itembase.data={type,id,
//   count:0} (数量恒不显),
//   lbGoodsNum 富文本: 拥有量
//   MPDpiB(type,id) (type0 背包
//   计数/货币余额, 注入
//   ownedCount, 未知计数显形)
//   >=count 色 0xf0c896 否则
//   0xf30302; type>0 只显
//   "|C:色&T:需量" (无拥有量),
//   type0 显 "拥有/需量" (斜杠
//   与需量恒 0xf0c896); 数量
//   overLength 折万/亿。
//   lbIsMoney「元宝替换」:
//   setReplace 空函数、
//   isShowMoneyTxt 算了不用,
//   恒皮肤默认隐 (怪癖)。
//   皮肤默认 lbGoodsNum「30」。
// - 付费替换条目: goodsId=
//   itemid, lbMoney 富文本
//   "|C:0x28ee01&T:price|C:
//   0xdcb789&T:元宝/个替换|C:
//   0xe68246&T:材料名|" (名查
//   StdItems, 缺行旧 n.name
//   抛错显形); checkYes
//   .selected dataChanged 不
//   重置 (渲染器复用残留),
//   setSeleted (拼写照录) 从不
//   被调用; 勾选发 SELECT_
//   REFINING_RESPLACE 事件,
//   refreshReplace 按
//   RefiningReplaceConfig 全行
//   (getPosList 不过 showlimit)
//   对勾选 itemid 异或累积
//   1<<id 得 seletePos; open
//   重置 seletePos=0 但勾选
//   残留, 位图与勾选可脱节。
// - 点击只透出意图: btnRefining
//   材料行缺失静默无事; 否则
//   getItemIDByCost2(consume,
//   勾选集): 首个不足项
//   type2 直接报 932、勾选了
//   付费替换的跳过、余报该 id;
//   缺口 id 真: GetItemRoute
//   Config 有行开 GaimItemWin,
//   无行弹 language_Tips21
//   「材料不足」; 无缺口发
//   19/4(tabIndex+1, series,
//   seletePos)。lbShowDesc:
//   无选中返回、材料行缺失
//   无事、否则开 AttrShowView
//   (refineId) lbDesc=Refining
//   BaseConfig[refineId]
//   .attribute (缺行旧抛错)。
//   btnReplace (else 分支):
//   CautionView 确认「您确认
//   替换当前洗炼属性吗？」后
//   发 19/5(tabIndex+1,series)。
// - 安全: ForgeRefining* 全类
//   grep 无 http/report/
//   navigate/window.open/
//   location/ExternalInterface,
//   无第三方上报/外链
//   (getItemIDByCost2 同文件
//   邻近的 qqHallTextFiltering
//   与本窗无关, 不复刻)。
// 本层纯逻辑: 配置/资源不
// 入仓, 缺失/残留/未赋值
// 计数显形。

import { resolveSource }
  from "./exml.mjs";
import { parseRefiningAttrs,
  forgeSelectPos } from "./forge.mjs";

export const FORGE_REFINING_TITLE =
  "洗炼";
export const FORGE_REFINING_TABS =
  ["已装备", "背包"];
export const FORGE_REFINING_BUTTONS =
  ["btnRefining", "btnReplace",
   "lbShowDesc"];
export const FORGE_REFINING_ITEM_COSTS =
  [932, 951];
export const FORGE_REFINING_ATTR_COLOR = {
  11: 14838538, 15: 45296,
  19: 16746752, 23: 16776960,
  27: 16776960, 5: 14214305,
  33: 14024885, 29: 14024885,
  35: 14325396, 31: 14325396,
};
const PERCENT_TYPES = new Set([
  6, 54, 59, 65, 66, 69, 70, 74, 75,
  79, 80, 81, 82, 83, 84, 136, 138,
  141, 144]);
// language_ATTROBJ (旧语言表,
// 只录洗炼可能出现的段)
export const FORGE_REFINING_ATTR_NAMES = {
  0: "未定义属性", 1: "血增加",
  2: "当前血回复比率", 3: "当前蓝回复量",
  4: "当前蓝回复比率", 5: "体力上限",
  6: "体力加成", 7: "魔力上限",
  8: "最大蓝倍率增加", 9: "物攻下限",
  10: "最小物理攻击倍率增加",
  11: "物攻上限", 12: "最大物理攻击倍率增加",
  13: "魔法下限", 14: "最小魔法攻击倍率增加",
  15: "魔法上限", 16: "最大魔法攻击倍率增加",
  17: "道术下限", 18: "最小道术攻击倍率增加",
  19: "道术上限", 20: "最大道术攻击倍率增加",
  21: "物防下限", 22: "最小物理防御倍率增加",
  23: "物防上限", 24: "最大物理防御倍率增加",
  25: "魔御下限", 26: "最小魔法防御倍率增加",
  27: "魔御上限", 28: "最大魔法防御倍率增加",
  29: "物理命中", 30: "准确倍率增加",
  31: "物理闪避", 32: "敏捷倍率增加",
  33: "魔法命中", 34: "魔法命中倍率增加",
  35: "魔法躲避", 36: "魔法闪避倍率增加",
  37: "毒物闪避增加", 38: "毒物闪避倍率增加",
  39: "生命恢复增加", 40: "生命恢复倍率增加",
  41: "魔法恢复增加", 42: "魔法恢复倍率增加",
  43: "毒物恢复增加", 44: "毒物恢复倍率增加",
  45: "幸运", 46: "幸运倍率增加",
  47: "生命回复", 48: "诅咒倍率增加",
  49: "魔法回复", 50: "移动速度倍率增加",
  51: "攻击速度增加", 52: "攻击速度倍率增加",
  53: "", 54: "伤害减免",
  59: "打怪经验加成", 65: "麻痹几率",
  66: "抗麻几率", 69: "守护几率",
  70: "切割", 74: "新手保护",
  75: "伤害加成", 76: "全职业攻击下限",
  77: "全职业攻击上限", 79: "吸血",
  80: "攻魔道加成", 81: "双防加成",
  82: "无视双防", 83: "攻速",
  84: "PK伤害减免",
};
export const FORGE_REFINING_EQUIP_TYPES = {
  0: "未定义", 1: "武器", 2: "衣服",
  3: "头盔", 4: "项链", 5: "勋章",
  6: "手镯", 7: "戒指", 8: "腰带",
  9: "鞋子", 10: "魂玉",
  11: "神装斗笠", 12: "神装面甲",
  13: "神装披风", 14: "神装盾牌",
  15: "治疗宝玉",
};

// MathUtils.GetPercent 照录
export function forgeRefiningPercent(v) {
  if (Number.isNaN(v)) return "0%";
  return `${Math.round(v / 1e4 * 1e4) / 100}%`;
}
// CommonUtils.overLength 照录
export function forgeRefiningOverLength(e) {
  if (e < 1e5) return `${Math.floor(e)}`;
  if (e > 1e8)
    return `${Math.floor(10 * (e / 1e8)) / 10}亿`;
  return `${Math.floor(10 * (e / 1e4)) / 10}万`;
}
// AttributeData.getRiningItemAttStrByType
// (拼写 Rining 照录)
export function forgeRefiningAttrStr(attr) {
  const color =
    FORGE_REFINING_ATTR_COLOR[attr.type];
  const name =
    FORGE_REFINING_ATTR_NAMES[attr.type]
      ?? null;
  const value = PERCENT_TYPES.has(attr.type)
    ? forgeRefiningPercent(attr.value)
    : attr.value;
  if (color)
    return `|C:${color}&T:${name}：|`
      + `|C:${color}&T:+${value}|`;
  return `${name}： +${value}`;
}
const attrItems = (s) =>
  parseRefiningAttrs(s)
    .map((a) => ({
      kind: "forgeRefiningCurrAttr",
      type: a.type, value: a.value,
      attrStr: forgeRefiningAttrStr(a),
    }))
    .filter((i) => i.attrStr !== "");
// 旧 refiningNewAttrBind 对比:
// sort 初值 1 (与 forge.mjs
// refiningAttrCompare 初值 0
// 不同, 以 view 原文为准)
const compareAttrs = (curr, next) => {
  const parts = curr ? curr.split("|") : [];
  return parseRefiningAttrs(next).map((a) => {
    let sort = 1;
    for (const part of parts) {
      const h = part.split(",");
      if (h[0] == a.type)
        sort = a.value > h[1] ? 1
          : a.value < h[1] ? 2 : 0;
    }
    return { ...a, sort };
  });
};
const newAttrItems = (curr, next) =>
  compareAttrs(curr, next)
    .map((a) => ({
      kind: "forgeRefiningNewAttr",
      type: a.type, value: a.value,
      sort: a.sort,
      attrStr: forgeRefiningAttrStr(a),
      iconFlatVisible: a.sort === 0,
      iconUpVisible: a.sort === 1,
      iconDownVisible:
        a.sort !== 0 && a.sort !== 1,
    }))
    .filter((i) => i.attrStr !== "");

// ItemBase 赋值 (userItem 装备
// 实例 / {type,id,count} 两路)
const itemBaseData = (tables, data) => {
  const base = {
    bgSource: "quality_1",
    iconSource: "11000",
    countText: "30",
    imgNuSource: null, imgNuVisible: false,
    bestVisible: false,
    starVisible: false, starText: "",
    itemEff: null, assigned: false,
    missingConf: false,
  };
  if (!data) return {
    ...base, bgSource: "quality_0",
    iconSource: "", countText: "",
    assigned: true };
  const isEquip = data.wItemId != null;
  const id = isEquip ? data.wItemId : data.id;
  if (isEquip) {
    base.starVisible = data.wStar > 0;
    base.starText = `+${data.wStar}`;
    base.bestVisible = data.topLine !== ""
      && data.topLine != null;
  }
  if (!isEquip && data.type !== 0) {
    const num = tables?.numericalIcon
      ? tables.numericalIcon(data.type)
      : null;
    if (!num) {
      base.missingConf = true;
      return base;
    }
    return { ...base, assigned: true,
      bgSource: "quality_0",
      iconSource: `${num.icon}`,
      countText: data.count > 1
        ? forgeRefiningOverLength(data.count)
        : "" };
  }
  const row = tables?.stdItemRow
    ? tables.stdItemRow(id) : null;
  if (!row) {
    base.missingConf = true;
    return base;
  }
  const count = isEquip
    ? data.btCount : data.count;
  return { ...base, assigned: true,
    bgSource: `quality_${row.showQuality}`,
    iconSource: `${row.icon}`,
    countText: count > 1
      ? forgeRefiningOverLength(count) : "",
    imgNuSource: row.iseffect
      ? `yan_${row.iseffect}` : "",
    imgNuVisible: !!row.iseffect,
    itemEff: row.itemEff ?? null };
};

// sortEquipXiLian (tab0, 含
// suit) / sortEquip (tab1 背包)
const sortEquips = (tables, items,
    suit, xiLian) => {
  if (!tables?.refiningMaterials
      || !tables?.itemView) return null;
  const out = [];
  const push = (item) => {
    if (!tables.refiningMaterials(
        item.wItemId)) return;
    const view = tables.itemView(item.wItemId);
    if (!view) {
      out.push({ items: null, item,
        sortId: null, missingConf: true });
      return;
    }
    const t = view.type;
    let sortId = t === 4 ? 3 : t === 7 ? 4
      : t === 6 ? 5 : t === 3 ? 6
      : t === 8 ? 7 : t === 9 ? 8 : t;
    if (xiLian)
      sortId = t === 11 ? 10 : t === 12 ? 11
        : t === 13 ? 12 : t === 14 ? 13
        : sortId;
    out.push({ items: view, item, sortId });
  };
  for (const it of items ?? []) push(it);
  if (xiLian)
    for (const it of suit ?? []) push(it);
  out.sort((a, b) =>
    a.sortId < b.sortId ? -1
    : a.sortId > b.sortId ? 1
    : a.items?.itemlevel > b.items?.itemlevel
      ? -1
    : a.items?.itemlevel < b.items?.itemlevel
      ? 1 : 0);
  return out;
};

// tables: ConfigTables 形
// (refiningMaterials/
// refiningReplaceRows/
// refiningBaseRow/stdItemRow/
// itemView/numericalIcon/
// getItemRouteRow); opened=false
// 未 childrenCreated 皮肤默认;
// tabIndex 页签 (恒不可见照录);
// equips/suitEquips/bagEquips
// 装备实例数组 (null=未接线
// 未知, []=已知空); selectedIndex
// tabEq 选中; ownedCount(type,id)
// ->数|null; checkOpen(cond)
// ->bool|null; checkedItemIds
// 付费替换勾选集; result=19/4
// refiningRuslt (update 入参);
// prev=上一帧同窗残留。
export function forgeRefiningSkinData({
  tables = null, opened = true,
  tabIndex = 0, equips = null,
  suitEquips = null, bagEquips = null,
  selectedIndex = 0, ownedCount = null,
  checkOpen = null, checkedItemIds = [],
  result = null, prev = null,
} = {}) {
  const data = {
    opened,
    title: FORGE_REFINING_TITLE,
    titleAssigned: false,
    tabs: [...FORGE_REFINING_TABS],
    tabIndex, tabVisible: false,
    ruleId: 78,
    lbShowDescText:
      "|C:0xe68246&T:<u>查看详情</u>|",
    lbShowDescAssigned: false,
    equipUnknown: false,
    equipItems: [],
    selectedIndex,
    selected: null,
    item: itemBaseData(tables, null),
    itemAssigned: false,
    iconNoVisible: false,
    btnRefiningVisible: true,
    btnReplaceVisible:
      prev?.btnReplaceVisible ?? false,
    lbFailVisible:
      prev?.lbFailVisible ?? false,
    lbFailText: "很遗憾您洗炼失败了",
    lbReplaceStateVisible:
      prev?.lbReplaceStateVisible ?? false,
    lbReplaceStateText:
      "更好极品属性\n已自动替换",
    txtGet: [0, 1].map(() => ({
      text: "", visible: false,
      assigned: false })),
    currAttrItems: prev?.currAttrItems ?? [],
    newAttrItems: prev?.newAttrItems ?? [],
    costItems: prev?.costItems ?? [],
    moneyUnknown: false,
    moneyItems: prev?.moneyItems ?? [],
    materialsMissing: false,
    refineId: null,
    seletePos: 0,
    checkedItemIds: [...checkedItemIds],
    toast: null,
    threwStage: null,
    buttons: [...FORGE_REFINING_BUTTONS],
  };
  if (!opened) {
    data.unassigned = 5;
    return data;
  }
  data.lbShowDescAssigned = true;
  // 装备列 (childrenCreated/
  // onBarItemTap/updateList 同源)
  const src = tabIndex === 0
    ? equips : bagEquips;
  const sorted = src == null ? null
    : sortEquips(tables, src,
        suitEquips, tabIndex === 0);
  if (sorted == null) {
    data.equipUnknown = true;
    data.equipItems = prev?.equipItems ?? [];
  } else {
    data.equipItems = sorted.map((e) => ({
      kind: "forgeRefiningEquip",
      wItemId: e.item.wItemId,
      series: e.item.series ?? null,
      sortId: e.sortId,
      nameText: e.items?.name ?? "紫色长跑",
      equipTypeText: e.items
        ? FORGE_REFINING_EQUIP_TYPES[
            e.items.type] ?? "undefined"
        : "武器",
      assigned: !!e.items,
      missingConf: !!e.missingConf,
      item: itemBaseData(tables, e.item),
      entry: e,
    }));
  }
  const sel = data.equipItems[selectedIndex]
    ?? null;
  data.selected = sel
    ? { wItemId: sel.wItemId,
        series: sel.series,
        entry: sel.entry }
    : null;
  // open: moneyArr
  const replaceRows = tables
    ?.refiningReplaceRows
    ? tables.refiningReplaceRows() : null;
  if (!replaceRows || !checkOpen) {
    data.moneyUnknown = true;
  } else {
    const rows = [];
    for (const r of replaceRows) {
      const open = checkOpen(r.showlimit);
      if (open == null) {
        data.moneyUnknown = true;
        rows.length = 0;
        break;
      }
      if (open) rows.push(r);
    }
    if (!data.moneyUnknown)
      data.moneyItems = rows
        .sort((a, b) => a.id - b.id)
        .map((r) => {
          const std = tables.stdItemRow
            ? tables.stdItemRow(r.itemid)
            : null;
          return {
            kind: "forgeRefiningMoney",
            id: r.id, itemid: r.itemid,
            price: r.price,
            checked: checkedItemIds
              .includes(r.itemid),
            assigned: !!std,
            missingConf: !std,
            lbMoneyText: std
              ? "|C:2682369&T:" + r.price
                + "|C:0xdcb789&T:元宝/个替换"
                + "|C:0xe68246&T:"
                + std.name + "|"
              : "20元宝/补齐赤月凭证",
          };
        });
  }
  data.seletePos = replaceRows
    ? forgeSelectPos(replaceRows,
        checkedItemIds) : 0;
  // showCurrentEquip
  const costItemsFor = (consume) =>
    (consume ?? []).map((c) => {
      const have = ownedCount
        ? ownedCount(c.type, c.id) : null;
      const enough = have == null
        ? null : have >= c.count;
      const color = enough
        ? 15779990 : 15926018;
      return {
        kind: "forgeRefiningCost",
        type: c.type, id: c.id,
        count: c.count, have, enough,
        isShowMoneyTxt: !!replaceRows
          ?.some((r) => r.itemid === c.id),
        lbIsMoneyVisible: false,
        lbGoodsNumText: c.type > 0
          ? `|C:${color}&T:`
            + forgeRefiningOverLength(c.count)
          : `|C:${color}&T:`
            + forgeRefiningOverLength(
                have ?? 0)
            + "|C:0xf0c896&T:/"
            + forgeRefiningOverLength(c.count),
        item: itemBaseData(tables,
          { type: c.type, id: c.id,
            count: 0 }),
      };
    });
  if (!sel) {
    if (!data.equipUnknown) {
      data.currAttrItems = [];
      data.costItems = [];
      data.newAttrItems = [];
      data.item = itemBaseData(tables, null);
      data.itemAssigned = true;
      data.iconNoVisible = true;
      data.btnRefiningVisible = false;
      data.seletePos = 0;
    }
  } else {
    data.btnRefiningVisible = true;
    data.iconNoVisible = false;
    const inst = { ...sel.entry.item };
    data.item = itemBaseData(tables, inst);
    data.itemAssigned = true;
    if (inst.topLine === inst.refining)
      inst.refining = "";
    data.currAttrItems =
      inst.topLine ? attrItems(inst.topLine)
        : [];
    data.newAttrItems = inst.refining
      ? newAttrItems(inst.topLine ?? "",
          inst.refining) : [];
    data.btnReplaceVisible = !!inst.refining;
    const mat = tables?.refiningMaterials
      ? tables.refiningMaterials(inst.wItemId)
      : null;
    if (!mat) {
      data.materialsMissing = true;
      data.currAttrItems = [];
      data.costItems = [];
      data.moneyItems = [];
      data.newAttrItems = [];
      data.seletePos = 0;
    } else {
      data.refineId = mat.refineId ?? null;
      data.costItems =
        costItemsFor(mat.consume);
      data.consume = mat.consume ?? [];
    }
  }
  // update (19/4)
  if (result && result.errcode === 0) {
    data.lbFailVisible = false;
    data.currAttrItems =
      result.currAttr
        ? attrItems(result.currAttr) : [];
    if (!sel || data.materialsMissing) {
      data.threwStage = "updateCost";
    } else {
      data.costItems =
        costItemsFor(data.consume);
      if (result.replace) {
        data.lbReplaceStateVisible = true;
        data.btnReplaceVisible = false;
        data.newAttrItems = newAttrItems(
          result.currAttr ?? "",
          result.currAttr ?? "");
      } else if (result.newAttr) {
        data.lbReplaceStateVisible = false;
        data.btnReplaceVisible = true;
        data.newAttrItems = newAttrItems(
          result.currAttr ?? "",
          result.newAttr);
        data.toast = "洗炼成功";
      } else {
        data.lbFailVisible = true;
        data.lbReplaceStateVisible = false;
        data.btnReplaceVisible = false;
        data.newAttrItems = [];
        data.toast = "|C:0xff7700&T:洗炼失败|";
      }
    }
  }
  data.unassigned =
    2 // txt_get0/1 死赋值
    + (data.equipUnknown ? 1 : 0)
    + (data.moneyUnknown ? 1 : 0)
    + data.equipItems.filter(
        (i) => i.missingConf).length
    + data.moneyItems.filter(
        (i) => i.missingConf).length
    + data.costItems.filter(
        (i) => i.have == null).length
    + (data.threwStage ? 1 : 0);
  return data;
}

// 点击透出: 不开窗不发包,
// 门槛链照旧 onClick 顺序。
export function forgeRefiningClickIntent(
    data, button, { tables = null,
      ownedCount = null } = {}) {
  if (!data?.opened) return null;
  if (button === "btnRefining") {
    if (!data.selected)
      return { kind: "throw",
        stage: "seleteItem",
        reproduced: false };
    if (data.materialsMissing)
      return { kind: "silent",
        reproduced: false };
    // getItemIDByCost2
    let gapId = 0;
    for (const c of data.consume ?? []) {
      const have = ownedCount
        ? ownedCount(c.type, c.id) : null;
      if (have == null)
        return { kind: "unknown",
          reproduced: false };
      if (have < c.count) {
        if (c.type === 2) { gapId = 932; break; }
        if (data.checkedItemIds
            .includes(c.id)) continue;
        gapId = c.id;
        break;
      }
    }
    if (gapId !== 0) {
      const route = tables?.getItemRouteRow
        ? tables.getItemRouteRow(gapId)
        : null;
      return route
        ? { kind: "openGaimItem",
            itemId: gapId,
            reproduced: false }
        : { kind: "tips",
            text: "|C:0xff7700&T:材料不足|",
            reproduced: false };
    }
    return { kind: "sendRefining",
      tab: data.tabIndex + 1,
      series: data.selected.series,
      seletePos: data.seletePos,
      reproduced: false };
  }
  if (button === "lbShowDesc") {
    if (!data.selected) return null;
    if (data.materialsMissing)
      return { kind: "silent",
        reproduced: false };
    const base = tables?.refiningBaseRow
      ? tables.refiningBaseRow(data.refineId)
      : null;
    return { kind: "openAttrShow",
      refineId: data.refineId,
      attribute: base?.attribute ?? null,
      threwStage: base ? null
        : "refiningBase",
      reproduced: false };
  }
  if (button === "btnReplace")
    return { kind: "confirmReplace",
      text: "您确认替换当前洗炼属性吗？",
      tab: data.tabIndex + 1,
      series: data.selected?.series ?? null,
      reproduced: false };
  return null;
}

export function forgeRefiningListItemsFor(
    data) {
  return (info) => {
    const id = info.attrs?.id
      ?? info.attrs?.name;
    if (info.tag === "TabBar"
        && id === "tabItem")
      return (data?.opened
        ? data.tabs : []).map(
        (t) => ({ data: t,
          skinName: "BtnTabSkin2" }));
    if (info.tag === "TabBar"
        && id === "tabEq")
      return (data?.equipItems ?? []).map(
        (d) => ({ data: d,
          skinName:
            "ForgeRefiningButtonSkin" }));
    if (info.tag !== "List") return null;
    if (id === "listCurAttr")
      return (data?.currAttrItems ?? [])
        .map((d) => ({ data: d,
          skinName:
            "ForgeRefiningCurrAttrItemSkin" }));
    if (id === "listNewAttr")
      return (data?.newAttrItems ?? [])
        .map((d) => ({ data: d,
          skinName:
            "ForgeRefiningAttrItemSkin" }));
    if (id === "listMoney")
      return (data?.moneyItems ?? [])
        .map((d) => ({ data: d,
          skinName:
            "ForgeRefiningMoneyItemSkin" }));
    if (id === "listGoods")
      return (data?.costItems ?? [])
        .map((d) => ({ data: d,
          skinName:
            "ForgeRefiningNeedGoodsItem" }));
    return null;
  };
}

export function forgeRefiningSkinSignature(
    data) {
  return data ? JSON.stringify(data,
    (k, v) => k === "entry" ? undefined : v)
    : "none";
}

// 把数据赋值到绘制清单:
// tabItem/tabEq/listCurAttr/
// listNewAttr/listMoney/
// listGoods 宿主透出 + 条目
// 子件 + item/iconNo/按钮/
// lbShowDesc/lbFail/
// lbReplaceState/txt_get0/1/
// ruleTips; 最后按父链重算
// effectiveVisible。
export function applyForgeRefiningSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    equipItems: 0, currAttrItems: 0,
    newAttrItems: 0, moneyItems: 0,
    costItems: 0,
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
  const applyItemBase = (host, d) => {
    if (!host) return;
    setImage(childOf(host, "itemBg"),
      d.bgSource);
    setImage(childOf(host, "itemIcon"),
      d.iconSource);
    setLabel(childOf(host, "itemCount"),
      d.countText);
    setImage(childOf(host, "imgNuBg"),
      d.imgNuSource);
    setVisible(childOf(host, "imgNuBg"),
      d.imgNuVisible);
    setVisible(childOf(host, "bestEquip"),
      d.bestVisible);
    const star = childOf(host, "starLabel");
    setLabel(star, d.starText);
    setVisible(star, d.starVisible);
    setVisible(childOf(host, "compareImg"),
      false);
    host.runtimeData = {
      ...(host.runtimeData ?? {}),
      assigned: d.assigned,
      missingConf: d.missingConf,
      itemEff: d.itemEff };
  };
  const tabItem = need("tabItem");
  if (tabItem) {
    setVisible(tabItem, data.tabVisible);
    tabItem.runtimeData = {
      ...(tabItem.runtimeData ?? {}),
      tabs: data.tabs,
      tabIndex: data.tabIndex };
  }
  need("scroller");
  const tabEq = need("tabEq");
  if (tabEq) tabEq.runtimeData = {
    ...(tabEq.runtimeData ?? {}),
    equipUnknown: data.equipUnknown,
    selectedIndex: data.selectedIndex };
  for (const id of ["listCurAttr",
      "listNewAttr", "listMoney",
      "listGoods"]) need(id);
  const itemHost = need("item");
  if (itemHost) applyItemBase(
    itemHost, data.item);
  setVisible(need("iconNo"),
    data.iconNoVisible);
  const btnR = need("btnRefining");
  setVisible(btnR, data.btnRefiningVisible);
  if (btnR) btnR.runtimeData = {
    ...(btnR.runtimeData ?? {}),
    action: "btnRefining", label: "洗  炼" };
  const btnP = need("btnReplace");
  setVisible(btnP, data.btnReplaceVisible);
  if (btnP) btnP.runtimeData = {
    ...(btnP.runtimeData ?? {}),
    action: "btnReplace", label: "替  换" };
  const desc = need("lbShowDesc");
  setLabel(desc, "查看详情",
    { richText: data.lbShowDescText,
      assigned: data.lbShowDescAssigned });
  if (desc) desc.runtimeData = {
    ...(desc.runtimeData ?? {}),
    action: "lbShowDesc" };
  setLabel(need("lbFail"), data.lbFailText);
  setVisible(byId("lbFail"),
    data.lbFailVisible);
  setLabel(need("lbReplaceState"),
    data.lbReplaceStateText);
  setVisible(byId("lbReplaceState"),
    data.lbReplaceStateVisible);
  data.txtGet.forEach((t, i) => {
    const el = need(`txt_get${i}`);
    setLabel(el, t.text,
      { assigned: t.assigned });
    setVisible(el, t.visible);
  });
  const rule = need("ruleTips");
  if (rule) rule.runtimeData = {
    ...(rule.runtimeData ?? {}),
    ruleId: data.ruleId,
    title: data.title };
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    const d = r.data;
    if (typeof d === "string") {
      setLabel(childOf(r, "labelDisplay"), d);
      continue;
    }
    setVisible(r, true);
    if (d.kind === "forgeRefiningEquip") {
      stats.equipItems++;
      setLabel(childOf(r, "labelDisplay"),
        d.nameText, { assigned: d.assigned });
      setLabel(childOf(r, "lbEquip"),
        d.equipTypeText);
      setVisible(childOf(r, "redDot"), false);
      applyItemBase(childOf(r, "item"),
        d.item);
      r.runtimeData = {
        ...(r.runtimeData ?? {}),
        wItemId: d.wItemId,
        sortId: d.sortId,
        missingConf: d.missingConf };
    } else if (
        d.kind === "forgeRefiningCurrAttr") {
      stats.currAttrItems++;
      setLabel(childOf(r, "txt_next"),
        d.attrStr, { richText: d.attrStr });
    } else if (
        d.kind === "forgeRefiningNewAttr") {
      stats.newAttrItems++;
      setLabel(childOf(r, "txt_next"),
        d.attrStr, { richText: d.attrStr,
          sort: d.sort });
      setVisible(childOf(r, "iconFlat"),
        d.iconFlatVisible);
      setVisible(childOf(r, "iconUp"),
        d.iconUpVisible);
      setVisible(childOf(r, "iconDown"),
        d.iconDownVisible);
    } else if (
        d.kind === "forgeRefiningMoney") {
      stats.moneyItems++;
      setLabel(childOf(r, "lbMoney"),
        d.lbMoneyText,
        { richText: d.lbMoneyText,
          assigned: d.assigned });
      const check = childOf(r, "checkYes");
      if (check) check.runtimeData = {
        ...(check.runtimeData ?? {}),
        checked: d.checked,
        itemid: d.itemid };
      r.runtimeData = {
        ...(r.runtimeData ?? {}),
        id: d.id, itemid: d.itemid,
        price: d.price,
        missingConf: d.missingConf };
    } else if (
        d.kind === "forgeRefiningCost") {
      stats.costItems++;
      setLabel(childOf(r, "lbGoodsNum"),
        d.lbGoodsNumText,
        { richText: d.lbGoodsNumText,
          have: d.have, enough: d.enough });
      setVisible(childOf(r, "lbIsMoney"),
        d.lbIsMoneyVisible);
      applyItemBase(childOf(r, "itembase"),
        d.item);
      r.runtimeData = {
        ...(r.runtimeData ?? {}),
        type: d.type, id: d.id,
        count: d.count,
        isShowMoneyTxt: d.isShowMoneyTxt };
    }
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
