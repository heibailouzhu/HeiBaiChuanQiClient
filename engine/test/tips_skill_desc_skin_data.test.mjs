// 技能描述 tip TipsSkillDescView
// 1:1 数据赋值测试: 合成
// updateStr/close/未 open 喂
// 赋值层, 仿真实
// TipsSkillDescSKin 结构核
// apply; 真实资源核对走
// tools/check_skin_view
// tipsskilldesc=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  tipsSkillDescSkinData,
  tipsSkillDescText,
  tipsSkillDescClickIntent,
  tipsSkillDescListItemsFor,
  applyTipsSkillDescSkinData,
  tipsSkillDescSkinSignature,
} from "../src/tips_skill_desc_skin_data.mjs";

const nameFor = (id) =>
  id === 829 ? "银两(小)" : null;

test("技能tip: 全conds固定槽序/同槽覆盖", () => {
  const d = tipsSkillDescSkinData({
    input: { name: "烈火剑法", level: 3,
      desc: "造成伤害",
      conds: [
        { cond: 6, value: 10 },
        { cond: 3, value: 829,
          count: 2, consume: 1 },
        { cond: 1, value: 35 },
        { cond: 1, value: 40 },
        { cond: 2, value: 500,
          consume: 1 },
        { cond: 4, value: 2 },
      ] },
    xy: { x: 100, y: 50 },
    itemNameFor: nameFor });
  assert.equal(d.text,
    "烈火剑法3级\n"
    + "需要等级：40级\n"
    + "需要转生：2级\n"
    + "消耗绑金：500\n"
    + "消耗银两(小)：2\n"
    + "需要内功等级：10\n"
    + "\n造成伤害\n");
  assert.equal(d.condLines.length, 5);
  assert.equal(d.condSlots, 5);
  assert.equal(d.x, 100);
  assert.equal(d.y, 50);
  assert.equal(d.unassigned, 0);
});

test("技能tip: 真实调用形状desc-only/trim尾换行", () => {
  const d = tipsSkillDescSkinData({
    input: { conds: null,
      desc: "  被动技能说明  " },
    xy: { x: 0, y: 0 } });
  assert.equal(d.text, "被动技能说明\n");
  assert.deepEqual(d.condLines, []);
  const d2 = tipsSkillDescSkinData({
    input: { desc: "【攻击】提升攻击" },
    xy: { x: 0, y: 0 } });
  assert.equal(d2.text,
    "【攻击】提升攻击\n");
});

test("技能tip: 直传字符串拼undefined/name缺level", () => {
  const d = tipsSkillDescSkinData({
    input: "纯描述字符串",
    xy: { x: 0, y: 0 } });
  assert.equal(d.text, "undefined\n");
  const d2 = tipsSkillDescSkinData({
    input: { name: "无级技能",
      desc: "说明" },
    xy: { x: 0, y: 0 } });
  assert.equal(d2.text,
    "无级技能undefined级\n\n说明\n");
  // name 真值 desc 空串不拼空行
  const d3 = tipsSkillDescSkinData({
    input: { name: "空描述", level: 1,
      desc: "" },
    xy: { x: 0, y: 0 } });
  assert.equal(d3.text, "空描述1级\n");
});

test("技能tip: cond怪癖松散等/无consume/物品缺行/未知", () => {
  const { text, condLines } =
    tipsSkillDescText({
      desc: "d",
      conds: [
        { cond: "1", value: 20 },
        { cond: 2, value: 100 },
        { cond: 3, value: 829,
          count: 1 },
        { cond: 3, value: 999999,
          count: 1, consume: 1 },
        { cond: 99, value: 1 },
      ] }, nameFor);
  assert.deepEqual(condLines,
    ["需要等级：20级\n"]);
  assert.equal(text,
    "需要等级：20级\nd\n");
});

