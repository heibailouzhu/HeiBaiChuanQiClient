// 获得道具窗 GetPropsView
// 1:1 数据赋值测试: 合成
// open 参数/注入表喂赋值层,
// 仿真实 GetPropsViewSkin 结构
// 核 apply; 真实资源核对走
// tools/check_skin_view
// getprops=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  getPropsSkinData,
  getPropsSlotData,
  getPropsItemData,
  getPropsClickIntent,
  getPropsBackFuncIntents,
  getPropsTxtData,
  getPropsListItemsFor,
  applyGetPropsSkinData,
  getPropsSkinSignature,
  GET_PROPS_TITLE,
  GET_PROPS_FRAMES,
  GET_PROPS_DEFAULT_DESC,
} from "../src/get_props_skin_data.mjs";

const openWin = (rows) =>
  (id) => rows[id] ?? null;
const sample0 = () => getPropsSkinData({
  openArg: {
    consume: [{ type: 0, id: 1001 }],
    route: [1, 2] },
  itemInfoFor: () =>
    ["测试材料", "11001", "材料说明", 3],
  openWindowFor: openWin({
    1: { view: "app.ShopView",
      WindowRoute: [1, 2],
      moudleName: "商城",
      tips: "未开放" },
    2: { view: "app.BagView",
      WindowRoute: "bag",
      moudleName: "挂机",
      tips: "等级不足",
      openParam: { level: 80 } } }),
  checkAllOpen: () => false });

test("空态未赋值: 皮肤默认描述/槽位, 五项未赋值", () => {
  const d = getPropsSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.descText,
    GET_PROPS_DEFAULT_DESC);
  assert.equal(d.slot.iconSource, "11000");
  assert.equal(d.slot.frameSource,
    "quality_1");
  assert.equal(d.slot.nameText, "物品名称");
  assert.equal(d.unassigned, 5);
  assert.equal(d.titleAssigned, false);
});

test("open 正常: 标题/描述/槽位品质色/列表 check 与挂机隐查看", () => {
  const d = sample0();
  assert.equal(d.title, GET_PROPS_TITLE);
  assert.equal(d.descText, "材料说明");
  assert.equal(d.slot.iconSource, "11001");
  assert.equal(d.slot.frameSource,
    "quality_3");
  assert.equal(d.slot.nameFlow,
    "|C:16718530&T:测试材料|");
  assert.equal(d.items.length, 2);
  assert.equal(d.items[0].check, 1);
  assert.equal(d.items[0].groupCheckVisible,
    true);
  assert.equal(d.items[1].check, 0);
  assert.equal(d.items[1].groupCheckVisible,
    false);
  assert.equal(d.items[0].checkBtnVisible,
    false);
  assert.equal(d.frameState, "default1");
  assert.equal(d.unassigned, 0);
  assert.deepEqual(GET_PROPS_FRAMES,
    ["default", "default1", "default2",
     "default3", "default5"]);
});

test("openParam 就地补 0 改配置对象; checkAllOpen 未注入 pending", () => {
  const row = { view: "v", WindowRoute: 1,
    moudleName: "途径", tips: "t",
    openParam: { level: 0, openDay: 3 } };
  const d = getPropsSkinData({
    openArg: { consume: null, route: [9] },
    openWindowFor: openWin({ 9: row }) });
  assert.deepEqual(row.openParam,
    { level: 0, openDay: 3, zsLevel: 0,
      needGuild: 0 });
  assert.equal(d.items[0].check, null);
  assert.deepEqual(d.pendingSegments,
    ["checkAllOpen"]);
  // consume 假: 描述赋空串, 槽位残留未赋
  assert.equal(d.descText, "");
  assert.equal(d.descAssigned, true);
  assert.equal(d.slot.assigned, false);
});

