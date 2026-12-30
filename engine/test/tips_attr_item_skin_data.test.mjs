// 属性飘字子件 TipsAttrItem
// 1:1 数据赋值测试: 合成
// labelText/attrImgSource 喂
// 赋值层, 仿真实
// TipsAttrItemSkin 结构核
// apply; 真实资源核对走
// tools/check_skin_view
// tipsattritem=
// sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  tipsAttrItemSkinData,
  tipsAttrItemProducerData,
  tipsAttrImgForType,
  tipsAttrItemClickIntent,
  tipsAttrItemListItemsFor,
  applyTipsAttrItemSkinData,
  tipsAttrItemSkinSignature,
  ATTR_BG_SOURCE,
  ATTR_DEFAULT_STR,
  ATTR_DEFAULT_VALUE,
  ATTR_IMG_P,
  ATTR_IMG_J,
} from "../src/tips_attr_item_skin_data.mjs";

const SKIN = `<?xml version="1.0"
  encoding="utf-8"?>
<e:Skin class="TipsAttrItemSkin"
  xmlns:e="http://ns.egret.com/eui">
  <e:Group id="viewGrp"
    width="257" height="58">
    <e:Image id="imgBg" left="0"
      verticalCenter="0"
      source="fightnum_bg2"/>
    <e:Image id="strImg"
      source="numsx_3"/>
    <e:BitmapLabel id="valueStr"
      font="num_4_fnt" text="+1500"/>
    <e:Image id="attrImg"
      source="sx_num_p"/>
  </e:Group>
</e:Skin>`;

test("飘字: 未赋值空态皮肤默认", () => {
  const d = tipsAttrItemSkinData({});
  assert.equal(d.skinName,
    "TipsAttrItemSkin");
  assert.equal(d.viewWidth, 257);
  assert.equal(d.viewHeight, 58);
  assert.equal(d.bgSource,
    ATTR_BG_SOURCE);
  assert.equal(d.strSource,
    ATTR_DEFAULT_STR);
  assert.equal(d.valueText,
    ATTR_DEFAULT_VALUE);
  assert.equal(d.attrSource,
    ATTR_IMG_P);
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 4);
  assert.equal(d.placement, null);
});

test("飘字: 正常 playTips 全量赋值", () => {
  const d = tipsAttrItemSkinData({
    attrType: 1, str: "numsx_11",
    attrNum: 250 });
  assert.equal(d.branch, "p");
  assert.equal(d.valueText, "+250");
  assert.equal(d.unassigned, 0);
  assert.equal(d.timerScheduled, true);
  assert.equal(d.addToEvent, true);
  assert.equal(d.destroyAfterMs, 3000);
});

test("飘字: attrType 非1走 j 死分支", () => {
  const d = tipsAttrItemSkinData({
    attrType: 2, str: "numsx_4",
    attrNum: 10 });
  assert.equal(d.attrSource, ATTR_IMG_J);
  assert.equal(d.branch, "j");
  assert.equal(tipsAttrImgForType("1"),
    ATTR_IMG_P);
  assert.equal(tipsAttrImgForType(0),
    ATTR_IMG_J);
});

test("飘字: 负数拼 +- 不校验", () => {
  const d = tipsAttrItemSkinData({
    attrType: 1, str: "numsx_4",
    attrNum: -5 });
  assert.equal(d.valueText, "+-5");
});

test("飘字: 生产者恒 attrType1", () => {
  const p = tipsAttrItemProducerData({
    str: "numsx_3", delta: 100 });
  assert.equal(p.attrType, 1);
  assert.equal(p.attrImgSource,
    ATTR_IMG_P);
  assert.equal(p.deadJBranch, true);
  assert.equal(p.attrNum, 100);
});

test("飘字: 生产者非正/缺失/跳过不发", () => {
  assert.equal(tipsAttrItemProducerData({
    str: "numsx_3", delta: 0 }), null);
  assert.equal(tipsAttrItemProducerData({
    str: "numsx_3", delta: -9 }), null);
  assert.equal(tipsAttrItemProducerData({
    str: null, delta: 9 }), null);
  assert.equal(tipsAttrItemProducerData({
    str: "numsx_3", delta: 9,
    skipProp: true }), null);
});

