// 锻造升星窗 1:1 界面数据赋值层
// (2026-12-29, 1:1 界面重写
// 第七十七步, forge 子面板
// 第五步): 把旧 ForgeUpStarView
// 赋值规则喂 ForgeUpStarSkin
// (875x558: 左 scroller>tabEq
// ForgeRefiningButtonSkin
// 229x81 装备列 + 中 item
// ItemBase + lbTitle +
// group_star imgStar1-12 +
// listCurAttr
// ForgeUpStarCurrAttrItemSkin
// 186x23 + 右 listNextAttr
// ForgeUpStarNextArrtItemSkin
// (拼写 Arrt 照录) 186x23 +
// lbMax「已满星」+ rateLabel +
// 下 listMoney
// ForgeRefiningMoneyItemSkin +
// listGoods
// ForgeRefiningNeedGoodsItem +
// btnUpStar「升  星」+
// btnReplace「替  换」(皮肤默认
// 隐) + iconNo/lbFail (皮肤默认
// 隐) + txt_get0/1/2 + ruleTips
// ruleId=80)。父壳 ForgeWin
// (ForgeWinSkin 919x644,
// dragDropUI 标题「升星」, open
// 时壳 ruleTips 恒隐, 本窗 left/
// right/top/bottom 全 0 填
// viewStack, name=「升星」)。
// 规则核旧 main.min.js
// app.ForgeUpStarView (构造/
// childrenCreated/showGetProps
// View/onGetProps/onClick/
// onBarItemTap/refiningmaterials
// GetData/showCurrentEquip/
// upStarAttrBind/updateList/
// refreshReplace/open/post_19_8/
// updateCost/close) +
// ForgeUpStarNextAttrItem +
// 复用 ForgeRefiningEquipItem/
// MoneyItem/CostGoodsItem/
// CurrAttrItem + ItemBase
// .dataChanged + AttributeData
// .getItemAttStrByType/
// formatDoubleAttr/getAttrStr
// ByType (language_ATTROBJ/
// attrMinMax) + MathUtils
// .GetPercent + UpstarData
// .sortEquip + RefiningData
// .getStarPosList + GetPropsView
// .getPropsTxt + getItemIDByCost2
// + ForgeMgr.send_19_8/post_19_8
// + language_Common_161/
// Omission_txt142/Tips97/
// Omission_txt68/69/Time_Sec/
// Omission_txt56/Equip_Type_*:
// - 构造 seletePos=0,
//   itemCosts=[852,932,954]。
//   childrenCreated: 五个
//   ArrayCollection 喂 listMoney/
//   tabEq/listCurAttr/listGoods/
//   listNextAttr; equipArr=
//   UpstarData.sortEquip(身上
//   装备+suitEquips) 只留
//   UpstarConfig 有行者, sortId
//   按 StdItems.type 映射
//   (4->3/7->4/6->5/3->6/8->7/
//   9->8/11->10/12->11/13->12/
//   14->13/余=type) 再
//   itemlevel 降序; tabEq
//   .selectedIndex=0 后
//   showCurrentEquip() +
//   showGetPropsView()。
//   tabItem 全类从不赋值 (无
//   provider/无文案, 皮肤
//   visible=false 恒不可见,
//   与洗炼窗有 provider 又不同);
//   btnReplace/iconNo/lbFail
//   全类从不赋值恒皮肤默认隐
//   (lbFail 文案还是洗炼失败
//   残留「很遗憾您洗炼失败
//   了」)。四者计未赋值 4。
// - showGetPropsView 真调用
//   (与洗炼窗死赋值不同):
//   txt_get0/1/2 逐个
//   getPropsTxt(itemCosts[i]):
//   GetItemRouteConfig 缺行
//   visible=false; openParam
//   存在且 sectionOpenDay<
//   openDay 隐; Route 与
//   itemstr 都有才显富文本
//   "<a><u>itemstr<u></a>"
//   (真实 852「获取宝石」/
//   932「获取绑金」/954
//   「获取碎片」, 均无
//   openParam); 否则隐。
//   close 不解绑 txt_get 点击
//   (监听残留怪癖)。
// - showCurrentEquip: 先
//   lbMax 隐、listMoney 显;
//   无选中装备 item/lbTitle
//   隐即返回, seleteItem 不清
//   (残留旧选中, 点升星仍按
//   旧装备发包)、curr/next/
//   cost 星图 rateLabel 全不
//   清残留。有选中:
//   seleteItem=装备、item.data
//   =装备实例、lbTitle=
//   StdItems.name (缺行旧
//   n.name 抛错显形)、item/
//   lbTitle 显; imgStar1-12
//   先全 forge_xxbg, s<=wStar
//   点亮, 颜色按总星数判
//   (wStar<7 forge_xx1 否则
//   forge_xx2, 同帧全同色)。
//   UpstarConfig[wItemId] 缺行
//   (sort 已过滤正常不可达):
//   cost/next/curr 三列清、
//   listMoney 隐, rateLabel
//   不清残留。有行: r=行
//   [wStar] 缺则行[wStar+1],
//   maxStar=键表最后一键
//   Number; wStar>=maxStar:
//   rateLabel="", cost/next
//   清、listMoney 隐、lbMax
//   显, curr 仍绑 r.attribute;
//   否则 costGoods=r.consume
//   逐项 {type,id,count}
//   (isShowMoneyTxt 不算,
//   与洗炼窗不同), rateLabel=
//   language_Common_161
//   「当前成功率：」+
//   GetPercent(行[wStar+1]
//   .rate,1e4)+"\n"+
//   language_Omission_txt142
//   「失败会降星哟」(成功率
//   取下一星行 rate, 材料取
//   当前星行 consume),
//   nextAttr 绑行[wStar+1]
//   .attribute; currAttr 绑
//   r.attribute。btnUpStar
//   满星/无选中都不隐藏。
// - upStarAttrBind(attrs,c1,c2):
//   逐项 getItemAttStrByType
//   (attr, attrs, 0, false,
//   true, c1, c2), "" 过滤。
//   curr 色 0xbb8f5e/0xcbc2b2,
//   next 色 0xE0AE75/0x28ee01。
//   双属性 type 9-28 与 76/77
//   走 formatDoubleAttr: 只有
//   上限 type (11/15/19/23/27/
//   77) 出行「物攻：/魔法：/
//   道术：/物防：/魔御：/
//   攻魔道：下限值 - 上限值」
//   纯文本无色 (value2 真才
//   绿色富文本带 (+value2)),
//   下限/倍率 type 出 "" 被
//   过滤 (6 项攻魔道只显
//   3 行怪癖); 百分比 type 集
//   (6/35/54/59/64/65/66/69/
//   70/74/75/79/80/81/82/83/
//   84/86/88/136/138/140/141/
//   144) 值走 GetPercent;
//   67/85 特殊 (0 未激活/
//   >=1e4 floor(v/1e3)秒/余
//   v毫秒, 67 带 + 前缀 85
//   不带); 余「|C:c1&T:名：|
//   |C:c2&T:+值|」; 名查
//   language_ATTROBJ 查不到
//   null 拼 "null" 照录;
//   value2 真走绿色
//   "|C:0x2eb52d&T:名：+值
//   (value2)|"。条目皮肤默认
//   curr「全职业攻击下限：
//   +11」/next「生命值上限：
//   +2」残留 (赋值后覆盖)。
// - open 只绑观察 (7_4 与
//   玩家变化 updateList/19_8
//   post_19_8/8_4 updateCost)
//   + seletePos=0 + moneyArr=
//   UpstarPriceConfig 全行按
//   id 升序 (真实 2 行 id1
//   itemid954 price10/id2
//   itemid852 price50, 不过
//   showlimit 与洗炼窗不同);
//   open 不重拉装备列不
//   showCurrentEquip (重开
//   残留)。updateList 重拉
//   装备列+showCurrentEquip+
//   updateCost。updateCost:
//   seleteItem 残留也照用,
//   配置缺行无事, 满星清
//   cost, 否则 cost=r.consume
//   (r 同 showCurrentEquip
//   取行法) 只刷材料列。
// - post_19_8(errcode):
//   =0 成功动画 payResultMC(1)、
//   =4 失败动画 payResultMC(0)、
//   1/2/3 ForgeMgr 弹
//   language_Tips97「数据
//   错误」/Omission_txt68
//   「当前位置无法升星」/
//   _txt69「当前已是最大
//   星级」, 余值无动作; 随后
//   showCurrentEquip() 刷新。
//   本层只透出 outcome/tip。
// - 装备/材料/付费条目同
//   洗炼窗复用渲染器: 装备
//   item.data=实例 (starLabel
//   wStar>0 显 "+wStar"、
//   bestEquip topLine 非空显)、
//   lbEquip=Equip_Type_<type>、
//   labelDisplay=name、redDot
//   恒隐; 材料 itembase.data=
//   {type,id,count:0}、
//   lbGoodsNum 拥有/需量色
//   0xf0c896/0xf30302、type>0
//   只显需量、lbIsMoney
//   「元宝替换」setReplace
//   空函数恒隐; 付费 lbMoney
//   富文本、checkYes 不重置
//   (复用残留)、勾选发
//   SELECT_REFINING_RESPLACE
//   (事件名照旧), refresh
//   Replace 按 getStarPosList
//   (UpstarPriceConfig 全行,
//   Number(键) 真才入) 对
//   勾选 itemid 异或累积
//   1<<id 得 seletePos; open
//   重置 seletePos=0 勾选
//   残留可脱节。
// - 点击只透出意图: btnUpStar
//   无 seleteItem 静默无事;
//   UpstarConfig[wItemId] 缺行
//   旧 [wStar] 索引抛错显形;
//   当前星行缺失/满星行无
//   consume 时 getItemIDByCost2
//   (undefined) for-in 不迭代
//   缺口 0 照样发 19/8
//   (满星可点怪癖); 缺口:
//   首个不足项 type2 报 932、
//   勾选付费替换跳过、余报
//   该 id, 开 GaimItemWin 传
//   整个 {itemId,itemId2,
//   needNum} 对象 (与洗炼窗
//   传 id 不同), 已开窗则
//   无事; 无缺口发
//   19/8(series, seletePos)
//   无 tab 参数。txt_get 点击
//   路由行缺失旧 i.itemid
//   抛错显形, 否则开
//   GaimItemWin(itemid)。
// - close: 解绑 btnUpStar/
//   tabEq/scroller/事件,
//   equipArr/costGoods/curr
//   AttrArr/nextAttrArr 置
//   null, moneyArr 只
//   removeAll 不置 null 且
//   nextAttrArr 重复置 null
//   两次 (怪癖), seleteItem
//   =null、seletePos=0,
//   txt_get 点击不解绑。
// - 安全: ForgeUpStar* 全类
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
import { forgeSelectPos }
  from "./forge.mjs";
