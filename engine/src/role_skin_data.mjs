// 角色面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第二十五步, 系统面板第九个, 仿
// shop/warehouse/bag_skin_data.mjs 范式): 把自己
// 实体属性 + EquipStore + 配置表 (SystemOpen/
// SystemOpenMain/HumanAttrConfig/StdItems/
// LevelUpExp/editionConf/MeridiansSetConfig/
// OfficeConfig) 按旧 view 赋值规则喂给
// RoleViewSkin 绘制清单; RoleViewSkin 本体只有
// dragDropUI/空 Group/helpBtn/lineImg, 页签
// (Tab_Bar+RolePriBtnView) /子按钮
// (ButtonStateElement) /子面板 (EquipView) /
// 属性面板 (AttrView) 旧均为代码创建, 本层在
// apply 时按旧位置/皮肤子节点合成绘制项。
// 本轮范围: 默认打开的完整视图 = 容器层 +
// 装备子面板 (EquipView, main0/sub0) + 属性
// 面板 (AttrView, EquipView.isShowAtrr 缺省开)。
// 其余子面板 (神装/时装/技能/经脉/转生/祝福/
// 四象/戒指/称号/神魔/兵魂/宠物/字诀) 未做:
// panelSupported=false 显形, type_group 不合成
// 内容, 标题/helpBtn 不赋值计数, 不冒充。
// 规则核旧 main.min.js 原文件 RoleView/
// Tab_Bar/RolePriBtnView/ButtonStateElement/
// RoleSubBtn/RoleTabEnum/RoleSubBtnType/
// RoleItemView/UIViewFrame/EquipView/AttrView/
// RoleAttrItemView/RoleStateItemView/ItemSlot/
// RoleInnerModel/RoleData.getPropValueByIndex/
// getStateValueByIndex/edHC.initSysOpenCfg/
// getSubIdsByMainId/getOfficeRed/AttributeData.
// job/CrmPU.stateName/language_Common_0/1:
// - 标题 dragDropUI.setTitle(currPanel.panel.
//   titleStr); EquipView.titleStr=propSet.
//   getName() (refreshData), txt_name 默认可见。
//   helpBtn: currPanel.ruleId (EquipView=4) 非 0
//   才显, JOB/CURRENCY 时 x360/y570 否则
//   x23/y96 (皮肤 x24, 旧覆盖为 23)。
//   lineImg/btnGroup: main=ROLE_CIRCLE(2) 时隐,
//   否则显 (setSubTabView)。
// - 主页签 Tab_Bar: tabName 六图 role_tab_js/jn/
//   zs/bw/qh/sw, id=dicMenu[1][i].id
//   (SystemOpen hierarchy=1 行 id 升序);
//   setData 只加 isSHowIds (level/circle/day
//   达 row.level/circle/day), isOpen 按
//   openLevel/openCircle/openDay; 选中 currIndex
//   =main goto(2) (_selectImg/_nameTf 显,
//   _normalImg 隐), 其余 goto(1) (_normalImg
//   显, _selectImg/_nameTf 隐); _nameTf2 两态
//   都不碰保持皮肤显 (旧怪癖); _nameTf.source=
//   tabName+1、_nameTf2.source=tabName+2;
//   _redDot 皮肤隐, updateShowFunctions 红点
//   条件未核保持隐计数。tab_group Vertical
//   Layout gap=-25, 项 39x111 (role_tab1/2 图
//   尺寸), _nameTf right=-6/y=-6, _normalImg/
//   _selectImg scaleX=-1。
// - 子按钮: subs=SystemOpenMain[main+1].sub,
//   图 subImages[main][下标] (main2/3/4 为空
//   数组, setImagePath(undefined) 不赋 bg 保持
//   空串); bg=图、bg0=图+"2", CommonBtnSkin
//   bg0 visible.up=false: 当前子面板按钮
//   setCurState("up") (只 bg), 其余 "down"
//   (bg0 叠显, 旧怪癖照录); main0/1/5 按
//   SystemOpen 行 level/circle/day 过滤 +
//   open* 定 isOpen, main3/4 旧 setSubBtnBy
//   MainId 不调对应过滤函数全显 (旧怪癖);
//   btnGroup HorizontalLayout gap=0, 项 62x62
//   (btn_js_* 图尺寸); redDot 同主页签未核隐。
//   level/circle/sectionOpenDay 未喂时过滤
//   未知全显计数 (不冒充已达标)。
// - EquipView (EquipSkin 383x425, type_group
//   内 horizontalCenter=0): txt_job 先赋职业名
//   再覆盖为「职业  [转生转]等级级」
//   (circle>0 带转生, 两空格), 职业名
//   AttributeData.job[1战士/2法师/3道士],
//   job 非 1/2/3 时职业名空串; txt_guild=
//   行会名或空串; gzImage.source="gz_zw_"+
//   OFFICIAL_POSITION; gzRedPoint.visible=
//   getOfficeRed() (OfficeConfig[官阶+1] 的
//   circle/levellimit 门槛可判, consume 的
//   isRedDot 条件未核: 门槛过时保持隐计数);
//   btnAtrr 隐/btnAtrr0 显 (showAtrr 缺省);
//   neiGongBtn.visible=isCheckOpen(Meridians
//   SetConfig.equipOpen) (openDay 与
//   sectionOpenDay 比, 未喂保持隐计数),
//   neiGongGrp 恒隐 (内含 ngEquiTabBar 页签
//   equipOpen/equipOpenBS 两项 img1/img2 +
//   ngEquipView/ngGemstoneView 内容未核只
//   合成组与 visible, 选中项 a: equipOpen
//   可开时 a=0 否则 a 仍 0 选首项)。
// - 装备格 icon_0..11 (ItemSlotSkin 60x60):
//   init setEquipBg(i): equipBg 显 source=
//   "equipd_"+i; setEquipData 按 nPos 映射:
//   10..13 (宝玉/斗笠/面甲/披风) 与 >15 跳过
//   不上格, 14/15 (盾牌/魔器) 落格 10/11,
//   其余落格 nPos; setItem(item): bg 先
//   "quality_0", bestEquip=topLine 非空,
//   starLabel wStar>0 显 "+wStar", StdItems
//   有行 icon=行 icon、count.text=overLength
//   (btCount) 但 count.visible 恒 false
//   (r 参数未传, 旧怪癖), bg=quality_<show
//   Quality> (type 11..14 保持 quality_0),
//   iseffect/itemEff 特效 MovieClip 不在皮肤
//   树计数; 缺行 icon 保持空串/bg quality_0
//   计数; 未穿格 bg 保持皮肤 qh_icon_bg、
//   icon 空串、count/best/star 隐 (partAdded/
//   childrenCreated); txtName/txtAdd/effect
//   皮肤隐旧不碰。frame 节点 ItemSlotSkin 无
//   此 id (partAdded 守卫), 不合成。
// - 人物模型 modelGroup (RoleInnerModel):
//   cloth 缺省 body001_<sex>_png (sex0) /
//   body002_<sex>_png (sex 非 0), helmet=
//   hair<faceId 补 3 位>_<sex>_png, arm/bg
//   先空串 bg 隐; getModeEquip 取 StdItems
//   type 1/2/3 首件: 武器 arm="weapon_"+icon
//   +"_png" (imgeff 武器特效 MovieClip 计数),
//   衣服 cloth="body"+<bodyId 补 3 位>+"_"+
//   sex+"_png" 且 imgeff 时 bg="bodyimgeff"+
//   imgeff+"_"+sex+"_png" 显, 头盔 helmet=
//   "helmet_"+icon+"_png"; 缺 StdItems 行跳过
//   计数。sex/body/face 未喂 (无 self) 时
//   模型不赋值保持空串计数。
// - AttrView (AttrSkin 306x568, attrGroup
//   x428/y73): attrBtn state=show/stateBtn
//   state=hide (EquipAttrBtnSkin hide 态叠
//   role_sx_btn2), stateScroller 隐、
//   attrScroller/attrList 显; 属性行
//   HumanAttrConfig 逐行 attr_name=attrName、
//   attr_value=getPropValueByIndex(propSet,
//   attrID, lv) 转串, lv>等级或 attrID 无
//   case 时整行跳过; 格式: 体力/魔法 cur/max,
//   物攻等五项 min-max, 百分比项 GetPercent
//   (v,1e4)=round(v/100)/100+"%", 其余单值;
//   旧 getter 错位照录: 生命回复 (attrID47)
//   读 AP_CURSE、魔法回复 (49, 真实表无此行)
//   读 AP_TOXIC_DOGERATE。行高 28 (RoleAttr
//   ItemSkin), attrList x20/y69.35, 裁剪
//   attrScroller 矩形。VSlider 皮肤隐旧
//   doNext 亦恒隐。
// - 状态行 stateList (RoleStateItemSkin
//   198x23, stateScroller 隐): stateName
//   18 项富文本 |C:色&T:文| 本层纯文本+色;
//   值 getStateValueByIndex: 等级/当前经验
//   (MakeLong64 L+2^32*H)/升级经验 (LevelUp
//   Exp[level].value-当前经验, 无行用当前
//   经验)/转生 (等级<50 整行跳过)/本服编号
//   (serverAlias 未喂不赋值计数)/开服时间
//   (sectionOpenDay 未喂不赋值)/金币绑定
//   金币元宝银两 (MPDpiB: notBindCoin/
//   bindCoin/notBindYuanBao/bindYuanBao)/
//   战令币 (WAR_CURRENCY)/交易额度
//   (editionConf.Button 真时 MakeLong64
//   quota, 否则「无限制」, 真实 Button=0)/
//   飞鞋/PK值/次元钥匙; 13 喇叭/15 活跃度
//   旧 case 空整行跳过, 18 行会等级因
//   stateName 只有 18 项 (0..17) 永不达
//   (旧怪癖); 16 复活加速 RoleStateItemView
//   特判: -1「永久」/0「0时」, >0 需服务器
//   时间与 formatMiniDateTime 未核不赋值
//   计数, 名/值色 0x3794fb 值前缀 ": "。
// 副作用不复刻 (交互层): 页签/子按钮点击切
// 面板、装备双击脱下/hover tips、官职/内功/
// 属性开关点击、旧 open 发 51/1; 覆盖层只读
// 赋值, 不改 Store 不发包。
// 未核/不赋值: 其余子面板、红点条件、
// gzRed consume 条件、ngEquip/ngGemstone
// 内容、特效 MovieClip、Scroller 滚动偏移、
// 复活加速剩余时间格式、serverAlias 来源。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数显形。
import { resolveSource } from "./exml.mjs";
import { PROP } from "./entity.mjs";
import { shopCountText } from "./shop_skin_data.mjs";

