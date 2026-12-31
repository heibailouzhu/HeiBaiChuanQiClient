// common 物品格皮肤组
// 1:1 数据赋值测试: 宿主
// data/params 喂状态机, 仿真实
// 皮肤结构核 apply; 真实资源
// 核对走 tools/check_skin_view
// itemcell=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  ITEM_CELL_SKINS,
  itemCellSkinData,
  itemCellOverLength,
  applyItemCellSkinData,
  itemCellSkinSignature,
} from "../src/item_cell_skin_data.mjs";

const std = { showQuality: 3, icon: 11001,
  iseffect: 2, itemEff: 7, type: 1 };

test("空态未赋值: ItemBaseSkin 默认 quality_1/11000/30, 未赋值6", () => {
  const d = itemCellSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.parts.itemBg.source,
    "quality_1");
  assert.equal(d.parts.itemIcon.source,
    "11000");
  assert.equal(d.parts.itemCount.text, "30");
  assert.equal(d.unassigned, 6);
  assert.equal(Object.keys(ITEM_CELL_SKINS)
    .length, 7);
});

test("overLength: <1e5 floor/恰1e5走万/>1e8走亿", () => {
  assert.equal(itemCellOverLength(99999.9),
    "99999");
  assert.equal(itemCellOverLength(100000),
    "10万");
  assert.equal(itemCellOverLength(123456),
    "12.3万");
  assert.equal(itemCellOverLength(1e8),
    "10000万");
  assert.equal(itemCellOverLength(2.5e8),
    "2.5亿");
});

test("ItemBase userItem: 星/极品/yan_/特效, count overLength", () => {
  const d = itemCellSkinData({
    event: "dataChanged",
    dataKind: "userItem",
    data: { wStar: 5, wItemId: 100,
      topLine: "x", btCount: 123456 },
    stdItem: std });
  assert.equal(d.parts.starLabel.visible,
    true);
  assert.equal(d.parts.starLabel.text, "+5");
  assert.equal(d.parts.bestEquip.visible,
    true);
  assert.equal(d.parts.itemBg.source,
    "quality_3");
  assert.equal(d.parts.itemIcon.source,
    "11001");
  assert.equal(d.parts.itemCount.text,
    "12.3万");
  assert.equal(d.parts.imgNuBg.source,
    "yan_2");
  assert.ok(d.effects.includes(
    "playFileEff:eff_zb7"));
  assert.equal(d.unassigned, 0);
});

test("ItemBase StdItems 缺失残留 + data 假清 bg/icon/count", () => {
  const prev = itemCellSkinData({
    event: "dataChanged",
    dataKind: "userItem",
    data: { wStar: 0, wItemId: 100,
      btCount: 1 },
    stdItem: std });
  assert.equal(prev.parts.starLabel.text,
    "+0");
  assert.equal(prev.parts.itemCount.text,
    "");
  const miss = itemCellSkinData({
    event: "dataChanged",
    data: { id: 999, type: 0, count: 5 },
    stdItem: null, prev });
  assert.equal(miss.parts.itemIcon.source,
    "11001");
  assert.equal(miss.itemID, 999);
  const empty = itemCellSkinData({
    event: "dataChanged", data: null,
    prev: miss });
  assert.equal(empty.parts.itemBg.source,
    "quality_0");
  assert.equal(empty.parts.itemIcon.source,
    "");
  assert.equal(empty.itemID, 999);
});

test("ItemBase type!=0 sztgR 不传 id 口径 + itemMc 播放中跳过", () => {
  const money = itemCellSkinData({
    event: "dataChanged",
    data: { id: 4, type: 4, count: 3 },
    moneyInfo: ["元宝", 9001, {}] });
  assert.equal(money.parts.itemBg.source,
    "quality_0");
  assert.equal(money.parts.itemIcon.source,
    "9001");
  assert.equal(money.parts.itemCount.text,
    "3");
  const playing = itemCellSkinData({
    event: "dataChanged",
    data: { id: 100, type: 0, count: 1 },
    stdItem: std,
    params: { itemMcPlaying: true } });
  assert.ok(playing.effects.includes(
    "itemMcPlayingSkip"));
});

test("SynthesisItemBase: count 永不显/原值不缩写, data 假 icon 残留", () => {
  const d = itemCellSkinData({
    host: "SynthesisItemBase",
    event: "dataChanged",
    data: { id: 100, type: 0,
      count: 123456 },
    stdItem: std });
  assert.equal(d.parts.itemCount.visible,
    false);
  assert.equal(d.parts.itemCount.text,
    123456);
  const money = itemCellSkinData({
    host: "SynthesisItemBase",
    event: "dataChanged",
    data: { id: 4, type: 4, count: 9 },
    numericalIcon: { icon: 9002 },
    prev: d });
  assert.equal(money.parts.itemBg.source,
    "quality_0");
  assert.equal(money.parts.itemIcon.source,
    "9002");
  assert.equal(money.parts.itemCount.text,
    123456);
  const empty = itemCellSkinData({
    host: "SynthesisItemBase",
    event: "dataChanged", data: null,
    prev: money });
  assert.equal(empty.parts.itemIcon.source,
    "9002");
});

