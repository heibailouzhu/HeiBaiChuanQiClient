// 图标资源解析层 (离线, 不连服务器): 配置表透出的图标资源名
// (config_tables.mjs 的 iconName / qualityBg) -> Egret 图集子纹理
// -> DOM CSS background / 帧矩形, 供背包面板与 HUD 技能栏渲染
// 真实图标。图集本体不入仓 (公开仓), 调用方按 assetBase 加载。
//
// 证据 (本地真实资源核对, 2026-12-24):
// - 物品图标与品质底在 resource_Publish/assets/image/public/
//   itemIcon.json (default.res.json 登记 itemIcon_json, type=sheet,
//   subkeys 含全部子纹理名): StdItems 772 个不同 icon 值全部命中
//   图集帧 (1090 帧), quality_0..quality_6 齐全 (配置 showQuality
//   实际 0..5), 另有 yan_* / equipd_* / quality_jipin 等同图集。
// - 技能图标在 resource_Publish/assets/main/main.json
//   (default.res.json 登记 main_json, url 带 ?v=1): SkillsLevelConf
//   57 个 skillName 命中 51 个; skillicon_ds6/ds11、fs1/fs7/fs8/fs12
//   共 6 个在全部图集里都不存在 (资源本身缺失, 旧客户端同样无图),
//   本层对缺失返回 null, 渲染层回退文本占位, 不猜替代图。
// - Egret sheet JSON 形状 {file, frames:{名:{x,y,w,h,offX,offY,
//   sourceW,sourceH}}}: w/h 是裁剪后尺寸, offX/offY 是原图
//   (sourceW x sourceH) 内的偏移。sheet JSON 不带整图尺寸,
//   CSS background-size 必须由调用方提供图片自然尺寸。
import { scale9Slices } from "./skin_view.mjs";

export const ICON_ATLAS_PATHS = {
  item: {
    json: "resource_Publish/assets/image/public/itemIcon.json",
    // png 名取 sheet.file (itemIcon.png), 与 json 同目录
  },
  skill: {
    json: "resource_Publish/assets/main/main.json",
  },
};

// 解析 Egret sheet JSON -> {file, frames:Map}。坏帧跳过不崩
// (资源漂移时渲染层降级为占位), 顶层形状不对直接抛错。
export function parseEgretSheet(json) {
  if (!json || typeof json !== "object" || !json.frames
      || typeof json.frames !== "object") {
    throw new Error("Egret sheet JSON 缺 frames");
  }
  const frames = new Map();
  for (const [name, f] of Object.entries(json.frames)) {
    if (!f || ![f.x, f.y, f.w, f.h].every(Number.isFinite)) continue;
    frames.set(name, {
      name,
      x: f.x, y: f.y, w: f.w, h: f.h,
      offX: f.offX ?? 0, offY: f.offY ?? 0,
      sourceW: f.sourceW ?? f.w, sourceH: f.sourceH ?? f.h,
    });
  }
  return { file: json.file ?? "", frames };
}

const px = (n) => `${Math.round(n * 100) / 100}px`;

// 单张图集: sheet + 图片 URL + 自然尺寸 -> 帧查询与 CSS 背景层。
export class IconAtlas {
  constructor(sheetJson, { imageUrl, imageSize } = {}) {
    const { file, frames } = parseEgretSheet(sheetJson);
    this.file = file;
    this.frames = frames;
    this.imageUrl = imageUrl ?? "";
    this.imageSize = imageSize ?? null; // {w,h} 自然尺寸, CSS 必需
  }

  get size() { return this.frames.size; }
  has(name) { return !!name && this.frames.has(String(name)); }
  frame(name) { return this.frames.get(String(name)) ?? null; }

  // 帧 -> CSS background 一层 (供多层 background 拼接):
  // displaySize 为目标格边长 px, 按 sourceW/sourceH 分轴缩放
  // 填满格子, 裁剪偏移 offX/offY 一并折算。缺帧/缺自然尺寸
  // 返回 null, 调用方回退文本占位。
  cssLayer(name, displaySize) {
    return this.cssLayerRect(name, displaySize, displaySize);
  }

