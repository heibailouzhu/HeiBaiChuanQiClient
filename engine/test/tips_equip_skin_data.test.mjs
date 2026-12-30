// 装备提示窗 TipsEquipView
// 拆步一+二+三+四 1:1 数据赋值
// 测试:
// 合成 updateStr 入口/头部
// 喂赋值层, 仿真实
// TipsEquipSKin 结构核
// apply; 真实资源核对走
// tools/check_skin_view
// tipsequip=sample[0-6|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  tipsEquipSkinData,
  tipsEquipSurplusUpdate,
  tipsEquipClickIntent,
  tipsEquipListItemsFor,
  applyTipsEquipSkinData,
  tipsEquipSkinSignature,
  tipsEquipAllAttrs,
  EQUIP_BG_DEFAULT,
  EQUIP_BODY_PENDING,
  EQUIP_NAME_DEFAULT,
} from "../src/tips_equip_skin_data.mjs";

const SKIN = `<?xml version="1.0"
  encoding="utf-8"?>
<e:Skin class="TipsEquipSKin"
  xmlns:e="http://ns.egret.com/eui"
  width="334">
  <e:Image source="9s_tipsbg"
    left="0" right="0" top="0"
    bottom="-4"/>
  <e:Image id="imgBg" left="0"
    right="0" top="0" bottom="-4"
    source="bag_piliangbg_1"
    scale9Grid="13,89,2,0"/>
  <e:Image source="9s_tipsk"
    left="0" right="0" top="0"
    bottom="-4"
    scale9Grid="8,8,12,12"/>
  <e:Group id="effGrp" x="1"/>
  <e:Label id="nameLab"
    text="星王项链" y="10"
    size="22" left="15"/>
  <e:Scroller id="tipsScroller"
    width="334" maxHeight="500"
    y="32">
    <e:Group id="strGrp"
      width="334" y="0" x="0">
      <e:Label id="useCountLab"
        text="" y="40" size="20"
        width="300" left="15"/>
      <e:Label id="bindLab"
        text="" y="40" size="20"
        width="300" left="15"/>
    </e:Group>
  </e:Scroller>
</e:Skin>`;

const ROW = { id: 1001,
  name: "测试之剑",
  showQuality: 3, type: 10,
  packageType: 1,
  staitcAttrs: [
    { type: 5, value: 10 },
    { type: 30, value: 7 }],
  conds: [{ cond: 1, value: 80 }],
  desc: "一把剑",
  denyDeal: 1, denySell: 1,
  UseLimit: { CanUseCount: 9 } };
const worn = (extra = {}) =>
  tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001,
      bagType: 1, topLine: "5,3" },
    stdRow: ROW, surplus: 5,
    ...extra });

test("空态皮肤默认未赋值", () => {
  const d = tipsEquipSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.imgBgSource,
    EQUIP_BG_DEFAULT);
  assert.equal(d.imgBgVisible, true);
  assert.equal(d.itemMcEff, null);
  assert.equal(d.nameText,
    EQUIP_NAME_DEFAULT);
  assert.equal(d.nameAssigned, false);
  assert.equal(d.bindAssigned, false);
  assert.equal(d.unassigned,
    5 + EQUIP_BODY_PENDING);
  assert.equal(d.touchEnabled, false);
  assert.equal(d.scrollerMaxHeight,
    10000);
});

test("触屏构造双开且 maxHeight 500",
  () => {
  const d = tipsEquipSkinData({
    isTouch: true });
  assert.equal(d.touchEnabled, true);
  assert.equal(d.touchChildren, true);
  assert.equal(d.scrollerMaxHeight,
    500);
});

test("TIPS_EQUIP bag 头部+正文全赋", () => {
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001 },
    stdRow: ROW, surplus: 5 });
  assert.equal(d.branch, "bag");
  assert.equal(d.splitDataSet, true);
  assert.equal(d.itemId, 1001);
  assert.equal(d.imgBgVisible, true);
  assert.equal(d.imgBgSource,
    "bag_piliangbg_3");
  assert.equal(d.itemMcEff,
    "eff_kuang3");
  assert.equal(d.useCountText,
    "今日剩余次数：5");
  assert.equal(d.listenerAdded, true);
  assert.equal(d.send813, 1001);
  assert.equal(d.nameText, "测试之剑");
  assert.equal(d.bindAssigned, true);
  assert.equal(d.unassigned,
    EQUIP_BODY_PENDING);
});