test("飘字: 速度药百分比只门控显原始", () => {
  const p = tipsAttrItemProducerData({
    str: "numsx_3", delta: 500,
    isSpeedMedicine: true,
    percentText: "5%" });
  assert.equal(p.gateText, "5%");
  assert.equal(p.attrNum, 500);
  assert.equal(p.valueShowsRawDelta,
    true);
});

test("飘字: viewGrp tween 与落点", () => {
  const d = tipsAttrItemSkinData({
    attrType: 1, str: "numsx_3",
    attrNum: 1 });
  assert.deepEqual(
    [d.viewGrp.fromX, d.viewGrp.fromY,
     d.viewGrp.fromAlpha,
     d.viewGrp.toX, d.viewGrp.toAlpha,
     d.viewGrp.durationMs,
     d.viewGrp.yInTween],
    [0, 0, 0, -130, 1, 150, false]);
  assert.equal(
    d.placement.horizontalCenter, -260);
  assert.equal(d.placement.bottom, 500);
  const t = tipsAttrItemSkinData({
    attrType: 1, str: "numsx_3",
    attrNum: 1, isTouch: true });
  assert.equal(t.placement.bottom, 400);
});

test("飘字: 列 tween 序号派生", () => {
  const d = tipsAttrItemSkinData({
    attrType: 1, str: "numsx_3",
    attrNum: 1, listIndex: 2,
    listLength: 4 });
  assert.equal(d.listTween.bottom, 590);
  assert.equal(d.listTween.waitMs, 1200);
  assert.equal(
    d.listTween.toHorizontalCenter,
    -310);
  assert.equal(d.listTween.fadeMs, 200);
});

test("飘字: 重复 labelText 不重排销毁", () => {
  const first = tipsAttrItemSkinData({
    attrType: 1, str: "numsx_3",
    attrNum: 1 });
  const again = tipsAttrItemSkinData({
    str: "numsx_4", attrNum: 2,
    prev: first });
  assert.equal(again.timerScheduled,
    false);
  assert.equal(again.addToEvent, true);
  assert.equal(again.valueText, "+2");
  assert.equal(again.attrSource,
    ATTR_IMG_P);
});

test("飘字: Naoc 入池残留不清", () => {
  const first = tipsAttrItemSkinData({
    attrType: 1, str: "numsx_11",
    attrNum: 250 });
  const pooled = tipsAttrItemSkinData({
    destroyed: true, prev: first });
  assert.equal(pooled.branch, "pooled");
  assert.equal(pooled.pooled, true);
  assert.equal(pooled.addToEvent, false);
  assert.equal(pooled.strSource,
    "numsx_11");
  assert.equal(pooled.valueText, "+250");
  assert.equal(pooled.unassigned, 0);
  assert.equal(pooled.cdTime, 0);
  assert.equal(pooled.cdTimeDead, true);
  assert.equal(pooled.checkTimeDead,
    true);
  assert.equal(pooled.touchEnabled,
    false);
});

test("飘字: apply 赋值与签名意图", () => {
  const skin = parseExmlSkin(SKIN);
  const list = buildDrawList(skin, {});
  const d = tipsAttrItemSkinData({
    attrType: 2, str: "numsx_4",
    attrNum: -5 });
  const stats =
    applyTipsAttrItemSkinData(list, d);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items
    .find((i) => i.id === id);
  assert.equal(byId("attrImg")
    .image.source, ATTR_IMG_J);
  assert.equal(byId("strImg")
    .image.source, "numsx_4");
  assert.equal(byId("valueStr")
    .label.text, "+-5");
  assert.equal(
    tipsAttrItemClickIntent(d, "x").kind,
    "none");
  assert.equal(
    tipsAttrItemListItemsFor(d)(), null);
  assert.ok(tipsAttrItemSkinSignature(d)
    .includes("numsx_4"));
  assert.equal(
    tipsAttrItemSkinSignature(null),
    "none");
});
