// 兵魂面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第三十四步, 系统面板): 把
// 兵魂四把阶/星/级/洗炼串 (58/1
// SoldierSoulStore) + soulWptableConfig/
// soulWeaponLorderConfig/soulWeaponLvConfig/
// soulWeaponstarConfig/soulWpRefiningConfig/
// soulWpReplaceConfig/soulWpViewConfig 七表
// + 余额/转生等开放条件按旧 view 赋值规则
// 喂给 SoldierSoulWinSkin 绘制清单; 左侧
// weaponTab (SoldierSoulTabSkin, 渲染器旧
// initUI 指定 SoldierSoulTabWin)、右侧
// tabBar (CommonTarBtnWinSkin2, 渲染器旧
// 代码指定 SoldierSoulTabBarWin) 本层
// listItemsFor 展开。子视图旧代码按
// soulWpViewConfig[选中].view 动态创建塞进
// infoGrp (升阶 OrderView/升级 LevelView/
// 升星 UpStarView/洗炼 UpRefineView, 皮肤
// 各自独立文件不在 Win EXML 引用闭包内):
// 调用方按 data.viewSkinClass 另建子视图
// 绘制清单 (同一 listItemsFor 展开其
// List), apply 时以 subList 传入合并进
// infoGrp (偏移+路径前缀, 插入序在
// tabBar 之前同旧显示序)。子视图列表:
// gCurList/gCurList0 (FourImagesAttrItem
// CurSkin)/gNextList/gNextList0 (NextSkin)
// /costList (FourImagesCostItemSkin)/
// listCurAttr (升星 ForgeUpStarCurrAttr
// ItemSkin, 洗炼 ForgeRefiningCurrAttr
// ItemSkin)/listNextAttr (ForgeUpStarNext
// ArrtItemSkin, Arrt 拼写怪癖照录)/
// listNewAttr (ForgeRefiningAttrItemSkin)/
// listGoods (ForgeRefiningNeedGoodsItem)/
// listMoney (ForgeRefiningMoneyItemSkin,
// 渲染器旧代码指定 SoldierSoulMoneyItem
// 非皮肤同名 ForgeRefiningMoneyItem)。
// 规则核旧 main.min.js 原文件
// SoldierSoulWin (initUI/setViewTabInfo/
// open/updateView/updateViewInfo/
// updateWeaponTabRed/updateViewTabRed) /
// SoldierSoulTabWin.dataChanged·refreshRed /
// SoldierSoulTabBarWin.dataChanged /
// SoldierSoulOrderView·LevelView (open/
// updateView/updateCostList) /
// SoldierSoulUpStarView (open/updateView/
// updateViewInfo/replaceItem/updateCost/
// upStarAttrBind) / SoldierSoulUpRefineView
// (open/updateInfo/updateView/updateViewInfo/
// refiningBind/refiningNewAttrBind/
// replaceItem/updateCost) /
// SoldierSoulMoneyItem.dataChanged /
// SoldierSoulMgr.getWeaponTypeRed·getIsUpLv
// / FourImagesAttrItemCurView·NextView.
// dataChanged / FourImagesCostItem.
// dataChanged / ForgeRefiningCurrAttrItem·
// NewAttrItem·CostGoodsItem.dataChanged /
// ForgeUpStarNextAttrItem.dataChanged /
// ItemBase.dataChanged / GetPropsView.
// getPropsTxt / AttributeData.
// getItemAttStrByType·formatDoubleAttr·
// getRiningItemAttStrByType / ZAJw.isRedDot·
// MPDpiB·sztgR (余额 balanceFor 注入,
// 名/图标复用 tables.costNameIcon) /
// mAYZL.isCheckOpen / MathUtils.GetPercent /
// hETx.getCStr·qYVI (富文本十进制/
// 十六进制色都认, 本层 soulRichSegments) / CommonUtils.
// overLength·overLengthChange (复用 ghost/
// strengthen 层) / CrmPU 语言串
// (System99「兵魂」/SoldierSoul_Text1-4
// 救主灵刃·剧毒裁决·霜之哀伤·血饮狂刀/
// SoldierSoul_MaxText「已达满级」/
// FourImages_MaxText「已达满阶」/Common_155
// 「获取道具」/Common_161「当前成功率：」/
// Common_230「阶」/Omission_txt59「当前
// 等级：」/txt60「下一等级：」/txt142
// 「失败会降星哟」/txt143「当前阶数：」/
// txt144「下一阶数：」/Refining_Text2
// 「/个替换」/Text3「查看详情」/Chine_
// Number_0-99 中文数字/ATTROBJ 属性名
// 复用 title 层 TITLE_ATTR_NAMES):
// - Win initUI: dragDropUI 标题「兵魂」,
//   weaponTab 喂 soulWptableConfig 全行
//   (整数键序=type 升序), 行 weaponIcon=
//   tabImg/weaponName=wpname (图片名);
//   setViewTabInfo: soulWpViewConfig 行经
//   isCheckOpen(showLimit) 过滤喂 tabBar
//   (真实表升星/洗炼 showLimit zsLevel4),
//   行 txtIcon1=icon+「1」/txtIcon2=icon+
//   「2」; open lastIndex=0/weaponTab
//   selectedIndex=0 (本层 tabIndex/
//   weaponIndex 注入, 旧点击切换属交互层)。
//   isCheckOpen 条件字段 level/openDay/
//   zsLevel/vip/office/smLevel/ngLevel:
//   本层以 level/circle/sectionOpenDay
//   求值, 其余字段有值或上下文未喂时
//   未知 null 计数、页签保留显形不冒充
//   (调用方可注入 checkOpen 全量求值,
//   切片走 sys26 globalData.checkOpen)。
//   updateView: ruleTips.ruleId=选中武器
//   ruleid 或 0 (tips 窗不复刻计数),
//   curPanel 按 view 类创建 open(type)。
// - 红点 getWeaponTypeRed(type,kind):
//   无条目 0; kind1 下一阶行 cost
//   isRedDot (逐项余额>=count); kind2
//   下一级行 cost, 有 limit 时先
//   soulOrder>=limit[0].lv 才看 isRedDot
//   (真实级表无 limit); kind3/4 恒 0。
//   weaponTab 行 refreshRed(lastIndex+1)
//   (页签下标+1 非 view type, 过滤后
//   错位怪癖照录); redPoint1/2=任一武器
//   kind1/2 红。余额未喂时红点未知
//   null 计数、按假显形 (旧恒有背包/
//   属性)。getWeaponRed/getWeaponTabRed
//   是主界面入口红点 (SystemOpen[20]
//   门槛) 非本面板, 只标注不赋值。
// - 升阶 OrderView.updateView: 先隐
//   specialCur/NextLab+gCur/gNextList0、
//   gCur/gNextList.verticalCenter=65.5
//   (皮肤写 17, 赋值覆盖, apply 平移
//   清单矩形), weaponTips=「sw_bh_」+id,
//   weaponMc 特效 eff_bh{id} 不复刻计数。
//   无条目时其余皮肤默认照旧。当前阶行
//   缺失: gCurList 隐、curLV「当前阶数：
//   0」、curOrder「零阶」硬编码; 有行:
//   curLV「当前阶数：」+阶、curOrder=
//   getCStr(阶)+「阶」 (0-99 中文数字,
//   表外空串), 属性行逐 attr
//   getItemAttStrByType(attr,attrs) 空串
//   过滤 (双值只上限型出行、当前/下一
//   同格式带名, 复用 meridian 层口径),
//   buffattr 有则 specialCurLab+
//   gCurList0 显、verticalCenter=18,
//   buff 行 (attr,attrs,1,false,true,
//   0xD48842,0xF4D1A4) 富文本双色
//   (真实表仅 pos4 血饮有 buffattr,
//   pos1 只有 buffid 不出特殊列)。
//   下一阶行缺失: gNextList/nextLv 隐、
//   lbMax0/lbMax 显、lbMax=武器名+
//   「已达满阶」; 有行 nextLv「下一阶数：
//   」+阶、buff 下一列色 0x28ee01。
//   updateCostList: redPoint=kind1 红,
//   下一阶行 cost 喂 costList (FourImages
//   CostItem: 余额/count overLengthChange
//   够绿 0x28ee01/不够红 0xe50000 尾
//   0xe0ae75, iconGoods=convertItemIcon
//   图标), txt_get 先 open 富文本下划线
//   「获取道具」, cost 首项 id 走
//   getPropsTxt 路由表覆盖 (无行隐/
//   openDay 未到隐/Route+itemstr 显
//   下划线, 开服天数未喂未知计数),
//   cost 空 txt_get 隐, 无下一行
//   txt_get/costList 隐。
// - 升级 LevelView: weaponName=wpname
//   图片 (配置行缺失不赋), weaponTips
//   仅 id4「sw_bh_Lv_4」其余空串照赋;
//   curLV「当前等级：」+级/curOrder
//   BitmapLabel 数字串, 当前行缺失
//   gCurList 隐+文案归 0; 满级 lbMax=
//   武器名+「已达满级」; 其余同升阶
//   (无 buff 列, 红点 kind2)。
// - 升星 UpStarView: lbTitle=武器名、
//   itemIcon=itemIconArr[id-1] 硬编码
//   [13538,13539,13537,13540] (与洗炼
//   共用同一数组); 无条目只赋这两项+
//   replaceItem (listMoney 皮肤默认显
//   故喂替代行)。星图 imgStar1-12:
//   <=curStar 亮, curStar<7 forge_xx1
//   否则 forge_xx2, 其余 forge_xxbg。
//   当前星行缺失 listCurAttr 隐; 属性
//   行 (attr,attrs,0,false,true,当前
//   0xbb8f5e/0xcbc2b2, 下一 0xE0AE75/
//   0x28ee01) 双值行无色平文怪癖照录。
//   下一星行: upTips=limitMsg 富文本
//   0xff7700 或空, listNextAttr/
//   listMoney 显、lbMax 隐, rateLabel=
//   「当前成功率：」+GetPercent(rate,
//   1e4)+换行+「失败会降星哟」; 满星
//   upTips 空、listNextAttr/listMoney
//   隐、lbMax 显 (皮肤文案「已满星」
//   从不赋值)、rateLabel 空。
//   listGoods=下一星 consume (updateCost
//   只在有条目时调, curStarLv 残留怪癖
//   无条目不触发), 无下一行隐+空列。
//   replaceItem 只在 listMoney 显时喂
//   soulWpReplaceConfig[1][id] 经
//   isCheckOpen(showlimit 小写) 过滤行,
//   无行空列但 visible 不改。
// - 洗炼 UpRefineView: open lbShowDesc
//   富文本 0xe68246 下划线「查看详情」、
//   lbReplaceState/lbFail/btnReplace
//   先隐; itemIcon 同升星数组;
//   updateViewInfo: soulTopLine==
//   soulRefine 时待替换视空 (本层派生
//   不改 Store), btnReplace=待替换非空,
//   listCurAttr 逐 soulTopLine 段
//   getRiningItemAttStrByType(attr,色,色)
//   色表 attrColor 十进制数照录
//   (11:14838538/15:45296/19:16746752/
//   23,27:16776960/5:14214305/33,29:
//   14024885/35,31:14325396, 未映射
//   平文「名： +值」多一空格, 百分比型
//   集合比当前行少 35/64/86/88/140),
//   listNewAttr 逐待替换段同式+sort
//   (与当前同 type 比值 1升/2降/0平,
//   无同 type 残留初值 1 升箭头怪癖,
//   多同 type 末条胜), 渲染器 iconUp/
//   Down/Flat 三选一。refineOutcome
//   注入 58/3 回包态: auto 自动替换
//   lbReplaceState 显+listNewAttr 以
//   当前串自比 (全平), fail lbFail 显+
//   listNewAttr 空, 缺省 open 态。
//   updateCost: upTips=洗炼行 limitMsg
//   富文本或空, listGoods=consume,
//   无洗炼行 upTips 空+listGoods 隐+
//   空列; replaceItem 同升星 kind2
//   (listMoney 皮肤默认显恒喂)。
// - listGoods 项 ForgeRefiningCostGoods
//   Item: itembase.data={type,id,count0}
//   (ItemBase: type0 StdItems 品质底/
//   icon/iseffect yan_ 图, 其余
//   NumericalIcon 图标+quality_0 底,
//   数量 0 不显, itemEff 不复刻计数),
//   lbGoodsNum 富文本十进制色
//   15779990 够/15926018 不够: type>0
//   只显 overLength(count) 不显持有
//   怪癖照录, type0 显持有/count 尾
//   0xf0c896; lbIsMoney 从不赋值皮肤
//   默认隐照旧。listMoney 项
//   SoldierSoulMoneyItem: lbMoney=
//   「|C:2682369&T:{price.count}|C:
//   0xdcb789&T:{price 名}/个替换|C:
//   0xe68246&T:{物品名}|」, StdItems
//   或 price 名缺行旧不赋值计数,
//   checkYes 勾选注入 checkedReplaceIdx
//   (CheckBox3 down forge_gou2/up
//   forge_gou1 换图), seletePos=勾选
//   idx 位掩码异或透出 (发包属交互层)。
// 副作用不复刻 (交互层): 升阶/升星/升级
// 发 58/2、洗炼 58/3、替换确认窗+58/4、
// 获取途径窗 GaimItemWin、洗炼详情窗
// ForgeRefiningAttrShowView、规则 tips
// 窗、hover tips、payResultMC 成功失败
// 特效 (升星 err0/11)、weaponMc 武器
// 特效、页签/武器点击切换, 覆盖层只读
// 赋值不发包。未赋值计数: weaponMc
// 特效、payResultMC、获取途径窗、洗炼
// 详情窗、替换确认窗、规则 tips 窗、
// ItemBase itemEff、lbIsMoney、
// FourImagesAttrItemCur arrow。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数。
import { resolveSource } from "./exml.mjs";
import { meridianAttrLine }
  from "./meridian_skin_data.mjs";
