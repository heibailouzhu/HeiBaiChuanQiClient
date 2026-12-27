// 称号面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第二十六步, 角色子面板第一个,
// 仿 role/shop_skin_data.mjs 范式): 把
// TitleStore 双轨 (+TitleConfig/
// CustomisedTitleConfig 配置/佩戴 id) 按旧
// view 赋值规则喂给 TitleViewSkin (普通) /
// TitleViewSkin2 (个性) 绘制清单; 子项旧为
// 代码创建 TitleItemView(2) 逐个 addChild 进
// listTitle Group (非 List), 本层在 apply 时
// 按旧皮肤子节点合成绘制项。
// 规则核旧 main.min.js 原文件 TitleView/
// TitleView2/TitleItemView/TitleItemView2/
// TitleAttribItemView/TitleMgr/TitleData(2)/
// AttributeData.getItemAttStrByType/
// DateUtils.getFormatBySecond:
// - init: currShortenItem=currRevealItem=
//   佩戴 id (普通属性88/个性属性68, 调用方
//   wornId 传入; shortenId/revealId 可显式
//   覆盖模拟点击后状态), lbNoTitle 先隐,
//   发 54/1 (个性 54/3) 拉列表; 列表只在
//   post 回包后建, 未加载 (loaded=false)
//   空列表且 lbNoTitle 保持隐不冒充暂无。
// - updateData 全量重建: 按 Store 顺序
//   (titleId 升序) 逐条 setData ->
//   onShowSelect(true) (cbSeletTitle 显) ->
//   setShorten(id==currShortenItem) ->
//   setReveal(id==currRevealItem);
//   lbNoTitle.visible=条数<=0。
//   setShorten 名字与语义相反: true=展开
//   (height300, bg/groupDetailed 显),
//   false=收起 (height80 只剩头部), 照录。
//   setReveal: cbSeletTitle.selected 与
//   iconShow (展示角标) 同步; selectImg
//   恒皮肤默认 ch_bg 永不赋值无高亮态。
// - setData: lbDesc=titleDesc 纯文本 (称号
//   名 titleName 旧从不显示); effect 真:
//   iconTitle 隐、group_mc 显、titleMc
//   MovieClip 播 RES_DIR_TITLE+icon (路径
//   前缀未核, 本层合成组显形不冒充特效
//   帧); effect 假: iconTitle.source=icon
//   显、group_mc 隐。icon 双用照录。
// - 有效期: titleTime==0 (松散比较, 只判
//   零)「有效期：永久」全 0xe5ddcf; 否则
//   「有效期：」0xe5ddcf + format_5(timer)
//   继承皮肤蓝 0x0066ff; format_5 取前两
//   个非零单位 (天不补零/时分秒补零),
//   timer<=0 只剩「有效期：」, 无倒计时。
// - 属性行 TitleData.titleAttrib 现算:
//   config.attr 逐条 getItemAttStrByType
//   (参数 1/false/true, 色 0xE0AE75/
//   0x28ee01), 空串过滤; 双属性 9-28 与
//   76/77 只上限型 (11/15/19/23/27/77)
//   出「标签：min - max」(min/max 全表
//   首个匹配缺失记 0), 倍率/下限型被吞;
//   百分比型 GetPercent(v,1e4)=round(v)/
//   100+%; 67/85 型未激活/毫秒/秒; 默认
//   「名：+v」负数拼 +-v; value2 真整行
//   绿 0x2eb52d; 未知 type 名查不到文案
//   出现字面 null。富文本本层纯文本+首色,
//   分段进 runtimeData.segments。
// - 缺 config (或缺 attr): 旧 setData 取
//   titleAttrib 时抛 TypeError 中断整个
//   updateData: 该条不 addChild、后续条
//   不建、lbNoTitle 不更新 (保持 init 隐)。
//   新增 post 不过滤使之可达; 本层照录
//   截断并 missingConf/truncated 计数显形。
// 副作用不复刻 (交互层): init 发 54/1·3、
// 点 selectImg 展开收起、点 cb 佩戴卸下
// 发 54/2·4、helpBtn 规则弹窗; 覆盖层
// 只读赋值不改 Store 不发包。旧怪癖照录:
// onRevealItem 不更新 curr 字段、
// updateNewData 只同步 reveal 不同步
// shorten、佩戴 0 且有 titleId=0 条会被
// 展开+勾选 (== 比较)。
// 未核/不赋值: RES_DIR_TITLE 前缀与特效
// 帧、CheckBox2 皮肤子节点 (合成组显形
// selected/visible)、Scroller 滚动偏移、
// groupDetailed 布局与皮肤显式坐标差异
// (合成按皮肤显式 x/y, 同 role 层口径)。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数。
import { resolveSource } from "./exml.mjs";

