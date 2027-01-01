// growway 目录两皮肤 1:1 数据赋值测试:
// GrowWayView 成长之路窗 +
// GrowWayItemRenderer 成长项,
// check growway=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  GROW_WAY_SKINS,
  growWaySkinData,
  growWayListItemsFor,
  applyGrowWaySkinData,
  growWaySkinSignature,
} from "../src/grow_way_skin_data.mjs";

const win = (event = "initUI", params = {}) =>
  growWaySkinData({ event, params });
const item = (event = "dataChanged", params = {}) =>
  growWaySkinData({
    skin: "GrowWayRendererSkin", event, params });
const ev = (d, event, params = {}) =>
  growWaySkinData({
    skin: d.skinName, event, prev: d, params });

test("皮肤元数据: 两皮肤/宿主/引用数/尺寸", () => {
  assert.equal(Object.keys(GROW_WAY_SKINS).length, 2);
  const w = GROW_WAY_SKINS.GrowWaySkin;
  assert.equal(w.host, "app.GrowWayView");
  assert.equal(w.width, 947);
  assert.equal(w.height, null);
  assert.equal(w.exmlRefs, 0);
  assert.equal(w.jsRefs, 2);
  assert.equal(w.parts.pageLabel.text, "1/4");
  const i = GROW_WAY_SKINS.GrowWayRendererSkin;
  assert.equal(i.host, "app.GrowWayItemRenderer");
  assert.equal(i.width, 690);
  assert.equal(i.height, null);
  assert.equal(i.exmlRefs, 1);
  assert.equal(i.jsRefs, 3);
});

test("空态: Win 未赋值 7 件/页码旧文 1/4", () => {
  const d = growWaySkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 7);
  assert.equal(d.parts.pageLabel.text, "1/4");
  assert.equal(d.items, null);
});

test("Win initUI: 标题成长之路/三渲染器透出", () => {
  const d = win();
  assert.equal(d.title, "成长之路");
  assert.ok(d.effects.includes(
    "tab.itemRenderer=CommonTabBarWin透出"));
  assert.ok(d.effects.includes(
    "itemList.itemRenderer=GrowWayItemRenderer透出"));
  assert.equal(d.unassigned, 3);
});

test("Win open 合成样本: 页签/按钮/首项仅 desc", () => {
  const d = ev(win(), "open");
  assert.deepEqual(d.tabData,
    ["grow_tab_0", "grow_tab_1"]);
  assert.deepEqual(d.tabIdxAry, ["1", "2"]);
  assert.deepEqual(d.btnArr.map((b) => b.name),
    ["按钮甲", "按钮乙"]);
  assert.equal(d.btnSelectedIndex, 0);
  assert.deepEqual(d.items, [1]);
  assert.equal(d.parts.pageLabel.text, "1/1");
  assert.equal(d.itemViews[0].descPresent, true);
  assert.equal(d.itemViews[0].titlePresent, false);
  assert.equal(d.unassigned, 2);
});

test("Win 重开: tabIdxAry 重复追加/tabIdx 残留", () => {
  let d = ev(win(), "open");
  d = ev(d, "clickTab", { selectedIndex: 1 });
  d = ev(d, "open");
  assert.deepEqual(d.tabIdxAry,
    ["1", "2", "1", "2"]);
  assert.equal(d.tabIdx, 1);
  assert.deepEqual(d.items, [3, 4]);
  assert.equal(d.parts.pageLabel.text, "1/2");
});

test("Win clickTab 套装页: 两项标题+items", () => {
  const d = ev(ev(win(), "open"), "clickTab",
    { selectedIndex: 1 });
  assert.deepEqual(d.btnArr.map((b) => b.name),
    ["套装甲"]);
  assert.equal(d.pagMax, 2);
  assert.deepEqual(d.items, [3, 4]);
  assert.equal(d.itemViews[0].titleText, "合成套装甲");
  assert.equal(d.itemViews[0].itemEntries.length, 2);
});

test("Win clickBtn: 右翻/钳制/其它不动仍刷新", () => {
  let d = ev(ev(win(), "open"), "clickTab",
    { selectedIndex: 1 });
  d = ev(d, "clickBtn", { which: "right" });
  assert.deepEqual(d.items, [5]);
  assert.equal(d.parts.pageLabel.text, "2/2");
  d = ev(d, "clickBtn", { which: "right" });
  assert.equal(d.pagIdx, 1);
  d = ev(d, "clickBtn", { which: "other" });
  assert.equal(d.pagIdx, 1);
  d = ev(d, "clickBtn", { which: "left" });
  assert.deepEqual(d.items, [3, 4]);
  d = ev(d, "clickBtn", { which: "left" });
  assert.equal(d.pagIdx, 0);
});

