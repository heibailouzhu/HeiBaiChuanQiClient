// 经脉面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第三十一步, 角色子面板第六个,
// 仿 circle/bless_skin_data.mjs 范式): 把
// 经脉等级 (属性 PROP_MERIDIANS_LEVEL=105) +
// 转生 (AP_ACTOR_CIRCLE=79) + 开服天数 +
// MeridiansConfig/MeridiansSetConfig 配置 +
// 余额按旧 view 赋值规则喂给
// MeridiansViewSkin 绘制清单; 属性双列表
// gCurList/gNextList 的 itemRenderer 旧
// initUI 代码指定 MeridiansAttrItemCurView/
// NextView (皮肤 MeridiansAttrItemCurSkin/
// NextSkin), 等级数字 imgList 渲染器旧代码
// 指定 MeridiansLevelItem (皮肤
// MerdiansLevelItemSkin, EXML 亦写), 内功
// 页签 ngEquiTabBar 渲染器旧代码指定
// NGEquipTab (皮肤 NGEquipTabSkin 亦写),
// 本层 listItemsFor 展开。内功装备/宝石
// (NGEquipView init 1/2) 是另外两个子系统,
// 本层只赋页签/显隐, 内容不赋值计数。
// 规则核旧 main.min.js 原文件 MeridiansView
// (initUI/updateData/initData/updateButton/
// setAttribData/onTabTouch) /
// MeridiansData.getMeridiansAttrib /
// MeridiansAttrItemCurView·NextView.
// dataChanged / MeridiansItemView (effGp/
// effGp0 特效宿主) / MeridiansLevelView.
// setLevelValue·getLevelStr1/2/3 /
// MeridiansLevelItem.dataChanged /
// NGEquipTab.dataChanged / AttributeData.
// getItemAttStrByType·formatDoubleAttr·
// getAttrStrByType / MathUtils.GetPercent /
// ZAJw.sztgR·MPDpiB (名/图标复用 tables.
// costNameIcon) / mAYZL.isCheckOpen /
// CrmPU 语言串 (Meridians_CostCircleLevel
// _text「需要转生：」/Meridians_Up_text0
// 「冲穴」/text1「突破」/Meridians_Max_Lv
// 「内功已达最大等级」、Common_155
// 「获取道具」、ATTROBJ 属性名复用 title
// 层 TITLE_ATTR_NAMES、attrMinMax 六对
// 标签):
// - initUI: neiGongBtn/neiGongGrp 先隐;
//   equipOpenBS 存在时才建页签: equipOpen
//   开放 (isCheckOpen: 本表只 openDay, 开服
//   天数>=openDay) 推 {equipOpen,tab_ngzbt
//   01/02}, equipOpenBS 开放推 {equipOpenBS,
//   tab_ngzbt12/11} 且 neiGongBtn 显、
//   selectedIndex=页签数-1、onTabTouch 按
//   选中页签显 ngEquipView 或
//   ngGemstoneView (grp 本身恒隐待点击);
//   equipOpenBS 缺失则页签/内功视图从不
//   初始化 (皮肤默认照旧)。开服天数未喂时
//   开放判定未知: btn 保持隐 (init 赋值),
//   页签不喂计数不冒充。maxTipsLabel.
//   text=「内功已达最大等级」(皮肤文案
//   「消耗：」被覆盖, 显隐由 setAttribData
//   定); txt_get_repair 富文本链接
//   「获取道具」; tipsMc/roleMc 特效不
//   复刻计数。
// - initData (首帧 updateData, 无突破动画
//   路径): r=level%10; btnUp.label=r==9
//   「突破」否则「冲穴」; 连线
//   meridiansLine0-8.source=
//   「Meridians_xian_」+(r>o+1?1:2) (裸名
//   无 meridians_json. 前缀照录, 资源索引
//   帧名可解); 穴位点 o=1..10:
//   item.visible=(满级且 r==0)||r>=o,
//   bg.visible=!item.visible, 火球特效
//   setEffPayer(item.visible) 只透出
//   eff 标记不渲染计数, 光圈 setLights
//   首帧恒假 (e 仅升级动画路径真)。
//   等级未喂 (属性未到) 时连线/穴位/按钮/
//   数字/属性/条件不赋值保持皮肤默认计数,
//   不冒充 0 级 (旧恒有属性)。
// - updateButton: meridiansShowLevel.
//   setLevelValue(level): 数字串逐字拆
//   (<=9 [n]; 10-99 十位>1 才推十位数字
//   再推「10」, 个位>0 推个位; >=100 推
//   百位+「11」, 十位>0 推十位+「10」,
//   个位>0 时十位为 0 先推「0」再推个位)
//   尾推「ji」, 渲染器 img.source=
//   「Meridians_jie_」+data。属性行
//   cur=getMeridiansAttrib(level,false)、
//   next=getMeridiansAttrib(level+1,true)
//   (满级 level+1 行缺失旧 a 为 undefined
//   循环不执行得空列照录)。
// - getMeridiansAttrib: 逐 attrs 调
//   getItemAttStrByType(attr,attrs,1,isNext),
//   空串过滤。双值型 (9-28/76/77) 走
//   formatDoubleAttr: 只有上限型
//   11/15/19/23/27/77 出行 (当前带
//   attrMinMax 标签「物攻：min - max」,
//   下一级只「min - max」无标签), 下限/
//   倍率型 (含 76) 返空串整行过滤照录;
//   min/max 取 attrs 首条同 type 值缺 0。
//   非双值当前行: 百分比型 (6/35/54/59/
//   64/65/66/69/70/74/75/79/80/81/82/83/
//   84/86/88/136/138/140/141/144)
//   「名：+GetPercent(v,1e4)」, 67/85
//   时长文案 (未激活/秒/毫秒, 67 带 +),
//   其余「名：+v」, 名查不到字面 null
//   (getAttrStrByType 返 null 照录)。
//   下一级行无名无 +: 百分比型只
//   GetPercent、其余只值。value2 真时
//   旧拼 |C:0x2eb52d&T:...| 富文本标记串
//   后 dataChanged 以 .text 平文赋值
//   (标记字面显形怪癖照录, 真实表无
//   value2)。属性项 dataChanged:
//   visible=data!=null, txt_cur/txt_next
//   .text=data (arrow 从不赋值皮肤默认
//   显照旧)。
// - setAttribData: txt_get_repair 先隐;
//   满级 (level>=limit): txt_level="",
//   materImg/costLabel/costTipsLabel/
//   btnUp/gNextList/redDot 隐,
//   maxTipsLabel 显, gCurList.x=110
//   (当前属性列右移, 本层平移清单矩形)。
//   未满: 下一行取 level+1 (level+1<1
//   钳 1 照录, 负等级时); txt_level
//   富文本「需要转生：」0xD1A977 + 下一
//   行 circle (转生够 0x28ee01/不够
//   0xe50000 且红点灭); materImg.
//   source=消耗图标+""、itemID=cost.id,
//   costLabel「持有/count」不够时持有
//   段 0xe50000 且 txt_get_repair 显;
//   redDotMeridians.visible=转生够且
//   消耗够。消耗只取 cost[0] (真实表恒
//   单条内功丹)。下一行/cost 缺失旧解
//   引用抛错, 本层 missingConf 计数、
//   条件不赋; sztgR 缺行旧 l[1] 抛错,
//   本层图标不赋+missingName 计数、
//   红点未知。转生/余额未喂时对应判定
//   未知: 含持有数文案不赋、颜色段
//   color=null 显形, redUnknown/
//   balanceUnknown 计数不冒充。
// 副作用不复刻 (交互层): btnUp 点击发
// 11/4 (无客户端拦截)、txt_get_repair
// 获取途径窗、materImg hover tips、
// neiGongBtn 开关内功组、升级突破动画
// (eff_jm_tpcg/eff_jm_renwu/火球/光圈),
// 覆盖层只读赋值不发包。旧死代码不
// 复刻: Meridians_NeedLevel/OpenDay/
// CostExp/CostBindcoin/CostGoods 语言串
// 本 view 从不使用, 只标注。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数。
import { resolveSource } from "./exml.mjs";
import { TITLE_ATTR_NAMES } from "./title_skin_data.mjs";

