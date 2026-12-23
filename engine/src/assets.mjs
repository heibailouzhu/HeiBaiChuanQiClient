// 资源管线第一步:Egret 资源格式 -> PixiJS 可直接加载的格式(纯函数,无依赖)。
//
// 精灵图:Egret MovieClip JSON 形如
//   { mc: { <动作名>: { frameRate, frames: [{res, x, y}] } },
//     res: { <res哈希>: {x, y, w, h} } }        // res 是图集内矩形
// frames[].x/y 是该帧相对注册点(角色脚下原点)的偏移,通常为负。
// 转成 PixiJS/TexturePacker JSON-hash spritesheet:
//   frames 的 anchor = (-x/w, -y/h),使精灵以注册点为锚点定位,
//   animations 按动作名列帧序;frameRate 进 meta.frameRates(Pixi 动画不带帧率)。
// 同一 res 被多动作/多帧复用时各自生成帧条目(偏移不同,不能合并)。
//
// 地图瓦片:map/<地图>/image/{行}_{列}.jpg,256x256。
// 行列方向由 small.jpg 宽高比实证(2026-12-23,D001:50 行 x 75 列,
// small 638x425,比值 1.50 与 75/50 一致;若反读则为 0.67,不符)。

export function egretToPixiSpritesheet(mcJson, { image, imageSize = null } = {}) {
  if (!mcJson || typeof mcJson !== "object" || !mcJson.mc || !mcJson.res) {
    throw new Error("not an Egret MovieClip JSON: missing mc/res");
  }
  const frames = {};
  const animations = {};
  const frameRates = {};
  const missing = [];
  for (const [action, clip] of Object.entries(mcJson.mc)) {
    frameRates[action] = clip.frameRate ?? null;
    animations[action] = (clip.frames ?? []).map((f, i) => {
      const rect = mcJson.res[f.res];
      if (!rect) {
        missing.push(`${action}[${i}] -> ${f.res}`);
        return null;
      }
      const name = `${action}_${i}`;
      frames[name] = {
        frame: { x: rect.x, y: rect.y, w: rect.w, h: rect.h },
        rotated: false,
        trimmed: false,
        spriteSourceSize: { x: 0, y: 0, w: rect.w, h: rect.h },
        sourceSize: { w: rect.w, h: rect.h },
        anchor: { x: -(f.x ?? 0) / rect.w, y: -(f.y ?? 0) / rect.h },
      };
      return name;
    }).filter(Boolean);
  }
  if (missing.length) {
    throw new Error(`frames reference missing res: ${missing.slice(0, 5).join(", ")} (${missing.length} total)`);
  }
  return {
    frames,
    animations,
    meta: {
      app: "HeiBaiChuanQiClient engine asset pipeline",
      version: "1.0",
      image,
      format: "RGBA8888",
      size: imageSize,
      scale: "1",
      frameRates,
    },
  };
}

const TILE_RE = /^(\d+)_(\d+)\.jpg$/;

export function parseMapTiles(filenames, { tileSize = 256 } = {}) {
  const tiles = [];
  const seen = new Set();
  let rows = 0;
  let cols = 0;
  for (const file of filenames) {
    const m = TILE_RE.exec(file);
    if (!m) continue;
    const row = Number(m[1]);
    const col = Number(m[2]);
    const key = `${row}_${col}`;
    if (seen.has(key)) throw new Error(`duplicate tile ${file}`);
    seen.add(key);
    rows = Math.max(rows, row + 1);
    cols = Math.max(cols, col + 1);
    tiles.push({ row, col, x: col * tileSize, y: row * tileSize, file });
  }
  if (!tiles.length) throw new Error("no {row}_{col}.jpg tiles found");
  const missing = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (!seen.has(`${r}_${c}`)) missing.push(`${r}_${c}.jpg`);
    }
  }
  tiles.sort((a, b) => a.row - b.row || a.col - b.col);
  return {
    rows,
    cols,
    tileSize,
    widthPx: cols * tileSize,
    heightPx: rows * tileSize,
    tiles,
    missing,
  };
}

// 视口内需要加载的瓦片(垂直切片渲染/按需下载的选取逻辑)。
export function visibleTiles(grid, view) {
  const c0 = Math.max(0, Math.floor(view.x / grid.tileSize));
  const r0 = Math.max(0, Math.floor(view.y / grid.tileSize));
  const c1 = Math.min(grid.cols - 1, Math.floor((view.x + view.w - 1) / grid.tileSize));
  const r1 = Math.min(grid.rows - 1, Math.floor((view.y + view.h - 1) / grid.tileSize));
  if (c1 < c0 || r1 < r0) return [];
  return grid.tiles.filter((t) => t.row >= r0 && t.row <= r1 && t.col >= c0 && t.col <= c1);
}
