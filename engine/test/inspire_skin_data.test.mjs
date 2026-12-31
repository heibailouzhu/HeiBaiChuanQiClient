// inspire 目录两皮肤 1:1
// 数据赋值测试: 宿主 params 喂
// 状态机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// inspire=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  INSPIRE_SKINS,
  INSPIRE_REAL_COSTS,
  inspireSkinData,
  inspireListItemsFor,
  applyInspireSkinData,
  inspireSkinSignature,
} from "../src/inspire_skin_data.mjs";

const TABLES = {
  numericalIcon: {
    2: { icon: 13009 },
    4: { icon: 13123 } },
  stdItems: { 99: { icon: 12345 } },
};
const CONFIG = { inspire: [
  { value: 10, type: 1,
    costs: INSPIRE_REAL_COSTS[0],
    times: 5 },
  { value: 10, type: 2,
    costs: INSPIRE_REAL_COSTS[1],
    times: 5 },
] };

test("空态未赋值: InspireSkin 两件默认隐, refs 照录", () => {
  const d = inspireSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.skinName, "InspireSkin");
  assert.equal(d.host, "app.InspireView");
  assert.equal(d.unassigned, 2);
  assert.equal(d.parts.inspire_1.visible,
    false);
  assert.equal(d.parts.inspire_2.visible,
    false);
  assert.equal(
    Object.keys(INSPIRE_SKINS).length, 2);
  assert.equal(
    INSPIRE_SKINS.InspireSkin.exmlRefs, 0);
  assert.equal(
    INSPIRE_SKINS.InspireSkin.jsRefs, 1);
  assert.equal(
    INSPIRE_SKINS.InspireItemSkin.exmlRefs,
    2);
  assert.equal(
    INSPIRE_SKINS.InspireItemSkin.jsRefs, 0);
  assert.equal(
    INSPIRE_SKINS.InspireItemSkin.width, 265);
});

test("initUI: bottom323, horizontalCenter 字符串 25", () => {
  const d = inspireSkinData({
    event: "initUI" });
  assert.equal(d.bottom, 323);
  assert.equal(d.horizontalCenter, "25");
  assert.equal(typeof d.horizontalCenter,
    "string");
});

test("open 回放双件: 绑金/元宝两档真实成本", () => {
  const d = inspireSkinData({
    event: "open",
    params: { config: CONFIG,
      tables: TABLES,
      infoItems: [
        { type: 1, value: 10, times: 5 },
        { type: 2, value: 20, times: 3 },
      ] } });
  assert.equal(d.parts.inspire_1.visible,
    true);
  assert.equal(d.parts.inspire_2.visible,
    true);
  assert.equal(d.items.inspire_1.icon,
    "boss_gw_jb");
  assert.equal(d.items.inspire_1.txtAdd,
    "伤害+10%(剩余5次)");
  assert.equal(d.items.inspire_1.money,
    "13009");
  assert.equal(
    d.items.inspire_1.txtConsume,
    "消耗：      500000");
  assert.equal(d.items.inspire_2.icon,
    "boss_gw_yb");
  assert.equal(d.items.inspire_2.money,
    "13123");
  assert.equal(
    d.items.inspire_2.txtConsume,
    "消耗：      10");
  assert.equal(d.unassigned, 0);
  assert.ok(d.effects.includes(
    "subscribePost25_6"));
});

test("refresh null 无事; 非 1 类型全落 inspire_2", () => {
  let d = inspireSkinData({
    event: "refresh",
    params: { data: null } });
  assert.equal(d.parts.inspire_1.visible,
    false);
  assert.ok(d.effects.includes(
    "refreshNullNoop"));
  d = inspireSkinData({
    event: "refresh",
    params: { config: { inspire: [
        null, null,
        { costs: [] } ] },
      tables: TABLES,
      data: { type: 3, value: 5,
        times: 2 } } });
  assert.equal(d.parts.inspire_2.visible,
    true);
  assert.equal(d.parts.inspire_1.visible,
    false);
  assert.equal(d.items.inspire_2.icon,
    "boss_gw_yb");
  // costs 空: money/txtConsume 未赋值残留
  assert.equal(d.items.inspire_2.money,
    null);
});

