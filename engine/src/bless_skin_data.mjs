// 祝福面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第二十九步, 角色子面板第四个,
// 仿 fashion/strengthen/title_skin_data.mjs
// 范式): 把祝福值 (属性 AP_ZJ_VALUE=84) +
// BlessConfig/BlesseConstConfig 配置 + 背包
// 祝福油数 + VIP/转生按旧 view 赋值规则喂给
// BlessSkin 绘制清单; 属性列表 list 的
// itemRenderer 旧 init 代码指定
// BlessAttrItemView (皮肤 BlessAttrItemSkin
// 亦写在 EXML), 本层 listItemsFor 展开;
// 进度环 BlessProgressBar 旧代码创建
// addChild (146,123, 98x98, 皮肤 starPro
// ProgressBar 恒隐不用), 本层 apply 时合成
// 底图/进度图并透出扇形遮罩角度。
// 规则核旧 main.min.js 原文件 BlessView
// (init/refreshData/updateCost/setRedDot/
// refreshAuto) / BlessAttrItemView.dataChanged
// / BlessProgressBar.setProgress /
// RoleData.setBless·getStarLev /
// BlessMgr.isCanBless·isCanBless2·isCanAuto
// (bless.mjs 已复刻) /
// AttributeData.getItemAttStrByType (参数 1,
// 复用 title 层 titleAttrLine) / CrmPU 语言串
// (Omission_txt18「祝福星级:」/txt19
// 「祝福值」/txt20「每天0点自动回收」/txt4
// 「消耗」、Common_175「祝 福」/176
// 「自动祝福」/177「取 消」、language_bless
// [1]「当前」/[2]「下一级」、
// Attribute_Name2_46「幸运」):
// - refreshData: 星级 l=getStarLev (负值落
//   满星怪癖同 bless.mjs), txt_star=
//   「祝福星级:」+l; 当前行 h/下一行 p 都有
//   时进度 floor(100*(值-h.need)/(p.need-
//   h.need))、txt_blessing=「祝福值:值/
//   p.need」, 否则进度 100、txt_blessing=
//   「祝福值:值」; txt_desc.visible=
//   h.blessdown>0, text=「每天0点自动回收」
//   +blessdown+「祝福值」 (无「点」字, 与
//   OtherPlayerBlessView 版不同照录);
//   h 缺失旧解引用抛错, 本层 desc 隐+
//   missingConf 计数。祝福值未喂 (属性未
//   到) 时星级/进度/文案不赋值保持皮肤
//   默认计数, 不冒充 0 星 (旧恒有属性)。
// - 星图 group_star 十槽: l>20 太阳
//   blessing_taiyan1/taiyan 点亮 l-20,
//   l>10 月亮 yueliang1/yueliang 点亮
//   l-10, l>0 星星 xingxing1/xingxing
//   点亮 l; l==0 时点亮图与底图变量均
//   为空串, 十槽 source 全被刷成 "" (旧
//   怪癖照录, init 底图被覆盖)。
// - 属性行: blessDatas 当前星条目
//   attrsCur=[「当前」, 逐条属性文案 (空串
//   过滤)]、attrsNext=[「下一级」, 下一星
//   同式] (满星无下一行 attrsNext 空),
//   逐下标配对 desc1/desc2 (desc2 越界为
//   undefined)。BlessAttrItemView:
//   txt_cur=desc1 (假值不赋保持皮肤
//   「需要祝福值」); desc2 真时按「：」
//   拆: 名为「幸运」时 txt_next 富文本
//   「幸运：」0xf0c896 + 「 +值」0x28ee01,
//   否则只剩名一段 0xf0c896 (值段被丢弃
//   怪癖, 如标题行只显「下一级」);
//   desc2 假时 txt_next="" ; arrow 恒隐
//   (三分支都 visible=false)。
// - 消耗 updateCost: const blessone/itemid,
//   油数 n, 富文本「消耗:     」+
//   overLengthChange(n) (够 0x28ee01
//   GREEN_COLOR/不够 0xe50000 NAME_RED)
//   +「/」+overLengthChange(blessone)
//   0xe0ae75; icon_1 活路径从不赋值
//   (皮肤默认 13003 照旧, unassigned)。
//   油数/常量未喂时不赋值计数。
// - 按钮/红点: btn_bless1 label「祝 福」,
//   btn_bless0 label 自动中「取 消」否则
//   「自动祝福」; refreshAuto: isCanAuto
//   假时 btn_bless0 灰滤镜 (draw 清单无
//   filters 字段, runtimeData.grayFilter
//   透出), 未知不置灰计数。redDot1=
//   isCanBless、redDot0=isCanBless2
//   (RedDotControl 只赋 visible), 未知
//   隐+redUnknown 计数。txt_get init 隐,
//   文案 GetPropsView.getPropsTxt 未核
//   unassigned; arrowImg/starPro/mcGrp
//   特效活路径不赋值 unassigned 显形。
// - 进度环 setProgress(pct): 遮罩扇形
//   e=pct/100, e 真时 0.75-e 否则 0.75,
//   自 270° 逆时针扫到 360*e 度 (pct=0
//   终角 270°、pct=100 终角 -90° 的
//   旧公式照录); 进度图 blessing_jdt
//   scaleX=-1、锚点 49,49。合成项
//   runtimeData 透出 progressPct/
//   maskStartDeg/maskEndDeg, 扇形裁剪
//   渲染层未模拟显形。
// 副作用不复刻 (交互层): 单次/自动按钮
// 发 18/1、150ms 自动定时、获取途径窗、
// hover tips、升降星提示、eff_zfu 特效,
// 覆盖层只读赋值不发包。旧死代码不复刻:
// OtherPlayerBlessView (他人祝福, 非本
// 面板), 只在头注标注。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数。
import { resolveSource } from "./exml.mjs";
import { titleAttrLine } from "./title_skin_data.mjs";
import { strengthenOverLength }
  from "./strengthen_skin_data.mjs";

