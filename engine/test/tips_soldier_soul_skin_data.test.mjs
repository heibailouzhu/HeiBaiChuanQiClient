// 兵魂 tip TipsSoldierSoulView
// 1:1 数据赋值测试: 合成
// updateStr/close/未 open 喂
// 赋值层, 仿真实
// TipsSoldierSoulSkin 结构核
// apply; 真实资源核对走
// tools/check_skin_view
// tipssoldiersoul=sample
// [0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  tipsSoldierSoulSkinData,
  tipsSoldierSoulClickIntent,
  tipsSoldierSoulListItemsFor,
  applyTipsSoldierSoulSkinData,
  tipsSoldierSoulSkinSignature,
  tipsSoulTotalAttrs,
  tipsSoulBestAttrs,
} from "../src/tips_soldier_soul_skin_data.mjs";

const TABLES = {
  soulOrderRow: (id, lv) => id === 3
    && lv === 9
    ? { attr: [{ type: 91, value: 90 }] }
    : null,
  soulLevelRow: (id, lv) => id === 3
    && lv === 10
    ? { attr: [{ type: 75, value: 200 },
        { type: 84, value: 100 },
        { type: 91, value: 200 }] }
    : null,
  soulStarRow: (id, lv) => id === 3
    && lv === 7
    ? { attribute: [{ type: 9, value: 7 },
        { type: 11, value: 12 },
        { type: 80, value: 100 }] }
    : null,
};
const INFO = { soulOrder: 9, soulLv: 10,
  soulStar: 7, soulTopLine: "91,10" };
const open3 = (extra = {}) =>
  tipsSoldierSoulSkinData({
    input: { ID: 3, TYPE: 1 },
    xy: { x: 100, y: 50 },
    ownWeaponInfo: { 3: INFO },
    tables: TABLES,
    bindLabHeight: 120,
    ...extra });

test("soldierSoulTip: 名称/阶洗炼合并/升级升星段", () => {
  const d = open3();
  assert.equal(d.nameText, "霜之哀伤 [9阶]");
  assert.equal(d.infoFound, true);
  assert.equal(d.unassigned, 0);
  assert.equal(d.x, 100);
  assert.equal(d.y, 50);
  // 阶 91:90 + 洗炼 91:10 合并
  // value2=10 显 (10) 绿段
  assert.match(d.bindRaw, /\+100\(10\)/);
  assert.match(d.bindRaw,
    /\|C:0xeee104&T:\[升级属性\]：10级\|\n/);
  assert.match(d.bindRaw,
    /\|C:0x1affff&T:/);
  assert.ok(d.bindRaw.endsWith(
    "|C:0xeee104&T:[升星属性]|"));
  assert.match(d.bindText, /\[升星属性\]$/);
});

test("soldierSoulTip: 7星 common_xx/星组 y/星属性粉段", () => {
  const d = open3();
  assert.equal(d.starRows.length, 1);
  assert.equal(d.starCount, 7);
  assert.equal(d.starGrpY, 164);
  assert.ok(d.starRows[0].stars.every(
    (s) => s.img === "common_xx" && s.vis));
  assert.match(d.starRows[0].labelRaw,
    /\|C:0xff1ac2&T:/);
  assert.match(d.starRows[0].labelText,
    /物攻：7 - 12/);
});

test("soldierSoulTip: <=6星 forge_xx1/无升级段", () => {
  const d = tipsSoldierSoulSkinData({
    input: { ID: 3, TYPE: 2 },
    xy: { x: 0, y: 0 },
    otherWeaponSoulInfo: { 3: {
      soulOrder: 9, soulLv: 0,
      soulStar: 6, soulTopLine: "" } },
    tables: { ...TABLES,
      soulStarRow: () => ({ attribute: [] }) },
  });
  assert.equal(d.starCount, 6);
  assert.ok(d.starRows[0].stars.every(
    (s) => s.img === "forge_xx1"));
  assert.doesNotMatch(d.bindRaw, /升级属性/);
  assert.equal(d.starRows[0].labelRaw, "");
});

test("soldierSoulTip: s缺失只定位旧文案残留", () => {
  const prev = open3();
  const d = tipsSoldierSoulSkinData({
    input: { ID: 3, TYPE: 9 },
    xy: { x: 1200, y: 700 },
    size: { width: 311, height: 200 },
    ownWeaponInfo: { 3: INFO },
    tables: TABLES,
    prev: { nameText: prev.nameText,
      bindText: prev.bindText,
      xy: prev.xy,
      starRows: prev.starRows,
      starGrpY: prev.starGrpY },
  });
  assert.equal(d.infoFound, false);
  assert.equal(d.nameAssigned, false);
  assert.equal(d.nameText, "霜之哀伤 [9阶]");
  assert.equal(d.starCount, 7);
  assert.equal(d.unassigned, 2);
  // 右/下钳制, xy 存未钳副本
  assert.equal(d.x, 969);
  assert.equal(d.y, 520);
  assert.deepEqual(d.xy, { x: 1200, y: 700 });
});

