// 本地核对单份皮肤的绘制清单: 节点/Image/source 命中与缺失/
// 矩形越界/sizeKnown=false。图集帧尺寸 (sourceW/H) 从 sheet JSON
// 读作 intrinsic, 与切片渲染同一口径。
// 用法: node engine/tools/check_skin_view.mjs <web资源根> [皮肤相对路径] [items=N]
//   items=N 给每个 List/TabBar 喂 N 个空运行时项展开核对 (缺省无数据)
//   例: node engine/tools/check_skin_view.mjs ../HeiBaiChuanQi/deploy/web/www/web
//       默认皮肤 resource/eui_skins/web/main/MainBottomSkin.exml
// 皮肤与资源本体不入仓, 本工具只读本地真实文件出统计, 不连服务器。
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import { buildDrawList, summarizeDrawList, scale9Slices }
  from "../src/skin_view.mjs";
import { parseEgretSheet } from "../src/icon_atlas.mjs";
import { applyMainBottomButtonIcons }
  from "../src/main_button_icons.mjs";
import { parseConfigPackage } from "../src/config_package.mjs";

const webRoot = process.argv[2];
if (!webRoot) {
  console.error("用法: node engine/tools/check_skin_view.mjs <web资源根> [皮肤相对路径]");
  process.exit(2);
}
const skinRel = process.argv[3]?.startsWith("items=")
  ? "resource/eui_skins/web/main/MainBottomSkin.exml" : process.argv[3]
  ?? "resource/eui_skins/web/main/MainBottomSkin.exml";
const itemsArg = process.argv.find((a) => a.startsWith("items="));
const itemsPerList = itemsArg ? Number(itemsArg.slice(6)) : null;
const listItemsFor = itemsPerList === null ? null
  : () => Array.from({ length: itemsPerList }, () => ({}));
const skin = parseExmlSkin(readFileSync(join(webRoot, skinRel), "utf8"));
const resIndex = parseResIndex(JSON.parse(readFileSync(
  join(webRoot, "resource_Publish/default.res.json"), "utf8")));

// skinName 类名索引: 扫 eui_skins 全部 exml 的 class 属性
// (615 个类名全唯一), 引用皮肤按需解析并缓存
const skinFiles = new Map(); // className -> 绝对路径
const scanSkins = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) scanSkins(p);
    else if (e.name.endsWith(".exml")) {
      const m = readFileSync(p, "utf8").match(/<e:Skin[^>]*\bclass="([^"]*)"/);
      if (m) skinFiles.set(m[1], p);
    }
  }
};
scanSkins(join(webRoot, "resource/eui_skins"));
const skinCache = new Map();
const skinFor = (className) => {
  if (!skinCache.has(className)) {
    const file = skinFiles.get(className);
    skinCache.set(className, file
      ? parseExmlSkin(readFileSync(file, "utf8")) : null);
  }
  return skinCache.get(className);
};

// MainBottom 主按钮 iconDisplay 运行时换图 (旧 MainBottomView
// .initUI btns 表): 先在探针清单上应用, 换图后的图集才收得全;
// PlayFunConfig 只核对 configid 行存在, 不影响换图
const isMainBottom = skin.className === "MainBottomSkin";
let playFunConfig = null;
const cfgFile = join(webRoot, "resource_Publish/cfg/config.xml");
if (isMainBottom && existsSync(cfgFile)) {
  const pkg = await parseConfigPackage(readFileSync(cfgFile));
  playFunConfig = pkg.raw.PlayFunConfig ?? null;
}
const probe = buildDrawList(skin, { resIndex, skinFor, listItemsFor });
if (isMainBottom) {
  applyMainBottomButtonIcons(probe, { resIndex, playFunConfig });
}