const CREAM = "0xf0c896";
const GREEN = "0x28ee01";
const RED = "0xe50000";
const TAIL = "0xe0ae75";
export const BLESS_STAR_SLOTS = 10;

// 属性文案行 (旧 setBless: 标题 + 逐条
// getItemAttStrByType(attr, attrs, 1) 非空)
function attrTexts(title, attrs) {
  const all = attrs ?? [];
  return [title, ...all
    .map((a) => titleAttrLine(a, all)?.text ?? "")
    .filter((t) => t !== "")];
}

// 属性项 (旧 BlessAttrItemView.dataChanged)
function attrItemFor(desc1, desc2, index) {
  let nextText = "";
  let nextSegments = [];
  if (desc2) {
    const parts = String(desc2).split("：");
    const name = parts[0];
    const value = parts[1];
    if (name === "幸运") {
      nextSegments = [
        { text: `${name}：`, color: CREAM },
        { text: ` ${value}`, color: GREEN }];
    } else {
      nextSegments = [{ text: name, color: CREAM }];
    }
    nextText = nextSegments.map((s) => s.text).join("");
  }
  return {
    kind: "blessAttr", index,
    desc1: desc1 ?? null, desc2: desc2 ?? null,
    curText: desc1 ? String(desc1) : null,
    nextText, nextSegments, arrowVisible: false,
  };
}

