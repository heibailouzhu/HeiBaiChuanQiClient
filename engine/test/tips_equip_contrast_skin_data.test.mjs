// 装备对比提示窗
// TipsEquipContrastView
// 1:1 数据赋值测试: 合成
// 双件喂赋值层, 仿真实
// TipsEquipContrastSkin 结构
// 核 apply; 真实资源核对走
// tools/check_skin_view
// tipsequipcontrast=
// sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  tipsEquipContrastSkinData,
  tipsEquipContrastListItemsFor,
  applyTipsEquipContrastSkinData,
  tipsEquipContrastSkinSignature,
  TIPS_EQUIP_CONTRAST_GOODS_COLOR,
} from "../src/tips_equip_contrast_skin_data.mjs";

const side = (over = {}) => ({
  item: { wItemId: 100, topLine: "",
    wStar: 0, sourceStr: "",
    ...(over.item ?? {}) },
  cfg: { id: 100, name: "裁决之杖",
    type: 1, showQuality: 3,
    packageType: 1,
    staitcAttrs: [
      { type: 5, value: 10 },
      { type: 6, value: 20 },
      { type: 30, value: 5 } ],
    ...(over.cfg ?? {}) },
  ...over.rest,
});

test("对比: 双栏品质底图/特效/名称色", () => {
  const d = tipsEquipContrastSkinData({
    left: side(),
    right: side({ item: { wItemId: 200 },
      cfg: { id: 200, name: "骨玉权杖",
        showQuality: 5 } }),
    xy: { x: 10, y: 20 } });
  assert.equal(d.branch, "contrast");
  assert.equal(d.resizeCalls, 2);
  assert.equal(d.left.imgBgSource,
    "bag_piliangbg_3");
  assert.equal(d.right.imgBgSource,
    "bag_piliangbg_5");
  assert.equal(d.left.itemMc.eff,
    "eff_kuang3");
  assert.equal(d.right.itemMc.loop, -1);
  assert.ok(d.left.nameRaw.includes(
    "|C:" + TIPS_EQUIP_CONTRAST_GOODS_COLOR[3]));
  assert.equal(d.left.nameText, "裁决之杖");
  assert.equal(d.scrollerMaxHeight, 10000);
  assert.equal(d.touchEnabled, false);
  assert.equal(d.unassigned, 0);
});

test("对比: 右栏特效误用左件 type", () => {
  // 左 type>=100: 右 q>1 也不出特效
  const a = tipsEquipContrastSkinData({
    left: side({ cfg: { type: 150 } }),
    right: side({ cfg: { type: 1,
      showQuality: 4 } }) });
  assert.equal(a.right.itemMc, null);
  // 左 type<100: 右 type>=100 照出
  const b = tipsEquipContrastSkinData({
    left: side(),
    right: side({ cfg: { type: 150,
      showQuality: 4 } }) });
  assert.equal(b.right.itemMc.eff,
    "eff_kuang4");
  assert.equal(b.left.itemMc.eff,
    "eff_kuang3");
});

test("对比: q<=0 底图隐藏 source 残留", () => {
  const d = tipsEquipContrastSkinData({
    left: side({ cfg: { showQuality: 0 } }),
    right: side({ cfg: { showQuality: 1 } }) });
  assert.equal(d.left.imgBgVisible, false);
  assert.equal(d.left.imgBgSource,
    "bag_piliangbg_1");
  assert.equal(d.left.itemMc, null);
  assert.equal(d.right.imgBgVisible, true);
  assert.equal(d.right.itemMc, null);
});

test("对比: 极品标记与洗炼合并基础/特殊分段", () => {
  const d = tipsEquipContrastSkinData({
    left: side({ item: {
      topLine: "5,3|30,2" } }),
    right: side() });
  assert.equal(d.left.nameText,
    "裁决之杖 [极]");
  assert.ok(d.left.bindRaw
    .includes("[基础属性]"));
  assert.ok(d.left.bindRaw
    .includes("[特殊属性]"));
  assert.ok(d.left.bindRaw
    .includes("【极品】"));
  // 无 topLine 右栏无极品标记
  assert.ok(!d.right.bindRaw
    .includes("【极品】"));
});

test("对比: 套装计数绿灰与共鸣段", () => {
  const d = tipsEquipContrastSkinData({
    left: side({
      cfg: { suitId: 101,
        resonanceId: 7 },
      rest: {
        suitCfg: {
          NeedItemId: { 1: 100, 2: 101 },
          suitnum: 2,
          attr: [{ type: 5, value: 9 }] },
        ownedIds: [100],
        needNames: { 100: "裁决之杖",
          101: "圣战头盔" },
        resonanceCfg: { attr: [
          { itemid: 999,
            attr: [{ type: 5, value: 1 }] },
          { itemid: 100,
            attr: [{ type: 30, value: 4 }] },
        ] },
        equips: [{ wItemId: 100 }],
      } }),
    right: side() });
  assert.ok(d.left.bindRaw
    .includes("[套装属性](1/2)"));
  assert.ok(d.left.bindRaw
    .includes("|C:0x28ee01&T:裁决之杖|"));
  assert.ok(d.left.bindRaw
    .includes("|C:0x808080&T:圣战头盔|"));
  assert.ok(d.left.bindRaw
    .includes("[内功共鸣]"));
});