test("配置缺失 costs 空; inspire 行缺失抛错且未显", () => {
  let d = inspireSkinData({
    event: "refresh",
    params: { tables: TABLES,
      data: { type: 1, value: 10,
        times: 5 } } });
  assert.equal(d.threw, false);
  assert.equal(d.parts.inspire_1.visible,
    true);
  assert.equal(d.items.inspire_1.money,
    null);
  d = inspireSkinData({
    event: "refresh",
    params: { config: { inspire: [] },
      tables: TABLES,
      data: { type: 1, value: 10,
        times: 5 } } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "refreshCosts");
  assert.equal(d.parts.inspire_1.visible,
    false);
});

test("setData 单件: ihUJ 只显剩余, 绑金图标", () => {
  const d = inspireSkinData({
    skin: "InspireItemSkin",
    event: "setData",
    params: { type: 1, value: 10,
      times: 4, ihUJ: true,
      costs: INSPIRE_REAL_COSTS[0],
      tables: TABLES } });
  assert.equal(d.parts.icon.source,
    "boss_gw_jb");
  assert.equal(d.parts.txtAdd.text,
    "(剩余4次)");
  assert.equal(d.parts.money.source,
    "13009");
  assert.equal(d.parts.txtConsume.text,
    "消耗：      500000");
  assert.equal(d.unassigned, 0);
});

test("setData costs[0] type0 查 StdItems, 其余成本忽略", () => {
  const d = inspireSkinData({
    skin: "InspireItemSkin",
    event: "setData",
    params: { type: 2, value: 10,
      times: 5,
      costs: [
        { id: 99, type: 0, count: 3 },
        { id: 4, type: 4, count: 10 } ],
      tables: TABLES } });
  assert.equal(d.parts.money.source,
    "12345");
  assert.equal(d.parts.txtConsume.text,
    "消耗：      3");
});

test("成本行缺失抛错: icon/txtAdd 已赋, 消耗残留默认", () => {
  const d = inspireSkinData({
    skin: "InspireItemSkin",
    event: "setData",
    params: { type: 2, value: 10,
      times: 5,
      costs: [{ id: 777, type: 4,
        count: 10 }],
      tables: TABLES } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "setDataCostRow");
  assert.equal(d.parts.icon.source,
    "boss_gw_yb");
  assert.equal(d.parts.txtAdd.text,
    "伤害+10%(剩余5次)");
  assert.equal(d.parts.money.source,
    "13123");
  assert.equal(d.parts.txtConsume.text,
    "消耗：      5000");
});

test("clickIcon 只透出 send_25_1 cInspire8; destroy 清空", () => {
  let d = inspireSkinData({
    skin: "InspireItemSkin",
    event: "setData",
    params: { type: 2, value: 10,
      times: 5,
      costs: INSPIRE_REAL_COSTS[1],
      tables: TABLES } });
  d = inspireSkinData({
    skin: "InspireItemSkin",
    event: "clickIcon", prev: d,
    params: { currentActId: 11 } });
  assert.deepEqual(d.lastSend, {
    cmd: "send_25_1", actId: 11,
    operate: 8, args: [2] });
  d = inspireSkinData({
    skin: "InspireItemSkin",
    event: "destroy", prev: d });
  assert.equal(d.parts.icon.source, "");
  assert.equal(d.parts.money.source, "");
  assert.equal(d.parts.txtAdd.text, "");
  assert.equal(d.parts.txtConsume.text, "");
  // 未 setData 点击 type undefined 照发
  const d2 = inspireSkinData({
    skin: "InspireItemSkin",
    event: "clickIcon",
    params: { currentActId: 11 } });
  assert.equal(d2.lastSend.args[0],
    undefined);
});

test("close 销毁双件; 二次 close 守卫; close 后 refresh 抛", () => {
  let d = inspireSkinData({
    event: "open",
    params: { config: CONFIG,
      tables: TABLES,
      infoItems: [
        { type: 1, value: 10, times: 5 } ] } });
  d = inspireSkinData({
    event: "close", prev: d });
  assert.equal(d.destroyed, true);
  assert.equal(d.items.inspire_1, null);
  assert.ok(d.effects.includes(
    "closeArgsArray"));
  const n = d.effects.length;
  d = inspireSkinData({
    event: "close", prev: d });
  assert.equal(
    d.effects.filter(
      (e) => e === "destroyBothItems")
      .length, 1);
  assert.ok(d.effects.length > n);
  d = inspireSkinData({
    event: "refresh", prev: d,
    params: { config: CONFIG,
      tables: TABLES,
      data: { type: 1, value: 10,
        times: 4 } } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "refreshAfterClose");
});

test("apply 仿真实结构 + 签名/listItemsFor", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="InspireSkin" width="474"
  height="71" xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <app:InspireItemView id="inspire_1" x="8"
    y="8" skinName="InspireItemSkin"
    visible="false"/>
  <app:InspireItemView id="inspire_2" x="260"
    y="8" skinName="InspireItemSkin"
    visible="false"/>
</e:Skin>`);
  const list = buildDrawList(skin, {});
  const d = inspireSkinData({
    event: "open",
    params: { config: CONFIG,
      tables: TABLES,
      infoItems: [
        { type: 1, value: 10, times: 5 },
        { type: 2, value: 10, times: 5 } ] } });
  const stats = applyInspireSkinData(
    list, d, {});
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const i1 = list.items.find(
    (i) => i.id === "inspire_1");
  assert.equal(i1.visible, true);
  assert.equal(
    i1.runtimeData.subItem.money, "13009");
  assert.equal(inspireListItemsFor(d)(),
    null);
  assert.ok(inspireSkinSignature(d)
    .includes("InspireSkin"));
  assert.equal(inspireSkinSignature(null),
    "none");
});
