// 大地图面板 1:1 数据赋值测试:
// 合成 SkillsLevelConf 55/58 +
// Monster (仿真实行) + GameMap
// 形入参 + 皮肤镜像真实结构
// (MapMaxSkin 的 id 与默认与
// 真实皮肤一致), 真实资源核对
// 走 tools/check_skin_view.mjs
// mapmax=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  mapMaxSkinData,
  mapMaxListItemsFor,
  applyMapMaxSkinData,
  mapMaxSkinSignature,
  mapMaxCharRectSource,
  mapMaxGrip2Point,
  mapMaxPoint2Grip,
} from "../src/map_max_skin_data.mjs";

const tables = new ConfigTables({
  SkillsLevelConf: {
    55: { 1: { id: 55, level: 1,
        skillName: "skillicon_ty2",
        cooldownTime: 40000 },
      2: { id: 55, level: 2,
        skillName: "skillicon_ty2",
        cooldownTime: 20000 } },
    58: { 1: { id: 58, level: 1,
        skillName: "skillicon_ty5",
        cooldownTime: 1000 } },
  },
  Monster: {
    158: { entityid: 158, name: "红野猪",
      monsterType: 1 },
    900: { entityid: 900, name: "样本王",
      monsterType: 4 },
  },
});
const self = { recog: 1, x: 6400, y: 3200,
  currentX: 100, currentY: 50,
  pathXY: { x: 110, y: 60 },
  aStarPatch: [
    { X: 100, Y: 50 }, { X: 102, Y: 52 },
    { X: 104, Y: 54 }, { X: 106, Y: 56 },
    { X: 108, Y: 58 }, { X: 110, Y: 60 }] };
const loaded = {
  tables, mapName: "样本城",
  areaName: "安全区", mapFile: "D001",
  maxWidth: 6400,
  smallImage: { textureWidth: 800,
    textureHeight: 400,
    url: "map/D001/small.jpg?v=1" },
  self, ismini: true,
  npcs: [{ recog: 2, x: 1280, y: 1280 }],
  chars: [
    { recog: 1, x: 6400, y: 3200,
      isMy: true },
    { recog: 3, x: 1920, y: 1920,
      isCharRole: true, mapColor: 3642619 },
    { recog: 4, x: 2560, y: 2560,
      isPet: true },
    { recog: 5, x: 3200, y: 3200,
      actorId: 900 },
    { recog: 6, x: 3840, y: 3840,
      actorId: 158 }],
  teleport: [
    { name: "传送门", posx: 10, posy: 10,
      mapHide: false },
    { name: "隐藏门", posx: 20, posy: 20,
      mapHide: true },
    { name: "远门", posx: 99, posy: 5,
      mapHide: false, nameWidth: 28 }],
};

test("大地图数据: 图到缩放与窗口尺寸", () => {
  const data = mapMaxSkinData(loaded);
  assert.equal(data.loaded, true);
  assert.equal(data.mapSource,
    "map/D001/small.jpg?v=1");
  assert.equal(data.nScale, 8);
  assert.equal(data.imageWidth, 800);
  assert.equal(data.imageHeight, 400);
  assert.equal(data.windowWidth, 856);
  assert.equal(data.windowHeight, 573);
  assert.equal(data.nameLabel, "样本城");
  assert.equal(data.areaName, "安全区");
  assert.equal(data.tipsLabel,
    "单击目标点可以自动寻路");
  assert.deepEqual(data.myRect, {
    recog: 1, source: "map_my",
    x: 800, y: 400, nanPos: false });
  assert.equal(data.xyText, "100:50");
  assert.equal(data.unassigned, 0);
});

