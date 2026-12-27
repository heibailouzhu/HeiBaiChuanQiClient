// 皮肤渲染层第一步 (2026-12-26, 1:1 界面重写): 把 exml.mjs 解析后
// 的皮肤树按设计尺寸递归展开为绘制清单 (draw list), 供切片 DOM
// 覆盖层与本地核对工具消费。本层纯逻辑: 不加载文件、不连服务器,
// 皮肤/资源本体不入仓 (公开仓), 调用方按 assetBase 加载后传入。
//
// 语义约定 (不猜、不冒充):
// - 当前状态默认取皮肤 currentState, 无则取 states 首项 (EUI 语义),
//   调用方可显式传 state 覆盖; visible.xxx / source.xxx 等状态后缀
//   属性按当前状态取值 (attrFor)。
// - 内联皮肤 (<e:skinName><e:Skin states="up,down,disabled">, Button
//   常见) 的子节点一并展开, 矩形以宿主控件矩形为父尺寸, 状态上下文
//   切到内联皮肤的首个状态 (up)。
// - skinName 属性引用的外部皮肤 (2026-12-26 第二步): 调用方传
//   skinFor(className)->parseExmlSkin 结果|null (615 皮肤类名全唯一,
//   233 个引用仅 MainSkillItemSkin/ChatPhoneSkin 无对应文件), 展开
//   规则同内联 (宿主矩形为父尺寸, 状态切宿主 currentState
//   (在引用皮肤 states 内时) 否则引用皮肤 currentState ??
//   首状态, 路径加 @类名 段, skinRef.state 透出); 宿主无
//   显式尺寸时取引用皮肤该状态设计尺寸
//   作 intrinsic (EUI 按皮肤测组件尺寸, MainButton3 等靠此定尺寸)。
//   无 skinFor 标 unresolved、查不到标 missing、引用成环标 cycle、
//   超深度标 depth, 都不展开不冒充。itemRendererSkinName 是 List
//   项模板 (无数据不展开), 只透出。
// - source 解析走 exml.resolveSource: 命中给图集名+subkey(frame),
//   非空但未命中标 missing=true, 空串 (运行时赋值占位) 标
//   sourceEmpty, 无 resIndex 时 missing=null 表示未核对。
// - 数据绑定表达式 ({data.xxx} 等) 原样透出到 bindings, 不求值。
// - 未知尺寸 (无 width/height 且无 intrinsic) 标 sizeKnown=false,
//   矩形宽高为 0, 不冒充已定尺寸; 子节点锚定以该 0 尺寸为父,
//   结果同样不可信, 靠 sizeKnown 链显形。例外是 EUI 容器自动
//   测量: Group 等无显式尺寸时按子内容范围测宽高 (MainBottom
//   底部栏 Group 只有 height+horizontalCenter, 靠测量居中),
//   item.measured 标明哪一维是测出来的; Label 文本尺寸见
//   下面 Label 测量条。
// - w:Config / e:layout / *Layout 等非视觉节点保留在清单里
//   (与源文件一一对应), renderable=false。
// - 容器排布 (2026-12-26 第三步): <e:layout> 内的
//   HorizontalLayout/VerticalLayout/TileLayout 按旧 eui.min.js
//   updateDisplayListReal 语义排子节点 (gap 默认 6、padding、
//   主轴 left/center/right 或 justify 按比例拉伸、交叉轴
//   top/middle/bottom 或 justify/contentJustify 拉满、百分比
//   尺寸 flex 分剩余、Tile 按 requestedColumn/RowCount 与
//   columnWidth/rowHeight 分格, 默认 align=justify 填满格)。
//   被排布子节点的 x/y/锚定属性被布局覆盖 (Egret 同), 清单
//   item.layoutPlaced 标明; includeInLayout=false 不参与排布。
//   List 的运行时项排布见下面运行时项条。
//   容器无显式尺寸时自动测量改走布局测量 (主轴求和+gap、
//   交叉轴取最大, Tile 按格数), 与 Egret measureReal 同口径。
// - scale9Grid 九宫格 (2026-12-26 第四步): Image 的
//   scale9Grid="x,y,w,h" (源图坐标的中心拉伸区) 解析进
//   item.image.scale9Grid, 格式坏标 valid=false 不猜;
//   scale9Slices 按旧 egret.min.js
//   BitmapNode.$updateTextureDataWithScale9Grid 公式算九切片
//   (四角不缩放/边单轴拉伸/中心双轴, 裁剪帧 offX/offY 折算,
//   grid 宽高为 0 时补 1px, 目标比左右/上下边距还小时整图
//   拉伸回退), 切片覆盖层据此渲染, 不再整图拉伸近似。
// - Label 文本测量 (2026-12-26 第五步): 语义核旧 eui.min.js
//   Label.measure (宽度约束 = 显式 width, 无则 maxWidth<100000
//   时取 maxWidth, 测 textWidth/textHeight) 与 egret.min.js
//   TextField.$getLinesArr2/$getTextHeight (按 \r\n|\r|\n 分段,
//   约束内逐字/wordWrap 逐词贪心断行、余段去前导空格、首字
//   超宽也占一行; 行高=size, 总高=行数*size+(行数-1)*
//   lineSpacing; 默认 size=30/lineSpacing=0/wordWrap=false,
//   字体默认被 main.min.js 启动时改成微软雅黑, client=2 时
//   SimHei)。字宽旧客户端走 canvas measureText (egret.web:
//   font="[italic ][bold ]{size}px {family}"), 本层可注入
//   measureText(text,style) 真测 (切片传 canvas); 未注入时
//   用 estimateTextWidth 确定性估算 (全角=size、半角按类折算)
//   并在 measured.estimated 标明, 不冒充真测。空文本 (运行时
//   赋值占位如 labelDisplay) 只知高=size、宽未知; text 含
//   数据绑定表达式时宽高都未知, 不拿绑定字面量冒充。
// - List/TabBar/DataGroup 运行时项 (2026-12-26 第六步): 项不在
//   EXML 里, 调用方传 listItemsFor(info)->数组|null 给数据
//   (info={id,tag,path,itemRendererSkinName,attrs}, 测量阶段
//   path 可能为 null, 以 id 为键且回调须纯函数; 每项可带
//   {skinName,width,height,data} 覆盖项皮肤/尺寸并透出 data)。
//   项皮肤取 itemRendererSkinName (旧 itemToRendererClass:
//   itemRenderer 类优先, 本层只认皮肤名), 经 skinFor 展开,
//   按 List 的 <e:layout> 排布; 无 layout 时旧默认: List/
//   DataGroup VerticalLayout gap=0+contentJustify, TabBar
//   HorizontalLayout gap=0+justify/contentJustify。无回调/
//   返回 null 时不展开、itemCount=null 显形不猜; 旧
//   useVirtualLayout List 默认 true (只实例化可见项)、
//   TabBar 构造里改 false, 本层展开调用方给的全部项并标 virtual,
//   可见裁剪靠祖先 Scroller 的 clip。List 无显式尺寸时按项
//   内容测量定尺寸 (同 Egret measure)。
// - Scroller (同上): scrollPolicyH/V 默认 auto (旧 $Scroller
//   初值), 首个非布局子节点为 viewport; 旧 updateDisplayList
//   把 viewport 矩形强制为 Scroller 矩形 (作者 x/y/宽高被
//   覆盖, 如 gUpList 作者 x=542 实际贴 Scroller 左上);
//   viewport 及其后代
//   带 clip=Scroller 矩形 (与祖先 clip 取交集), scrollFor
//   (info)->{scrollH,scrollV} 给滚动偏移, viewport 整体反向
//   平移 (同旧 viewport.scrollH/V)。无 scrollFor 偏移为 0。
import { attrFor, layoutNode, resolveSource } from "./exml.mjs";

const NON_VISUAL = new Set(["Config", "layout", "skinName", "Skin"]);
const DATA_TAGS = new Set(["List", "TabBar", "DataGroup"]);
// 旧 DataGroup.createChildren 无 layout 时的默认布局
const DEFAULT_DATA_LAYOUT = {
  type: "VerticalLayout", gap: 0,
  horizontalAlign: "contentJustify", verticalAlign: "top",
  paddingLeft: 0, paddingRight: 0, paddingTop: 0, paddingBottom: 0,
  defaulted: true,
};
// TabBar.createChildren 默认横排 (与 List 不同)
const DEFAULT_TAB_LAYOUT = {
  type: "HorizontalLayout", gap: 0,
  horizontalAlign: "justify", verticalAlign: "contentJustify",
  paddingLeft: 0, paddingRight: 0, paddingTop: 0, paddingBottom: 0,
  defaulted: true,
};
const isLayoutClass = (tag) => tag.endsWith("Layout");

const numOrNull = (v) => {
  if (v === undefined || v === null || v === "") return null;
  const x = Number(v);
  return Number.isFinite(x) ? x : null;
};

// 引用皮肤的展开状态: 宿主控件 currentState 属性优先
// (EUI 语义, 如 AchievementViewSkin 的 dragDropUI
// currentState="default5" 切 UIViewFrameSkin 的
// default5 状态, txt_name 的 top/horizontalCenter/
// width/size 均按该状态取值), 须在引用皮肤 states 内
// 才生效; 否则引用皮肤 currentState ?? 首状态。
export function refSkinStateFor(hostNode, refSkin) {
  if (!refSkin) return null;
  const host = hostNode?.attrs?.currentState ?? null;
  if (host && refSkin.states.includes(host)) return host;
  return refSkin.currentState ?? refSkin.states[0] ?? null;
}