// CrmPU.language_ATTROBJ 全表 (旧 main.min
// 原文件抽取, 属性 type -> 名; 查不到旧
// 文案出现字面 null)
export const TITLE_ATTR_NAMES = {
  0:"未定义属性", 1:"血增加", 2:"当前血回复比率", 3:"当前蓝回复量",
  4:"当前蓝回复比率", 5:"体力上限", 6:"体力加成", 7:"魔力上限",
  8:"最大蓝倍率增加", 9:"物攻下限", 10:"最小物理攻击倍率增加", 11:"物攻上限",
  12:"最大物理攻击倍率增加", 13:"魔法下限", 14:"最小魔法攻击倍率增加", 15:"魔法上限",
  16:"最大魔法攻击倍率增加", 17:"道术下限", 18:"最小道术攻击倍率增加", 19:"道术上限",
  20:"最大道术攻击倍率增加", 21:"物防下限", 22:"最小物理防御倍率增加", 23:"物防上限",
  24:"最大物理防御倍率增加", 25:"魔御下限", 26:"最小魔法防御倍率增加", 27:"魔御上限",
  28:"最大魔法防御倍率增加", 29:"物理命中", 30:"准确倍率增加", 31:"物理闪避",
  32:"敏捷倍率增加", 33:"魔法命中", 34:"魔法命中倍率增加", 35:"魔法躲避",
  36:"魔法闪避倍率增加", 37:"毒物闪避增加", 38:"毒物闪避倍率增加", 39:"生命恢复增加",
  40:"生命恢复倍率增加", 41:"魔法恢复增加", 42:"魔法恢复倍率增加", 43:"毒物恢复增加",
  44:"毒物恢复倍率增加", 45:"幸运", 46:"幸运倍率增加", 47:"生命回复",
  48:"诅咒倍率增加", 49:"魔法回复", 50:"移动速度倍率增加", 51:"攻击速度增加",
  52:"攻击速度倍率增加", 53:"", 54:"伤害减免", 55:"麻痹,不可移动，不可释放技能",
  56:"经验增加一个数值", 57:"复活保护状态", 58:"隐身", 59:"打怪经验加成",
  60:"杀戮值(pk值)的增减", 61:"pk保护状态", 62:"技能攻击的时候 攻击伤害追加n点", 63:"增加神圣",
  64:"护身效果", 65:"麻痹几率", 66:"抗麻几率", 67:"麻痹时长",
  68:"麻痹时长减免", 69:"守护几率", 70:"切割", 71:"守护效果",
  72:"挂机地图中", 73:"死亡以后立刻回复的HP的比例", 74:"新手保护", 75:"伤害加成",
  76:"全职业攻击下限", 77:"全职业攻击上限", 78:"坐骑最小物理防御增加", 79:"吸血",
  80:"攻魔道加成", 81:"双防加成", 82:"无视双防", 83:"攻速",
  84:"PK伤害减免", 85:"灵刃CD", 86:"灵刃回复率", 87:"灵刃回复值",
  88:"剧毒几率", 89:"剧毒伤害", 90:"宝石增加的生命的增加", 91:"冰冻",
  92:"抗火率", 93:"减少玩家死亡爆装备几率", 94:"", 95:"御战",
  96:"百分比降低战士的伤害", 97:"御法", 98:"固定比降低法师的伤害", 99:"御道",
  100:"固定比降低道士的伤害", 101:"御怪", 102:"固定比降低怪物的伤害", 103:"触发伤害减免的几率",
  104:"触发伤害减免的值", 105:"触发伤害追加的几率", 106:"触发伤害追加的值", 107:"触发无视防御几率",
  108:"无视防御的值", 109:"抵扣伤害", 110:"破战", 111:"百分比增加对战士的伤害",
  112:"破法", 113:"固定比增加对法师的伤害", 114:"破道", 115:"固定比增加对道士的伤害",
  116:"破怪", 117:"固定比增加对怪物的伤害", 118:"吃药效果减百分率", 119:"攻击时候附加攻击输出的概率",
  120:"攻击时附加攻击输出的倍率增加", 121:"伤害反弹概率", 122:"伤害反弹倍率", 123:"会心一击附加攻击输出的概率",
  124:"新的变身属性", 125:"定身,不可移动，可释放技能", 126:"", 127:"",
  128:"", 129:"", 130:"", 131:"",
  132:"", 133:"内劲值上限", 134:"", 135:"内劲经验",
  136:"暴击倍率", 137:"回血回蓝", 138:"暴击率", 139:"暴击附加伤害",
  140:"抗暴率", 141:"药品回复率", 142:"增加经验buff", 143:"英雄增加经验倍率buff",
  144:"打怪金币加成", 145:"半月增伤", 146:"烈火增伤", 147:"逐日增伤",
  148:"冰咆哮增伤", 149:"火雨增伤", 150:"雷电增伤", 151:"噬血术增伤",
  152:"火符增伤", 153:"半月减伤", 154:"烈火减伤", 155:"逐日减伤",
  156:"冰咆哮减伤", 157:"火雨减伤", 158:"雷电减伤", 159:"噬血术减伤",
  160:"火符减伤",
};
const PCT_TYPES = new Set([6, 35, 54, 59, 64,
  65, 66, 69, 70, 74, 75, 79, 80, 81, 82, 83,
  84, 86, 88, 136, 138, 140, 141, 144]);