export const ROLE_TAB_NAMES = ["role_tab_js",
  "role_tab_jn", "role_tab_zs", "role_tab_bw",
  "role_tab_qh", "role_tab_sw"];
export const ROLE_SUB_IMAGES = [
  ["btn_js_zb", "btn_js_shiz", "btn_js_sx",
   "btn_js_zf", "btn_js_ch", "btn_js_sz"],
  ["btn_jn_zy", "btn_jn_ty", "btn_shenmo",
   "btn_neigong"],
  [], [], [],
  ["btn_jn_bh", "btn_chongwu_icon", "btn_js_zj"],
];
export const ROLE_JOB_NAMES = { 1: "战士",
  2: "法师", 3: "道士" };
// CrmPU.stateName (富文本原样, 本层解析纯文本+色)
export const ROLE_STATE_NAMES = [
  "|C:0xa6937c&T:等  级 |", "|C:0xa6937c&T:当前经验 |",
  "|C:0xa6937c&T:升级经验 |", "|C:0xa6937c&T:转  生 |",
  "|C:0xa6937c&T:本服编号 |", "|C:0xa6937c&T:开服时间 |",
  "|C:0x00ab08&T:金  币 |", "|C:0x00ab08&T:绑定金币 |",
  "|C:0x00ab08&T:元  宝 |", "|C:0x00ab08&T:银  两 |",
  "|C:0x00ab08&T:战令币 |", "|C:0x00ab08&T:交易额度 |",
  "|C:0x3794fb&T:飞鞋点数 |", "|C:0x3794fb&T:喇叭次数 |",
  "|C:0x3794fb&T:PK  值 |", "|C:0x3794fb&T:活跃度 |",
  "复活加速", "|C:0x3794fb&T:次元钥匙 |",
];
// EquipSkin iconGroup 12 格位置 (EXML 原样)
export const ROLE_SLOT_POS = [
  [4, 91], [4, 161], [314, 91], [314, 161],
  [244, 301], [314, 231], [314, 301], [4, 231],
  [4, 301], [74, 301], [74, 232], [244, 232],
];

// MathUtils.GetPercent(v, 1e4)
export function rolePercentText(v) {
  if (v == null || Number.isNaN(v)) return "0%";
  return `${Math.round(v / 1e4 * 1e4) / 100}%`;
}
// 富文本 |C:0x色&T:文| 解析 (单段; 非富文本原样)
export function roleRichText(s) {
  if (typeof s !== "string") return { text: s, color: null };
  const m = s.match(/^\|C:(0x[0-9a-fA-F]+)&T:([\s\S]*)\|$/);
  return m ? { text: m[2], color: m[1] }
    : { text: s, color: null };
}
const pad3 = (n) => (Array(3).join("0") + n).slice(-3);

