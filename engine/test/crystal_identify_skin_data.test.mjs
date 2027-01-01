// crystalIdentify 目录两皮肤 1:1 数据赋值测试:
// CrystalIdentifyWin 水晶鉴定窗 +
// CrystalIdentifyItemView 鉴定项,
// check crystalidentify=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CRYSTAL_IDENTIFY_SKINS,
  CRYSTAL_ROWS,
  crystalIdentifySkinData,
  crystalIdentifyListItemsFor,
  applyCrystalIdentifySkinData,
  crystalIdentifySkinSignature,
} from "../src/crystal_identify_skin_data.mjs";

const win = (event = "initUI", params = {}) =>
  crystalIdentifySkinData({ event, params });
const item = (event = "childrenCreated", params = {}) =>
  crystalIdentifySkinData({
    skin: "CrystalIdentifyItemSkin", event, params });
const ev = (d, event, params = {}) =>
  crystalIdentifySkinData({
    skin: d.skinName, event, prev: d, params });
const dataOf = (id, idx = id - 1) => ({
  type: 3, id, idx,
  tips: CRYSTAL_ROWS[3][id].tips });

test("皮肤元数据: 两皮肤/宿主/引用数/尺寸", () => {
  assert.equal(
    Object.keys(CRYSTAL_IDENTIFY_SKINS).length, 2);
  const w = CRYSTAL_IDENTIFY_SKINS.CrystalIdentifyWinSkin;
  assert.equal(w.host, "app.CrystalIdentifyWin");
  assert.equal(w.width, 912);
  assert.equal(w.height, 646);
  assert.equal(w.exmlRefs, 0);
  assert.equal(w.jsRefs, 4);
  const i = CRYSTAL_IDENTIFY_SKINS.CrystalIdentifyItemSkin;
  assert.equal(i.host, "app.CrystalIdentifyItemView");
  assert.equal(i.width, 427);
  assert.equal(i.height, 270);
  assert.equal(i.exmlRefs, 1);
  assert.equal(i.jsRefs, 3);
  assert.equal(i.parts.itemCount.text, "30");
  assert.equal(i.parts.itemIcon.source, "13000");
  assert.equal(i.parts.suitBtn.text, "鉴 定");
  assert.equal(i.parts.redPoint.visible, false);
});

test("空态: Win 未赋值 2 件/actID -1", () => {
  const d = crystalIdentifySkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 2);
  assert.equal(d.actID, -1);
  assert.equal(d.items, null);
});

test("Win initUI: 标题水晶鉴定/itemRenderer 透出", () => {
  const d = win();
  assert.equal(d.title, "水晶鉴定");
  assert.ok(d.effects.includes(
    "playList.itemRenderer=CrystalIdentifyItemView透出"));
});

test("Win open 现行配置: checkOpen 全假四项 null", () => {
  const d = ev(win(), "open", { actID: 3 });
  assert.equal(d.actID, 3);
  assert.deepEqual(d.items, [null, null, null, null]);
  assert.ok(d.itemViews.every(
    (v) => v.allGrpVisible === false));
  assert.equal(d.effects
    .filter((e) => e.startsWith("listen:")).length, 6);
});

test("Win open 混合开放: null 占位 idx 递增", () => {
  const d = ev(win(), "open", {
    actID: 3, checkOpen: [true, false, true, true] });
  assert.equal(d.items[0].id, 1);
  assert.equal(d.items[1], null);
  assert.equal(d.items[2].idx, 2);
  assert.equal(d.items[3].tips, "可获得80万多倍经验");
  assert.equal(d.itemViews[0].titleName, "超值鉴定");
  assert.equal(d.itemViews[3].surplusNum, "不限次数");
});

test("Win open(0) 保留旧 actID/updateList 残留", () => {
  let d = ev(win(), "open",
    { actID: 3, checkOpen: true });
  const items = d.items;
  d = ev(d, "open", { actID: 0, activityConf: null });
  assert.equal(d.actID, 3);
  assert.deepEqual(d.items, items);
});