  // 矩形版 (皮肤 Image 矩形宽高不等时用, 2026-12-26 皮肤渲染层):
  // 分轴缩放把帧原图 (sourceW x sourceH) 填满目标矩形。
  // 带 scale9Grid 的 Image 改走 cssScale9Layers 九切片。
  cssLayerRect(name, displayW, displayH) {
    const f = this.frame(name);
    if (!f || !this.imageUrl || !this.imageSize?.w || !this.imageSize?.h
        || !(displayW > 0) || !(displayH > 0) || !f.sourceW || !f.sourceH) return null;
    const sx = displayW / f.sourceW;
    const sy = displayH / f.sourceH;
    return {
      name: f.name,
      // 单引号: 调用方把整串嵌进 style="..." 属性,
      // 双引号会截断属性致图标空白 (2026-12-25 live 实测)
      image: `url('${this.imageUrl.replace(/'/g, "%27")}')`,
      size: `${px(this.imageSize.w * sx)} ${px(this.imageSize.h * sy)}`,
      position: `${px(-(f.x - f.offX) * sx)} ${px(-(f.y - f.offY) * sy)}`,
      frame: f,
    };
  }
  // 九宫格版 (2026-12-26): grid 为 parseScale9Grid 结果, 按
  // skin_view.scale9Slices (旧 Egret 公式) 把帧切九片, 每片
  // 返回子矩形 {dx,dy,dw,dh} (相对目标矩形) + 该片 CSS 背景
  // (整图集按片缩放比放大, position 对准片源区)。调用方逐片
  // 建子元素定位, CSS 单层背景无法裁到子矩形。目标过小回退
  // 整图拉伸时 fallback=true 单片。缺帧/缺自然尺寸/grid 无效
  // 返回 null, 调用方回退 cssLayerRect 整图拉伸并显形。
  cssScale9Layers(name, displayW, displayH, grid) {
    const f = this.frame(name);
    if (!f || !this.imageUrl || !this.imageSize?.w || !this.imageSize?.h) {
      return null;
    }
    const cut = scale9Slices(grid, f,
      { width: displayW, height: displayH });
    if (!cut) return null;
    const image = `url('${this.imageUrl.replace(/'/g, "%27")}')`;
    return {
      fallback: cut.fallback,
      layers: cut.slices.map((sl) => {
        const sx = sl.dw / sl.sw;
        const sy = sl.dh / sl.sh;
        return {
          dx: sl.dx, dy: sl.dy, dw: sl.dw, dh: sl.dh,
          image,
          size: `${px(this.imageSize.w * sx)} ${px(this.imageSize.h * sy)}`,
          position: `${px(-(f.x + sl.sx) * sx)} ${px(-(f.y + sl.sy) * sy)}`,
        };
      }),
    };
  }
}

// 多层 CSS background 拼接 (layers[0] 在最上层):
// 返回可直接赋给 style.backgroundImage/Size/Position 的三元组,
// 无可用层返回 null。
export function cssBackground(layers) {
  const usable = (layers ?? []).filter(Boolean);
  if (!usable.length) return null;
  return {
    backgroundImage: usable.map((l) => l.image).join(", "),
    backgroundSize: usable.map((l) => l.size).join(", "),
    backgroundPosition: usable.map((l) => l.position).join(", "),
    backgroundRepeat: "no-repeat",
  };
}

// 图标解析器: item 图集管物品图标+品质底, skill 图集管技能图标。
// 任一图集未加载 (null) 时对应查询返回 null, 不崩。
export class IconResolver {
  constructor({ item = null, skill = null } = {}) {
    this.item = item;
    this.skill = skill;
  }

  get loaded() { return !!(this.item || this.skill); }
  counts() {
    return { itemFrames: this.item?.size ?? 0,
             skillFrames: this.skill?.size ?? 0 };
  }

  itemFrame(iconName) { return this.item?.frame(iconName) ?? null; }
  skillFrame(iconName) { return this.skill?.frame(iconName) ?? null; }
  // quality 取配置 showQuality (0..5); 图集有 quality_0..6,
  // 越界/缺失返回 null 不钳制冒充。
  qualityFrame(quality) {
    return this.item?.frame(`quality_${quality}`) ?? null;
  }

  // 背包格背景: 物品图标在上、品质底在下 (旧客户端 ItemBase
  // 同序: quality 底 + icon 图)。只有一层可用也返回该层。
  bagCellBackground(cell, displaySize) {
    if (!cell || cell.empty) return null;
    return cssBackground([
      this.item?.cssLayer(cell.iconName, displaySize),
      this.item?.cssLayer(cell.qualityBg, displaySize),
    ]);
  }

  skillSlotBackground(slot, displaySize) {
    if (!slot || slot.empty) return null;
    return cssBackground([this.skill?.cssLayer(slot.iconName, displaySize)]);
  }
}

// 按 assetBase 加载两张图集。fetchImpl / imageSizeFor 可注入
// (浏览器默认 fetch + Image 自然尺寸; 测试注入合成实现)。
// 单张失败不拖垮另一张: 返回 {resolver, errors:{item?,skill?}}。
export async function loadIconAtlases({
  assetUrl, fetchImpl = (...a) => fetch(...a),
  imageSizeFor = defaultImageSizeFor,
} = {}) {
  const errors = {};
  const loadOne = async (key) => {
    const jsonUrl = assetUrl(ICON_ATLAS_PATHS[key].json);
    const res = await fetchImpl(jsonUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status} ${ICON_ATLAS_PATHS[key].json}`);
    const sheet = await res.json();
    const { file } = parseEgretSheet(sheet);
    if (!file) throw new Error(`${ICON_ATLAS_PATHS[key].json} 缺 file`);
    const imageUrl = new URL(file, jsonUrl).href;
    const imageSize = await imageSizeFor(imageUrl);
    return new IconAtlas(sheet, { imageUrl, imageSize });
  };
  const [item, skill] = await Promise.all(["item", "skill"].map(
    (key) => loadOne(key).catch((e) => { errors[key] = e.message; return null; })));
  return { resolver: new IconResolver({ item, skill }), errors };
}

function defaultImageSizeFor(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => reject(new Error(`图标图集图片加载失败 ${url}`));
    img.src = url;
  });
}
