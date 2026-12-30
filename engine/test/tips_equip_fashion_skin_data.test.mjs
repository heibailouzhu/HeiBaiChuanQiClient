// 时装装备提示窗
// TipsEquipFashionView 1:1
// 数据赋值测试: 合成
// userItem/StdItems 行喂
// 赋值层 (行1027/1059 仿
// 真实 config), 仿真实
// TipsEquipFashionSKin
// 结构核 apply; 真实资源
// 核对走 tools/check_skin
// _view tipsequipfashion=
// sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  TIPS_EQUIP_FASHION_GOODS_COLOR,
  tipsEquipFashionSkinData,
  tipsEquipFashionClickIntent,
  tipsEquipFashionListItemsFor,
  tipsEquipFashionUseCond,
  applyTipsEquipFashionSkinData,
  tipsEquipFashionSkinSignature,
} from "../src/tips_equip_fashion_skin_data.mjs";

// 仿真实行1027 加勒比船长 /
// 1059 救主灵刃 / 46 黄金屠龙
const STD = {
  1027: { id: 1027, name: "加勒比船长",
    type: 127, packageType: 2,
    showQuality: 5, dup: 0,
    isShowUseBtn: 1, suitId: 0,
    fashionTips: "sz_show_005",
    staitcAttrs: [], conds: [],
    denyDeal: 1, denySell: 1,
    desc: "时装套装-加勒比船长" },
  1059: { id: 1059, name: "救主灵刃",
    type: 127, packageType: 2,
    showQuality: 4, dup: 9999,
    isShowUseBtn: 1, suitId: 0,
    fashionTips: "bh_show_wp1",
    staitcAttrs: [], conds: [],
    denyDeal: 1, denySell: 1,
    desc: "神秘的四大兵魂之一" },
  46: { id: 46, name: "黄金屠龙",
    type: 5, packageType: 1,
    showQuality: 5, dup: 0,
    suitId: 0,
    staitcAttrs: [
      { type: 5, value: 10 },
      { type: 76, value: 1 }],
    conds: [{ cond: 1, value: 80 }],
    desc: "屠龙宝刀" },
};
const stdItemFor = (id) =>
  STD[id] ?? null;
const prevOf = (d) => ({
  nameText: d.nameText,
  nameRaw: d.nameRaw,
  bindText: d.bindText,
  bindRaw: d.bindRaw,
  nameSegments: d.nameSegments,
  bindSegments: d.bindSegments,
  imgBgVisible: d.imgBgVisible,
  imgBgSource: d.imgBgSource,
  fashionImgSource:
    d.fashionImgSource,
  itemMc: d.itemMc,
  starRows: d.starRows,
  starGrpY: d.starGrpY,
  splitBtn: d.splitBtn,
  useItemBtn: d.useItemBtn,
  splitData: d.splitData,
  xy: d.xy, x: d.x, y: d.y });
const xy = { x: 100, y: 50 };

test("fashion: 背包时装 sz图+使用钮", () => {
  const d = tipsEquipFashionSkinData({
    input: { kind: "userItem",
      wItemId: 1027, series: 1001,
      btCount: 1, bagType: 2 },
    xy, stdItemFor, iFbP: true,
    sex: 0, bindLabHeight: 60 });
  assert.equal(d.skinName,
    "TipsEquipFashionSKin");
  assert.equal(d.branch,
    "userItem:bag");
  assert.equal(d.touchEnabled, true);
  assert.equal(d.nameText, "加勒比船长");
  assert.ok(d.nameRaw.includes(
    TIPS_EQUIP_FASHION_GOODS_COLOR[5]));
  assert.equal(d.fashionImgSource,
    "sz_show_005_0_png");
  assert.equal(d.fashionAssigned, true);
  assert.equal(d.imgBgVisible, true);
  assert.equal(d.imgBgSource,
    "bag_piliangbg_5");
  // type127>=100 无 itemMc
  assert.equal(d.itemMc, null);
  assert.ok(d.bindText.includes(
    "时装套装-加勒比船长"));
  assert.ok(d.bindText.includes(
    "【材料】  "));
  assert.equal(d.splitBtn, null);
  assert.equal(d.useItemBtn.label,
    "使 用");
  assert.equal(d.useItemBtn.x, 113);
  assert.equal(d.useItemBtn.y, 360);
  assert.equal(d.x, 100);
  assert.equal(d.y, 50);
  assert.equal(d.unassigned, 0);
});

