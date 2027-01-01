// role/newRing 两皮肤 1:1 数据赋值测试:
// NewRingView/OtherNewPlayerRingView 双宿主
// 神戒面板 + NewRingTabItenView/
// OtherNewPlayerRingTabView 页签,
// check newring=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  NEW_RING_SKINS,
  NEW_RING_SAMPLE_CONFIG,
  newRingSkinData,
  newRingListItemsFor,
  applyNewRingSkinData,
  newRingSkinSignature,
} from "../src/new_ring_skin_data.mjs";

const main = (params = {}, event = "childrenCreated") =>
  newRingSkinData({ event, params });
const other = (params = {}, event = "childrenCreated") =>
  newRingSkinData({
    host: "app.OtherNewPlayerRingView",
    event, params });
const tab = (params = {}, host) => newRingSkinData({
  skin: "NewRingTabItenSkin", host,
  event: "dataChanged", params });
const dic = (special = [], ringJob = []) =>
  ({ strengthenDic: { Special: special, RingJob: ringJob } });

test("皮肤元数据: 两皮肤/双宿主/引用数/尺寸/残留默认", () => {
  assert.equal(Object.keys(NEW_RING_SKINS).length, 2);
  const a = NEW_RING_SKINS.NewRingSkin;
  assert.equal(a.host, "app.NewRingView");
  assert.equal(a.width, 384);
  assert.equal(a.height, 556);
  assert.equal(a.exmlRefs, 0);
  assert.equal(a.jsRefs, 2); // 双宿主同皮
  assert.equal(a.parts.bt_lv.text, "5");
  assert.equal(a.parts.btn_strengthen.text, "升 级");
  assert.equal(a.parts.txt_consume.visible, false);
  const b = NEW_RING_SKINS.NewRingTabItenSkin;
  assert.equal(b.width, null);
  assert.equal(b.exmlRefs, 1);
  assert.equal(b.jsRefs, 0); // 靠 itemRendererSkinName
  assert.equal(b.parts.iconDark.source, "btn_sj_1_d");
});

test("空态: 未赋值19件/标题神戒", () => {
  const d = newRingSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.titleStr, "神戒");
  assert.equal(d.unassigned, 19);
  assert.equal(d.tabs, null);
});

test("主宿主 childrenCreated: sort 页签/选中0/升级/消耗", () => {
  const d = main({ playerJob: 1,
    ...dic([{ pos: 1, lv: 1 }]),
    stdItems: { 421: { icon: 13123 } },
    balanceFor: () => 9, redDotCost: true });
  assert.equal(d.branch, "NewRingView.childrenCreated");
  assert.deepEqual(d.tabs.map((t) => t.id), [1, 2]);
  assert.equal(d.selectedIndex, 0);
  assert.equal(d.ruleId, 62);
  assert.equal(d.parts.bt_lv.text, "1");
  assert.equal(d.parts.bt_lv.visible, true);
  assert.equal(d.parts.btn_strengthen.text, "升级");
  assert.equal(d.parts.strengthen_name.source, "t_ring");
  assert.equal(d.parts.txt_max.visible, false);
  assert.equal(d.parts.txt_get.visible, true);
  assert.equal(d.costItems.length, 1);
  assert.equal(d.costItems[0].text, "9/5");
  assert.equal(d.costItems[0].enough, true);
  assert.equal(d.parts.redDot.visible, true);
  // 死部件未赋值: img_money/txt_consume/tabBar 组 4
  assert.equal(d.unassigned, 6);
  assert.ok(d.effects.some(
    (e) => e.includes("sendStrengthenInit:Special")));
});

test("主宿主未拥有 type1: bt_lv 0/当前0级/下一1级箭头显", () => {
  const d = main({ playerJob: 1 });
  assert.equal(d.parts.bt_lv.text, "0");
  assert.match(d.parts.curAttr.text, /等级：0/);
  assert.match(d.parts.nextAttr.text, /等级：1/);
  assert.equal(d.parts.arrow.visible, true);
  assert.equal(d.parts.txt_max.visible, false);
});