import { forgeRefiningPercent,
  forgeRefiningOverLength,
  FORGE_REFINING_ATTR_NAMES,
  FORGE_REFINING_EQUIP_TYPES }
  from "./forge_refining_skin_data.mjs";

export const FORGE_UPSTAR_TITLE =
  "升星";
export const FORGE_UPSTAR_BUTTONS =
  ["btnUpStar", "txt_get0",
   "txt_get1", "txt_get2"];
export const FORGE_UPSTAR_ITEM_COSTS =
  [852, 932, 954];
export const FORGE_UPSTAR_CURR_COLORS =
  ["0xbb8f5e", "0xcbc2b2"];
export const FORGE_UPSTAR_NEXT_COLORS =
  ["0xE0AE75", "0x28ee01"];
const ATTR_NAMES = {
  ...FORGE_REFINING_ATTR_NAMES,
  55: "麻痹,不可移动，不可释放技能",
  56: "经验增加一个数值",
  57: "复活保护状态", 58: "隐身",
  60: "杀戮值(pk值)的增减",
  61: "pk保护状态",
  62: "技能攻击的时候 攻击伤害追加n点",
  63: "增加神圣", 64: "护身效果",
  67: "麻痹时长", 68: "麻痹时长减免",
  71: "守护效果", 72: "挂机地图中",
  73: "死亡以后立刻回复的HP的比例",
  78: "坐骑最小物理防御增加",
  85: "灵刃CD", 86: "灵刃回复率",
  87: "灵刃回复值", 88: "剧毒几率",
  89: "剧毒伤害",
  90: "宝石增加的生命的增加",
  91: "冰冻", 92: "抗火率",
  93: "减少玩家死亡爆装备几率",
  94: "", 95: "御战",
  96: "百分比降低战士的伤害",
  97: "御法", 98: "固定比降低法师的伤害",
  99: "御道", 100: "固定比降低道士的伤害",
  101: "御怪", 102: "固定比降低怪物的伤害",
  103: "触发伤害减免的几率",
  104: "触发伤害减免的值",
  105: "触发伤害追加的几率",
  106: "触发伤害追加的值",
  107: "触发无视防御几率",
  108: "无视防御的值", 109: "抵扣伤害",
  110: "破战", 111: "百分比增加对战士的伤害",
  112: "破法", 113: "固定比增加对法师的伤害",
  114: "破道", 115: "固定比增加对道士的伤害",
  116: "破怪", 117: "固定比增加对怪物的伤害",
  118: "吃药效果减百分率",
  119: "攻击时候附加攻击输出的概率",
  120: "攻击时附加攻击输出的倍率增加",
  121: "伤害反弹概率", 122: "伤害反弹倍率",
  123: "会心一击附加攻击输出的概率",
  124: "新的变身属性", 125: "定身,不可移动，可释放技能",
  126: "",
};
const PERCENT_TYPES = new Set([
  6, 35, 54, 59, 64, 65, 66, 69, 70,
  74, 75, 79, 80, 81, 82, 83, 84, 86,
  88, 136, 138, 140, 141, 144]);