const GOLD = "0xD1A977";
const GREEN = "0x28ee01";
const RED = "0xe50000";
// formatDoubleAttr 上限型 -> [attrMinMax 标签,
// minType, maxType]; 其余双值型返空串过滤
const DOUBLE_MAX = {
  11: ["物攻：", 9, 11], 15: ["魔法：", 13, 15],
  19: ["道术：", 17, 19], 23: ["物防：", 21, 23],
  27: ["魔御：", 25, 27], 77: ["攻魔道：", 76, 77],
};
// 当前行百分比型 (a 分支) / 下一级行
// 百分比型 (s 分支, 少 64/86/88/140)
const PCT_CUR = new Set([6, 35, 54, 59, 64, 65,
  66, 69, 70, 74, 75, 79, 80, 81, 82, 83, 84, 86,
  88, 136, 138, 140, 141, 144]);
const PCT_NEXT = new Set([6, 35, 54, 59, 65, 66,
  69, 70, 74, 75, 79, 80, 81, 82, 83, 84, 136,
  138, 141, 144]);

const getPercent = (v) =>
  `${Math.round(v / 10000 * 10000) / 100}%`;

// 旧 getItemAttStrByType(attr, attrs, 1, isNext)
// 单条文案; 空串表示旧过滤不入列
export function meridianAttrLine(attr, attrs, isNext) {
  const l = attr?.type, v = attr?.value ?? 0;
  const v2 = attr?.value2 ?? 0;
  if ((l >= 9 && l <= 28) || l === 76 || l === 77) {
    const dbl = DOUBLE_MAX[l];
    if (!dbl) return "";
    const first = (t) =>
      (attrs ?? []).find((a) => a?.type === t)?.value ?? 0;
    const range = `${first(dbl[1])} - ${first(dbl[2])}`;
    return isNext ? range : dbl[0] + range;
  }
  if (isNext) {
    if (PCT_NEXT.has(l))
      return v2
        ? `|C:0x2eb52d&T:${getPercent(v)}`
          + `(${getPercent(v2)})|`
        : getPercent(v);
    return `${v}`;
  }
  const name = TITLE_ATTR_NAMES[l] ?? "null";
  if (PCT_CUR.has(l))
    return v2
      ? `|C:0x2eb52d&T:${name}：+${getPercent(v)}`
        + `(${getPercent(v2)})|`
      : `${name}：+${getPercent(v)}`;
  if (l === 67 || l === 85) {
    const plus = l === 67 ? "+" : "";
    const val = v === 0 ? "未激活"
      : v >= 10000 ? `${plus}${Math.floor(v / 1000)}秒`
      : `${plus}${v}毫秒`;
    return `${name}：${val}`;
  }
  return v2
    ? `|C:0x2eb52d&T:${name}：+${v}(${v2})|`
    : `${name}：+${v}`;
}