test("主宿主满级 type1: txt_max 显/按钮消耗获取全隐", () => {
  const d = main({ playerJob: 1,
    ...dic([{ pos: 1, lv: 2 }]) });
  assert.equal(d.parts.txt_max.visible, true);
  assert.equal(d.parts.txt_max.text, "强化已达最高等级");
  assert.equal(d.parts.btn_strengthen.visible, false);
  assert.equal(d.parts.listCost.visible, false);
  assert.equal(d.parts.txt_get.visible, false);
  assert.equal(d.parts.arrow.visible, false);
  assert.equal(d.costItems.length, 0);
});

test("主宿主 type2 未拥有: 激活/bt_lv 隐/无等级头/txt_max 隐", () => {
  const d = main({ playerJob: 1, openId: 2,
    stdItems: { 823: { icon: 1 } } });
  assert.equal(d.selectedIndex, 1);
  assert.equal(d.parts.btn_strengthen.text, "激活");
  assert.equal(d.parts.bt_lv.visible, false);
  assert.equal(d.parts.bt_lv.text, "0");
  assert.equal(d.parts.txt_max.visible, false);
  assert.doesNotMatch(d.parts.curAttr.text, /等级/);
  assert.equal(d.parts.arrow.visible, false);
  assert.equal(d.costItems[0].id, 823);
});

test("主宿主 type2 已激活 lv1: 已激活/三件隐/红点保持隐", () => {
  const d = main({ playerJob: 1, openId: 2,
    ...dic([], [{ pos: 2, lv: 1 }]),
    redDotCost: true });
  assert.equal(d.parts.txt_max.visible, true);
  assert.equal(d.parts.txt_max.text, "已激活");
  assert.equal(d.parts.btn_strengthen.visible, false);
  assert.equal(d.parts.redDot.visible, false);
});

test("open: id 真才记/openId 定位/setRuleId 找不到落0", () => {
  let d = newRingSkinData({ event: "open",
    params: { openArg: { id: 0 } } });
  assert.equal(d.openId, 0);
  d = newRingSkinData({ event: "open",
    params: { openArg: { id: 2 } } });
  assert.equal(d.openId, 2);
  const e = main({ playerJob: 1 });
  const f = newRingSkinData({ event: "setRuleId",
    prev: e, params: { id: 999 } });
  assert.equal(f.selectedIndex, 0);
  const g = newRingSkinData({ event: "setRuleId",
    prev: e, params: { id: "2" } }); // 松比较
  assert.equal(g.selectedIndex, 1);
});

test("init 筛选: showLimit 假剔除/ringLimit 未拥有剔除", () => {
  const cfg = structuredClone(NEW_RING_SAMPLE_CONFIG);
  cfg.ringTabConfig[3] = { id: 3, type: 2, index: 0,
    tabImg: "btn_sj_3", ringname: "t_ring4",
    ringeff: "icon_ring_4", ringLimit: [2] };
  cfg.ringTabConfig[1].showLimit = { openDay: 3 };
  const d = main({ playerJob: 1,
    ringTabConfig: cfg.ringTabConfig,
    checkOpen: (limit) => !limit });
  assert.deepEqual(d.tabs.map((t) => t.id), [2]);
  const e = main({ playerJob: 1,
    ringTabConfig: cfg.ringTabConfig,
    checkOpen: () => true,
    ...dic([], [{ pos: 2, lv: 1 }]) });
  assert.deepEqual(e.tabs.map((t) => t.id), [3, 1, 2]);
});

test("他宿主 childrenCreated: 不 sort/按钮消耗获取隐/无消耗项", () => {
  const cfg = structuredClone(NEW_RING_SAMPLE_CONFIG);
  cfg.ringTabConfig[1].index = 9;
  const d = other({ playerJob: 1,
    ringTabConfig: cfg.ringTabConfig,
    ...dic([{ pos: 1, lv: 1 }]) });
  assert.deepEqual(d.tabs.map((t) => t.id), [1, 2]);
  assert.equal(d.parts.btn_strengthen.visible, false);
  assert.equal(d.parts.listCost.visible, false);
  assert.equal(d.parts.txt_get.visible, false);
  assert.equal(d.costItems.length, 0);
  assert.equal(d.ruleId, 62);
  assert.ok(d.effects.some(
    (e) => e.includes("OTHER_ROLE_UPDATE_RULE")));
  assert.ok(!d.effects.some(
    (e) => e.includes("sendStrengthenInit")));
});