const DOUBLE_MAX = {
  11: "物攻：", 15: "魔法：",
  19: "道术：", 23: "物防：",
  27: "魔御：", 77: "攻魔道：",
};

// AttributeData.getItemAttStrByType
// (e, list, 0, false, true, c1, c2)
// + formatDoubleAttr 照录
export function forgeUpStarAttrStr(
    attr, list, c1, c2) {
  const type = attr.type;
  const name = ATTR_NAMES[type] ?? null;
  if (type === 76 || type === 77
      || (type >= 9 && type <= 28)) {
    const label = DOUBLE_MAX[type];
    if (!label) return "";
    const minType = type === 77
      ? 76 : type - 2;
    const val = (t) => (list ?? [])
      .find((a) => a.type === t)
      ?.value ?? 0;
    const range =
      `${val(minType)} - ${val(type)}`;
    return attr.value2
      ? `|C:0x2eb52d&T:${label}${range}`
        + `(+${attr.value2})|`
      : `${label}${range}`;
  }
  if (PERCENT_TYPES.has(type)) {
    const v =
      forgeRefiningPercent(attr.value);
    if (attr.value2)
      return "|C:0x2eb52d&T:"
        + `${name}：+${v}(`
        + forgeRefiningPercent(attr.value2)
        + ")|";
    return `|C:${c1}&T:${name}：|`
      + `|C:${c2}&T:+${v}|`;
  }
  if (type === 67 || type === 85) {
    const p = type === 67 ? "+" : "";
    const body = attr.value === 0
      ? "未激活"
      : attr.value >= 1e4
      ? `${p}${Math.floor(attr.value / 1e3)}秒`
      : `${p}${attr.value}毫秒`;
    return `|C:${c1}&T:${name}：|`
      + `|C:${c2}&T:${body}|`;
  }
  if (attr.value2)
    return "|C:0x2eb52d&T:"
      + `${name}：+${attr.value}`
      + `(${attr.value2})|`;
  return `|C:${c1}&T:${name}：|`
    + `|C:${c2}&T:+${attr.value}|`;
}
const attrItems = (attrs, colors, kind) =>
  (attrs ?? []).map((a) => ({
    kind, type: a.type, value: a.value,
    attrStr: forgeUpStarAttrStr(
      a, attrs, colors[0], colors[1]),
  })).filter((i) => i.attrStr !== "");

