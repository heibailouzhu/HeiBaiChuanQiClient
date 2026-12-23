// 垂直切片场景纯逻辑:方向/动作时钟/相机/瓦片流式窗口/深度排序。
// 无渲染依赖,渲染页(slice/)与测试共用;规则与 PixiJS 解耦。
//
// 方向编号:body000_0 的动作名形如 body000_0_{dir}{code},dir 0-7 全有,
// code 有 a/c/d/h/r/s/s1/w(a1 仅 dir2)。code 语义按命名惯例推断
// (a 攻击/c 施法/d 死亡/h 受击/r 跑/s 站/s1 待机变体/w 走),未经旧客户端
// 逐项对照。dir 与朝向已于 2026-12-23 用 8 方向站立帧逐帧看图校准:
// 0=上(背面)起顺时针递增;协议里服务端下发的 dir 是否同编号待实体解码时核。

export const DIR_VECTORS = [
  { x: 0, y: -1 },  // 0 上
  { x: 1, y: -1 },  // 1 右上
  { x: 1, y: 0 },   // 2 右
  { x: 1, y: 1 },   // 3 右下
  { x: 0, y: 1 },   // 4 下
  { x: -1, y: 1 },  // 5 左下
  { x: -1, y: 0 },  // 6 左
  { x: -1, y: -1 }, // 7 左上
];

export function dirFromVector(x, y) {
  if (x === 0 && y === 0) return null;
  let best = 0;
  let bestDot = -Infinity;
  const len = Math.hypot(x, y);
  for (let d = 0; d < 8; d++) {
    const v = DIR_VECTORS[d];
    const dot = (v.x * x + v.y * y) / (Math.hypot(v.x, v.y) * len);
    if (dot > bestDot) { bestDot = dot; best = d; }
  }
  return best;
}

// 动作名拼装与回退:优先 {prefix}_{dir}{code};缺失时同 dir 回退 s(站立),
// 再缺失回退任意 dir 的同 code;都没有返回 null。prefix 如 body000_0。
export function pickAction(actionNames, prefix, dir, code) {
  const set = actionNames instanceof Set ? actionNames : new Set(actionNames);
  const exact = `${prefix}_${dir}${code}`;
  if (set.has(exact)) return exact;
  const stand = `${prefix}_${dir}s`;
  if (set.has(stand)) return stand;
  for (let d = 0; d < 8; d++) {
    const alt = `${prefix}_${d}${code}`;
    if (set.has(alt)) return alt;
  }
  return null;
}

// 动作时钟:按 Egret frameRate(帧/秒)推进。loop 时取模;非 loop 停在末帧
// 并报 done。elapsedMs 为动作开始至今的毫秒数。
export function frameAt(elapsedMs, frameRate, frameCount, { loop = true } = {}) {
  if (frameCount <= 0) return { index: -1, done: true };
  if (!frameRate || frameRate <= 0) return { index: 0, done: frameCount === 1 };
  const step = Math.floor((elapsedMs / 1000) * frameRate);
  if (loop) return { index: step % frameCount, done: false };
  return { index: Math.min(step, frameCount - 1), done: step >= frameCount };
}

// 相机:以 target 为中心,钳制在世界内;世界比视口小时居中(可为负)。
export function cameraFor(target, view, world) {
  const clampAxis = (center, viewSize, worldSize) => {
    if (worldSize <= viewSize) return (worldSize - viewSize) / 2;
    return Math.min(Math.max(center - viewSize / 2, 0), worldSize - viewSize);
  };
  return {
    x: clampAxis(target.x, view.w, world.w),
    y: clampAxis(target.y, view.h, world.h),
  };
}

// 瓦片流式窗口差分:current 为已加载 key 集合("row_col"),wanted 为
// visibleTiles() 结果。返回需新加载的瓦片与可卸载的 key。
export function tileWindowDiff(current, wanted) {
  const wantedKeys = new Set(wanted.map((t) => `${t.row}_${t.col}`));
  return {
    load: wanted.filter((t) => !current.has(`${t.row}_${t.col}`)),
    unload: [...current].filter((k) => !wantedKeys.has(k)),
  };
}

// 深度排序:脚下原点 y 越大越靠前(画在上面);同 y 时 x 小的在前,保证稳定。
export function compareDepth(a, b) {
  return a.y - b.y || a.x - b.x;
}