// 引用皮肤在展开状态下的设计尺寸 (根 width.<state> /
// height.<state> 优先, 如 UIViewFrameSkin width.default5
// =898 而基础 width 无值)。
export function refSkinDesignFor(hostNode, refSkin) {
  if (!refSkin) return null;
  const state = refSkinStateFor(hostNode, refSkin);
  return {
    width: numOrNull(attrFor(refSkin.root, "width", state))
      ?? refSkin.width,
    height: numOrNull(attrFor(refSkin.root, "height", state))
      ?? refSkin.height,
  };
}

// 容器 <e:layout><e:*Layout/></e:layout> 解析。默认值核旧
// eui.min.js: LinearLayoutBase gap=6/padding=0/horizontalAlign=
// left/verticalAlign=top; TileLayout horizontalGap/verticalGap=6、
// horizontalAlign/verticalAlign=justify、orientation=rows。
export function layoutOf(node) {
  const wrap = node.children.find((c) => c.tag === "layout");
  const el = wrap?.children.find((c) => isLayoutClass(c.tag));
  if (!el) return null;
  const a = el.attrs;
  const num = (name, dflt) => numOrNull(a[name]) ?? dflt;
  const base = {
    type: el.tag,
    paddingLeft: num("paddingLeft", 0), paddingRight: num("paddingRight", 0),
    paddingTop: num("paddingTop", 0), paddingBottom: num("paddingBottom", 0),
  };
  if (el.tag === "TileLayout") {
    return { ...base,
      horizontalGap: num("horizontalGap", 6),
      verticalGap: num("verticalGap", 6),
      requestedColumnCount: num("requestedColumnCount", 0),
      requestedRowCount: num("requestedRowCount", 0),
      columnWidth: numOrNull(a.columnWidth),
      rowHeight: numOrNull(a.rowHeight),
      orientation: a.orientation ?? "rows",
      horizontalAlign: a.horizontalAlign ?? "justify",
      verticalAlign: a.verticalAlign ?? "justify",
      columnAlign: a.columnAlign ?? "left",
      rowAlign: a.rowAlign ?? "top",
    };
  }
  if (el.tag === "HorizontalLayout" || el.tag === "VerticalLayout") {
    return { ...base, gap: num("gap", 6),
      horizontalAlign: a.horizontalAlign ?? "left",
      verticalAlign: a.verticalAlign ?? "top" };
  }
  return { ...base, unsupported: true };
}

// 属性值里的数据绑定表达式: { ... } 原样收集 (含状态变体)。
export function bindingsOf(node) {
  const out = [];
  const scan = (attr, value) => {
    if (typeof value !== "string") return;
    for (const m of value.matchAll(/\{[^{}]*\}/g)) {
      out.push({ attr, expr: m[0] });
    }
  };
  for (const [k, v] of Object.entries(node.attrs)) scan(k, v);
  for (const [state, attrs] of Object.entries(node.stateAttrs)) {
    for (const [k, v] of Object.entries(attrs)) scan(`${k}.${state}`, v);
  }
  if (node.text) scan("#text", node.text);
  return out;
}

// scale9Grid="x,y,w,h" 解析 (EUI registerProperty egret.Rectangle,
// 格式坏旧客户端报 EXML 错误 2016): 返回 {raw,x,y,width,height,
// valid}; 无属性返回 null。负宽高/非数字/段数不对标 valid=false。
export function parseScale9Grid(value) {
  if (value === undefined || value === null || value === "") return null;
  const raw = String(value);
  const parts = raw.split(",").map((v) => Number(v.trim()));
  const valid = parts.length === 4 && parts.every(Number.isFinite)
    && parts[2] >= 0 && parts[3] >= 0;
  return valid
    ? { raw, x: parts[0], y: parts[1], width: parts[2], height: parts[3], valid }
    : { raw, x: null, y: null, width: null, height: null, valid };
}

// 九宫格切片几何 (旧 Egret 公式, TextureScaleFactor=1):
// grid 为 parseScale9Grid 结果; frame 为图集帧 {w,h,offX,offY,
// sourceW,sourceH} (裁剪尺寸+原图偏移+原图尺寸, 无裁剪时
// off=0/w=sourceW); dest 为目标矩形尺寸。返回
// {fallback, slices:[{sx,sy,sw,sh,dx,dy,dw,dh}]}: sx/sy 相对
// 裁剪帧左上, dx/dy 相对目标矩形左上。目标宽 < 左+右边距或
// 高 < 上+下边距时 fallback=true 且单切片整图拉伸 (同旧
// drawImage 回退)。源/目标任一维 <=0 的切片不产出 (旧守卫)。
export function scale9Slices(grid, frame, dest) {
  if (!grid?.valid || !frame || !(dest?.width > 0) || !(dest?.height > 0)
      || !(frame.w > 0) || !(frame.h > 0)) return null;
  const offX = frame.offX ?? 0;
  const offY = frame.offY ?? 0;
  const sourceW = frame.sourceW ?? frame.w;
  const sourceH = frame.sourceH ?? frame.h;
  // 目标裁剪区尺寸: 扣掉原图透明边距 (textureW-bitmapW)
  const p = dest.width - (sourceW - frame.w);
  const d = dest.height - (sourceH - frame.h);
  let left = grid.x - offX;
  let top = grid.y - offY;
  let centerW = grid.width;
  let centerH = grid.height;
  if (centerH === 0) { centerH = 1; if (top >= frame.h) top--; }
  if (centerW === 0) { centerW = 1; if (left >= frame.w) left--; }
  const right = frame.w - left - centerW;
  const bottom = frame.h - top - centerH;
  if (left + right > p || top + bottom > d) {
    return { fallback: true, slices: [{
      sx: 0, sy: 0, sw: frame.w, sh: frame.h,
      dx: offX, dy: offY, dw: p, dh: d,
    }] };
  }
  const cols = [
    { sx: 0, sw: left, dx: offX, dw: left },
    { sx: left, sw: centerW, dx: offX + left, dw: p - left - right },
    { sx: left + centerW, sw: right,
      dx: offX + (p - right), dw: right },
  ];
  const rows = [
    { sy: 0, sh: top, dy: offY, dh: top },
    { sy: top, sh: centerH, dy: offY + top, dh: d - top - bottom },
    { sy: top + centerH, sh: bottom,
      dy: offY + (d - bottom), dh: bottom },
  ];
  const slices = [];
  for (const r of rows) {
    for (const c of cols) {
      if (c.sw > 0 && r.sh > 0 && c.dw > 0 && r.dh > 0) {
        slices.push({ ...c, ...r });
      }
    }
  }
  return { fallback: false, slices };
}

// ---- Label 文本测量 ----
export const DEFAULT_LABEL_SIZE = 30; // egret.TextField.default_size
export const DEFAULT_FONT_FAMILY = "微软雅黑"; // main.min.js 启动改写
const TEXT_TAGS = new Set(["Label", "EditableText"]);

// 无 canvas 时的字宽估算: 全角字符 advance=size (雅黑/黑体同),
// 半角按字符类折算 (粗体半角略宽)。只作布局近似, 调用方有
// canvas 时应注入真 measureText。
const FULLWIDTH = /[\u1100-\u115F\u2E80-\u303E\u3040-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE6F\uFF00-\uFF60\uFFE0-\uFFE6]/u;
export function estimateTextWidth(text, { size = DEFAULT_LABEL_SIZE,
  bold = false } = {}) {
  let w = 0;
  for (const ch of String(text ?? "")) {
    const cp = ch.codePointAt(0);
    if (FULLWIDTH.test(ch) || cp >= 0x1F300) { w += size; continue; }
    let f;
    if (ch === " ") f = 0.28;
    else if (/[0-9A-Za-z]/.test(ch)) f = 0.55;
    else if (".,:;!|'`".includes(ch)) f = 0.3;
    else if ("()[]{}<>".includes(ch)) f = 0.38;
    else if ("-_/\\+*#=~^".includes(ch)) f = 0.5;
    else if (ch === "%") f = 0.85;
    else if (ch === "@") f = 0.92;
    else if (ch === "&") f = 0.7;
    else f = 0.5;
    w += size * f * (bold ? 1.03 : 1);
  }
  return w;
}