import { strengthenOverLength }
  from "./strengthen_skin_data.mjs";
import { ghostOverLength }
  from "./ghost_skin_data.mjs";
import { TITLE_ATTR_NAMES }
  from "./title_skin_data.mjs";

export const SOUL_WEAPON_NAMES = {
  1: "救主灵刃", 2: "剧毒裁决",
  3: "霜之哀伤", 4: "血饮狂刀",
};
export const SOUL_VIEW_KINDS = {
  1: "order", 2: "level", 3: "star", 4: "refine",
};
export const SOUL_VIEW_SKIN_CLASSES = {
  1: "SoldierSoulOrderViewSkin",
  2: "SoldierSoulLevelViewSkin",
  3: "SoldierSoulUpStarViewSkin",
  4: "SoldierSoulUpRefineViewSkin",
};
export const SOUL_VIEW_SKIN_RELS = {
  1: "resource/eui_skins/web/soldierSoul/"
    + "SoldierSoulOrderViewSkin.exml",
  2: "resource/eui_skins/web/soldierSoul/"
    + "SoldierSoulLevelViewSkin.exml",
  3: "resource/eui_skins/web/soldierSoul/"
    + "SoldierSoulUpStarViewSkin.exml",
  4: "resource/eui_skins/web/soldierSoul/"
    + "SoldierSoulUpRefineViewSkin.exml",
};
const ITEM_ICON_ARR = ["13538", "13539",
  "13537", "13540"];