test("ItemSelectBase: 嵌套 ItemBase + isSelect 隐/setSelect 宽松等", () => {
  const d = itemCellSkinData({
    skin: "ItemSelectBaseSkin",
    event: "dataChanged",
    data: { item: { id: 100, type: 0,
      count: 2 } },
    stdItem: std });
  assert.equal(d.parts.isSelect.visible,
    false);
  assert.equal(d.nested.parts.itemIcon
    .source, "11001");
  assert.equal(d.unassigned, 0);
  const sel = itemCellSkinData({
    skin: "ItemSelectBaseSkin",
    event: "setSelect",
    params: { t: "0", itemIndex: 0 },
    prev: d });
  assert.equal(sel.parts.isSelect.visible,
    true);
  const falsy = itemCellSkinData({
    skin: "ItemSelectBaseSkin",
    event: "dataChanged", data: null });
  assert.equal(falsy.parts.isSelect.visible,
    true);
});

test("ItemSlot setItem: type11-14 不覆盖 bg, count visible 由 r 定", () => {
  const d = itemCellSkinData({
    skin: "ItemSlotSkin",
    event: "setItem",
    params: { userItem: { wItemId: 100,
        wStar: 2, btCount: 50,
        topLine: "" },
      type: 0 },
    stdItem: { ...std, type: 11,
      iseffect: 1 } });
  assert.equal(d.parts.bg.source,
    "quality_0");
  assert.equal(d.parts.icon.source, "11001");
  assert.equal(d.parts.count.text, "50");
  assert.equal(d.parts.count.visible, false);
  assert.equal(d.parts.bestEquip.visible,
    false);
  assert.ok(d.effects.includes(
    "playFileEff:wmeff"));
  const withCount = itemCellSkinData({
    skin: "ItemSlotSkin",
    event: "setItem",
    params: { userItem: { wItemId: 100,
        wStar: 0, btCount: 50 },
      quality: 5, count: 123456 },
    stdItem: std });
  assert.equal(withCount.parts.bg.source,
    "quality_5");
  assert.equal(withCount.parts.count.text,
    "12.3万");
  assert.equal(withCount.parts.count.visible,
    true);
});

test("GodEquip 四格 ItemBaseSkin2: bg 赋 source 仍隐", () => {
  const d = itemCellSkinData({
    skin: "ItemBaseSkin2",
    event: "setItem",
    params: { userItem: { wItemId: 100,
      wStar: 0, btCount: 1 } },
    stdItem: std });
  assert.equal(d.parts.bg.source,
    "quality_3");
  assert.equal(d.parts.bg.visible, false);
  assert.equal(d.parts.count.visible, false);
});

test("ItemSlot resum 不清 txtName/effect/equipBg/count.visible", () => {
  const prev = itemCellSkinData({
    skin: "ItemSlotSkin",
    event: "setStengthenData",
    params: { bg: "quality_2", icon: "11001",
      name: "鞋子", add: 9, sel: 1 } });
  assert.equal(prev.parts.txtAdd.text, "+9");
  assert.equal(prev.parts.effect.visible,
    true);
  const d = itemCellSkinData({
    skin: "ItemSlotSkin", event: "resum",
    prev });
  assert.equal(d.parts.bg.source,
    "qh_icon_bg");
  assert.equal(d.parts.txtName.visible,
    true);
  assert.equal(d.parts.effect.visible,
    true);
  const blank = itemCellSkinData({
    skin: "ItemSlotSkin", event: "resum",
    params: { t: 1 } });
  assert.equal(blank.parts.bg.source, "");
});

test("setEquipBg/setStengthenData 缺部件抛错阶段", () => {
  const slot3 = itemCellSkinData({
    skin: "ItemSlotSkin3",
    event: "setEquipBg", params: { t: 2 } });
  assert.equal(slot3.threw, true);
  assert.equal(slot3.throwStage, "equipBg");
  const skin2 = itemCellSkinData({
    skin: "ItemBaseSkin2",
    event: "setStengthenData",
    params: { bg: "q", icon: "i",
      name: "n", add: 1 } });
  assert.equal(skin2.threw, true);
  assert.equal(skin2.throwStage, "txtAdd");
  const ok = itemCellSkinData({
    skin: "ItemSlotSkin",
    event: "setEquipBg", params: { t: 2 } });
  assert.equal(ok.parts.equipBg.source,
    "equipd_2");
  assert.equal(ok.parts.equipBg.visible,
    true);
});