test("consume 本体/空数组分支与查不到: 描述空串槽位残留", () => {
  const seen = [];
  const d = getPropsSkinData({
    openArg: { consume: [], route: [] },
    itemInfoFor: (t, i) => {
      seen.push([t, i]); return null; },
    openWindowFor: openWin({}) });
  assert.deepEqual(seen,
    [[undefined, undefined]]);
  assert.equal(d.descText, "");
  assert.equal(d.slot.assigned, false);
  assert.equal(d.items.length, 0);
  // 0 项帧状态 undefined 显形 null
  assert.equal(d.frameState, null);
  assert.equal(d.frameStateAssigned, true);
  const d2 = getPropsSkinData({
    openArg: {
      consume: { type: 1, id: 5 },
      route: [] },
    itemInfoFor: () => ["元宝", "", null, -1],
    openWindowFor: openWin({}) });
  assert.equal(d2.slot.iconSource, "");
  assert.equal(d2.slot.frameSource,
    "quality_0");
  assert.equal(d2.slot.nameFlow,
    "|C:14606562&T:元宝|");
  assert.equal(d2.descText, "");
});

test("槽位品质越界拼 undefined 色; 无名清 text", () => {
  const s = getPropsSlotData(
    ["", 11002, "x", 9]);
  assert.equal(s.iconSource, "11002");
  assert.equal(s.frameSource, "quality_9");
  assert.equal(s.nameColor, undefined);
  assert.equal(s.nameText, "");
  assert.equal(s.nameFlow, null);
  assert.equal(s.nameVisible, true);
});

test("open 假参整段不执行残留; route 行缺失抛错标题不赋", () => {
  const prev = sample0();
  const d = getPropsSkinData({
    openArg: null, prev });
  assert.equal(d.branch, "openFalsy");
  assert.equal(d.title, GET_PROPS_TITLE);
  assert.equal(d.items.length, 2);
  const d2 = getPropsSkinData({
    openArg: {
      consume: [{ type: 0, id: 1 }],
      route: [1, 99] },
    itemInfoFor: () =>
      ["材料", "11001", "说明", 1],
    openWindowFor: openWin({
      1: { view: "v", WindowRoute: 1,
        moudleName: "途径", tips: null } }) });
  assert.equal(d2.threw, true);
  assert.equal(d2.throwStage, "setData");
  assert.equal(d2.items.length, 1);
  assert.equal(d2.titleAssigned, false);
  assert.equal(d2.descText, "说明");
  assert.equal(d2.frameStateAssigned, false);
});

test("未注入表 pending 显形不编造; close 清列表残留描述", () => {
  const d = getPropsSkinData({
    openArg: {
      consume: [{ type: 0, id: 1 }],
      route: [1] } });
  assert.deepEqual(d.pendingSegments,
    ["itemInfo", "openWindow"]);
  assert.equal(d.descAssigned, false);
  assert.equal(d.title, GET_PROPS_TITLE);
  const c = getPropsSkinData({
    closed: true, prev: sample0() });
  assert.equal(c.branch, "closed");
  assert.equal(c.items.length, 0);
  assert.equal(c.dragDropUINull, true);
  assert.equal(c.listArrNull, true);
  assert.equal(c.descText, "材料说明");
});

test("getPropsTxt: 缺行残留 textFlow/开服天数/链接怪拼/无 Route 隐藏", () => {
  assert.deepEqual(getPropsTxtData({
    routeCfg: null,
    prev: { textFlow: "旧" } }),
    { visible: false, textFlow: "旧",
      branch: "noRoute" });
  assert.equal(getPropsTxtData({
    routeCfg: { Route: "r",
      itemstr: "商城",
      openParam: { openDay: 7 } },
    sectionOpenDay: 3 }).branch,
    "notOpenDay");
  const link = getPropsTxtData({
    routeCfg: { Route: "r",
      itemstr: "商城",
      openParam: { openDay: 7 } },
    sectionOpenDay: 7 });
  assert.equal(link.visible, true);
  assert.equal(link.textFlow,
    "<a><u>商城<u></a>");
  assert.equal(getPropsTxtData({
    routeCfg: { itemstr: "商城" } })
    .branch, "noRouteText");
});

test("itemRender null 残留; onCheck 宽松 1/提示/抛错", () => {
  const prev = getPropsItemData({
    view: "v", route: 1,
    moudleName: "商城", check: 1,
    tips: null });
  const n = getPropsItemData(null, prev);
  assert.equal(n.visible, false);
  assert.equal(n.txtNameText, "商城");
  assert.equal(getPropsClickIntent(
    { ...prev, check: "1" }).kind,
    "backFunc");
  assert.deepEqual(getPropsClickIntent(
    { ...prev, check: 0, tips: "未开放" }),
    { kind: "toast", tips: "未开放",
      reproduced: false });
  assert.equal(getPropsClickIntent(null)
    .kind, "throw");
  assert.equal(getPropsClickIntent(
    { ...prev, check: 0, tips: null })
    .kind, "none");
});