test("Win clickBtnList: 乙空标题项/-1 空表残留页码", () => {
  let d = ev(win(), "open");
  d = ev(d, "clickBtnList", { selectedIndex: 1 });
  assert.deepEqual(d.items, [2]);
  assert.equal(d.itemViews[0].titlePresent, false);
  assert.equal(d.itemViews[0].descText, "合成说明乙");
  d = ev(d, "clickBtnList", { selectedIndex: -1 });
  assert.deepEqual(d.items, []);
  assert.equal(d.parts.pageLabel.text, "1/1");
});

test("Win 页签缺失残留/tabConfig 缺失抛错", () => {
  let d = ev(win(), "open");
  const items = d.items;
  d = ev(d, "clickTab", { selectedIndex: 9 });
  assert.deepEqual(d.items, items);
  d = ev(win(), "open", { tabConfig: null });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "GrowWayTabConfig[tabIdxAry]");
  assert.deepEqual(d.tabData, []);
});

test("Win tabinfo 缺失: slice 抛错部分残留", () => {
  const tabConfig = { 1: {
    1: { index: 1, tabinfo: [[1]],
      itemname: "甲", title: "t_0" },
    2: { index: 2, itemname: "乙", title: "t_0" },
  } };
  const d = ev(win(), "open", { tabConfig });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "tabinfo.slice");
  assert.equal(d.btnArr.length, 1);
  assert.equal(d.items, null);
});

test("Win 空页签/假页签: 空标题入表/假行跳过", () => {
  const tabConfig = {
    1: {},
    2: null,
    3: { 1: { index: 1, tabinfo: [[1]],
      itemname: "甲", title: "t_2" } },
  };
  const d = ev(win(), "open", { tabConfig });
  assert.deepEqual(d.tabData, ["", "t_2"]);
  assert.deepEqual(d.tabIdxAry, ["1", "3"]);
  assert.deepEqual(d.btnArr, []);
  assert.deepEqual(d.items, []);
  assert.equal(d.parts.pageLabel.text, "1/4");
});

test("Win pagMax 怪癖: s.length undefined 后纠正", () => {
  const d = ev(win(), "open");
  assert.equal(d.pagMaxQuirk, "s.length=undefined");
  assert.equal(d.pagMax, 1);
  const empty = ev(win(), "open", {
    tabConfig: { 1: { 1: { index: 1,
      tabinfo: [], itemname: "甲",
      title: "t_0" } } } });
  assert.equal(empty.pagIdx, -1);
  assert.equal(empty.parts.pageLabel.text, "0/0");
  assert.deepEqual(empty.items, []);
});

test("Win close: 渲染器置 null/再 open 残留", () => {
  let d = ev(win(), "open");
  d = ev(d, "close");
  assert.equal(d.closed, true);
  assert.equal(d.renderersNull, true);
  d = ev(d, "open");
  assert.equal(d.closed, false);
  assert.equal(d.renderersNull, true);
  assert.deepEqual(d.items, [1]);
});

test("Renderer 仅 desc: 三段移除只重加 desc", () => {
  const d = item("dataChanged", { data: 1 });
  assert.deepEqual(d.view.children, ["descLabel"]);
  assert.equal(d.parts.descLabel.visible, true);
  assert.equal(d.parts.titleLabel.visible, false);
  assert.equal(d.parts.list.visible, false);
  assert.equal(d.view.descText, "合成说明甲\n第二行");
  assert.equal(d.unassigned, 2);
});

test("Renderer 标题+items: ItemBase 品质/图标/数量", () => {
  const d = item("dataChanged", { data: 3 });
  assert.deepEqual(d.view.children,
    ["titleLabel", "list"]);
  const [a, b] = d.view.itemEntries;
  assert.equal(a.itemBgSource, "quality_1");
  assert.equal(a.itemIconSource, "12001");
  assert.equal(a.itemCountText, "");
  assert.equal(b.itemBgSource, "quality_2");
  assert.equal(b.itemCountText, "2");
  assert.equal(b.imgNuBgSource, "yan_1");
  assert.equal(b.imgNuBgVisible, true);
  assert.equal(d.unassigned, 1);
});