// store: BlessStore 形 (canBless/canBless2/
// canAuto, 须已注入配置); tables:
// ConfigTables 形 (blessView/blessConstConfig);
// blessValue 属性84; itemCount 背包祝福油数;
// vipLevel/circle 自动资格; autoOn 自动中
export function blessSkinData({
  store = null, tables = null, blessValue = null,
  itemCount = null, vipLevel = null, circle = null,
  autoOn = false,
} = {}) {
  const view = tables?.blessView(blessValue) ?? null;
  const level = view?.level ?? null;
  const cur = view?.cur ?? null;
  const next = view?.next ?? null;
  let missingConf = 0;
  if (blessValue != null && level != null && !cur)
    missingConf++;
  // 星图十槽 (l==0 全空串怪癖)
  let lit = 0, litSource = "", bgSource = "";
  if (level != null) {
    if (level > 20) {
      lit = level - 20;
      litSource = "blessing_taiyan1";
      bgSource = "blessing_taiyan";
    } else if (level > 10) {
      lit = level - 10;
      litSource = "blessing_yueliang1";
      bgSource = "blessing_yueliang";
    } else if (level > 0) {
      lit = level;
      litSource = "blessing_xingxing1";
      bgSource = "blessing_xingxing";
    }
  }
  const stars = level == null ? null
    : Array.from({ length: BLESS_STAR_SLOTS },
        (_, i) => (lit > i ? litSource : bgSource));
  // 属性行配对
  const items = cur ? (() => {
    const curTexts = attrTexts("当前", cur.attrs);
    const nextTexts = next
      ? attrTexts("下一级", next.attrs) : [];
    return curTexts.map((d1, i) =>
      attrItemFor(d1, nextTexts[i], i));
  })() : [];
  // 消耗 (旧 updateCost)
  const blessone = view?.cost?.blessone ?? null;
  let consume = null;
  if (itemCount != null && blessone != null) {
    const haveText = strengthenOverLength(itemCount);
    const needText = strengthenOverLength(blessone);
    const enough = itemCount >= blessone;
    consume = {
      itemId: view.cost.itemId ?? null,
      have: itemCount, need: blessone, enough,
      text: `消耗:     ${haveText}/${needText}`,
      segments: [
        { text: "消耗:     ", color: "0xe5ddcf" },
        { text: haveText,
          color: enough ? GREEN : RED },
        { text: `/${needText}`, color: TAIL }],
    };
  }
  const ctx = { blessValue, itemCount, vipLevel, circle };
  const canBless = store?.canBless(ctx) ?? null;
  const canBless2 = store?.canBless2(ctx) ?? null;
  const canAuto = store?.canAuto(ctx) ?? null;
  const progressPct = view?.progressPct ?? null;
  const e = progressPct == null ? null
    : (progressPct / 100
        ? 0.75 - progressPct / 100 : 0.75);
  return {
    loaded: blessValue != null && level != null,
    blessValue, level, isMax: view?.isMax ?? null,
    starText: level == null ? null
      : `祝福星级:${level}`,
    blessingText: blessValue == null || level == null
      ? null
      : next
        ? `祝福值:${blessValue}/${next.needBlessValue}`
        : `祝福值:${blessValue}`,
    descVisible: cur ? cur.blessdown > 0 : null,
    descText: cur
      ? `每天0点自动回收${cur.blessdown}祝福值` : null,
    stars, litCount: level == null ? null : lit,
    items, consume,
    btnBless1Label: "祝 福",
    btnBless0Label: autoOn ? "取 消" : "自动祝福",
    autoOn, canAuto,
    btnBless0Gray: canAuto === false,
    canBless, canBless2,
    redDot1Visible: canBless === 1,
    redDot0Visible: canBless2 === 1,
    redUnknown: (canBless == null ? 1 : 0)
      + (canBless2 == null ? 1 : 0),
    progressPct,
    maskStartDeg: 270,
    maskEndDeg: e == null ? null : 360 * e,
    missingConf,
    unassigned: 4, // icon_1/txt_get/arrowImg/starPro
  };
}

// 给 buildDrawList 的 listItemsFor: list
// (name=list) 喂属性项 (渲染器皮肤旧
// init 代码指定 BlessAttrItemSkin)
export function blessListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List") return null;
    if (info.attrs?.name === "list"
        || info.attrs?.id === "list")
      return (data?.items ?? []).map((d) => ({
        data: d, skinName: "BlessAttrItemSkin" }));
    return null;
  };
}