// getPropValueByIndex case 表: attrID ->
// [格式, PROP 名...]; 格式 cur/range/pct/val
const ATTR_CASES = {
  5: ["cur", "AP_HP", "AP_MAX_HP"],
  6: ["pct", "HP_bonus"],
  7: ["cur", "AP_MP", "AP_MAX_MP"],
  9: ["range", "AP_PHYSICAL_ATTACK_MIN",
    "AP_PHYSICAL_ATTACK_MAX"],
  13: ["range", "AP_MAGIC_ATTACK_MIN",
    "AP_MAGIC_ATTACK_MAX"],
  17: ["range", "AP_WIZARD_ATTACK_MIN",
    "AP_WIZARD_ATTACK_MAX"],
  21: ["range", "AP_PHYSICAL_DEFENCE_MIN",
    "AP_PHYSICAL_DEFENCE_MAX"],
  25: ["range", "AP_MAGIC_DEFENCE_MIN",
    "AP_MAGIC_DEFENCE_MAX"],
  29: ["val", "AP_HIT_RATE"],
  31: ["val", "AP_DOGE_RATE"],
  33: ["val", "AP_MAGIC_HIT_RATE"],
  35: ["pct", "AP_MAGIC_DOGERATE"],
  45: ["val", "AP_LUCK"],
  47: ["val", "AP_CURSE"], // getHpRenew 旧错位
  49: ["val", "AP_TOXIC_DOGERATE"], // getMpRenew
  64: ["pct", "PROP_PROTECTION"],
  141: ["pct", "PROP_ACTOR_SPEED_MEDICINE"],
  138: ["pct", "PROP_ACTOR_CRIT_RATE"],
  136: ["pct", "PROP_ACTOR_CRIT_MUTRATE"],
  139: ["val", "PROP_ACTOR_CRIT_POWER"],
  110: ["val", "PROP_ACTOR_GOLDEQ_ATTR5"],
  112: ["val", "PROP_ACTOR_GOLDEQ_ATTR6"],
  114: ["val", "PROP_ACTOR_GOLDEQ_ATTR7"],
  116: ["val", "PROP_ACTOR_GOLDEQ_ATTR8"],
  95: ["val", "PROP_ACTOR_GOLDEQ_ATTR1"],
  97: ["val", "PROP_ACTOR_GOLDEQ_ATTR2"],
  99: ["val", "PROP_ACTOR_GOLDEQ_ATTR3"],
  101: ["val", "PROP_ACTOR_GOLDEQ_ATTR4"],
  75: ["pct", "PROP_ACTOR_DAMAGEBONUS"],
  54: ["pct", "PROP_ACTOR_DEDUCT_DAMAGE"],
  70: ["pct", "PROP_ACTOR_CUT"],
  79: ["pct", "PROP_ACTOR_SUCKBLOOD"],
  82: ["pct", "PROP_ACTOR_IGNORDEFENCE"],
  83: ["pct", "ACK_RATE"],
  144: ["pct", "PROP_ACTOR_LOOTBINDCOIN"],
  59: ["pct", "PROP_ACTOR_EXP_POWER"],
  84: ["pct", "PK_DAMAGE_REDUCTION"],
  145: ["val", "PROP_ACTOR_HALFMONTHS_INCREASEDAMAGE"],
  146: ["val", "PROP_ACTOR_FIRE_INCREASEDAMAGE"],
  147: ["val", "PROP_ACTOR_DAYBYDAY_INCREASEDAMAGE"],
  148: ["val", "PROP_ACTOR_ICESTORM_INCREASEDAMAGE"],
  149: ["val", "PROP_ACTOR_FIRERAIN_INCREASEDAMAGE"],
  150: ["val", "PROP_ACTOR_THUNDER_INCREASEDAMAGE"],
  151: ["val", "PROP_ACTOR_BLOODBITE_INCREASEDAMAGE"],
  152: ["val", "PROP_ACTOR_FIRESIGN_INCREASEDAMAGE"],
  153: ["val", "PROP_ACTOR_HALFMONTHS_REDUCEDAMAGE"],
  154: ["val", "PROP_ACTOR_FIRE_REDUCEDAMAGE"],
  155: ["val", "PROP_ACTOR_DAYBYDAY_REDUCEDAMAGE"],
  156: ["val", "PROP_ACTOR_ICESTORM_REDUCEDAMAGE"],
  157: ["val", "PROP_ACTOR_FIRERAIN_REDUCEDAMAGE"],
  158: ["val", "PROP_ACTOR_THUNDER_REDUCEDAMAGE"],
  159: ["val", "PROP_ACTOR_BLOODBITE_REDUCEDAMAGE"],
  160: ["val", "PROP_ACTOR_FIRESIGN_REDUCEDAMAGE"],
};

