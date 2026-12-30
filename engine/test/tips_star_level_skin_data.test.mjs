// 星级子件 TipsStarLevel
// 1:1 数据赋值测试: 合成
// setter/星行喂赋值层, 仿真实
// TipsStarLevelSkin 结构核
// apply; 真实资源核对走
// tools/check_skin_view
// tipsstarlevel=
// sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  tipsStarLevelSkinData,
  tipsStarLevelRowData,
  tipsStarLevelClickIntent,
  tipsStarLevelListItemsFor,
  applyTipsStarLevelSkinData,
  tipsStarLevelSkinSignature,
  STAR_BG_SOURCE,
  STAR_DEFAULT_SOURCE,
  STAR_FORGE_SOURCE,
} from "../src/tips_star_level_skin_data.mjs";

const SKIN = `<?xml version="1.0"
  encoding="utf-8"?>
<e:Skin class="TipsStarLevelSkin"
  xmlns:e="http://ns.egret.com/eui"
  width="25" height="23">
  <e:Image source="common_xx_bg"/>
  <e:Image id="starLv"
    source="common_xx" width="25"
    height="23" visible="false"/>
</e:Skin>`;

test("星级: 未赋值空态皮肤默认隐藏", () => {
  const d = tipsStarLevelSkinData({});
  assert.equal(d.skinName,
    "TipsStarLevelSkin");
  assert.equal(d.width, 25);
  assert.equal(d.height, 23);
  assert.equal(d.source,
    STAR_DEFAULT_SOURCE);
  assert.equal(d.visible, false);
  assert.equal(d.bgSource,
    STAR_BG_SOURCE);
  assert.equal(d.bgVisible, true);
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 2);
});

test("星级: wStar<=6 forge 图加可见", () => {
  const d = tipsStarLevelSkinData({
    starImg: STAR_FORGE_SOURCE,
    starVis: true, rowWStar: 3 });
  assert.equal(d.branch, "forge");
  assert.equal(d.visible, true);
  assert.equal(d.unassigned, 0);
  assert.equal(d.row.count, 3);
});

test("星级: wStar>6 common 与默认同值照赋", () => {
  const d = tipsStarLevelSkinData({
    starImg: "common_xx",
    starVis: true, rowWStar: 7 });
  assert.equal(d.source,
    STAR_DEFAULT_SOURCE);
  assert.equal(d.imgAssigned, true);
  assert.equal(d.branch, "common");
  assert.equal(d.unassigned, 0);
  assert.equal(d.row.count, 7);
  assert.ok(d.row.stars.every(
    (s) => s.source === "common_xx"));
});

test("星级: 星行 vis 恒真 false 死分支", () => {
  for (const wStar of [1, 6, 7, 12]) {
    const r =
      tipsStarLevelRowData({ wStar });
    assert.equal(r.count, wStar);
    assert.equal(r.deadFalseBranch,
      true);
    assert.ok(r.stars.every(
      (s) => s.visible === true));
    assert.deepEqual(r.setterOrder,
      ["starLvImg", "starLvVis"]);
  }
  assert.ok(tipsStarLevelRowData(
    { wStar: 6 }).stars.every(
    (s) => s.source === "forge_xx1"));
});

test("星级: 行宽 gap0 与兵魂 gap-2", () => {
  assert.equal(tipsStarLevelRowData(
    { wStar: 12 }).totalWidth, 300);
  assert.equal(tipsStarLevelRowData(
    { wStar: 3, gap: -2 }).totalWidth,
    71);
  assert.equal(tipsStarLevelRowData(
    { wStar: 3 }).rowWidth, 300);
});

test("星级: wStar 零负缺失零颗小数截尾", () => {
  for (const wStar of
      [0, -1, undefined, null])
    assert.equal(tipsStarLevelRowData(
      { wStar }).count, 0);
  const r =
    tipsStarLevelRowData({ wStar: 2.5 });
  assert.equal(r.count, 2);
  assert.deepEqual(
    r.stars.map((s) => s.index), [1, 2]);
});

