// 转生面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第三十步, 角色子面板第五个,
// 仿 bless/fashion_skin_data.mjs 范式): 把
// 转生 (属性 AP_ACTOR_CIRCLE=79) + 等级 +
// 开服天数 + CircleLevel 配置 + 余额按旧
// view 赋值规则喂给 CircleSkin 绘制清单;
// 属性列表 list 的 itemRenderer 旧 init 代码
// 指定 RoleCircleAttrItemView (皮肤
// RoleCircleAttrItemSkin), 本层 listItemsFor
// 展开。兑换 (RoleExchangView) 与经脉
// (MeridiansView) 是另外两个子面板, 不在本层。
// 规则核旧 main.min.js 原文件 RoleCircleView
// (init/updateView/attrSort/showGetPropsView)
// / RoleCircleAttrItemView.dataChanged /
// AttributeData.getAttrValue / ZAJw.sztgR·
// MPDpiB / MathUtils.GetPercent /
// CommonUtils.overLengthChange (复用
// strengthen 层) / CrmPU 语言串
// (Omission_txt13「当前转生等级：」/txt14
// 「转生已达最大等级」/txt1「需要等级：」/
// txt4「消耗」/txt45「转生成功后等级下降
// %s 级」、Common_0「转」、System26
// 「获得修为」、ATTROBJ 属性名复用 title 层
// TITLE_ATTR_NAMES、attrMinMax 六对标签):
// - init: red 先隐; txt_get_repair 赋链接
//   富文本「获得修为」但活路径从不置 visible
//   (皮肤默认隐, 怪癖照录); txt_get 文案
//   GetPropsView.getPropsTxt(itemId=931) 未核
//   unassigned; mc eff_zsyw1 特效不复刻计数。
// - updateView: txt_circle=「当前转生等级：
//   N转」; 当前行 l 缺失旧先赋 txt_circle 后
//   解引用 l.attrs 抛错, 本层照录已赋标题 +
//   missingConf 计数、其余不赋。转生未喂
//   (属性未到) 时标题/条件不赋值保持皮肤
//   默认计数, 不冒充 0 转 (旧恒有属性)。
// - 属性行: 当前/下一行 attrs 各折成
//   type->value 表 (同 type 后写覆盖);
//   有下一行时逐下一行 type (整数键升序)
//   desc2=getAttrValue(type,下一表)、
//   desc1=getAttrValue(type,当前表,true),
//   desc2 假 (上限型 11/15/19/27/23/77 返
//   null) 整行不入列; 满转逐当前行 type
//   desc1 同式、desc2=null、desc1 假不入列。
//   getAttrValue: 下限型 9/13/17/25/21/76
//   出「min-max」(带名时 attrMinMax 标签,
//   缺值记 "0"); 百分比型 70/75/6/80/81 出
//   GetPercent(v,1e4)=round(v)/100+%
//   (缺值 "0%"); 其余「+v」(缺值 "+0");
//   带名默认/百分比型拼「ATTROBJ名：值」
//   (名查不到出现字面 undefined 照录)。
//   type75 时旧另拼变量 m (伤害加成红字)
//   后从不使用, 死代码照录标注不显形。
//   排序 attrSort 照录旧比较器 (desc1 中
//   「切割」下标优先、「伤害加成」下标次之,
//   否则恒 -1 的不一致比较器, 结果随
//   JS sort 实现, 本层原样调用)。
// - 条件组 (有下一行): conditionGroup 显、
//   txt_max_lev 隐; txt_level 富文本
//   「需要等级：」0xE0AE75 + levellimit
//   (等级够同色/不够 0xe50000 且红点灭);
//   mater1.visible=!!item1 ([] 空数组亦显
//   但 sztgR 查不到名不赋文案照录), 有名时
//   「消耗名：」皮肤色 + overLength(count)
//   (余额够 0xd1a977/不够 0xe50000 且红点
//   灭, 文案不含持有数); mater2.visible=
//   !!item2 ([] 亦显不赋), 有名时
//   materImg2.source=icon、txt_mater2=
//   「消耗   ：」+ 持有数 (够/不够同上色)
//   +「/count」; mater3 须 item3 且
//   item3.id 真才显 ([] 隐, 与 mater1/2
//   不对称照录), 其余同 mater2。sztgR:
//   type0 查 StdItems[id]、其余查
//   NumericalIcon[type] (复用 tables.
//   costNameIcon, 缺行旧不赋文案且不查余额
//   不灭红点照录)。txt_reduceLv=「转生
//   成功后等级下降」+ 红「 costlevel」+
//   「 级」; 开服天数<openday 红点灭
//   (无文案显形)。等级/开服/余额未喂时
//   对应判定未知: 文案能赋的照赋 (颜色段
//   color=null 显形), 含持有数的文案不赋,
//   redUnknown/balanceUnknown 计数不冒充。
// - 满转 (无下一行): conditionGroup 隐、
//   txt_max_lev 显「转生已达最大等级」、
//   red 隐。red.visible=p (全部条件已知
//   且全满足才显)。
// - 属性项 dataChanged: desc1 真才赋
//   txt_cur (假保持皮肤默认); desc2 真赋
//   txt_next 且 arrow 不动 (皮肤默认显,
//   复用渲染器时旧不复位怪癖标注), 假时
//   txt_next="" 且 arrow 隐。
// 副作用不复刻 (交互层): btnCircle 点击
// showGetPropsView 校验后发 11/2、打开拉
// 26/45 各转人数、txt_get/txt_get_repair
// 获取途径/兑换窗、materImg hover tips、
// 升转 eff_zs2 特效、100ms updateInfo 定时,
// 覆盖层只读赋值不发包。旧死代码不复刻:
// OtherPlayerCircleView/OtherPlayerCircle
// AttrItemView (他人转生, 同皮肤但
// conditionGroup/btnCircle 恒隐), 只标注。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数。
import { resolveSource } from "./exml.mjs";
import { TITLE_ATTR_NAMES } from "./title_skin_data.mjs";
import { strengthenOverLength }
  from "./strengthen_skin_data.mjs";