export function blessSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 星级/祝福值/回收
// 说明、星图十槽、属性项、消耗富文本、
// 按钮 label 与灰滤镜透出、红点显隐,
// 并合成 BlessProgressBar 进度环 (底图/
// 进度图+遮罩角度), 最后按父链重算
// effectiveVisible。重复 apply 同一清单
// 会重复合成, 调用方每轮 buildDrawList
// 后只 apply 一次。
export function applyBlessSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    attrItems: 0, starItems: 0,
    synthImages: 0, synthGroups: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    missingConf: data.missingConf ?? 0,
    redUnknown: data.redUnknown ?? 0,
    loaded: data.loaded, level: data.level,
    progressPct: data.progressPct,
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
    if (d.kind !== "blessAttr") continue;
    stats.attrItems++;
    r.runtimeData = { ...(r.runtimeData ?? {}),
      desc1: d.desc1, desc2: d.desc2 };
    if (d.curText != null)
      setLabel(childOf(r, "txt_cur"), d.curText);
    setLabel(childOf(r, "txt_next"), d.nextText,
      { segments: d.nextSegments });
    setVisible(childOf(r, "arrow"), d.arrowVisible);
  }
  // 标题行文案
  for (const [id, text] of [
      ["txt_star", data.starText],
      ["txt_blessing", data.blessingText],
      ["txt_desc", data.descText]]) {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    else setLabel(item, text);
  }
  setVisible(byId("txt_desc"), data.descVisible);
  // 星图十槽 (group_star 子 Image 顺序)
  const starGroup = byId("group_star");
  if (!starGroup) stats.hostMissing.push("group_star");
  else if (data.stars) {
    const slots = list.items.filter((i) =>
      i.tag === "Image"
      && (i.path.startsWith(`${starGroup.path}/`)
        || i.path.startsWith(`${starGroup.path}@`)));
    slots.forEach((slot, i) => {
      if (i < data.stars.length) {
        setImage(slot, data.stars[i]);
        stats.starItems++;
      }
    });
  }
  // 消耗富文本
  if (data.consume) {
    const item = byId("txt_consume1");
    if (!item) stats.hostMissing.push("txt_consume1");
    else setLabel(item, data.consume.text,
      { segments: data.consume.segments,
        have: data.consume.have,
        need: data.consume.need,
        enough: data.consume.enough });
  }
  // 按钮 label / 灰滤镜 / 红点
  for (const [id, label] of [
      ["btn_bless1", data.btnBless1Label],
      ["btn_bless0", data.btnBless0Label]]) {
    const btn = byId(id);
    if (!btn) { stats.hostMissing.push(id); continue; }
    setLabel(childOf(btn, "labelDisplay"), label);
    if (id === "btn_bless0")
      btn.runtimeData = { ...(btn.runtimeData ?? {}),
        grayFilter: data.btnBless0Gray,
        canAuto: data.canAuto };
  }
  setVisible(byId("redDot1"), data.redDot1Visible);
  setVisible(byId("redDot0"), data.redDot0Visible);
  setVisible(byId("txt_get"), false);
  // 从不赋值: icon_1/txt_get 文案/arrowImg/
  // starPro/mcGrp 特效
  for (const id of ["icon_1", "txt_get", "arrowImg",
      "starPro", "mcGrp"]) {
    const item = byId(id);
    if (item) item.runtimeData = {
      ...(item.runtimeData ?? {}), unassigned: true };
  }
  // 进度环合成 (BlessProgressBar 98x98 于
  // 146,123; 底图 blessing_jdbg、进度图
  // blessing_jdt scaleX=-1 锚点 49,49,
  // 扇形遮罩角度透出未模拟裁剪)
  if (data.progressPct != null) {
    const mk = (field, tag, x, y, w, h, extra = {}) => ({
      path: `blessProgress/${field}`, id: field,
      ns: starGroup?.ns ?? null, tag, depth: 1,
      rect: { x, y, width: w, height: h },
      visible: true, effectiveVisible: true,
      sizeKnown: false, layoutPlaced: false,
      measured: null, renderable: tag === "Image",
      attrs: {}, stateAttrs: {}, bindings: [],
      clip: null,
      transform: { scaleX: extra.scaleX ?? null,
        scaleY: null, rotation: null, alpha: null },
      runtimeData: { synth: "BlessProgressBar",
        ...extra.runtimeData },
    });
    const group = mk("barGroup", "Group",
      146, 123, 98, 98,
      { runtimeData: {
          progressPct: data.progressPct,
          maskStartDeg: data.maskStartDeg,
          maskEndDeg: data.maskEndDeg,
          maskSimulated: false } });
    group.path = "blessProgress";
    const bg = mk("background", "Image",
      146, 123, 98, 98,
      { runtimeData: { source: "blessing_jdbg" } });
    bg.image = imageOf("blessing_jdbg");
    const bar = mk("bar", "Image", 146, 123, 98, 98,
      { scaleX: -1,
        runtimeData: { source: "blessing_jdt",
          anchorOffsetX: 49, anchorOffsetY: 49,
          maskStartDeg: data.maskStartDeg,
          maskEndDeg: data.maskEndDeg } });
    bar.image = imageOf("blessing_jdt");
    list.items.push(group, bg, bar);
    stats.synthGroups++;
    stats.synthImages += 2;
  }
  // effectiveVisible 按父链重算 (同 fashion 层)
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