test("星级: vis=false 底图仍显空星槽", () => {
  const prev = tipsStarLevelSkinData({
    starImg: STAR_FORGE_SOURCE,
    starVis: true });
  const d = tipsStarLevelSkinData({
    starVis: false, prev });
  assert.equal(d.branch, "hidden");
  assert.equal(d.visible, false);
  assert.equal(d.bgVisible, true);
  assert.equal(d.bgAssigned, false);
  // 图未重赋残留 forge
  assert.equal(d.source,
    STAR_FORGE_SOURCE);
});

test("星级: 移出无清理手工复用全残留", () => {
  const prev = tipsStarLevelSkinData({
    starImg: STAR_FORGE_SOURCE,
    starVis: true });
  const d =
    tipsStarLevelSkinData({ prev });
  assert.equal(d.source,
    STAR_FORGE_SOURCE);
  assert.equal(d.visible, true);
  assert.equal(d.unassigned, 0);
  assert.equal(d.cleanupOnRemove,
    false);
  assert.equal(d.pooled, false);
});

test("星级: setter 任意值不校验空值照赋", () => {
  const d = tipsStarLevelSkinData({
    starImg: "no_such_star",
    starVis: true });
  assert.equal(d.branch, "custom");
  assert.equal(d.source, "no_such_star");
  const e = tipsStarLevelSkinData({
    starImg: null, starVis: 0 });
  assert.equal(e.source, null);
  assert.equal(e.visible, 0);
  assert.equal(e.imgAssigned, true);
  assert.equal(e.branch, "custom");
});

test("星级: 只写无 getter 不关 touch 无意图", () => {
  const d = tipsStarLevelSkinData({});
  assert.equal(d.writeOnly, true);
  assert.equal(d.hasGetter, false);
  assert.equal(d.touchAssigned, false);
  assert.equal(d.redDots, 0);
  assert.deepEqual(
    tipsStarLevelClickIntent(d, "starLv"),
    { kind: "none", target: "starLv",
      reproduced: false });
  assert.equal(
    tipsStarLevelListItemsFor(d)(), null);
  assert.notEqual(
    tipsStarLevelSkinSignature(d),
    tipsStarLevelSkinSignature(null));
});

test("星级: apply 仿皮肤结构赋图与显隐", () => {
  const list =
    buildDrawList(parseExmlSkin(SKIN));
  const d = tipsStarLevelSkinData({
    starImg: STAR_FORGE_SOURCE,
    starVis: true });
  const resIndex = {
    index: new Map([
      ["common_xx_bg", {}],
      ["forge_xx1", {}] ]),
    sheets: new Map() };
  const stats =
    applyTipsStarLevelSkinData(
      list, d, { resIndex });
  const star = list.items.find(
    (i) => i.id === "starLv");
  assert.equal(star.image.source,
    "forge_xx1");
  assert.equal(star.visible, true);
  assert.equal(star.effectiveVisible,
    true);
  assert.equal(stats.sourceHit, 2);
  assert.equal(stats.sourceMissing, 0);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
});

test("星级: apply 空态不改图缺失图计缺失", () => {
  const list =
    buildDrawList(parseExmlSkin(SKIN));
  const empty = tipsStarLevelSkinData({});
  let stats = applyTipsStarLevelSkinData(
    list, empty, {});
  const star = list.items.find(
    (i) => i.id === "starLv");
  assert.equal(star.image.source,
    "common_xx");
  assert.equal(star.visible, false);
  assert.equal(stats.unassigned, 2);
  const custom = tipsStarLevelSkinData({
    starImg: "no_such_star",
    starVis: true });
  stats = applyTipsStarLevelSkinData(
    list, custom, { resIndex: {
      index: new Map([
        ["common_xx_bg", {}] ]),
      sheets: new Map() } });
  assert.equal(stats.sourceHit, 1);
  assert.equal(stats.sourceMissing, 1);
});