// 旧 TextField 分行 (单样式): 约束 null 时每段一行; 有约束时
// wordWrap 按旧分词正则、否则逐字 (代理对不拆) 贪心断行,
// 余段去前导空格, 行首首字/首词超宽也占一行 (旧 M>0 守卫)。
const WORD_SPLIT = /(?=[\u00BF-\u1FFF\u2C00-\uD7FF]|\b|\s)(?![。，！、》…）)}”】\.\,\!\?\]\:])/;
export function measureLabelText(text, {
  size = DEFAULT_LABEL_SIZE, fontFamily = DEFAULT_FONT_FAMILY,
  bold = false, italic = false, lineSpacing = 0, wordWrap = false,
  widthConstraint = null, measureText = null,
} = {}) {
  const style = { size, fontFamily, bold, italic };
  const measure = measureText
    ?? ((t) => estimateTextWidth(t, style));
  const estimated = !measureText;
  const lines = [];
  const pushLine = (t) => lines.push({ text: t, width: measure(t, style) });
  for (const segment of String(text ?? "").split(/(?:\r\n|\r|\n)/)) {
    if (widthConstraint === null || widthConstraint === undefined) {
      pushLine(segment);
      continue;
    }
    if (widthConstraint === 0) { // 旧: width=0 直接一行 0x0
      return { width: 0, height: 0, lines: [{ text: "", width: 0 }],
        lineCount: 0, estimated };
    }
    let rest = segment;
    for (;;) {
      if (measure(rest, style) <= widthConstraint || rest === "") {
        pushLine(rest);
        break;
      }
      const tokens = wordWrap
        ? rest.split(WORD_SPLIT).filter((t) => t !== "")
        : [...rest];
      let taken = "";
      let takenW = 0;
      for (const tok of tokens) {
        const tw = measure(tok, style);
        if (taken !== "" && takenW + tw > widthConstraint) break;
        if (taken === "" && tw > widthConstraint && tok.length > 1) {
          // 首词超宽: 旧逻辑退回逐字断 (wordWrap 分支内层循环)
          for (const ch of tok) {
            const cw = measure(ch, style);
            if (taken !== "" && takenW + cw > widthConstraint) break;
            taken += ch; takenW += cw;
          }
          break;
        }
        taken += tok; takenW += tw;
      }
      if (taken === "") taken = [...rest][0] ?? "";
      pushLine(taken);
      rest = rest.slice(taken.length).replace(/^ +/, "");
      if (rest === "") break;
    }
  }
  const width = lines.reduce((m, l) => Math.max(m, l.width), 0);
  const height = lines.length * size
    + Math.max(0, lines.length - 1) * lineSpacing;
  return { width, height, lines, lineCount: lines.length, estimated };
}

// Label/EditableText 节点样式 + 测量: 返回 {style, measured}
// measured 为 null 表示文本运行时才定 (绑定表达式/禁测);
// 空文本 measured.width=null (宽未知) 而 height=size。
export function labelMeasureOf(node, stateCtx, measureText) {
  const get = (name) => attrFor(node, name, stateCtx);
  const style = {
    text: get("text") ?? node.text ?? "",
    size: numOrNull(get("size")) ?? DEFAULT_LABEL_SIZE,
    fontFamily: get("fontFamily") ?? DEFAULT_FONT_FAMILY,
    bold: get("bold") === "true",
    italic: get("italic") === "true",
    lineSpacing: numOrNull(get("lineSpacing")) ?? 0,
    wordWrap: get("wordWrap") === "true",
  };
  if (measureText === null) return { style, measured: null };
  if (/\{[^{}]*\}/.test(style.text)) return { style, measured: null };
  const explicitW = get("width");
  const maxW = numOrNull(get("maxWidth"));
  const constraint = explicitW !== undefined
      && !String(explicitW).endsWith("%")
    ? numOrNull(explicitW)
    : (maxW !== null && maxW < 100000 ? maxW : null);
  const m = measureLabelText(style.text, {
    ...style, widthConstraint: constraint,
    measureText: measureText ?? undefined,
  });
  // min/max 宽高钳制 (UIComponent getPreferredBounds 口径)
  const clamp = (v, lo, hi) => Math.min(hi ?? Infinity,
    Math.max(lo ?? 0, v));
  const measured = {
    width: style.text === "" ? null
      : clamp(m.width, numOrNull(get("minWidth")), maxW),
    height: clamp(m.height, numOrNull(get("minHeight")),
      numOrNull(get("maxHeight"))),
    lines: m.lines, lineCount: m.lineCount,
    estimated: m.estimated, widthConstraint: constraint,
  };
  return { style, measured };
}

// 数据赋值后 Label 重测 (2026-12-27, 1:1 界面重写第十四步):
// buildDrawList 按皮肤静态文本测量定矩形, apply*SkinData
// 运行时赋值 (runtimeData.text) 改文本后, 无显式宽/高 (且非
// left+right/top+bottom 拉满) 的 Label 矩形仍是旧文本尺寸
// (空占位文本宽未知=0), 与旧 Egret 赋值即重测不一致。本函数
// 对已赋值 Label 按新文本重测: 更新 label.measured, 自动
// 宽/高维度改 rect 尺寸并按 right/horizontalCenter (bottom/
// verticalCenter) 锚定反向平移 x/y (同 layoutNode 公式);
// 显式尺寸维度不动 (旧客户端同样不随文本变); 父容器布局
// 排布 (layoutPlaced) 的项只更新 measured 不改矩形并计数
// 显形 (改尺寸须整容器重排, 本层不冒充)。赋值为空串时
// 文本已定, 宽按 0 计 (区别于未赋值占位的宽未知 null)。
// measureText 同 buildDrawList (canvas 真测; 缺省估算标记)。
export function remeasureAssignedLabels(list, {
  measureText = undefined,
} = {}) {
  const stats = { assigned: 0, remeasured: 0, resized: 0,
    layoutSkipped: 0, explicitKept: 0 };
  const clamp = (v, lo, hi) => Math.min(hi ?? Infinity,
    Math.max(lo ?? 0, v));
  for (const item of list.items) {
    const text = item.runtimeData?.text;
    if (!item.label || typeof text !== "string"
        || item.label.text !== text
        || /\{[^{}]*\}/.test(text)) continue;
    stats.assigned++;
    const a = item.attrs ?? {};
    const maxW = numOrNull(a.maxWidth);
    const constraint = item.label.measured?.widthConstraint
      ?? (a.width !== undefined && !String(a.width).endsWith("%")
        ? numOrNull(a.width)
        : (maxW !== null && maxW < 100000 ? maxW : null));
    const m = measureLabelText(text, {
      size: item.label.size, fontFamily: item.label.fontFamily,
      bold: item.label.bold, italic: item.label.italic,
      lineSpacing: item.label.lineSpacing,
      wordWrap: item.label.wordWrap,
      widthConstraint: constraint,
      measureText: measureText ?? undefined,
    });
    const width = text === "" ? 0
      : clamp(m.width, numOrNull(a.minWidth), maxW);
    const height = clamp(m.height, numOrNull(a.minHeight),
      numOrNull(a.maxHeight));
    item.label.measured = { width, height, lines: m.lines,
      lineCount: m.lineCount, estimated: m.estimated,
      widthConstraint: constraint, assigned: true };
    stats.remeasured++;
    const autoW = a.width === undefined
      && !(a.left !== undefined && a.right !== undefined);
    const autoH = a.height === undefined
      && !(a.top !== undefined && a.bottom !== undefined);
    if (!autoW && !autoH) { stats.explicitKept++; continue; }
    if (item.layoutPlaced) { stats.layoutSkipped++; continue; }
    let changed = false;
    if (autoW && item.rect.width !== width) {
      const dw = width - item.rect.width;
      if (a.left === undefined && a.right !== undefined) {
        item.rect.x -= dw;
      } else if (a.left === undefined && a.right === undefined
          && a.horizontalCenter !== undefined) {
        item.rect.x -= dw / 2;
      }
      item.rect.width = width;
      changed = true;
    }
    if (autoH && item.rect.height !== height) {
      const dh = height - item.rect.height;
      if (a.top === undefined && a.bottom !== undefined) {
        item.rect.y -= dh;
      } else if (a.top === undefined && a.bottom === undefined
          && a.verticalCenter !== undefined) {
        item.rect.y -= dh / 2;
      }
      item.rect.height = height;
      changed = true;
    }
    if (changed) {
      stats.resized++;
      if (item.rect.width > 0 && item.rect.height > 0) {
        item.sizeKnown = true;
      }
    }
  }
  return stats;
}

// 独立图片文件 (resIndex kind=image, 非图集帧) 的自然尺寸:
// 从文件头字节解析 PNG/JPEG/GIF, 不解码整图。旧 Egret Image
// 无显式宽高时按纹理自然尺寸定矩形 (如 ViewBgWin7Skin 背景
// com_bg_kuang_5_png 912x646 撑起根 Group, 标题才居中);
// 此前 intrinsic 只认图集帧, 独立图矩形 0x0 连带父容器测量
// 归零。bytes 为 Uint8Array/Buffer (只需头部); 解析不出
// 返回 null 不冒充。
export function imageSizeFromHeader(bytes) {
  if (!bytes || bytes.length < 10) return null;
  const u8 = bytes instanceof Uint8Array ? bytes
    : new Uint8Array(bytes);
  const be16 = (o) => (u8[o] << 8) | u8[o + 1];
  const be32 = (o) => ((u8[o] << 24) | (u8[o + 1] << 16)
    | (u8[o + 2] << 8) | u8[o + 3]) >>> 0;
  // PNG: 签名 + IHDR 宽高 (偏移 16/20 大端)
  if (u8[0] === 0x89 && u8[1] === 0x50 && u8[2] === 0x4e
      && u8[3] === 0x47 && u8.length >= 24) {
    const width = be32(16), height = be32(20);
    return width > 0 && height > 0 ? { width, height } : null;
  }
  // GIF: "GIF8" + 逻辑屏宽高小端 (偏移 6/8)
  if (u8[0] === 0x47 && u8[1] === 0x49 && u8[2] === 0x46
      && u8[3] === 0x38) {
    const width = u8[6] | (u8[7] << 8);
    const height = u8[8] | (u8[9] << 8);
    return width > 0 && height > 0 ? { width, height } : null;
  }
  // JPEG: 扫 SOF0-SOF15 (除 DHT/JPG/DAC) 段取高宽
  if (u8[0] === 0xff && u8[1] === 0xd8) {
    let o = 2;
    while (o + 9 < u8.length) {
      if (u8[o] !== 0xff) { o++; continue; }
      const marker = u8[o + 1];
      if (marker >= 0xc0 && marker <= 0xcf
          && marker !== 0xc4 && marker !== 0xc8
          && marker !== 0xcc) {
        const height = be16(o + 5), width = be16(o + 7);
        return width > 0 && height > 0 ? { width, height } : null;
      }
      if (marker === 0xd8 || marker === 0x01
          || (marker >= 0xd0 && marker <= 0xd7)) { o += 2; continue; }
      const len = be16(o + 2);
      if (len < 2) return null;
      o += 2 + len;
    }
    return null;
  }
  return null;
}

