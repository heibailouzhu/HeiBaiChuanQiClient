// 装备提示窗 TipsEquipView
// 拆步一+二 1:1 数据赋值
// 测试:
// 合成 updateStr 入口/头部
// 喂赋值层, 仿真实
// TipsEquipSKin 结构核
// apply; 真实资源核对走
// tools/check_skin_view
// tipsequip=sample[0-2|-empty]。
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

test("wStar bind 先赋锻造头星行 pending",
  () => {
    const d = tipsEquipSkinData({
      kind: "userItem", tipsType: 2,
      item: { wItemId: 1001,
        bagType: 1, wStar: 3 },
      stdRow: ROW });
    assert.ok(d.bindRaw.endsWith(
      "[锻造属性]|"));
    assert.deepEqual(
      d.pendingSegments, ["star"]);
    // 星下标签未做: otherAttr
    // 不进 bindLab
    assert.ok(!d.bindRaw.includes(
      "一把剑"));
  });

test("套装共鸣 pending 段注入显形", () => {
  const row = { ...ROW, suitId: 101,
    resonanceId: 7 };
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001,
      bagType: 1, sourceStr: "" },
    stdRow: row });
  assert.deepEqual(d.pendingSegments,
    ["suit", "resonance"]);
  // 共鸣空连标题不显
  assert.ok(!d.bindRaw.includes(
    "内功共鸣"));
  const d2 = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001,
      bagType: 1, sourceStr: "" },
    stdRow: row,
    suitAttrText: "套装段\n",
    resonanceAttrText: "共鸣段\n" });
  assert.ok(d2.bindRaw.includes(
    "\n套装段\n"));
  assert.ok(d2.bindRaw.includes(
    "[内功共鸣]|\n共鸣段\n"));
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

test("bag dup 触屏按钮 pending 桌面拼 Tips7",
  () => {
    const row = { ...ROW, dup: 2,
      isShowUseBtn: 1 };
    const touch = tipsEquipSkinData({
      kind: "userItem", tipsType: 2,
      item: { wItemId: 1001,
        btCount: 5 },
      stdRow: row, isTouch: true });
    assert.deepEqual(
      touch.pendingSegments,
      ["buttons"]);
    assert.ok(!touch.bindRaw
      .includes("按Ctrl"));
    const desk = tipsEquipSkinData({
      kind: "userItem", tipsType: 2,
      item: { wItemId: 1001 },
      stdRow: row });
    assert.ok(desk.bindRaw.endsWith(
      "按Ctrl+左键进行数量拆分\n"));
    assert.deepEqual(
      desk.pendingSegments, []);
  });

test("StdItems package 无极无共鸣蓝字",
  () => {
    const d = tipsEquipSkinData({
      kind: "stdItems",
      item: { ...ROW, resonanceId: 7 },
      resonanceAttrText: "共鸣段\n" });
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