const DOUBLE_LABELS = { 11: ["物攻", 9, 11],
  15: ["魔法", 13, 15], 19: ["道术", 17, 19],
  23: ["物防", 21, 23], 27: ["魔御", 25, 27],
  77: ["攻魔道", 76, 77] };
const NAME_COLOR = "0xE0AE75";
const VALUE_COLOR = "0x28ee01";
const GREEN = "0x2eb52d";

// DateUtils.getFormatBySecond(sec, format_5):
// 前两个非零单位, 天不补零其余补零
export function titleFormatSecond(sec) {
  let s = Math.floor(sec ?? 0);
  if (!(s > 0)) return "";
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  const ss = s - m * 60;
  const pad = (n) => n < 10 ? `0${n}` : `${n}`;
  const parts = [];
  if (d) parts.push(`${d}天`);
  if (h) parts.push(`${pad(h)}时`);
  if (m) parts.push(`${pad(m)}分`);
  if (ss) parts.push(`${pad(ss)}秒`);
  return parts.slice(0, 2).join("");
}

// 单条属性文案 (旧 getItemAttStrByType 此
// 参数组合): 返回 {text,color,segments} 或
// null (旧返回空串被过滤)
export function titleAttrLine(attr, all) {
  const l = attr?.type, v = attr?.value ?? 0;
  const v2 = attr?.value2 ?? 0;
  if ((l >= 9 && l <= 28) || l === 76 || l === 77) {
    const dbl = DOUBLE_LABELS[l];
    if (!dbl) return null;
    const first = (t) =>
      (all ?? []).find((a) => a?.type === t)?.value ?? 0;
    const text = `${dbl[0]}：${first(dbl[1])} - ${first(dbl[2])}`;
    return { text, color: NAME_COLOR, segments: [
      { text: `${dbl[0]}：`, color: NAME_COLOR },
      { text: `${first(dbl[1])} - ${first(dbl[2])}`,
        color: VALUE_COLOR }] };
  }
  const name = TITLE_ATTR_NAMES[l] ?? "null";
  if (PCT_TYPES.has(l)) {
    const pct = `${Math.round(v) / 100}%`;
    if (v2) {
      const text = `${name}：+${pct}(${Math.round(v2) / 100}%)`;
      return { text, color: GREEN,
        segments: [{ text, color: GREEN }] };
    }
    return { text: `${name}：+${pct}`, color: NAME_COLOR,
      segments: [{ text: `${name}：`, color: NAME_COLOR },
        { text: `+${pct}`, color: VALUE_COLOR }] };
  }
  if (l === 67 || l === 85) {
    const val = v === 0 ? "未激活"
      : v >= 10000
        ? `${l === 67 ? "+" : ""}${Math.floor(v / 1000)}秒`
        : `${l === 67 ? "+" : ""}${v}毫秒`;
    return { text: `${name}：${val}`, color: NAME_COLOR,
      segments: [{ text: `${name}：`, color: NAME_COLOR },
        { text: val, color: VALUE_COLOR }] };
  }
  if (v2) {
    const text = `${name}：+${v}(${v2})`;
    return { text, color: GREEN,
      segments: [{ text, color: GREEN }] };
  }
  return { text: `${name}：+${v}`, color: NAME_COLOR,
    segments: [{ text: `${name}：`, color: NAME_COLOR },
      { text: `+${v}`, color: VALUE_COLOR }] };
}