test("大地图数据: 传送点/实体点/路线", () => {
  const data = mapMaxSkinData(loaded);
  assert.equal(data.teleportHidden, 1);
  assert.equal(data.teleports.length, 2);
  const [gate, far] = data.teleports;
  assert.equal(gate.arrowSource,
    "map_jiantou");
  assert.equal(gate.arrowX, 80);
  assert.equal(gate.arrowY, 77.5);
  assert.equal(gate.labelX, 88);
  assert.equal(gate.labelY, 77.5);
  assert.equal(gate.widthEstimated, true);
  // 远门 x+300>800 改左侧
  assert.equal(far.arrowX, 792);
  assert.equal(far.labelX, 792 - 28 - 3);
  assert.equal(far.labelY, 37.5);
  // 自己不建点, 其余 5 点
  assert.deepEqual(data.dots.map(
    (d) => [d.recog, d.source]),
    [[2, "map_dian_3"], [3, "map_dian_1"],
     [4, "map_dian_6"], [5, "map_boss"],
     [6, "map_dian_5"]]);
  assert.equal(data.dots[0].x, 160);
  assert.equal(data.dots[0].anchorOffsetX, 3);
  assert.equal(data.dots[0].anchorOffsetY,
    null);
  // 目标 grip2Point/nScale
  assert.equal(data.targetVisible, true);
  assert.deepEqual(data.target,
    { x: (110 * 64 + 32) / 8,
      y: (60 * 64 + 32) / 8 });
  // 路线步长 floor(8/4)=2, mpa_way
  assert.equal(data.route.length, 3);
  assert.equal(data.route[0].source,
    "mpa_way");
  assert.equal(data.route[0].x,
    (100 * 64 + 32) / 8 - 4);
});

test("大地图数据: 技能格与 CD 定时器", () => {
  const data = mapMaxSkinData({
    ...loaded, prevSkillArr: 2,
    nowMs: 10000,
    userSkills: {
      55: { nLevel: 2, dwResumeTick: 25000 },
      58: { nLevel: 1, dwResumeTick: 9000 },
    } });
  assert.deepEqual(data.skills.map(
    (s) => [s.key, s.icon, s.id, s.types]),
    [[55, "skillicon_ty2", 55, 1],
     [58, "skillicon_ty5", 58, 1]]);
  assert.equal(data.skills[0].hoverTip,
    "点击后回城");
  assert.equal(data.skills[1].hoverTip,
    "点击后消耗飞鞋进行随机传送");
  // 55 冷却中 (该级 CD20000 剩15000)
  assert.deepEqual(data.skills[0].cd,
    { cooldownTime: 20000, remainMs: 15000 });
  // 58 已到期不冷却
  assert.equal(data.skills[1].cd, null);
  assert.equal(data.cooling, 1);
  assert.equal(data.cdTimerRunning, true);
  // skillArr 跨开累加
  assert.equal(data.skillArrLen, 4);
  assert.equal(data.closeThrows, false);
  // 无冷却 open 立即停定时器
  const idle = mapMaxSkinData(loaded);
  assert.equal(idle.cooling, 0);
  assert.equal(idle.cdTimerRunning, false);
});

test("大地图数据: 图未到 NaN 点与残留", () => {
  const data = mapMaxSkinData({
    ...loaded, smallImage: null });
  assert.equal(data.loaded, false);
  assert.equal(data.nScale, null);
  assert.equal(data.nameLabel, null);
  assert.equal(data.teleports.length, 0);
  assert.equal(data.route.length, 0);
  assert.equal(data.dots[0].nanPos, true);
  assert.equal(data.dots[0].x, null);
  assert.equal(data.myRect.nanPos, true);
  assert.equal(data.unassigned, 1);
  // 陈旧图 url 不符忽略
  const stale = mapMaxSkinData({
    ...loaded,
    smallImage: { textureWidth: 800,
      textureHeight: 400,
      url: "map/D999/small.jpg?v=1" } });
  assert.equal(stale.loaded, false);
  assert.equal(stale.staleImage, true);
  // open 入参覆盖 mapSource
  const arg = mapMaxSkinData({
    ...loaded, openArg: "custom.jpg",
    smallImage: { textureWidth: 400,
      textureHeight: 400, url: "custom.jpg" } });
  assert.equal(arg.loaded, true);
  assert.equal(arg.imageHeight, 800);
});

