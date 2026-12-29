// NPC 查看掉落 tip
// TipsLookRewardsView 1:1
// 数据赋值测试: 合成
// updateStr/close/未 open 喂
// 赋值层, 仿真实
// TipsLookRewardsSkin 结构核
// apply; 真实资源核对走
// tools/check_skin_view
// tipslookrewards=sample
// [0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  tipsLookRewardsSkinData,
  tipsLookRewardsClickIntent,
  tipsLookRewardsListItemsFor,
  applyTipsLookRewardsSkinData,
  tipsLookRewardsSkinSignature,
} from "../src/tips_look_rewards_skin_data.mjs";

const DESC = "|C:0x318aff&T:炎之祖玛级装备\n"
  + "祖玛级装备\n1-2转材料|\n"
  + "初阶勋章魂玉治疗玉\n";

test("lookRewardsTip: 真实形富文本/不补尾换行", () => {
  const d = tipsLookRewardsSkinData({
    input: DESC, xy: { x: 100, y: 50 } });
  assert.equal(d.raw, DESC);
  assert.equal(d.text,
    "炎之祖玛级装备\n祖玛级装备\n"
    + "1-2转材料\n初阶勋章魂玉治疗玉\n");
  assert.equal(d.segments[0].color,
    0x318aff);
  assert.equal(d.x, 100);
  assert.equal(d.y, 50);
  assert.deepEqual(d.xy, { x: 100, y: 50 });
  assert.equal(d.unassigned, 0);
  assert.equal(d.skinName,
    "TipsLookRewardsView");
  // 不 trim 不补尾: 平文原样
  const plain = tipsLookRewardsSkinData({
    input: " 说明 ", xy: { x: 0, y: 0 } });
  assert.equal(plain.text, " 说明 ");
  assert.equal(plain.raw, " 说明 ");
});

test("lookRewardsTip: 假值整段空跑全残留", () => {
  for (const input of ["", 0, null,
      undefined]) {
    const d = tipsLookRewardsSkinData({
      input, xy: { x: 500, y: 500 },
      prevText: "旧文案",
      prevXy: { x: 10, y: 20 } });
    // 与 buff/drop 假值只定位
    // 不同: 位置也不动
    assert.equal(d.x, 10);
    assert.equal(d.y, 20);
    assert.deepEqual(d.xy,
      { x: 10, y: 20 });
    assert.equal(d.text, "旧文案");
    assert.equal(d.textAssigned, false);
    assert.equal(d.threw, false);
    assert.equal(d.unassigned, 1);
  }
});

test("lookRewardsTip: xy缺失先赋文案后抛错", () => {
  const d = tipsLookRewardsSkinData({
    input: DESC, xy: null,
    prevText: "旧文案",
    prevXy: { x: 10, y: 20 } });
  // 与货币 tip 相反: 新文案
  // 已赋值, xy/位置残留
  assert.equal(d.threw, true);
  assert.equal(d.textAssigned, true);
  assert.ok(d.text.startsWith("炎之祖玛"));
  assert.equal(d.x, 10);
  assert.equal(d.y, 20);
  assert.deepEqual(d.xy, { x: 10, y: 20 });
  assert.equal(d.unassigned, 0);
});

test("lookRewardsTip: 非字符串真值qYVI抛错残留", () => {
  for (const input of [123, { a: 1 }]) {
    const d = tipsLookRewardsSkinData({
      input, xy: { x: 500, y: 500 },
      prevText: "旧文案",
      prevXy: { x: 10, y: 20 } });
    assert.equal(d.threw, true);
    assert.equal(d.textAssigned, false);
    assert.equal(d.text, "旧文案");
    assert.equal(d.x, 10);
    assert.equal(d.unassigned, 0);
  }
});

test("lookRewardsTip: 右下钳制/无左上钳制", () => {
  const d = tipsLookRewardsSkinData({
    input: DESC,
    xy: { x: 1200, y: 700 },
    stage: { width: 1280, height: 720 },
    size: { width: 254, height: 100 } });
  assert.equal(d.x, 1026);
  assert.equal(d.y, 620);
  assert.deepEqual(d.xy,
    { x: 1200, y: 700 });
  const neg = tipsLookRewardsSkinData({
    input: DESC, xy: { x: -50, y: -20 } });
  assert.equal(neg.x, -50);
  assert.equal(neg.y, -20);
});

test("lookRewardsTip: close清文案xy残留", () => {
  const d = tipsLookRewardsSkinData({
    input: DESC,
    xy: { x: 1200, y: 700 },
    size: { width: 254, height: 100 },
    closed: true });
  assert.equal(d.opened, false);
  assert.equal(d.text, "");
  assert.deepEqual(d.segments, []);
  assert.equal(d.x, 1026);
  assert.equal(d.y, 620);
  assert.deepEqual(d.xy,
    { x: 1200, y: 700 });
  assert.equal(d.unassigned, 0);
});

test("lookRewardsTip: 未open空态/点击透出/签名", () => {
  const empty = tipsLookRewardsSkinData({
    opened: false });
  assert.equal(empty.textAssigned, false);
  assert.equal(empty.unassigned, 1);
  assert.equal(empty.touchEnabled, false);
  assert.equal(empty.touchChildren, false);
  assert.deepEqual(
    tipsLookRewardsClickIntent(empty, "x"),
    { kind: "none", target: "x",
      touchEnabled: false,
      reproduced: false });
  assert.notEqual(
    tipsLookRewardsSkinSignature(empty),
    "none");
  assert.equal(
    tipsLookRewardsSkinSignature(null),
    "none");
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="TipsLookRewardsView" xmlns:e="http://ns.egret.com/eui">
<e:Group id="strGrp" width="254">
<e:Image source="9s_bg_2" scale9Grid="3,3,24,24" left="0" bottom="0" right="0" top="0"/>
<e:Label id="descLab" text="" x="17" y="14" size="20" width="213" textColor="0xe5ddcf" lineSpacing="3" stroke="2"/>
</e:Group>
</e:Skin>`;

test("lookRewardsTip: apply descLab赋值/定位", () => {
  const d = tipsLookRewardsSkinData({
    input: DESC, xy: { x: 100, y: 50 } });
  const list = buildDrawList(
    parseExmlSkin(SKIN),
    { listItemsFor:
        tipsLookRewardsListItemsFor(d) });
  const stats =
    applyTipsLookRewardsSkinData(list, d);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.textAssigned, true);
  assert.equal(stats.segmentCount, 2);
  const lab = list.items.find(
    (i) => i.id === "descLab");
  assert.equal(lab.label.text, d.text);
  assert.equal(lab.runtimeData.raw, DESC);
  const grp = list.items.find(
    (i) => i.id === "strGrp");
  assert.equal(grp.runtimeData.x, 100);
  const empty = tipsLookRewardsSkinData({
    opened: false });
  const list2 = buildDrawList(
    parseExmlSkin(SKIN), {});
  const stats2 =
    applyTipsLookRewardsSkinData(
      list2, empty);
  assert.equal(stats2.textAssigned, false);
  assert.equal(stats2.unassigned, 1);
});
