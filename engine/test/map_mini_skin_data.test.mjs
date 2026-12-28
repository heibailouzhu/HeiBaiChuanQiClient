// 小地图面板 1:1 数据赋值测试:
// 合成 Monster (仿真实行) +
// GameMap 形入参 + 皮肤镜像
// 真实结构 (MapMiniSkin 的 id
// 与默认与真实皮肤一致), 真实
// 资源核对走
// tools/check_skin_view.mjs
// mapmini=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  mapMiniSkinData,
  mapMiniListItemsFor,
  applyMapMiniSkinData,
  mapMiniSkinSignature,
  mapMiniImageSize,
  mapMiniCharRectSource,
} from "../src/map_mini_skin_data.mjs";

const tables = new ConfigTables({
  Monster: {
    158: { entityid: 158, name: "红野猪",
      monsterType: 1 },
    900: { entityid: 900, name: "样本王",
      monsterType: 4 },
  },
});
const self = { recog: 1, x: 1600, y: 800,
  currentX: 25, currentY: 12, isMy: true };
const loaded = {
  tables, mapName: "样本城",
  areaName: "安全区", mapFile: "D001",
  maxWidth: 3200, maxHeight: 1600,
  ismini: true, imageLoaded: true,
  self,
  entities: [
    { recog: 2, x: 640, y: 640,
      isNpc: true },
    { recog: 3, x: 960, y: 960,
      isCharRole: true, mapColor: 3642619 },
    { recog: 4, x: 1280, y: 1280,
      isPet: true },
    { recog: 5, x: 1600, y: 1600,
      actorId: 900 },
    { recog: 6, x: 1920, y: 1920,
      actorId: 158 }],
  teleport: [
    { name: "传送门", posx: 10, posy: 10,
      mapHide: false },
    { name: "隐藏门", posx: 20, posy: 20,
      mapHide: true },
    { name: "远门", posx: 49, posy: 5,
      mapHide: false, nameWidth: 28 }],
  target: { x: 30, y: 12 },
};

test("小地图数据: 图到三档尺寸与 nScale", () => {
  // >28032: /40
  assert.deepEqual(
    mapMiniImageSize(32000, 16000),
    { width: 800, height: 400, tier: 40 });
  // >3840: /36 高够
  assert.deepEqual(
    mapMiniImageSize(7200, 7200),
    { width: 200, height: 200, tier: 36 });
  // >3840: 高<150 抬到 150 宽放大
  const tall = mapMiniImageSize(6400, 3200);
  assert.equal(tall.height, 150);
  assert.equal(tall.width, 300);
  // 否则宽 150
  assert.deepEqual(
    mapMiniImageSize(3200, 1600),
    { width: 150, height: 75, tier: 150 });
  const data = mapMiniSkinData(loaded);
  assert.equal(data.phase, "loaded");
  assert.equal(data.mapSource,
    "map/D001/small.jpg?v=1");
  assert.equal(data.nScale, 3200 / 150);
  assert.equal(data.nameLabel, "样本城");
  assert.equal(data.areaName, "安全区");
  assert.equal(data.areaColor, 2682369);
  assert.equal(data.xyText, "25:12");
  assert.equal(data.unassigned, 0);
  assert.equal(data.isMayrecog, 1);
  assert.equal(data.myRect.source,
    "map_dian_7");
  assert.equal(data.myRect.visible, true);
  assert.equal(data.myRect.blink, true);
  assert.equal(data.myRect.x, 75);
  assert.equal(data.myRect.y, 37.5);
  // 图高 75<150: miniGroup.y 下限
  // -75+150=75 为正怪癖
  assert.deepEqual(data.miniGroup,
    { x: 0, y: 75 });
});

