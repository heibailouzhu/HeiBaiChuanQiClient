// ghost 目录剩余一皮肤 1:1 数据赋值测试:
// GhostAutoViewSkin 自动修炼目标等级,
// check ghostauto=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  GHOST_AUTO_SKINS,
  ghostAutoSkinData,
  ghostAutoListItemsFor,
  applyGhostAutoSkinData,
  ghostAutoSkinSignature,
  ghostAutoCostItemId,
  ghostAutoPlainText,
} from "../src/ghost_auto_skin_data.mjs";

const openWin = (params) => ghostAutoSkinData({
  event: "open",
  prev: ghostAutoSkinData({
    event: "initUI", params }),
  params });
const tap = (d, target, params = {}) =>
  ghostAutoSkinData({ event: "tap", prev: d,
    params: { target, ...params } });

test("皮肤元数据: 宽470无高/单宿主/引用数/旧文", () => {
  const m = GHOST_AUTO_SKINS.GhostAutoViewSkin;
  assert.equal(Object.keys(GHOST_AUTO_SKINS).length, 1);
  assert.equal(m.width, 470);
  assert.equal(m.height, null);
  assert.equal(m.host, "app.GhostAutoView");
  assert.equal(m.exmlRefs, 0);
  assert.equal(m.jsRefs, 1);
  assert.match(m.parts.strLab.text, /神魔字体/);
  assert.equal(m.parts.lbCount.text, "100");
  // cancelBtn 皮肤旧文同为确 定
  assert.equal(m.parts.cancelBtn.text, "确 定");
});

test("空态: 未赋值全部 8 件", () => {
  const d = ghostAutoSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 8);
  assert.equal(d.curNum, null);
});

test("initUI: 标题神魔 + 确定/取消改名", () => {
  const d = ghostAutoSkinData({ event: "initUI" });
  assert.equal(d.title, "神魔");
  assert.equal(d.parts.dragDropUI.text, "神魔");
  assert.equal(d.parts.sureBtn.text, "确 定");
  assert.equal(d.parts.cancelBtn.text, "取 消");
});

test("open 未勾元宝: 神魔结晶 + 名字升到 + curNum=lvMin", () => {
  const d = openWin({ id: 1, name: "嗜血",
    lvMin: 3, lvMax: 10 });
  assert.equal(d.curNum, 3);
  assert.equal(d.parts.lbCount.text, "3");
  assert.equal(d.costItemId, 970);
  assert.equal(d.costName, "神魔结晶");
  assert.equal(d.parts.strLab.text,
    "消耗神魔结晶自动修炼神魔之体");
  assert.match(d.parts.strLab.textFlow,
    /\|C:0x28ee01&T:神魔结晶\|/);
  assert.equal(d.parts.typeLab.text, "嗜血升到");
  assert.equal(d.unassigned, 2); // add/jian 静态钮
});

test("open 勾元宝代替: 消耗名元宝不查配置行", () => {
  const d = openWin({ id: 2, name: "穿杨",
    lvMin: 1, lvMax: 10, checkYes: true,
    demonsBodyMissing: true });
  assert.equal(d.threw, false);
  assert.equal(d.costName, "元宝");
  assert.equal(d.parts.strLab.text,
    "消耗元宝自动修炼神魔之体");
});

test("open GhostView 不存在: 消耗名空串", () => {
  const d = openWin({ id: 1, name: "嗜血",
    lvMin: 3, lvMax: 10,
    ghostViewPresent: false, checkYes: true });
  assert.equal(d.costName, null);
  assert.equal(d.parts.strLab.text,
    "消耗自动修炼神魔之体");
  assert.equal(d.parts.typeLab.text, "嗜血升到");
});

test("open 行缺失: 消耗名空串不抛错", () => {
  const d = openWin({ id: 1, name: "嗜血",
    lvMin: 3, lvMax: 10, bodyRow: null });
  assert.equal(d.threw, false);
  assert.equal(d.parts.strLab.text,
    "消耗自动修炼神魔之体");
});

