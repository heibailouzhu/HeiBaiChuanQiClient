// NPC 查看掉落 tip
// TipsLookRewardsView 1:1
// 界面赋值层 (2026-12-30,
// 1:1 界面重写第八十六步,
// tips/common 系统第五步):
// 把旧 TipsLookRewardsView
// 赋值规则喂
// TipsLookRewardsSkin (皮肤
// class 名同为
// TipsLookRewardsView, 根无
// 宽高 + strGrp width=254
// 无高 + 底图 9s_bg_2
// scale9Grid 3,3,24,24 四边
// 全铺 + descLab x=17 y=14
// width=213 size=20
// lineSpacing=3 stroke=2
// textColor=0xe5ddcf)。
// 选窗理由: 上一步下一步首选
// 本窗, 核旧类体仅三方法
// (构造/inItFunction/
// updateStr/close 实为四),
// 皮肤三节点, 不过大、依赖
// 仅 hETx.qYVI (既有
// ruleRichSegments 口径) 与
// 基类 TipsBase, 故照做;
// TipsEquipView 大窗仍留拆步。
// 核旧 main.min.js 全类
// app.TipsLookRewardsView
// (基类 app.TipsBase 构造/
// $onAddToStage/onResize/
// $onRemoveFromStage/
// onResizeUI/remInitFnction/
// close):
// - 构造: 再关一遍
//   touchEnabled/touchChildren
//   (基类已关, 重复照录) +
//   skinName=TipsLookRewards-
//   View (与类同名, 非 *Skin
//   后缀照录); xy=null 来自
//   基类构造。
// - inItFunction: 空函数。
// - updateStr(input, xy):
//   input 真值才跑, 且顺序与
//   TipsMoneyView 相反: 先
//   descLab.textFlow=
//   hETx.qYVI(input) (原样直传,
//   不拼串、不补尾换行、不
//   trim), 后基类 onResizeUI
//   (null, xy) 定位 (首参被
//   基类忽略)。xy 缺失时基类
//   读 xy.x 抛错在 textFlow
//   赋值之后: 新文案已上屏,
//   旧 xy/旧位置残留 (怪癖
//   照录, 与货币 tip 抛在赋值
//   前全残留不同)。input
//   假值 (""/0/null/undefined)
//   整段空跑: 旧文案/xy/位置
//   全残留。非字符串真值:
//   qYVI 内 t.indexOf 抛错在
//   定位之前, 文案/xy/位置
//   全残留 (本层以 typeof
//   判定照录)。定位用赋值前
//   旧尺寸钳制, 仅右/下溢出
//   钳到舞台宽高减自身宽高,
//   无左/上钳制, xy 存未钳制
//   副本。本类不覆写
//   onResizeUI, 舞台 RESIZE
//   基类 xy 真值才以
//   (null, xy) 重定位, 不重赋
//   文案。
// - qYVI 富文本口径同货币
//   tip (复用 ruleRichSegments:
//   "|" 分段、C 色/S 字号/U
//   下划线、其余键含 E 事件
//   忽略、无 <u> 转义、含
//   <u> 交 HtmlTextParser 本层
//   计数显形)。与货币 tip
//   不同: 真实入参带标记——
//   Npc 表 30 行 lookRewardStr
//   真值行 lookRewardDesc 全
//   为字符串且全含 |C:0x..
//   &T:..| 段 (首行 id185
//   实核), desc 自带尾换行
//   原样保留。
// - 真实调用方: TipsType.
//   TIPS_NPCLOOKREWARDS=11,
//   管理器 uMEZy 对象池 pop
//   后 updateStr(data, xy);
//   唯一业务调用 NpcView.
//   openRewardTips: lookRwards-
//   Desc 非空才开 (赋值源
//   Npc[id].lookRewardDesc+"",
//   仅 lookRewardStr 真值时
//   赋), xy=lookRewardLab
//   全局坐标+自身宽高/2
//   (标签中心), 舞台
//   TOUCH_END 关菜单
//   closeTips。
// - close(...args): 只清
//   descLab.text="" (入参全
//   忽略), 不清 xy/位置 (靠
//   移出舞台 xy=null), 本类
//   从不赋 data; 对象池
//   closeTips 后 push 复用。
//   text="" 是否连带清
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
// xy 缺失抛错但新文案已赋值。
export function tipsLookRewardsSkinData({
  input = null,
  xy = null,
  stage = { width: 1280, height: 720 },
  size = { width: 254, height: 0 },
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
      // 旧序: 先赋 textFlow
      // (原样直传 qYVI, 非字符串
      // 在 qYVI 内 indexOf 抛错)
      // -> 后基类 onResizeUI
      // 定位; xy 缺失读 .x 抛错
      // 时新文案已赋值照录
      if (typeof input !== "string")
        throw new TypeError(
          "qYVI input not string");
      raw = input;
      const rich = ruleRichSegments(raw);
      text = rich.text;
      segments = rich.segments;
      textAssigned = true;
      curXy = { x: xy.x, y: xy.y };
      x = xy.x;
      y = xy.y;
      if (x + size.width > stage.width)
        x = stage.width - size.width;
      if (y + size.height > stage.height)
        y = stage.height - size.height;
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
    skinName: "TipsLookRewardsView",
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
export function tipsLookRewardsClickIntent(
    data, target) {
  return { kind: "none",
    target: target ?? null,
    touchEnabled: false,
    reproduced: false };
}

export function tipsLookRewardsListItemsFor(
    data) {
  return () => null;
}

export function tipsLookRewardsSkinSignature(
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
export function applyTipsLookRewardsSkinData(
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
