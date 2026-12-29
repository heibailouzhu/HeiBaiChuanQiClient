// 掉落名 tip TipsDropView
// 1:1 界面赋值层 (2026-12-30,
// 1:1 界面重写第八十五步,
// tips/common 系统第四步):
// 把旧 TipsDropView 赋值规则
// 喂 TipsDropSkin (根 height=30
// 无宽 + Group bottom=0
// width=125 无高 + 底图
// com_bg_kuang_xian3
// scale9Grid 5,5,34,34 四边全铺
// + txt left6 right4 top8
// bottom8 size=14 stroke=1
// lineSpacing=3 textColor=
// 0xe5ddcf)。
// 选窗理由: 核过其余 tips
// 候选——TipsStarLevel 非
// TipsBase 窗 (eui.Component
// 星级子件), TipsBossRefresh/
// OfflineReward/InsuffResources
// 为 BaseView/gIRYTi 弹窗带
// 按钮, TipsLookRewards/
// SoldierSoul/Actor/EquipFashion
// 类体均大于本窗; 本窗是
// TipsBase 管理器小窗中最小
// (四方法), TipsEquipView
// 大窗约18KB 留待拆步。
// 核旧 main.min.js 全类
// app.TipsDropView (构造/
// inItFunction/onResizeUI/close
// 四方法, 基类 app.TipsBase):
// - 构造: htmlParser=new
//   egret.HtmlTextParser +
//   skinName=TipsDropSkin;
//   touch 全关/xy=null 来自
//   基类构造。
// - inItFunction: 再关一遍
//   touchEnabled/touchChildren
//   (与 TipsBuffView 同)。
// - onResizeUI(input, xy) 覆写
//   基类 (无 updateStr, 管理器
//   直调): 先无条件 super
//   定位 (读 xy.x, xy 缺失抛错
//   在赋值之前, 旧 data/文案/
//   位置全残留; 仅右/下钳制
//   无左/上, 用赋值前旧尺寸,
//   xy 先存副本), 再守卫
//   input && xy 才赋
//   data=input、xy=xy (原引用
//   覆盖基类副本, 照录)、
//   txt.textFlow=htmlParser.
//   parser(input+"") (HTML
//   富文本: font color/size、
//   u/b/i/br, 非字符串真值
//   拼串, 不 trim 不补尾换行),
//   最后 x -= txt.textWidth/2
//   水平居中偏移 (钳制之后
//   再左移, 不再钳制, 可越
//   左界/与右钳制叠加, 照录)。
//   input 假值但 xy 有效:
//   只定位, data/文案残留且
//   无居中偏移。舞台 RESIZE
//   基类以 (null, xy) 调覆写:
//   super 重定位后守卫不跑,
//   居中偏移丢失 (位置跳回
//   未偏移处, 怪癖照录)。
// - textWidth 为 Egret 度量
//   (txt 宽约束 115 内实际
//   文本宽); 本层可注入
//   textWidth, 缺省按 size14
//   最长行估算并标 estimated,
//   不冒充真测。
// - 真实调用方: TipsType.
//   TIPS_DROP=6, 管理器 uMEZy
//   对象池 pop 后 onResizeUI
//   (data, xy); 唯一业务调用
//   showDrop: 逐掉落拼 "\n"+名
//   (packetId 65534=金币/
//   65535=元宝语言表, 其余
//   StdItems[id].name, 缺行
//   跳过), 空串直接 return,
//   去首个 "\n", xy=目标
//   localToGlobal+(20,-25)。
//   真实入参为纯名多行串无
//   HTML 标记, HTML 分支当前
//   无真实入参喂 (死分支照录)。
// - close(): 空函数! 不清
//   data/文案/xy/位置 (与
//   TipsBuffView 清 data/txt、
//   TipsMoneyView 清 text 均
//   不同), 对象池 push 复用,
//   靠移出舞台 xy=null; 复用
//   前旧文案残留照录。
// 本窗无按钮/无红点/无第三方
// 上报/无外链, touch 全关,
// 点击只透出无意图。未核清:
// Group 高度 (无高靠内容/
// 根 30)、txt 自动换行与
// textWidth 真测、舞台尺寸
// 真实来源, 显形未赋值
// 不编造。
import { resolveSource }
  from "./exml.mjs";
import { estimateTextWidth }
  from "./skin_view.mjs";

