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
import { attrFor, layoutNode, resolveSource } from "./exml.mjs";

const NON_VISUAL = new Set(["Config", "layout", "skinName", "Skin"]);
const isLayoutClass = (tag) => tag.endsWith("Layout");

const numOrNull = (v) => {
  if (v === undefined || v === null || v === "") return null;
  const x = Number(v);
  return Number.isFinite(x) ? x : null;
};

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

  // EUI 容器自动测量: 子内容范围 (x/y 定位子节点的最大右/下缘)。
  // right/bottom/horizontalCenter 锚定的子节点位置依赖父尺寸,
  // 测量时跳过该维; Label/引用皮肤尺寸未知同样跳过 (可能低估,
  // 靠 measured 标记显形)。返回 {width,height} 可为 null。
  const measureContent = (node, stateCtx) => {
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
      if (cw === null || ch === null) {
        const sub = measureContent(child, childState);
        if (cw === null) cw = sub.width;
        if (ch === null) ch = sub.height;
      }
      const x = explicit("left") ?? (get("right") === undefined
        && get("horizontalCenter") === undefined ? numOrNull(get("x")) ?? 0 : null);
      const y = explicit("top") ?? (get("bottom") === undefined
        && get("verticalCenter") === undefined ? numOrNull(get("y")) ?? 0 : null);
      if (x !== null && cw !== null) width = Math.max(width ?? 0, x + cw);
      if (y !== null && ch !== null) height = Math.max(height ?? 0, y + ch);
    };
    for (const child of node.children) consider(child, stateCtx);
    return { width, height };
  };

  const visit = (node, ctx) => {
    const { parentSize, offsetX, offsetY, parentVisible, path, depth,
      stateCtx, skinChain = [] } = ctx;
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
    const rect = transparent
      ? { x: offsetX, y: offsetY, width: parentSize.width, height: parentSize.height }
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
        ? parentSize.width > 0 && parentSize.height > 0 : rel.sizeKnown,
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
    if (sourceInfo) item.image = sourceInfo;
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
  let buttons = 0, inlineButtons = 0, skinRefs = 0;
  let skinExpanded = 0, skinMissing = 0, skinCycle = 0, skinUnresolved = 0;
  const { width: dw, height: dh } = list.design;
  for (const item of list.items) {
    byTag[item.tag] = (byTag[item.tag] ?? 0) + 1;
    if (!item.sizeKnown) sizeUnknown++;
    if (item.measured?.width || item.measured?.height) measured++;
    if (!item.effectiveVisible) invisible++;
    bindings += item.bindings.length;
    const r = item.rect;
    if (r.x < 0 || r.y < 0 || r.x + r.width > dw || r.y + r.height > dh) {
      outOfBounds++;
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
    sizeUnknown, measured, invisible, outOfBounds, bindings,
    buttons, inlineButtons, skinRefs,
    skinExpanded, skinMissing, skinCycle, skinUnresolved,
  };
}
