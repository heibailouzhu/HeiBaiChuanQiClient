// EXML 皮肤引擎地基 (2026-12-26, 1:1 界面重写第一步): 解析旧客户端
// EUI 皮肤 (resource/eui_skins/**/*.exml, 共 615 个) 为节点树, 按
// Egret EUI 布局语义求矩形, 并把 source 资源名解析到 default.res.json
// 的图集 subkey / 直图。皮肤与资源本体不入仓 (公开仓), 调用方按
// assetBase 加载; 本层只吃文本与 JSON。
//
// 证据 (本地真实文件核对, 2026-12-26):
// - 主界面 = MainBottomSkin (1920x1076 设计尺寸, MainBottomView
//   left/right/top/bottom 全 0 全屏锚定) + MainTopLeftSkin (321x152,
//   摇杆/宠物状态) + MainRightSkin (300x500 占位标签)。MainBottom
//   节点: Group 95 / Image 85 / Label 34 / Button 18 / List 6 /
//   ProgressBar 3 等, 66 个 source 名全部命中 default.res.json
//   图集 subkey (72 图集共 4398 key, 无重名); MainTopLeft 的
//   m_yaogan_* 6 个摇杆图在 default/phone 两份 res.json 都不存在
//   (资源缺失, 与技能图标缺失同类, 解析返回 null 不猜替代图)。
// - EXML 怪癖: 状态后缀属性 (visible.nStand / source.down /
//   scaleX.down), 嵌套 <e:skinName><e:Skin> 内联皮肤,
//   <e:layout> 子元素, app: 命名空间自定义组件 (MainButton3 等),
//   注释与 &lt;/&gt; 实体。615 个皮肤无 CDATA。
//
// 布局语义 (Egret EUI): x/y 与 left/right/top/bottom/
// horizontalCenter/verticalCenter 互斥定位 (left+right 同时给则
// 拉伸宽度), width/height 可为百分比 (相对父尺寸), anchorOffsetX/Y
// 从定位点扣除。未给尺寸时用 intrinsic (图片自然尺寸, 调用方供),
// 仍未知则 0 并标 sizeKnown=false, 不冒充已定尺寸。

const ENTITIES = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
const decodeEntities = (s) =>
  s.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (m, body) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X"
        ? parseInt(body.slice(2), 16)
        : parseInt(body.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return ENTITIES[body] ?? m;
  });

// 极小 XML 解析: 元素/属性/自闭合/注释/声明/文本。坏输入抛错带偏移,
// 不静默吞 (皮肤是布局事实源, 解析错必须显形)。
export function parseXml(text) {
  if (typeof text !== "string") throw new Error("EXML 输入须为文本");
  let i = 0;
  const n = text.length;
  const fail = (msg) => { throw new Error(`EXML 解析失败 @${i}: ${msg}`); };
  const skipMisc = () => {
    for (;;) {
      while (i < n && /\s/.test(text[i])) i++;
      if (text.startsWith("<?", i)) {
        const end = text.indexOf("?>", i);
        if (end < 0) fail("处理指令未闭合");
        i = end + 2;
      } else if (text.startsWith("<!--", i)) {
        const end = text.indexOf("-->", i);
        if (end < 0) fail("注释未闭合");
        i = end + 3;
      } else if (text.startsWith("<!", i)) {
        const end = text.indexOf(">", i);
        if (end < 0) fail("声明未闭合");
        i = end + 1;
      } else return;
    }
  };
  const parseElement = () => {
    // text[i] === '<', 且不是 </ <!
    i++;
    const nameStart = i;
    while (i < n && /[A-Za-z0-9_.:-]/.test(text[i])) i++;
    const rawTag = text.slice(nameStart, i);
    if (!rawTag) fail("缺标签名");
    const colon = rawTag.indexOf(":");
    const node = {
      ns: colon >= 0 ? rawTag.slice(0, colon) : "",
      tag: colon >= 0 ? rawTag.slice(colon + 1) : rawTag,
      attrs: {},
      stateAttrs: {},
      children: [],
      text: "",
    };
    for (;;) {
      while (i < n && /\s/.test(text[i])) i++;
      if (text.startsWith("/>", i)) { i += 2; return node; }
      if (text[i] === ">") { i++; break; }
      if (i >= n) fail(`<${rawTag}> 未闭合`);
      const aStart = i;
      while (i < n && /[A-Za-z0-9_.:-]/.test(text[i])) i++;
      const attrName = text.slice(aStart, i);
      if (!attrName) fail(`<${rawTag}> 属性名缺失`);
      while (i < n && /\s/.test(text[i])) i++;
      let value = "";
      if (text[i] === "=") {
        i++;
        while (i < n && /\s/.test(text[i])) i++;
        const quote = text[i];
        if (quote !== '"' && quote !== "'") fail(`属性 ${attrName} 缺引号`);
        const vEnd = text.indexOf(quote, i + 1);
        if (vEnd < 0) fail(`属性 ${attrName} 未闭合`);
        value = decodeEntities(text.slice(i + 1, vEnd));
        i = vEnd + 1;
      }
      // 状态后缀: visible.nStand / source.down; xmlns 声明丢弃
      if (attrName === "xmlns" || attrName.startsWith("xmlns:")) continue;
      const dot = attrName.indexOf(".");
      if (dot > 0) {
        const state = attrName.slice(dot + 1);
        (node.stateAttrs[state] ??= {})[attrName.slice(0, dot)] = value;
      } else {
        node.attrs[attrName] = value;
      }
    }
    for (;;) {
      if (i >= n) fail(`<${rawTag}> 缺结束标签`);
      if (text.startsWith("</", i)) {
        const end = text.indexOf(">", i);
        if (end < 0) fail("结束标签未闭合");
        const closeTag = text.slice(i + 2, end).trim();
        if (closeTag !== rawTag) fail(`结束标签 ${closeTag} 与 ${rawTag} 不配`);
        i = end + 1;
        node.text = node.text.trim();
        return node;
      }
      if (text.startsWith("<!--", i) || text.startsWith("<?", i)
          || text.startsWith("<!", i)) { skipMisc(); continue; }
      if (text[i] === "<") { node.children.push(parseElement()); continue; }
      const next = text.indexOf("<", i);
      node.text += decodeEntities(text.slice(i, next < 0 ? n : next));
      i = next < 0 ? n : next;
    }
  };
  skipMisc();
  if (text[i] !== "<" || text.startsWith("</", i)) fail("缺根元素");
  const root = parseElement();
  skipMisc();
  if (i < n) fail("根元素后有多余内容");
  return root;
}