// 旧 getMeridiansAttrib(level, isNext): 行缺失
// 得空列; 空串过滤
function attrItemsFor(row, isNext) {
  const attrs = row?.attrs ?? null;
  if (!attrs) return [];
  const items = [];
  for (const attr of attrs) {
    const text = meridianAttrLine(attr, attrs, isNext);
    if (text !== "")
      items.push({
        kind: isNext ? "meridianAttrNext"
          : "meridianAttrCur",
        type: attr.type, text,
        index: items.length });
  }
  return items;
}

// 旧 MeridiansLevelView.setLevelValue 拆字
export function meridianLevelDigits(level) {
  let e;
  if (level > 99) {
    e = [Math.floor(level / 100), "11"];
    const n = Math.floor(level % 100 / 10);
    if (n > 0) e.push(n, "10");
    const s = level % 10;
    if (s > 0) {
      if (n === 0) e.push("0");
      e.push(s);
    }
  } else if (level > 9) {
    e = [];
    const i = Math.floor(level / 10);
    if (i > 1) e.push(i);
    e.push("10");
    const n = level % 10;
    if (n > 0) e.push(n);
  } else {
    e = [level];
  }
  e.push("ji");
  return e.map((d) => ({
    kind: "meridianDigit", digit: `${d}`,
    source: `Meridians_jie_${d}` }));
}

// 旧 isCheckOpen 本表相关字段 (只 openDay;
// 其余字段真实表无, 有则未知不冒充)
function openState(conf, sectionOpenDay) {
  if (!conf) return null;
  const extra = ["level", "zsLevel", "vip",
    "office", "smLevel", "ngLevel"]
    .some((k) => conf[k]);
  if (extra) return null;
  if (!conf.openDay) return true;
  if (sectionOpenDay == null) return null;
  return sectionOpenDay >= conf.openDay;
}

