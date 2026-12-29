// Buff/通用文本 tip
// TipsBuffView 1:1 数据赋值
// 测试: 合成 onResizeUI/close/
// 未 open 喂赋值层, 仿真实
// TipsBuffSkin 结构核 apply;
// 真实资源核对走
// tools/check_skin_view
// tipsbuff=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  tipsBuffSkinData,
  tipsBuffClickIntent,
  tipsBuffListItemsFor,
  applyTipsBuffSkinData,
  tipsBuffSkinSignature,
} from "../src/tips_buff_skin_data.mjs";

test("buffTip: 纯文本不trim不补换行", () => {
  const d = tipsBuffSkinData({
    input: "  攻击+10  ",
    xy: { x: 100, y: 50 } });
  assert.equal(d.text, "  攻击+10  ");
  assert.equal(d.data, "  攻击+10  ");
  assert.equal(d.x, 100);
  assert.equal(d.y, 50);
  assert.equal(d.unassigned, 0);
  assert.equal(d.skinName,
    "TipsBuffSkin");
});

test("buffTip: 非字符串真值拼串/xy原引用", () => {
  const xy = { x: 1, y: 2 };
  const d = tipsBuffSkinData({
    input: 123, xy });
  assert.equal(d.text, "123");
  assert.equal(d.data, 123);
  // 旧 data 分支 xy=原引用
  // 覆盖基类副本
  assert.equal(d.xy, xy);
  const d2 = tipsBuffSkinData({
    input: {}, xy: { x: 0, y: 0 } });
  assert.equal(d2.text,
    "[object Object]");
});

test("buffTip: 假值入参只定位文案残留", () => {
  for (const input of ["", 0, null,
      undefined]) {
    const d = tipsBuffSkinData({
      input, xy: { x: 500, y: 500 },
      prevData: "旧入参",
      prevText: "旧文案",
      prevXy: { x: 10, y: 20 } });
    // 与货币 tip 不同: 基类
    // 定位无条件跑, 位置更新
    assert.equal(d.x, 500);
    assert.equal(d.y, 500);
    assert.deepEqual(d.xy,
      { x: 500, y: 500 });
    assert.equal(d.text, "旧文案");
    assert.equal(d.data, "旧入参");
    assert.equal(d.textAssigned, false);
    assert.equal(d.threw, false);
    assert.equal(d.unassigned, 1);
  }
});

test("buffTip: xy缺失抛错全残留", () => {
  const d = tipsBuffSkinData({
    input: "新文案", xy: null,
    prevData: "旧入参",
    prevText: "旧文案",
    prevXy: { x: 10, y: 20 } });
  assert.equal(d.threw, true);
  assert.equal(d.text, "旧文案");
  assert.equal(d.data, "旧入参");
  assert.deepEqual(d.xy, { x: 10, y: 20 });
  assert.equal(d.x, 10);
  assert.equal(d.textAssigned, false);
  assert.equal(d.unassigned, 0);
});

test("buffTip: 定位右下钳制无左上/close残留", () => {
  const d = tipsBuffSkinData({
    input: "d",
    xy: { x: 1200, y: 700 },
    stage: { width: 1280, height: 720 },
    size: { width: 200, height: 100 } });
  assert.equal(d.x, 1080);
  assert.equal(d.y, 620);
  assert.deepEqual(d.xy,
    { x: 1200, y: 700 });
  const neg = tipsBuffSkinData({
    input: "d", xy: { x: -50, y: -20 } });
  assert.equal(neg.x, -50);
  assert.equal(neg.y, -20);
  const closed = tipsBuffSkinData({
    input: "d", xy: { x: 30, y: 40 },
    closed: true });
  assert.equal(closed.opened, false);
  assert.equal(closed.text, "");
  assert.equal(closed.data, null);
  assert.deepEqual(closed.xy,
    { x: 30, y: 40 });
  assert.equal(closed.x, 30);
});

test("buffTip: 未open空态/点击透出/签名", () => {
  const empty = tipsBuffSkinData({
    opened: false });
  assert.equal(empty.textAssigned, false);
  assert.equal(empty.unassigned, 1);
  assert.equal(empty.touchEnabled, false);
  assert.equal(empty.touchChildren,
    false);
  assert.deepEqual(
    tipsBuffClickIntent(empty, "x"),
    { kind: "none", target: "x",
      touchEnabled: false,
      reproduced: false });
  assert.notEqual(
    tipsBuffSkinSignature(empty),
    "none");
  assert.equal(
    tipsBuffSkinSignature(null),
    "none");
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="TipsBuffSkin" xmlns:e="http://ns.egret.com/eui">
<e:Image source="9s_bg_2" scale9Grid="3,3,24,24" left="0" right="0" top="0" bottom="0"/>
<e:Label id="txt" left="6" right="6" top="6" bottom="6" size="20" textColor="0xe5ddcf" stroke="2" lineSpacing="3"/>
</e:Skin>`;

test("buffTip: apply txt赋值/定位", () => {
  const d = tipsBuffSkinData({
    input: "攻击+10",
    xy: { x: 100, y: 50 } });
  const list = buildDrawList(
    parseExmlSkin(SKIN),
    { listItemsFor:
        tipsBuffListItemsFor(d) });
  const stats =
    applyTipsBuffSkinData(list, d);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.textAssigned, true);
  const lab = list.items.find(
    (i) => i.id === "txt");
  assert.equal(lab.runtimeData.text,
    "攻击+10");
  assert.equal(lab.label.text, "攻击+10");
  assert.equal(lab.runtimeData.x, 100);
  assert.equal(lab.runtimeData.y, 50);
  const empty = tipsBuffSkinData({
    opened: false });
  const list2 = buildDrawList(
    parseExmlSkin(SKIN), {});
  const stats2 =
    applyTipsBuffSkinData(list2, empty);
  assert.equal(stats2.textAssigned,
    false);
  assert.equal(stats2.unassigned, 1);
});