const num = (v) => {
  if (v === undefined || v === null || v === "") return null;
  const x = Number(v);
  return Number.isFinite(x) ? x : null;
};

// 解析一份皮肤 EXML -> {className,width,height,states,currentState,root}
// root 即 <e:Skin> 节点, children 为顶层控件 (含 w:Config 等非控件,
// 调用方按 tag 过滤; 本层不丢节点, 保持与源文件一一对应)。
export function parseExmlSkin(text) {
  const root = parseXml(text);
  if (root.tag !== "Skin") throw new Error(`EXML 根元素应为 Skin, 实为 ${root.tag}`);
  return {
    className: root.attrs.class ?? "",
    width: num(root.attrs.width),
    height: num(root.attrs.height),
    states: (root.attrs.states ?? "").split(",").map((s) => s.trim()).filter(Boolean),
    currentState: root.attrs.currentState ?? null,
    root,
  };
}

// 取属性: 状态专属值优先, 否则基础值, 否则 undefined。
export function attrFor(node, name, state) {
  if (state && node.stateAttrs[state]
      && Object.prototype.hasOwnProperty.call(node.stateAttrs[state], name)) {
    return node.stateAttrs[state][name];
  }
  return node.attrs[name];
}

export function walkNodes(node, fn, depth = 0) {
  fn(node, depth);
  for (const child of node.children) walkNodes(child, fn, depth + 1);
}

export function findById(root, id) {
  let hit = null;
  walkNodes(root, (node) => { if (!hit && node.attrs.id === id) hit = node; });
  return hit;
}

// 收集全部 source 资源名 (含状态变体), 去重保序, 空串跳过。
export function collectSources(root) {
  const seen = new Set();
  const out = [];
  walkNodes(root, (node) => {
    const values = [node.attrs.source,
      ...Object.values(node.stateAttrs).map((a) => a.source)];
    for (const v of values) {
      if (v && !seen.has(v)) { seen.add(v); out.push(v); }
    }
  });
  return out;
}

// 收集皮肤引用: skinName / itemRendererSkinName 属性指向的皮肤类名
// (内联 <e:skinName> 子元素不算引用, 它是嵌套皮肤本体)。
export function collectSkinRefs(root) {
  const seen = new Set();
  const out = [];
  walkNodes(root, (node) => {
    for (const key of ["skinName", "itemRendererSkinName"]) {
      const v = node.attrs[key];
      if (v && !seen.has(v)) { seen.add(v); out.push(v); }
    }
  });
  return out;
}