// tables: ConfigTables 形 (meridiansRow/
// meridiansLimit/meridiansSet/costNameIcon);
// level 经脉属性105; circle 转生属性79;
// sectionOpenDay 开服天数; balanceFor
// (type,id)->余额|null (旧 MPDpiB)
export function meridianSkinData({
  tables = null, level = null, circle = null,
  sectionOpenDay = null, balanceFor = null,
} = {}) {
  const limit = tables?.meridiansLimit() ?? null;
  const set = tables?.meridiansSet ?? {};
  // 内功页签 (initUI, 与等级无关)
  const bsOpen = set.equipOpenBS
    ? openState(set.equipOpenBS, sectionOpenDay)
    : null;
  const ngTabs = [];
  let ngSelectedIndex = null;
  let neiGongBtnVisible = false;
  let ngUnknown = 0;
  if (set.equipOpenBS) {
    if (bsOpen == null) {
      ngUnknown = 1;
    } else {
      const equipOpen = openState(
        set.equipOpen, sectionOpenDay);
      if (equipOpen)
        ngTabs.push({ kind: "ngTab", type: "equipOpen",
          img1: "tab_ngzbt01", img2: "tab_ngzbt02" });
      if (bsOpen) {
        ngTabs.push({ kind: "ngTab",
          type: "equipOpenBS",
          img1: "tab_ngzbt12", img2: "tab_ngzbt11" });
        neiGongBtnVisible = true;
        ngSelectedIndex = ngTabs.length - 1;
      } else if (ngTabs.length) {
        // 旧 selectedIndex 保持皮肤默认, onTabTouch
        // 仍按选中项 (首项) 显对应视图
        ngSelectedIndex = 0;
      }
    }
  }
  const selectedTab = ngSelectedIndex == null
    ? null : ngTabs[ngSelectedIndex]?.type ?? null;
  const data = {
    loaded: false, level, circle, limit,
    isMax: null, breakthrough: null,
    btnLabel: null, btnVisible: null,
    lines: null, points: null, digits: [],
    curItems: [], nextItems: [],
    curListX: null, nextListVisible: null,
    levelText: null, levelSegments: null,
    cost: null, materVisible: null,
    costVisible: null, costTipsVisible: null,
    maxTipsText: "内功已达最大等级",
    maxTipsVisible: null,
    getRepairText: "获取道具",
    getRepairVisible: null,
    redVisible: false, redUnknown: 0,
    balanceUnknown: 0, missingConf: 0,
    neiGongBtnVisible, neiGongGrpVisible: false,
    ngTabs, ngSelectedIndex, ngUnknown,
    ngEquipVisible: selectedTab == null ? null
      : selectedTab === "equipOpen",
    ngGemVisible: selectedTab == null ? null
      : selectedTab === "equipOpenBS",
    // effGp/effGp0 火球光圈、tipsGP/roleGP
    // 特效、ngEquipView/ngGemstoneView 内容
    unassigned: 6,
  };
  if (level == null) return data;
  data.loaded = true;
  const r = level % 10;
  data.isMax = limit != null && level >= limit;
  data.breakthrough = r === 9;
  data.btnLabel = r === 9 ? "突破" : "冲穴";
  data.lines = Array.from({ length: 9 }, (_, o) =>
    `Meridians_xian_${r > o + 1 ? "1" : "2"}`);
  data.points = Array.from({ length: 10 }, (_, i) => {
    const o = i + 1;
    const lit = (data.isMax && r === 0) || r >= o;
    return { index: i, lit, eff: lit };
  });
  data.digits = meridianLevelDigits(level);
  const cur = tables?.meridiansRow(level) ?? null;
  if (!cur) data.missingConf++;
  data.curItems = attrItemsFor(cur, false);
  const nextLevel = level + 1 < 1 ? 1 : level + 1;
  const next = tables?.meridiansRow(nextLevel) ?? null;
  data.nextItems = attrItemsFor(
    tables?.meridiansRow(level + 1) ?? null, true);
  if (data.isMax) {
    data.btnVisible = false;
    data.levelText = "";
    data.materVisible = false;
    data.costVisible = false;
    data.costTipsVisible = false;
    data.maxTipsVisible = true;
    data.nextListVisible = false;
    data.curListX = 110;
    data.getRepairVisible = false;
    return data;
  }
  data.btnVisible = true;
  data.materVisible = true;
  data.costVisible = true;
  data.costTipsVisible = true;
  data.maxTipsVisible = false;
  data.nextListVisible = true;
  data.curListX = 0;
  if (!next || !next.cost?.[0]) {
    // 旧解引用 nextMeridiansData.circle/cost[0]
    // 抛错; 本层计数, 条件文案不赋
    data.missingConf++;
    data.redUnknown = 1;
    return data;
  }
  let fail = false, unknown = false;
  const needCircle = next.circle;
  const circleEnough = circle == null ? null
    : circle >= needCircle;
  if (circleEnough === false) fail = true;
  if (circleEnough == null) unknown = true;
  data.levelText = `需要转生：${needCircle}`;
  data.levelSegments = [
    { text: "需要转生：", color: GOLD },
    { text: `${needCircle}`,
      color: circleEnough == null ? null
        : circleEnough ? GREEN : RED }];
  const cost = next.cost[0];
  const nameIcon = tables?.costNameIcon(
    cost.type, cost.id) ?? { name: null, icon: null };
  const have = balanceFor?.(cost.type, cost.id) ?? null;
  const enough = have == null ? null : have >= cost.count;
  if (enough === false) fail = true;
  if (enough == null) {
    unknown = true;
    data.balanceUnknown++;
  }
  data.cost = {
    type: cost.type, itemId: cost.id,
    name: nameIcon.name,
    iconSource: nameIcon.icon != null
      ? `${nameIcon.icon}` : null,
    missingName: nameIcon.icon == null,
    have, need: cost.count, enough,
    text: have == null ? null : `${have}/${cost.count}`,
    segments: have == null ? null
      : enough
        ? [{ text: `${have}/${cost.count}`,
            color: GOLD }]
        : [{ text: `${have}`, color: RED },
           { text: `/${cost.count}`, color: GOLD }],
  };
  if (data.cost.missingName) unknown = true;
  data.getRepairVisible = enough === false;
  data.redVisible = !fail && !unknown;
  data.redUnknown = !fail && unknown ? 1 : 0;
  return data;
}