// self: {name, guildName, props:Map} 或 null;
// equip: EquipStore 形 {loaded, all()} 或 null;
// tables: ConfigTables 形; main/sub 旧 open
// 参数 (缺省 0/0 装备面板); sectionOpenDay/
// serverAlias 未喂为 null (过滤/状态行显形)。
export function roleSkinData({
  self = null, equip = null, tables = null,
  main = 0, sub = 0, sectionOpenDay = null,
  serverAlias = null,
} = {}) {
  const props = self?.props ?? null;
  const v = (name) => props
    ? props.get(PROP[name]) ?? 0 : null;
  const level = v("AP_LEVEL");
  const circle = v("AP_ACTOR_CIRCLE");
  const gate = (row, lk, ck, dk) => {
    // true=达标 false=未达 null=未知 (未喂)
    let unknown = false;
    for (const [cur, need] of [[level, row?.[lk]],
        [circle, row?.[ck]],
        [sectionOpenDay, row?.[dk]]]) {
      if (need == null || need === 0) continue;
      if (cur == null) unknown = true;
      else if (cur < need) return false;
    }
    return unknown ? null : true;
  };

  // 主页签
  const mainRows = (tables?.systemOpenRows() ?? [])
    .filter((r) => r.hierarchy === 1);
  let tabFilterUnknown = 0;
  const tabs = [];
  mainRows.forEach((row, i) => {
    const shown = gate(row, "level", "circle", "day");
    if (shown === null) tabFilterUnknown++;
    if (shown === false) return;
    const open = gate(row, "openLevel",
      "openCircle", "openDay");
    tabs.push({
      kind: "roleTab", index: i, id: row.id,
      nameSource: ROLE_TAB_NAMES[i] ?? null,
      selected: i === main,
      isOpen: open !== false,
      openUnknown: open === null,
    });
  });

  // 子按钮
  const mainConf = (tables?.systemOpenMainRows() ?? [])
    .find((r) => r.id === main + 1) ?? null;
  const subs = mainConf?.sub ?? [];
  const openById = new Map((tables?.systemOpenRows()
    ?? []).map((r) => [r.id, r]));
  const filterSubs = main === 0 || main === 1
    || main === 5;
  let subFilterUnknown = 0;
  const subBtns = [];
  subs.forEach((s, i) => {
    const row = openById.get(s.id) ?? null;
    let shown = true, open = true;
    if (filterSubs && row) {
      shown = gate(row, "level", "circle", "day");
      if (shown === null) { subFilterUnknown++;
        shown = true; }
      open = gate(row, "openLevel", "openCircle",
        "openDay");
      if (open === null) { subFilterUnknown++;
        open = true; }
    }
    if (!shown) return;
    subBtns.push({
      kind: "roleSubBtn", index: i, btnId: s.id,
      image: ROLE_SUB_IMAGES[main]?.[i] ?? null,
      isOpen: open !== false,
      state: null, // 下方按当前面板定
    });
  });
  const panelId = subs[sub]?.id ?? subs[0]?.id ?? null;
  for (const b of subBtns)
    b.state = b.btnId === panelId ? "up" : "down";
  const panelSupported = panelId === 2; // EQUIP

  const base = {
    main, sub, panelId, panelSupported,
    tabs, subBtns, tabFilterUnknown,
    subFilterUnknown,
    lineVisible: main !== 2,
    btnGroupVisible: main !== 2,
    title: null, helpVisible: null, helpRuleId: null,
    helpX: null, helpY: null,
    identityMissing: !self,
    level, circle,
    equipPanel: null, attrPanel: null,
  };
  if (!panelSupported) return base;

  // EquipView 身份行
  const job = v("AP_JOB");
  const jobName = ROLE_JOB_NAMES[job] ?? "";
  const jobText = self
    ? (circle > 0
      ? `${jobName}  ${circle}转${level}级`
      : `${jobName}  ${level}级`)
    : null;
  const official = v("OFFICIAL_POSITION");
  // gzRedPoint getOfficeRed 门槛判定
  let gzRedVisible = false, gzRedUnknown = false;
  if (self && official != null) {
    const row = tables?.officeRow(official + 1)
      ?? null;
    if (row && !(row.circle > 0 && circle < row.circle)
        && !(level < (row.levellimit ?? 0))) {
      gzRedUnknown = true; // consume 条件未核
    }
  }
  // neiGongBtn / ng 页签 isCheckOpen(openDay)
  const mset = tables?.meridiansSet ?? null;
  const checkOpen = (limit) => {
    if (!limit) return false;
    if (limit.openDay && sectionOpenDay == null)
      return null;
    if (limit.openDay
        && sectionOpenDay < limit.openDay)
      return false;
    return true;
  };
  const ngOpen = mset?.equipOpen
    ? checkOpen(mset.equipOpen) : false;
  const ngBsOpen = mset?.equipOpenBS
    ? checkOpen(mset.equipOpenBS) : false;
  const ngTabs = [];
  if (ngOpen) ngTabs.push({ type: "equipOpen",
    img1: "tab_ngzbt01", img2: "tab_ngzbt02" });
  if (ngBsOpen) ngTabs.push({ type: "equipOpenBS",
    img1: "tab_ngzbt12", img2: "tab_ngzbt11" });
  const ngSelected = 0; // a 缺省 0 (旧怪癖)
  ngTabs.forEach((t, i) =>
    t.selected = i === ngSelected);

  // 装备格
  const worn = equip?.all?.() ?? [];
  const slots = ROLE_SLOT_POS.map(([x, y], i) => ({
    kind: "roleSlot", index: i, x, y, empty: true,
    equipBgSource: `equipd_${i}`,
    bgSource: "qh_icon_bg", iconSource: "",
    countText: "", countVisible: false,
    bestVisible: false, starVisible: false,
    starText: "", missingConf: false,
    effCount: 0, wItemId: null, nPos: null,
  }));
  let skippedEquips = 0, missingConf = 0,
    effSlots = 0;
  for (const item of worn) {
    const nPos = item.nPos;
    if ((nPos >= 10 && nPos < 14) || nPos > 15
        || nPos < 0) { skippedEquips++; continue; }
    const idx = nPos >= 14 ? nPos - 4 : nPos;
    const slot = slots[idx];
    if (!slot) { skippedEquips++; continue; }
    const view = tables?.itemView(item.wItemId)
      ?? null;
    slot.empty = false;
    slot.wItemId = item.wItemId;
    slot.nPos = nPos;
    slot.bgSource = "quality_0";
    slot.bestVisible = !!(item.topLine
      && item.topLine !== "");
    slot.starVisible = (item.wStar ?? 0) > 0;
    slot.starText = `+${item.wStar ?? 0}`;
    if (view) {
      slot.iconSource = view.icon != null
        ? String(view.icon) : "";
      slot.countText = shopCountText(
        item.btCount ?? 0);
      if (![11, 12, 13, 14].includes(view.type))
        slot.bgSource = `quality_${view.quality ?? 0}`;
      slot.effCount = (view.iseffect === 1 ? 1 : 0)
        + (view.itemEff ? 1 : 0);
      if (slot.effCount) effSlots++;
    } else {
      slot.missingConf = true;
      missingConf++;
    }
  }

  // 人物模型
  const sex = v("AP_SEX");
  const model = { assigned: !!self, sex,
    bgSource: "", bgVisible: false,
    clothSource: "", armSource: "",
    helmetSource: "", weaponEff: null,
    missingConf: 0 };
  if (self) {
    model.clothSource = sex === 0
      ? `body001_${sex}_png` : `body002_${sex}_png`;
    model.helmetSource =
      `hair${pad3(v("AP_FACE_ID"))}_${sex}_png`;
    for (const type of [1, 2, 3]) {
      const item = worn.find((it) =>
        tables?.itemView(it.wItemId)?.type === type);
      if (!item) continue;
      const view = tables.itemView(item.wItemId);
      if (type === 1) {
        model.armSource = `weapon_${view.icon}_png`;
        model.weaponEff = view.imgeff ?? null;
      } else if (type === 2) {
        model.clothSource =
          `body${pad3(v("AP_BODY_ID"))}_${sex}_png`;
        if (view.imgeff) {
          model.bgSource =
            `bodyimgeff${view.imgeff}_${sex}_png`;
          model.bgVisible = true;
        }
      } else {
        model.helmetSource =
          `helmet_${view.icon}_png`;
      }
    }
    model.missingConf = worn.filter((it) =>
      [1, 2, 3].includes(it.nPos)
      && !tables?.itemView(it.wItemId)).length;
  }

  // 属性行
  const attrRows = [];
  let attrSkipped = 0;
  for (const row of tables?.humanAttrRows() ?? []) {
    if (row.lv && level != null && row.lv > level) {
      attrSkipped++; continue;
    }
    const c = ATTR_CASES[row.attrID];
    if (!c) { attrSkipped++; continue; }
    const [fmt, a, b] = c;
    let valueText = null;
    if (self) {
      if (fmt === "cur")
        valueText = `${v(a)}/${v(b)}`;
      else if (fmt === "range")
        valueText = `${v(a)}-${v(b)}`;
      else if (fmt === "pct")
        valueText = rolePercentText(v(a));
      else valueText = `${v(a)}`;
    }
    attrRows.push({ kind: "roleAttr", id: row.id,
      attrID: row.attrID, name: row.attrName ?? "",
      valueText });
  }

  // 状态行
  const exp = self
    ? v("AP_EXP_L") + 4294967296 * v("AP_EXP_H")
    : null;
  const stateValue = (i) => {
    // [text, color] / null=整行跳过 /
    // [null,color]=行在但值未赋值
    const c1 = "0xa6937c", c2 = "0x00ab08",
      c3 = "0x3794fb";
    if (i === 13 || i === 15) return null;
    if (!self) return [null, c1];
    switch (i) {
      case 0: return [`: ${level}`, c1];
      case 1: return [`: ${exp}`, c1];
      case 2: {
        const row = tables?.levelUpExpRow(level);
        const need = row ? row.value : exp;
        return [`: ${need - exp}`, c1];
      }
      case 3: return level >= 50
        ? [`: ${circle}`, c1] : null;
      case 4: return serverAlias != null
        ? [`: ${serverAlias}`, c1] : [null, c1];
      case 5: return sectionOpenDay != null
        ? [`: ${sectionOpenDay}天`, c1] : [null, c1];
      case 6: return [`: ${v("AP_NOT_BIND_COIN")}`, c2];
      case 7: return [`: ${v("AP_BIND_COIN")}`, c2];
      case 8: return [`: ${v("AP_NOT_BIND_YUANBAO")}`, c2];
      case 9: return [`: ${v("AP_BIND_YUANBAO")}`, c2];
      case 10: return [`: ${v("WAR_CURRENCY")}`, c2];
      case 11: {
        const ed = tables?.editionConf;
        if (!ed) return null;
        return ed.Button
          ? [`: ${v("PROP_TRADING_QUOTA_L")
              + 4294967296
              * v("PROP_TRADING_QUOTA_H")}`, c2]
          : [": 无限制", c2];
      }
      case 12: return [`: ${v("PROP_ACTOR_FLYSHOES")}`, c3];
      case 13: return null;
      case 14: return [`: ${v("AP_PK_VALUE")}`, c3];
      case 15: return null;
      case 16: {
        const r = v("RESURRECTION_VIP");
        if (r === -1) return [": 永久", c3];
        if (r === 0) return [": 0时", c3];
        return [null, c3]; // 剩余时间格式未核
      }
      case 17: return [`: ${v("AP_DIMENSION_KEY")}`, c3];
      default: return null;
    }
  };
  const stateRows = [];
  let stateUnassigned = 0;
  ROLE_STATE_NAMES.forEach((rawName, i) => {
    const val = stateValue(i);
    if (val === null) return;
    const name = i === 16
      ? { text: "复活加速", color: "0x3794fb" }
      : roleRichText(rawName);
    if (val[0] == null) stateUnassigned++;
    stateRows.push({ kind: "roleState", index: i,
      nameText: name.text, nameColor: name.color,
      valueText: val[0], valueColor: val[1] });
  });

  return {
    ...base,
    title: self?.name ?? "",
    helpVisible: true, helpRuleId: 4,
    helpX: 23, helpY: 96,
    equipPanel: {
      jobText, guildText: self
        ? (self.guildName || "") : null,
      gzSource: official != null
        ? `gz_zw_${official}` : null,
      gzRedVisible, gzRedUnknown,
      neiGongVisible: ngOpen === true,
      neiGongUnknown: ngOpen === null,
      ngTabs,
      ngEquipVisible: ngTabs[ngSelected]?.type
        === "equipOpen",
      ngGemVisible: ngTabs[ngSelected]?.type
        === "equipOpenBS",
      slots, skippedEquips, missingConf, effSlots,
      wornCount: worn.length,
      equipLoaded: !!equip?.loaded,
      model,
    },
    attrPanel: {
      attrRows, attrSkipped, stateRows,
      stateUnassigned,
    },
  };
}