test("surplus 缺失回退 CanUseCount",
  () => {
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001 },
    stdRow: ROW });
  assert.equal(d.useCountText,
    "今日剩余次数：9");
});

test("无 UseLimit 只清 text 不监听",
  () => {
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001 },
    stdRow: { ...ROW,
      UseLimit: null } });
  assert.equal(d.useCountText, "");
  assert.equal(d.useCountFlowText,
    null);
  assert.equal(d.listenerAdded, false);
  assert.equal(d.send813, null);
});

test("showQuality0 隐 imgBg source 残留",
  () => {
  const prev = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001 },
    stdRow: ROW, surplus: 5 });
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1002 },
    stdRow: { id: 1002,
      showQuality: 0, type: 10 },
    prev });
  assert.equal(d.imgBgVisible, false);
  assert.equal(d.imgBgSource,
    "bag_piliangbg_3");
  // itemMc 条件不满足不停播残留
  assert.equal(d.itemMcEff,
    "eff_kuang3");
  assert.equal(d.itemMcPlaying, true);
});

test("type>=100 不建 itemMc", () => {
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001 },
    stdRow: { ...ROW, type: 100 } });
  assert.equal(d.itemMcEff, null);
  assert.equal(d.imgBgSource,
    "bag_piliangbg_3");
});

test("tipsType 不匹配静默无赋值",
  () => {
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 99,
    item: { wItemId: 1001 },
    stdRow: ROW });
  assert.equal(d.branch, "no-match");
  assert.equal(d.splitDataSet, false);
  assert.equal(d.imgBgAssigned, false);
});

test("ROLE_EQUIP 用 roleItem 且查不到残留",
  () => {
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 5,
    item: { series: 7 },
    roleItem: { wItemId: 1001 },
    stdRow: null });
  assert.equal(d.branch,
    "std-missing");
  assert.equal(d.splitDataSet, true);
  assert.equal(d.itemId, null);
});

test("StdItems 非 package setAttr 赋图名不设 split",
  () => {
  const prev = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001 },
    stdRow: ROW, surplus: 5 });
  const d = tipsEquipSkinData({
    kind: "stdItems",
    item: { id: 2001, name: "材料",
      packageType: 0,
      showQuality: 5, type: 127,
      dup: 2, desc: "料" },
    prev: { ...prev,
      splitDataSet: false } });
  assert.equal(d.branch, "std-plain");
  assert.equal(d.splitDataSet, false);
  // setAttr 二次赋值 imgBg
  // (拆步二更正拆步一残留说)
  assert.equal(d.imgBgSource,
    "bag_piliangbg_5");
  assert.equal(d.nameText, "材料");
  assert.ok(d.bindRaw.startsWith(
    "\n料\n"));
  assert.ok(d.bindRaw.endsWith(
    "按Ctrl+左键进行数量拆分\n"));
  assert.equal(d.itemId, 2001);
});

test("updateSurplus 宽松相等不回退",
  () => {
  assert.equal(tipsEquipSurplusUpdate({
    eventId: 1, itemId: 2,
    surplus: 3 }), null);
  const u = tipsEquipSurplusUpdate({
    eventId: "1001", itemId: 1001 });
  assert.equal(u.text,
    "今日剩余次数：undefined");
});

test("close 清 split/itemMc 残留其余",
  () => {
  const prev = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001 },
    stdRow: ROW, surplus: 5 });
  const d = tipsEquipSkinData({
    closed: true, prev });
  assert.equal(d.branch, "closed");
  assert.equal(d.splitDataSet, false);
  assert.equal(d.itemMcEff, null);
  assert.equal(d.itemId, 1001);
  assert.equal(d.imgBgSource,
    "bag_piliangbg_3");
  assert.equal(d.useCountText,
    "今日剩余次数：5");
  assert.equal(d.nameText, "");
  assert.equal(d.bindText, "");
});