// 给 buildDrawList 的 listItemsFor: gCurList/
// gNextList 喂属性项 (渲染器皮肤旧 initUI
// 代码指定), imgList 喂等级数字项 (皮肤
// EXML 写 itemRendererSkinName), ngEquiTabBar
// 喂内功页签项 (皮肤 EXML 写)
export function meridianListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag === "List" && id === "gCurList")
      return (data?.curItems ?? []).map((d) => ({
        data: d, skinName: "MeridiansAttrItemCurSkin" }));
    if (info.tag === "List" && id === "gNextList")
      return (data?.nextItems ?? []).map((d) => ({
        data: d, skinName: "MeridiansAttrItemNextSkin" }));
    if (info.tag === "List" && id === "imgList")
      return (data?.digits ?? []).map((d) => ({
        data: d, skinName: "MerdiansLevelItemSkin" }));
    if (info.tag === "TabBar" && id === "ngEquiTabBar")
      return (data?.ngTabs ?? []).map((d) => ({
        data: d, skinName: "NGEquipTabSkin" }));
    return null;
  };
}

export function meridianSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 连线/穴位点/等级
// 数字/属性双列表/条件组 (转生门槛/消耗/
// 获取道具)/满级/按钮/红点/内功页签组,
// 最后按父链重算 effectiveVisible。
export function applyMeridianSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    attrCurItems: 0, attrNextItems: 0,
    digitItems: 0, pointItems: 0, lineItems: 0,
    tabItems: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    missingConf: data.missingConf ?? 0,
    redUnknown: data.redUnknown ?? 0,
    balanceUnknown: data.balanceUnknown ?? 0,
    ngUnknown: data.ngUnknown ?? 0,
    loaded: data.loaded, level: data.level,
    isMax: data.isMax,
    unassigned: data.unassigned ?? 0,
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

  // 展开项: 属性双列/等级数字/内功页签
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "meridianAttrCur") {
      stats.attrCurItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type };
      setVisible(r, true);
      setLabel(childOf(r, "txt_cur"), d.text);
    } else if (d.kind === "meridianAttrNext") {
      stats.attrNextItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type };
      setVisible(r, true);
      setLabel(childOf(r, "txt_next"), d.text);
      // arrow 旧从不赋值, 皮肤默认显照旧
    } else if (d.kind === "meridianDigit") {
      stats.digitItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        digit: d.digit };
      setImage(childOf(r, "img"), d.source);
    } else if (d.kind === "ngTab") {
      stats.tabItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type };
      setImage(childOf(r, "txtIcon1"), d.img1);
      setImage(childOf(r, "txtIcon2"), d.img2);
    }
  }
  // 连线/穴位点
  if (data.lines) {
    data.lines.forEach((source, o) => {
      const item = byId(`meridiansLine${o}`);
      if (!item) stats.hostMissing.push(
        `meridiansLine${o}`);
      else { setImage(item, source); stats.lineItems++; }
    });
  }
  if (data.points) {
    for (const p of data.points) {
      const host = byId(`meridiansitemView${p.index}`);
      if (!host) {
        stats.hostMissing.push(
          `meridiansitemView${p.index}`);
        continue;
      }
      stats.pointItems++;
      host.runtimeData = { ...(host.runtimeData ?? {}),
        lit: p.lit, eff: p.eff, unassignedEff: true };
      setVisible(childOf(host, "item"), p.lit);
      setVisible(childOf(host, "bg"), !p.lit);
    }
  }
  // 条件组/满级/获取道具文案
  for (const [id, text, extra] of [
      ["txt_level", data.levelText,
        { segments: data.levelSegments }],
      ["maxTipsLabel", data.maxTipsText, {}],
      ["txt_get_repair", data.getRepairText, {}],
      ["costLabel", data.cost?.text ?? null,
        { segments: data.cost?.segments ?? null,
          have: data.cost?.have ?? null,
          need: data.cost?.need ?? null,
          enough: data.cost?.enough ?? null }]]) {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    else setLabel(item, text, extra);
  }
  setVisible(byId("maxTipsLabel"), data.maxTipsVisible);
  setVisible(byId("costTipsLabel"),
    data.costTipsVisible);
  setVisible(byId("costLabel"), data.costVisible);
  setVisible(byId("txt_get_repair"),
    data.getRepairVisible);
  const materImg = byId("materImg");
  if (!materImg) stats.hostMissing.push("materImg");
  else {
    setVisible(materImg, data.materVisible);
    if (data.cost) {
      setImage(materImg, data.cost.iconSource);
      materImg.runtimeData = {
        ...(materImg.runtimeData ?? {}),
        itemID: data.cost.itemId,
        missingName: data.cost.missingName };
    }
  }
  // 属性双列表显隐/当前列右移 (满级 x=110)
  const curList = byId("gCurList");
  if (!curList) stats.hostMissing.push("gCurList");
  else if (data.curListX != null) {
    const delta = data.curListX
      - (curList.runtimeData?.skinX ?? 0);
    if (delta) {
      for (const item of list.items) {
        if (item === curList
            || item.path.startsWith(`${curList.path}/`)
            || item.path.startsWith(`${curList.path}@`))
          item.rect = { ...item.rect,
            x: item.rect.x + delta };
      }
    }
    curList.runtimeData = {
      ...(curList.runtimeData ?? {}),
      x: data.curListX, skinX: data.curListX };
  }
  setVisible(byId("gNextList"), data.nextListVisible);
  // 按钮/红点
  const btn = byId("btnUp");
  if (!btn) stats.hostMissing.push("btnUp");
  else {
    setVisible(btn, data.btnVisible,
      { breakthrough: data.breakthrough });
    setLabel(childOf(btn, "labelDisplay"), data.btnLabel);
    if (btn.button && data.btnLabel != null)
      btn.button = { ...btn.button,
        label: data.btnLabel };
  }
  setVisible(byId("redDotMeridians"), data.redVisible,
    { redUnknown: data.redUnknown });
  // 内功组 (initUI 赋值; 内容未赋值计数)
  setVisible(byId("neiGongBtn"), data.neiGongBtnVisible,
    { ngUnknown: data.ngUnknown });
  setVisible(byId("neiGongGrp"), data.neiGongGrpVisible);
  setVisible(byId("ngEquipView"), data.ngEquipVisible,
    { unassigned: true });
  setVisible(byId("ngGemstoneView"), data.ngGemVisible,
    { unassigned: true });
  const tabBar = byId("ngEquiTabBar");
  if (tabBar && data.ngSelectedIndex != null)
    tabBar.runtimeData = {
      ...(tabBar.runtimeData ?? {}),
      selectedIndex: data.ngSelectedIndex };
  // 特效宿主从不渲染赋值
  for (const id of ["roleGP", "tipsGP"]) {
    const item = byId(id);
    if (item) item.runtimeData = {
      ...(item.runtimeData ?? {}), unassigned: true };
  }
  // effectiveVisible 按父链重算 (同 circle 层)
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