test("fashion: dup拆分钮+使用钮让位", () => {
  const d = tipsEquipFashionSkinData({
    input: { kind: "userItem",
      wItemId: 1059, series: 2002,
      btCount: 3, bagType: 2 },
    xy, stdItemFor, iFbP: true,
    sex: 1, bindLabHeight: 40 });
  assert.equal(d.fashionImgSource,
    "bh_show_wp1_png");
  assert.equal(d.splitBtn.label,
    "拆 分");
  assert.equal(d.splitBtn.x, 39);
  assert.equal(d.useItemBtn.x, 186);
  assert.equal(d.splitBtn.y, 340);
  // iFbP 假: 无按钮, bind 尾
  // 拼 Ctrl 拆分文案
  const d2 = tipsEquipFashionSkinData({
    input: { kind: "userItem",
      wItemId: 1059, series: 2002,
      btCount: 3, bagType: 2 },
    xy, stdItemFor, iFbP: false });
  assert.equal(d2.touchEnabled, false);
  assert.equal(d2.splitBtn, null);
  assert.equal(d2.useItemBtn, null);
  assert.ok(d2.bindText.endsWith(
    "按Ctrl+左键进行数量拆分"));
  // btCount1 不建拆分钮
  const d3 = tipsEquipFashionSkinData({
    input: { kind: "userItem",
      wItemId: 1059, series: 2002,
      btCount: 1, bagType: 2 },
    xy, stdItemFor, iFbP: true });
  assert.equal(d3.splitBtn, null);
  assert.equal(d3.useItemBtn.x, 113);
});

test("fashion: 已穿戴极品+星行", () => {
  const d = tipsEquipFashionSkinData({
    input: { kind: "userItem",
      wItemId: 46, series: 3003,
      btCount: 1, bagType: 1,
      wStar: 3, topLine: "5,7",
      sourceStr: "掉落来源" },
    xy, stdItemFor, iFbP: true,
    bindLabHeight: 100,
    upstarRowsFor: () => ({
      3: { attribute: [
        { type: 9, value: 4 }] } }) });
  assert.equal(d.branch,
    "userItem:worn");
  assert.equal(d.nameText,
    "黄金屠龙 [极]");
  assert.ok(d.bindRaw.includes(
    "[锻造属性]"));
  assert.equal(d.starCount, 3);
  assert.equal(d.starRows[0].stars[0].img,
    "forge_xx1");
  assert.equal(d.starGrpY, 144);
  assert.ok(d.starRows[0].labelText
    .includes("掉落来源"));
  assert.ok(d.starRows[0].labelText
    .includes("【极品】"));
  // type5<100 quality5>1 itemMc
  assert.equal(d.itemMc.eff,
    "eff_kuang5");
  // fashionImg 本分支不赋残留
  assert.equal(d.fashionAssigned,
    false);
  assert.equal(d.fashionImgSource,
    "sz_show_005_0_png");
  assert.equal(d.unassigned, 1);
});

test("fashion: 星配置整表缺失抛错", () => {
  const d = tipsEquipFashionSkinData({
    input: { kind: "userItem",
      wItemId: 46, series: 3003,
      btCount: 1, bagType: 1,
      wStar: 2 },
    xy, stdItemFor,
    upstarRowsFor: () => null });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "starConfig");
  // bindLab 与星行已上屏
  assert.equal(d.bindAssigned, true);
  assert.equal(d.starCount, 2);
  assert.equal(d.starRows[0].labelRaw,
    null);
  assert.equal(d.x, null);
});