const dim = (v, parent) => {
  if (v === undefined || v === null || v === "") return null;
  if (typeof v === "string" && v.endsWith("%")) {
    const p = Number(v.slice(0, -1));
    return Number.isFinite(p) && parent !== null ? (parent * p) / 100 : null;
  }
  return num(v);
};

// 按 EUI 语义求节点在父容器内的矩形。
// parent: {width,height}; intrinsic: {width,height}|null 图片自然尺寸;
// state: 当前皮肤状态 (影响 visible/x/y 等状态属性)。
// 返回 {x,y,width,height,visible,sizeKnown}。
export function layoutNode(node, parent, { state = null, intrinsic = null } = {}) {
  const get = (name) => attrFor(node, name, state);
  const pw = parent?.width ?? null;
  const ph = parent?.height ?? null;
  let width = dim(get("width"), pw);
  let height = dim(get("height"), ph);
  const left = num(get("left"));
  const right = num(get("right"));
  const top = num(get("top"));
  const bottom = num(get("bottom"));
  const hCenter = num(get("horizontalCenter"));
  const vCenter = num(get("verticalCenter"));
  if (width === null && left !== null && right !== null && pw !== null) {
    width = pw - left - right;
  }
  if (height === null && top !== null && bottom !== null && ph !== null) {
    height = ph - top - bottom;
  }
  let sizeKnown = width !== null && height !== null;
  if (width === null) width = intrinsic?.width ?? 0;
  if (height === null) height = intrinsic?.height ?? 0;
  if (intrinsic && (dim(get("width"), pw) !== null || intrinsic.width != null)
      && (dim(get("height"), ph) !== null || intrinsic.height != null)) {
    sizeKnown = true;
  }
  let x;
  if (left !== null) x = left;
  else if (right !== null && pw !== null) x = pw - right - width;
  else if (hCenter !== null && pw !== null) x = (pw - width) / 2 + hCenter;
  else x = num(get("x")) ?? 0;
  let y;
  if (top !== null) y = top;
  else if (bottom !== null && ph !== null) y = ph - bottom - height;
  else if (vCenter !== null && ph !== null) y = (ph - height) / 2 + vCenter;
  else y = num(get("y")) ?? 0;
  x -= num(get("anchorOffsetX")) ?? 0;
  y -= num(get("anchorOffsetY")) ?? 0;
  const visibleRaw = get("visible");
  return {
    x, y, width, height,
    visible: visibleRaw === undefined ? true : visibleRaw !== "false",
    sizeKnown,
  };
}

// default.res.json -> 资源名索引: 图集 subkey 与直图同名空间
// (实测 4398 key 无重名; 若将来重名, 先登记者胜并记 duplicates)。
export function parseResIndex(resJson) {
  if (!resJson || !Array.isArray(resJson.resources)) {
    throw new Error("res.json 缺 resources 数组");
  }
  const index = new Map();
  const sheets = new Map();
  const duplicates = [];
  const put = (name, entry) => {
    if (!name) return;
    if (index.has(name)) { duplicates.push(name); return; }
    index.set(name, entry);
  };
  for (const r of resJson.resources) {
    if (r.type === "sheet") {
      const frames = new Set();
      for (const key of (r.subkeys ?? "").split(",")) {
        const frame = key.trim();
        if (!frame) continue;
        frames.add(frame);
        put(frame, { kind: "sheet", sheet: r.name, url: r.url, frame });
      }
      sheets.set(r.name, { url: r.url, frames });
    } else {
      put(r.name, { kind: "image", url: r.url, type: r.type });
    }
  }
  return { index, sheets, duplicates };
}

// source 名 -> 资源条目; 缺失返回 null (旧客户端同样无图, 不猜)。
// 两种写法: 裸帧名 (m_m_lock_bg) 与图集限定名 (boss_json.boss_hp_1,
// 实测 615 皮肤 1094 个 source 名里点号形占大半缺失项, 限定后全命中)。
export function resolveSource(resIndex, source) {
  if (!source) return null;
  const direct = resIndex.index.get(source);
  if (direct) return direct;
  const dot = source.indexOf(".");
  if (dot > 0) {
    const sheet = resIndex.sheets.get(source.slice(0, dot));
    const frame = source.slice(dot + 1);
    if (sheet && sheet.frames.has(frame)) {
      return { kind: "sheet", sheet: source.slice(0, dot), url: sheet.url, frame };
    }
  }
  return null;
}
