// 战力滚动数字窗
// TipsActorView 1:1 数据
// 赋值测试: 合成 setData/
// Naoc/未 open 喂赋值层, 仿
// 真实 TipsActorSkin 结构核
// apply; 真实资源核对走
// tools/check_skin_view
// tipsactor=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  tipsActorSkinData,
  tipsActorClickIntent,
  tipsActorListItemsFor,
  applyTipsActorSkinData,
  tipsActorSkinSignature,
} from "../src/tips_actor_skin_data.mjs";

const prevOf = (d) => ({
  digits: d.digits,
  tarDigits: d.tarDigits,
  jobImgs: d.jobImgs,
  bgs: d.bgs,
  fireMc: d.fireMc,
  addToEvent: d.addToEvent,
  bitLabArr: d.bitLabArr,
  tarPosArr: d.tarPosArr,
  horizontalCenter: d.horizontalCenter,
  bottom: d.bottom,
  alpha: d.alpha });

test("actorTip: 位数增长999到1000首位0起滚", () => {
  const d = tipsActorSkinData({
    cur: 999, tar: 1000, type: 2 });
  assert.equal(d.jobSource, "fightnum_m");
  assert.equal(d.diffStr, "1");
  assert.equal(d.digitCount, 4);
  assert.deepEqual(
    d.newDigits.map((x) => [x.x, x.y, x.tarY]),
    [[0, 0, -28], [20, -252, -0],
     [40, -252, -0], [60, -252, -0]]);
  assert.ok(d.newDigits.every((x) =>
    x.width === 22
    && x.font === "num_5_fnt"
    && x.lineSpacing === 2
    && x.text === "0123456789"));
  assert.equal(d.unassigned, 0);
  assert.equal(d.closeTimerMs, 3000);
  assert.equal(d.addToEvent, true);
  assert.deepEqual(d.bitLabArr, []);
  assert.deepEqual(d.tarPosArr, []);
});

test("actorTip: 同位滚动与相等位跳过", () => {
  const d = tipsActorSkinData({
    cur: 120, tar: 125, type: 1 });
  assert.equal(d.jobSource, "fightnum_z");
  assert.deepEqual(
    d.newDigits.map((x) => [x.y, x.tarY]),
    [[-28, -28], [-56, -56], [-0, -140]]);
  // 最右先滚, 前两位相等跳过
  assert.deepEqual(
    d.tweenPlan.map((x) =>
      [x.index, x.skipped,
       x.holdMs, x.rollMs,
       x.startOffsetMs]),
    [[2, false, 150, 600, 0],
     [1, true, 0, 0, 750],
     [0, true, 0, 0, 750]]);
  assert.equal(d.tweenTotalMs, 750);
});

test("actorTip: 缩位只建tar位数/type非1/2走d", () => {
  const d = tipsActorSkinData({
    cur: 1000, tar: 99, type: 3 });
  assert.equal(d.jobSource, "fightnum_d");
  assert.equal(d.digitCount, 2);
  assert.deepEqual(
    d.newDigits.map((x) => [x.y, x.tarY]),
    [[-28, -252], [-0, -252]]);
  assert.equal(
    tipsActorSkinData({ cur: 1, tar: 2 })
      .jobSource, "fightnum_d");
  assert.equal(
    tipsActorSkinData({
      cur: 1, tar: 2, type: "1" })
      .jobSource, "fightnum_z");
});

test("actorTip: 位数暴涨越界NaN照录照滚", () => {
  const d = tipsActorSkinData({
    cur: 9, tar: 1000, type: 1 });
  assert.deepEqual(
    d.newDigits.map((x) => x.y),
    [0, -252, NaN, NaN]);
  const nanSteps = d.tweenPlan
    .filter((x) => Number.isNaN(x.fromY));
  assert.equal(nanSteps.length, 2);
  assert.ok(nanSteps.every((x) =>
    !x.skipped && x.rollMs === 600));
  // 负数/小数非数字字符同 NaN
  const neg = tipsActorSkinData({
    cur: -5, tar: 10, type: 1 });
  assert.ok(Number.isNaN(neg.newDigits[0].y));
});

test("actorTip: cur缺失抛错已建件残留", () => {
  const d = tipsActorSkinData({
    tar: 100, type: 1 });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "curToString");
  assert.equal(d.jobSourceAssigned, false);
  assert.equal(d.jobImgs.length, 1);
  assert.equal(d.jobImgs[0].source, null);
  assert.equal(d.bgs[0].source,
    "fightnum_bg");
  assert.equal(d.fireMcCreated, true);
  assert.equal(d.digitCount, 0);
  assert.equal(d.unassigned, 2);
  assert.equal(d.closeTimerMs, null);
});

test("actorTip: tar缺失抛错阶段与curStr残留", () => {
  const d = tipsActorSkinData({
    cur: 50, type: 2 });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "tarToString");
  assert.equal(d.curStr, "50");
  assert.equal(d.tarStr, null);
  assert.equal(d.unassigned, 2);
});