test("大地图数据: 召集 tips 与 hover 坐标", () => {
  const team = mapMaxSkinData({
    ...loaded, summonClick: 1 });
  assert.equal(team.type, 1);
  assert.equal(team.tipsGroupVisible, true);
  assert.equal(team.descFlow,
    "是否消耗 |C:0xe50000&T:队伍召集令x1| "
    + "召唤队友\n召唤位置：|C:0xff7700&T:"
    + "样本城（100：50）|");
  assert.equal(team.descText,
    "是否消耗 队伍召集令x1 召唤队友\n"
    + "召唤位置：样本城（100：50）");
  assert.deepEqual(team.summonSend,
    { sys: 0, msg: 26, type: 1 });
  const guild = mapMaxSkinData({
    ...loaded, summonClick: 2 });
  assert.match(guild.descText, /行会召集令/);
  // 无点击 tipsGroup 隐, type 残留
  const idle = mapMaxSkinData({
    ...loaded, prevType: 2 });
  assert.equal(idle.tipsGroupVisible, false);
  assert.equal(idle.type, 2);
  assert.equal(idle.descText, null);
  // hover 坐标 floor(local*nScale/64)
  const hov = mapMaxSkinData({
    ...loaded, hover: { localX: 100,
      localY: 50 } });
  assert.equal(hov.postX, 12);
  assert.equal(hov.postY, 6);
  assert.equal(hov.xyText, "12:6");
  // ismini 假 mouseMove 全不动
  const noMini = mapMaxSkinData({
    ...loaded, ismini: false,
    hover: { localX: 100, localY: 50 } });
  assert.equal(noMini.postX, 0);
  assert.equal(noMini.xyText, "100:50");
});

test("大地图数据: 缺行截断与 close 抛错", () => {
  // Monster 缺行中断后续实体
  const data = mapMaxSkinData({
    ...loaded,
    chars: [
      { recog: 7, x: 0, y: 0, actorId: 999 },
      { recog: 8, x: 0, y: 0, actorId: 158 }] });
  assert.equal(data.monsterMissing, 1);
  assert.equal(data.dotsTruncated, 1);
  assert.deepEqual(data.dots.map(
    (d) => d.recog), [2]);
  // 首格缺行次格有行 close 抛错
  const partial = new ConfigTables({
    SkillsLevelConf: {
      58: { 1: { id: 58, level: 1,
        skillName: "skillicon_ty5",
        cooldownTime: 1000 } } },
  });
  const p = mapMaxSkinData({
    ...loaded, tables: partial,
    npcs: [], chars: [] });
  assert.equal(p.skills[0].assigned, false);
  assert.equal(p.skills[1].assigned, true);
  assert.equal(p.skillArrLen, 1);
  assert.equal(p.closeThrows, true);
  assert.equal(p.unassigned, 1);
  // 名字色全表
  assert.equal(mapMaxCharRectSource(15107398),
    "map_dian_2");
  assert.equal(mapMaxCharRectSource(37127),
    "map_dian_3");
  assert.equal(mapMaxCharRectSource(65435),
    "map_dian_8");
  assert.equal(mapMaxCharRectSource(14549407),
    "map_dian_9");
  assert.equal(mapMaxCharRectSource(4513277),
    "map_dian_10");
  assert.equal(mapMaxCharRectSource(7873229),
    "map_dian_11");
  assert.equal(mapMaxCharRectSource(0),
    "map_dian_4");
  assert.equal(mapMaxGrip2Point(3), 224);
  assert.equal(mapMaxPoint2Grip(224), 3);
});

