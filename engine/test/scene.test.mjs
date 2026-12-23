import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DIR_VECTORS, dirFromVector, pickAction, frameAt, cameraFor,
  tileWindowDiff, compareDepth,
} from "../src/scene.mjs";

// 合成动作集按真实 body000_0 构造:8 方向 x (a/c/d/h/r/s/s1/w) + 2a1。
const ACTIONS = [];
for (let d = 0; d < 8; d++) {
  for (const c of ["a", "c", "d", "h", "r", "s", "s1", "w"]) {
    ACTIONS.push(`body000_0_${d}${c}`);
  }
}
ACTIONS.push("body000_0_2a1");

test("dirFromVector: 8 向与静止", () => {
  for (let d = 0; d < 8; d++) {
    assert.equal(dirFromVector(DIR_VECTORS[d].x, DIR_VECTORS[d].y), d);
  }
  assert.equal(dirFromVector(0, 0), null);
  assert.equal(dirFromVector(10, 1), 2); // 近水平归右
  assert.equal(dirFromVector(-3, -10), 0); // 近垂直归上
});

test("pickAction: 精确命中/回退站立/回退同 code/无", () => {
  assert.equal(pickAction(ACTIONS, "body000_0", 3, "r"), "body000_0_3r");
  assert.equal(pickAction(ACTIONS, "body000_0", 0, "a1"), "body000_0_0s"); // a1 仅 dir2,同 dir 无则站立
  const noStand = ACTIONS.filter((a) => a !== "body000_0_0s");
  assert.equal(pickAction(noStand, "body000_0", 0, "a1"), "body000_0_2a1");
  assert.equal(pickAction([], "body000_0", 0, "s"), null);
});

test("frameAt: frameRate 推进/循环/单次停末帧", () => {
  // body000_0 全部 frameRate=8:每帧 125ms
  assert.deepEqual(frameAt(0, 8, 6), { index: 0, done: false });
  assert.deepEqual(frameAt(124, 8, 6), { index: 0, done: false });
  assert.deepEqual(frameAt(125, 8, 6), { index: 1, done: false });
  assert.deepEqual(frameAt(750, 8, 6), { index: 0, done: false }); // 6 帧一圈
  assert.deepEqual(frameAt(750, 8, 4, { loop: false }), { index: 3, done: true });
  assert.deepEqual(frameAt(0, 8, 1, { loop: false }), { index: 0, done: false });
  assert.deepEqual(frameAt(0, null, 6), { index: 0, done: false });
  assert.deepEqual(frameAt(0, 8, 0), { index: -1, done: true });
});

test("cameraFor: 居中/钳制四边/世界小于视口居中", () => {
  const view = { w: 1280, h: 720 };
  const world = { w: 75 * 256, h: 50 * 256 }; // D001
  assert.deepEqual(cameraFor({ x: 9600, y: 6400 }, view, world), { x: 8960, y: 6040 });
  assert.deepEqual(cameraFor({ x: 0, y: 0 }, view, world), { x: 0, y: 0 });
  assert.deepEqual(
    cameraFor({ x: world.w, y: world.h }, view, world),
    { x: world.w - 1280, y: world.h - 720 },
  );
  assert.deepEqual(
    cameraFor({ x: 100, y: 100 }, view, { w: 512, h: 512 }),
    { x: -384, y: -104 },
  );
});

test("tileWindowDiff: 新加载/卸载/不变", () => {
  const wanted = [
    { row: 0, col: 1 }, { row: 0, col: 2 }, { row: 1, col: 1 },
  ];
  const diff = tileWindowDiff(new Set(["0_1", "0_0", "5_5"]), wanted);
  assert.deepEqual(diff.load.map((t) => `${t.row}_${t.col}`), ["0_2", "1_1"]);
  assert.deepEqual(diff.unload.sort(), ["0_0", "5_5"]);
  assert.deepEqual(tileWindowDiff(new Set(["0_1"]), [{ row: 0, col: 1 }]),
    { load: [], unload: [] });
});

test("compareDepth: y 大在前,同 y 按 x 稳定", () => {
  const sorted = [{ x: 5, y: 10 }, { x: 1, y: 10 }, { x: 0, y: 3 }]
    .sort(compareDepth);
  assert.deepEqual(sorted, [{ x: 0, y: 3 }, { x: 1, y: 10 }, { x: 5, y: 10 }]);
});
