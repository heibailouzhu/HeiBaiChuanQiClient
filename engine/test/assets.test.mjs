import { test } from "node:test";
import assert from "node:assert/strict";
import { egretToPixiSpritesheet, parseMapTiles, visibleTiles } from "../src/assets.mjs";

// 合成样本按真实文件 res/body/body000_0.json 的结构与数值构造
// (真实文件不入仓;本地已用原文件验证,见 README)。
const MC = {
  mc: {
    body000_0_0a: {
      frameRate: 8,
      events: [],
      frames: [
        { res: "9C54CED2", x: -13, y: -55 },
        { res: "86934E9F", x: -15, y: -51 },
      ],
    },
    body000_0_0r: {
      frameRate: 8,
      events: [],
      frames: [{ res: "9C54CED2", x: -16, y: -62 }],
    },
  },
  res: {
    "9C54CED2": { x: 100, y: 200, w: 50, h: 70 },
    "86934E9F": { x: 300, y: 400, w: 57, h: 78 },
  },
};

test("egret mc -> pixi spritesheet: frames/animations/anchor", () => {
  const sheet = egretToPixiSpritesheet(MC, { image: "body000_0.png", imageSize: { w: 2048, h: 1024 } });
  assert.deepEqual(sheet.animations.body000_0_0a, ["body000_0_0a_0", "body000_0_0a_1"]);
  assert.deepEqual(sheet.frames.body000_0_0a_0.frame, { x: 100, y: 200, w: 50, h: 70 });
  // anchor 把注册点还原:anchor.x*w = -x
  assert.equal(sheet.frames.body000_0_0a_0.anchor.x * 50, 13);
  assert.equal(sheet.frames.body000_0_0a_0.anchor.y * 70, 55);
  assert.equal(sheet.meta.frameRates.body000_0_0a, 8);
  assert.equal(sheet.meta.image, "body000_0.png");
});

test("same res reused with different offsets stays separate frames", () => {
  const sheet = egretToPixiSpritesheet(MC, { image: "body000_0.png" });
  assert.notEqual(sheet.frames.body000_0_0a_0.anchor.x, sheet.frames.body000_0_0r_0.anchor.x);
  assert.deepEqual(sheet.frames.body000_0_0r_0.frame, sheet.frames.body000_0_0a_0.frame);
});

test("missing res reference throws instead of silently dropping", () => {
  const bad = { mc: { a: { frameRate: 8, frames: [{ res: "NOPE", x: 0, y: 0 }] } }, res: {} };
  assert.throws(() => egretToPixiSpritesheet(bad, { image: "x.png" }), /missing res/);
  assert.throws(() => egretToPixiSpritesheet({}, { image: "x.png" }), /missing mc\/res/);
});

test("map tiles: {row}_{col}.jpg grid, px size, missing detection", () => {
  const files = ["0_0.jpg", "0_1.jpg", "0_2.jpg", "1_0.jpg", "1_2.jpg", "small.jpg"];
  const grid = parseMapTiles(files);
  assert.equal(grid.rows, 2);
  assert.equal(grid.cols, 3);
  assert.equal(grid.widthPx, 3 * 256);
  assert.equal(grid.heightPx, 2 * 256);
  assert.deepEqual(grid.missing, ["1_1.jpg"]);
  const t = grid.tiles.find((x) => x.file === "1_2.jpg");
  assert.deepEqual([t.x, t.y], [512, 256]);
  assert.throws(() => parseMapTiles(["0_0.jpg", "0_0.jpg"]), /duplicate/);
  assert.throws(() => parseMapTiles(["small.jpg"]), /no .* tiles/);
});

test("visibleTiles picks only viewport tiles, clamped to grid", () => {
  const files = [];
  for (let r = 0; r < 50; r++) for (let c = 0; c < 75; c++) files.push(`${r}_${c}.jpg`);
  const grid = parseMapTiles(files); // D001 规模:50 行 x 75 列
  assert.equal(grid.tiles.length, 3750);
  assert.deepEqual(grid.missing, []);
  // 1280x720 视口在原点:列 0..4,行 0..2
  assert.equal(visibleTiles(grid, { x: 0, y: 0, w: 1280, h: 720 }).length, 5 * 3);
  // 视口探出右下边界时钳制,不越界
  const edge = visibleTiles(grid, { x: grid.widthPx - 100, y: grid.heightPx - 100, w: 1280, h: 720 });
  assert.equal(edge.length, 1);
  assert.deepEqual(visibleTiles(grid, { x: -5000, y: 0, w: 100, h: 100 }), []);
});