const REFINE_ATTR_COLOR = {
  11: 14838538, 15: 45296, 19: 16746752,
  23: 16776960, 27: 16776960, 5: 14214305,
  33: 14024885, 29: 14024885, 35: 14325396,
  31: 14325396,
};
const PCT_CUR = new Set([6, 35, 54, 59, 64, 65,
  66, 69, 70, 74, 75, 79, 80, 81, 82, 83, 84, 86,
  88, 136, 138, 140, 141, 144]);
const PCT_REFINE = new Set([6, 54, 59, 65, 66,
  69, 70, 74, 75, 79, 80, 81, 82, 83, 84, 136,
  138, 141, 144]);
const DOUBLE_MAX = {
  11: ["物攻：", 9, 11], 15: ["魔法：", 13, 15],
  19: ["道术：", 17, 19], 23: ["物防：", 21, 23],
  27: ["魔御：", 25, 27], 77: ["攻魔道：", 76, 77],
};
const CHINE_DIGITS = ["零", "一", "二", "三",
  "四", "五", "六", "七", "八", "九"];

// 旧 hETx.getCStr: language_Chine_Number_
// 0-99 表, 表外空串
export function soulChineseNumber(n) {
  if (!Number.isInteger(n) || n < 0 || n > 99)
    return "";
  if (n < 10) return CHINE_DIGITS[n];
  const tens = Math.floor(n / 10), ones = n % 10;
  const head = tens === 1 ? "十"
    : `${CHINE_DIGITS[tens]}十`;
  return ones ? head + CHINE_DIGITS[ones] : head;
}

const getPercent = (v) => Number.isNaN(v)
  ? "0%" : `${Math.round(v / 10000 * 10000) / 100}%`;
const attrName = (type) =>
  TITLE_ATTR_NAMES[type] ?? "null";

// 旧 getItemAttStrByType(attr, attrs, n, s, a,
// r, o) 带色变体 (buff/升星); 无色调用与
// meridianAttrLine(attr, attrs, false) 等价
export function soulAttrLine(attr, attrs, {
  n = 0, r = null, o = null,
} = {}) {
  if (!r && !o)
    return meridianAttrLine(attr, attrs, false);
  const l = attr?.type, v = attr?.value ?? 0;
  const v2 = attr?.value2 ?? 0;
  if ((l >= 9 && l <= 28) || l === 76 || l === 77) {
    const dbl = DOUBLE_MAX[l];
    if (!dbl) return "";
    const first = (t) =>
      (attrs ?? []).find((a) => a?.type === t)?.value
      ?? 0;
    const range = `${first(dbl[1])} - ${first(dbl[2])}`;
    // formatDoubleAttr: n=1 且双色富文本,
    // n=0 双值行无色平文 (升星怪癖)
    return n === 1
      ? `|C:${r}&T:${dbl[0]}||C:${o}&T:${range}|`
      : dbl[0] + range;
  }
  const name = attrName(l);
  if (PCT_CUR.has(l))
    return v2
      ? `|C:0x2eb52d&T:${name}：+${getPercent(v)}`
        + `(${getPercent(v2)})|`
      : `|C:${r}&T:${name}：||C:${o}&T:`
        + `+${getPercent(v)}|`;
  if (l === 67 || l === 85) {
    const plus = l === 67 ? "+" : "";
    const val = v === 0 ? "未激活"
      : v >= 10000 ? `${plus}${Math.floor(v / 1000)}秒`
      : `${plus}${v}毫秒`;
    return `|C:${r}&T:${name}：||C:${o}&T:${val}|`;
  }
  return v2
    ? `|C:0x2eb52d&T:${name}：+${v}(${v2})|`
    : `|C:${r}&T:${name}：||C:${o}&T:+${v}|`;
}

// 旧 getRiningItemAttStrByType(attr, 色, 色)
export function soulRefineAttrLine(attr) {
  const color = REFINE_ATTR_COLOR[attr?.type]
    ?? null;
  const name = attrName(attr?.type);
  const v = attr?.value ?? 0;
  const val = PCT_REFINE.has(attr?.type)
    ? `+${getPercent(v)}` : `+${v}`;
  return color
    ? `|C:${color}&T:${name}：||C:${color}&T:${val}|`
    : `${name}： ${val}`;
}


// 富文本 |C:色&T:文| 解析: 色可十进制
// (2682369/15779990 等旧怪癖) 或 0x 十六
// 进制; 末段无闭合 | 时取到串尾 (消耗项
// 旧拼串缺闭合照录); <u> 下划线标记剥除
// 并透出 underline
export function soulRichSegments(raw) {
  if (raw == null)
    return { text: null, segments: [],
             underline: false };
  const s = String(raw);
  const segments = [];
  let underline = false;
  const push = (text, color) => {
    if (text.includes("<u>")) underline = true;
    const clean = text.replace(/<\/?u>/g, "");
    if (clean) segments.push({ text: clean,
      color });
  };
  // 段间单个 | 既闭合又开启下一段
  // ("|C:a&T:80|C:b&T:x|"), 逐段扫描
  let i = 0;
  while (i < s.length) {
    const start = s.indexOf("|C:", i);
    if (start < 0) { push(s.slice(i), null); break; }
    if (start > i) push(s.slice(i, start), null);
    const amp = s.indexOf("&T:", start);
    if (amp < 0) { push(s.slice(start), null); break; }
    const color = s.slice(start + 3, amp);
    const next = s.indexOf("|C:", amp + 3);
    let end = next < 0 ? s.length : next;
    let text = s.slice(amp + 3, end);
    if (text.endsWith("|"))
      text = text.slice(0, -1);
    push(text, color);
    i = end;
  }
  return { text: segments.map((x) => x.text)
             .join(""),
           segments, underline };
}