// 数据赋值后 Image 重测 (2026-12-27, 1:1 界面重写第十八步):
// 与 Label 重测同因 -- buildDrawList 按皮肤静态 source 定矩形,
// apply*SkinData 运行时换图 (runtimeData.source, 如邮件附件
// ItemSlot icon 皮肤 source="" 矩形 0x0) 后, 无显式宽/高
// (且非 left+right/top+bottom 拉满) 的 Image 应按新图自然
// 尺寸改矩形并按 right/horizontalCenter (bottom/
// verticalCenter) 锚定反向平移 (同 layoutNode 公式, 旧 Egret
// Image.source 赋值即按纹理重测)。intrinsicFor(source,
// resolved)->{width,height}|null 同主按钮换图口径; 赋值
// 空串尺寸归 0 (旧客户端清图即 0); intrinsic 查不到计数
// unknown 不改矩形不冒充; 显式尺寸不动; 布局排布项只计数
// 不改矩形 (须整容器重排, 本层不冒充)。
export function remeasureAssignedImages(list, {
  intrinsicFor = null,
} = {}) {
  const stats = { assigned: 0, resized: 0, layoutSkipped: 0,
    explicitKept: 0, unknown: 0 };
  for (const item of list.items) {
    const source = item.runtimeData?.source;
    if (item.tag !== "Image" || typeof source !== "string"
        || item.image?.source !== source) continue;
    stats.assigned++;
    const a = item.attrs ?? {};
    const autoW = a.width === undefined
      && !(a.left !== undefined && a.right !== undefined);
    const autoH = a.height === undefined
      && !(a.top !== undefined && a.bottom !== undefined);
    if (!autoW && !autoH) { stats.explicitKept++; continue; }
    if (item.layoutPlaced) { stats.layoutSkipped++; continue; }
    const intr = source === "" ? { width: 0, height: 0 }
      : intrinsicFor
        ? intrinsicFor(source, item.image.resolved ?? null) : null;
    if (!intr || intr.width === null || intr.width === undefined
        || intr.height === null || intr.height === undefined) {
      stats.unknown++;
      continue;
    }
    let changed = false;
    if (autoW && item.rect.width !== intr.width) {
      const dw = intr.width - item.rect.width;
      if (a.left === undefined && a.right !== undefined) {
        item.rect.x -= dw;
      } else if (a.left === undefined && a.right === undefined
          && a.horizontalCenter !== undefined) {
        item.rect.x -= dw / 2;
      }
      item.rect.width = intr.width;
      changed = true;
    }
    if (autoH && item.rect.height !== intr.height) {
      const dh = intr.height - item.rect.height;
      if (a.top === undefined && a.bottom !== undefined) {
        item.rect.y -= dh;
      } else if (a.top === undefined && a.bottom === undefined
          && a.verticalCenter !== undefined) {
        item.rect.y -= dh / 2;
      }
      item.rect.height = intr.height;
      changed = true;
    }
    if (changed) {
      stats.resized++;
      if (item.rect.width > 0 && item.rect.height > 0) {
        item.sizeKnown = true;
      }
    }
  }
  return stats;
}

const resolveOrMark = (resIndex, source) => {
  if (!source) return { source: source ?? "", resolved: null, missing: false, sourceEmpty: true };
  if (!resIndex) return { source, resolved: null, missing: null, sourceEmpty: false };
  const resolved = resolveSource(resIndex, source);
  return { source, resolved, missing: !resolved, sourceEmpty: false };
};

// Button 内联皮肤各状态底图: 内联 Skin 内首个带 source 的 Image,
// 按 up/down/disabled (内联 states 全集) 分别取 source.<state>
// 回退基础 source, 逐个解析。无内联皮肤返回 null。
function inlineButtonStates(node, resIndex) {
  const wrapper = node.children.find((c) => c.tag === "skinName");
  const inline = wrapper?.children.find((c) => c.tag === "Skin");
  if (!inline) return null;
  const states = (inline.attrs.states ?? "").split(",")
    .map((s) => s.trim()).filter(Boolean);
  let img = null;
  const find = (n) => {
    if (img) return;
    if (n.tag === "Image"
        && (n.attrs.source || Object.values(n.stateAttrs).some((a) => a.source))) {
      img = n; return;
    }
    for (const c of n.children) find(c);
  };
  find(inline);
  const byState = {};
  for (const s of states.length ? states : ["up"]) {
    byState[s] = img
      ? resolveOrMark(resIndex, attrFor(img, "source", s) ?? "")
      : { source: "", resolved: null, missing: false, sourceEmpty: true };
  }
  return { states: states.length ? states : ["up"], byState };
}