test("小地图数据: 传送点下标与实体点", () => {
  const data = mapMiniSkinData(loaded);
  assert.equal(data.teleportHidden, 1);
  assert.equal(data.teleports.length, 2);
  const [gate, far] = data.teleports;
  assert.equal(gate.index, 0);
  // 箭头 x=posx*64/nScale-1
  assert.equal(gate.arrowX,
    10 * 64 / (3200 / 150) - 1);
  assert.equal(gate.arrowY,
    (10 * 64 - 20) / (3200 / 150) - 4);
  assert.equal(gate.labelX, gate.arrowX + 8);
  // 远门下标 2 保留 (稀疏), 名改左侧
  assert.equal(far.index, 2);
  assert.equal(far.labelX,
    far.arrowX - 28 - 3);
  // 自己不建点, npc/玩家/宠物/
  // Boss/小怪五点
  assert.deepEqual(data.dots.map(
    (d) => [d.recog, d.source]),
    [[2, "map_dian_3"], [3, "map_dian_1"],
     [4, "map_dian_6"], [5, "map_boss"],
     [6, "map_dian_5"]]);
  assert.equal(data.dots[0].x,
    640 / (3200 / 150));
  assert.equal(data.dots[0].infPos, false);
  // 目标 grip2Point/nScale, 路线单图
  assert.equal(data.targetVisible, true);
  assert.deepEqual(data.targetPos, {
    x: (30 * 64 + 32) / (3200 / 150),
    y: (12 * 64 + 32) / (3200 / 150) });
  assert.equal(data.route.source, "map_xian");
  assert.ok(data.route.width > 0);
  // 目标在正东同高: 角度 180
  assert.equal(data.route.rotation, 180);
  // target x=0 真值对象也显
  const zero = mapMiniSkinData({
    ...loaded, target: { x: 0, y: 0 } });
  assert.equal(zero.targetVisible, true);
  const none = mapMiniSkinData({
    ...loaded, target: null });
  assert.equal(none.targetVisible, false);
  assert.equal(none.route, null);
});

test("小地图数据: 初始/加载/非 mini 三态", () => {
  // 初始: nameLabel 残留皮肤「测试」
  const init = mapMiniSkinData({ tables });
  assert.equal(init.phase, "initial");
  assert.equal(init.nameLabel, null);
  assert.equal(init.mapSource, null);
  assert.equal(init.nScale, 0);
  assert.equal(init.myRect.visible, false);
  assert.equal(init.unassigned, 1);
  // 加载中: 名已赋, nScale=0 点除零
  const loading = mapMiniSkinData({
    ...loaded, imageLoaded: false });
  assert.equal(loading.phase, "loading");
  assert.equal(loading.nameLabel, "样本城");
  assert.equal(loading.nScale, 0);
  assert.equal(loading.teleports.length, 0);
  assert.equal(loading.dots[0].x, Infinity);
  assert.equal(loading.dots[0].infPos, true);
  assert.equal(loading.myRect.infPos, true);
  assert.equal(loading.unassigned, 1);
  // 非 mini: 窗 150x150, 点不建,
  // 名仍赋, myRect 隐
  const non = mapMiniSkinData({
    ...loaded, ismini: false });
  assert.equal(non.phase, "nonmini");
  assert.equal(non.windowWidth, 150);
  assert.equal(non.windowHeight, 150);
  assert.equal(non.nameLabel, "样本城");
  assert.equal(non.dots.length, 0);
  assert.equal(non.myRect.visible, false);
  assert.equal(non.areaName, "安全区");
});

test("小地图数据: teleport 假尺寸段跳过", () => {
  const data = mapMiniSkinData({
    ...loaded, teleport: null });
  assert.equal(data.phase, "loaded");
  // nScale 残留 0, 图尺寸未赋
  assert.equal(data.nScale, 0);
  assert.equal(data.imageWidth, null);
  assert.equal(data.teleports.length, 0);
  assert.equal(data.dots[0].infPos, true);
  // 闪烁 Tween 仍挂
  assert.equal(data.myRect.blink, true);
});

test("小地图数据: hover/右键/手机缩放", () => {
  const hov = mapMiniSkinData({
    ...loaded,
    hover: { localX: 75, localY: 112.5 } });
  // (local-miniGroup)*nScale/64
  assert.equal(hov.postX, 25);
  assert.equal(hov.postY,
    Math.floor((112.5 - 75)
      * (3200 / 150) / 64));
  assert.equal(hov.xyText,
    `${hov.postX}:${hov.postY}`);
  // ismini 假 mouseMove 不动
  const non = mapMiniSkinData({
    ...loaded, ismini: false,
    hover: { localX: 75, localY: 75 } });
  assert.equal(non.postX, 0);
  assert.equal(non.xyText, "25:12");
  // osMove 时 updatePlayerXY 不赋
  const moving = mapMiniSkinData({
    ...loaded, osMove: true });
  assert.equal(moving.xyText, null);
  const phone = mapMiniSkinData({
    ...loaded, isPhone: true,
    isRightClick: true });
  assert.equal(phone.scale, 0.9);
  assert.equal(phone.alpha, 0.5);
});