const richItem = (kind, raw, extra = {}) => {
  const rich = soulRichSegments(raw);
  return { kind, raw, text: rich.text,
           segments: rich.segments, ...extra };
};
const attrItems = (kind, attrs, opts = {}) =>
  (attrs ?? []).map((attr) => ({
    attr, raw: soulAttrLine(attr, attrs, opts),
  })).filter((x) => x.raw !== "")
    .map((x, index) => richItem(kind, x.raw, {
      index, type: x.attr.type,
      value: x.attr.value }));

// store: SoldierSoulStore 形 (getById/loaded);
// tables: ConfigTables 形 (soulIds/soulRow/
// soulOrderRow/soulLevelRow/soulStarRow/
// soulRefiningRow/soulReplaceRows/
// soulViewRows/costNameIcon/itemView/
// getItemRouteRow); tabIndex 右侧页签下标
// (旧 lastIndex), weaponIndex 左侧武器
// 下标; balanceFor(type,id)->余额|null;
// level/circle/sectionOpenDay 开放条件
// 上下文; checkOpen(cond)->bool|null 全量
// 求值注入 (优先); checkedReplaceIdx 替代
// 材料勾选 idx; refineOutcome 洗炼回包态
// null|"auto"|"fail"
export function soldierSoulSkinData({
  store = null, tables = null, tabIndex = 0,
  weaponIndex = 0, balanceFor = null,
  level = null, circle = null,
  sectionOpenDay = null, checkOpen = null,
  checkedReplaceIdx = [], refineOutcome = null,
} = {}) {
  const data = {
    loaded: !!store?.loaded, title: "兵魂",
    tabIndex: 0, weaponIndex: 0, weaponId: null,
    viewType: null, viewKind: null,
    viewSkinClass: null, ruleId: 0,
    viewTabs: [], weaponTabs: [],
    redPoint1: null, redPoint2: null,
    redUnknown: 0, balanceUnknown: 0,
    openUnknown: 0, txtGetUnknown: 0,
    missingConf: 0, sub: null,
    // weaponMc 特效/payResultMC/获取途径窗/
    // 洗炼详情窗/替换确认窗/规则 tips 窗/
    // ItemBase itemEff/lbIsMoney/arrow
    unassigned: 9,
  };
  if (!tables?.soulIds) return data;
  const ctx = { tables, balanceFor,
    sectionOpenDay, data };
  const openOf = (cond) => {
    if (!cond) return true;
    if (checkOpen) {
      const v = checkOpen(cond);
      if (v == null) data.openUnknown++;
      return v;
    }
    let unknown = false;
    const checks = [
      [cond.level, level], [cond.openDay,
        sectionOpenDay], [cond.zsLevel, circle]];
    for (const [need, have] of checks) {
      if (!need) continue;
      if (have == null) unknown = true;
      else if (have < need) return false;
    }
    if (cond.vip || cond.office || cond.smLevel
        || cond.ngLevel) unknown = true;
    if (unknown) data.openUnknown++;
    return unknown ? null : true;
  };
  const haveOf = (type, id) => {
    const raw = balanceFor ? balanceFor(type, id)
      : null;
    if (raw == null) data.balanceUnknown++;
    return { have: raw ?? 0, haveKnown: raw != null };
  };
  // 旧 getWeaponTypeRed: 0/1, 余额未知 null
  const weaponRed = (type, kind) => {
    const entry = store?.getById?.(type) ?? null;
    if (!entry) return 0;
    let row = null;
    if (kind === 1)
      row = tables.soulOrderRow(type,
        entry.soulOrder + 1);
    else if (kind === 2) {
      row = tables.soulLevelRow(type,
        entry.soulLv + 1);
      if (row?.limit
          && entry.soulOrder < row.limit[0].lv)
        return 0;
    } else return 0;
    if (!row?.cost) return 0;
    let unknown = false;
    for (const c of row.cost) {
      const { have, haveKnown } = haveOf(c.type,
        c.id);
      if (!haveKnown) unknown = true;
      else if (have < c.count) return 0;
    }
    return unknown ? null : 1;
  };
  // 右侧页签 (isCheckOpen 过滤, 未知保留)
  const viewRows = (tables.soulViewRows?.() ?? [])
    .filter((row) => openOf(row.showLimit) !== false);
  const tab = Math.min(Math.max(tabIndex, 0),
    Math.max(viewRows.length - 1, 0));
  data.tabIndex = tab;
  const viewRow = viewRows[tab] ?? null;
  data.viewType = viewRow?.type ?? null;
  data.viewKind = SOUL_VIEW_KINDS[data.viewType]
    ?? null;
  data.viewSkinClass =
    SOUL_VIEW_SKIN_CLASSES[data.viewType] ?? null;
  if (viewRow && !data.viewKind) data.missingConf++;
  data.viewTabs = viewRows.map((row, index) => ({
    kind: "soulViewTab", index, type: row.type,
    view: row.view ?? null, icon: row.icon ?? null,
    txtIcon1: row.icon != null ? `${row.icon}1`
      : null,
    txtIcon2: row.icon != null ? `${row.icon}2`
      : null,
    selected: index === tab,
  }));
  // 左侧武器页签 + 红点 (refreshRed(tab+1))
  const weaponIds = tables.soulIds();
  const wIndex = Math.min(Math.max(weaponIndex, 0),
    Math.max(weaponIds.length - 1, 0));
  data.weaponIndex = wIndex;
  data.weaponId = weaponIds[wIndex] ?? null;
  const reds1 = [], reds2 = [];
  const redById = new Map();
  data.weaponTabs = weaponIds.map((id, index) => {
    const row = tables.soulRow(id);
    if (!row) data.missingConf++;
    const red1 = weaponRed(id, 1);
    const red2 = weaponRed(id, 2);
    reds1.push(red1);
    reds2.push(red2);
    redById.set(id, [red1, red2]);
    const red = tab === 0 ? red1
      : tab === 1 ? red2 : 0;
    if (red == null) data.redUnknown++;
    return {
      kind: "soulWeaponTab", index, type: id,
      tabImg: row?.tabImg ?? null,
      wpname: row?.wpname ?? null,
      selected: index === wIndex, red,
    };
  });
  const anyRed = (reds) => reds.some((r) => r)
    ? true : reds.some((r) => r == null)
    ? null : false;
  data.redPoint1 = anyRed(reds1);
  data.redPoint2 = anyRed(reds2);
  const weaponRow = data.weaponId != null
    ? tables.soulRow(data.weaponId) : null;
  data.ruleId = weaponRow?.ruleid
    ? weaponRow.ruleid : 0;
  if (data.weaponId == null || !data.viewKind)
    return data;
  const id = data.weaponId;
  const entry = store?.getById?.(id) ?? null;
  const name = SOUL_WEAPON_NAMES[id] ?? null;
  if (!name) data.missingConf++;
  const costItems = (cost) => (cost ?? [])
    .map((c) => {
      const { have, haveKnown } = haveOf(c.type,
        c.id);
      const enough = have >= c.count;
      const icon = tables.costNameIcon?.(c.type,
        c.id)?.icon ?? null;
      if (icon == null) data.missingConf++;
      const haveText = strengthenOverLength(have);
      const needText = strengthenOverLength(c.count);
      return {
        kind: "soulCost", type: c.type, id: c.id,
        count: c.count, have, haveKnown, enough,
        text: `${haveText}/${needText}`,
        segments: [
          { text: haveText, color: enough
            ? "0x28ee01" : "0xe50000" },
          { text: `/${needText}`,
            color: "0xe0ae75" }],
        iconSource: icon != null ? `${icon}` : null,
        missingConf: icon == null,
      };
    });
  // txt_get getPropsTxt 路由 (同 ghost 层)
  const txtGetFor = (cost) => {
    if (!cost?.length)
      return { text: null, visible: false,
               underline: false };
    const route = tables.getItemRouteRow?.(
      cost[0].id) ?? null;
    if (!route)
      return { text: null, visible: false,
               underline: false };
    if (route.openParam?.openDay) {
      if (sectionOpenDay == null) {
        data.txtGetUnknown++;
        return { text: null, visible: null,
                 underline: false };
      }
      if (sectionOpenDay < route.openParam.openDay)
        return { text: null, visible: false,
                 underline: false };
    }
    return route.Route && route.itemstr
      ? { text: route.itemstr, visible: true,
          underline: true }
      : { text: null, visible: false,
          underline: false };
  };
  const goodsItems = (consume) => (consume ?? [])
    .map((c) => {
      const { have, haveKnown } = haveOf(c.type,
        c.id);
      const enough = have >= c.count;
      const color = enough ? "15779990"
        : "15926018";
      const raw = c.type > 0
        ? `|C:${color}&T:`
          + `${ghostOverLength(c.count)}`
        : `|C:${color}&T:${ghostOverLength(have)}`
          + `|C:0xf0c896&T:/`
          + `${ghostOverLength(c.count)}`;
      const rich = soulRichSegments(raw);
      let bgSource = null, iconSource = null,
        nuSource = "", nuVisible = false,
        missing = false;
      if (c.type) {
        bgSource = "quality_0";
        const icon = tables.costNameIcon?.(c.type,
          c.id)?.icon ?? null;
        iconSource = icon != null ? `${icon}` : null;
        missing = icon == null;
      } else {
        const view = tables.itemView?.(c.id) ?? null;
        if (view) {
          bgSource = `quality_${view.quality}`;
          iconSource = view.icon != null
            ? `${view.icon}` : null;
          nuSource = view.iseffect
            ? `yan_${view.iseffect}` : "";
          nuVisible = !!view.iseffect;
        } else missing = true;
      }
      if (missing) data.missingConf++;
      return {
        kind: "soulGoods", type: c.type, id: c.id,
        count: c.count, have, haveKnown, enough,
        raw, text: rich.text,
        segments: rich.segments,
        bgSource, iconSource, countText: "",
        nuSource, nuVisible, missingConf: missing,
      };
    });
  const moneyItems = (kind) => {
    const rows = tables.soulReplaceRows?.(kind, id)
      ?? [];
    const checked = new Set(checkedReplaceIdx);
    return rows
      .filter((row) => openOf(row.showlimit)
        !== false)
      .map((row) => {
        const price = row.price ?? {};
        const priceName = tables.costNameIcon?.(
          price.type, price.id)?.name ?? null;
        const itemName = tables.itemView?.(
          row.itemid)?.name ?? null;
        const missing = priceName == null
          || itemName == null;
        if (missing) data.missingConf++;
        const raw = missing ? null
          : `|C:2682369&T:${price.count}`
            + `|C:0xdcb789&T:${priceName}/个替换`
            + `|C:0xe68246&T:${itemName}|`;
        const rich = raw
          ? soulRichSegments(raw)
          : { text: null, segments: [] };
        return {
          kind: "soulMoney", idx: row.idx,
          type: row.type, itemid: row.itemid,
          price, raw, text: rich.text,
          segments: rich.segments,
          checked: checked.has(row.idx),
          missingConf: missing,
        };
      });
  };
  const selectMaskOf = (items) => items
    .filter((m) => m.checked)
    .reduce((mask, m) => mask ^ (1 << m.idx), 0);
  // 升阶/升级共形 (Order/Level updateView+
  // updateCostList)
  const orderLevelSub = (kind) => {
    const isOrder = kind === "order";
    const curVal = entry
      ? (isOrder ? entry.soulOrder : entry.soulLv)
      : null;
    const rowOf = (v) => isOrder
      ? tables.soulOrderRow(id, v)
      : tables.soulLevelRow(id, v);
    const sub = {
      kind, weaponId: id, assigned: !!entry,
      curVal,
      weaponTipsSource: isOrder ? `sw_bh_${id}`
        : id === 4 ? "sw_bh_Lv_4" : "",
      weaponNameSource: isOrder ? null
        : weaponRow?.wpname ?? null,
      curLVText: null, curOrderText: null,
      curVisible: null, curItems: [],
      nextVisible: null, nextLvText: null,
      nextItems: [], lbMaxVisible: null,
      lbMax0Visible: null, lbMaxText: null,
      specialCurVisible: isOrder ? false : null,
      specialNextVisible: isOrder ? false : null,
      curBuffItems: [], nextBuffItems: [],
      gCurVerticalCenter: isOrder ? 65.5 : null,
      gNextVerticalCenter: isOrder ? 65.5 : null,
      costs: [], costVisible: null,
      txtGet: { text: "获取道具", visible: true,
                underline: true },
      redPoint: redById.get(id)?.[isOrder ? 0 : 1]
        ?? null,
    };
    if (sub.redPoint == null) data.redUnknown++;
    if (!entry) return sub;
    const curRow = rowOf(curVal);
    const curLabel = isOrder ? "当前阶数："
      : "当前等级：";
    if (curRow) {
      sub.curVisible = true;
      sub.curLVText = curLabel + curVal;
      sub.curOrderText = isOrder
        ? soulChineseNumber(curVal) + "阶"
        : `${curVal}`;
      sub.curItems = attrItems("soulAttrCur",
        curRow.attr);
      if (isOrder && curRow.buffattr) {
        sub.curBuffItems = attrItems(
          "soulBuffCur",
          Object.values(curRow.buffattr),
          { n: 1, r: "0xD48842", o: "0xF4D1A4" });
        sub.specialCurVisible = true;
        sub.gCurVerticalCenter = 18;
      }
    } else {
      sub.curVisible = false;
      sub.curLVText = curLabel + 0;
      sub.curOrderText = isOrder ? "零阶" : "0";
    }
    const nextRow = rowOf(curVal + 1);
    if (nextRow) {
      sub.nextVisible = true;
      sub.lbMaxVisible = false;
      sub.lbMax0Visible = false;
      sub.nextLvText = (isOrder ? "下一阶数："
        : "下一等级：") + (curVal + 1);
      sub.nextItems = attrItems("soulAttrNext",
        nextRow.attr);
      if (isOrder && nextRow.buffattr) {
        sub.nextBuffItems = attrItems(
          "soulBuffNext",
          Object.values(nextRow.buffattr),
          { n: 1, r: "0xD48842", o: "0x28ee01" });
        sub.specialNextVisible = true;
        sub.gNextVerticalCenter = 18;
      }
      sub.costs = costItems(nextRow.cost);
      sub.costVisible = true;
      sub.txtGet = txtGetFor(nextRow.cost);
    } else {
      sub.nextVisible = false;
      sub.lbMaxVisible = true;
      sub.lbMax0Visible = true;
      sub.lbMaxText = (name ?? "")
        + (isOrder ? "已达满阶" : "已达满级");
      sub.costVisible = false;
      sub.txtGet = { text: null, visible: false,
                     underline: false };
    }
    return sub;
  };
  const starSub = () => {
    const sub = {
      kind: "star", weaponId: id,
      assigned: !!entry,
      lbTitle: name,
      itemIconSource: ITEM_ICON_ARR[id - 1] ?? "",
      curStar: entry?.soulStar ?? null,
      stars: [], curVisible: null, curItems: [],
      nextVisible: null, nextItems: [],
      lbMaxVisible: null, rateText: null,
      upTips: null, goods: [], goodsVisible: null,
      money: [], moneyVisible: null,
      selectMask: 0,
    };
    if (entry) {
      const cur = entry.soulStar;
      sub.stars = Array.from({ length: 12 },
        (_, i) => ({
          index: i + 1,
          source: i + 1 <= cur
            ? cur < 7 ? "forge_xx1" : "forge_xx2"
            : "forge_xxbg",
        }));
      const curRow = tables.soulStarRow(id, cur);
      sub.curVisible = !!curRow;
      if (curRow)
        sub.curItems = attrItems("soulStarCur",
          curRow.attribute,
          { r: "0xbb8f5e", o: "0xcbc2b2" });
      const nextRow = tables.soulStarRow(id,
        cur + 1);
      if (nextRow) {
        sub.upTips = nextRow.limitMsg
          ? richItem("soulUpTips",
              `|C:0xff7700&T:${nextRow.limitMsg}|`)
          : { text: "", segments: [] };
        sub.nextVisible = true;
        sub.moneyVisible = true;
        sub.lbMaxVisible = false;
        sub.nextItems = attrItems("soulStarNext",
          nextRow.attribute,
          { r: "0xE0AE75", o: "0x28ee01" });
        sub.rateText = "当前成功率："
          + `${getPercent(nextRow.rate)}\n`
          + "失败会降星哟";
        sub.goods = goodsItems(nextRow.consume);
        sub.goodsVisible = true;
      } else {
        sub.upTips = { text: "", segments: [] };
        sub.nextVisible = false;
        sub.lbMaxVisible = true;
        sub.rateText = "";
        sub.moneyVisible = false;
        sub.goodsVisible = false;
      }
    }
    // replaceItem: listMoney 显 (无条目皮肤
    // 默认显) 才喂
    if (sub.moneyVisible !== false) {
      sub.money = moneyItems(1);
      if (sub.moneyVisible == null)
        sub.moneyVisible = true;
      sub.selectMask = selectMaskOf(sub.money);
    }
    return sub;
  };
  const refineSub = () => {
    const parse = (str) => !str ? []
      : String(str).split("|").map((seg) => {
          const parts = seg.split(",");
          return { type: Number(parts[0]),
                   value: Number(parts[1]) };
        });
    const top = entry?.soulTopLine ?? "";
    const pending = entry && entry.soulRefine
      && entry.soulRefine !== top
      ? entry.soulRefine : "";
    const curAttrs = parse(top);
    const newItemsFor = (str) => {
      const currSegs = top ? top.split("|") : [];
      return parse(str).map((attr, index) => {
        let sort = 1;
        for (const seg of currSegs) {
          const parts = seg.split(",");
          // 旧宽松相等/字符串比值照录
          if (parts[0] == attr.type)
            sort = attr.value > parts[1] ? 1
              : attr.value < parts[1] ? 2 : 0;
        }
        return richItem("soulRefineNew",
          soulRefineAttrLine(attr),
          { index, type: attr.type,
            value: attr.value, sort });
      }).filter((x) => x.raw !== "");
    };
    const sub = {
      kind: "refine", weaponId: id,
      assigned: !!entry,
      itemIconSource: ITEM_ICON_ARR[id - 1] ?? "",
      lbShowDesc: richItem("soulShowDesc",
        "|C:0xe68246&T:<u>查看详情</u>|"),
      curItems: entry ? curAttrs.map((attr,
          index) => richItem("soulRefineCur",
            soulRefineAttrLine(attr),
            { index, type: attr.type,
              value: attr.value,
              color: REFINE_ATTR_COLOR[attr.type]
                ?? null }))
        .filter((x) => x.raw !== "") : [],
      newItems: [],
      btnReplaceVisible: false,
      lbFailVisible: false,
      lbReplaceStateVisible: false,
      upTips: null, goods: [], goodsVisible: null,
      money: [], moneyVisible: true,
      selectMask: 0, pendingRefine: pending,
    };
    if (entry) {
      if (refineOutcome === "auto") {
        sub.lbReplaceStateVisible = true;
        sub.newItems = newItemsFor(top);
      } else if (refineOutcome === "fail") {
        sub.lbFailVisible = true;
      } else {
        sub.btnReplaceVisible = !!pending;
        sub.newItems = newItemsFor(pending);
      }
    }
    const row = tables.soulRefiningRow(id);
    if (row) {
      sub.upTips = row.limitMsg
        ? richItem("soulUpTips",
            `|C:0xff7700&T:${row.limitMsg}|`)
        : { text: "", segments: [] };
      sub.goods = goodsItems(row.consume);
      sub.goodsVisible = true;
    } else {
      sub.upTips = { text: "", segments: [] };
      sub.goodsVisible = false;
    }
    sub.money = moneyItems(2);
    sub.selectMask = selectMaskOf(sub.money);
    return sub;
  };
  data.sub = data.viewKind === "star" ? starSub()
    : data.viewKind === "refine" ? refineSub()
    : orderLevelSub(data.viewKind);
  return data;
}