test("Win appResult: 成功发 25_2/失败与空提示", () => {
  let d = ev(win(), "open", { actID: 3 });
  d = ev(d, "appResult", { result: { issure: 0 } });
  assert.ok(d.effects.includes("send_25_2:3透出"));
  d = ev(d, "appResult", { result: { issure: 1 } });
  assert.ok(d.effects.includes(
    "提示:language_Tips52鉴定失败透出"));
  d = ev(d, "appResult", { result: null });
  assert.equal(d.effects
    .filter((e) => e.includes("Tips52")).length, 2);
});

test("Win close: destroy 置 null/二次抛错/再 open 抛错", () => {
  let d = ev(win(), "open", { actID: 3 });
  d = ev(d, "close");
  assert.equal(d.dragDropUINull, true);
  assert.equal(d.playListNull, true);
  assert.ok(d.effects.includes(
    "post_gaimItemView:10000透出"));
  const d2 = ev(d, "close");
  assert.equal(d2.threw, true);
  assert.equal(d2.throwStage, "dragDropUI.destroy");
  const d3 = ev(d, "open", { actID: 3 });
  assert.equal(d3.threw, true);
  assert.equal(d3.throwStage, "playList.dataProvider");
});

test("Item dataChanged id1: 标题/图标/剩余/gold0 消耗隐", () => {
  const d = ev(item(), "dataChanged",
    { data: dataOf(1) });
  assert.equal(d.parts.titleName.text, "超值鉴定");
  assert.equal(d.parts.itemCount.text, 1);
  assert.equal(d.parts.itemIcon.source, "13158");
  assert.equal(d.parts.surplusNum.text, "剩余次数：3");
  assert.equal(d.parts.expLabel.text, "可获得80万多倍经验");
  assert.equal(d.parts.consumeGrp.visible, false);
  assert.equal(d.parts.moneyNum.text, "0");
  assert.equal(d.view.moneyNumColor, 16777215);
  assert.equal(d.parts.txt_get.visible, false);
  assert.equal(d.txtGetBinds, 1);
});

test("Item dataChanged id4: 不限次数/消耗显/货币不足红", () => {
  const d = ev(item(), "dataChanged", {
    data: dataOf(4), moneyBalance: 100 });
  assert.equal(d.parts.surplusNum.text, "不限次数");
  assert.equal(d.parts.consumeGrp.visible, true);
  assert.equal(d.parts.moneyImg.source, "13009");
  assert.equal(d.parts.moneyNum.text, "5000");
  assert.equal(d.view.moneyNumColor, 15007744);
  assert.equal(d.parts.txt_get.visible, true);
});

test("Item data 空: 只隐 allGrp 其余残留", () => {
  let d = ev(item(), "dataChanged",
    { data: dataOf(2) });
  d = ev(d, "dataChanged", { data: null });
  assert.equal(d.parts.allGrp.visible, false);
  assert.equal(d.parts.titleName.text, "消耗2水晶鉴定");
  assert.equal(d.parts.consumeGrp.visible, true);
});

test("Item 红点: 无 buttoncolor 不赋/有则仅 id1", () => {
  let d = ev(item(), "dataChanged",
    { data: dataOf(1) });
  assert.equal(d.view.redPointVisible, null);
  assert.equal(d.parts.redPoint.visible, false);
  d = ev(item(), "dataChanged",
    { data: dataOf(1), buttoncolor: 1 });
  assert.equal(d.parts.redPoint.visible, true);
  assert.equal(d.redDots, 1);
  d = ev(item(), "dataChanged",
    { data: dataOf(2), buttoncolor: 1 });
  assert.equal(d.parts.redPoint.visible, false);
});

test("Item info 缺失残留/item 缺行抛错", () => {
  let d = ev(item(), "dataChanged",
    { data: dataOf(1), infoItems: null });
  assert.equal(d.parts.titleName.text, "超值鉴定");
  assert.equal(d.parts.surplusNum.text, "");
  assert.equal(d.parts.moneyNum.text, "");
  d = ev(item(), "dataChanged",
    { data: dataOf(2), infoItems: [] });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "info.item.allNum");
  assert.equal(d.txtGetBinds, 0);
});