function itemFor(entry, ctx) {
  const view = ctx.tables?.titleView(
    entry.titleId, ctx.track) ?? null;
  if (!view || !Array.isArray(view.attr)) {
    return { kind: "titleItem",
      titleId: entry.titleId, timer: entry.timer,
      missingConf: true };
  }
  const expanded = entry.titleId === ctx.shortenId;
  const revealed = entry.titleId === ctx.revealId;
  const permanent = view.titleTime == 0;
  const validityTail = permanent ? "永久"
    : titleFormatSecond(entry.timer);
  return {
    kind: "titleItem", titleId: entry.titleId,
    timer: entry.timer, missingConf: false,
    name: view.name, // 旧不显示, 仅透出核对
    desc: view.desc ?? "",
    icon: view.icon ?? null,
    effect: !!view.effect,
    iconVisible: !view.effect,
    mcVisible: !!view.effect,
    expanded, revealed, cbVisible: true,
    height: expanded ? 300 : 80,
    validityText: `有效期：${validityTail}`,
    validitySegments: [
      { text: "有效期：", color: "0xe5ddcf" },
      { text: validityTail,
        color: permanent ? "0xe5ddcf" : "0x0066ff" }],
    attrLines: view.attr
      .map((a) => titleAttrLine(a, view.attr))
      .filter(Boolean),
  };
}