// 给 buildDrawList 的 listItemsFor: Win 与
// 子视图共用 (weaponTab/tabBar 在 Win,
// 其余在子视图, id 不重叠); 皮肤名照
// EXML itemRendererSkinName 与旧代码指定
// 渲染器的皮肤
export function soldierSoulListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    const sub = data?.sub;
    const feed = (items, skinName) =>
      (items ?? []).map((d) => ({ data: d,
        skinName }));
    if (info.tag === "TabBar" && id === "weaponTab")
      return feed(data?.weaponTabs,
        "SoldierSoulTabSkin");
    if (info.tag === "TabBar" && id === "tabBar")
      return feed(data?.viewTabs,
        "CommonTarBtnWinSkin2");
    if (info.tag !== "List" || !sub) return null;
    switch (id) {
      case "gCurList":
        return feed(sub.curItems,
          "FourImagesAttrItemCurSkin");
      case "gNextList":
        return feed(sub.nextItems,
          "FourImagesAttrItemNextSkin");
      case "gCurList0":
        return feed(sub.curBuffItems,
          "FourImagesAttrItemCurSkin");
      case "gNextList0":
        return feed(sub.nextBuffItems,
          "FourImagesAttrItemNextSkin");
      case "costList":
        return feed(sub.costs,
          "FourImagesCostItemSkin");
      case "listCurAttr":
        return feed(sub.curItems, sub.kind === "star"
          ? "ForgeUpStarCurrAttrItemSkin"
          : "ForgeRefiningCurrAttrItemSkin");
      case "listNextAttr":
        return feed(sub.nextItems,
          "ForgeUpStarNextArrtItemSkin");
      case "listNewAttr":
        return feed(sub.newItems,
          "ForgeRefiningAttrItemSkin");
      case "listGoods":
        return feed(sub.goods,
          "ForgeRefiningNeedGoodsItem");
      case "listMoney":
        return feed(sub.money,
          "ForgeRefiningMoneyItemSkin");
      default:
        return null;
    }
  };
}

