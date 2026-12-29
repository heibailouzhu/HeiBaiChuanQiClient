// 技能描述 tip TipsSkillDescView
// 1:1 界面赋值层 (2026-12-29,
// 1:1 界面重写第八十二步,
// tips/common 系统第一步):
// 把旧 TipsSkillDescView 赋值
// 规则喂 TipsSkillDescSKin
// (strGrp width=335 无高 +
// 9s_bg_2 scale9Grid 3,3,24,24
// 全铺 + descLab x=17 y=14
// width=294 size=20 lineSpacing=3
// stroke=2 textColor=0xe5ddcf)。
// 选窗理由: 通用 TipsSkin 在
// main.min.js 无任何引用 (孤儿
// 皮肤, bg/lab/pic 无驱动类),
// TipsEquipView 全类约 18KB
// 十二方法过重; 本窗是
// TipsType.TIPS_SKILL_DESC=4
// 的通用描述 tip, 范围适中。
// 核旧 main.min.js 全类
// app.TipsSkillDescView (构造/
// inItFunction/updateStr/close
// 四方法, 基类 app.TipsBase
// 构造/$onAddToStage/onResize/
// $onRemoveFromStage/onResizeUI/
// remInitFnction/close):
// - 构造: touchEnabled=
//   touchChildren=false (基类
//   构造已设, 本类重设照录),
//   skinName=TipsSkillDescSKin
//   (SKin 大小写照录), xy=null。
// - inItFunction: 空函数。
// - updateStr(input, xy): input
//   真值才跑; 拼串顺序固定:
//   name 真值时 name+level+「级」
//   (language_Common_1) 一行,
//   再 conds 按槽位 h[0..4]
//   固定序输出 (与入参顺序
//   无关, 同槽后写覆盖先写):
//   cond==1 需要等级：value级 /
//   cond==4 需要转生：value级 /
//   cond==2 且 consume 真值
//   消耗绑金：value (无「级」) /
//   cond==3 且 consume 真值且
//   StdItems[value] 存在
//   消耗<物品名>：count /
//   cond==6 需要内功等级：value
//   (无「级」); 比较全是松散
//   == (字符串 "1" 也命中),
//   h=new Array(4) 但 cond6
//   写 h[4] 扩到 5 槽 (照录),
//   未知 cond / cond2,3 无
//   consume / cond3 物品缺行
//   均静默无行。desc: name
//   真值且 desc.length>0 才
//   前置空行拼入 (desc 缺失
//   时读 .length 抛错, 抛在
//   onResizeUI 与 descLab 赋值
//   之前, 旧文案/位置全残留);
//   name 假值时 desc 原样拼入
//   (desc 缺失拼出字面
//   "undefined")。整串 trim
//   首尾空白后先 onResizeUI
//   (null, xy) 定位、再补尾
//   "\n" 赋 descLab.text
//   (纯 text 非 textFlow, 富
//   文本标记不解析照录);
//   定位用赋值前旧尺寸钳制
//   (新文案高度未生效)。
// - 真实调用方形状: 现网三处
//   只传 {conds:null,desc} /
//   {desc} / {desc:"【名】"+desc},
//   name/level/conds 分支当前
//   无调用方喂 (死分支照录);
//   另有一处直传 desc 字符串:
//   input.conds/desc/name 全
//   undefined, 拼出 "undefined\n"
//   显示 (怪癖照录)。
// - TipsBase.onResizeUI: xy 存
//   未钳制副本, x/y=xy 后仅
//   右/下溢出钳到舞台宽高减
//   自身宽高, 无左/上钳制
//   (负坐标照录); 舞台尺寸走
//   aTwWrO getWidth/getHeight,
//   本层 stage 入参透传。
//   $onAddToStage 挂 RESIZE
//   监听重定位, $onRemove
//   FromStage xy=null 摘监听。
// - close(...args): 只清
//   descLab.text="" (入参全
//   忽略), xy/位置不清理
//   (靠移出舞台), 对象池
//   closeTips 后 push 复用。
// 本窗无按钮/无红点/无第三方
// 上报/无外链, touch 全关,
// 点击只透出无意图。未核清:
// descLab 自动高度与 strGrp
// 高度 (皮肤无高, 靠 Egret
// 布局), 舞台尺寸真实来源,
// 显形未赋值不编造。
import { resolveSource }
  from "./exml.mjs";

export const TIPS_SKILL_DESC_LANG = {
  level: "级",
  needLevel: "需要等级：",
  needCircle: "需要转生：",
  costBindGold: "消耗绑金：",
  costItem: "消耗",
  needNeiGong: "需要内功等级：",
};