test("他宿主 type2 未拥有: txt_max 未激活显", () => {
  const d = other({ playerJob: 1 });
  const e = newRingSkinData({
    host: "app.OtherNewPlayerRingView",
    event: "onTabTouch", prev: d,
    params: { selectedIndex: 1 } });
  assert.equal(e.parts.txt_max.visible, true);
  assert.equal(e.parts.txt_max.text, "未激活");
  assert.equal(e.parts.btn_strengthen.text, "激活");
});

test("他宿主无 otherPlayer: childrenCreated 抛错截断", () => {
  const d = other({ noOtherPlayer: true });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "childrenCreated:otherPlayerEquips");
  assert.equal(d.tabs, null);
});

test("onTabTouch 主宿主发 8888/他宿主不发", () => {
  const d = main({ playerJob: 1 });
  const e = newRingSkinData({ event: "onTabTouch",
    prev: d, params: { selectedIndex: 1 } });
  assert.ok(e.effects.some((x) => x.includes("8888")));
  assert.equal(e.curSelect, 1);
  const o = other({ playerJob: 1 });
  const p = newRingSkinData({
    host: "app.OtherNewPlayerRingView",
    event: "onTabTouch", prev: o,
    params: { selectedIndex: 1 } });
  assert.ok(!p.effects.some((x) => x.includes("8888")));
});

test("onTouchAp: 按 type 发 Special/RingJob", () => {
  const d = main({ playerJob: 1 });
  const e = newRingSkinData({ event: "onTouchAp",
    prev: d });
  assert.ok(e.effects.some(
    (x) => x.includes("sendStrengthenInfo:Special/1")));
  const f = newRingSkinData({ event: "onTabTouch",
    prev: d, params: { selectedIndex: 1 } });
  const g = newRingSkinData({ event: "onTouchAp",
    prev: f });
  assert.ok(g.effects.some(
    (x) => x.includes("sendStrengthenInfo:RingJob/2")));
});

test("onGetProps: itemId 0 换 itemId2/已开窗不重复开", () => {
  const d = main({ playerJob: 1,
    ...dic([{ pos: 1, lv: 1 }]) });
  const e = newRingSkinData({ event: "onGetProps",
    prev: d, params: { costItemId: 0, costItemId2: 421 } });
  assert.ok(e.effects.some(
    (x) => x.includes("open:GaimItemWin/421")));
  const f = newRingSkinData({ event: "onGetProps",
    prev: d, params: { costItemId: 421,
      gaimItemOpen: true } });
  assert.ok(!f.effects.some(
    (x) => x.includes("open:GaimItemWin")));
});

test("onRefreshStrengthen/updateItemChanage: 重 init 保 curSelect", () => {
  const d = main({ playerJob: 1 });
  const e = newRingSkinData({ event: "onTabTouch",
    prev: d, params: { selectedIndex: 1 } });
  const f = newRingSkinData({
    event: "onRefreshStrengthen", prev: e,
    params: { playerJob: 1 } });
  assert.equal(f.selectedIndex, 1);
  assert.ok(f.effects.some((x) => x.includes("Uvxk")));
  const g = newRingSkinData({
    event: "updateItemChanage", prev: e,
    params: { playerJob: 1 } });
  assert.equal(g.selectedIndex, 1);
});

test("$onClose: 主宿主 8888+全解绑/他宿主只解 iconList", () => {
  const d = newRingSkinData({ event: "$onClose" });
  assert.equal(d.closed, true);
  assert.ok(d.effects.some((x) => x.includes("8888")));
  const o = newRingSkinData({
    host: "app.OtherNewPlayerRingView",
    event: "$onClose" });
  assert.ok(!o.effects.some((x) => x.includes("8888")));
});

test("页签 dataChanged 主宿主: 双图标/下一级红点", () => {
  const d = tab({ ...dic([{ pos: 1, lv: 1 }]),
    redDotCost: true });
  assert.equal(d.parts.iconDark.source, "btn_sj_1_d");
  assert.equal(d.parts.iconLight.source, "btn_sj_1_u");
  assert.equal(d.parts.redPoint.visible, true);
  assert.equal(d.unassigned, 0);
});

