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
//   规则同内联 (宿主矩形为父尺寸, 状态切引用皮肤 currentState ??
//   首状态, 路径加 @类名 段); 宿主无显式尺寸时取引用皮肤设计尺寸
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
//   item.measured 标明哪一维是测出来的; Label 文本尺寸与
//   skinName 引用皮肤的尺寸本步不估, 仍 sizeKnown=false。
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
//   List 的运行时项不在 EXML 里, 无子节点时排布为空不猜。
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
import { attrFor, layoutNode, resolveSource } from "./exml.mjs";

const NON_VISUAL = new Set(["Config", "layout", "skinName", "Skin"]);
const isLayoutClass = (tag) => tag.endsWith("Layout");

const numOrNull = (v) => {
  if (v === undefined || v === null || v === "") return null;
  const x = Number(v);
  return Number.isFinite(x) ? x : null;
};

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
// maxSkinDepth 引用展开深度上限 (防成环/异常嵌套)。
export function buildDrawList(skin, {
  state, resIndex = null, intrinsicFor = null,
  skinFor = null, maxSkinDepth = 8,
} = {}) {
  const design = { width: skin.width ?? 0, height: skin.height ?? 0 };
  const currentState = state ?? skin.currentState ?? skin.states[0] ?? null;
  const items = [];

  // 子节点 preferred 尺寸 (Egret getPreferredBounds 口径的近似):
  // 显式 width/height > 图片 intrinsic > skinName 引用皮肤设计
  // 尺寸 > 子内容测量。百分比尺寸返回 null 并在 percent 透出
  // (布局 flex 用); Label 文本不估。任一维未知为 null。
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
      const ref = skinFor(get("skinName"));
      if (cw === null) cw = ref?.width ?? null;
      if (ch === null) ch = ref?.height ?? null;
    }
    if ((cw === null || ch === null) && child.tag !== "Label"
        && child.children.length) {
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
  // 锚定的子节点位置依赖父尺寸, 测量时跳过该维; Label/引用
  // 皮肤尺寸未知同样跳过 (可能低估, 靠 measured 标记显形)。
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
      stateCtx, skinChain = [], layoutRect = null } = ctx;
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
    let measured = null;
    if (node.tag !== "Image" && node.tag !== "Label"
        && (get("width") === undefined || get("height") === undefined)
        && node.children.length) {
      measured = measureContent(node, stateCtx);
      intrinsic = {
        width: intrinsic?.width ?? measured.width,
        height: intrinsic?.height ?? measured.height,
      };
    }
    if (refSkin) {
      intrinsic = {
        width: intrinsic?.width ?? refSkin.width,
        height: intrinsic?.height ?? refSkin.height,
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
    if (node.tag === "Label") {
      item.label = {
        text: get("text") ?? node.text ?? "",
        size: numOrNull(get("size")),
        textColor: get("textColor") ?? null,
        stroke: numOrNull(get("stroke")),
        strokeColor: get("strokeColor") ?? null,
        fontFamily: get("fontFamily") ?? null,
        textAlign: get("textAlign") ?? null,
        verticalAlign: get("verticalAlign") ?? null,
        bold: get("bold") === "true",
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
        design: refSkin
          ? { width: refSkin.width, height: refSkin.height } : null,
      };
    }
    // 容器布局: 按本节点矩形排子节点 (显式尺寸标记供 Tile 折算列数)
    const layout = layoutOf(node);
    let arranged = null;
    if (layout) {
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
      visit(child, {
        parentSize: { width: rect.width, height: rect.height },
        offsetX: rect.x,
        offsetY: rect.y,
        parentVisible: item.effectiveVisible,
        path: `${path}/${seg}`,
        depth: depth + 1,
        stateCtx: inlineStates?.length ? inlineStates[0] : stateCtx,
        skinChain,
        layoutRect: arranged?.get(child) ?? null,
      });
    }
    // skinName 引用皮肤展开: 宿主矩形为父尺寸, 状态切引用皮肤
    // currentState ?? 首状态 (up), 路径 @类名 段区分来源
    if (refSkin) {
      const refState = refSkin.currentState ?? refSkin.states[0] ?? null;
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
        });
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

// 绘制清单统计 (本地核对工具与状态栏共用)。
export function summarizeDrawList(list) {
  const byTag = {};
  let images = 0, sourceHit = 0, sourceMissing = 0, sourceEmpty = 0;
  let sizeUnknown = 0, invisible = 0, outOfBounds = 0, bindings = 0;
  let measured = 0;
  let layoutContainers = 0, layoutPlaced = 0;
  let scale9 = 0, scale9Invalid = 0;
  let buttons = 0, inlineButtons = 0, skinRefs = 0;
  let skinExpanded = 0, skinMissing = 0, skinCycle = 0, skinUnresolved = 0;
  const { width: dw, height: dh } = list.design;
  for (const item of list.items) {
    byTag[item.tag] = (byTag[item.tag] ?? 0) + 1;
    if (!item.sizeKnown) sizeUnknown++;
    if (item.measured?.width || item.measured?.height) measured++;
    if (item.layout) layoutContainers++;
    if (item.layoutPlaced) layoutPlaced++;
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
    scale9, scale9Invalid,
    invisible, outOfBounds, bindings,
    buttons, inlineButtons, skinRefs,
    skinExpanded, skinMissing, skinCycle, skinUnresolved,
  };
}
