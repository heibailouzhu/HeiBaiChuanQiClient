// 本地核对旧客户端全部 EXML 皮肤: 解析成功率 / 节点与标签分布 /
// source 资源名在 res.json 的命中率 / skinName 引用能否找到皮肤文件。
// 用法: node engine/tools/check_exml.mjs <web资源根>
//   例: node engine/tools/check_exml.mjs ../HeiBaiChuanQi/deploy/web/www/web
// 皮肤与资源本体不入仓, 本工具只读本地真实文件出统计。
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, basename } from "node:path";
import {
  parseExmlSkin, walkNodes, collectSources, collectSkinRefs,
  parseResIndex, resolveSource,
} from "../src/exml.mjs";

const webRoot = process.argv[2];
if (!webRoot) {
  console.error("用法: node engine/tools/check_exml.mjs <web资源根>");
  process.exit(2);
}
const skinsDir = join(webRoot, "resource/eui_skins");
const files = [];
const scan = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) scan(p);
    else if (name.endsWith(".exml")) files.push(p);
  }
};
scan(skinsDir);

const resIndex = parseResIndex(JSON.parse(readFileSync(
  join(webRoot, "resource_Publish/default.res.json"), "utf8")));

const skinClasses = new Set();
const parsed = [];
const failures = [];
for (const file of files) {
  try {
    const skin = parseExmlSkin(readFileSync(file, "utf8"));
    parsed.push({ file, skin });
    if (skin.className) skinClasses.add(skin.className);
    skinClasses.add(basename(file, ".exml"));
  } catch (err) {
    failures.push(`${file}: ${err.message}`);
  }
}

const tagCount = new Map();
let nodeTotal = 0;
const sourceTotal = new Set();
const sourceMissing = new Set();
const refTotal = new Set();
const refMissing = new Set();
for (const { skin } of parsed) {
  walkNodes(skin.root, (node) => {
    nodeTotal++;
    tagCount.set(node.tag, (tagCount.get(node.tag) ?? 0) + 1);
  });
  for (const s of collectSources(skin.root)) {
    sourceTotal.add(s);
    if (!resolveSource(resIndex, s)) sourceMissing.add(s);
  }
  for (const r of collectSkinRefs(skin.root)) {
    refTotal.add(r);
    if (!skinClasses.has(r)) refMissing.add(r);
  }
}

console.log(`皮肤文件 ${files.length}, 解析成功 ${parsed.length}, 失败 ${failures.length}`);
for (const f of failures) console.log("  FAIL", f);
console.log(`节点总数 ${nodeTotal}, 标签种数 ${tagCount.size}`);
console.log("标签分布:", [...tagCount.entries()]
  .sort((a, b) => b[1] - a[1]).slice(0, 20)
  .map(([t, c]) => `${t}:${c}`).join(" "));
console.log(`res 索引 ${resIndex.index.size} key, 重名 ${resIndex.duplicates.length}`);
console.log(`source 名 ${sourceTotal.size}, res 缺失 ${sourceMissing.size}:`,
  [...sourceMissing].sort().join(" ") || "(无)");
console.log(`skinName 引用 ${refTotal.size}, 无对应皮肤文件 ${refMissing.size}:`,
  [...refMissing].sort().join(" ") || "(无)");
process.exit(failures.length ? 1 : 0);