test("对比: wStar 星行图与锻造段", () => {
  const up = { 3: { attribute: [
    { type: 5, value: 6 }] } };
  const d = tipsEquipContrastSkinData({
    left: side({ item: { wStar: 3 },
      rest: { upstarRows: up,
        bindLabHeight: 100 } }),
    right: side({ item: { wStar: 7 },
      rest: { upstarRows: { 7: {
        attribute: [] } } } }) });
  assert.ok(d.left.bindRaw
    .endsWith("[锻造属性]|"));
  assert.equal(d.left.starRows.length, 1);
  assert.equal(
    d.left.starRows[0].stars.length, 3);
  assert.equal(
    d.left.starRows[0].stars[0].img,
    "forge_xx1");
  assert.ok(d.left.starRows[0].labelRaw
    .includes("0xf133ff"));
  assert.equal(d.left.starGrpY, 112);
  assert.equal(
    d.right.starRows[0].stars[0].img,
    "common_xx");
  assert.equal(
    d.right.starRows[0].stars.length, 7);
});

test("对比: 重复 updateStr 星行累积", () => {
  const mk = (prev) =>
    tipsEquipContrastSkinData({
      left: side({ item: { wStar: 2 },
        rest: { upstarRows: { 2: {
          attribute: [] } } } }),
      right: side(), prev });
  const first = mk(null);
  const second = mk(first);
  assert.equal(first.left.starRows.length, 1);
  assert.equal(
    second.left.starRows.length, 2);
});

test("对比: UpstarConfig 缺失抛错部分上屏", () => {
  const d = tipsEquipContrastSkinData({
    left: side({ item: { wStar: 2 } }),
    right: side({ cfg: { name: "骨玉" } }) });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "starConfig1");
  assert.equal(d.resizeCalls, 1);
  // 右栏头部已上屏
  assert.equal(d.right.nameText, "骨玉");
  assert.equal(d.left.starRows.length, 1);
  assert.equal(
    d.left.starRows[0].labelRaw, null);
});

test("对比: item/cfg 缺失残留", () => {
  const first = tipsEquipContrastSkinData({
    left: side(), right: side() });
  const a = tipsEquipContrastSkinData({
    left: side(), right: null,
    prev: first });
  assert.equal(a.branch, "itemMissing");
  assert.equal(a.resizeCalls, 0);
  assert.equal(a.left.nameText,
    first.left.nameText);
  const b = tipsEquipContrastSkinData({
    left: { item: { wItemId: 1 },
      cfg: null },
    right: side(), prev: first,
    xy: { x: 1, y: 2 } });
  assert.equal(b.branch, "cfgMissing");
  assert.equal(b.resizeCalls, 1);
  assert.equal(b.dataId, 1);
  assert.equal(b.left.nameText,
    first.left.nameText);
});

test("对比: dup 短路 sourceStr 与 undefined 拼入", () => {
  const a = tipsEquipContrastSkinData({
    left: side({ item: {
        sourceStr: "来源：BOSS" },
      cfg: { dup: 1 } }),
    right: side({ item: {
        sourceStr: "来源：活动" } }) });
  assert.ok(!a.left.bindRaw
    .includes("来源：BOSS"));
  assert.ok(a.right.bindRaw
    .includes("来源：活动"));
  const b = tipsEquipContrastSkinData({
    left: side({ item: {
      sourceStr: undefined } }),
    right: side() });
  assert.ok(b.left.bindRaw
    .includes("undefined\n"));
});

test("对比: close 清文案星组特效底图残留", () => {
  const d = tipsEquipContrastSkinData({
    left: side({ item: { wStar: 2 },
      rest: { upstarRows: { 2: {
        attribute: [] } } } }),
    right: side(), closed: true });
  assert.equal(d.branch, "closed");
  assert.equal(d.left.nameText, "");
  assert.equal(d.left.bindText, "");
  assert.equal(d.left.starRows.length, 0);
  assert.equal(d.left.itemMc, null);
  assert.equal(d.left.imgBgSource,
    "bag_piliangbg_3");
  assert.equal(d.left.imgBgVisible, true);
});

test("对比: 未 open 空态与 apply 仿皮肤", () => {
  const empty = tipsEquipContrastSkinData({
    opened: false });
  assert.equal(empty.branch, "unopened");
  assert.equal(empty.unassigned, 4);
  assert.equal(
    tipsEquipContrastListItemsFor(empty)(),
    null);
  assert.ok(
    tipsEquipContrastSkinSignature(empty)
      .includes("unopened"));
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="TipsEquipContrastSkin" xmlns:e="http://ns.egret.com/eui">
<e:Group width="334">
<e:Image id="imgBg1" source="bag_piliangbg_1"/>
<e:Group id="effGrp1"/>
<e:Label id="nameLab" text=""/>
<e:Scroller id="tips1Scroller" width="334">
<e:Group id="strGrp1">
<e:Label id="bindLab1" text=""/>
</e:Group></e:Scroller>
<e:Image id="imgBg2" source="bag_piliangbg_1"/>
<e:Group id="effGrp2"/>
<e:Label id="nameLab2" text=""/>
<e:Scroller id="tips2Scroller" width="334">
<e:Group id="strGrp2">
<e:Label id="bindLab2" text=""/>
</e:Group></e:Scroller>
</e:Group></e:Skin>`);
  const list = buildDrawList(skin, {});
  const d = tipsEquipContrastSkinData({
    left: side(), right: side(),
    iFbP: true });
  assert.equal(d.touchEnabled, true);
  assert.equal(d.scrollerMaxHeight, 500);
  const stats =
    applyTipsEquipContrastSkinData(
      list, d);
  assert.equal(stats.nameAssigned, 2);
  assert.equal(stats.bindAssigned, 2);
  assert.deepEqual(stats.hostMissing, []);
});