// store: TitleStore 形; tables: ConfigTables
// 形 (titleView); track title|custom;
// wornId 当前佩戴 (init curr 初值);
// shortenId/revealId 缺省同 wornId
export function titleSkinData({
  store = null, tables = null, track = "title",
  wornId = 0, shortenId = null, revealId = null,
} = {}) {
  const trk = track === "custom" ? "custom" : "title";
  const loaded = !!store?.loaded?.[trk];
  const entries = loaded ? store.list(trk) ?? [] : [];
  const ctx = { tables, track: trk,
    shortenId: shortenId ?? wornId,
    revealId: revealId ?? wornId };
  const items = [];
  let missingConf = 0, truncated = 0;
  for (let i = 0; i < entries.length; i++) {
    const item = itemFor(entries[i], ctx);
    if (item.missingConf) {
      // 旧抛错中断: 本条与后续不建
      missingConf = 1;
      truncated = entries.length - i;
      break;
    }
    items.push(item);
  }
  return {
    track: trk, loaded, wornId,
    shortenId: ctx.shortenId, revealId: ctx.revealId,
    ruleId: trk === "custom" ? 109 : 63,
    items, itemCount: items.length,
    entryCount: entries.length,
    missingConf, truncated,
    // 未加载或截断时旧不更新 (init 隐)
    noTitleVisible: !loaded || truncated > 0
      ? false : entries.length <= 0,
    noTitleUpdated: loaded && truncated === 0,
    expandedCount: items.filter((i) => i.expanded).length,
    revealedCount: items.filter((i) => i.revealed).length,
    effectCount: items.filter((i) => i.effect).length,
    attrLineCount: items.reduce(
      (n, i) => n + i.attrLines.length, 0),
  };
}

// listTitle 是 Group 代码创建子项, 无 List
// 节点需喂 (同 role 层)
export function titleListItemsFor(_data) {
  return () => null;
}