test("技能tip: 拼串抛错旧文案位置残留", () => {
  const d = tipsSkillDescSkinData({
    input: { name: "缺描述", level: 2 },
    xy: { x: 500, y: 500 },
    prevText: "旧文案\n",
    prevXy: { x: 10, y: 20 } });
  assert.equal(d.threw, true);
  assert.equal(d.text, "旧文案\n");
  assert.equal(d.x, 10);
  assert.equal(d.y, 20);
  assert.equal(d.textAssigned, false);
  const d2 = tipsSkillDescSkinData({
    input: { desc: "d", conds: [null] },
    xy: { x: 0, y: 0 },
    prevText: "旧\n" });
  assert.equal(d2.threw, true);
  assert.equal(d2.text, "旧\n");
});

test("技能tip: 定位右下钳制无左上/close残留/未open空态", () => {
  const d = tipsSkillDescSkinData({
    input: { desc: "d" },
    xy: { x: 1200, y: 700 },
    stage: { width: 1280, height: 720 },
    size: { width: 335, height: 100 } });
  assert.equal(d.x, 945);
  assert.equal(d.y, 620);
  assert.deepEqual(d.xy,
    { x: 1200, y: 700 });
  const neg = tipsSkillDescSkinData({
    input: { desc: "d" },
    xy: { x: -50, y: -20 } });
  assert.equal(neg.x, -50);
  assert.equal(neg.y, -20);
  const closed = tipsSkillDescSkinData({
    input: { desc: "d" },
    xy: { x: 30, y: 40 },
    closed: true });
  assert.equal(closed.opened, false);
  assert.equal(closed.text, "");
  assert.deepEqual(closed.xy,
    { x: 30, y: 40 });
  const empty = tipsSkillDescSkinData({
    opened: false });
  assert.equal(empty.textAssigned, false);
  assert.equal(empty.unassigned, 1);
  assert.equal(empty.touchEnabled, false);
  assert.deepEqual(
    tipsSkillDescClickIntent(empty, "x"),
    { kind: "none", target: "x",
      touchEnabled: false,
      reproduced: false });
  assert.notEqual(
    tipsSkillDescSkinSignature(d),
    "none");
  assert.equal(
    tipsSkillDescSkinSignature(null),
    "none");
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="TipsSkillDescSKin" xmlns:e="http://ns.egret.com/eui">
<e:Group id="strGrp" width="335">
<e:Image source="9s_bg_2" scale9Grid="3,3,24,24" left="0" bottom="0" right="0" top="0"/>
<e:Label id="descLab" text="" x="17" y="14" size="20" width="294" textColor="0xe5ddcf" lineSpacing="3" stroke="2"/>
</e:Group>
</e:Skin>`;

test("技能tip: apply descLab赋值/strGrp定位", () => {
  const d = tipsSkillDescSkinData({
    input: { name: "烈火剑法",
      level: 3, desc: "造成伤害",
      conds: [{ cond: 1, value: 35 }] },
    xy: { x: 100, y: 50 } });
  const list = buildDrawList(
    parseExmlSkin(SKIN),
    { listItemsFor:
        tipsSkillDescListItemsFor(d) });
  const stats =
    applyTipsSkillDescSkinData(list, d);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.textAssigned, true);
  assert.equal(stats.condLines, 1);
  const lab = list.items.find(
    (i) => i.id === "descLab");
  assert.equal(lab.runtimeData.text,
    d.text);
  assert.equal(lab.label.text, d.text);
  const grp = list.items.find(
    (i) => i.id === "strGrp");
  assert.equal(grp.runtimeData.x, 100);
  assert.equal(grp.runtimeData.y, 50);
  const empty = tipsSkillDescSkinData({
    opened: false });
  const list2 = buildDrawList(
    parseExmlSkin(SKIN), {});
  const stats2 =
    applyTipsSkillDescSkinData(
      list2, empty);
  assert.equal(stats2.textAssigned,
    false);
  assert.equal(stats2.unassigned, 1);
});