test("Renderer 三段齐: itemEff pending 显形", () => {
  const d = item("dataChanged", { data: 5 });
  assert.deepEqual(d.view.children,
    ["titleLabel", "list", "descLabel"]);
  assert.equal(d.unassigned, 0);
  assert.equal(d.view.itemEntries[0].pending,
    "itemEff");
  assert.ok(d.pendingSegments.includes("itemEff"));
  assert.equal(d.view.descText, "合成描述");
});

test("Renderer 空标题/缺行抛错/空 data 抛错", () => {
  let d = item("dataChanged", { data: 2 });
  assert.equal(d.view.titlePresent, false);
  assert.deepEqual(d.view.children, ["descLabel"]);
  d = item("dataChanged", { data: 99 });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "GrowWayConfig[data].title");
  assert.deepEqual(d.view.children, []);
  d = item("dataChanged", { data: null });
  assert.equal(d.threw, true);
  assert.equal(d.parts.titleLabel.visible, false);
});

test("Renderer 残留: 换 desc 项标题文残留不显", () => {
  let d = item("dataChanged", { data: 3 });
  d = ev(d, "dataChanged", { data: 1 });
  assert.equal(d.view.titlePresent, false);
  assert.equal(d.view.titleText, "合成套装甲");
  assert.equal(d.parts.titleLabel.visible, false);
  assert.equal(d.parts.titleLabel.text, "合成套装甲");
});

test("listItemsFor: 页签/按钮/成长项/内层物品", () => {
  const d = ev(ev(win(), "open"), "clickTab",
    { selectedIndex: 1 });
  const f = growWayListItemsFor(d);
  const tabs = f({ tag: "TabBar", id: "tab",
    itemRendererSkinName: "CommonTarBtnWinSkin2" });
  assert.equal(tabs.length, 2);
  assert.equal(tabs[1].data.selected, true);
  const btns = f({ tag: "List", id: "btnList",
    itemRendererSkinName: "TradeLineTabSkin" });
  assert.equal(btns[0].data.name, "套装甲");
  const items = f({ tag: "List", id: "itemList",
    itemRendererSkinName: "GrowWayRendererSkin" });
  assert.deepEqual(items.map((x) => x.data.id),
    [3, 4]);
  const inner = f({ tag: "List", id: "list",
    itemRendererSkinName: "ItemBaseSkin",
    path: "List#itemList/item[0]@GrowWayRendererSkin/Group#group/List#list" });
  assert.equal(inner.length, 2);
  assert.equal(f({ tag: "List", id: "x",
    itemRendererSkinName: "OtherSkin" }), null);
});