test("apply 赋值与意图/签名", () => {
  const list = buildDrawList(
    parseExmlSkin(SKIN), {});
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001 },
    stdRow: ROW, surplus: 5 });
  const stats = applyTipsEquipSkinData(
    list, d, { resIndex: null });
  assert.deepEqual(stats.hostMissing,
    []);
  assert.equal(stats.unassigned,
    EQUIP_BODY_PENDING);
  const imgBg = list.items
    .find((i) => i.id === "imgBg");
  assert.equal(imgBg.image.source,
    "bag_piliangbg_3");
  assert.equal(stats.nameAssigned,
    true);
  assert.equal(stats.bindAssigned,
    true);
  assert.equal(list.items
    .find((i) => i.id === "nameLab")
    .label.text, "测试之剑");
  assert.ok(list.items
    .find((i) => i.id === "bindLab")
    .label.text.includes("一把剑"));
  assert.equal(tipsEquipClickIntent(
    d, "splitBtn").kind, "split");
  assert.equal(tipsEquipClickIntent(
    d, "useItemBtn").hasSplitData,
    true);
  assert.equal(tipsEquipClickIntent(
    d, "nameLab").kind, "none");
  assert.equal(
    tipsEquipListItemsFor(d)(), null);
  assert.notEqual(
    tipsEquipSkinSignature(d), "none");
  assert.equal(
    tipsEquipSkinSignature(null),
    "none");
});

test("穿戴 [极] 洗炼合并+undefined 来源", () => {
  const d = worn();
  assert.equal(d.branch, "equip");
  assert.equal(d.nameRaw,
    "|C:16718530&T:测试之剑 [极]|");
  assert.ok(d.bindRaw.includes(
    "[基础属性]"));
  assert.ok(d.bindRaw.includes(
    "体力上限：+13(3)"));
  assert.ok(d.bindRaw.includes(
    "[特殊属性]"));
  // sourceStr undefined 照拼
  assert.ok(d.bindRaw.includes(
    "\nundefined\n"));
  assert.ok(d.bindRaw.includes(
    "【极品】【装备】"));
  assert.deepEqual(d.pendingSegments,
    []);
});

test("穿戴无 topLine 无极品原属性", () => {
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001,
      bagType: 1, sourceStr: "出处" },
    stdRow: ROW });
  assert.equal(d.nameText, "测试之剑");
  assert.ok(d.bindRaw.includes(
    "体力上限：+10"));
  assert.ok(d.bindRaw.includes(
    "\n出处\n"));
  assert.ok(!d.bindRaw.includes(
    "【极品】"));
});

test("dup 真短路 sourceStr 不拼", () => {
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001,
      bagType: 1, sourceStr: "出处" },
    stdRow: { ...ROW, dup: 2 } });
  assert.ok(!d.bindRaw.includes(
    "出处"));
});

test("wStar 无 Upstar 表抛错星行已上屏", () => {
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001,
      bagType: 1, wStar: 3 },
    stdRow: ROW, bindLabHeight: 100 });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "starConfig");
  assert.ok(d.bindRaw.endsWith("[锻造属性]|"));
  assert.equal(d.starGrpY, 112);
  assert.equal(d.starRows.length, 1);
  assert.equal(d.starCount, 3);
  assert.equal(d.starRows[0].labelRaw, null);
  assert.deepEqual(d.pendingSegments, []);
});

const SUIT_ROW = { ...ROW,
  suitId: 101, resonanceId: 7 };
const SUIT_CFG = {
  NeedItemId: [1001, 1002, 1003],
  suitnum: 3,
  attr: [{ type: 5, value: 20 }] };
const RES_CFG = { attr: [
  { itemid: 1001,
    attr: [{ type: 5, value: 1 }] },
  { itemid: 1002,
    attr: [{ type: 5, value: 2 }] }] };
const suitStd = (id) => ({
  1001: { name: "测试之剑",
    suitId: 101 },
  1002: { name: "套装甲",
    suitId: 101 },
  1003: { name: "套装靴",
    suitId: 101 } })[id] ?? null;
const suitWorn = (extra = {}) =>
  tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001,
      bagType: 1, sourceStr: "" },
    stdRow: SUIT_ROW,
    suitCfgFor: () => SUIT_CFG,
    resonanceCfgFor: () => RES_CFG,
    stdItemFor: suitStd,
    equips: [{ wItemId: 1001 }],
    suitEquips: [{ wItemId: 1002 }],
    ...extra });