test("Item idx0 重复 dataChanged 重复绑 txt_get", () => {
  let d = ev(item(), "dataChanged",
    { data: dataOf(1) });
  d = ev(d, "dataChanged", { data: dataOf(1) });
  assert.equal(d.txtGetBinds, 2);
});

test("Item click id2: 材料够发包/不够获取+提示, 不查货币", () => {
  let d = ev(item(), "dataChanged",
    { data: dataOf(2) });
  d = ev(d, "click", { moneyBalance: 0 });
  assert.ok(d.effects.includes("send_25_1:3,4,[2]透出"));
  d = ev(item(), "dataChanged", { data: dataOf(2) });
  d = ev(d, "click", { itemHold: 1 });
  assert.ok(d.effects.includes("onGetProps透出"));
  assert.ok(d.effects.includes(
    "提示:language_Tips54鉴定材料不足透出"));
});

test("Item click 次数不足/mexp 超/转生上限", () => {
  let d = ev(item(), "dataChanged",
    { data: dataOf(3) });
  d = ev(d, "click", {
    infoItems: [{ allNum: 1, useNum: 0 },
      { allNum: 1, useNum: 0 },
      { allNum: 0, useNum: 0 },
      { allNum: 0, useNum: 0 }] });
  assert.ok(d.effects.includes(
    "提示:language_Tips53鉴定次数不足透出"));
  d = ev(item(), "dataChanged", { data: dataOf(4) });
  d = ev(d, "click", {
    player: { multipleExp: 100000000,
      circle: 0, level: 20 },
    overLengthText: "1亿" });
  assert.ok(d.effects.includes(
    "提示:language_Tips56多倍经验超过1亿透出"));
  d = ev(item(), "dataChanged", { data: dataOf(4) });
  d = ev(d, "click", { circleLevel: null });
  assert.ok(d.effects.includes(
    "提示:language_Tips55转生级别上限透出"));
});

test("Item click id1 useNum>=5 查货币/材料优先", () => {
  const info = [{ allNum: 3, useNum: 5 },
    { allNum: 5, useNum: 0 },
    { allNum: 5, useNum: 0 },
    { allNum: 0, useNum: 0 }];
  // id1 gold count=0, 货币恒够; 改行 gold 验分支
  const rows = structuredClone(CRYSTAL_ROWS);
  rows[3][1].gold[0].count = 1000;
  let d = ev(item(), "dataChanged",
    { data: dataOf(1), rows });
  d = ev(d, "click",
    { rows, infoItems: info, moneyBalance: 10 });
  assert.ok(d.effects.includes(
    "提示:language_Tips58绑定金币不足透出"));
  d = ev(item(), "dataChanged",
    { data: dataOf(1), rows });
  d = ev(d, "click", { rows, infoItems: info,
    moneyBalance: 10, itemHold: 0 });
  assert.ok(d.effects.includes(
    "提示:language_Tips54鉴定材料不足透出"));
  d = ev(item(), "dataChanged",
    { data: dataOf(1), rows });
  d = ev(d, "click",
    { rows, infoItems: info, moneyBalance: 2000 });
  assert.ok(d.effects.includes("send_25_1:3,4,[1]透出"));
});

test("Item getProps: 开获取窗/已开不重复/route 缺抛错", () => {
  let d = ev(item(), "getProps", {});
  assert.ok(d.effects.includes(
    "open:GaimItemWin,302,10000透出"));
  d = ev(item(), "getProps", { gaimOpen: true });
  assert.equal(d.effects.length, 1); // 仅 childrenCreated 绑
  d = ev(item(), "getProps", { route: null });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "route.itemid");
});

test("listItemsFor: playList 四项含 null/其它 null", () => {
  const d = ev(win(), "open",
    { actID: 3, checkOpen: [true, false, true, true] });
  const f = crystalIdentifyListItemsFor(d);
  const items = f({ tag: "List",
    itemRendererSkinName: "CrystalIdentifyItemSkin" });
  assert.equal(items.length, 4);
  assert.equal(items[1].data, null);
  assert.equal(f({ tag: "List",
    itemRendererSkinName: "OtherSkin" }), null);
});