test("fashion: StdItems行两分支", () => {
  const equip = tipsEquipFashionSkinData({
    input: { kind: "stdItems",
      ...STD[46] },
    xy, stdItemFor,
    player: { level: 50 } });
  assert.equal(equip.branch,
    "stdItems:equip");
  assert.equal(equip.nameText,
    "黄金屠龙");
  assert.ok(equip.bindRaw.includes(
    "0xe50000"));
  assert.ok(equip.bindText.includes(
    "穿戴等级：80级"));
  assert.ok(equip.bindText.includes(
    "【装备】"));
  const item = tipsEquipFashionSkinData({
    input: { kind: "stdItems",
      ...STD[1059] },
    xy, stdItemFor, iFbP: true,
    sex: 0 });
  assert.equal(item.branch,
    "stdItems:item");
  assert.ok(item.bindText.endsWith(
    "按Ctrl+左键进行数量拆分"));
  // StdItems 分支不建按钮
  assert.equal(item.splitBtn, null);
  assert.equal(item.useItemBtn, null);
});

test("fashion: 缺失残留与空态", () => {
  const empty = tipsEquipFashionSkinData({
    opened: false });
  assert.equal(empty.nameText, "");
  assert.equal(empty.fashionImgSource,
    "sz_show_005_0_png");
  assert.equal(empty.unassigned, 4);
  const first = tipsEquipFashionSkinData({
    input: { kind: "userItem",
      wItemId: 1027, series: 1001,
      btCount: 1, bagType: 2 },
    xy, stdItemFor, iFbP: true,
    sex: 0 });
  const missing =
    tipsEquipFashionSkinData({
      input: { kind: "userItem",
        wItemId: 999999, series: 4004,
        btCount: 1, bagType: 2 },
      xy, stdItemFor, iFbP: true,
      sex: 0, prev: prevOf(first) });
  // StdItems 缺失: 名/bind/图
  // 全残留, splitData 已换
  assert.equal(missing.nameText,
    "加勒比船长");
  assert.equal(missing.nameAssigned,
    false);
  assert.equal(missing.splitData
    .wItemId, 999999);
  assert.equal(missing.unassigned, 4);
  // input 假不定位全残留
  const none = tipsEquipFashionSkinData({
    input: null, xy,
    prev: prevOf(first) });
  assert.equal(none.nameText,
    "加勒比船长");
  assert.equal(none.branch, null);
});

test("fashion: close残留口径", () => {
  const first = tipsEquipFashionSkinData({
    input: { kind: "userItem",
      wItemId: 1059, series: 2002,
      btCount: 3, bagType: 2 },
    xy, stdItemFor, iFbP: true });
  const closed =
    tipsEquipFashionSkinData({
      input: { kind: "userItem",
        wItemId: 1059, series: 2002,
        btCount: 3, bagType: 2 },
      xy, stdItemFor, iFbP: true,
      prev: prevOf(first),
      closed: true });
  assert.equal(closed.nameText, "");
  assert.equal(closed.bindText, "");
  assert.equal(closed.splitBtn, null);
  assert.equal(closed.useItemBtn, null);
  assert.equal(closed.splitData, null);
  assert.equal(closed.itemMc, null);
  // fashionImg/imgBg 残留
  assert.equal(closed.fashionImgSource,
    "bh_show_wp1_png");
  assert.equal(closed.imgBgSource,
    "bag_piliangbg_4");
  assert.equal(closed.unassigned, 0);
});

test("fashion: 定位钳制与xy缺失抛错", () => {
  const d = tipsEquipFashionSkinData({
    input: { kind: "userItem",
      wItemId: 1027, series: 1001,
      btCount: 1, bagType: 2 },
    xy: { x: 1200, y: 700 },
    stdItemFor, sex: 0 });
  assert.equal(d.x, 1280 - 334);
  const bad = tipsEquipFashionSkinData({
    input: { kind: "userItem",
      wItemId: 1027, series: 1001,
      btCount: 1, bagType: 2 },
    xy: null, stdItemFor, sex: 0 });
  assert.equal(bad.threw, true);
  assert.equal(bad.nameAssigned, true);
  assert.equal(bad.x, null);
});