test("套装共鸣未接表 pending 显形", () => {
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001,
      bagType: 1, sourceStr: "" },
    stdRow: SUIT_ROW });
  assert.deepEqual(d.pendingSegments,
    ["suit", "resonance"]);
  assert.ok(!d.bindRaw.includes(
    "内功共鸣"));
  assert.ok(!d.bindRaw.includes(
    "套装属性"));
});

test("套装已穿绿未穿灰色未满灰", () => {
  const d = suitWorn();
  assert.deepEqual(d.pendingSegments,
    []);
  assert.ok(d.bindRaw.includes(
    "[套装属性](2/3)|\n"
    + "|C:0x28ee01&T:测试之剑|\n"
    + "|C:0x28ee01&T:套装甲|\n"
    + "|C:0x808080&T:套装靴|\n"
    + "|C:8421504&T:体力上限：+20|\n"));
  // 共鸣只查 equips: 1001 档命中
  assert.ok(d.bindRaw.includes(
    "[内功共鸣]|\n"
    + "|C:0x78fff5&T:体力上限：+1|\n"));
});

test("套装集满属性行变色共鸣末档胜", () => {
  const d = suitWorn({
    equips: [{ wItemId: 1001 },
      { wItemId: 1002 },
      { wItemId: 1003 }],
    suitEquips: [] });
  assert.ok(d.bindRaw.includes(
    "[套装属性](3/3)|"));
  assert.ok(d.bindRaw.includes(
    "|C:2682369&T:体力上限：+20|"));
  // 两档都命中取最后 1002 档
  assert.ok(d.bindRaw.includes(
    "体力上限：+2|"));
  assert.ok(!d.bindRaw.includes(
    "体力上限：+1|"));
});

test("套装 cfg 缺失回空共鸣无命中无标题",
  () => {
  const d = suitWorn({
    suitCfgFor: () => null,
    equips: [{ wItemId: 5555 }],
    suitEquips: [] });
  assert.deepEqual(d.pendingSegments,
    []);
  assert.ok(!d.bindRaw.includes(
    "套装属性"));
  assert.ok(!d.bindRaw.includes(
    "内功共鸣"));
});

test("套装行缺失已穿仍计数不拼名", () => {
  const d = suitWorn({
    suitCfgFor: () => ({
      NeedItemId: [9999],
      suitnum: 1, attr: [] }),
    resonanceCfgFor: () => null,
    equips: [{ wItemId: 9999 }],
    suitEquips: [] });
  assert.ok(d.bindRaw.includes(
    "[套装属性](1/1)|\n"));
});

test("other 负数套装走他人共鸣走自己",
  () => {
  const d = suitWorn({
    otherType: -1,
    otherEquips: [],
    otherSuitEquips: [] });
  assert.ok(d.bindRaw.includes(
    "[套装属性](0/3)|"));
  assert.ok(d.bindRaw.includes(
    "[内功共鸣]|"));
  const d2 = suitWorn({
    otherType: 1,
    otherEquips: [],
    otherSuitEquips: [] });
  assert.ok(d2.bindRaw.includes(
    "[套装属性](0/3)|"));
  assert.ok(!d2.bindRaw.includes(
    "内功共鸣"));
});

test("共鸣 cfg 缺 attr 抛错 bind 残留",
  () => {
  const prev = worn();
  const d = suitWorn({
    resonanceCfgFor: () => ({}),
    prev });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "resonance");
  assert.equal(d.nameText, "测试之剑");
  assert.equal(d.bindRaw, prev.bindRaw);
});

test("StdItems package 套装走自己无共鸣",
  () => {
  const d = tipsEquipSkinData({
    kind: "stdItems", item: SUIT_ROW,
    otherType: 5,
    suitCfgFor: () => SUIT_CFG,
    resonanceCfgFor: () => RES_CFG,
    stdItemFor: suitStd,
    equips: [{ wItemId: 1001 }],
    suitEquips: [{ wItemId: 1002 }],
    otherEquips: [],
    otherSuitEquips: [] });
  assert.deepEqual(d.pendingSegments,
    []);
  assert.ok(d.bindRaw.includes(
    "[套装属性](2/3)|"));
  assert.ok(!d.bindRaw.includes(
    "内功共鸣"));
});