test("apply Win 列表项 + Item 直挂标题/labelDisplay", () => {
  const d = ev(win(), "open",
    { actID: 3, checkOpen: [true, false, true, true] });
  const list = { items: [
    { id: "dragDropUI", tag: "UIViewFrame",
      path: "UIViewFrame#dragDropUI", visible: true },
    { id: "txt_name", tag: "Label",
      path: "UIViewFrame#dragDropUI@ViewBgWin1Skin/Label#txt_name",
      visible: true, label: { text: "" } },
    { id: "playList", tag: "List",
      path: "Group[0]/List#playList", visible: true },
    { id: "titleName", tag: "Label",
      path: "Group[0]/List#playList/item[0]@CrystalIdentifyItemSkin/Group#allGrp/Label#titleName",
      visible: true, label: { text: "" } },
    { id: "allGrp", tag: "Group",
      path: "Group[0]/List#playList/item[1]@CrystalIdentifyItemSkin/Group#allGrp",
      visible: true },
    { id: "surplusNum", tag: "Label",
      path: "Group[0]/List#playList/item[3]@CrystalIdentifyItemSkin/Group#allGrp/Label#surplusNum",
      visible: true, label: { text: "" } },
  ] };
  const stats = applyCrystalIdentifySkinData(
    list, d, { resIndex: null });
  assert.equal(list.items[1].label.text, "水晶鉴定");
  assert.equal(list.items[3].label.text, "超值鉴定");
  assert.equal(list.items[4].visible, false);
  assert.equal(list.items[5].label.text, "不限次数");
  assert.deepEqual(stats.hostMissing, []);
  assert.ok(crystalIdentifySkinSignature(d)
    .includes("CrystalIdentifyWinSkin"));

  const di = ev(item(), "dataChanged",
    { data: dataOf(4), moneyBalance: 100 });
  const list2 = { items: [
    { id: "allGrp", tag: "Group",
      path: "Group#allGrp", visible: true },
    { id: "titleName", tag: "Label",
      path: "Group#allGrp/Label#titleName",
      visible: true, label: { text: "" } },
    { id: "itemIcon", tag: "Image",
      path: "Group#allGrp/Image#itemIcon",
      visible: true },
    { id: "itemCount", tag: "Label",
      path: "Group#allGrp/Label#itemCount",
      visible: true, label: { text: "30" } },
    { id: "consumeGrp", tag: "Group",
      path: "Group#allGrp/Group#consumeGrp",
      visible: true },
    { id: "moneyImg", tag: "Image",
      path: "Group#allGrp/Group#consumeGrp/Image#moneyImg",
      visible: true },
    { id: "moneyNum", tag: "Label",
      path: "Group#allGrp/Group#consumeGrp/Label#moneyNum",
      visible: true, label: { text: "" } },
    { id: "surplusNum", tag: "Label",
      path: "Group#allGrp/Label#surplusNum",
      visible: true, label: { text: "" } },
    { id: "expLabel", tag: "Label",
      path: "Group#allGrp/Label#expLabel",
      visible: true, label: { text: "" } },
    { id: "suitBtn", tag: "Button",
      path: "Group#allGrp/Button#suitBtn",
      visible: true, button: { label: "鉴 定" } },
    { id: "labelDisplay", tag: "Label",
      path: "Group#allGrp/Button#suitBtn/skinName[0]/Skin[0]/Label#labelDisplay",
      visible: true, label: { text: "" } },
    { id: "txt_get", tag: "Label",
      path: "Group#allGrp/Label#txt_get",
      visible: true, label: { text: "" } },
    { id: "redPoint", tag: "RedDotControl",
      path: "Group#allGrp/RedDotControl#redPoint",
      visible: false },
  ] };
  const stats2 = applyCrystalIdentifySkinData(
    list2, di, { resIndex: null });
  assert.equal(list2.items[2].source, "13158");
  assert.equal(list2.items[6].label.text, "5000");
  assert.equal(list2.items[6].label.textColor, 15007744);
  assert.equal(list2.items[10].label.text, "鉴 定");
  assert.deepEqual(stats2.hostMissing, []);
});
