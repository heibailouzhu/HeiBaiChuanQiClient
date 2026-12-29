// 货币描述 tip TipsMoneyView
// 1:1 数据赋值测试: 合成
// updateStr/close/未 open 喂
// 赋值层, 仿真实 TipsMoneySKin
// 结构核 apply; 真实资源核对
// 走 tools/check_skin_view
// tipsmoney=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  tipsMoneySkinData,
  tipsMoneyClickIntent,
  tipsMoneyListItemsFor,
  applyTipsMoneySkinData,
  tipsMoneySkinSignature,
} from "../src/tips_money_skin_data.mjs";

test("货币tip: 平文描述补尾换行不trim", () => {
  const d = tipsMoneySkinData({
    input: "  金币说明  ",
    xy: { x: 100, y: 50 } });
  assert.equal(d.raw, "  金币说明  \n");
  assert.equal(d.text, "  金币说明  \n");
  assert.equal(d.segments.length, 1);
  assert.equal(d.x, 100);
  assert.equal(d.y, 50);
  assert.equal(d.unassigned, 0);
  assert.equal(d.skinName,
    "TipsMoneySKin");
});

test("货币tip: 富文本段色号下划线/未知键忽略", () => {
  const d = tipsMoneySkinData({
    input: "|C:0xb4926c&T:金币|"
      + "|S:24&U:1&E:evt&T:说明|平文",
    xy: { x: 0, y: 0 } });
  assert.equal(d.text, "金币说明平文\n");
  assert.equal(d.segments[0].color,
    0xb4926c);
  assert.equal(d.segments[1].size, 24);
  assert.equal(d.segments[1].underline,
    true);
  assert.equal(d.segments[2].color,
    null);
});

test("货币tip: 非字符串真值拼串", () => {
  const d = tipsMoneySkinData({
    input: 123, xy: { x: 0, y: 0 } });
  assert.equal(d.text, "123\n");
  const d2 = tipsMoneySkinData({
    input: {}, xy: { x: 0, y: 0 } });
  assert.equal(d2.text,
    "[object Object]\n");
});

test("货币tip: 假值入参空跑旧文案位置残留", () => {
  for (const input of ["", 0, null,
      undefined]) {
    const d = tipsMoneySkinData({
      input, xy: { x: 500, y: 500 },
      prevText: "旧文案\n",
      prevXy: { x: 10, y: 20 } });
    assert.equal(d.text, "旧文案\n");
    assert.equal(d.x, 10);
    assert.equal(d.y, 20);
    assert.equal(d.textAssigned, false);
    assert.equal(d.threw, false);
    assert.equal(d.unassigned, 1);
  }
});

test("货币tip: xy缺失抛错旧文案位置残留", () => {
  const d = tipsMoneySkinData({
    input: "新文案", xy: null,
    prevText: "旧文案\n",
    prevXy: { x: 10, y: 20 } });
  assert.equal(d.threw, true);
  assert.equal(d.text, "旧文案\n");
  assert.deepEqual(d.xy, { x: 10, y: 20 });
  assert.equal(d.textAssigned, false);
  assert.equal(d.unassigned, 0);
});

test("货币tip: 定位右下钳制无左上/close残留", () => {
  const d = tipsMoneySkinData({
    input: "d",
    xy: { x: 1200, y: 700 },
    stage: { width: 1280, height: 720 },
    size: { width: 335, height: 100 } });
  assert.equal(d.x, 945);
  assert.equal(d.y, 620);
  assert.deepEqual(d.xy,
    { x: 1200, y: 700 });
  const neg = tipsMoneySkinData({
    input: "d", xy: { x: -50, y: -20 } });
  assert.equal(neg.x, -50);
  assert.equal(neg.y, -20);
  const closed = tipsMoneySkinData({
    input: "d", xy: { x: 30, y: 40 },
    closed: true });
  assert.equal(closed.opened, false);
  assert.equal(closed.text, "");
  assert.deepEqual(closed.segments, []);
  assert.deepEqual(closed.xy,
    { x: 30, y: 40 });
  assert.equal(closed.x, 30);
});

test("货币tip: 未open空态/点击透出/签名", () => {
  const empty = tipsMoneySkinData({
    opened: false });
  assert.equal(empty.textAssigned, false);
  assert.equal(empty.unassigned, 1);
  assert.equal(empty.touchEnabled, false);
  assert.equal(empty.touchChildren,
    false);
  assert.deepEqual(
    tipsMoneyClickIntent(empty, "x"),
    { kind: "none", target: "x",
      touchEnabled: false,
      reproduced: false });
  assert.notEqual(
    tipsMoneySkinSignature(empty),
    "none");
  assert.equal(
    tipsMoneySkinSignature(null),
    "none");
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="TipsMoneySKin" xmlns:e="http://ns.egret.com/eui">
<e:Group id="strGrp" width="335">
<e:Image source="9s_bg_2" scale9Grid="3,3,24,24" width="100%" height="100%"/>
<e:Label id="descLab" text="" y="14" size="20" width="312" left="8" textColor="0xe5ddcf" lineSpacing="2" stroke="2"/>
</e:Group>
</e:Skin>`;

test("货币tip: apply descLab赋值/strGrp定位", () => {
  const d = tipsMoneySkinData({
    input: "|C:0xb4926c&T:金币|说明",
    xy: { x: 100, y: 50 } });
  const list = buildDrawList(
    parseExmlSkin(SKIN),
    { listItemsFor:
        tipsMoneyListItemsFor(d) });
  const stats =
    applyTipsMoneySkinData(list, d);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.textAssigned, true);
  assert.equal(stats.segmentCount, 2);
  const lab = list.items.find(
    (i) => i.id === "descLab");
  assert.equal(lab.runtimeData.text,
    d.text);
  assert.equal(lab.label.text, d.text);
  assert.equal(
    lab.runtimeData.segments[0].color,
    0xb4926c);
  const grp = list.items.find(
    (i) => i.id === "strGrp");
  assert.equal(grp.runtimeData.x, 100);
  assert.equal(grp.runtimeData.y, 50);
  const empty = tipsMoneySkinData({
    opened: false });
  const list2 = buildDrawList(
    parseExmlSkin(SKIN), {});
  const stats2 =
    applyTipsMoneySkinData(list2, empty);
  assert.equal(stats2.textAssigned,
    false);
  assert.equal(stats2.unassigned, 1);
});