test("bag 开服天数+setAttr+conds 序",
  () => {
    const d = tipsEquipSkinData({
      kind: "userItem", tipsType: 2,
      item: { wItemId: 1001 },
      stdRow: { ...ROW,
        openDaylimit: 10 },
      sectionOpenDay: 3 });
    assert.ok(d.bindRaw.startsWith(
      "|C:0x28ee01&T:8天后可以使用|\n"));
    assert.ok(d.bindRaw.includes(
      "\n一把剑\n"
      + "|C:0x0066ff&T:【装备】  |\n"
      + "\n|C:0xffffff&T:"
      + "穿戴等级：80级|\n"));
    const late = tipsEquipSkinData({
      kind: "userItem", tipsType: 2,
      item: { wItemId: 1001 },
      stdRow: { ...ROW,
        openDaylimit: 10 },
      sectionOpenDay: 11 });
    assert.ok(!late.bindRaw.includes(
      "天后可以使用"));
  });

test("bag dup 触屏双钮联动桌面拼 Tips7", () => {
  const row = { ...ROW, dup: 2,
    isShowUseBtn: 1 };
  const touch = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001, btCount: 5 },
    stdRow: row, isTouch: true,
    bindLabHeight: 80 });
  assert.deepEqual(touch.pendingSegments, []);
  assert.ok(!touch.bindRaw.includes("按Ctrl"));
  // 拆分先建 x113, 使用钮建后改 39
  assert.deepEqual(touch.splitBtn, {
    skinName: "Btn9Skin", label: "拆 分",
    name: "tipsview", x: 39, y: 98 });
  assert.deepEqual(touch.useItemBtn, {
    skinName: "Btn9Skin", label: "使 用",
    name: "tipsview", x: 186, y: 98 });
  const desk = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001 },
    stdRow: row });
  assert.ok(desk.bindRaw.endsWith(
    "按Ctrl+左键进行数量拆分\n"));
  assert.equal(desk.splitBtn, null);
  assert.equal(desk.useItemBtn, null);
});

test("StdItems package 无极无共鸣蓝字",
  () => {
    const d = tipsEquipSkinData({
      kind: "stdItems",
      item: { ...ROW, resonanceId: 7 },
      resonanceCfgFor: () => RES_CFG,
      equips: [{ wItemId: 1001 }] });
    assert.equal(d.branch,
      "std-package");
    assert.equal(d.nameText,
      "测试之剑");
    assert.ok(!d.bindRaw.includes(
      "内功共鸣"));
    assert.ok(d.bindRaw.includes(
      "穿戴等级：80级|\n一把剑\n"
      + "|C:0x0066ff&T:【装备】|\n"));
    assert.deepEqual(
      d.pendingSegments, []);
  });

test("setAttr 药品三型与蓝字差异", () => {
  const slow = tipsEquipSkinData({
    kind: "stdItems",
    item: { id: 1, name: "慢药",
      packageType: 0, type: 128,
      showQuality: 1,
      staitcAttrs: [
        { type: 0, value: 9 }],
      desc: "慢" },
    buffConfFor: () =>
      ({ type: 1, value: 50 }) });
  assert.ok(slow.bindRaw.startsWith(
    "|C:0x2eb52d&T:HP +50\n|\n慢\n"));
  assert.ok(slow.bindRaw.includes(
    "【慢回药品】|\n"));
  const fast = tipsEquipSkinData({
    kind: "stdItems",
    item: { id: 2, name: "瞬药",
      packageType: 0, type: 130,
      showQuality: 1,
      staitcAttrs: [
        { type: 3, value: 100 }] },
    player: { speedMedicine: 500 } });
  assert.ok(fast.bindRaw.includes(
    "MP +100(药品回复率提升+5)"));
  const noPlayer =
    tipsEquipSkinData({
      kind: "stdItems",
      item: { id: 2, name: "瞬药",
        packageType: 0, type: 130,
        showQuality: 1,
        staitcAttrs: [
          { type: 3, value: 100 }] } });
  assert.ok(noPlayer.bindRaw
    .startsWith("|C:0x2eb52d&T:|\n"));
});