// 皮肤 -> 绘制清单。skin 为 parseExmlSkin 结果; 选项:
// state 当前状态 (默认 currentState ?? states[0] ?? null),
// resIndex parseResIndex 结果 (可空), intrinsicFor(node, resolved)
// -> {width,height}|null 图片自然尺寸 (图集帧 sourceW/H),
// skinFor(className) -> parseExmlSkin 结果|null 按类名查引用皮肤,
// maxSkinDepth 引用展开深度上限 (防成环/异常嵌套),
// measureText(text,style)->字宽 (canvas 真测; 缺省估算并标记,
// 显式传 null 禁用 Label 测量退回未知尺寸),
// listItemsFor(info)->数组|null 给 List/TabBar 运行时项,
// scrollFor(info)->{scrollH,scrollV} 给 Scroller 滚动偏移。
export function buildDrawList(skin, {
  state, resIndex = null, intrinsicFor = null,
  skinFor = null, maxSkinDepth = 8, measureText = undefined,
  listItemsFor = null, scrollFor = null,
} = {}) {
  const design = { width: skin.width ?? 0, height: skin.height ?? 0 };
  const currentState = state ?? skin.currentState ?? skin.states[0] ?? null;
  const items = [];

  // List/TabBar 运行时项: 回调结果按节点+path 缓存
  // (同一项皮肤节点被多个运行时项复用时, 嵌套 List
  // 按 path 区分宿主项, 如设置回收组内 boxList;
  // 测量期 path=null 与展开期分开缓存, 回调忽略
  // path 时结果一致); null=无数据不展开。
  const listDataCache = new WeakMap();
  const listDataOf = (node, path = null) => {
    if (!DATA_TAGS.has(node.tag) || !listItemsFor) return null;
    let byPath = listDataCache.get(node);
    if (!byPath) {
      byPath = new Map();
      listDataCache.set(node, byPath);
    }
    if (!byPath.has(path)) {
      const raw = listItemsFor({
        id: node.attrs.id ?? null, tag: node.tag, path,
        itemRendererSkinName: node.attrs.itemRendererSkinName ?? null,
        attrs: { ...node.attrs },
      });
      byPath.set(path, Array.isArray(raw)
        ? raw.map((e) => (e && typeof e === "object" ? e : {}))
        : null);
    }
    return byPath.get(path);
  };
  const dataLayoutOf = (node) => layoutOf(node)
    ?? (node.tag === "TabBar" ? DEFAULT_TAB_LAYOUT : DEFAULT_DATA_LAYOUT);
  // 项的 preferred 尺寸: 项显式 width/height > 项皮肤设计
  // 尺寸 > 项皮肤子内容测量 (Btn3Skin 无设计尺寸, 靠底图
  // intrinsic 定 85x36, 同旧 EUI 项 measure)
  const listKidsOf = (node, entries) => entries.map((entry, index) => {
    const skinName = entry.skinName
      ?? node.attrs.itemRendererSkinName ?? null;
    const refSkin = skinName && skinFor ? skinFor(skinName) ?? null : null;
    const measured = refSkin
      && (refSkin.width == null || refSkin.height == null)
      ? measureContent(refSkin.root,
          refSkin.currentState ?? refSkin.states[0] ?? null)
      : null;
    return {
      node: { entry, index }, entry, index, skinName, refSkin,
      pref: {
        width: numOrNull(entry.width) ?? refSkin?.width
          ?? measured?.width ?? null,
        height: numOrNull(entry.height) ?? refSkin?.height
          ?? measured?.height ?? null,
        percentWidth: null, percentHeight: null,
      },
    };
  });
  // 项内容尺寸 (Egret DataGroup measure: 布局测量口径);
  // 无数据返回 null, 项尺寸未知该维 null。嵌套 List
  // 测量期 path=null 无法区分宿主项, 同节点重入
  // (组内 boxList 测到自身) 返回 null 防递归爆栈,
  // 展开期按 path 给正确行。
  const measuringLists = new Set();
  const listContentSize = (node) => {
    if (measuringLists.has(node)) return null;
    const entries = listDataOf(node);
    if (!entries) return null;
    measuringLists.add(node);
    try {
      return layoutMeasure(dataLayoutOf(node),
        listKidsOf(node, entries));
    } finally {
      measuringLists.delete(node);
    }
  };

  // 子节点 preferred 尺寸 (Egret getPreferredBounds 口径的近似):
  // 显式 width/height > 图片 intrinsic > skinName 引用皮肤设计
  // 尺寸 > Label 文本测量 > 子内容测量。百分比尺寸返回 null
  // 并在 percent 透出 (布局 flex 用)。任一维未知为 null。
  const preferredSize = (child, childState) => {
    const get = (name) => attrFor(child, name, childState);
    const pct = (name) => {
      const v = get(name);
      return typeof v === "string" && v.endsWith("%")
        ? numOrNull(v.slice(0, -1)) : null;
    };
    const explicit = (name) => {
      const v = get(name);
      return v && !String(v).endsWith("%") ? numOrNull(v) : null;
    };
    let cw = explicit("width");
    let ch = explicit("height");
    if (cw === null || ch === null) {
      const resolved = child.tag === "Image" && resIndex
        ? resolveSource(resIndex, get("source") ?? "") : null;
      const intr = intrinsicFor ? intrinsicFor(child, resolved) : null;
      if (cw === null) cw = intr?.width ?? null;
      if (ch === null) ch = intr?.height ?? null;
    }
    if ((cw === null || ch === null) && skinFor && get("skinName")) {
      const design = refSkinDesignFor(child, skinFor(get("skinName")));
      if (cw === null) cw = design?.width ?? null;
      if (ch === null) ch = design?.height ?? null;
    }
    if ((cw === null || ch === null) && TEXT_TAGS.has(child.tag)) {
      const { measured: lm } = labelMeasureOf(child, childState,
        measureText);
      if (cw === null) cw = lm?.width ?? null;
      if (ch === null) ch = lm?.height ?? null;
    }
    if ((cw === null || ch === null) && DATA_TAGS.has(child.tag)) {
      const content = listContentSize(child);
      if (cw === null) cw = content?.width ?? null;
      if (ch === null) ch = content?.height ?? null;
    }
    if ((cw === null || ch === null) && !TEXT_TAGS.has(child.tag)
        && !DATA_TAGS.has(child.tag) && child.children.length) {
      const sub = measureContent(child, childState);
      if (cw === null) cw = sub.width;
      if (ch === null) ch = sub.height;
    }
    return { width: cw, height: ch,
      percentWidth: pct("width"), percentHeight: pct("height") };
  };

  // 参与排布的子节点: 非视觉/布局节点与 includeInLayout=false
  // 排除 (Egret $includeInLayout); visible=false 仍占位 (同 Egret)。
  const layoutKids = (node, stateCtx) => node.children
    .filter((c) => c.tag !== "Config" && c.tag !== "layout"
      && !isLayoutClass(c.tag) && c.tag !== "skinName"
      && attrFor(c, "includeInLayout", stateCtx) !== "false")
    .map((c) => ({ node: c, pref: preferredSize(c, stateCtx) }));

  // Tile 格数/格尺寸 (Egret calculateRowAndColumn): requested
  // 优先; 否则按容器显式尺寸折算; 都没有按 sqrt 近似。
  const tileGrid = (layout, kids, container) => {
    const n = kids.length;
    const cellW = layout.columnWidth
      ?? Math.max(0, ...kids.map((k) => k.pref.width ?? 0));
    const cellH = layout.rowHeight
      ?? Math.max(0, ...kids.map((k) => k.pref.height ?? 0));
    let cols = -1, rows = -1;
    if (layout.requestedColumnCount > 0 || layout.requestedRowCount > 0) {
      if (layout.requestedRowCount > 0) {
        rows = Math.min(layout.requestedRowCount, n);
      }
      if (layout.requestedColumnCount > 0) {
        cols = Math.min(layout.requestedColumnCount, n);
      }
    } else if (container?.explicitWidth || container?.explicitHeight) {
      const columns = layout.orientation === "columns";
      if (!container.explicitWidth
          || (container.explicitHeight && columns)) {
        const avail = Math.max(0, (container.height ?? 0)
          - layout.paddingTop - layout.paddingBottom);
        const pitch = Math.max(1, cellH + layout.verticalGap);
        rows = Math.max(1, Math.min(
          Math.floor((avail + layout.verticalGap) / pitch), n));
      } else {
        const avail = Math.max(0, (container.width ?? 0)
          - layout.paddingLeft - layout.paddingRight);
        const pitch = Math.max(1, cellW + layout.horizontalGap);
        cols = Math.max(1, Math.min(
          Math.floor((avail + layout.horizontalGap) / pitch), n));
      }
    } else {
      const approx = Math.sqrt(n
        * Math.max(1, cellW + layout.horizontalGap)
        * Math.max(1, cellH + layout.verticalGap));
      if (layout.orientation === "columns") {
        rows = Math.max(1, Math.round(
          approx / Math.max(1, cellH + layout.verticalGap)));
      } else {
        cols = Math.max(1, Math.round(
          approx / Math.max(1, cellW + layout.horizontalGap)));
      }
    }
    if (rows === -1) rows = Math.max(1, Math.ceil(n / cols));
    if (cols === -1) cols = Math.max(1, Math.ceil(n / rows));
    if (layout.requestedColumnCount > 0 && layout.requestedRowCount > 0) {
      if (layout.orientation === "rows") {
        rows = Math.max(1, Math.ceil(n / layout.requestedColumnCount));
      } else {
        cols = Math.max(1, Math.ceil(n / layout.requestedRowCount));
      }
    }
    return { cols, rows, cellW, cellH };
  };

  // 布局测量 (Egret measureReal): 线性主轴求和+gap*(n-1)+padding、
  // 交叉轴取最大+padding; Tile 按格数。任一子尺寸未知该维 null。
  const layoutMeasure = (layout, kids) => {
    if (!kids.length) {
      return { width: layout.paddingLeft + layout.paddingRight,
        height: layout.paddingTop + layout.paddingBottom };
    }
    const known = (dim) => kids.every((k) => k.pref[dim] !== null);
    if (layout.type === "TileLayout") {
      const { cols, rows, cellW, cellH } = tileGrid(layout, kids, null);
      return {
        width: known("width") || layout.columnWidth !== null
          ? cols * (cellW + layout.horizontalGap) - layout.horizontalGap
            + layout.paddingLeft + layout.paddingRight : null,
        height: known("height") || layout.rowHeight !== null
          ? rows * (cellH + layout.verticalGap) - layout.verticalGap
            + layout.paddingTop + layout.paddingBottom : null,
      };
    }
    const horiz = layout.type === "HorizontalLayout";
    const main = horiz ? "width" : "height";
    const cross = horiz ? "height" : "width";
    const mainSize = known(main)
      ? kids.reduce((s, k) => s + k.pref[main], 0)
        + layout.gap * (kids.length - 1)
        + (horiz ? layout.paddingLeft + layout.paddingRight
                 : layout.paddingTop + layout.paddingBottom)
      : null;
    const crossSize = known(cross)
      ? Math.max(...kids.map((k) => k.pref[cross]))
        + (horiz ? layout.paddingTop + layout.paddingBottom
                 : layout.paddingLeft + layout.paddingRight)
      : null;
    return horiz ? { width: mainSize, height: crossSize }
                 : { width: crossSize, height: mainSize };
  };

  // 线性排布 (Egret Horizontal/VerticalLayout.updateDisplayListReal):
  // 返回 Map(node -> {x,y,width,height,known}) 相对容器左上。
  const arrangeLinear = (layout, kids, container) => {
    const horiz = layout.type === "HorizontalLayout";
    const main = horiz ? "width" : "height";
    const cross = horiz ? "height" : "width";
    const pctMain = horiz ? "percentWidth" : "percentHeight";
    const pctCross = horiz ? "percentHeight" : "percentWidth";
    const mainAlign = horiz ? layout.horizontalAlign : layout.verticalAlign;
    const crossAlign = horiz ? layout.verticalAlign : layout.horizontalAlign;
    const padMainStart = horiz ? layout.paddingLeft : layout.paddingTop;
    const padMainEnd = horiz ? layout.paddingRight : layout.paddingBottom;
    const padCrossStart = horiz ? layout.paddingTop : layout.paddingLeft;
    const padCrossEnd = horiz ? layout.paddingBottom : layout.paddingRight;
    const contentMain = Math.max(0,
      (container[main] ?? 0) - padMainStart - padMainEnd);
    const contentCross = Math.max(0,
      (container[cross] ?? 0) - padCrossStart - padCrossEnd);
    const n = kids.length;
    const prefMain = kids.map((k) => k.pref[main] ?? 0);
    const prefCross = kids.map((k) => k.pref[cross] ?? 0);
    const maxCross = Math.max(0, ...prefCross);
    // 主轴尺寸: justify 按比例拉伸/压缩; 百分比 flex 分剩余
    const sizes = new Array(n).fill(null);
    let leftover;
    if (mainAlign === "justify") {
      const sum = prefMain.reduce((s, v) => s + v, 0);
      let rest = Math.max(0, contentMain - layout.gap * (n - 1));
      const over = contentMain - sum - layout.gap * (n - 1);
      let bigCount = n;
      let threshold = 0;
      if (over < 0) {
        threshold = rest / n;
        for (const v of prefMain) {
          if (v <= threshold) { rest -= v; bigCount--; }
        }
        rest = Math.max(0, rest);
      }
      let carry = 0;
      kids.forEach((k, i) => {
        let f = null;
        if (over > 0) f = sum > 0 ? (contentMain - layout.gap * (n - 1)
          - sum) * prefMain[i] / sum + prefMain[i] : prefMain[i];
        else if (over < 0 && prefMain[i] > threshold) {
          f = bigCount > 0 ? rest / bigCount : prefMain[i];
        }
        if (f === null) sizes[i] = prefMain[i];
        else {
          const rounded = Math.round(f + carry);
          carry += f - rounded;
          sizes[i] = rounded;
        }
      });
      leftover = Math.max(0, contentMain
        - sizes.reduce((s, v) => s + v, 0) - layout.gap * (n - 1));
    } else {
      let rest = contentMain - layout.gap * (n - 1);
      let pctSum = 0;
      kids.forEach((k, i) => {
        if (k.pref[pctMain] === null) rest -= prefMain[i];
        else pctSum += k.pref[pctMain];
      });
      rest = Math.max(0, rest);
      let carry = 0;
      kids.forEach((k, i) => {
        if (k.pref[pctMain] === null) { sizes[i] = prefMain[i]; return; }
        const f = pctSum > 0 ? rest * k.pref[pctMain] / pctSum : 0;
        const rounded = Math.round(f + carry);
        carry += f - rounded;
        sizes[i] = rounded;
      });
      leftover = Math.max(0, contentMain
        - sizes.reduce((s, v) => s + v, 0) - layout.gap * (n - 1));
    }
    let pos = padMainStart;
    if (mainAlign === "center" || mainAlign === "middle") {
      pos += leftover / 2;
    } else if (mainAlign === "right" || mainAlign === "bottom") {
      pos += leftover;
    }
    const crossJustify = crossAlign === "justify"
      || crossAlign === "contentJustify";
    const crossSize = crossAlign === "contentJustify"
      ? Math.ceil(Math.max(contentCross, maxCross))
      : Math.ceil(contentCross);
    const out = new Map();
    kids.forEach((k, i) => {
      let crossDim;
      if (crossJustify) crossDim = crossSize;
      else if (k.pref[pctCross] !== null) {
        crossDim = Math.round(contentCross
          * Math.min(100, k.pref[pctCross]) / 100);
      } else crossDim = prefCross[i];
      let crossPos = padCrossStart;
      if (!crossJustify) {
        const f = (crossAlign === "middle" || crossAlign === "center")
          ? 0.5 : (crossAlign === "bottom" || crossAlign === "right") ? 1 : 0;
        const j = (contentCross - crossDim) * f;
        crossPos += j > 0 ? j : 0;
      }
      const rect = horiz
        ? { x: Math.round(pos), y: Math.round(crossPos),
            width: sizes[i], height: crossDim }
        : { x: Math.round(crossPos), y: Math.round(pos),
            width: crossDim, height: sizes[i] };
      rect.known = k.pref.width !== null && k.pref.height !== null;
      out.set(k.node, rect);
      pos += Math.ceil(sizes[i]) + layout.gap;
    });
    return out;
  };

  // Tile 排布 (Egret TileLayout.updateDisplayList/sizeAndPositionElement):
  // align=justify 填满格; center/right/middle/bottom 格内对齐
  // (right/bottom 同时把整格阵靠容器右/下); 百分比按格折算。
  const arrangeTile = (layout, kids, container) => {
    let { cols, rows, cellW, cellH } = tileGrid(layout, kids, container);
    let hGap = layout.horizontalGap;
    let vGap = layout.verticalGap;
    const availW = Math.max(0, (container.width ?? 0)
      - layout.paddingLeft - layout.paddingRight);
    const availH = Math.max(0, (container.height ?? 0)
      - layout.paddingTop - layout.paddingBottom);
    const extraW = availW - cellW * cols;
    const extraH = availH - cellH * rows;
    if (extraW > 0) {
      if (layout.columnAlign === "justifyUsingGap") {
        hGap = extraW / Math.max(1, cols - 1);
      } else if (layout.columnAlign === "justifyUsingWidth" && cols > 0) {
        cellW += (extraW - (cols - 1) * hGap) / cols;
      }
    }
    if (extraH > 0) {
      if (layout.rowAlign === "justifyUsingGap") {
        vGap = extraH / Math.max(1, rows - 1);
      } else if (layout.rowAlign === "justifyUsingHeight" && rows > 0) {
        cellH += (extraH - (rows - 1) * vGap) / rows;
      }
    }
    const out = new Map();
    kids.forEach((k, i) => {
      const col = layout.orientation === "columns"
        ? Math.floor(i / rows) : i % cols;
      const row = layout.orientation === "columns"
        ? i % rows : Math.floor(i / cols);
      let x = layout.horizontalAlign === "right"
        ? (container.width ?? 0) - (col + 1) * (cellW + hGap)
          + hGap - layout.paddingRight
        : col * (cellW + hGap) + layout.paddingLeft;
      let y = layout.verticalAlign === "bottom"
        ? (container.height ?? 0) - (row + 1) * (cellH + vGap)
          + vGap - layout.paddingBottom
        : row * (cellH + vGap) + layout.paddingTop;
      const w = layout.horizontalAlign === "justify" ? cellW
        : k.pref.percentWidth !== null
          ? cellW * k.pref.percentWidth / 100 : (k.pref.width ?? 0);
      const h = layout.verticalAlign === "justify" ? cellH
        : k.pref.percentHeight !== null
          ? cellH * k.pref.percentHeight / 100 : (k.pref.height ?? 0);
      const width = Math.round(w);
      const height = Math.round(h);
      if (layout.horizontalAlign === "right") x += cellW - width;
      else if (layout.horizontalAlign === "center") {
        x += (cellW - width) / 2;
      }
      if (layout.verticalAlign === "bottom") y += cellH - height;
      else if (layout.verticalAlign === "middle") y += (cellH - height) / 2;
      out.set(k.node, { x: Math.round(x), y: Math.round(y),
        width, height,
        known: k.pref.width !== null && k.pref.height !== null });
    });
    return out;
  };

  const arrangeLayout = (layout, kids, container) => {
    if (!kids.length || layout.unsupported) return new Map();
    return layout.type === "TileLayout"
      ? arrangeTile(layout, kids, container)
      : arrangeLinear(layout, kids, container);
  };

  // EUI 容器自动测量: 有布局走布局测量; 否则子内容范围
  // (x/y 定位子节点的最大右/下缘)。right/bottom/horizontalCenter
  // 锚定的子节点位置依赖父尺寸, 测量时跳过该维; 尺寸未知
  // (绑定文本 Label 等) 同样跳过 (可能低估, 靠 measured 显形)。
  const measureContent = (node, stateCtx) => {
    const layout = layoutOf(node);
    if (layout && !layout.unsupported) {
      return layoutMeasure(layout, layoutKids(node, stateCtx));
    }
    let width = null;
    let height = null;
    const consider = (child, childState) => {
      if (child.tag === "Config" || child.tag === "layout"
          || isLayoutClass(child.tag)) return;
      if (child.tag === "skinName") {
        const inline = child.children.find((c) => c.tag === "Skin");
        const states = (inline?.attrs.states ?? "").split(",")
          .map((s) => s.trim()).filter(Boolean);
        for (const c of inline?.children ?? []) {
          consider(c, states[0] ?? childState);
        }
        return;
      }
      const get = (name) => attrFor(child, name, childState);
      const explicit = (name) => {
        const v = get(name);
        return v && !String(v).endsWith("%") ? numOrNull(v) : null;
      };
      const pref = preferredSize(child, childState);
      const x = explicit("left") ?? (get("right") === undefined
        && get("horizontalCenter") === undefined ? numOrNull(get("x")) ?? 0 : null);
      const y = explicit("top") ?? (get("bottom") === undefined
        && get("verticalCenter") === undefined ? numOrNull(get("y")) ?? 0 : null);
      if (x !== null && pref.width !== null) {
        width = Math.max(width ?? 0, x + pref.width);
      }
      if (y !== null && pref.height !== null) {
        height = Math.max(height ?? 0, y + pref.height);
      }
    };
    for (const child of node.children) consider(child, stateCtx);
    return { width, height };
  };

  const visit = (node, ctx) => {
    const { parentSize, offsetX, offsetY, parentVisible, path, depth,
      stateCtx, skinChain = [], layoutRect = null, clip = null } = ctx;
    const get = (name) => attrFor(node, name, stateCtx);
    // skinName 引用皮肤: 先定状态, 尺寸要赶在 layoutNode 前作 intrinsic
    const refName = get("skinName") ?? null;
    let refSkin = null;
    let refStatus = null;
    if (refName) {
      if (!skinFor) refStatus = "unresolved";
      else if (skinChain.includes(refName)) refStatus = "cycle";
      else if (skinChain.length >= maxSkinDepth) refStatus = "depth";
      else {
        refSkin = skinFor(refName) ?? null;
        refStatus = refSkin ? "expanded" : "missing";
      }
    }
    // Image 先解析 source, intrinsic 才能按帧尺寸供 layoutNode
    const sourceInfo = node.tag === "Image" || get("source") !== undefined
      ? resolveOrMark(resIndex, get("source") ?? "")
      : null;
    let intrinsic = intrinsicFor
      ? intrinsicFor(node, sourceInfo?.resolved ?? null) : null;
    const labelInfo = TEXT_TAGS.has(node.tag)
      ? labelMeasureOf(node, stateCtx, measureText) : null;
    if (labelInfo?.measured) {
      intrinsic = {
        width: intrinsic?.width ?? labelInfo.measured.width,
        height: intrinsic?.height ?? labelInfo.measured.height,
      };
    }
    let measured = null;
    if (DATA_TAGS.has(node.tag)
        && (get("width") === undefined || get("height") === undefined)) {
      // List 无显式尺寸按运行时项内容测量; 无数据不测不冒充
      measured = listContentSize(node);
      if (measured) {
        intrinsic = {
          width: intrinsic?.width ?? measured.width,
          height: intrinsic?.height ?? measured.height,
        };
      }
    } else if (node.tag !== "Image" && !TEXT_TAGS.has(node.tag)
        && (get("width") === undefined || get("height") === undefined)
        && node.children.length) {
      measured = measureContent(node, stateCtx);
      intrinsic = {
        width: intrinsic?.width ?? measured.width,
        height: intrinsic?.height ?? measured.height,
      };
    }
    if (refSkin) {
      const design = refSkinDesignFor(node, refSkin);
      intrinsic = {
        width: intrinsic?.width ?? design.width,
        height: intrinsic?.height ?? design.height,
      };
    }
    const rel = layoutNode(node, parentSize, { state: stateCtx, intrinsic });
    // 内联皮肤包装 (skinName/Skin) 是透明容器: 矩形即宿主矩形,
    // 否则子节点居中/百分比以 0 尺寸为父全部错位。
    const transparent = node.tag === "skinName" || node.tag === "Skin";
    // 父容器布局排布覆盖 x/y/锚定 (Egret 布局子节点同)
    const rect = transparent
      ? { x: offsetX, y: offsetY, width: parentSize.width, height: parentSize.height }
      : layoutRect
        ? { x: offsetX + layoutRect.x, y: offsetY + layoutRect.y,
            width: layoutRect.width, height: layoutRect.height }
        : {
          x: offsetX + rel.x, y: offsetY + rel.y,
          width: rel.width, height: rel.height,
        };
    const item = {
      path,
      id: node.attrs.id ?? null,
      ns: node.ns,
      tag: node.tag,
      depth,
      rect,
      visible: transparent ? true : rel.visible,
      effectiveVisible: parentVisible && (transparent || rel.visible),
      sizeKnown: transparent
        ? parentSize.width > 0 && parentSize.height > 0
        : layoutRect ? layoutRect.known : rel.sizeKnown,
      layoutPlaced: layoutRect !== null,
      measured: measured
        ? { width: measured.width !== null && get("width") === undefined,
            height: measured.height !== null && get("height") === undefined }
        : null,
      renderable: !NON_VISUAL.has(node.tag) && !isLayoutClass(node.tag),
      attrs: { ...node.attrs },
      stateAttrs: node.stateAttrs,
      bindings: bindingsOf(node),
      clip,
      transform: {
        scaleX: numOrNull(get("scaleX")),
        scaleY: numOrNull(get("scaleY")),
        rotation: numOrNull(get("rotation")),
        alpha: numOrNull(get("alpha")),
      },
    };
    if (sourceInfo) {
      item.image = sourceInfo;
      const grid = parseScale9Grid(get("scale9Grid"));
      if (grid) item.image.scale9Grid = grid;
    }
    if (labelInfo) {
      item.label = {
        text: labelInfo.style.text,
        size: labelInfo.style.size,
        textColor: get("textColor") ?? null,
        stroke: numOrNull(get("stroke")),
        strokeColor: get("strokeColor") ?? null,
        fontFamily: labelInfo.style.fontFamily,
        textAlign: get("textAlign") ?? null,
        verticalAlign: get("verticalAlign") ?? null,
        bold: labelInfo.style.bold,
        italic: labelInfo.style.italic,
        lineSpacing: labelInfo.style.lineSpacing,
        wordWrap: labelInfo.style.wordWrap,
        measured: labelInfo.measured,
      };
    }
    // Button 与一切带 skinName/label/icon 的控件: 引用与状态底图透出
    if (node.tag === "Button" || get("skinName") !== undefined
        || get("label") !== undefined || get("icon") !== undefined) {
      item.button = {
        skinName: get("skinName") ?? null,
        itemRendererSkinName: get("itemRendererSkinName") ?? null,
        label: get("label") ?? null,
        icon: get("icon") !== undefined
          ? resolveOrMark(resIndex, get("icon")) : null,
        inline: inlineButtonStates(node, resIndex),
      };
    }
    if (refName) {
      item.skinRef = {
        className: refName,
        status: refStatus,
        state: refSkinStateFor(node, refSkin),
        design: refSkinDesignFor(node, refSkin),
      };
    }
    // List/TabBar: 项数/内容尺寸透出 (无数据 itemCount=null)
    const listEntries = DATA_TAGS.has(node.tag)
      ? listDataOf(node, path) : null;
    if (DATA_TAGS.has(node.tag)) {
      const content = listEntries ? listContentSize(node) : null;
      item.list = {
        itemRendererSkinName: get("itemRendererSkinName") ?? null,
        itemCount: listEntries ? listEntries.length : null,
        contentWidth: content?.width ?? null,
        contentHeight: content?.height ?? null,
        virtual: node.tag !== "TabBar", // List 默认 true, TabBar 改 false
      };
    }
    // Scroller: 策略默认 auto, viewport=首个非布局子节点,
    // 滚动偏移 scrollFor 给 (缺省 0)
    let scrollerInfo = null;
    if (node.tag === "Scroller") {
      const viewport = node.children.find((c) => c.tag !== "layout"
        && c.tag !== "Config" && !isLayoutClass(c.tag)) ?? null;
      const scroll = scrollFor ? scrollFor({
        id: node.attrs.id ?? null, tag: node.tag, path,
        attrs: { ...node.attrs },
      }) : null;
      scrollerInfo = {
        scrollPolicyH: get("scrollPolicyH") ?? "auto",
        scrollPolicyV: get("scrollPolicyV") ?? "auto",
        viewportTag: viewport?.tag ?? null,
        viewportId: viewport?.attrs.id ?? null,
        scrollH: numOrNull(scroll?.scrollH) ?? 0,
        scrollV: numOrNull(scroll?.scrollV) ?? 0,
        viewportNode: viewport,
      };
      const { viewportNode, ...pub } = scrollerInfo;
      item.scroller = pub;
    }
    // 容器布局: 按本节点矩形排子节点 (显式尺寸标记供 Tile 折算列数);
    // List 的布局排运行时项 (见下), EXML 子节点只有 layout 本身
    const layout = DATA_TAGS.has(node.tag) ? null : layoutOf(node);
    let arranged = null;
    if (DATA_TAGS.has(node.tag)) {
      item.layout = { ...dataLayoutOf(node),
        placed: listEntries ? listEntries.length : 0 };
    } else if (layout) {
      const explicitDim = (name) => {
        const v = get(name);
        return v !== undefined && !String(v).endsWith("%");
      };
      arranged = arrangeLayout(layout, layoutKids(node, stateCtx), {
        width: rect.width, height: rect.height,
        explicitWidth: explicitDim("width")
          || (get("left") !== undefined && get("right") !== undefined),
        explicitHeight: explicitDim("height")
          || (get("top") !== undefined && get("bottom") !== undefined),
      });
      item.layout = { ...layout, placed: arranged.size };
    }
    items.push(item);

    for (const [idx, child] of node.children.entries()) {
      const seg = child.attrs.id
        ? `${child.tag}#${child.attrs.id}` : `${child.tag}[${idx}]`;
      // 内联皮肤子树: 以宿主矩形为父尺寸, 状态切内联首状态 (up)
      const isInlineSkin = child.tag === "skinName"
        && child.children.some((c) => c.tag === "Skin");
      const inlineStates = isInlineSkin
        ? (child.children.find((c) => c.tag === "Skin").attrs.states ?? "")
          .split(",").map((s) => s.trim()).filter(Boolean)
        : null;
      // Scroller viewport: clip=Scroller 矩形与祖先取交集,
      // 整体按滚动偏移反向平移 (旧 viewport.scrollH/V)
      const isViewport = scrollerInfo?.viewportNode === child;
      let childClip = clip;
      if (isViewport) {
        childClip = clip ? {
          x: Math.max(clip.x, rect.x), y: Math.max(clip.y, rect.y),
          width: Math.max(0, Math.min(clip.x + clip.width,
            rect.x + rect.width) - Math.max(clip.x, rect.x)),
          height: Math.max(0, Math.min(clip.y + clip.height,
            rect.y + rect.height) - Math.max(clip.y, rect.y)),
        } : { ...rect };
      }
      visit(child, {
        parentSize: { width: rect.width, height: rect.height },
        offsetX: rect.x,
        offsetY: rect.y,
        parentVisible: item.effectiveVisible,
        path: `${path}/${seg}`,
        depth: depth + 1,
        stateCtx: inlineStates?.length ? inlineStates[0] : stateCtx,
        skinChain,
        // viewport 矩形强制=Scroller 矩形再按滚动偏移平移
        layoutRect: isViewport ? {
          x: -scrollerInfo.scrollH, y: -scrollerInfo.scrollV,
          width: rect.width, height: rect.height,
          known: item.sizeKnown,
        } : arranged?.get(child) ?? null,
        clip: childClip,
      });
    }
    // skinName 引用皮肤展开: 宿主矩形为父尺寸, 状态切宿主
    // currentState (合法时) 否则引用皮肤 currentState ??
    // 首状态 (up), 路径 @类名 段区分来源
    if (refSkin) {
      const refState = refSkinStateFor(node, refSkin);
      for (const [idx, child] of refSkin.root.children.entries()) {
        const seg = child.attrs.id
          ? `${child.tag}#${child.attrs.id}` : `${child.tag}[${idx}]`;
        visit(child, {
          parentSize: { width: rect.width, height: rect.height },
          offsetX: rect.x,
          offsetY: rect.y,
          parentVisible: item.effectiveVisible,
          path: `${path}@${refName}/${seg}`,
          depth: depth + 1,
          stateCtx: refState,
          skinChain: [...skinChain, refName],
          clip,
        });
      }
    }
    // List/TabBar 运行时项展开: 按布局排布, 项皮肤递归展开
    // (路径 item[i]@类名), 无皮肤/查不到/成环标状态不冒充
    if (listEntries) {
      const kids = listKidsOf(node, listEntries);
      const explicitDim = (name) => {
        const v = get(name);
        return v !== undefined && !String(v).endsWith("%");
      };
      const placed = arrangeLayout(dataLayoutOf(node), kids, {
        width: rect.width, height: rect.height,
        explicitWidth: explicitDim("width")
          || (get("left") !== undefined && get("right") !== undefined),
        explicitHeight: explicitDim("height")
          || (get("top") !== undefined && get("bottom") !== undefined),
      });
      for (const kid of kids) {
        const relRect = placed.get(kid.node)
          ?? { x: 0, y: 0, width: kid.pref.width ?? 0,
               height: kid.pref.height ?? 0, known: false };
        const itemRect = {
          x: rect.x + relRect.x, y: rect.y + relRect.y,
          width: relRect.width, height: relRect.height,
        };
        let status = null;
        if (!kid.skinName) status = "no-renderer";
        else if (!skinFor) status = "unresolved";
        else if (skinChain.includes(kid.skinName)) status = "cycle";
        else if (skinChain.length >= maxSkinDepth) status = "depth";
        else status = kid.refSkin ? "expanded" : "missing";
        const entryItem = {
          path: `${path}/item[${kid.index}]`,
          id: null, ns: node.ns, tag: "ItemRenderer",
          depth: depth + 1, rect: itemRect,
          visible: true, effectiveVisible: item.effectiveVisible,
          sizeKnown: relRect.known, layoutPlaced: true,
          measured: null, renderable: true,
          attrs: {}, stateAttrs: {}, bindings: [], clip,
          transform: { scaleX: null, scaleY: null,
            rotation: null, alpha: null },
          listIndex: kid.index,
          data: kid.entry.data ?? null,
          skinRef: kid.skinName ? {
            className: kid.skinName, status,
            design: kid.refSkin
              ? { width: kid.refSkin.width,
                  height: kid.refSkin.height } : null,
          } : null,
        };
        items.push(entryItem);
        if (status === "expanded" && kid.refSkin) {
          const refState = kid.refSkin.currentState
            ?? kid.refSkin.states[0] ?? null;
          for (const [idx, child] of kid.refSkin.root.children.entries()) {
            const seg = child.attrs.id
              ? `${child.tag}#${child.attrs.id}` : `${child.tag}[${idx}]`;
            visit(child, {
              parentSize: { width: itemRect.width,
                height: itemRect.height },
              offsetX: itemRect.x, offsetY: itemRect.y,
              parentVisible: item.effectiveVisible,
              path: `${entryItem.path}@${kid.skinName}/${seg}`,
              depth: depth + 2, stateCtx: refState,
              skinChain: [...skinChain, kid.skinName], clip,
            });
          }
        }
      }
    }
    return item;
  };

  for (const [idx, child] of skin.root.children.entries()) {
    const seg = child.attrs.id
      ? `${child.tag}#${child.attrs.id}` : `${child.tag}[${idx}]`;
    visit(child, {
      parentSize: design,
      offsetX: 0,
      offsetY: 0,
      parentVisible: true,
      path: seg,
      depth: 0,
      stateCtx: currentState,
    });
  }
  return { className: skin.className, design, state: currentState, items };
}

