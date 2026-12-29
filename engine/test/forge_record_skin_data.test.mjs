// 锻造历史记录窗 1:1 数据赋值
// 测试: 合成 history 喂赋值层,
// 仿真实 ForgeRecordSkin 结构
// 核 apply; 真实资源核对走
// tools/check_skin_view
// forgerecord=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  forgeRecordSkinData,
  forgeRecordClickIntent,
  forgeRecordListItemsFor,
  applyForgeRecordSkinData,
  forgeRecordSkinSignature,
  forgeRecordDesc,
} from "../src/forge_record_skin_data.mjs";

const hist = (n, startIdx = 0) =>
  Array.from({ length: n }, (_, i) => ({
    desc: `2026-12-29 14:0${i} 获得 `
      + `|C:0x2eb52d&T:物品${i}|`,
    idx: startIdx + i,
  }));

test("历史记录: 标题/滚动条恒隐/奇偶底图", () => {
  const d = forgeRecordSkinData(
    { history: hist(3) });
  assert.equal(d.title, "历史记录");
  assert.equal(d.titleAssigned, true);
  assert.equal(d.sureLabel, "确 定");
  assert.equal(d.scrollBarVisible, false);
  assert.equal(
    d.scrollBarAutoVisibility, false);
  assert.equal(d.bgVisible, false);
  assert.equal(d.providerAssigned, true);
  assert.equal(d.items.length, 3);
  assert.deepEqual(
    d.items.map((i) => i.bgSource),
    ["bg_quyu_1", "bg_quyu_2",
     "bg_quyu_1"]);
  // desc 富文本原文保留, 纯文本剥色标
  assert.match(d.items[0].desc,
    /\|C:0x2eb52d&T:物品0\|/);
  assert.equal(d.items[0].descText,
    "2026-12-29 14:00 获得 物品0");
  assert.equal(d.unassigned, 0);
});

test("历史记录: 空历史不动 dataProvider", () => {
  const empty = forgeRecordSkinData(
    { history: [] });
  assert.equal(empty.providerAssigned,
    false);
  assert.deepEqual(empty.items, []);
  assert.equal(empty.residual, false);
  assert.equal(empty.unassigned, 1);
  // 未下发同空: 标题照赋, 列表空
  const none = forgeRecordSkinData({});
  assert.equal(none.historyLength, null);
  assert.equal(none.title, "历史记录");
  assert.deepEqual(none.items, []);
  // 重开历史变空: prev 残留不清
  const prev = forgeRecordSkinData(
    { history: hist(2) });
  const reopen = forgeRecordSkinData(
    { history: [], prev });
  assert.equal(reopen.providerAssigned,
    false);
  assert.equal(reopen.residual, true);
  assert.equal(reopen.items.length, 2);
});

test("历史记录: idx 跳号/缺失底图怪癖", () => {
  // 满 200 后 idx 照涨: 奇偶随 idx
  // 不随行号, 首行 idx7 走 _2
  const d = forgeRecordSkinData(
    { history: hist(2, 7) });
  assert.deepEqual(
    d.items.map((i) => i.bgSource),
    ["bg_quyu_2", "bg_quyu_1"]);
  // idx 缺失 undefined%2=NaN 走 _2
  const noIdx = forgeRecordSkinData({
    history: [{ desc: "x" }] });
  assert.equal(noIdx.items[0].bgSource,
    "bg_quyu_2");
  assert.equal(noIdx.items[0].idx, null);
  // desc 缺失未赋值显形
  const noDesc = forgeRecordSkinData({
    history: [{ idx: 0 }] });
  assert.equal(noDesc.items[0].assigned,
    false);
  assert.equal(noDesc.items[0].descText,
    "");
  assert.equal(noDesc.items[0].bgSource,
    "bg_quyu_1");
  // data 假条目残留皮肤默认
  const falsy = forgeRecordSkinData({
    history: [null] });
  assert.equal(falsy.items[0].assigned,
    false);
  assert.equal(falsy.items[0].bgSource,
    "bg_quyu_1");
});