test("药品缺 staitcAttrs 抛错名已赋 bind 残留",
  () => {
    const prev = worn();
    const d = tipsEquipSkinData({
      kind: "stdItems",
      item: { id: 3, name: "药",
        packageType: 0, type: 128,
        showQuality: 1 },
      prev });
    assert.equal(d.threw, true);
    assert.equal(d.throwStage,
      "setAttr");
    assert.equal(d.nameText, "药");
    assert.equal(d.bindText,
      prev.bindText);
  });

test("topLine 非字符串 bestAttrs 抛错头部已赋",
  () => {
    const prev = worn();
    const d = tipsEquipSkinData({
      kind: "userItem", tipsType: 2,
      item: { wItemId: 1001,
        bagType: 1, topLine: 123 },
      stdRow: ROW, surplus: 4,
      prev });
    assert.equal(d.threw, true);
    assert.equal(d.throwStage,
      "bestAttrs");
    assert.equal(d.useCountText,
      "今日剩余次数：4");
    assert.equal(d.nameText,
      prev.nameText);
    assert.equal(d.bindText,
      prev.bindText);
  });

test("showQuality 越界名色拼 undefined",
  () => {
    const d = tipsEquipSkinData({
      kind: "stdItems",
      item: { ...ROW,
        showQuality: 99 } });
    assert.ok(d.nameRaw.startsWith(
      "|C:undefined&T:"));
  });

test("getAllAttrs 分组宽松相等与空入参",
  () => {
    assert.equal(tipsEquipAllAttrs(
      null), "");
    assert.equal(tipsEquipAllAttrs(
      undefined), "");
    const s = tipsEquipAllAttrs([
      { type: "5", value: 1 },
      { type: 30, value: 2 }]);
    assert.ok(s.includes(
      "[基础属性]"));
    assert.ok(s.includes(
      "|C:0x78fff5&T:准确倍率增加：+2|"));
    // 特殊组前导换行照录
    assert.ok(s.includes(
      "\n\n|C:0xf1ed02&T:[特殊属性]|"));
  });

test("no-match 正文残留 prev", () => {
  const prev = worn();
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 99,
    item: { wItemId: 1001 },
    stdRow: ROW, prev });
  assert.equal(d.branch, "no-match");
  assert.equal(d.nameText,
    prev.nameText);
  assert.equal(d.bindText,
    prev.bindText);
});

const upstar = (rows) => () => rows;
const starWorn = (extra = {}) =>
  tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001, bagType: 1,
      wStar: 3, sourceStr: "出处" },
    stdRow: ROW, bindLabHeight: 100,
    upstarRowsFor: upstar({ 3: {
      attribute: [{ type: 5, value: 6 }] } }),
    ...extra });

test("星行 <=6 forge 星+紫字标签序", () => {
  const d = starWorn();
  assert.equal(d.threw, false);
  assert.equal(d.starGrpY, 112);
  assert.deepEqual(d.starRows[0].stars, [
    { img: "forge_xx1", vis: true },
    { img: "forge_xx1", vis: true },
    { img: "forge_xx1", vis: true }]);
  const lab = d.starRows[0].labelRaw;
  assert.ok(lab.startsWith(
    "|C:0xf133ff&T:体力上限：+6|\n\n出处\n"));
  assert.ok(lab.includes("一把剑"));
  assert.ok(!d.bindRaw.includes("一把剑"));
});

test("星行 >6 common 小数截尾 dup 短路来源", () => {
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001, bagType: 1,
      wStar: 7, sourceStr: "出处" },
    stdRow: { ...ROW, dup: 2 },
    upstarRowsFor: upstar({ 7: {
      attribute: [] } }) });
  assert.equal(d.starCount, 7);
  assert.ok(d.starRows[0].stars.every(
    (x) => x.img === "common_xx" && x.vis));
  assert.ok(!d.starRows[0].labelRaw
    .includes("出处"));
  const frac = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001, bagType: 1,
      wStar: 2.5 },
    stdRow: ROW,
    upstarRowsFor: upstar({ "2.5": {} }) });
  assert.equal(frac.starCount, 2);
  // attribute 缺失回空+undefined 来源照拼
  assert.ok(frac.starRows[0].labelRaw
    .startsWith("undefined\n"));
});