test("页签 type2: 未拥有红点/已拥有隐/他宿主恒隐", () => {
  const row = NEW_RING_SAMPLE_CONFIG.ringTabConfig[2];
  const d = tab({ data: row, redDotCost: true });
  assert.equal(d.parts.redPoint.visible, true);
  const e = tab({ data: row, redDotCost: true,
    ...dic([], [{ pos: 2, lv: 1 }]) });
  assert.equal(e.parts.redPoint.visible, false);
  const o = tab({ data: row, redDotCost: true },
    "app.OtherNewPlayerRingTabView");
  assert.equal(o.parts.redPoint.visible, false);
  assert.equal(o.parts.iconDark.source, "btn_sj_2_d");
});

test("页签 data 假残留/tabImg 缺失拼 undefined/表缺失抛错", () => {
  const d = tab({ data: null });
  assert.equal(d.parts.iconDark.source, "btn_sj_1_d");
  assert.equal(d.unassigned, 3);
  const e = tab({ data: { id: 1, type: 1 } });
  assert.equal(e.parts.iconDark.source, "undefined_d");
  const f = tab({ data: { id: 99, type: 1,
    tabImg: "btn_sj_9" } });
  assert.equal(f.threw, true);
  assert.equal(f.parts.iconDark.source, "btn_sj_9_d");
  assert.equal(f.parts.redPoint.visible, true);
});

test("页签 getRingInfo 末中胜 (不 break)", () => {
  const d = tab({ redDotCost: true,
    ...dic([{ pos: 1, lv: 2 }, { pos: 1, lv: 0 }]) });
  assert.equal(d.itemView.lv, 0);
  assert.equal(d.parts.redPoint.visible, true);
});

test("配置表缺失: getAttrStr 抛错截断", () => {
  const d = main({ playerJob: 1,
    specialRingConfig: {} });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "getAttrStr:configTable");
});

test("listItemsFor: iconList 页签/listCost 消耗/itemList 空", () => {
  const d = main({ playerJob: 1,
    ...dic([{ pos: 1, lv: 1 }]) });
  const fn = newRingListItemsFor(d);
  const tabs = fn({ tag: "TabBar",
    attrs: { id: "iconList" } });
  assert.equal(tabs.length, 2);
  assert.equal(tabs[0].skinName, "NewRingTabItenSkin");
  const costs = fn({ tag: "List",
    attrs: { id: "listCost" } });
  assert.equal(costs[0].skinName,
    "FourImagesCostItemSkin");
  assert.deepEqual(fn({ tag: "List",
    attrs: { id: "itemList" } }), []);
  assert.equal(fn({ tag: "List",
    attrs: { id: "other" } }), null);
});

test("apply: 页签/消耗展开项与部件赋值/签名", () => {
  const d = main({ playerJob: 1,
    ...dic([{ pos: 1, lv: 1 }]),
    stdItems: { 421: { icon: 13123 } },
    balanceFor: () => 9 });
  const item = (id, tag, path, extra = {}) => ({
    id, tag, path, visible: true, label: null,
    image: null, source: null, runtimeData: null,
    ...extra });
  const list = { items: [
    item("strengthen_name", "Image", "a"),
    item("bt_lv", "BitmapLabel", "b",
      { label: { text: "5" } }),
    item("btn_strengthen", "Button", "c"),
    item("labelDisplay", "Label", "c/labelDisplay",
      { label: { text: "升 级" } }),
    item(null, "ItemRenderer", "t0",
      { data: d.tabItems[0] }),
    item("iconDark", "Image", "t0/iconDark"),
    item("iconLight", "Image", "t0/iconLight"),
    item("redPoint", "RedDotControl", "t0/redPoint"),
    item(null, "ItemRenderer", "k0",
      { data: d.costItems[0] }),
    item("txtCost", "Label", "k0/txtCost",
      { label: { text: "" } }),
    item("iconGoods", "Image", "k0/iconGoods"),
  ] };
  const stats = applyNewRingSkinData(list, d, {});
  assert.equal(stats.tabItems, 1);
  assert.equal(stats.costItems, 1);
  assert.ok(stats.hostMissing.includes("iconList"));
  const byPath = Object.fromEntries(
    list.items.map((i) => [i.path, i]));
  assert.equal(byPath["t0/iconDark"].source, "btn_sj_1_d");
  assert.equal(byPath["k0/txtCost"].label.text, "9/5");
  assert.equal(byPath["c/labelDisplay"].label.text, "升级");
  assert.equal(byPath.b.label.text, "1");
  assert.match(newRingSkinSignature(d), /NewRingView/);
  assert.equal(newRingSkinSignature(null), "none");
});