const GOLD = "0xE0AE75";
const ENOUGH = "0xd1a977"; // 旧十进制 13740407
const RED = "0xe50000"; // 旧十进制 15007744
// getAttrValue 上限型返 null; 下限型配对
// [minType, maxType, attrMinMax 标签]
const MAX_TYPES = new Set([11, 15, 19, 27, 23, 77]);
const MIN_PAIRS = {
  9: [11, "物攻："], 13: [15, "魔法："],
  17: [19, "道术："], 25: [27, "魔御："],
  21: [23, "物防："], 76: [77, "攻魔道："],
};
const PCT_TYPES = new Set([70, 75, 6, 80, 81]);

// 旧 AttributeData.getAttrValue(type, 表,
// 带名): 表为 type->value 对象
export function circleAttrValue(type, map, withName = false) {
  if (MAX_TYPES.has(type)) return null;
  const pair = MIN_PAIRS[type];
  if (pair) {
    const r = `${map[type] ? map[type] : "0"}`
      + `-${map[pair[0]] ? map[pair[0]] : "0"}`;
    return withName ? pair[1] + r : r;
  }
  let r;
  if (PCT_TYPES.has(type)) {
    r = map[type]
      ? `${Math.round(map[type] / 10000 * 10000) / 100}%`
      : "0%";
  } else {
    r = map[type] ? `+${map[type]}` : "+0";
  }
  return withName
    ? `${TITLE_ATTR_NAMES[type]}：${r}` : r;
}

// 旧 attrSort 比较器原样 (不一致比较器照录)
function attrSort(e, i) {
  return e.desc1.indexOf(TITLE_ATTR_NAMES[70])
      > i.desc1.indexOf(TITLE_ATTR_NAMES[70]) ? 1
    : e.desc1.indexOf(TITLE_ATTR_NAMES[75])
      > i.desc1.indexOf(TITLE_ATTR_NAMES[75]) ? 1 : -1;
}

const attrMap = (attrs) => {
  const map = {};
  for (const a of attrs ?? []) map[a.type] = a.value;
  return map;
};