test("actorTip: 重复setData数字与图累积/fireMc复用", () => {
  const first = tipsActorSkinData({
    cur: 999, tar: 1000, type: 2 });
  const second = tipsActorSkinData({
    cur: 1000, tar: 1005, type: 2,
    prev: prevOf(first) });
  assert.equal(second.digitCount, 8);
  assert.equal(second.newDigits.length, 4);
  assert.equal(second.jobImgs.length, 2);
  assert.equal(second.bgs.length, 2);
  assert.equal(second.fireMcCreated, false);
  assert.equal(second.fireMc, first.fireMc);
  // addToEvent 已 true 不再排关闭
  assert.equal(second.closeTimerMs, null);
  assert.equal(second.addToEvent, true);
});

test("actorTip: Naoc清数字只摘最新一对/fireMc残留", () => {
  const first = tipsActorSkinData({
    cur: 999, tar: 1000, type: 2 });
  const second = tipsActorSkinData({
    cur: 1000, tar: 1005, type: 2,
    prev: prevOf(first) });
  const closed = tipsActorSkinData({
    cur: 1005, tar: 1010, type: 2,
    prev: prevOf(second), closed: true });
  assert.equal(closed.digitCount, 0);
  assert.deepEqual(closed.tarDigits, []);
  // 三次 setData 累积三对, Naoc
  // 只摘最新, 旧两对残留
  assert.equal(closed.jobImgs.length, 2);
  assert.equal(closed.bgs.length, 2);
  assert.equal(closed.jobImg, null);
  assert.equal(closed.bg, null);
  assert.ok(closed.fireMc);
  assert.equal(closed.addToEvent, false);
  assert.equal(closed.pooled, true);
  assert.equal(closed.horizontalCenter,
    -250);
  assert.equal(closed.alpha, 1);
  assert.equal(closed.unassigned, 0);
});

test("actorTip: 空态与死代码组恒空", () => {
  const empty = tipsActorSkinData({
    opened: false });
  assert.equal(empty.everOpened, false);
  assert.equal(empty.digitCount, 0);
  assert.equal(empty.jobImgs.length, 0);
  assert.equal(empty.fireMc, null);
  assert.equal(empty.unassigned, 2);
  const d = tipsActorSkinData({
    cur: 1, tar: 9, type: 1 });
  assert.deepEqual(d.tarDigits, []);
  assert.deepEqual(d.addNumArr, []);
  assert.deepEqual(d.addTweenPlan, []);
  assert.equal(d.fireMc.eff, "eff_shuxing");
  assert.equal(d.fireMc.blendMode, "ADD");
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="TipsActorSkin" width="422" height="59" xmlns:e="http://ns.egret.com/eui" xmlns:w="http://ns.egret.com/wing">
\t<e:Group id="effGrp" x="181" y="58" touchEnabled="false" touchChildren="false"/>
\t<e:Group width="224" height="58" x="190" y="14">
\t\t<e:Scroller height="29" x="2" y="3" scaleX="1" scaleY="1">
\t\t\t<e:Group id="attrStrGrp"/>
\t\t</e:Scroller>
\t\t<e:Image x="66" y="7" source="sx_num_p"/>
\t\t<e:Scroller height="24" x="86.5" y="4.5" scaleX="1" scaleY="1" visible="false">
\t\t\t<e:Group id="tarNumGrp"/>
\t\t</e:Scroller>
\t\t<e:layout>
\t\t\t<e:HorizontalLayout verticalAlign="middle" gap="-6"/>
\t\t</e:layout>
\t</e:Group>
</e:Skin>`;

test("actorTip: apply仿真实皮肤/点击无意图", () => {
  const skin = parseExmlSkin(SKIN);
  const list = buildDrawList(skin, {});
  const d = tipsActorSkinData({
    cur: 999, tar: 1000, type: 2 });
  const stats = applyTipsActorSkinData(
    list, d, {});
  assert.equal(stats.digitCount, 4);
  assert.equal(stats.jobImgCount, 1);
  assert.equal(stats.jobSource,
    "fightnum_m");
  assert.equal(stats.fireMcPresent, true);
  assert.deepEqual(stats.hostMissing, []);
  const grp = list.items
    .find((i) => i.id === "attrStrGrp");
  assert.equal(
    grp.runtimeData.tweenPlan.length, 4);
  const eff = list.items
    .find((i) => i.id === "effGrp");
  assert.equal(
    eff.runtimeData.fireMc.eff,
    "eff_shuxing");
  assert.deepEqual(
    tipsActorClickIntent(d, "attrStrGrp"),
    { kind: "none", target: "attrStrGrp",
      touchEnabled: false,
      reproduced: false });
  assert.equal(
    tipsActorListItemsFor(d)(), null);
  assert.match(
    tipsActorSkinSignature(d),
    /fightnum_m/);
  assert.equal(
    tipsActorSkinSignature(null), "none");
});