test("apply Win 展开项 + Renderer 直挂", () => {
  const d = ev(ev(win(), "open"), "clickTab",
    { selectedIndex: 1 });
  const list = { items: [
    { id: "dragDropUI", tag: "UIViewFrame",
      path: "UIViewFrame#dragDropUI", visible: true },
    { id: "txt_name", tag: "Label",
      path: "UIViewFrame#dragDropUI@ViewBgWin1Skin/Label#txt_name",
      visible: true, label: { text: "" } },
    { id: "leftButton", tag: "Button",
      path: "Button#leftButton", visible: true },
    { id: "rightButton", tag: "Button",
      path: "Button#rightButton", visible: true },
    { id: "tab", tag: "TabBar",
      path: "TabBar#tab", visible: true },
    { id: "btnList", tag: "List",
      path: "List#btnList", visible: true },
    { id: "itemList", tag: "List",
      path: "List#itemList", visible: true },
    { id: "pageLabel", tag: "Label",
      path: "Label#pageLabel", visible: true,
      label: { text: "1/4" } },
    { id: null, tag: "ItemRenderer",
      path: "TabBar#tab/item[1]",
      visible: true,
      data: { kind: "growTab",
        value: "grow_tab_1", selected: true } },
    { id: "txtIcon1", tag: "Image",
      path: "TabBar#tab/item[1]@CommonTarBtnWinSkin2/Image#txtIcon1",
      visible: false },
    { id: "txtIcon2", tag: "Image",
      path: "TabBar#tab/item[1]@CommonTarBtnWinSkin2/Image#txtIcon2",
      visible: true },
    { id: null, tag: "ItemRenderer",
      path: "List#btnList/item[0]",
      visible: true,
      data: { kind: "growBtn", id: 1,
        name: "套装甲", selected: true } },
    { id: "label", tag: "Label",
      path: "List#btnList/item[0]@TradeLineTabSkin/Label#label",
      visible: true, label: { text: "基  础" } },
    { id: null, tag: "ItemRenderer",
      path: "List#itemList/item[0]",
      visible: true,
      data: { kind: "growItem", id: 3,
        view: d.itemViews[0] } },
    { id: "titleLabel", tag: "Label",
      path: "List#itemList/item[0]@GrowWayRendererSkin/Group#group/Label#titleLabel",
      visible: true, label: { text: "" } },
    { id: "list", tag: "List",
      path: "List#itemList/item[0]@GrowWayRendererSkin/Group#group/List#list",
      visible: true },
    { id: "descLabel", tag: "Label",
      path: "List#itemList/item[0]@GrowWayRendererSkin/Group#group/Label#descLabel",
      visible: true, label: { text: "" } },
    { id: null, tag: "ItemRenderer",
      path: "List#itemList/item[0]@GrowWayRendererSkin/Group#group/List#list/item[0]",
      visible: true,
      data: d.itemViews[0].itemEntries[0] },
    { id: "itemBg", tag: "Image",
      path: "List#itemList/item[0]@GrowWayRendererSkin/Group#group/List#list/item[0]@ItemBaseSkin/Image#itemBg",
      visible: true },
    { id: "itemIcon", tag: "Image",
      path: "List#itemList/item[0]@GrowWayRendererSkin/Group#group/List#list/item[0]@ItemBaseSkin/Image#itemIcon",
      visible: true },
    { id: "itemCount", tag: "Label",
      path: "List#itemList/item[0]@GrowWayRendererSkin/Group#group/List#list/item[0]@ItemBaseSkin/Label#itemCount",
      visible: true, label: { text: "30" } },
    { id: "imgNuBg", tag: "Image",
      path: "List#itemList/item[0]@GrowWayRendererSkin/Group#group/List#list/item[0]@ItemBaseSkin/Image#imgNuBg",
      visible: false },
    { id: "bestEquip", tag: "Image",
      path: "List#itemList/item[0]@GrowWayRendererSkin/Group#group/List#list/item[0]@ItemBaseSkin/Image#bestEquip",
      visible: false },
    { id: "starLabel", tag: "BitmapLabel",
      path: "List#itemList/item[0]@GrowWayRendererSkin/Group#group/List#list/item[0]@ItemBaseSkin/BitmapLabel#starLabel",
      visible: false },
  ] };
  const stats = applyGrowWaySkinData(
    list, d, { resIndex: null });
  assert.equal(list.items[1].label.text, "成长之路");
  assert.equal(list.items[7].label.text, "1/2");
  assert.equal(list.items[9].source, "grow_tab_11");
  assert.equal(list.items[9].visible, true);
  assert.equal(list.items[10].visible, false);
  assert.equal(list.items[12].label.text, "套装甲");
  assert.equal(list.items[14].label.text, "合成套装甲");
  assert.equal(list.items[16].visible, false);
  assert.equal(list.items[18].source, "quality_1");
  assert.equal(list.items[19].source, "12001");
  assert.equal(list.items[20].label.text, "");
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.tabItems, 1);
  assert.equal(stats.growItems, 1);
  assert.equal(stats.itemBaseItems, 1);
  assert.ok(growWaySkinSignature(d)
    .includes("GrowWaySkin"));

  const di = item("dataChanged", { data: 5 });
  const list2 = { items: [
    { id: "group", tag: "Group",
      path: "Group#group", visible: true },
    { id: "titleLabel", tag: "Label",
      path: "Group#group/Label#titleLabel",
      visible: true, label: { text: "" } },
    { id: "list", tag: "List",
      path: "Group#group/List#list", visible: true },
    { id: "descLabel", tag: "Label",
      path: "Group#group/Label#descLabel",
      visible: true, label: { text: "" } },
  ] };
  const stats2 = applyGrowWaySkinData(
    list2, di, { resIndex: null });
  assert.equal(list2.items[1].label.text, "合成三段");
  assert.equal(list2.items[3].label.text, "合成描述");
  assert.deepEqual(stats2.hostMissing, []);
});