test("setGetProps Skin3: frame 赋 source 仍隐, 色表与 textFlow", () => {
  const d = itemCellSkinData({
    skin: "ItemSlotSkin3",
    event: "setGetProps",
    params: { type: 0, id: 100 },
    moneyInfo: ["裁决", 11001, {}, 3] });
  assert.equal(d.parts.icon.source, "11001");
  assert.equal(d.parts.frame.source,
    "quality_3");
  assert.equal(d.parts.frame.visible, false);
  assert.equal(d.parts.txtName.visible,
    true);
  assert.equal(d.parts.txtName.textFlow,
    "|C:16718530&T:裁决|");
  assert.equal(d.unassigned, 0);
  const bad = itemCellSkinData({
    skin: "ItemSlotSkin3",
    event: "setGetProps",
    params: { type: 9, id: 1 },
    moneyInfo: null });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage, "info[1]");
  assert.equal(bad.itemInfo.type, 9);
});

test("ItemSlot2 setData: 级/sign/effect/redDot type1 残留, bg 不赋", () => {
  const d = itemCellSkinData({
    skin: "ItemSlotSkin2",
    event: "setData",
    params: { id: 7, level: 3, icon: 11001,
      name: "蓝色欧罗巴", sel: 1, state: 1,
      callFunc: true, type: 2 },
    satisfy: 1 });
  assert.equal(d.parts.bg.source,
    "quality_0");
  assert.equal(d.parts.sign.visible, true);
  assert.equal(d.parts.count.text, "3级");
  assert.equal(d.parts.effect.visible, true);
  assert.equal(d.parts.redDot.visible, true);
  assert.equal(d.redDots, 1);
  const type1 = itemCellSkinData({
    skin: "ItemSlotSkin2",
    event: "setData",
    params: { id: 8, level: 0, icon: 11002,
      name: "x", sel: 0, state: 0,
      type: 1 },
    satisfy: 0, prev: d });
  assert.equal(type1.parts.count.visible,
    false);
  assert.equal(type1.parts.redDot.visible,
    true);
  const tap = itemCellSkinData({
    skin: "ItemSlotSkin2",
    event: "onTouchAp", prev: d });
  assert.ok(tap.effects.includes(
    "callFunc:7,3,1"));
});

test("ImageBase: zz2 永不可见/CD 灰滤镜/updateRect 收尾", () => {
  const d = itemCellSkinData({
    skin: "ImageBaseSkin",
    event: "dataChanged",
    data: { icon: 5, iconshow: 2, id: 1 },
    now: 0, buffCDEnd: 20000 });
  assert.equal(d.parts.image.source, "buff_5");
  assert.equal(d.parts.typeImg.source,
    "buff_zz2");
  assert.equal(d.parts.typeImg.visible,
    false);
  assert.equal(d.parts.rect.visible, true);
  assert.equal(d.grayFilter, true);
  assert.equal(d.timerOn, true);
  const tick = itemCellSkinData({
    skin: "ImageBaseSkin",
    event: "updateRect",
    data: { iconshow: 1 }, now: 15000,
    prev: d });
  assert.equal(tick.parts.cdLab.text, "5");
  assert.equal(tick.rectHeight, 20);
  const done = itemCellSkinData({
    skin: "ImageBaseSkin",
    event: "updateRect",
    data: { iconshow: 1 }, now: 20000,
    prev: tick });
  assert.equal(done.parts.rect.visible,
    false);
  assert.equal(done.parts.cdLab.text, "");
  assert.equal(done.parts.typeImg.visible,
    true);
  assert.equal(done.grayFilter, false);
  const bad = itemCellSkinData({
    skin: "ImageBaseSkin",
    event: "dataChanged", data: null });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage, "data.icon");
  assert.equal(bad.parts.cdLab.text, "");
});

test("apply 落绘制清单 + signature", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="ItemBaseSkin" xmlns:e="http://ns.egret.com/eui" width="60" height="60">
<e:Image id="itemBg" source="quality_1"/>
<e:Image id="itemIcon" source="11000" width="60" height="60"/>
<e:Image id="compareImg" source="quality_sheng" visible="false"/>
<e:Label id="itemCount" text="30"/>
<e:Group id="effGrp"/>
<e:Image id="imgNuBg" source="yan_1" visible="false"/>
<e:Image id="bestEquip" source="quality_jipin" visible="false"/>
<e:BitmapLabel id="starLabel" text="" visible="false"/>
</e:Skin>`);
  const list = buildDrawList(skin,
    { width: 60, height: 60 });
  const d = itemCellSkinData({
    event: "dataChanged",
    data: { id: 100, type: 0, count: 3 },
    stdItem: std });
  const stats = applyItemCellSkinData(
    list, d, {});
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const icon = list.items.find(
    (i) => i.id === "itemIcon");
  assert.equal(icon.source, "11001");
  const count = list.items.find(
    (i) => i.id === "itemCount");
  assert.equal(count.label.text, "3");
  assert.ok(itemCellSkinSignature(d)
    .includes("ItemBase"));
  assert.equal(itemCellSkinSignature(null),
    "none");
});
