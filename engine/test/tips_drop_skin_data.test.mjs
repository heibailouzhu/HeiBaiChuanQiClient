// 掉落名 tip TipsDropView 1:1
// 数据赋值测试: 合成
// onResizeUI/close/RESIZE/
// 未 open 喂赋值层, 仿真实
// TipsDropSkin 结构核 apply;
// 真实资源核对走
// tools/check_skin_view
// tipsdrop=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  tipsDropSkinData,
  tipsDropHtmlSegments,
  tipsDropClickIntent,
  tipsDropListItemsFor,
  applyTipsDropSkinData,
  tipsDropSkinSignature,
} from "../src/tips_drop_skin_data.mjs";

test("dropTip: 多行掉落名+居中偏移", () => {
  const d = tipsDropSkinData({
    input: "金币\n裁决之杖",
    xy: { x: 200, y: 100 },
    textWidth: 56 });
  assert.equal(d.text, "金币\n裁决之杖");
  assert.equal(d.data, "金币\n裁决之杖");
  // x 先定位 200 再 -=56/2
  assert.equal(d.x, 172);
  assert.equal(d.y, 100);
  assert.equal(d.centerOffset, 28);
  assert.equal(d.unassigned, 0);
  assert.equal(d.skinName,
    "TipsDropSkin");
});

test("dropTip: HTML富文本段/实体/未知标签", () => {
  const r = tipsDropHtmlSegments(
    '<font color="#ff0000" size="20">红</font>'
    + "<u>下</u><br>a&lt;b<span>x</span>");
  assert.equal(r.text, "红下\na<bx");
  assert.equal(r.segments[0].color,
    0xff0000);
  assert.equal(r.segments[0].size, 20);
  assert.equal(r.segments[1].underline,
    true);
  assert.equal(r.unparsedHtml, 2);
  const d = tipsDropSkinData({
    input: 123, xy: { x: 0, y: 0 },
    textWidth: 20 });
  assert.equal(d.text, "123");
  assert.equal(d.data, 123);
});

test("dropTip: xy原引用覆盖基类副本", () => {
  const xy = { x: 10, y: 20 };
  const d = tipsDropSkinData({
    input: "金币", xy, textWidth: 28 });
  assert.equal(d.xy, xy);
  assert.equal(d.x, -4);
});

test("dropTip: 假值只定位残留无居中", () => {
  for (const input of ["", 0, null,
      undefined]) {
    const d = tipsDropSkinData({
      input, xy: { x: 500, y: 500 },
      prevData: "旧入参",
      prevText: "旧文案",
      prevXy: { x: 10, y: 20 } });
    assert.equal(d.x, 500);
    assert.equal(d.y, 500);
    assert.deepEqual(d.xy,
      { x: 500, y: 500 });
    assert.equal(d.text, "旧文案");
    assert.equal(d.data, "旧入参");
    assert.equal(d.centerOffset, 0);
    assert.equal(d.textAssigned, false);
    assert.equal(d.unassigned, 1);
  }
});

test("dropTip: xy缺失抛错全残留", () => {
  const d = tipsDropSkinData({
    input: "新文案", xy: null,
    prevData: "旧入参",
    prevText: "旧文案",
    prevXy: { x: 10, y: 20 } });
  assert.equal(d.threw, true);
  assert.equal(d.text, "旧文案");
  assert.equal(d.data, "旧入参");
  assert.equal(d.x, 10);
  assert.equal(d.y, 20);
  assert.equal(d.textAssigned, false);
  assert.equal(d.unassigned, 0);
});

test("dropTip: 右下钳制后居中/无左上钳制", () => {
  const d = tipsDropSkinData({
    input: "金币",
    xy: { x: 1200, y: 700 },
    stage: { width: 1280, height: 720 },
    size: { width: 125, height: 30 },
    textWidth: 28 });
  // 钳 x=1155 后再 -=14
  assert.equal(d.x, 1141);
  assert.equal(d.y, 690);
  assert.deepEqual(d.xy,
    { x: 1200, y: 700 });
  const neg = tipsDropSkinData({
    input: "金币",
    xy: { x: -50, y: -20 },
    textWidth: 28 });
  assert.equal(neg.x, -64);
  assert.equal(neg.y, -20);
});

test("dropTip: close空函数全残留/RESIZE丢居中", () => {
  const closed = tipsDropSkinData({
    input: "金币\n元宝",
    xy: { x: 200, y: 100 },
    textWidth: 28, closed: true });
  assert.equal(closed.opened, false);
  // 与 buff/money 不同: close
  // 什么都不清
  assert.equal(closed.text, "金币\n元宝");
  assert.equal(closed.data, "金币\n元宝");
  assert.equal(closed.x, 186);
  assert.deepEqual(closed.xy,
    { x: 200, y: 100 });
  const resized = tipsDropSkinData({
    xy: { x: 200, y: 100 },
    resized: true,
    prevData: "金币",
    prevText: "金币",
    prevXy: { x: 200, y: 100 } });
  // RESIZE (null,xy): 重定位
  // 无居中偏移, 文案残留
  assert.equal(resized.x, 200);
  assert.equal(resized.centerOffset, 0);
  assert.equal(resized.text, "金币");
  assert.equal(resized.textAssigned,
    false);
});

test("dropTip: 未open空态/点击透出/签名", () => {
  const empty = tipsDropSkinData({
    opened: false });
  assert.equal(empty.textAssigned, false);
  assert.equal(empty.unassigned, 1);
  assert.equal(empty.touchEnabled, false);
  assert.equal(empty.touchChildren,
    false);
  assert.deepEqual(
    tipsDropClickIntent(empty, "x"),
    { kind: "none", target: "x",
      touchEnabled: false,
      reproduced: false });
  assert.notEqual(
    tipsDropSkinSignature(empty),
    "none");
  assert.equal(
    tipsDropSkinSignature(null),
    "none");
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="TipsDropSkin" xmlns:e="http://ns.egret.com/eui" height="30">
<e:Group bottom="0" width="125">
<e:Image left="0" right="0" top="0" bottom="0" source="com_bg_kuang_xian3" scale9Grid="5,5,34,34"/>
<e:Label id="txt" text="" left="6" right="4" top="8" bottom="8" size="14" textColor="0xe5ddcf" stroke="1" lineSpacing="3"/>
</e:Group>
</e:Skin>`;

test("dropTip: apply txt赋值/定位居中", () => {
  const d = tipsDropSkinData({
    input: "金币\n元宝",
    xy: { x: 200, y: 100 },
    textWidth: 28 });
  const list = buildDrawList(
    parseExmlSkin(SKIN),
    { listItemsFor:
        tipsDropListItemsFor(d) });
  const stats =
    applyTipsDropSkinData(list, d);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.textAssigned, true);
  const lab = list.items.find(
    (i) => i.id === "txt");
  assert.equal(lab.runtimeData.text,
    "金币\n元宝");
  assert.equal(lab.label.text,
    "金币\n元宝");
  assert.equal(lab.runtimeData.x, 186);
  assert.equal(
    lab.runtimeData.centerOffset, 14);
  const empty = tipsDropSkinData({
    opened: false });
  const list2 = buildDrawList(
    parseExmlSkin(SKIN), {});
  const stats2 =
    applyTipsDropSkinData(list2, empty);
  assert.equal(stats2.textAssigned,
    false);
  assert.equal(stats2.unassigned, 1);
});