// 设计尺寸 -> 视口等比缩放 (contain, 居中): 返回缩放与偏移。
export function fitScale(design, viewport) {
  if (!design?.width || !design?.height
      || !viewport?.width || !viewport?.height) {
    return { scale: 0, width: 0, height: 0, offsetX: 0, offsetY: 0 };
  }
  const scale = Math.min(viewport.width / design.width,
    viewport.height / design.height);
  const width = design.width * scale;
  const height = design.height * scale;
  return {
    scale, width, height,
    offsetX: (viewport.width - width) / 2,
    offsetY: (viewport.height - height) / 2,
  };
}

export function scaleRect(rect, fit) {
  return {
    x: fit.offsetX + rect.x * fit.scale,
    y: fit.offsetY + rect.y * fit.scale,
    width: rect.width * fit.scale,
    height: rect.height * fit.scale,
  };
}

// item.clip (设计坐标绝对矩形, Scroller viewport) 换算成元素
// 自身的 CSS clip-path inset: 旧 Egret Scroller 靠 viewport
// scrollRect 裁剪后代, DOM 侧逐元素 inset 等价 (元素矩形即
// item.rect)。无 clip 返回 null; clip 完整覆盖元素也返回 null
// (无需裁剪); 交集为空返回 {fullyClipped:true} 调用方应跳过
// 渲染 (旧客户端该元素在 viewport 外不可见); 部分交集返回
// {fullyClipped:false, inset:{top,right,bottom,left}, css}。
// rect 宽高 <=0 时不裁剪 (尺寸未知元素本就不渲染图)。
export function clipCssFor(item) {
  const clip = item?.clip;
  const rect = item?.rect;
  if (!clip || !rect || !(rect.width > 0) || !(rect.height > 0)) {
    return null;
  }
  const left = Math.max(0, clip.x - rect.x);
  const top = Math.max(0, clip.y - rect.y);
  const right = Math.max(0, rect.x + rect.width - (clip.x + clip.width));
  const bottom = Math.max(0,
    rect.y + rect.height - (clip.y + clip.height));
  if (left + right >= rect.width || top + bottom >= rect.height) {
    return { fullyClipped: true, inset: { top, right, bottom, left },
      css: null };
  }
  if (left === 0 && top === 0 && right === 0 && bottom === 0) return null;
  return { fullyClipped: false, inset: { top, right, bottom, left },
    css: `inset(${top}px ${right}px ${bottom}px ${left}px)` };
}