test("soldierSoulTip: 重复updateStr星行累积不重置y", () => {
  const first = open3();
  const d = open3({
    bindLabHeight: 999,
    prev: { starRows: first.starRows,
      starGrpY: first.starGrpY } });
  assert.equal(d.starRows.length, 2);
  assert.equal(d.starCount, 14);
  assert.equal(d.starGrpY, 164);
});

test("soldierSoulTip: input缺失/input表外id undefined名", () => {
  const bad = tipsSoldierSoulSkinData({
    input: null, xy: { x: 1, y: 2 },
    tables: TABLES });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage, "input");
  assert.equal(bad.nameAssigned, false);
  const d = tipsSoldierSoulSkinData({
    input: { ID: 9, TYPE: 1 },
    xy: { x: 1, y: 2 },
    ownWeaponInfo: { 9: { soulOrder: 1,
      soulLv: 0, soulStar: 0,
      soulTopLine: null } },
    tables: TABLES });
  assert.equal(d.nameText, "undefined [1阶]");
  assert.equal(d.bindRaw, "");
  assert.equal(d.starRows.length, 0);
});

test("soldierSoulTip: 配置缺失/星attribute缺失抛错分段", () => {
  const noCfg = open3({ tables: null });
  assert.equal(noCfg.threw, true);
  assert.equal(noCfg.throwStage, "config");
  assert.equal(noCfg.nameAssigned, true);
  assert.equal(noCfg.bindAssigned, false);
  const noAttr = open3({ tables: {
    ...TABLES,
    soulStarRow: () => ({}) } });
  assert.equal(noAttr.threw, true);
  assert.equal(noAttr.throwStage, "starConfig");
  assert.equal(noAttr.bindAssigned, true);
  assert.equal(noAttr.starCount, 7);
  assert.equal(
    noAttr.starRows[0].labelRaw, null);
  assert.equal(noAttr.x, null);
});

test("soldierSoulTip: close清文案星组xy残留/未open空态", () => {
  const d = open3({ closed: true,
    xy: { x: 1200, y: 700 },
    size: { width: 311, height: 200 } });
  assert.equal(d.nameText, "");
  assert.equal(d.bindText, "");
  assert.equal(d.starRows.length, 0);
  assert.equal(d.starGrpY, null);
  assert.deepEqual(d.xy, { x: 1200, y: 700 });
  assert.equal(d.x, 969);
  const empty = tipsSoldierSoulSkinData({
    opened: false });
  assert.equal(empty.unassigned, 2);
  assert.equal(empty.nameText, null);
  assert.equal(empty.weaponID, 0);
});

test("soldierSoulTip: getTotalAttrs/getBestAttrs怪癖", () => {
  assert.deepEqual(
    tipsSoulBestAttrs("91,10|bad|5"),
    [{ type: 91, value: 10 },
     { type: NaN, value: NaN },
     { type: 5, value: NaN }]);
  const l = [{ type: 91, value: 90 },
    { type: 5, value: 1 }];
  const u = [{ type: 91, value: 10 },
    { type: 7, value: 3 }];
  assert.deepEqual(tipsSoulTotalAttrs(l, u),
    [{ type: 5, value: 1 },
     { type: 7, value: 3, value2: 3 },
     { type: 91, value: 100, value2: 10 }]);
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="TipsSoldierSoulSkin" xmlns:e="http://ns.egret.com/eui" xmlns:w="http://ns.egret.com/wing">
	<e:Group id="strGrp" width="311">
		<e:Image source="9s_bg_2" scale9Grid="3,3,24,24" left="0" bottom="0" right="0" top="0" x="0" y="0" scaleX="1" scaleY="1"/>
		<e:Label id="nameLab" text="霜只哀伤 [9阶]" y="10" size="22" left="15" textColor="0xF0B500" stroke="2"/>
		<e:Label id="bindLab" text="我感觉感觉" y="43" size="20" width="281" left="15" textColor="0xFFFFFF" lineSpacing="4" stroke="2"/>
	</e:Group>
</e:Skin>`;

test("soldierSoulTip: apply仿真实皮肤/点击无意图", () => {
  const skin = parseExmlSkin(SKIN);
  const list = buildDrawList(skin, {});
  const d = open3();
  const stats = applyTipsSoldierSoulSkinData(
    list, d, {});
  assert.equal(stats.nameAssigned, true);
  assert.equal(stats.bindAssigned, true);
  assert.equal(stats.starRowCount, 1);
  assert.equal(stats.starCount, 7);
  assert.deepEqual(stats.hostMissing, []);
  const nameLab = list.items
    .find((i) => i.id === "nameLab");
  assert.equal(nameLab.label.text,
    "霜之哀伤 [9阶]");
  assert.deepEqual(
    tipsSoldierSoulClickIntent(d, "nameLab"),
    { kind: "none", target: "nameLab",
      touchEnabled: false,
      reproduced: false });
  assert.equal(
    tipsSoldierSoulListItemsFor(d)(), null);
  assert.match(
    tipsSoldierSoulSkinSignature(d),
    /霜之哀伤/);
  assert.equal(
    tipsSoldierSoulSkinSignature(null),
    "none");
});