// 先无 intrinsic 展开一遍收集用到的图集, 再读 sheet JSON 帧尺寸
const sheetsNeeded = new Map(); // sheet名 -> url
for (const item of probe.items) {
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
const frameRects = new Map(); // `${sheet}:${frame}` -> 完整帧 (九宫格用)
const sheetErrors = [];
for (const [sheet, url] of sheetsNeeded) {
  const file = join(webRoot, "resource_Publish", url.split("?")[0]);
  if (!existsSync(file)) { sheetErrors.push(`${sheet}: ${file} 不存在`); continue; }
  try {
    const { frames } = parseEgretSheet(JSON.parse(readFileSync(file, "utf8")));
    for (const f of frames.values()) {
      frameSizes.set(`${sheet}:${f.name}`,
        { width: f.sourceW, height: f.sourceH });
      frameRects.set(`${sheet}:${f.name}`, f);
    }
  } catch (err) {
    sheetErrors.push(`${sheet}: ${err.message}`);
  }
}

const list = buildDrawList(skin, {
  resIndex,
  skinFor,
  listItemsFor,
  intrinsicFor: (node, resolved) => resolved?.kind === "sheet"
    ? frameSizes.get(`${resolved.sheet}:${resolved.frame}`) ?? null
    : null,
});
const iconStats = isMainBottom
  ? applyMainBottomButtonIcons(list, {
    resIndex,
    playFunConfig,
    intrinsicFor: (source, resolved) => resolved?.kind === "sheet"
      ? frameSizes.get(`${resolved.sheet}:${resolved.frame}`) ?? null
      : null,
  })
  : null;
const s = summarizeDrawList(list);
console.log(`皮肤 ${skinRel} class=${list.className} 设计 ${list.design.width}x${list.design.height} 状态 ${list.state ?? "(无)"}`);
console.log(`节点 ${s.nodes}, 标签:`, Object.entries(s.byTag)
  .sort((a, b) => b[1] - a[1]).map(([t, c]) => `${t}:${c}`).join(" "));
console.log(`Image ${s.images}: source 命中 ${s.sourceHit}, 缺失 ${s.sourceMissing}, 空串占位 ${s.sourceEmpty}`);
console.log(`sizeKnown=false ${s.sizeUnknown}, 容器自动测量 ${s.measured}, 不可见(含祖先) ${s.invisible}, 矩形越界 ${s.outOfBounds}, 绑定表达式 ${s.bindings}`);
console.log(`布局容器 ${s.layoutContainers}, 布局排布子节点 ${s.layoutPlaced}`);
console.log(`List/TabBar ${s.lists} (无数据 ${s.listsNoData}, 展开项 ${s.listItems}), Scroller ${s.scrollers}, 带 clip 节点 ${s.clipped} (部分裁剪 ${s.clippedPartial}, 完全裁掉 ${s.clippedFully})`);
for (const i of list.items.filter((x) => x.list || x.scroller)) {
  console.log(i.list
    ? `  LIST ${i.path} renderer=${i.list.itemRendererSkinName} items=${i.list.itemCount} content=${i.list.contentWidth}x${i.list.contentHeight} rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)} ${Math.round(i.rect.width)}x${Math.round(i.rect.height)} sizeKnown=${i.sizeKnown}`
    : `  SCROLLER ${i.path} H=${i.scroller.scrollPolicyH} V=${i.scroller.scrollPolicyV} viewport=${i.scroller.viewportTag}#${i.scroller.viewportId} rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)} ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`);
}
console.log(`Label ${s.labels}: 文本测宽 ${s.labelMeasured}`
  + ` (估算 ${s.labelEstimated}, Node 无 canvas), 宽未知 ${s.labelUnknown}`
  + ` (空文本/绑定)`);
for (const i of list.items.filter((x) => x.label?.measured?.width)) {
  console.log(`  LABEL ${i.path} "${i.label.text}" size=${i.label.size}`
    + ` rect ${Math.round(i.rect.x)},${Math.round(i.rect.y)}`
    + ` ${Math.round(i.rect.width)}x${Math.round(i.rect.height)}`
    + ` 行=${i.label.measured.lineCount}`
    + `${i.label.measured.widthConstraint !== null
      ? ` 约束=${i.label.measured.widthConstraint}` : ""}`);
}
// 九宫格核对: 与切片覆盖层同口径 (可见+图集帧+矩形>0 才切)
let s9Cut = 0, s9Fallback = 0, s9Stretched = 0, s9Slices = 0;
for (const i of list.items) {
  const grid = i.image?.scale9Grid;
  if (!grid || !i.renderable || !i.effectiveVisible
      || !(i.rect.width > 0) || !(i.rect.height > 0)) continue;
  const r = i.image.resolved;
  if (!r) continue; // 空 source 运行时占位, 切片层不渲染
  const frame = r?.kind === "sheet"
    ? frameRects.get(`${r.sheet}:${r.frame}`) : null;
  const cut = grid.valid && frame
    ? scale9Slices(grid, frame, i.rect) : null;
  if (cut?.fallback) s9Fallback++;
  else if (cut) { s9Cut++; s9Slices += cut.slices.length; }
  else s9Stretched++;
}
console.log(`九宫格 scale9Grid ${s.scale9} (无效 ${s.scale9Invalid}):`
  + ` 可见可切 ${s9Cut} 共 ${s9Slices} 片, 回退整图 ${s9Fallback},`
  + ` 整图拉伸 ${s9Stretched}`);
for (const i of list.items.filter((x) => x.layout)) {
  console.log(`  LAYOUT ${i.path} ${i.layout.type} placed=${i.layout.placed}`
    + ` rect ${i.rect.x},${i.rect.y} ${i.rect.width}x${i.rect.height}`);
}
for (const id of ["friendsButton", "mailButton", "teamButton", "flyButton",
  "privateDealsButton", "tradeLineWinButton", "rankBtn", "settingBtn"]) {
  const i = list.items.find((x) => x.id === id);
  if (i) console.log(`  BTN ${id} rect ${i.rect.x},${i.rect.y}`
    + ` ${i.rect.width}x${i.rect.height} layoutPlaced=${i.layoutPlaced}`);
}
console.log(`Button ${s.buttons} (内联皮肤 ${s.inlineButtons}), skinName 引用 ${s.skinRefs}: 展开 ${s.skinExpanded}, 缺失 ${s.skinMissing}, 成环/超深 ${s.skinCycle} (类名索引 ${skinFiles.size} 个)`);
if (iconStats) {
  console.log(`主按钮运行时换图: 应用 ${iconStats.applied}/${iconStats.buttons}`
    + ` (lab ${iconStats.labApplied}, 条件项含在内), 图集命中`
    + ` ${iconStats.sourceHit}, 未命中 ${iconStats.sourceMissing},`
    + ` 宿主缺失 ${iconStats.hostMissing.length},`
    + ` iconDisplay缺失 ${iconStats.iconDisplayMissing.length},`
    + ` PlayFunConfig行缺失 ${iconStats.configMissing.length}`
    + (playFunConfig ? "" : " (config.xml 未加载, 未核对)"));
  for (const d of iconStats.details) {
    console.log(`  ICON ${d.id} configid=${d.configid}`
      + `${d.conditional ? " (条件)" : ""} ${d.from} -> ${d.to}`
      + `${d.labTo ? ` lab ${d.labFrom} -> ${d.labTo}` : ""}`
      + ` ${d.resolved ? `命中 ${d.resolved.sheet}` : "未命中"}`
      + ` rect ${d.rect.x},${d.rect.y} ${d.rect.width}x${d.rect.height}`);
  }
}
for (const i of list.items.filter((x) => x.skinRef?.status === "missing")) {
  console.log(`  SKIN MISSING ${i.path} skinName=${i.skinRef.className}`);
}
console.log(`图集 ${sheetsNeeded.size} 张: ${[...sheetsNeeded.keys()].join(" ")}`);
for (const e of sheetErrors) console.log("  SHEET FAIL", e);
const missing = list.items.filter((i) => i.image?.missing);
for (const i of missing) console.log(`  MISSING ${i.path} source=${i.image.source}`);
const unknown = list.items.filter((i) => !i.sizeKnown && i.renderable);
console.log(`sizeKnown=false 可渲染节点 ${unknown.length}:`,
  unknown.slice(0, 15).map((i) => i.path).join(" ") || "(无)");
process.exit(sheetErrors.length ? 1 : 0);