export function titleSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: lbNoTitle 显隐 +
// listTitle 下合成 TitleItemView 子树
// (VerticalLayout gap 默认 6 堆叠), 最后
// 按父链重算 effectiveVisible。重复 apply
// 会重复合成, 调用方每轮只 apply 一次。
export function applyTitleSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    titleItems: 0, attrItems: 0, effectItems: 0,
    synthImages: 0, synthLabels: 0, synthGroups: 0,
    sourceHit: 0, sourceMissing: 0, hostMissing: [],
    missingConf: data.missingConf ?? 0,
    truncated: data.truncated ?? 0,
    loaded: data.loaded,
    noTitleVisible: data.noTitleVisible,
    expandedCount: data.expandedCount ?? 0,
    revealedCount: data.revealedCount ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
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
  const noTitle = byId("lbNoTitle");
  if (!noTitle) stats.hostMissing.push("lbNoTitle");
  else setVisible(noTitle, data.noTitleVisible,
    { updated: data.noTitleUpdated });
  const host = byId("listTitle");
  if (!host) stats.hostMissing.push("listTitle");
  const synth = [];
  const mk = (parentPath, field, tag, visible,
      x, y, w, h, extra = {}) => ({
    path: `${parentPath}/${field}`, id: field,
    ns: host.ns, tag, depth: host.depth + 1,
    rect: { x, y, width: w, height: h },
    visible, effectiveVisible: visible,
    sizeKnown: false, layoutPlaced: false,
    measured: null, renderable: tag !== "Group",
    attrs: {}, stateAttrs: {}, bindings: [],
    clip: extra.clip ?? host.clip ?? null,
    transform: { scaleX: extra.scaleX ?? null,
      scaleY: extra.scaleY ?? null,
      rotation: null, alpha: null },
    runtimeData: { ...extra.runtimeData },
  });
  const mkImage = (parentPath, field, source,
      visible, x, y, w, h, extra = {}) => {
    stats.synthImages++;
    const item = mk(parentPath, field, "Image",
      visible, x, y, w, h, extra);
    item.image = imageOf(source);
    item.runtimeData = { ...item.runtimeData, source };
    if (extra.scale9Grid)
      item.runtimeData.scale9Grid = extra.scale9Grid;
    return item;
  };
  const mkLabel = (parentPath, field, text,
      visible, x, y, w, h, size, color, extra = {}) => {
    stats.synthLabels++;
    const item = mk(parentPath, field, "Label",
      visible, x, y, w, h, extra);
    item.label = { text: text ?? "", size,
      textColor: color, stroke: 2,
      strokeColor: "0x000000",
      fontFamily: "Microsoft YaHei",
      textAlign: "left", verticalAlign: null,
      bold: false, italic: false, lineSpacing: 0,
      wordWrap: false, measured: null };
    item.runtimeData = { ...item.runtimeData,
      text: text ?? null };
    return item;
  };
  const mkGroup = (parentPath, field, visible,
      x, y, w, h, extra = {}) => {
    stats.synthGroups++;
    return mk(parentPath, field, "Group",
      visible, x, y, w, h, extra);
  };

  if (host) {
    const clip = host.clip ?? null;
    let y = host.rect.y;
    const x0 = host.rect.x;
    data.items.forEach((d, i) => {
      stats.titleItems++;
      if (d.effect) stats.effectItems++;
      const rd = { synthetic: data.track === "custom"
          ? "TitleItemView2" : "TitleItemView",
        titleId: d.titleId, expanded: d.expanded,
        revealed: d.revealed, effect: d.effect };
      const path = `${host.path}/titleItem[${i}]`;
      synth.push(mkGroup(host.path, `titleItem[${i}]`,
        true, x0, y, 359, d.height,
        { runtimeData: rd, clip }));
      // 头部组 (皮肤高 78.5)
      synth.push(mkImage(path, "selectImg", "ch_bg",
        true, x0, y, 358, 0,
        { runtimeData: rd, clip }));
      synth.push(mkGroup(path, "cbSeletTitle",
        d.cbVisible, x0 + 302.5, y + 22, 0, 0,
        { runtimeData: { ...rd,
            selected: d.revealed }, clip }));
      // effect 分支旧不赋 iconTitle.source,
      // 保持皮肤默认图 (隐)
      synth.push(mkImage(path, "iconTitle",
        d.effect ? "title_json.ch_show_004"
          : d.icon ?? "", d.iconVisible,
        x0 + 89, y + 14, 0, 0,
        { runtimeData: rd, clip,
          scaleX: 1.2, scaleY: 1.2 }));
      synth.push(mkImage(path, "iconShow",
        "role_json.ch_zsz", d.revealed,
        x0 + 5, y + 11, 0, 0,
        { runtimeData: rd, clip }));
      const mcY = data.track === "custom"
        ? y + 40 : y + 59.5;
      synth.push(mkGroup(path, "group_mc",
        d.mcVisible, x0 + 170, mcY, 0, 0,
        { runtimeData: rd, clip }));
      if (d.effect) {
        synth.push(mkGroup(`${path}/group_mc`,
          "titleMc", true, x0 + 170, mcY, 0, 0,
          { runtimeData: { ...rd,
              effectIcon: d.icon,
              blendMode: "ADD" }, clip }));
      }
      // 详情 (展开才显)
      synth.push(mkImage(path, "bg",
        "com_bg_kuang_xian2", d.expanded,
        x0, y + 80, 356, 219.8,
        { runtimeData: rd, clip,
          scale9Grid: "12,11,1,1" }));
      synth.push(mkGroup(path, "groupDetailed",
        d.expanded, x0, y + 83.5, 355, 213.5,
        { runtimeData: rd, clip }));
      const dp = `${path}/groupDetailed`;
      synth.push(mkLabel(dp, "lbDesc", d.desc,
        true, x0 + 15, y + 90.5, 320, 0, 20,
        "0xe5ddcf", { runtimeData: rd, clip }));
      synth.push(mkLabel(dp, "lbValidity",
        d.validityText, true, x0 + 15, y + 137.5,
        0, 0, 20, "0xe5ddcf",
        { runtimeData: { ...rd,
            segments: d.validitySegments }, clip }));
      d.attrLines.forEach((line, j) => {
        stats.attrItems++;
        synth.push(mkLabel(dp, `txtAttrib[${j}]`,
          line.text, true, x0 + 15,
          y + 170.5 + j * 26, 249, 20, 20,
          "0xe0ae75",
          { runtimeData: { ...rd,
              segments: line.segments }, clip }));
      });
      y += d.height + 6; // VerticalLayout gap6
    });
  }
  list.items.push(...synth);
  // effectiveVisible 按父链重算 (同 role 层)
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