export function soldierSoulSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 标题/weaponTab/
// tabBar 行/红点/ruleTips, subList 合并进
// infoGrp 后赋子视图节点与展开项, 最后按
// 父链重算 effectiveVisible。重复 apply
// 同一清单会重复合并, 调用方每轮
// buildDrawList 后只 apply 一次。
export function applySoldierSoulSkinData(list,
    data, { resIndex = null, subList = null } = {}) {
  const stats = {
    weaponTabs: 0, viewTabs: 0, attrItems: 0,
    buffItems: 0, costItems: 0, goodsItems: 0,
    moneyItems: 0, redDots: 0, starImages: 0,
    subNodes: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    missingConf: data.missingConf ?? 0,
    redUnknown: data.redUnknown ?? 0,
    balanceUnknown: data.balanceUnknown ?? 0,
    openUnknown: data.openUnknown ?? 0,
    txtGetUnknown: data.txtGetUnknown ?? 0,
    loaded: data.loaded, tabIndex: data.tabIndex,
    weaponId: data.weaponId,
    viewKind: data.viewKind,
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id
      && (i.path.startsWith(`${host.path}@`)
        || i.path.startsWith(`${host.path}/`)))
    ?? null;
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label) item.label = { ...item.label,
      text };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = { ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved = resolveSource(resIndex,
        source);
      if (resolved) stats.sourceHit++;
      else if (source !== "") stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source, resolved: null,
        missing: null, sourceEmpty: source === "" };
    }
    item.runtimeData = { ...(item.runtimeData ?? {}),
      source };
  };
  // 子视图清单合并进 infoGrp (旧 curPanel
  // left/right/top/bottom=0 填满 709x562)
  const infoGrp = byId("infoGrp");
  if (!infoGrp) stats.hostMissing.push("infoGrp");
  else if (data.sub && subList) {
    const at = list.items.indexOf(infoGrp) + 1;
    const merged = subList.items.map((item) => ({
      ...item,
      path: `${infoGrp.path}/curPanel`
        + (item.path ? `/${item.path}` : ""),
      depth: (item.depth ?? 0) + infoGrp.depth + 1,
      rect: { ...item.rect,
        x: item.rect.x + infoGrp.rect.x,
        y: item.rect.y + infoGrp.rect.y },
      clip: item.clip ?? infoGrp.clip ?? null,
      runtimeData: { ...(item.runtimeData ?? {}),
        subView: data.viewKind },
    }));
    stats.subNodes = merged.length;
    list.items.splice(at, 0, ...merged);
    infoGrp.runtimeData = {
      ...(infoGrp.runtimeData ?? {}),
      viewKind: data.viewKind,
      viewSkinClass: data.viewSkinClass,
      weaponId: data.weaponId };
  } else if (data.sub)
    stats.hostMissing.push("curPanel(subList)");
  // 展开项: 武器页签/视图页签/属性/消耗/
  // 物品/替代材料
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "soulWeaponTab") {
      stats.weaponTabs++;
      if (d.red) stats.redDots++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, selected: d.selected,
        red: d.red };
      setVisible(r, true);
      setImage(childOf(r, "weaponIcon"), d.tabImg);
      setImage(childOf(r, "weaponName"), d.wpname);
      setVisible(childOf(r, "redPoint"), !!d.red,
        { red: d.red });
    } else if (d.kind === "soulViewTab") {
      stats.viewTabs++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, view: d.view,
        selected: d.selected };
      setVisible(r, true);
      setImage(childOf(r, "txtIcon1"), d.txtIcon1);
      setImage(childOf(r, "txtIcon2"), d.txtIcon2);
    } else if (d.kind === "soulAttrCur"
        || d.kind === "soulBuffCur") {
      if (d.kind === "soulBuffCur") stats.buffItems++;
      else stats.attrItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, value: d.value };
      setVisible(r, true);
      setLabel(childOf(r, "txt_cur"), d.text,
        { segments: d.segments, raw: d.raw });
      // arrow 从不赋值 (皮肤默认隐)
    } else if (d.kind === "soulAttrNext"
        || d.kind === "soulBuffNext"
        || d.kind === "soulStarCur"
        || d.kind === "soulStarNext"
        || d.kind === "soulRefineCur") {
      if (d.kind === "soulBuffNext") stats.buffItems++;
      else stats.attrItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, value: d.value };
      setVisible(r, true);
      setLabel(childOf(r, "txt_next"), d.text,
        { segments: d.segments, raw: d.raw });
    } else if (d.kind === "soulRefineNew") {
      stats.attrItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, value: d.value,
        sort: d.sort };
      setVisible(r, true);
      setLabel(childOf(r, "txt_next"), d.text,
        { segments: d.segments, raw: d.raw });
      setVisible(childOf(r, "iconFlat"),
        d.sort === 0);
      setVisible(childOf(r, "iconUp"),
        d.sort === 1);
      setVisible(childOf(r, "iconDown"),
        d.sort !== 0 && d.sort !== 1);
    } else if (d.kind === "soulCost") {
      stats.costItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, id: d.id, count: d.count,
        have: d.have, haveKnown: d.haveKnown,
        enough: d.enough };
      setVisible(r, true);
      setLabel(childOf(r, "txtCost"), d.text,
        { segments: d.segments });
      setImage(childOf(r, "iconGoods"),
        d.iconSource);
    } else if (d.kind === "soulGoods") {
      stats.goodsItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, id: d.id, count: d.count,
        have: d.have, haveKnown: d.haveKnown,
        enough: d.enough,
        missingConf: d.missingConf };
      setVisible(r, true);
      setLabel(childOf(r, "lbGoodsNum"), d.text,
        { segments: d.segments, raw: d.raw });
      // lbIsMoney 从不赋值 (皮肤默认隐)
      const host = childOf(r, "itembase");
      if (!host) stats.hostMissing.push("itembase");
      else {
        host.runtimeData = {
          ...(host.runtimeData ?? {}),
          type: d.type, id: d.id, count: 0,
          missingConf: d.missingConf };
        setImage(childOf(host, "itemBg"),
          d.bgSource);
        setImage(childOf(host, "itemIcon"),
          d.iconSource);
        setLabel(childOf(host, "itemCount"),
          d.countText);
        const nu = childOf(host, "imgNuBg");
        setImage(nu, d.nuSource);
        setVisible(nu, d.nuVisible);
        setVisible(childOf(host, "bestEquip"),
          false);
        setVisible(childOf(host, "starLabel"),
          false);
        setVisible(childOf(host, "compareImg"),
          false);
      }
    } else if (d.kind === "soulMoney") {
      stats.moneyItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        idx: d.idx, itemid: d.itemid,
        checked: d.checked,
        missingConf: d.missingConf };
      setVisible(r, true);
      if (d.text != null)
        setLabel(childOf(r, "lbMoney"), d.text,
          { segments: d.segments, raw: d.raw });
      const check = childOf(r, "checkYes");
      if (!check)
        stats.hostMissing.push("checkYes");
      else {
        check.runtimeData = {
          ...(check.runtimeData ?? {}),
          selected: d.checked };
        const icon = childOf(check, "iconDisplay");
        if (!icon)
          stats.hostMissing.push(
            "checkYes/iconDisplay");
        else setImage(icon, d.checked
          ? "forge_gou2" : "forge_gou1");
      }
    }
  }
  // 标题/页签选中/红点/ruleTips
  const frame = byId("dragDropUI");
  if (!frame) stats.hostMissing.push("dragDropUI");
  else {
    frame.runtimeData = { ...(frame.runtimeData ?? {}),
      title: data.title };
    const txtName = childOf(frame, "txt_name");
    if (!txtName)
      stats.hostMissing.push("dragDropUI/txt_name");
    else setLabel(txtName, data.title);
  }
  const weaponTab = byId("weaponTab");
  if (weaponTab) weaponTab.runtimeData = {
    ...(weaponTab.runtimeData ?? {}),
    selectedIndex: data.weaponIndex };
  const tabBar = byId("tabBar");
  if (tabBar) tabBar.runtimeData = {
    ...(tabBar.runtimeData ?? {}),
    selectedIndex: data.tabIndex };
  setVisible(byId("redPoint1"),
    data.redPoint1 == null ? null
      : data.redPoint1,
    { red: data.redPoint1 });
  if (data.redPoint1 == null && data.viewTabs.length)
    setVisible(byId("redPoint1"), false,
      { red: null });
  setVisible(byId("redPoint2"),
    data.redPoint2 == null ? null
      : data.redPoint2,
    { red: data.redPoint2 });
  if (data.redPoint2 == null && data.viewTabs.length)
    setVisible(byId("redPoint2"), false,
      { red: null });
  const ruleTips = byId("ruleTips");
  if (ruleTips) ruleTips.runtimeData = {
    ...(ruleTips.runtimeData ?? {}),
    ruleId: data.ruleId };
  // 子视图节点赋值
  const sub = data.sub;
  if (sub && subList) {
    const need = (id) => {
      const item = byId(id);
      if (!item) stats.hostMissing.push(id);
      return item;
    };
    if (sub.kind === "order"
        || sub.kind === "level") {
      setImage(need("weaponTips"),
        sub.weaponTipsSource);
      if (sub.kind === "level")
        setImage(need("weaponName"),
          sub.weaponNameSource);
      if (sub.assigned) {
        setLabel(need("curLV"), sub.curLVText);
        setLabel(need("curOrder"),
          sub.curOrderText);
        setVisible(need("gCurList"), sub.curVisible);
        setVisible(need("gNextList"),
          sub.nextVisible);
        setVisible(need("nextLv"), sub.nextVisible);
        if (sub.nextLvText)
          setLabel(byId("nextLv"), sub.nextLvText);
        setVisible(need("lbMax"), sub.lbMaxVisible);
        if (sub.lbMaxText)
          setLabel(byId("lbMax"), sub.lbMaxText);
        setVisible(need("lbMax0"),
          sub.lbMax0Visible);
        setVisible(need("costList"),
          sub.costVisible);
        const txtGet = need("txt_get");
        if (txtGet) {
          setLabel(txtGet, sub.txtGet.text,
            { underline: sub.txtGet.underline });
          setVisible(txtGet, sub.txtGet.visible);
        }
      } else {
        // 无条目: txt_get open 文案仍赋
        const txtGet = byId("txt_get");
        if (txtGet) setLabel(txtGet,
          sub.txtGet.text,
          { underline: sub.txtGet.underline });
      }
      setVisible(need("redPoint"),
        sub.redPoint == null ? false
          : !!sub.redPoint,
        { red: sub.redPoint });
      if (sub.kind === "order") {
        setVisible(need("specialCurLab"),
          sub.specialCurVisible);
        setVisible(need("specialNextLab"),
          sub.specialNextVisible);
        setVisible(need("gCurList0"),
          sub.specialCurVisible);
        setVisible(need("gNextList0"),
          sub.specialNextVisible);
        // verticalCenter 覆盖皮肤 17: 平移矩形
        for (const [id, vc] of [
            ["gCurList", sub.gCurVerticalCenter],
            ["gNextList", sub.gNextVerticalCenter]]) {
          const item = byId(id);
          if (item && vc != null) {
            item.rect = { ...item.rect,
              y: item.rect.y + (vc - 17) };
            item.runtimeData = {
              ...(item.runtimeData ?? {}),
              verticalCenter: vc };
          }
        }
      }
    } else if (sub.kind === "star") {
      setLabel(need("lbTitle"), sub.lbTitle);
      setImage(need("itemIcon"),
        sub.itemIconSource);
      for (const star of sub.stars) {
        const img = need(`imgStar${star.index}`);
        if (img) {
          stats.starImages++;
          setImage(img, star.source);
        }
      }
      if (sub.assigned) {
        setVisible(need("listCurAttr"),
          sub.curVisible);
        setVisible(need("listNextAttr"),
          sub.nextVisible);
        setVisible(need("lbMax"), sub.lbMaxVisible);
        setLabel(need("rateLabel"), sub.rateText);
        setLabel(need("upTips"), sub.upTips?.text,
          { segments: sub.upTips?.segments });
        setVisible(need("listGoods"),
          sub.goodsVisible);
      }
      setVisible(need("listMoney"),
        sub.moneyVisible);
    } else if (sub.kind === "refine") {
      setImage(need("itemIcon"),
        sub.itemIconSource);
      setLabel(need("lbShowDesc"),
        sub.lbShowDesc.text,
        { segments: sub.lbShowDesc.segments,
          underline: true });
      setVisible(need("btnReplace"),
        sub.btnReplaceVisible);
      setVisible(need("lbFail"), sub.lbFailVisible);
      setVisible(need("lbReplaceState"),
        sub.lbReplaceStateVisible);
      setLabel(need("upTips"), sub.upTips?.text,
        { segments: sub.upTips?.segments });
      setVisible(need("listGoods"),
        sub.goodsVisible);
      setVisible(need("listMoney"),
        sub.moneyVisible);
    }
  }
  // effectiveVisible 按父链重算 (同 ghost 层)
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
