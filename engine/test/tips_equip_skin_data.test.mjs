// 装备提示窗 TipsEquipView
// 拆步一 1:1 数据赋值测试:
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
  EQUIP_BG_DEFAULT,
  EQUIP_BODY_PENDING,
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
  showQuality: 3, type: 10,
  UseLimit: { CanUseCount: 9 } };

test("空态皮肤默认未赋值", () => {
  const d = tipsEquipSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.imgBgSource,
    EQUIP_BG_DEFAULT);
  assert.equal(d.imgBgVisible, true);
  assert.equal(d.itemMcEff, null);
  assert.equal(d.unassigned,
    3 + EQUIP_BODY_PENDING);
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

test("TIPS_EQUIP 头部全赋", () => {
  const d = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001 },
    stdRow: ROW, surplus: 5 });
  assert.equal(d.branch, "equip");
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

test("StdItems 非 package imgBg 残留不设 split",
  () => {
  const prev = tipsEquipSkinData({
    kind: "userItem", tipsType: 2,
    item: { wItemId: 1001 },
    stdRow: ROW, surplus: 5 });
  const d = tipsEquipSkinData({
    kind: "stdItems",
    item: { id: 2001,
      packageType: 0,
      showQuality: 5, type: 10 },
    prev: { ...prev,
      splitDataSet: false } });
  assert.equal(d.branch, "std-plain");
  assert.equal(d.splitDataSet, false);
  assert.equal(d.imgBgSource,
    "bag_piliangbg_3");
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
