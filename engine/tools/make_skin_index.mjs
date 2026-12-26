// 生成 skinName 类名索引 skin-index.json, 供切片覆盖层按类名
// fetch 引用皮肤 exml (buildDrawList 的 skinFor 同步查表, 浏览器
// 侧先经 src/skin_loader.mjs 拉传递闭包)。
// 用法: node engine/tools/make_skin_index.mjs <web资源根> [输出路径]
//   例: node engine/tools/make_skin_index.mjs ../HeiBaiChuanQi/deploy/web/www/web
//   默认输出 <web资源根>/resource/eui_skins/skin-index.json
// 索引与皮肤本体只放 assetBase 侧本地, 不入公开仓: 输出路径落在
// 本仓库内直接拒绝。类名重复直接失败显形, 不静默覆盖。
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const webRoot = process.argv[2];
if (!webRoot) {
  console.error("用法: node engine/tools/make_skin_index.mjs <web资源根> [输出路径]");
  process.exit(2);
}
const skinsDir = join(webRoot, "resource/eui_skins");
const outPath = resolve(process.argv[3]
  ?? join(skinsDir, "skin-index.json"));
const repoRoot = resolve(fileURLToPath(new URL("../..", import.meta.url)));
if (outPath === repoRoot || outPath.startsWith(repoRoot + sep)) {
  console.error(`拒绝写入仓库内: ${outPath} (索引只放 assetBase 侧)`);
  process.exit(2);
}

const skins = {};
const duplicates = [];
let noClass = 0;
const scan = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) scan(p);
    else if (e.name.endsWith(".exml")) {
      const m = readFileSync(p, "utf8")
        .match(/<e:Skin[^>]*\bclass="([^"]*)"/);
      if (!m) { noClass++; continue; }
      if (skins[m[1]]) duplicates.push(m[1]);
      else skins[m[1]] = relative(resolve(webRoot), resolve(p))
        .split(sep).join("/");
    }
  }
};
scan(skinsDir);
if (duplicates.length) {
  console.error(`类名重复 ${duplicates.length}: ${duplicates.join(" ")}`);
  process.exit(1);
}
const sorted = Object.fromEntries(
  Object.entries(skins).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(outPath,
  `${JSON.stringify({ skins: sorted }, null, 1)}\n`);
console.log(`skin-index: ${Object.keys(sorted).length} 个类名`
  + ` (无 class ${noClass}) -> ${outPath}`);