// 旧 updateStr 拼串原样复刻:
// 返回 {text, condLines} 或
// 抛错 (name 真值 desc 缺失 /
// conds 含 null 项读 .cond)。
export function tipsSkillDescText(
    input, itemNameFor = null) {
  const L = TIPS_SKILL_DESC_LANG;
  let s = "";
  const conds = input.conds;
  const desc = input.desc;
  const name = input.name;
  const level = input.level;
  if (name)
    s += name + level + L.level + "\n";
  const h = new Array(4);
  if (conds) for (let c = 0;
      c < conds.length; c++) {
    const p = conds[c];
    // 松散 == 与 else-if 链照录
    if (p.cond == 1)
      h[0] = L.needLevel + p.value
        + L.level + "\n";
    else if (p.cond == 4)
      h[1] = L.needCircle + p.value
        + L.level + "\n";
    else if (p.cond == 2 && p.consume)
      h[2] = L.costBindGold + p.value
        + "\n";
    else if (p.cond == 3 && p.consume) {
      const itemName = itemNameFor
        ? itemNameFor(p.value) : null;
      if (itemName != null)
        h[3] = L.costItem + itemName
          + "：" + p.count + "\n";
    } else if (p.cond == 6)
      h[4] = L.needNeiGong + p.value
        + "\n";
  }
  for (let c = 0; c < h.length; c++)
    if (h[c]) s += h[c];
  if (name) {
    if (desc.length > 0) s += "\n" + desc;
  } else s += desc;
  s = s.replace(/^\s+|\s+$/g, "");
  return { text: s + "\n",
    condLines: h.filter(Boolean),
    condSlots: h.length };
}

// opened=false 未 updateStr
// 空态 (descLab 皮肤默认 ""
// 未赋值计 1); closed=true
// updateStr 后 close 残留态
// (text 清空, xy/位置残留);
// input 假值时 updateStr 空跑
// (旧文案/位置残留)。
export function tipsSkillDescSkinData({
  tables = null,
  input = null,
  xy = null,
  stage = { width: 1280, height: 720 },
  size = { width: 335, height: 0 },
  opened = true,
  closed = false,
  prevText = "",
  prevXy = null,
  itemNameFor = null,
} = {}) {
  const nameFor = itemNameFor
    ?? ((id) => tables?.stdItemRow?.(id)
        ?.name
      ?? tables?.StdItems?.[id]?.name
      ?? null);
  let text = prevText;
  let textAssigned = false;
  let condLines = [];
  let condSlots = 4;
  let threw = false;
  let curXy = prevXy;
  let x = prevXy?.x ?? null;
  let y = prevXy?.y ?? null;
  const everOpened = opened || closed;
  if (everOpened && input) {
    try {
      const built = tipsSkillDescText(
        input, nameFor);
      // 旧序: 拼串 -> onResizeUI
      // 定位 (旧尺寸) -> 赋 text;
      // 拼串抛错则定位/赋值不跑
      if (xy) {
        curXy = { x: xy.x, y: xy.y };
        x = xy.x;
        y = xy.y;
        if (x + size.width > stage.width)
          x = stage.width - size.width;
        if (y + size.height > stage.height)
          y = stage.height - size.height;
      }
      text = built.text;
      condLines = built.condLines;
      condSlots = built.condSlots;
      textAssigned = true;
    } catch {
      threw = true;
    }
  }
  if (closed) {
    text = "";
    textAssigned = true;
  }
  const unassigned = everOpened
    && (textAssigned || threw) ? 0 : 1;
  return {
    opened: everOpened && !closed,
    everOpened,
    closed,
    threw,
    skinName: "TipsSkillDescSKin",
    touchEnabled: false,
    touchChildren: false,
    text,
    textAssigned,
    condLines,
    condSlots,
    name: input?.name ?? null,
    level: input?.level ?? null,
    xy: curXy,
    x,
    y,
    size,
    stage,
    redDots: 0,
    unassigned,
  };
}

// touch 全关无按钮: 点击只
// 透出无意图, 不复刻。
export function tipsSkillDescClickIntent(
    data, target) {
  return { kind: "none",
    target: target ?? null,
    touchEnabled: false,
    reproduced: false };
}

export function tipsSkillDescListItemsFor(
    data) {
  return () => null;
}

export function tipsSkillDescSkinSignature(
    data) {
  return data ? JSON.stringify(data,
    (k, v) => k === "entry"
      ? undefined : v) : "none";
}

// 把数据赋值到绘制清单:
// descLab.text 赋拼串结果,
// strGrp 记定位/xy/关闭残留,
// 静态底图 9s_bg_2 按
// resIndex 核 source 命中。
export function applyTipsSkillDescSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    textAssigned: false,
    condLines: data.condLines.length,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items
    .find((i) => i.id === id) ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const grp = need("strGrp");
  if (grp) grp.runtimeData = {
    ...(grp.runtimeData ?? {}),
    x: data.x, y: data.y,
    xy: data.xy,
    closed: data.closed,
    threw: data.threw,
    touchEnabled: false };
  const lab = need("descLab");
  if (lab && data.textAssigned) {
    if (lab.label)
      lab.label = { ...lab.label,
        text: data.text };
    lab.runtimeData = {
      ...(lab.runtimeData ?? {}),
      text: data.text,
      condLines: data.condLines };
    stats.textAssigned = true;
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source
        ?? item.source;
      if (item.tag !== "Image"
          || !source) continue;
      const resolved = resolveSource(
        resIndex, source);
      if (resolved) stats.sourceHit++;
      else stats.sourceMissing++;
    }
  }
  return stats;
}
