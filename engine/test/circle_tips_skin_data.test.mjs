// 转生提示窗 RoleCircleTipsView
// 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构
// 核 apply; 真实资源核对走
// tools/check_skin_view
// circletips=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  CIRCLE_TIPS_SKIN,
  CIRCLE_TIPS_EFF,
  CIRCLE_TIPS_CD_MS,
  circleTipsGetZSRed,
  circleTipsSkinData,
  circleTipsListItemsFor,
  applyCircleTipsSkinData,
  circleTipsSkinSignature,
} from "../src/circle_tips_skin_data.mjs";

const open0 = (extra = {}) =>
  circleTipsSkinData({ events: [
    { type: "open", arg: 0 } ],
    ...extra });
const redBase = {
  hasPlayer: true, hasPropSet: true,
  circle: 0, level: 80, openDay: 10,
  next: { levellimit: 80, openday: 1,
    item1: { type: 1, id: 1, count: 5 } },
  itemsHave: [5], timer: 1000, cd: 0 };

test("空态未赋值: 432x272 两空组, 未赋值2", () => {
  const d = circleTipsSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(CIRCLE_TIPS_SKIN.width, 432);
  assert.equal(CIRCLE_TIPS_SKIN.height, 272);
  assert.equal(d.effMcPresent, false);
  assert.equal(d.closeBound, false);
  assert.equal(d.unassigned, 2);
});

test("open: 建 effMc scale1 不可触 + 重播 + 绑热区", () => {
  const d = open0();
  assert.equal(d.opened, true);
  assert.equal(d.effInGrp, true);
  assert.equal(d.effScale, 1);
  assert.equal(d.effTouchEnabled, false);
  assert.equal(d.effFile, CIRCLE_TIPS_EFF);
  assert.equal(d.effPlayCount, 1);
  assert.equal(d.effPlayTimes, 1);
  assert.equal(d.effRemoveFlag, false);
  assert.equal(d.closeBindCount, 1);
  assert.equal(d.unassigned, 0);
});

test("open 参数忽略: 传 0/1/undefined 同画面", () => {
  for (const arg of [0, 1, undefined, "x"]) {
    const d = circleTipsSkinData({
      events: [{ type: "open", arg }] });
    assert.equal(d.openArgIgnored, true);
    assert.equal(d.effFile, "eff_zstjdc");
    assert.equal(d.effPlayCount, 1);
  }
});

test("未 close 重 open: 不重建, 重播+重绑计数", () => {
  const d = circleTipsSkinData({ events: [
    { type: "open", arg: 0 },
    { type: "open", arg: 1 } ] });
  assert.equal(d.openCount, 2);
  assert.equal(d.effPlayCount, 2);
  assert.equal(d.closeBindCount, 2);
  assert.equal(d.effDestroyed, 0);
});