test("fashion: useCond全条件", () => {
  const s = tipsEquipFashionUseCond([
    { cond: 1, value: 80 },
    { cond: 8, value: 3 },
    { cond: 4, value: 0 },
    { cond: 99, value: 1 },
  ], { level: 90 });
  assert.ok(s.includes("0xffffff"));
  assert.ok(s.includes("沙巴克城主专属"));
  // VIP 空分支仍留分隔换行
  assert.ok(s.includes("级|\n\n"));
  assert.equal(
    tipsEquipFashionUseCond(null), "");
  // 玩家缺失恒白
  assert.ok(tipsEquipFashionUseCond(
    [{ cond: 1, value: 80 }])
    .includes("0xffffff"));
});

test("fashion: 开服天数与sz玩家缺失", () => {
  const row = { ...STD[1027],
    openDaylimit: 7 };
  const d = tipsEquipFashionSkinData({
    input: { kind: "userItem",
      wItemId: 1027, series: 1001,
      btCount: 1, bagType: 2 },
    xy, stdItemFor: () => row,
    sectionOpenDay: 3, sex: null });
  assert.ok(d.bindText.startsWith(
    "5天后可以使用"));
  // sz 图玩家缺失不赋
  assert.equal(d.fashionAssigned,
    false);
  assert.equal(d.fashionImgSource,
    "sz_show_005_0_png");
});

test("fashion: clickIntent只透出", () => {
  const d = tipsEquipFashionSkinData({
    input: { kind: "userItem",
      wItemId: 1059, series: 2002,
      btCount: 3, bagType: 2 },
    xy, stdItemFor, iFbP: true });
  const split =
    tipsEquipFashionClickIntent(
      d, "splitBtn");
  assert.equal(split.kind, "split");
  assert.equal(split.open,
    "BagItemSplitView");
  assert.equal(split.reproduced, false);
  const use = tipsEquipFashionClickIntent(
    d, "useItemBtn");
  assert.equal(use.kind, "useItem");
  assert.equal(use.onUseItem.series,
    2002);
  assert.equal(
    tipsEquipFashionClickIntent(d, "x")
      .kind, "none");
  assert.equal(
    tipsEquipFashionListItemsFor(d)(),
    null);
  assert.ok(
    tipsEquipFashionSkinSignature(d)
      .includes("救主灵刃"));
});

test("fashion: apply仿真实皮肤", () => {
  const skin = parseExmlSkin(`<?xml
    version="1.0" encoding="utf-8"?>
<e:Skin class="TipsEquipFashionSKin"
  xmlns:e="http://ns.egret.com/eui">
  <e:Group id="strGrp" width="334"
    y="0" x="0" touchEnabled="false">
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
    <e:Label id="nameLab" text=""
      y="10" size="22" left="15"
      textColor="0xf0b500"
      stroke="2"/>
    <e:Group horizontalCenter="0"
      top="-84">
      <e:Image id="fashionImg"
        source="sz_show_005_0_png"/>
      <e:Label id="bindLab" text=""
        size="20" width="300"
        textColor="0xffffff"
        lineSpacing="4" stroke="2"/>
    </e:Group>
    <e:Group id="effGrp" x="1"/>
  </e:Group>
</e:Skin>`);
  const list = buildDrawList(skin, {});
  const d = tipsEquipFashionSkinData({
    input: { kind: "userItem",
      wItemId: 1027, series: 1001,
      btCount: 1, bagType: 2 },
    xy, stdItemFor, iFbP: true,
    sex: 0 });
  const stats =
    applyTipsEquipFashionSkinData(
      list, d);
  assert.deepEqual(stats.hostMissing,
    []);
  assert.equal(stats.nameAssigned,
    true);
  assert.equal(stats.fashionAssigned,
    true);
  assert.equal(stats.unassigned, 0);
  const name = list.items.find(
    (i) => i.id === "nameLab");
  assert.equal(name.label.text,
    "加勒比船长");
});
