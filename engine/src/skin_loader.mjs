// skinName 引用皮肤加载层 (2026-12-26, 1:1 界面重写第四步):
// buildDrawList 的 skinFor 是同步查表, 浏览器侧须先把引用皮肤的
// 传递闭包异步拉齐再展开。本层只吃文本与 JSON, 不连服务器:
// 类名->相对路径索引由 tools/make_skin_index.mjs 在 assetBase 侧
// 本地生成 (skin-index.json, 皮肤本体不入公开仓), 切片按索引
// fetch 各 exml。索引缺失时调用方退回未展开, 不猜路径。
//
// 语义约定 (不猜、不冒充):
// - 只预加载 skinName 引用 (含状态后缀 skinName.xxx); itemRenderer
//   SkinName 是 List 项模板, 无数据不展开, 不预加载。
// - 索引里查不到的类名记 missing (如 MainSkillItemSkin/ChatPhone
//   Skin 无对应文件), fetch/解析失败或 class 不符记 failed,
//   两者 skinFor 都返回 null, buildDrawList 标 missing 显形。
// - 成环引用靠 visited 去重, 展开侧另有 cycle 标记。
import { parseExmlSkin, walkNodes } from "./exml.mjs";

// skin-index.json -> Map<className, relPath>。接受
// {skins:{类名:路径}} 或裸 {类名:路径}; 路径必须是相对的
// .exml, 含 .. 或绝对路径直接抛错 (索引是本地生成物, 坏了显形)。
export function parseSkinIndex(json) {
  const table = json?.skins ?? json;
  if (!table || typeof table !== "object" || Array.isArray(table)) {
    throw new Error("skin-index 缺 skins 对象");
  }
  const index = new Map();
  for (const [className, rel] of Object.entries(table)) {
    if (typeof rel !== "string" || !rel.endsWith(".exml")
        || rel.startsWith("/") || rel.split("/").includes("..")) {
      throw new Error(`skin-index 路径非法 ${className}: ${rel}`);
    }
    index.set(className, rel);
  }
  return index;
}

// 一份皮肤引用的外部皮肤类名 (skinName 属性 + 状态变体), 去重保序。
export function skinRefsOf(skin) {
  const seen = new Set();
  const out = [];
  const add = (v) => {
    if (v && !seen.has(v)) { seen.add(v); out.push(v); }
  };
  walkNodes(skin.root, (node) => {
    add(node.attrs.skinName);
    for (const attrs of Object.values(node.stateAttrs)) add(attrs.skinName);
  });
  return out;
}

// 传递闭包加载: 从 rootSkin 的引用出发逐层并行 fetchText(relPath),
// 直到没有新类名。返回 {skins, missing, failed, skinFor},
// skinFor 直接喂 buildDrawList。
export async function loadSkinClosure({ rootSkin, index, fetchText }) {
  const skins = new Map();
  const missing = [];
  const failed = [];
  const visited = new Set();
  let frontier = skinRefsOf(rootSkin);
  while (frontier.length) {
    const layer = frontier.filter((name) => !visited.has(name));
    for (const name of layer) visited.add(name);
    frontier = [];
    await Promise.all(layer.map(async (className) => {
      const rel = index.get(className);
      if (!rel) { missing.push(className); return; }
      try {
        const skin = parseExmlSkin(await fetchText(rel));
        if (skin.className !== className) {
          failed.push({ className, path: rel,
            error: `class 不符: 索引 ${className} 实为 ${skin.className}` });
          return;
        }
        skins.set(className, skin);
        frontier.push(...skinRefsOf(skin));
      } catch (e) {
        failed.push({ className, path: rel, error: e.message });
      }
    }));
  }
  missing.sort();
  failed.sort((a, b) => a.className.localeCompare(b.className));
  return {
    skins, missing, failed,
    skinFor: (className) => skins.get(className) ?? null,
  };
}