test("backFunc: ShopView 拆参/已打开跳过/缺 r 抛错停段", () => {
  assert.deepEqual(
    getPropsBackFuncIntents(
      "app.ShopView;app.BagView",
      [[1, 2], "bag"]),
    [{ kind: "open",
       view: "app.ShopView", args: [1, 2] },
     { kind: "open",
       view: "app.BagView", args: ["bag"] }]);
  assert.deepEqual(
    getPropsBackFuncIntents("app.BagView",
      ["bag"], () => true),
    [{ kind: "skip", view: "app.BagView" }]);
  assert.deepEqual(
    getPropsBackFuncIntents(
      "app.ShopView;app.BagView", []),
    [{ kind: "throw",
       view: "app.ShopView",
       stage: "backFunc" }]);
  assert.deepEqual(
    getPropsBackFuncIntents("", []), []);
});

test("apply 仿皮肤: 标题/描述/槽位/列表项赋值", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="GetPropsViewSkin" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*" width="372" height="391">
<app:UIViewFrame id="dragDropUI" skinName="UIViewFrameSkin2" x="0" y="0" height="388.6"/>
<app:ItemSlot id="itemSlot" x="54" y="75" skinName="ItemSlotSkin3"/>
<e:Scroller id="scrollerDesc" width="369" height="77" x="-1" y="190"><e:Group height="71"><e:Label id="txtDesc" text="默认" x="67" y="7" width="242" size="18"/></e:Group></e:Scroller>
<e:Scroller id="scroller" x="7" y="293" width="357" height="399"><e:List id="list" y="-10" width="145" height="52"><e:layout><e:VerticalLayout gap="0"/></e:layout></e:List></e:Scroller>
</e:Skin>`);
  const frameSkin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="UIViewFrameSkin2" xmlns:e="http://ns.egret.com/eui" width="374" height="379.6" states="default,default1">
<e:Group width="375" height="380"><e:Label id="txt_name" text="" x="115" y="12" size="22" width="156"/></e:Group></e:Skin>`);
  const slotSkin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="ItemSlotSkin3" xmlns:e="http://ns.egret.com/eui" height="121">
<e:Image id="frame" x="29" y="17" source="quality_1"/><e:Image id="icon" source="11000" y="18"/><e:Label id="txtName" text="物品名称" size="20"/></e:Skin>`);
  const itemSkin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="GetPropsItemSkin" xmlns:e="http://ns.egret.com/eui" width="359.33" height="60.58">
<e:Button id="checkBtn" label="查 看" skinName="Btn9Skin" y="10" x="250" visible="false"/>
<e:Label id="txtName" text="" x="29" y="20" size="20"/>
<e:Group id="groupCheck" width="96" height="35" x="259" y="13"><e:Label text="查 看" x="6" y="10" size="20"/></e:Group></e:Skin>`);
  const skins = {
    UIViewFrameSkin2: frameSkin,
    ItemSlotSkin3: slotSkin,
    GetPropsItemSkin: itemSkin };
  const data = sample0();
  const list = buildDrawList(skin, {
    skinFor: (n) => skins[n] ?? null,
    listItemsFor: getPropsListItemsFor(data),
  });
  const stats = applyGetPropsSkinData(
    list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.listItems, 2);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items
    .filter((i) => i.id === id);
  assert.equal(byId("txt_name")[0]
    .label.text, GET_PROPS_TITLE);
  assert.equal(byId("txtDesc")[0]
    .label.text, "材料说明");
  const names = byId("txtName")
    .map((i) => i.label?.text);
  assert.ok(names.includes("测试材料"));
  assert.ok(names.includes("商城"));
  assert.ok(names.includes("挂机"));
  const groups = byId("groupCheck");
  assert.equal(groups.length, 2);
  assert.equal(groups[0].visible, true);
  assert.equal(groups[1].visible, false);
  assert.equal(groups[1].effectiveVisible,
    false);
  assert.ok(getPropsSkinSignature(data)
    .includes("商城"));
  assert.equal(getPropsSkinSignature(null),
    "none");
});
