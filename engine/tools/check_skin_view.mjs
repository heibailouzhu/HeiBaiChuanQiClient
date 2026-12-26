// 本地核对单份皮肤的绘制清单: 节点/Image/source 命中与缺失/
// 矩形越界/sizeKnown=false。图集帧尺寸 (sourceW/H) 从 sheet JSON
// 读作 intrinsic, 与切片渲染同一口径。
// 用法: node engine/tools/check_skin_view.mjs <web资源根> [皮肤相对路径]
//   例: node engine/tools/check_skin_view.mjs ../HeiBaiChuanQi/deploy/web/www/web
//       默认皮肤 resource/eui_skins/web/main/MainBottomSkin.exml
// 皮肤与资源本体不入仓, 本工具只读本地真实文件出统计, 不连服务器。
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import { buildDrawList, summarizeDrawList } from "../src/skin_view.mjs";
import { parseEgretSheet } from "../src/icon_atlas.mjs";

const webRoot = process.argv[2];
if (!webRoot) {
  console.error("用法: node engine/tools/check_skin_view.mjs <web资源根> [皮肤相对路径]");
  process.exit(2);
}
const skinRel = process.argv[3]
  ?? "resource/eui_skins/web/main/MainBottomSkin.exml";
const skin = parseExmlSkin(readFileSync(join(webRoot, skinRel), "utf8"));
const resIndex = parseResIndex(JSON.parse(readFileSync(
  join(webRoot, "resource_Publish/default.res.json"), "utf8")));

// 先无 intrinsic 展开一遍收集用到的图集, 再读 sheet JSON 帧尺寸
const sheetsNeeded = new Map(); // sheet名 -> url
for (const item of buildDrawList(skin, { resIndex }).items) {
  const r = item.image?.resolved;
  if (r?.kind === "sheet") sheetsNeeded.set(r.sheet, r.url);
  const byState = item.button?.inline?.byState ?? {};
  for (const s of Object.values(byState)) {
    if (s.resolved?.kind === "sheet") {
      sheetsNeeded.set(s.resolved.sheet, s.resolved.url);
    }
  }
}
const frameSizes = new Map(); // `${sheet}:${frame}` -> {width,height}
const sheetErrors = [];
for (const [sheet, url] of sheetsNeeded) {
  const file = join(webRoot, "resource_Publish", url.split("?")[0]);
  if (!existsSync(file)) { sheetErrors.push(`${sheet}: ${file} 不存在`); continue; }
  try {
    const { frames } = parseEgretSheet(JSON.parse(readFileSync(file, "utf8")));
    for (const f of frames.values()) {
      frameSizes.set(`${sheet}:${f.name}`,
        { width: f.sourceW, height: f.sourceH });
    }
  } catch (err) {
    sheetErrors.push(`${sheet}: ${err.message}`);
  }
}

const list = buildDrawList(skin, {
  resIndex,
  intrinsicFor: (node, resolved) => resolved?.kind === "sheet"
    ? frameSizes.get(`${resolved.sheet}:${resolved.frame}`) ?? null
    : null,
});
const s = summarizeDrawList(list);
console.log(`皮肤 ${skinRel} class=${list.className} 设计 ${list.design.width}x${list.design.height} 状态 ${list.state ?? "(无)"}`);
console.log(`节点 ${s.nodes}, 标签:`, Object.entries(s.byTag)
  .sort((a, b) => b[1] - a[1]).map(([t, c]) => `${t}:${c}`).join(" "));
console.log(`Image ${s.images}: source 命中 ${s.sourceHit}, 缺失 ${s.sourceMissing}, 空串占位 ${s.sourceEmpty}`);
console.log(`sizeKnown=false ${s.sizeUnknown}, 容器自动测量 ${s.measured}, 不可见(含祖先) ${s.invisible}, 矩形越界 ${s.outOfBounds}, 绑定表达式 ${s.bindings}`);
console.log(`Button ${s.buttons} (内联皮肤 ${s.inlineButtons}), skinName 引用 ${s.skinRefs} (本步不展开)`);
console.log(`图集 ${sheetsNeeded.size} 张: ${[...sheetsNeeded.keys()].join(" ")}`);
for (const e of sheetErrors) console.log("  SHEET FAIL", e);
const missing = list.items.filter((i) => i.image?.missing);
for (const i of missing) console.log(`  MISSING ${i.path} source=${i.image.source}`);
const unknown = list.items.filter((i) => !i.sizeKnown && i.renderable);
console.log(`sizeKnown=false 可渲染节点 ${unknown.length}:`,
  unknown.slice(0, 15).map((i) => i.path).join(" ") || "(无)");
process.exit(sheetErrors.length ? 1 : 0);