test("大地图数据: 签名与无 List", () => {
  const data = mapMaxSkinData(loaded);
  assert.equal(mapMaxSkinSignature(data),
    JSON.stringify(data));
  assert.equal(mapMaxSkinSignature(null),
    "none");
  assert.equal(
    mapMaxListItemsFor(data)({}), null);
  assert.deepEqual(data.deadNodes,
    ["txt_name", "routeImage"]);
});

// 皮肤镜像: id/默认与真实
// MapMaxSkin 一致 (子皮肤引用
// 不展开, skill 格空组)
const SKIN = `<?xml version="1.0"?>
<e:Skin class="MapMaxSkin"
  xmlns:e="http://ns.egret.com/eui"
  width="912" height="646">
  <e:Image id="dragDropUI"
    source="com_bg_kuang_5_png"
    left="0" right="0" top="0" bottom="0"/>
  <e:Label id="txt_name" size="24"
    text="地图"/>
  <e:Button id="btn_close" label=""/>
  <e:Group id="mapGroup" top="61" left="27"
    right="29" bottom="112">
    <e:Image id="mapImage"/>
    <e:Group id="teleportNameGroup"/>
    <e:Group id="teleportImageGroup"/>
    <e:Group id="routeGroup"/>
    <e:Group id="rectGroup"/>
    <e:Image id="routeImage" width="20"
      height="6" source="map_xian"
      visible="false"/>
    <e:Image id="targetImage"
      source="map_target" visible="false"/>
    <e:Image id="myRect" source="map_my"
      x="428" y="289"/>
  </e:Group>
  <e:Label id="xyLabel" text=""/>
  <e:Label id="areaName" text=""/>
  <e:Label id="nameLabel" text=""/>
  <e:Group height="70" bottom="31">
    <e:Image id="troopsImage"
      source="skillicon_ty8"/>
    <e:Image id="guildImage"
      source="skillicon_ty9"/>
    <e:Group id="skill0"/>
    <e:Group id="skill1"/>
    <e:Label id="tipsLabel" text=""/>
  </e:Group>
  <e:Group id="tipsGroup" visible="false">
    <e:Label id="descLabel"
      text="是否消耗\\n测试"/>
    <e:Button id="btn_close2" label=""/>
    <e:Button id="okButton" label="确   定"/>
    <e:Button id="cancelButton"
      label="取   消"/>
  </e:Group>
</e:Skin>`;

test("大地图赋值: 绘制清单合成动态点", () => {
  const skin = parseExmlSkin(SKIN);
  const list = buildDrawList(skin, {});
  const data = mapMaxSkinData({
    ...loaded, summonClick: 1 });
  const stats = applyMapMaxSkinData(
    list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.teleports, 2);
  assert.equal(stats.dots, 5);
  assert.equal(stats.routeDots, 3);
  assert.equal(stats.synthImages, 10);
  assert.equal(stats.synthLabels, 2);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("tipsLabel").label.text,
    "单击目标点可以自动寻路");
  assert.equal(byId("nameLabel").label.text,
    "样本城");
  assert.equal(byId("areaName").label.text,
    "安全区");
  assert.equal(byId("xyLabel").label.text,
    "100:50");
  assert.equal(byId("targetImage").visible,
    true);
  assert.equal(byId("tipsGroup").visible,
    true);
  assert.match(byId("descLabel").label.text,
    /队伍召集令/);
  assert.equal(
    byId("mapImage").runtimeData.mapSource,
    "map/D001/small.jpg?v=1");
  assert.equal(
    byId("skill0").runtimeData.skill.icon,
    "skillicon_ty2");
  // 死节点保持皮肤默认
  assert.equal(byId("txt_name").label.text,
    "地图");
  assert.equal(byId("routeImage").visible,
    false);
  assert.equal(
    byId("routeImage").runtimeData.deadNode,
    true);
  const dots = list.items.filter(
    (i) => i.id === "charDot");
  assert.equal(dots.length, 5);
  assert.equal(dots[3].image.source,
    "map_boss");
});