// 绘制清单统计 (本地核对工具与状态栏共用)。
export function summarizeDrawList(list) {
  const byTag = {};
  let images = 0, sourceHit = 0, sourceMissing = 0, sourceEmpty = 0;
  let sizeUnknown = 0, invisible = 0, outOfBounds = 0, bindings = 0;
  let measured = 0;
  let layoutContainers = 0, layoutPlaced = 0;
  let scale9 = 0, scale9Invalid = 0;
  let labels = 0, labelMeasured = 0, labelEstimated = 0;
  let labelUnknown = 0;
  let lists = 0, listItems = 0, listsNoData = 0;
  let scrollers = 0, clipped = 0, clippedPartial = 0, clippedFully = 0;
  let buttons = 0, inlineButtons = 0, skinRefs = 0;
  let skinExpanded = 0, skinMissing = 0, skinCycle = 0, skinUnresolved = 0;
  const { width: dw, height: dh } = list.design;
  for (const item of list.items) {
    byTag[item.tag] = (byTag[item.tag] ?? 0) + 1;
    if (!item.sizeKnown) sizeUnknown++;
    if (item.measured?.width || item.measured?.height) measured++;
    if (item.layout) layoutContainers++;
    if (item.layoutPlaced) layoutPlaced++;
    if (item.list) {
      lists++;
      if (item.list.itemCount === null) listsNoData++;
      else listItems += item.list.itemCount;
    }
    if (item.scroller) scrollers++;
    if (item.clip) {
      clipped++;
      const c = clipCssFor(item);
      if (c?.fullyClipped) clippedFully++;
      else if (c) clippedPartial++;
    }
    if (!item.effectiveVisible) invisible++;
    bindings += item.bindings.length;
    const r = item.rect;
    if (r.x < 0 || r.y < 0 || r.x + r.width > dw || r.y + r.height > dh) {
      outOfBounds++;
    }
    if (item.image?.scale9Grid) {
      if (item.image.scale9Grid.valid) scale9++;
      else scale9Invalid++;
    }
    if (item.tag === "Image") {
      images++;
      if (item.image.sourceEmpty) sourceEmpty++;
      else if (item.image.missing) sourceMissing++;
      else if (item.image.resolved) sourceHit++;
    }
    if (item.label) {
      labels++;
      if (item.label.measured?.width !== null
          && item.label.measured?.width !== undefined) {
        labelMeasured++;
        if (item.label.measured.estimated) labelEstimated++;
      } else labelUnknown++;
    }
    if (item.button) {
      if (item.tag === "Button") buttons++;
      if (item.button.inline) inlineButtons++;
      if (item.button.skinName) skinRefs++;
    }
    if (item.skinRef) {
      if (item.skinRef.status === "expanded") skinExpanded++;
      else if (item.skinRef.status === "missing") skinMissing++;
      else if (item.skinRef.status === "cycle" || item.skinRef.status === "depth") skinCycle++;
      else skinUnresolved++;
    }
  }
  return {
    nodes: list.items.length, byTag, images,
    sourceHit, sourceMissing, sourceEmpty,
    sizeUnknown, measured, layoutContainers, layoutPlaced,
    lists, listItems, listsNoData, scrollers, clipped,
    clippedPartial, clippedFully,
    scale9, scale9Invalid,
    labels, labelMeasured, labelEstimated, labelUnknown,
    invisible, outOfBounds, bindings,
    buttons, inlineButtons, skinRefs,
    skinExpanded, skinMissing, skinCycle, skinUnresolved,
  };
}