// 消耗项 (旧 mater1/2/3 三段): slot 1 无图标
// 文案不含持有数; slot2 visible=!!item;
// slot3 须 item.id 真。返回赋值描述 + 红点
// 判定 (fail 已知不满足 / unknown 未知)
function materFor(slot, item, tables, balanceFor) {
  const visible = slot === 3
    ? !!(item && item.id) : !!item;
  const base = { slot, visible, text: null,
    segments: null, iconSource: null, itemId: null,
    have: null, need: null, enough: null,
    fail: false, unknown: false, missingName: false };
  if (!visible || !item || Array.isArray(item)
      || item.id == null && slot !== 1) {
    // [] 空项: 显 (slot1/2) 但 sztgR 查不到名
    if (visible) base.missingName = true;
    return base;
  }
  const nameIcon = tables?.costNameIcon(item.type, item.id)
    ?? { name: null, icon: null };
  if (nameIcon.name == null) {
    base.missingName = true;
    return base;
  }
  const have = balanceFor?.(item.type, item.id) ?? null;
  const enough = have == null ? null : have >= item.count;
  const color = enough == null ? null
    : enough ? ENOUGH : RED;
  base.have = have;
  base.need = item.count;
  base.enough = enough;
  base.fail = enough === false;
  base.unknown = enough == null;
  if (slot === 1) {
    const needText = strengthenOverLength(item.count);
    base.text = `消耗${nameIcon.name}：${needText}`;
    base.segments = [
      { text: `消耗${nameIcon.name}：`, color: GOLD },
      { text: needText, color }];
  } else {
    base.iconSource = nameIcon.icon != null
      ? `${nameIcon.icon}` : null;
    base.itemId = item.id;
    if (have != null) {
      base.text = `消耗   ：${have}/${item.count}`;
      base.segments = [
        { text: "消耗   ：", color: GOLD },
        { text: `${have}`, color },
        { text: `/${item.count}`, color: GOLD }];
    }
  }
  return base;
}

// tables: ConfigTables 形 (circleLevelRow/
// costNameIcon); circle 转生属性79; level
// 等级; sectionOpenDay 开服天数; balanceFor
// (type,id)->余额|null (旧 MPDpiB)
export function circleSkinData({
  tables = null, circle = null, level = null,
  sectionOpenDay = null, balanceFor = null,
} = {}) {
  const data = {
    loaded: false, circle, level,
    circleText: circle == null ? null
      : `当前转生等级：${circle}转`,
    isMax: null, items: [],
    conditionVisible: null, maxVisible: null,
    maxText: null, levelText: null, levelSegments: null,
    maters: [], reduceText: null, reduceSegments: null,
    repairText: "获得修为", repairVisible: false,
    redVisible: false, redUnknown: 0,
    balanceUnknown: 0, missingConf: 0,
    unassigned: 3, // txt_get/mc 特效/upMc 特效
  };
  if (circle == null) return data;
  const cur = tables?.circleLevelRow(circle) ?? null;
  if (!cur) { data.missingConf++; return data; }
  data.loaded = true;
  const next = tables?.circleLevelRow(circle + 1) ?? null;
  data.isMax = !next;
  const curMap = attrMap(cur.attrs);
  if (next) {
    const nextMap = attrMap(next.attrs);
    for (const key of Object.keys(nextMap)) {
      const type = Number(key);
      const desc2 = circleAttrValue(type, nextMap);
      if (desc2)
        data.items.push({ kind: "circleAttr", type,
          desc1: circleAttrValue(type, curMap, true),
          desc2 });
    }
  } else {
    for (const key of Object.keys(curMap)) {
      const type = Number(key);
      const desc1 = circleAttrValue(type, curMap, true);
      if (desc1)
        data.items.push({ kind: "circleAttr", type,
          desc1, desc2: null });
    }
  }
  data.items.sort(attrSort);
  data.items.forEach((item, index) => {
    item.index = index;
    item.curText = item.desc1 ? item.desc1 : null;
    item.nextText = item.desc2 ? item.desc2 : "";
    item.arrowVisible = item.desc2 ? null : false;
  });
  if (!next) {
    data.conditionVisible = false;
    data.maxVisible = true;
    data.maxText = "转生已达最大等级";
    return data;
  }
  data.conditionVisible = true;
  data.maxVisible = false;
  let fail = false, unknown = false;
  if (level == null) {
    unknown = true;
  } else {
    const enough = level >= next.levellimit;
    if (!enough) fail = true;
    data.levelText = `需要等级：${next.levellimit}`;
    data.levelSegments = [
      { text: "需要等级：", color: GOLD },
      { text: `${next.levellimit}`,
        color: enough ? GOLD : RED }];
  }
  data.maters = [1, 2, 3].map((slot) =>
    materFor(slot, next[`item${slot}`], tables, balanceFor));
  for (const m of data.maters) {
    if (m.fail) fail = true;
    if (m.unknown) { unknown = true; data.balanceUnknown++; }
  }
  data.reduceText = `转生成功后等级下降 ${next.costlevel} 级`;
  data.reduceSegments = [
    { text: "转生成功后等级下降", color: GOLD },
    { text: ` ${next.costlevel}`, color: RED },
    { text: " 级", color: GOLD }];
  if (sectionOpenDay == null) unknown = true;
  else if (sectionOpenDay < next.openday) fail = true;
  data.redVisible = !fail && !unknown;
  data.redUnknown = !fail && unknown ? 1 : 0;
  return data;
}

