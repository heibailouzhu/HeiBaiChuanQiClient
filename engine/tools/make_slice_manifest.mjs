#!/usr/bin/env node
// 生成垂直切片本地清单:扫描本地真实资源(不入仓),写 manifest.json 供
// slice/ 页面加载。用法:
//   node engine/tools/make_slice_manifest.mjs <web资源根> <输出manifest路径> [地图=D001] [body=body000_0]
// web资源根形如 .../www/web(含 map/ 与 res/)。manifest 内 assetBase 为
// 相对 manifest 所在目录的路径,页面据此拼瓦片/精灵图 URL。
import { readdirSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, relative, resolve, join } from "node:path";
import { parseMapTiles } from "../src/assets.mjs";

const [assetsRoot, outFile, map = "D001", body = "body000_0"] = process.argv.slice(2);
if (!assetsRoot || !outFile) {
  console.error("usage: make_slice_manifest.mjs <web资源根> <输出manifest> [地图] [body]");
  process.exit(2);
}
const root = resolve(assetsRoot);
const out = resolve(outFile);
const tileDir = join(root, "map", map, "image");
const files = readdirSync(tileDir);
const grid = parseMapTiles(files);
const bodyJson = join(root, "res", "body", `${body}.json`);
const bodyPng = join(root, "res", "body", `${body}.png`);
for (const f of [bodyJson, bodyPng]) {
  if (!existsSync(f)) { console.error("missing", f); process.exit(1); }
}
const manifest = {
  assetBase: relative(dirname(out), root).split("\\").join("/") + "/",
  map: { name: map, tileDir: `map/${map}/image/`, files: files.filter((f) => /^\d+_\d+\.jpg$/.test(f)) },
  body: { prefix: body, json: `res/body/${body}.json`, png: `res/body/${body}.png` },
};
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(manifest));
console.log(`manifest -> ${out}`);
if (!out.endsWith(`manifest-${map.toLowerCase()}.json`))
  console.log(`hint: 切片按图自动切换认 manifest-${map.toLowerCase()}.json 同目录命名`);
console.log(`map ${map}: ${grid.cols}x${grid.rows} tiles, missing ${grid.missing.length}, body ${body}`);
