// 图标图集解析层测试: 合成 Egret sheet (真实图集/图标不入仓,
// 真实覆盖率核对见 icon_atlas.mjs 头注释)。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseEgretSheet, IconAtlas, IconResolver, cssBackground,
  loadIconAtlases, ICON_ATLAS_PATHS,
} from "../src/icon_atlas.mjs";

const itemSheet = {
  file: "itemIcon.png",
  frames: {
    "10000": { x: 228, y: 1031, w: 39, h: 28, offX: 11, offY: 16, sourceW: 60, sourceH: 60 },
    quality_0: { x: 373, y: 1, w: 60, h: 60, offX: 0, offY: 0, sourceW: 60, sourceH: 60 },
    quality_5: { x: 433, y: 1, w: 60, h: 60, offX: 0, offY: 0, sourceW: 60, sourceH: 60 },
    broken: { x: "?", y: 0, w: 1, h: 1 },
  },
};
const skillSheet = {
  file: "main.png",
  frames: {
    skillicon_zs7: { x: 100, y: 200, w: 55, h: 55, offX: 0, offY: 0, sourceW: 55, sourceH: 55 },
  },
};
const itemAtlas = () => new IconAtlas(itemSheet,
  { imageUrl: "http://x/itemIcon.png", imageSize: { w: 2048, h: 2048 } });
const skillAtlas = () => new IconAtlas(skillSheet,
  { imageUrl: "http://x/main.png", imageSize: { w: 2048, h: 1024 } });

test("parseEgretSheet: 帧表与坏帧跳过, 顶层形状不对抛错", () => {
  const { file, frames } = parseEgretSheet(itemSheet);
  assert.equal(file, "itemIcon.png");
  assert.equal(frames.size, 3); // broken 被跳过
  assert.equal(frames.get("10000").offX, 11);
  assert.throws(() => parseEgretSheet({}), /缺 frames/);
  assert.throws(() => parseEgretSheet(null), /缺 frames/);
});

test("cssLayer: 裁剪偏移折算与整图缩放 (60 格 -> 48 显示)", () => {
  const layer = itemAtlas().cssLayer("10000", 48);
  // scale=0.8; position=-((228-11)*0.8), -((1031-16)*0.8)
  assert.equal(layer.position, "-173.6px -812px");
  assert.equal(layer.size, "1638.4px 1638.4px");
  assert.equal(layer.image, "url('http://x/itemIcon.png')");
});

test("cssLayer: 缺帧/缺自然尺寸/非法尺寸返回 null 不崩", () => {
  assert.equal(itemAtlas().cssLayer("99999", 48), null);
  assert.equal(itemAtlas().cssLayer("", 48), null);
  const noSize = new IconAtlas(itemSheet, { imageUrl: "http://x/a.png" });
  assert.equal(noSize.cssLayer("10000", 48), null);
  assert.equal(itemAtlas().cssLayer("10000", 0), null);
});

test("IconResolver: 物品/品质/技能帧查询, 缺失不冒充", () => {
  const r = new IconResolver({ item: itemAtlas(), skill: skillAtlas() });
  assert.equal(r.loaded, true);
  assert.deepEqual(r.counts(), { itemFrames: 3, skillFrames: 1 });
  assert.equal(r.itemFrame(10000).name, "10000"); // 数字 icon 名
  assert.equal(r.qualityFrame(5).name, "quality_5");
  assert.equal(r.qualityFrame(9), null); // 越界不钳制
  assert.equal(r.skillFrame("skillicon_zs7").w, 55);
  assert.equal(r.skillFrame("skillicon_ds6"), null); // 真实缺失的技能图标
  const empty = new IconResolver();
  assert.equal(empty.loaded, false);
  assert.equal(empty.itemFrame("10000"), null);
  assert.equal(empty.bagCellBackground({ iconName: "10000", qualityBg: "quality_0" }, 48), null);
});

test("bagCellBackground: 图标在上品质底在下, 单层可用也返回", () => {
  const r = new IconResolver({ item: itemAtlas(), skill: skillAtlas() });
  const bg = r.bagCellBackground(
    { empty: false, iconName: "10000", qualityBg: "quality_5" }, 48);
  assert.equal(bg.backgroundImage,
    "url('http://x/itemIcon.png'), url('http://x/itemIcon.png')");
  assert.equal(bg.backgroundPosition.split(", ").length, 2);
  assert.equal(bg.backgroundRepeat, "no-repeat");
  const onlyBg = r.bagCellBackground(
    { empty: false, iconName: "不存在", qualityBg: "quality_0" }, 48);
  assert.equal(onlyBg.backgroundPosition.split(", ").length, 1);
  assert.equal(r.bagCellBackground({ empty: true }, 48), null);
  assert.equal(r.bagCellBackground(null, 48), null);
});

test("skillSlotBackground 与 cssBackground 空层处理", () => {
  const r = new IconResolver({ skill: skillAtlas() });
  const bg = r.skillSlotBackground(
    { empty: false, iconName: "skillicon_zs7" }, 44);
  assert.ok(bg.backgroundImage.includes("main.png"));
  assert.equal(r.skillSlotBackground({ empty: true, iconName: "skillicon_zs7" }, 44), null);
  assert.equal(cssBackground([null, undefined]), null);
  assert.equal(cssBackground([]), null);
});

test("loadIconAtlases: 按路径加载两图集, 单张失败不拖垮另一张", async () => {
  const assetUrl = (rel) => `http://assets/${rel}`;
  const fetchImpl = async (url) => {
    if (url.endsWith("itemIcon.json")) return { ok: true, json: async () => itemSheet };
    return { ok: false, status: 404 };
  };
  const { resolver, errors } = await loadIconAtlases({
    assetUrl, fetchImpl, imageSizeFor: async () => ({ w: 2048, h: 2048 }),
  });
  assert.equal(resolver.counts().itemFrames, 3);
  assert.equal(resolver.counts().skillFrames, 0);
  assert.match(errors.skill, /HTTP 404/);
  assert.equal(errors.item, undefined);
  // png URL 由 sheet.file 相对 json 解析
  assert.equal(resolver.item.imageUrl,
    `http://assets/${ICON_ATLAS_PATHS.item.json.replace("itemIcon.json", "itemIcon.png")}`);
});