test("历史记录: desc 拼法 TIME_FORMAT_8", () => {
  // 月/日/时不补零, 分补零
  const at = new Date(2026, 0, 5, 9, 7)
    .getTime();
  assert.equal(forgeRecordDesc(at, "甲"),
    "2026-1-5 9:07 获得 "
    + "|C:0x2eb52d&T:甲|");
  const at2 = new Date(2026, 11, 29, 14, 19)
    .getTime();
  assert.equal(forgeRecordDesc(at2, "乙"),
    "2026-12-29 14:19 获得 "
    + "|C:0x2eb52d&T:乙|");
});

test("历史记录: 未open皮肤默认/sure意图", () => {
  const d = forgeRecordSkinData(
    { opened: false, history: hist(3) });
  assert.equal(d.title, null);
  assert.equal(d.titleAssigned, false);
  assert.equal(d.scrollBarVisible, true);
  assert.deepEqual(d.items, []);
  assert.equal(d.unassigned, 2);
  assert.equal(forgeRecordClickIntent(
    d, "sure"), null);
  const open = forgeRecordSkinData(
    { history: hist(1) });
  assert.deepEqual(forgeRecordClickIntent(
    open, "sure"),
    { kind: "closeForgeRecord",
      reproduced: false });
  assert.equal(forgeRecordClickIntent(
    open, "other"), null);
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="ForgeRecordSkin" width="478" height="340" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<app:UIViewFrame id="dragDropUI" width="478" height="340" skinName="ViewBgWin5Skin">
<e:Label id="txt_name" text=""/>
</app:UIViewFrame>
<e:Image source="chat_bg_bg2" width="441" height="239" visible="false"/>
<e:Scroller id="msgScroller" width="435" height="211">
<e:List id="msgList" itemRendererSkinName="ForgeRecordItemSkin">
<e:ArrayCollection><e:Array/></e:ArrayCollection>
</e:List>
</e:Scroller>
<e:Button id="sure" label="确 定" width="109" height="44"/>
</e:Skin>`;
const ITEM = `<?xml version="1.0"?>
<e:Skin class="ForgeRecordItemSkin" width="435" height="30" xmlns:e="http://ns.egret.com/eui">
<e:Image id="bg" source="bg_quyu_1"/>
<e:Label id="desc" text="" x="18" size="18"/>
</e:Skin>`;

test("历史记录: apply 条目/标题/滚动条", () => {
  const d = forgeRecordSkinData(
    { history: hist(3) });
  const list = buildDrawList(
    parseExmlSkin(SKIN), {
      skinFor: (name) =>
        name === "ForgeRecordItemSkin"
          ? parseExmlSkin(ITEM) : null,
      listItemsFor:
        forgeRecordListItemsFor(d),
    });
  const stats = applyForgeRecordSkinData(
    list, d);
  assert.equal(stats.recordItems, 3);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("dragDropUI")
    .runtimeData.title, "历史记录");
  assert.equal(byId("txt_name")
    .runtimeData.text, "历史记录");
  assert.equal(byId("msgScroller")
    .runtimeData.scrollBarVisible, false);
  assert.equal(byId("msgList")
    .runtimeData.providerAssigned, true);
  assert.equal(byId("sure")
    .runtimeData.action, "sure");
  const bgs = list.items.filter(
    (i) => i.id === "bg");
  assert.deepEqual(
    bgs.map((i) => i.runtimeData.source),
    ["bg_quyu_1", "bg_quyu_2",
     "bg_quyu_1"]);
  const descs = list.items.filter(
    (i) => i.id === "desc");
  assert.equal(descs[1].runtimeData.idx, 1);
  assert.match(descs[1].runtimeData.text,
    /物品1/);
  assert.notEqual(
    forgeRecordSkinSignature(d), "none");
});

test("历史记录: apply 空态无条目宿主齐", () => {
  const d = forgeRecordSkinData(
    { history: [] });
  const list = buildDrawList(
    parseExmlSkin(SKIN), {
      skinFor: (name) =>
        name === "ForgeRecordItemSkin"
          ? parseExmlSkin(ITEM) : null,
      listItemsFor:
        forgeRecordListItemsFor(d),
    });
  const stats = applyForgeRecordSkinData(
    list, d);
  assert.equal(stats.recordItems, 0);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 1);
});