// ItemBase 赋值 (同洗炼窗复用
// 渲染器口径)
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

// UpstarData.sortEquip
const sortEquips = (tables, items, suit) => {
  if (!tables?.upstarRows
      || !tables?.itemView) return null;
  const out = [];
  const push = (item) => {
    if (!tables.upstarRows(item.wItemId))
      return;
    const view = tables.itemView(item.wItemId);
    if (!view) {
      out.push({ items: null, item,
        sortId: null, missingConf: true });
      return;
    }
    const t = view.type;
    const sortId = t === 4 ? 3 : t === 7 ? 4
      : t === 6 ? 5 : t === 3 ? 6
      : t === 8 ? 7 : t === 9 ? 8
      : t === 11 ? 10 : t === 12 ? 11
      : t === 13 ? 12 : t === 14 ? 13 : t;
    out.push({ items: view, item, sortId });
  };
  for (const it of items ?? []) push(it);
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
// (upstarRows/upstarPriceRows/
// stdItemRow/itemView/
// numericalIcon/getItemRouteRow);
// opened=false 未
// childrenCreated 皮肤默认;
// equips/suitEquips 装备实例
// (null=未接线未知, []=已知空);
// selectedIndex tabEq 选中;
// ownedCount(type,id)->数|null;
// checkedItemIds 付费勾选集;
// sectionOpenDay 开服天数
// (null 未知); result=19/8
// errcode 对象 {errcode};
// prev=上一帧同窗残留。
export function forgeUpStarSkinData({
  tables = null, opened = true,
  equips = null, suitEquips = null,
  selectedIndex = 0, ownedCount = null,
  checkedItemIds = [],
  sectionOpenDay = null,
  result = null, prev = null,
} = {}) {
  const data = {
    opened,
    title: FORGE_UPSTAR_TITLE,
    titleAssigned: false,
    tabVisible: false,
    tabAssigned: false,
    ruleId: 80,
    equipUnknown: false,
    equipItems: [],
    selectedIndex,
    selected: prev?.selected ?? null,
    item: itemBaseData(tables, null),
    itemVisible: true,
    itemAssigned: false,
    lbTitleText: prev?.lbTitleText
      ?? "黄金裁决",
    lbTitleVisible: true,
    iconNoVisible: false,
    btnReplaceVisible: false,
    lbFailVisible: false,
    lbFailText: "很遗憾您洗炼失败了",
    btnUpStarVisible: true,
    lbMaxVisible: false,
    lbMaxText: "已满星",
    rateLabelText: prev?.rateLabelText ?? "",
    stars: prev?.stars
      ? [...prev.stars]
      : Array.from({ length: 12 },
          () => "forge_xxbg"),
    txtGet: FORGE_UPSTAR_ITEM_COSTS
      .map((id) => ({ itemId: id,
        text: "", richText: null,
        visible: true, assigned: false,
        unknown: false })),
    currAttrItems: prev?.currAttrItems ?? [],
    nextAttrItems: prev?.nextAttrItems ?? [],
    costItems: prev?.costItems ?? [],
    moneyUnknown: false,
    moneyVisible: true,
    moneyItems: prev?.moneyItems ?? [],
    configMissing: false,
    maxStar: null,
    isMax: false,
    consume: null,
    seletePos: 0,
    checkedItemIds: [...checkedItemIds],
    outcome: null,
    tip: null,
    threwStage: null,
    buttons: [...FORGE_UPSTAR_BUTTONS],
  };
  if (!opened) {
    data.unassigned = 8;
    return data;
  }
  // showGetPropsView
  data.txtGet = FORGE_UPSTAR_ITEM_COSTS
    .map((id) => {
      const row = tables?.getItemRouteRow
        ? tables.getItemRouteRow(id)
        : null;
      if (!tables?.getItemRouteRow)
        return { itemId: id, text: "",
          richText: null, visible: true,
          assigned: false, unknown: true };
      if (!row)
        return { itemId: id, text: "",
          richText: null, visible: false,
          assigned: true, unknown: false };
      if (row.openParam) {
        if (sectionOpenDay == null)
          return { itemId: id, text: "",
            richText: null, visible: true,
            assigned: false, unknown: true };
        if (sectionOpenDay
            < row.openParam.openDay)
          return { itemId: id, text: "",
            richText: null, visible: false,
            assigned: true, unknown: false };
      }
      const show = !!(row.Route
        && row.itemstr);
      return { itemId: id,
        text: show ? row.itemstr : "",
        richText: show
          ? `<a><u>${row.itemstr}<u></a>`
          : null,
        visible: show, assigned: true,
        unknown: false };
    });
  // 装备列
  const sorted = equips == null ? null
    : sortEquips(tables, equips, suitEquips);
  if (sorted == null) {
    data.equipUnknown = true;
    data.equipItems = prev?.equipItems ?? [];
  } else {
    data.equipItems = sorted.map((e) => ({
      kind: "forgeUpStarEquip",
      wItemId: e.item.wItemId,
      series: e.item.series ?? null,
      wStar: e.item.wStar ?? 0,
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
  // open: moneyArr 全行
  const priceRows = tables?.upstarPriceRows
    ? tables.upstarPriceRows() : null;
  if (!priceRows) {
    data.moneyUnknown = true;
  } else {
    data.moneyItems = priceRows.map((r) => {
      const std = tables.stdItemRow
        ? tables.stdItemRow(r.itemid)
        : null;
      return {
        kind: "forgeUpStarMoney",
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
  data.seletePos = priceRows
    ? forgeSelectPos(priceRows,
        checkedItemIds) : 0;
  const costItemsFor = (consume) =>
    (consume ?? []).map((c) => {
      const have = ownedCount
        ? ownedCount(c.type, c.id) : null;
      const enough = have == null
        ? null : have >= c.count;
      const color = enough
        ? 15779990 : 15926018;
      return {
        kind: "forgeUpStarCost",
        type: c.type, id: c.id,
        count: c.count, have, enough,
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
  // showCurrentEquip
  data.lbMaxVisible = false;
  data.moneyVisible = true;
  if (!sel) {
    if (!data.equipUnknown) {
      data.itemVisible = false;
      data.lbTitleVisible = false;
      // seleteItem/curr/next/cost/
      // stars/rate 残留 prev
    }
  } else {
    const inst = sel.entry.item;
    data.selected = {
      wItemId: sel.wItemId,
      series: sel.series,
      wStar: inst.wStar ?? 0,
      entry: sel.entry };
    data.item = itemBaseData(tables, inst);
    data.itemAssigned = true;
    data.itemVisible = true;
    const std = tables?.stdItemRow
      ? tables.stdItemRow(inst.wItemId)
      : null;
    if (!std) data.threwStage = "lbTitle";
    else data.lbTitleText = std.name;
    data.lbTitleVisible = true;
    const star = inst.wStar ?? 0;
    data.stars = data.stars.map((_, i) =>
      star >= i + 1
        ? (star < 7 ? "forge_xx1"
          : "forge_xx2")
        : "forge_xxbg");
    const rows = tables?.upstarRows
      ? tables.upstarRows(inst.wItemId)
      : null;
    if (!rows) {
      data.configMissing = true;
      data.costItems = [];
      data.nextAttrItems = [];
      data.currAttrItems = [];
      data.moneyVisible = false;
    } else {
      const keys = Object.keys(rows);
      const maxStar =
        Number(keys[keys.length - 1]);
      data.maxStar = maxStar;
      const row = rows[star] ?? rows[star + 1];
      data.isMax = star >= maxStar;
      if (data.isMax) {
        data.rateLabelText = "";
        data.costItems = [];
        data.nextAttrItems = [];
        data.moneyVisible = false;
        data.lbMaxVisible = true;
        data.consume = row?.consume ?? null;
      } else {
        data.consume = row?.consume ?? null;
        data.costItems =
          costItemsFor(row?.consume);
        const next = rows[star + 1];
        data.rateLabelText =
          "当前成功率："
          + forgeRefiningPercent(next?.rate)
          + "\n失败会降星哟";
        data.nextAttrItems = attrItems(
          next?.attribute,
          FORGE_UPSTAR_NEXT_COLORS,
          "forgeUpStarNextAttr");
      }
      data.currAttrItems = attrItems(
        row?.attribute,
        FORGE_UPSTAR_CURR_COLORS,
        "forgeUpStarCurrAttr");
    }
  }
  // post_19_8
  if (result) {
    const e = result.errcode;
    data.outcome = e === 0 ? "success"
      : e === 4 ? "fail" : "none";
    data.tip = e === 1
      ? "|C:0xff7700&T:数据错误|"
      : e === 2
      ? "|C:0xff7700&T:当前位置无法升星|"
      : e === 3
      ? "|C:0xff7700&T:当前已是最大星级|"
      : null;
  }
  data.unassigned =
    4 // tabItem/btnReplace/iconNo/lbFail
    + (data.equipUnknown ? 1 : 0)
    + (data.moneyUnknown ? 1 : 0)
    + data.txtGet.filter(
        (t) => t.unknown).length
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
// 门槛链照旧 onClick/onGetProps。
export function forgeUpStarClickIntent(
    data, button, { tables = null,
      ownedCount = null,
      gaimOpen = false } = {}) {
  if (!data?.opened) return null;
  if (button.startsWith("txt_get")) {
    const idx = Number(button.slice(7));
    const id = FORGE_UPSTAR_ITEM_COSTS[idx];
    const row = tables?.getItemRouteRow
      ? tables.getItemRouteRow(id) : null;
    if (!row)
      return { kind: "throw",
        stage: "getItemRoute",
        itemId: id, reproduced: false };
    if (gaimOpen)
      return { kind: "silent",
        reproduced: false };
    return { kind: "openGaimItem",
      itemId: row.itemid ?? id,
      reproduced: false };
  }
  if (button !== "btnUpStar") return null;
  if (!data.selected)
    return { kind: "silent",
      reproduced: false };
  const rows = tables?.upstarRows
    ? tables.upstarRows(
        data.selected.wItemId) : null;
  if (!rows)
    return { kind: "throw",
      stage: "upstarConfig",
      reproduced: false };
  const row = rows[data.selected.wStar];
  // getItemIDByCost2: consume
  // 缺失 for-in 不迭代缺口 0
  let gap = { itemId: 0, itemId2: 0,
    needNum: 0 };
  for (const c of row?.consume ?? []) {
    const have = ownedCount
      ? ownedCount(c.type, c.id) : null;
    if (have == null)
      return { kind: "unknown",
        reproduced: false };
    if (have < c.count) {
      if (c.type === 2) {
        gap = { itemId: 932, itemId2: 0,
          needNum: 0 };
        break;
      }
      if (data.checkedItemIds
          .includes(c.id)) continue;
      gap = { itemId: c.id,
        itemId2: c.id,
        needNum: c.count - have };
      break;
    }
  }
  if (gap.itemId !== 0) {
    if (gaimOpen)
      return { kind: "silent",
        gap, reproduced: false };
    return { kind: "openGaimItem",
      gap, reproduced: false };
  }
  return { kind: "sendUpStar",
    series: data.selected.series,
    seletePos: data.seletePos,
    reproduced: false };
}

export function forgeUpStarListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id
      ?? info.attrs?.name;
    if (info.tag === "TabBar"
        && id === "tabItem")
      return [];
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
            "ForgeUpStarCurrAttrItemSkin" }));
    if (id === "listNextAttr")
      return (data?.nextAttrItems ?? [])
        .map((d) => ({ data: d,
          skinName:
            "ForgeUpStarNextArrtItemSkin" }));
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

export function forgeUpStarSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => k === "entry" ? undefined : v)
    : "none";
}

// 把数据赋值到绘制清单:
// tabItem/tabEq/listCurAttr/
// listNextAttr/listMoney/
// listGoods 宿主透出 + 条目
// 子件 + item/lbTitle/
// group_star 星图/btnUpStar/
// btnReplace/iconNo/lbFail/
// lbMax/rateLabel/txt_get0-2/
// ruleTips; 最后按父链重算
// effectiveVisible。
export function applyForgeUpStarSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    equipItems: 0, currAttrItems: 0,
    nextAttrItems: 0, moneyItems: 0,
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
      assigned: data.tabAssigned };
  }
  need("scroller");
  const tabEq = need("tabEq");
  if (tabEq) tabEq.runtimeData = {
    ...(tabEq.runtimeData ?? {}),
    equipUnknown: data.equipUnknown,
    selectedIndex: data.selectedIndex };
  for (const id of ["listCurAttr",
      "listNextAttr", "listGoods"])
    need(id);
  const listMoney = need("listMoney");
  setVisible(listMoney, data.moneyVisible);
  const itemHost = need("item");
  if (itemHost) {
    applyItemBase(itemHost, data.item);
    setVisible(itemHost, data.itemVisible);
  }
  const title = need("lbTitle");
  setLabel(title, data.lbTitleText,
    { assigned: data.itemAssigned });
  setVisible(title, data.lbTitleVisible);
  need("group_star");
  data.stars.forEach((source, i) => {
    setImage(need(`imgStar${i + 1}`), source);
  });
  setVisible(need("iconNo"),
    data.iconNoVisible);
  setVisible(need("btnReplace"),
    data.btnReplaceVisible);
  const btn = need("btnUpStar");
  setVisible(btn, data.btnUpStarVisible);
  if (btn) btn.runtimeData = {
    ...(btn.runtimeData ?? {}),
    action: "btnUpStar", label: "升  星",
    outcome: data.outcome, tip: data.tip };
  setLabel(need("lbFail"), data.lbFailText);
  setVisible(byId("lbFail"),
    data.lbFailVisible);
  setLabel(need("lbMax"), data.lbMaxText);
  setVisible(byId("lbMax"),
    data.lbMaxVisible);
  setLabel(need("rateLabel"),
    data.rateLabelText);
  data.txtGet.forEach((t, i) => {
    const el = need(`txt_get${i}`);
    setLabel(el, t.text,
      { richText: t.richText,
        assigned: t.assigned,
        itemId: t.itemId });
    setVisible(el, t.visible);
    if (el) el.runtimeData = {
      ...(el.runtimeData ?? {}),
      action: `txt_get${i}` };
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
    setVisible(r, true);
    if (d.kind === "forgeUpStarEquip") {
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
        wItemId: d.wItemId, wStar: d.wStar,
        sortId: d.sortId,
        missingConf: d.missingConf };
    } else if (
        d.kind === "forgeUpStarCurrAttr") {
      stats.currAttrItems++;
      setLabel(childOf(r, "txt_next"),
        d.attrStr, { richText: d.attrStr });
    } else if (
        d.kind === "forgeUpStarNextAttr") {
      stats.nextAttrItems++;
      setLabel(childOf(r, "txt_next"),
        d.attrStr, { richText: d.attrStr });
    } else if (d.kind === "forgeUpStarMoney") {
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
    } else if (d.kind === "forgeUpStarCost") {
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
        count: d.count };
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