// egret.HtmlTextParser 口径
// 子集: font(color/size)/u/b/i
// 样式段 + br 换行 + 实体
// 解码; 其余标签计数剥除
// (unparsedHtml 显形)。
export function tipsDropHtmlSegments(
    raw) {
  const s = String(raw ?? "");
  const segments = [];
  let unparsedHtml = 0;
  const stack = [];
  const styleOf = () => {
    const st = { color: null,
      size: null, underline: false,
      bold: false, italic: false };
    for (const e of stack) {
      if (e.color != null)
        st.color = e.color;
      if (e.size != null)
        st.size = e.size;
      st.underline ||= !!e.underline;
      st.bold ||= !!e.bold;
      st.italic ||= !!e.italic;
    }
    return st;
  };
  const push = (text) => {
    if (!text) return;
    const decoded = text
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&amp;/g, "&");
    segments.push({ text: decoded,
      ...styleOf() });
  };
  const parts = s.split(
    /(<\/?[a-zA-Z][^>]*>)/g);
  for (const part of parts) {
    if (!part) continue;
    const m = part.match(
      /^<(\/?)([a-zA-Z]+)([^>]*)>$/);
    if (!m) { push(part); continue; }
    const [, close, tagRaw, attrs] = m;
    const tag = tagRaw.toLowerCase();
    if (tag === "br") {
      if (!close) push("\n");
      continue;
    }
    if (["font", "u", "b", "i"]
        .includes(tag)) {
      if (close) {
        for (let i = stack.length - 1;
            i >= 0; i--) {
          if (stack[i].tag === tag) {
            stack.splice(i, 1);
            break;
          }
        }
      } else {
        const e = { tag };
        if (tag === "font") {
          const c = attrs.match(
            /color\s*=\s*["']?#?([0-9a-fA-F]+)/);
          if (c) e.color =
            parseInt(c[1], 16);
          const z = attrs.match(
            /size\s*=\s*["']?(\d+)/);
          if (z) e.size = +z[1];
        }
        if (tag === "u") e.underline = true;
        if (tag === "b") e.bold = true;
        if (tag === "i") e.italic = true;
        stack.push(e);
      }
      continue;
    }
    unparsedHtml++;
  }
  return {
    text: segments.map((x) => x.text)
      .join(""),
    segments, unparsedHtml };
}

// opened=false 未 onResizeUI
// 空态 (txt 皮肤默认 ""
// 未赋值计 1); closed=true
// onResizeUI 后 close 残留态
// (close 空函数, data/文案/
// xy/位置全残留); input 假值
// xy 有效只定位残留无居中;
// xy 缺失抛错全残留;
// resized=true 模拟 RESIZE
// (null,xy) 重定位丢居中。
export function tipsDropSkinData({
  input = null,
  xy = null,
  stage = { width: 1280, height: 720 },
  size = { width: 125, height: 30 },
  textWidth = null,
  opened = true,
  closed = false,
  resized = false,
  prevData = null,
  prevText = "",
  prevXy = null,
} = {}) {
  let data = prevData;
  let text = prevText;
  let segments = [];
  let unparsedHtml = 0;
  let textAssigned = false;
  let threw = false;
  let curXy = prevXy;
  let x = prevXy?.x ?? null;
  let y = prevXy?.y ?? null;
  let centerOffset = 0;
  let usedTextWidth = null;
  let textWidthEstimated = false;
  const everOpened = opened || closed
    || resized;
  if (everOpened) {
    try {
      // 旧序: super 定位无条件
      // -> input&&xy 守卫赋
      // data/xy原引用/textFlow
      // -> x-=textWidth/2
      const at = resized
        ? (xy ?? prevXy) : xy;
      x = at.x;
      y = at.y;
      if (x + size.width > stage.width)
        x = stage.width - size.width;
      if (y + size.height > stage.height)
        y = stage.height - size.height;
      curXy = { x: at.x, y: at.y };
      if (!resized && input && xy) {
        data = input;
        curXy = xy;
        const rich =
          tipsDropHtmlSegments(input + "");
        text = rich.text;
        segments = rich.segments;
        unparsedHtml = rich.unparsedHtml;
        textAssigned = true;
        if (textWidth != null) {
          usedTextWidth = textWidth;
        } else {
          usedTextWidth = Math.max(0,
            ...text.split("\n").map(
              (line) =>
                estimateTextWidth(line,
                  { size: 14 })));
          textWidthEstimated = true;
        }
        centerOffset = usedTextWidth / 2;
        x -= centerOffset;
      }
    } catch {
      threw = true;
      data = prevData;
      text = prevText;
      segments = [];
      textAssigned = false;
      curXy = prevXy;
      x = prevXy?.x ?? null;
      y = prevXy?.y ?? null;
      centerOffset = 0;
    }
  }
  // close 空函数: 什么都不清
  const unassigned = everOpened
    && (textAssigned || threw) ? 0 : 1;
  return {
    opened: everOpened && !closed,
    everOpened,
    closed,
    resized,
    threw,
    skinName: "TipsDropSkin",
    touchEnabled: false,
    touchChildren: false,
    data,
    text,
    segments,
    unparsedHtml,
    textAssigned,
    xy: curXy,
    x,
    y,
    centerOffset,
    textWidth: usedTextWidth,
    textWidthEstimated,
    size,
    stage,
    redDots: 0,
    unassigned,
  };
}

// touch 全关无按钮: 点击只
// 透出无意图, 不复刻。
export function tipsDropClickIntent(
    data, target) {
  return { kind: "none",
    target: target ?? null,
    touchEnabled: false,
    reproduced: false };
}

export function tipsDropListItemsFor(
    data) {
  return () => null;
}

export function tipsDropSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// txt 赋 HTML 纯文本 (逐段
// 样式记 runtimeData), txt
// 记定位/xy/居中/关闭残留,
// 静态底图 com_bg_kuang_xian3
// 按 resIndex 核 source 命中。
export function applyTipsDropSkinData(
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
  const lab = need("txt");
  if (lab) {
    lab.runtimeData = {
      ...(lab.runtimeData ?? {}),
      x: data.x, y: data.y,
      xy: data.xy,
      centerOffset: data.centerOffset,
      closed: data.closed,
      threw: data.threw,
      touchEnabled: false };
    if (data.textAssigned) {
      if (lab.label)
        lab.label = { ...lab.label,
          text: data.text };
      lab.runtimeData.text = data.text;
      lab.runtimeData.segments =
        data.segments;
      stats.textAssigned = true;
    }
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