test("open id 不在表: 旧解引用抛错中断", () => {
  const d = openWin({ id: 99, name: "x",
    lvMin: 1, lvMax: 10,
    demonsBodyMissing: true });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "demonsbodyConfig[id][lvMin]");
  assert.equal(d.parts.lbCount.text, "1");
  assert.match(d.parts.strLab.text, /神魔字体/);
});

test("cost 全 type2: itemId2=0 显形抛错", () => {
  const d = openWin({ id: 1, name: "嗜血",
    lvMin: 3, lvMax: 10,
    bodyRow: { cost: [{ type: 2, id: 2, count: 100 }] } });
  assert.equal(d.costItemId, 0);
  assert.equal(d.threw, true);
  assert.ok(d.pendingSegments
    .includes("stdItems0Unknown"));
});

test("costItemId 口径: 首个非 type2", () => {
  assert.equal(ghostAutoCostItemId([
    { type: 2, id: 2 }, { type: 0, id: 970 },
    { type: 0, id: 5 }]), 970);
  assert.equal(ghostAutoCostItemId([]), 0);
  assert.equal(ghostAutoCostItemId(null), 0);
});

test("add/jian: 增减与上下钳制", () => {
  let d = openWin({ id: 5, name: "强身",
    lvMin: 9, lvMax: 10 });
  d = tap(d, "addBtn");
  assert.equal(d.curNum, 10);
  d = tap(d, "addBtn");
  assert.equal(d.curNum, 10);
  assert.equal(d.parts.lbCount.text, "10");
  d = tap(d, "jianBtn");
  assert.equal(d.curNum, 9);
  d = tap(d, "jianBtn");
  assert.equal(d.curNum, 9); // 钳 lvMin
});

test("未 open 先点 add: NaN 照录", () => {
  const d = tap(ghostAutoSkinData(
    { event: "initUI" }), "addBtn");
  assert.ok(Number.isNaN(d.curNum));
  assert.equal(d.parts.lbCount.text, "NaN");
});

test("sure: upPost2 透出 + 关窗", () => {
  let d = openWin({ id: 1, name: "嗜血",
    lvMin: 3, lvMax: 10 });
  d = tap(d, "addBtn");
  d = tap(d, "sureBtn");
  assert.ok(d.effects.includes("upPost2:1,4透出"));
  assert.ok(d.effects.includes("send_31_2透出"));
  assert.equal(d.closed, true);
});

test("sure 且 GhostView 不存在: 只关窗不透出", () => {
  let d = openWin({ id: 1, name: "嗜血",
    lvMin: 3, lvMax: 10,
    ghostViewPresent: false });
  d = tap(d, "sureBtn");
  assert.ok(!d.effects.some(
    (e) => e.startsWith("upPost2")));
  assert.equal(d.closed, true);
});

test("cancel: 只关窗; close 解绑残留", () => {
  let d = openWin({ id: 1, name: "嗜血",
    lvMin: 3, lvMax: 10 });
  d = tap(d, "cancelBtn");
  assert.deepEqual(d.effects.slice(-1),
    ["closeThis透出"]);
  d = ghostAutoSkinData({ event: "close", prev: d });
  assert.ok(d.effects.includes("unbindBtns"));
  assert.equal(d.parts.lbCount.text, "3");
});

test("apply/listItems/signature/plainText", () => {
  const d = openWin({ id: 1, name: "嗜血",
    lvMin: 3, lvMax: 10 });
  const list = { items: [
    { id: "strLab", tag: "Label", path: "a/strLab",
      visible: true, label: { text: "旧" } },
    { id: "lbCount", tag: "Label", path: "a/lbCount",
      visible: true, label: { text: "100" } },
  ] };
  const stats = applyGhostAutoSkinData(list, d);
  assert.equal(stats.hostMissing.length, 6);
  assert.equal(list.items[0].label.text,
    "消耗神魔结晶自动修炼神魔之体");
  assert.equal(list.items[1].runtimeData.curNum, 3);
  assert.equal(ghostAutoListItemsFor(d)(
    { tag: "List", attrs: { id: "x" } }), null);
  assert.match(ghostAutoSkinSignature(d), /嗜血/);
  assert.equal(ghostAutoPlainText(
    "消耗|C:0x28ee01&T:元宝|自动"), "消耗元宝自动");
});