// RoleViewSkin 无 List/TabBar 节点 (页签/子按钮/
// 子面板均代码创建合成), listItemsFor 恒 null。
export function roleListItemsFor(_data) {
  return () => null;
}

// 把数据赋值到绘制清单 (原地改 label/image/
// visible 并合成代码创建子树), 最后按父链重算
// effectiveVisible。重复 apply 同一清单会重复
// 合成, 调用方每轮 buildDrawList 后只 apply
// 一次 (同既有层口径)。
export function applyRoleSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    tabItems: 0, subBtnItems: 0, slotItems: 0,
    attrItems: 0, stateItems: 0, synthImages: 0,
    synthLabels: 0, synthGroups: 0,
    sourceHit: 0, sourceMissing: 0, hostMissing: [],
    titleAssigned: false, title: data.title,
    panelSupported: data.panelSupported,
    panelId: data.panelId,
    tabFilterUnknown: data.tabFilterUnknown,
    subFilterUnknown: data.subFilterUnknown,
    identityMissing: data.identityMissing,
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

  // 标题/帮助/分隔线/组显隐
  const frame = byId("dragDropUI");
  if (!frame) stats.hostMissing.push("dragDropUI");
  else {
    frame.runtimeData = { ...(frame.runtimeData ?? {}),
      title: data.title, main: data.main,
      panelId: data.panelId,
      panelSupported: data.panelSupported };
    if (data.title != null) {
      const txtName = childOf(frame, "txt_name");
      if (!txtName)
        stats.hostMissing.push("dragDropUI/txt_name");
      else {
        setLabel(txtName, data.title);
        stats.titleAssigned = true;
      }
    }
  }
  const help = byId("helpBtn");
  if (!help) stats.hostMissing.push("helpBtn");
  else if (data.helpVisible != null) {
    setVisible(help, data.helpVisible,
      { ruleId: data.helpRuleId });
    help.rect = { ...help.rect,
      x: data.helpX, y: data.helpY };
  }
  const line = byId("lineImg");
  if (!line) stats.hostMissing.push("lineImg");
  else setVisible(line, data.lineVisible);
  const btnGroup = byId("btnGroup");
  if (!btnGroup) stats.hostMissing.push("btnGroup");
  else setVisible(btnGroup, data.btnGroupVisible);
  for (const id of ["stateGroup", "skillDescGroup",
      "title2Group"]) {
    const g = byId(id);
    if (g) setVisible(g, false, { opened: false });
  }
  const tabGroup = byId("tab_group");
  const typeGroup = byId("type_group");
  const attrGroup = byId("attrGroup");
  for (const [id, host] of [["tab_group", tabGroup],
      ["type_group", typeGroup],
      ["attrGroup", attrGroup],
      ["btnGroup", btnGroup]]) {
    if (!host) stats.hostMissing.push(id);
  }
  if (attrGroup) setVisible(attrGroup,
    data.panelSupported);

  const synth = [];
  const mk = (parentPath, host, field, tag, visible,
      x, y, w, h, extra = {}, attrs = {}) => ({
    path: `${parentPath}/${field}`, id: field,
    ns: host.ns, tag, depth: host.depth + 1,
    rect: { x, y, width: w, height: h },
    visible, effectiveVisible: visible,
    sizeKnown: false, layoutPlaced: false,
    measured: null, renderable: tag !== "Group",
    attrs, stateAttrs: {}, bindings: [],
    clip: extra.clip ?? host.clip ?? null,
    transform: { scaleX: extra.scaleX ?? null,
      scaleY: null, rotation: null, alpha: null },
    runtimeData: { ...extra.runtimeData },
  });
  const mkImage = (parentPath, host, field, source,
      visible, x, y, w, h, extra = {}, attrs = {}) => {
    stats.synthImages++;
    const item = mk(parentPath, host, field, "Image",
      visible, x, y, w, h, extra, attrs);
    item.image = imageOf(source);
    item.runtimeData = { ...item.runtimeData, source };
    if (extra.scale9Grid)
      item.runtimeData.scale9Grid = extra.scale9Grid;
    return item;
  };
  const mkLabel = (parentPath, host, field, text,
      visible, x, y, w, h, size, color, extra = {},
      attrs = {}) => {
    stats.synthLabels++;
    const item = mk(parentPath, host, field, "Label",
      visible, x, y, w, h, extra, attrs);
    item.label = { text: text ?? "", size,
      textColor: color, stroke: extra.stroke ?? 2,
      strokeColor: "0x000000",
      fontFamily: "Microsoft YaHei",
      textAlign: extra.textAlign ?? "left",
      verticalAlign: extra.verticalAlign ?? null,
      bold: false, italic: false, lineSpacing: 0,
      wordWrap: false, measured: null };
    item.runtimeData = { ...item.runtimeData,
      text: text ?? null };
    return item;
  };
  const mkGroup = (parentPath, host, field, visible,
      x, y, w, h, extra = {}) => {
    stats.synthGroups++;
    return mk(parentPath, host, field, "Group",
      visible, x, y, w, h, extra);
  };

  // 主页签合成 (Tab_Bar -> RolePriBtnSkin)
  if (tabGroup) {
    data.tabs.forEach((tab, order) => {
      stats.tabItems++;
      const x = tabGroup.rect.x;
      const y = tabGroup.rect.y + order * 86;
      const path = `${tabGroup.path}/RolePriBtnView[${tab.index}]`;
      const rd = { synthetic: "RolePriBtnView",
        tabId: tab.id, selected: tab.selected,
        isOpen: tab.isOpen };
      synth.push(mkGroup(tabGroup.path, tabGroup,
        `RolePriBtnView[${tab.index}]`, true,
        x, y, 39, 111, { runtimeData: rd }));
      synth.push(mkImage(path, tabGroup, "_normalImg",
        "role_tab2", !tab.selected, x, y, 39, 111,
        { runtimeData: rd, scaleX: -1 }));
      synth.push(mkImage(path, tabGroup, "_selectImg",
        "role_tab1", tab.selected, x, y, 39, 111,
        { runtimeData: rd, scaleX: -1 }));
      if (tab.nameSource) {
        synth.push(mkImage(path, tabGroup, "_nameTf2",
          `${tab.nameSource}2`, true,
          x + 6, y - 6, 39, 111, { runtimeData: rd }));
        synth.push(mkImage(path, tabGroup, "_nameTf",
          `${tab.nameSource}1`, tab.selected,
          x + 6, y - 6, 39, 111, { runtimeData: rd }));
      }
      synth.push(mkGroup(path, tabGroup, "_redDot",
        false, x, y - 2, 20, 20,
        { runtimeData: { ...rd, redUnknown: true } }));
    });
  }

  // 子按钮合成 (ButtonStateElement -> CommonBtnSkin)
  if (btnGroup) {
    data.subBtns.forEach((btn, order) => {
      stats.subBtnItems++;
      const x = btnGroup.rect.x + order * 62;
      const y = btnGroup.rect.y;
      const path = `${btnGroup.path}/btn_${btn.index}`;
      const rd = { synthetic: "ButtonStateElement",
        btnId: btn.btnId, state: btn.state,
        isOpen: btn.isOpen };
      synth.push(mkGroup(btnGroup.path, btnGroup,
        `btn_${btn.index}`, true, x, y, 62, 62,
        { runtimeData: rd }));
      synth.push(mkImage(path, btnGroup, "bg",
        btn.image ?? "", true, x, y, 62, 62,
        { runtimeData: rd }));
      synth.push(mkImage(path, btnGroup, "bg0",
        btn.image ? `${btn.image}2` : "",
        btn.state === "down", x, y, 62, 62,
        { runtimeData: rd }));
      synth.push(mkGroup(path, btnGroup, "redDot",
        false, x + 39.67, y + 1.99, 20, 20,
        { runtimeData: { ...rd, redUnknown: true } }));
    });
  }

  const ep = data.equipPanel;
  if (ep && typeGroup) {
    // EquipSkin 面板 (horizontalCenter=0 于
    // type_group 382 宽 -> x 偏移 -0.5)
    const px = typeGroup.rect.x - 0.5;
    const py = typeGroup.rect.y;
    const panelPath = `${typeGroup.path}/EquipView`;
    const rd = { synthetic: "EquipView" };
    synth.push(mkGroup(typeGroup.path, typeGroup,
      "EquipView", true, px, py, 383, 425,
      { runtimeData: rd }));
    synth.push(mkImage(panelPath, typeGroup, "roleBg",
      "role_bg_png", true, px + 1, py, 0, 0,
      { runtimeData: rd }));
    // 人物模型 modelGroup (right73/bottom23)
    const mx = px - 140, my = py - 123;
    const modelPath = `${panelPath}/modelGroup`;
    synth.push(mkGroup(panelPath, typeGroup,
      "modelGroup", true, mx, my, 450, 525,
      { runtimeData: { ...rd,
        assigned: ep.model.assigned,
        weaponEff: ep.model.weaponEff } }));
    for (const [field, source, visible] of [
      ["bg", ep.model.bgSource, ep.model.bgVisible],
      ["cloth", ep.model.clothSource, true],
      ["arm", ep.model.armSource, true],
      ["helmet", ep.model.helmetSource, true],
    ]) {
      synth.push(mkImage(modelPath, typeGroup, field,
        source, visible, mx + 450, my + 525, 0, 0,
        { runtimeData: rd },
        { right: "0", bottom: "0" }));
    }
    synth.push(mkLabel(panelPath, typeGroup, "txt_job",
      ep.jobText, true, px, py + 13, 383, 24, 20,
      "0xca9b67", { runtimeData: rd,
        textAlign: "center" }));
    synth.push(mkLabel(panelPath, typeGroup,
      "txt_guild", ep.guildText, true, px, py + 43,
      383, 24, 20, "0xca9b67",
      { runtimeData: rd, textAlign: "center" }));
    // 装备格 iconGroup
    const igx = px + 3, igy = py + 58;
    const iconPath = `${panelPath}/iconGroup`;
    synth.push(mkGroup(panelPath, typeGroup,
      "iconGroup", true, igx, igy, 378, 364,
      { runtimeData: rd }));
    for (const slot of ep.slots) {
      stats.slotItems++;
      const sx = igx + slot.x, sy = igy + slot.y;
      const sp = `${iconPath}/icon_${slot.index}`;
      const srd = { synthetic: "ItemSlot",
        slot: slot.index, wItemId: slot.wItemId,
        nPos: slot.nPos, empty: slot.empty,
        missingConf: slot.missingConf,
        effCount: slot.effCount };
      synth.push(mkGroup(iconPath, typeGroup,
        `icon_${slot.index}`, true, sx, sy, 60, 60,
        { runtimeData: srd }));
      synth.push(mkImage(sp, typeGroup, "bg",
        slot.bgSource, true, sx, sy, 60, 60,
        { runtimeData: srd }));
      synth.push(mkImage(sp, typeGroup, "equipBg",
        slot.equipBgSource, true, sx, sy, 60, 60,
        { runtimeData: srd }));
      synth.push(mkImage(sp, typeGroup, "icon",
        slot.iconSource, true, sx + 30, sy + 30, 0, 0,
        { runtimeData: srd },
        { horizontalCenter: "0",
          verticalCenter: "0" }));
      synth.push(mkLabel(sp, typeGroup, "count",
        slot.countText, slot.countVisible,
        sx, sy + 42, 60, 20, 16, null,
        { runtimeData: srd, textAlign: "right",
          verticalAlign: "middle" }));
      synth.push(mkLabel(sp, typeGroup, "txtName",
        "鞋子", false, sx + 23, sy + 42, 37, 20, 16,
        "0xE0AE75", { runtimeData: srd, stroke: 1,
          textAlign: "right",
          verticalAlign: "middle" }));
      synth.push(mkLabel(sp, typeGroup, "txtAdd", "",
        false, sx + 7, sy + 2, 50, 20, 16, "0xe0c300",
        { runtimeData: srd, stroke: 1,
          textAlign: "right",
          verticalAlign: "middle" }));
      synth.push(mkImage(sp, typeGroup, "effect",
        "qh_icon_xz", false, sx - 6.67, sy - 7.34,
        0, 0, { runtimeData: srd }));
      synth.push(mkImage(sp, typeGroup, "bestEquip",
        "quality_jipin", slot.bestVisible, sx, sy,
        60, 60, { runtimeData: srd }));
      synth.push(mkLabel(sp, typeGroup, "starLabel",
        slot.starText, slot.starVisible,
        sx + 25, sy + 40, 30, 20, 16, null,
        { runtimeData: srd, textAlign: "right" }));
    }
    // 官职 gzClickGroup
    const gzPath = `${panelPath}/gzClickGroup`;
    synth.push(mkGroup(panelPath, typeGroup,
      "gzClickGroup", true, px + 100, py + 60,
      248, 43, { runtimeData: rd }));
    synth.push(mkImage(gzPath, typeGroup, "gzImage",
      ep.gzSource ?? "", true, px + 100, py + 63,
      182, 36, { runtimeData: rd }));
    synth.push(mkImage(gzPath, typeGroup, "gzBtn",
      "btn_guanzhi", true, px + 287, py + 63, 37, 36,
      { runtimeData: rd }));
    synth.push(mkGroup(gzPath, typeGroup, "gzRedPoint",
      ep.gzRedVisible, px + 310.17, py + 57.67,
      20, 20, { runtimeData: { ...rd,
        redUnknown: ep.gzRedUnknown } }));
    // 属性开关 btnAtrr/btnAtrr0
    for (const [field, icon, visible] of [
      ["btnAtrr", "btn_shuxing_1", false],
      ["btnAtrr0", "btn_shuxing_2", true],
    ]) {
      const bp = `${panelPath}/${field}`;
      synth.push(mkGroup(panelPath, typeGroup, field,
        visible, px + 351, py + 21, 32, 70,
        { runtimeData: rd }));
      synth.push(mkImage(bp, typeGroup, "btnBg",
        "btn_shuxing_bg", true, px + 351, py + 21,
        32, 70, { runtimeData: rd }));
      synth.push(mkImage(bp, typeGroup, "btnIcon",
        icon, true, px + 359, py + 29, 19, 54,
        { runtimeData: rd }));
    }
    // 内功按钮 + 隐藏组
    synth.push(mkImage(panelPath, typeGroup,
      "neiGongBtn", "icon_neigong",
      ep.neiGongVisible, px + 247, py + 220, 60, 60,
      { runtimeData: { ...rd,
        unknown: ep.neiGongUnknown } }));
    const ngPath = `${panelPath}/neiGongGrp`;
    synth.push(mkGroup(panelPath, typeGroup,
      "neiGongGrp", false, px + 35, py + 81, 309, 234,
      { runtimeData: rd }));
    ep.ngTabs.forEach((tab, i) => {
      const tx = px + 3, ty = py + 91 + i * 79;
      const tp = `${ngPath}/ngTab[${i}]`;
      const trd = { synthetic: "NGEquipTab",
        type: tab.type, selected: tab.selected };
      synth.push(mkGroup(ngPath, typeGroup,
        `ngTab[${i}]`, true, tx, ty, 32, 90,
        { runtimeData: trd }));
      synth.push(mkImage(tp, typeGroup, "tabBg",
        "tab_ngzb", tab.selected, tx, ty, 32, 90,
        { runtimeData: trd }));
      synth.push(mkImage(tp, typeGroup, "tabBg1",
        "tab_ngzb1", !tab.selected, tx, ty, 32, 90,
        { runtimeData: trd }));
      synth.push(mkImage(tp, typeGroup, "txtIcon1",
        tab.img1, !tab.selected, tx, ty, 32, 90,
        { runtimeData: trd }));
      synth.push(mkImage(tp, typeGroup, "txtIcon2",
        tab.img2, tab.selected, tx, ty, 32, 90,
        { runtimeData: trd }));
    });
    synth.push(mkGroup(ngPath, typeGroup,
      "ngEquipView", ep.ngEquipVisible,
      px + 35, py + 81, 309, 234,
      { runtimeData: { ...rd, contentUnknown: true } }));
    synth.push(mkGroup(ngPath, typeGroup,
      "ngGemstoneView", ep.ngGemVisible,
      px + 35, py + 81, 309, 234,
      { runtimeData: { ...rd, contentUnknown: true } }));
    synth.push(mkImage(ngPath, typeGroup,
      "neiGongCloseBtn", "btn_guanbi", true,
      px + 344, py + 81, 26, 26,
      { runtimeData: rd }));
  }

  const ap = data.attrPanel;
  if (ap && attrGroup) {
    const ax = attrGroup.rect.x, ay = attrGroup.rect.y;
    const rd = { synthetic: "AttrView" };
    const attrPath = `${attrGroup.path}/AttrView`;
    synth.push(mkGroup(attrGroup.path, attrGroup,
      "AttrView", true, ax, ay, 306, 568,
      { runtimeData: rd }));
    synth.push(mkImage(attrPath, attrGroup, "attrBg",
      "role_sx_bg_png", true, ax, ay, 0, 0,
      { runtimeData: rd }));
    // 属性列表 (attrList x20/y69.35, 裁剪 scroller)
    const clip = { x: ax + 16, y: ay + 66.35,
      width: 238, height: 483 };
    const listPath = `${attrPath}/attrList`;
    synth.push(mkGroup(attrPath, attrGroup, "attrList",
      true, ax + 20, ay + 69.35, 232,
      ap.attrRows.length * 28, { runtimeData: rd }));
    ap.attrRows.forEach((row, i) => {
      stats.attrItems++;
      const rx = ax + 20, ry = ay + 69.35 + i * 28;
      const rp = `${listPath}/attrItem[${i}]`;
      const rrd = { synthetic: "RoleAttrItemView",
        attrID: row.attrID };
      synth.push(mkGroup(listPath, attrGroup,
        `attrItem[${i}]`, true, rx, ry, 232, 28,
        { runtimeData: rrd, clip }));
      synth.push(mkImage(rp, attrGroup, "itemBg",
        "role_sx_bg2", true, rx + 105.68, ry + 3,
        120, 21, { runtimeData: rrd, clip,
          scale9Grid: "116,11,5,7" }));
      synth.push(mkLabel(rp, attrGroup, "txt_name",
        row.name, true, rx + 1, ry + 5, 104, 22, 18,
        "0xE0AE75", { runtimeData: rrd, clip }));
      synth.push(mkLabel(rp, attrGroup, "txt_value",
        row.valueText, true, rx + 110, ry + 5, 120, 22,
        18, "0xc3af98", { runtimeData: rrd, clip,
          verticalAlign: "middle" }));
    });
    // VSlider (皮肤隐, 旧恒隐)
    synth.push(mkGroup(attrPath, attrGroup,
      "verticalSlider", false, ax + 244, ay + 28,
      15, 530, { runtimeData: rd }));
    // 状态列表 (stateScroller 隐)
    const statePath = `${attrPath}/stateScroller`;
    synth.push(mkGroup(attrPath, attrGroup,
      "stateScroller", false, ax + 39, ay + 70,
      198, 476, { runtimeData: rd }));
    const stateClip = { x: ax + 39, y: ay + 70,
      width: 198, height: 476 };
    ap.stateRows.forEach((row, i) => {
      stats.stateItems++;
      const rx = ax + 39, ry = ay + 70 + i * 23;
      const rp = `${statePath}/stateItem[${i}]`;
      const rrd = { synthetic: "RoleStateItemView",
        index: row.index };
      synth.push(mkGroup(statePath, attrGroup,
        `stateItem[${i}]`, true, rx, ry, 198, 23,
        { runtimeData: rrd, clip: stateClip }));
      synth.push(mkLabel(rp, attrGroup, "txt_name",
        row.nameText, true, rx + 1, ry + 3, 85, 22,
        18, row.nameColor,
        { runtimeData: rrd, clip: stateClip }));
      synth.push(mkLabel(rp, attrGroup, "txt_value",
        row.valueText, true, rx + 89, ry + 3, 120, 22,
        18, row.valueColor,
        { runtimeData: rrd, clip: stateClip }));
    });
    // 关闭/页签按钮
    synth.push(mkImage(attrPath, attrGroup, "btn_close",
      "btn_guanbi3", true, ax + 243.66, ay - 9, 60, 60,
      { runtimeData: rd }));
    for (const [field, icon, hideState, bx] of [
      ["attrBtn", "role_sx_btnsx", false, ax + 44.5],
      ["stateBtn", "role_sx_btnzt", true, ax + 138],
    ]) {
      const bp = `${attrPath}/${field}`;
      synth.push(mkGroup(attrPath, attrGroup, field,
        true, bx, ay + 23.5, 85, 36,
        { runtimeData: { ...rd,
          state: hideState ? "hide" : "show" } }));
      synth.push(mkImage(bp, attrGroup, "btnBg",
        "role_sx_btn1", true, bx, ay + 23.5, 85, 36,
        { runtimeData: rd }));
      synth.push(mkImage(bp, attrGroup, "iconDisplay",
        icon, true, bx, ay + 23.5, 85, 36,
        { runtimeData: rd }));
      if (hideState) {
        synth.push(mkImage(bp, attrGroup, "hideOverlay",
          "role_sx_btn2", true, bx, ay + 23.5, 85, 36,
          { runtimeData: rd }));
      }
    }
  }
  list.items.push(...synth);

  // 按父链重算 effectiveVisible (同 shop 口径)
  const byPath = new Map(list.items.map(
    (i) => [i.path, i]));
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
    item.effectiveVisible = (parent
      ? parent.effectiveVisible : true) && item.visible;
  }
  return stats;
}