test("小地图数据: 缺行截断与名字色", () => {
  const data = mapMiniSkinData({
    ...loaded,
    entities: [
      { recog: 7, x: 0, y: 0, actorId: 999 },
      { recog: 8, x: 0, y: 0, actorId: 158 }] });
  assert.equal(data.monsterMissing, 1);
  assert.equal(data.dotsTruncated, 1);
  assert.equal(data.dots.length, 0);
  assert.equal(data.unassigned, 2);
  // 无 propSet 跳过不截断
  const noProp = mapMiniSkinData({
    ...loaded,
    entities: [
      { recog: 7, x: 0, y: 0,
        actorId: 999, hasPropSet: false },
      { recog: 8, x: 0, y: 0, actorId: 158 }] });
  assert.deepEqual(noProp.dots.map(
    (d) => d.recog), [8]);
  assert.equal(mapMiniCharRectSource(37127),
    "map_dian_3");
  assert.equal(mapMiniCharRectSource(0),
    "map_dian_4");
});

test("小地图数据: 签名与无 List", () => {
  const data = mapMiniSkinData(loaded);
  assert.equal(mapMiniSkinSignature(data),
    JSON.stringify(data));
  assert.equal(mapMiniSkinSignature(null),
    "none");
  assert.equal(
    mapMiniListItemsFor(data)({}), null);
  assert.deepEqual(data.deadNodes,
    ["clickBtn"]);
});

// 皮肤镜像: id/默认与真实
// MapMiniSkin 一致
const SKIN = `<?xml version="1.0"?>
<e:Skin class="MapMiniSkin"
  xmlns:e="http://ns.egret.com/eui"
  width="155" height="179">
  <e:Image id="clickBtn" width="158"
    height="26" x="-4" y="0"
    source="m_map_k2"/>
  <e:Image x="130" y="3"
    source="map_fangda"/>
  <e:Label id="nameLabel" text="测试"
    size="18" x="4" y="5" width="146"/>
  <e:Group id="mapGroup" width="150"
    height="150" right="1" y="27">
    <e:Group id="miniGroup">
      <e:Image id="miniImage"/>
      <e:Group id="teleportGroup"/>
      <e:Group id="arrowGroup"/>
      <e:Group id="rectGroup"/>
      <e:Image id="myRect" x="68" y="112"
        source="map_dian_7"/>
      <e:Image id="targetImage"
        source="map_target"/>
      <e:Image id="routeImage" width="20"
        height="6" source="map_xian"
        visible="false"/>
    </e:Group>
    <e:Label id="xyLabel" text=""/>
    <e:Label id="areaName" text=""/>
  </e:Group>
</e:Skin>`;

test("小地图赋值: 绘制清单合成动态点", () => {
  const skin = parseExmlSkin(SKIN);
  const list = buildDrawList(skin, {});
  const data = mapMiniSkinData(loaded);
  const stats = applyMapMiniSkinData(
    list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.teleports, 2);
  assert.equal(stats.dots, 5);
  assert.equal(stats.synthImages, 7);
  assert.equal(stats.synthLabels, 2);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("nameLabel").label.text,
    "样本城");
  assert.equal(byId("areaName").label.text,
    "安全区");
  assert.equal(byId("xyLabel").label.text,
    "25:12");
  assert.equal(byId("targetImage").visible,
    true);
  assert.equal(byId("routeImage").visible,
    true);
  assert.equal(byId("myRect").visible, true);
  assert.equal(
    byId("miniImage").runtimeData.mapSource,
    "map/D001/small.jpg?v=1");
  assert.equal(
    byId("clickBtn").runtimeData.deadNode,
    true);
  const dots = list.items.filter(
    (i) => i.id === "charDot");
  assert.equal(dots.length, 5);
  assert.equal(dots[3].image.source,
    "map_boss");
  // 初始态 nameLabel 残留「测试」
  const list2 = buildDrawList(
    parseExmlSkin(SKIN), {});
  applyMapMiniSkinData(list2,
    mapMiniSkinData({ tables }));
  assert.equal(list2.items.find(
    (i) => i.id === "nameLabel").label.text,
    "测试");
});
