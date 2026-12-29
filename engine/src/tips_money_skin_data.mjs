// 货币描述 tip TipsMoneyView
// 1:1 界面赋值层 (2026-12-30,
// 1:1 界面重写第八十三步,
// tips/common 系统第二步):
// 把旧 TipsMoneyView 赋值规则
// 喂 TipsMoneySKin (strGrp
// width=335 无高 + 9s_bg_2
// scale9Grid 3,3,24,24 全铺 +
// descLab y=14 left=8 width=312
// size=20 lineSpacing=2
// stroke=2 textColor=0xe5ddcf)。
// 选窗理由: TipsBuffView 仅
// 纯 text 字符串小窗, 本窗走
// textFlow 富文本解析且入参
// 源于真实 NumericalIcon
// description, 范围适中可核全。
// 核旧 main.min.js 全类
// app.TipsMoneyView (构造/
// inItFunction/updateStr/close
// 四方法, 基类 app.TipsBase
// 构造/$onAddToStage/onResize/
// $onRemoveFromStage/onResizeUI/
// remInitFnction/close):
// - 构造: 只设 skinName=
//   TipsMoneySKin (SKin 大小写
//   照录); touchEnabled/
//   touchChildren=false 与
//   xy=null 均来自基类构造,
//   本类不重设 (与
//   TipsSkillDescView 重设、
//   TipsBuffView 在
//   inItFunction 里关均不同)。
// - inItFunction: 空函数。
// - updateStr(input, xy):
//   input 真值才跑; 先基类
//   onResizeUI(null, xy) 定位
//   (首参被基类忽略), 再
//   descLab.textFlow=
//   hETx.qYVI(input + "\n")
//   (尾换行无条件补, 不 trim,
//   与技能 tip 先 trim 再补尾
//   不同); 非字符串真值靠
//   +"\n" 拼串 (数字/对象
//   "[object Object]" 照录)。
//   input 假值 (""/0/null/
//   undefined) 整段空跑: 旧
//   文案/xy/位置全残留 (对象池
//   复用时显旧 tip 怪癖照录)。
//   xy 缺失时基类读 xy.x 抛错,
//   抛在 textFlow 赋值之前:
//   旧文案/旧 xy/旧位置残留。
//   定位用赋值前旧尺寸钳制,
//   仅右/下溢出钳到舞台宽高
//   减自身宽高, 无左/上钳制,
//   xy 存未钳制副本。
// - qYVI 富文本: "|" 分段,
//   段内 "&T:" 前样式键 C 色/
//   S 字号/U 下划线 (其余键含
//   E 事件忽略), 无 <u> 时
//   </> 转义, 含 <u> 交
//   HtmlTextParser; 复用既有
//   ruleRichSegments 解析口径
//   (纯文本+逐段样式, 非 u
//   标签计数不解析)。真实
//   NumericalIcon description
//   全为平文无标记 (29 行实核),
//   富文本分支当前无真实入参
//   喂 (死分支照录)。
// - 真实调用方: TipsType.
//   TIPS_MONEY=8, 管理器
//   uMEZy 对象池 pop 后
//   updateStr(data, xy); 入参
//   多为 ZAJw.sztgR(type,id)[2]
//   (type=0 qatEquipment 走
//   StdItems[id].desc, 其余走
//   NumericalIcon[type].
//   description 忽略 id), 或
//   直传 NumericalIcon[..].
//   description / Introduction
//   串; 调用方全以 r&&r[2]&&
//   / description&& 守卫, 假值
//   入参实际到不了本窗。个别
//   调用方 sztgR 只传 wItemId
//   一参 (落 NumericalIcon
//   [wItemId] 键, 照录标注)。
// - close(...args): 只清
//   descLab.text="" (入参全
//   忽略), 不清 textFlow 字段
//   本身/xy/位置 (靠移出舞台
//   xy=null), 本类从不赋 data;
//   对象池 closeTips 后 push
//   复用。text="" 是否连带清
//   textFlow 属 Egret Label
//   语义未核清, 显形标注。
// 本窗无按钮/无红点/无第三方
// 上报/无外链, touch 全关,
// 点击只透出无意图。未核清:
// descLab 自动高度与 strGrp
// 高度 (皮肤无高, 靠 Egret
// 布局), 舞台尺寸真实来源,
// 显形未赋值不编造。
import { resolveSource }
  from "./exml.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

// opened=false 未 updateStr
// 空态 (descLab 皮肤默认 ""
// 未赋值计 1); closed=true
// updateStr 后 close 残留态
// (text 清空, xy/位置残留);
// input 假值时 updateStr 空跑
// (prevText/prevXy 残留);
// xy 缺失抛错同残留。
export function tipsMoneySkinData({
  input = null,
  xy = null,
  stage = { width: 1280, height: 720 },
  size = { width: 335, height: 0 },
  opened = true,
  closed = false,
  prevText = "",
  prevXy = null,
} = {}) {
  let text = prevText;
  let raw = null;
  let segments = [];
  let textAssigned = false;
  let threw = false;
  let curXy = prevXy;
  let x = prevXy?.x ?? null;
  let y = prevXy?.y ?? null;
  const everOpened = opened || closed;
  if (everOpened && input) {
    try {
      // 旧序: onResizeUI 定位
      // (旧尺寸) -> 拼串赋
      // textFlow; xy 缺失读 .x
      // 抛错则赋值不跑全残留
      curXy = { x: xy.x, y: xy.y };
      x = xy.x;
      y = xy.y;
      if (x + size.width > stage.width)
        x = stage.width - size.width;
      if (y + size.height > stage.height)
        y = stage.height - size.height;
      raw = input + "\n";
      const rich = ruleRichSegments(raw);
      text = rich.text;
      segments = rich.segments;
      textAssigned = true;
    } catch {
      threw = true;
      curXy = prevXy;
      x = prevXy?.x ?? null;
      y = prevXy?.y ?? null;
    }
  }
  if (closed) {
    text = "";
    segments = [];
    textAssigned = true;
  }
  const unassigned = everOpened
    && (textAssigned || threw) ? 0 : 1;
  return {
    opened: everOpened && !closed,
    everOpened,
    closed,
    threw,
    skinName: "TipsMoneySKin",
    touchEnabled: false,
    touchChildren: false,
    text,
    raw,
    segments,
    textAssigned,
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
export function tipsMoneyClickIntent(
    data, target) {
  return { kind: "none",
    target: target ?? null,
    touchEnabled: false,
    reproduced: false };
}

export function tipsMoneyListItemsFor(
    data) {
  return () => null;
}

export function tipsMoneySkinSignature(
    data) {
  return data ? JSON.stringify(data,
    (k, v) => k === "entry"
      ? undefined : v) : "none";
}

// 把数据赋值到绘制清单:
// descLab.text 赋富文本纯文本
// (逐段样式记 runtimeData),
// strGrp 记定位/xy/关闭残留,
// 静态底图 9s_bg_2 按
// resIndex 核 source 命中。
export function applyTipsMoneySkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    textAssigned: false,
    segmentCount: data.segments.length,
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
      raw: data.raw,
      segments: data.segments };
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