// 给 buildDrawList 的 listItemsFor: list
// (id=list) 喂属性项 (渲染器皮肤旧 init
// 代码指定 RoleCircleAttrItemSkin)
export function circleListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List") return null;
    if (info.attrs?.name === "list"
        || info.attrs?.id === "list")
      return (data?.items ?? []).map((d) => ({
        data: d, skinName: "RoleCircleAttrItemSkin" }));
    return null;
  };
}

export function circleSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 标题/属性项/条件组
// (等级/消耗三项/降级文案)/满转文案/红点/
// 修为链接文案 (保持隐), 最后按父链重算
// effectiveVisible。
export function applyCircleSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    attrItems: 0, materItems: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    missingConf: data.missingConf ?? 0,
    redUnknown: data.redUnknown ?? 0,
    balanceUnknown: data.balanceUnknown ?? 0,
    loaded: data.loaded, circle: data.circle,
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

  // 属性展开项
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind !== "circleAttr") continue;
    stats.attrItems++;
    r.runtimeData = { ...(r.runtimeData ?? {}),
      type: d.type, desc1: d.desc1, desc2: d.desc2 };
    if (d.curText != null)
      setLabel(childOf(r, "txt_cur"), d.curText);
    setLabel(childOf(r, "txt_next"), d.nextText);
    setVisible(childOf(r, "arrow"), d.arrowVisible);
  }
  // 标题/满转/修为链接 (init 赋文案保持隐)
  for (const [id, text] of [
      ["txt_circle", data.circleText],
      ["txt_max_lev", data.maxText],
      ["txt_get_repair", data.repairText]]) {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    else setLabel(item, text);
  }
  setVisible(byId("txt_get_repair"), data.repairVisible);
  setVisible(byId("txt_max_lev"), data.maxVisible);
  setVisible(byId("conditionGroup"), data.conditionVisible);
  // 条件组文案
  if (data.loaded && !data.isMax) {
    setLabel(byId("txt_level"), data.levelText,
      { segments: data.levelSegments });
    setLabel(byId("txt_reduceLv"), data.reduceText,
      { segments: data.reduceSegments });
    for (const m of data.maters) {
      stats.materItems++;
      const hostId = m.slot === 1 ? "mater1"
        : `mater${m.slot}`;
      const host = byId(hostId);
      if (!host) { stats.hostMissing.push(hostId); continue; }
      setVisible(host, m.visible,
        { have: m.have, need: m.need, enough: m.enough,
          missingName: m.missingName });
      if (m.slot === 1) {
        setLabel(host, m.text, { segments: m.segments });
      } else {
        setLabel(childOf(host, `txt_mater${m.slot}`), m.text,
          { segments: m.segments });
        const img = childOf(host, `materImg${m.slot}`);
        setImage(img, m.iconSource);
        if (img && m.itemId != null)
          img.runtimeData = { ...(img.runtimeData ?? {}),
            itemID: m.itemId };
      }
    }
  }
  setVisible(byId("red"), data.redVisible,
    { redUnknown: data.redUnknown });
  // 从不赋值: txt_get 文案/mc/upMc 特效
  const txtGet = byId("txt_get");
  if (txtGet) txtGet.runtimeData = {
    ...(txtGet.runtimeData ?? {}), unassigned: true };
  // effectiveVisible 按父链重算 (同 bless 层)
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