// 覆盖层重建签名: 只含影响绘制的数据面。
export function roleSkinSignature(data) {
  if (!data) return "none";
  const ep = data.equipPanel, ap = data.attrPanel;
  return JSON.stringify({
    main: data.main, sub: data.sub,
    panelId: data.panelId,
    panelSupported: data.panelSupported,
    title: data.title,
    tabs: data.tabs.map((t) => [t.id, t.selected,
      t.isOpen]),
    subBtns: data.subBtns.map((b) => [b.btnId,
      b.state, b.isOpen, b.image]),
    equip: ep && {
      jobText: ep.jobText, guildText: ep.guildText,
      gzSource: ep.gzSource,
      gzRedVisible: ep.gzRedVisible,
      neiGongVisible: ep.neiGongVisible,
      ngTabs: ep.ngTabs.map((t) => [t.type,
        t.selected]),
      slots: ep.slots.map((s) => [s.wItemId, s.nPos,
        s.bgSource, s.iconSource, s.countText,
        s.bestVisible, s.starVisible, s.starText]),
      model: [ep.model.bgSource, ep.model.bgVisible,
        ep.model.clothSource, ep.model.armSource,
        ep.model.helmetSource],
    },
    attr: ap && {
      rows: ap.attrRows.map((r) => [r.attrID,
        r.name, r.valueText]),
      state: ap.stateRows.map((r) => [r.index,
        r.nameText, r.valueText]),
    },
  });
}