test("星行复用累积 y 不更新 close 全清", () => {
  const first = starWorn();
  const second = starWorn({
    prev: first, bindLabHeight: 999 });
  assert.equal(second.starRows.length, 2);
  assert.equal(second.starCount, 6);
  assert.equal(second.starGrpY, 112);
  // wStar<=0 旧星行残留不清
  const plain = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001, bagType: 1,
      sourceStr: "" },
    stdRow: ROW, prev: second });
  assert.equal(plain.starRows.length, 2);
  const closed = tipsEquipSkinData({
    closed: true, prev: second });
  assert.deepEqual(closed.starRows, []);
  assert.equal(closed.starGrpY, null);
  assert.equal(closed.starCount, 0);
});

test("Upstar 行缺失不抛标签无紫字", () => {
  const d = starWorn({
    upstarRowsFor: upstar({}) });
  assert.equal(d.threw, false);
  assert.ok(d.starRows[0].labelRaw
    .startsWith("出处\n"));
});

test("拆分钮 btCount 门槛与单钮居中", () => {
  const row = { ...ROW, dup: 2 };
  const only = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001, btCount: 5 },
    stdRow: row, isTouch: true,
    bindLabHeight: 10 });
  assert.equal(only.splitBtn.x, 113);
  assert.equal(only.splitBtn.y, 28);
  assert.equal(only.useItemBtn, null);
  const noSplit = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001, btCount: 1 },
    stdRow: { ...row, isShowUseBtn: 1 },
    isTouch: true });
  assert.equal(noSplit.splitBtn, null);
  assert.equal(noSplit.useItemBtn.x, 113);
  const noCount = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001 },
    stdRow: row, isTouch: true });
  assert.equal(noCount.splitBtn, null);
});

test("按钮复用残留位置不更新桌面不隐", () => {
  const row = { ...ROW, dup: 2,
    isShowUseBtn: 1 };
  const first = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001, btCount: 5 },
    stdRow: row, isTouch: true,
    bindLabHeight: 80 });
  const second = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001, btCount: 5 },
    stdRow: row, isTouch: true,
    bindLabHeight: 999, prev: first });
  assert.equal(second.splitBtn.y, 98);
  assert.equal(second.useItemBtn.y, 98);
  assert.equal(second.splitBtn.x, 39);
  const desk = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001, btCount: 5 },
    stdRow: row, prev: first });
  assert.ok(desk.splitBtn);
  assert.ok(desk.useItemBtn);
  const closed = tipsEquipSkinData({
    closed: true, prev: first });
  assert.equal(closed.splitBtn, null);
  assert.equal(closed.useItemBtn, null);
  assert.equal(closed.splitDataSet, false);
});

test("穿戴分支不建使用钮 StdItems 残留", () => {
  const row = { ...ROW, dup: 2,
    isShowUseBtn: 1 };
  const bag = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001, btCount: 5 },
    stdRow: row, isTouch: true });
  const wornTouch = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001, bagType: 1,
      sourceStr: "" },
    stdRow: row, isTouch: true });
  assert.equal(wornTouch.useItemBtn, null);
  assert.equal(wornTouch.splitBtn, null);
  const std = tipsEquipSkinData({
    kind: "stdItems", item: row,
    isTouch: true, prev: bag });
  assert.ok(std.splitBtn);
  assert.ok(std.useItemBtn);
});

test("apply 透出星行按钮统计", () => {
  const list = buildDrawList(
    parseExmlSkin(SKIN), {});
  const d = starWorn();
  const stats = applyTipsEquipSkinData(
    list, d, { resIndex: null });
  assert.equal(stats.starCount, 3);
  assert.equal(stats.starGrpY, 112);
  assert.equal(stats.splitBtn, null);
  const strGrp = list.items
    .find((i) => i.id === "strGrp");
  assert.equal(
    strGrp.runtimeData.starRows.length, 1);
  assert.equal(stats.bodyPending,
    EQUIP_BODY_PENDING);
  assert.equal(EQUIP_BODY_PENDING, 0);
});