test("circleEffGrp 缺失: addChild 抛, effMc 残留不播不绑", () => {
  const d = open0({
    hosts: { circleEffGrp: false } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "circleEffGrp.addChild");
  assert.equal(d.effMcPresent, true);
  assert.equal(d.effInGrp, false);
  assert.equal(d.effPlayCount, 0);
  assert.equal(d.closeBindCount, 0);
  assert.equal(d.opened, false);
});

test("closeGrp 缺失: 绑只报错不抛, 特效照播", () => {
  const d = open0({
    hosts: { closeGrp: false } });
  assert.equal(d.threw, false);
  assert.equal(d.effPlayCount, 1);
  assert.equal(d.closeBindErrors, 1);
  assert.equal(d.closeBound, false);
  assert.ok(d.pendingSegments
    .includes("closeGrpBindError"));
});

test("点热区: 先关窗写冷却, RoleView 未开才开 [2,0]", () => {
  const d = circleTipsSkinData({ events: [
    { type: "open", arg: 0 },
    { type: "click", target: "closeGrp",
      timer: 5000, roleViewOpen: false } ] });
  assert.equal(d.opened, false);
  assert.equal(d.effDestroyed, 1);
  assert.equal(d.effMcPresent, false);
  assert.equal(d.closeBound, false);
  assert.equal(d.cdUntil,
    5000 + CIRCLE_TIPS_CD_MS);
  assert.equal(d.roleViewAction, "open");
  assert.deepEqual(d.roleViewArgs, [2, 0]);
});

test("点热区 RoleView 已开: 不重开不切页签", () => {
  const d = circleTipsSkinData({ events: [
    { type: "open", arg: 1 },
    { type: "click", target: "closeGrp",
      timer: 0, roleViewOpen: true } ] });
  assert.equal(d.roleViewAction, "alreadyOpen");
  assert.equal(d.roleViewArgs, null);
  assert.equal(d.cdUntil, CIRCLE_TIPS_CD_MS);
});

test("点其它 target noop; close 参数整包数组照录", () => {
  const d = circleTipsSkinData({ events: [
    { type: "open", arg: 0 },
    { type: "click", target: "circleEffGrp",
      timer: 9 } ] });
  assert.equal(d.branch, "clickOther");
  assert.equal(d.opened, true);
  assert.equal(d.cdUntil, null);
  const c = circleTipsSkinData({
    prev: d,
    events: [{ type: "close", timer: 9 }] });
  assert.equal(c.superCloseArgWasArray, true);
  assert.equal(c.cdUntil, 9 + CIRCLE_TIPS_CD_MS);
});

test("getZSRed 全过: 红1 + i<2 且过冷却才弹窗", () => {
  const r = circleTipsGetZSRed(redBase);
  assert.equal(r.red, 1);
  assert.equal(r.tipsAction, "open");
  assert.equal(r.openArg, 0);
  assert.equal(r.deadOmissionString, true);
  const cd = circleTipsGetZSRed(
    { ...redBase, timer: 100, cd: 100 });
  assert.equal(cd.red, 1);
  assert.equal(cd.tipsAction, "none");
  const c2 = circleTipsGetZSRed(
    { ...redBase, circle: 2 });
  assert.equal(c2.red, 1);
  assert.equal(c2.tipsAction, "none");
  const already = circleTipsGetZSRed(
    { ...redBase, alreadyOpen: true });
  assert.equal(already.tipsAction,
    "alreadyOpen");
});

test("getZSRed 门槛: 无玩家/缺行/等级/开服/材料返0", () => {
  assert.equal(circleTipsGetZSRed(
    { ...redBase, hasPlayer: false }).red, 0);
  assert.equal(circleTipsGetZSRed(
    { ...redBase, hasPropSet: false }).red, 0);
  assert.equal(circleTipsGetZSRed(
    { ...redBase, next: null }).red, 0);
  assert.equal(circleTipsGetZSRed(
    { ...redBase, level: 79 }).red, 0);
  assert.equal(circleTipsGetZSRed(
    { ...redBase, openDay: 0 }).red, 0);
  assert.equal(circleTipsGetZSRed(
    { ...redBase, itemsHave: [4] }).red, 0);
});

test("getZSRed 材料持有未知: undefined 比较放行+pending", () => {
  const r = circleTipsGetZSRed(
    { ...redBase, itemsHave: [] });
  assert.equal(r.red, 1);
  assert.ok(r.pendingSegments
    .includes("itemHave1"));
  const viaEvent = circleTipsSkinData({
    events: [{ type: "getZSRed",
      ...redBase, itemsHave: [] }] });
  assert.equal(viaEvent.lastRed, 1);
  assert.equal(viaEvent.tipsAction, "open");
});

test("apply 真实皮肤结构: 两组标运行时, 无 Image 命中0", () => {
  const skin = parseExmlSkin(
    `<e:Skin class="CircleTipsWinSkin"
      width="432" height="272"
      xmlns:e="http://ns.egret.com/eui"
      xmlns:w="http://ns.egret.com/wing">
      <e:Group id="circleEffGrp"
        horizontalCenter="0"
        verticalCenter="0">
      </e:Group>
      <e:Group id="closeGrp" bottom="30"
        horizontalCenter="0" width="134"
        height="51"/>
    </e:Skin>`);
  const list = buildDrawList(skin, {});
  const stats = applyCircleTipsSkinData(
    list, open0());
  assert.equal(stats.sourceHit, 0);
  assert.equal(stats.sourceMissing, 0);
  assert.equal(stats.unassigned, 0);
  assert.deepEqual(stats.hostMissing, []);
  const grp = list.items
    .find((i) => i.id === "circleEffGrp");
  const close = list.items
    .find((i) => i.id === "closeGrp");
  assert.equal(grp.runtimeData.effFile,
    "eff_zstjdc");
  assert.equal(close.runtimeData.hotZone, true);
  assert.equal(close.runtimeData.bound, true);
  const empty = applyCircleTipsSkinData(
    buildDrawList(skin, {}),
    circleTipsSkinData({}));
  assert.equal(empty.unassigned, 2);
});

test("listItemsFor 恒 null, signature 随 data 变", () => {
  assert.equal(circleTipsListItemsFor(
    open0())({ tag: "List" }), null);
  assert.notEqual(
    circleTipsSkinSignature(open0()),
    circleTipsSkinSignature(
      circleTipsSkinData({})));
  assert.equal(
    circleTipsSkinSignature(null), "none");
  const unknown = circleTipsSkinData({
    events: [{ type: "nope" }] });
  assert.equal(unknown.branch, "unknownEvent");
});
