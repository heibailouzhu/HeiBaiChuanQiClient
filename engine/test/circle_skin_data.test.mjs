// 转生面板 1:1 数据赋值测试: 合成
// CircleLevel/皮肤镜像真实结构 (CircleSkin
// 的 id 与 visible 默认与真实皮肤一致),
// 真实资源核对走 tools/check_skin_view.mjs
// circle=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables } from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  circleSkinData, circleListItemsFor,
  applyCircleSkinData, circleSkinSignature,
  circleAttrValue,
} from "../src/circle_skin_data.mjs";

// 真实表形: CircleLevel[level]{levellimit,
// openday,costlevel,item1 绑金/item2/item3
// 物品或 [],attrs type5/76/77/75} level0-18。
// 合成缩到 0-2 + 满转行验各分支。
const attrs = (hp, lo, hi, dmg) => [
  { type: 5, value: hp }, { type: 76, value: lo },
  { type: 77, value: hi }, { type: 75, value: dmg }];
const tables = new ConfigTables({
  CircleLevel: {
    0: { level: 0, levellimit: 50, openday: 1,
      costlevel: 0, item1: [], item2: [], item3: [],
      attrs: attrs(0, 0, 0, 0) },
    1: { level: 1, levellimit: 50, openday: 1,
      costlevel: 2,
      item1: { type: 2, id: 2, count: 120000 },
      item2: [], item3: { type: 0, id: 851, count: 2 },
      attrs: attrs(100, 1, 3, 100) },
    2: { level: 2, levellimit: 55, openday: 1,
      costlevel: 4,
      item1: { type: 2, id: 2, count: 240000 },
      item2: { type: 0, id: 911, count: 3 },
      item3: [], attrs: attrs(200, 3, 7, 200) },
  },
  StdItems: {
    851: { id: 851, name: "魂火[一转]", icon: 13360 },
    911: { id: 911, name: "曜石[二转]", icon: 13379 },
  },
  NumericalIcon: { 2: { name: "绑定金币", icon: 13009 } },
});
const balance = (map) => (type, id) =>
  map[`${type}:${id}`] ?? null;

test("转生数据: 属性行/条件/消耗/红点", () => {
  const data = circleSkinData({
    tables, circle: 0, level: 80, sectionOpenDay: 10,
    balanceFor: balance({ "2:2": 200000, "0:851": 5 }) });
  assert.equal(data.loaded, true);
  assert.equal(data.circleText, "当前转生等级：0转");
  assert.equal(data.isMax, false);
  // 77 上限型整行不入列, 余 3 行
  assert.equal(data.items.length, 3);
  const byType = Object.fromEntries(
    data.items.map((i) => [i.type, i]));
  assert.equal(byType[5].desc1, "体力上限：+0");
  assert.equal(byType[5].desc2, "+100");
  assert.equal(byType[76].desc1, "攻魔道：0-0");
  assert.equal(byType[76].desc2, "1-3");
  assert.equal(byType[75].desc1, "伤害加成：0%");
  assert.equal(byType[75].desc2, "1%");
  assert.equal(data.conditionVisible, true);
  assert.equal(data.maxVisible, false);
  assert.equal(data.levelText, "需要等级：50");
  assert.equal(data.levelSegments[1].color, "0xE0AE75");
  const [m1, m2, m3] = data.maters;
  assert.equal(m1.visible, true);
  assert.equal(m1.text, "消耗绑定金币：12万");
  assert.equal(m1.segments[1].color, "0xd1a977");
  // item2=[] 显但不赋文案 (怪癖)
  assert.equal(m2.visible, true);
  assert.equal(m2.text, null);
  assert.equal(m2.missingName, true);
  assert.equal(m3.visible, true);
  assert.equal(m3.text, "消耗   ：5/2");
  assert.equal(m3.iconSource, "13360");
  assert.equal(data.reduceText,
    "转生成功后等级下降 2 级");
  assert.equal(data.redVisible, true);
  assert.equal(data.repairText, "获得修为");
  assert.equal(data.repairVisible, false);
});

test("转生数据: 条件不满足/未知/满转", () => {
  const poor = circleSkinData({
    tables, circle: 1, level: 40, sectionOpenDay: 0,
    balanceFor: balance({ "2:2": 100, "0:911": 1 }) });
  assert.equal(poor.levelSegments[1].color, "0xe50000");
  assert.equal(poor.maters[0].segments[1].color,
    "0xe50000");
  assert.equal(poor.maters[1].text, "消耗   ：1/3");
  // item3=[] 隐 (与 mater2 不对称)
  assert.equal(poor.maters[2].visible, false);
  assert.equal(poor.redVisible, false);
  assert.equal(poor.redUnknown, 0);
  const unknown = circleSkinData({
    tables, circle: 1 });
  assert.equal(unknown.levelText, null);
  assert.equal(unknown.maters[0].text,
    "消耗绑定金币：24万");
  assert.equal(unknown.maters[0].segments[1].color,
    null);
  // 含持有数文案不赋, 图标照赋
  assert.equal(unknown.maters[1].text, null);
  assert.equal(unknown.maters[1].iconSource, "13379");
  assert.equal(unknown.balanceUnknown, 2);
  assert.equal(unknown.redVisible, false);
  assert.equal(unknown.redUnknown, 1);
  const max = circleSkinData({
    tables, circle: 2, level: 80 });
  assert.equal(max.isMax, true);
  assert.equal(max.conditionVisible, false);
  assert.equal(max.maxVisible, true);
  assert.equal(max.maxText, "转生已达最大等级");
  assert.equal(max.items.length, 3);
  assert.ok(max.items.every((i) => i.desc2 === null
    && i.nextText === "" && i.arrowVisible === false));
  assert.equal(max.redVisible, false);
});

test("转生数据: getAttrValue 各型/未喂不冒充", () => {
  assert.equal(circleAttrValue(11, { 11: 5 }), null);
  assert.equal(circleAttrValue(9, { 9: 1, 11: 5 }, true),
    "物攻：1-5");
  assert.equal(circleAttrValue(70, { 70: 250 }), "2.5%");
  assert.equal(circleAttrValue(70, {}, true),
    "切割：0%");
  assert.equal(circleAttrValue(45, { 45: 3 }, true),
    "幸运：+3");
  assert.equal(circleAttrValue(999, { 999: 1 }, true),
    "undefined：+1");
  const empty = circleSkinData({ tables });
  assert.equal(empty.loaded, false);
  assert.equal(empty.circleText, null);
  assert.equal(empty.items.length, 0);
  assert.equal(empty.redVisible, false);
  const missing = circleSkinData({ tables, circle: 9 });
  assert.equal(missing.circleText, "当前转生等级：9转");
  assert.equal(missing.missingConf, 1);
  assert.equal(missing.loaded, false);
  assert.notEqual(circleSkinSignature(empty), "none");
  assert.equal(circleSkinSignature(null), "none");
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="CircleSkin" width="386" height="536"
  xmlns:e="http://ns.egret.com/eui">
 <e:Group id="reinGroup" width="377" height="418">
  <e:Image source="transform_bg_png"/>
  <e:Label id="txt_circle" text="" x="74.5" y="8"
    size="20" width="220"/>
  <e:Label id="txt_get_repair" text="" x="270"
    y="458" size="16" visible="false"/>
 </e:Group>
 <e:Group id="arrGroup" width="376" height="110"
   x="1" y="259">
  <e:List id="list" x="0" y="10">
   <e:layout><e:VerticalLayout gap="6"/></e:layout>
  </e:List>
 </e:Group>
 <e:Group id="conditionGroup" width="369"
   height="64" x="4" y="363">
  <e:Label id="txt_level" text="" size="18"
    width="150"/>
  <e:Label id="mater1" text="" size="18"/>
  <e:Group id="mater2" width="150" x="219.37" y="12">
   <e:Label id="txt_mater2" text="" size="18"
     width="150"/>
   <e:Image id="materImg2" width="24" height="24"
     x="34" source=""/>
  </e:Group>
  <e:Group id="mater3" x="219.37" y="39" width="150">
   <e:Label id="txt_mater3" text="" size="18"
     width="150"/>
   <e:Image id="materImg3" width="24" height="24"
     x="34" source=""/>
  </e:Group>
  <e:Label id="txt_reduceLv" text="" size="18"/>
 </e:Group>
 <e:Button id="btnCircle" label="转生" y="473"
   skinName="Btn30Skin"/>
 <e:Label id="txt_max_lev" text="" y="379"
   size="22" width="296"/>
 <e:Label id="txt_get" text="" x="297" y="496"
   size="18"/>
 <e:Image id="red" source="common_hongdian"
   x="235" y="471" visible="false"/>
</e:Skin>`;
const ITEM_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="RoleCircleAttrItemSkin" width="352"
  height="21" xmlns:e="http://ns.egret.com/eui">
 <e:Label id="txt_cur" text="" x="28" y="2"
   size="18" width="200"/>
 <e:Label id="txt_next" text="" x="264" y="2"
   size="18" width="80"/>
 <e:Image id="arrow" width="20" height="20" x="226"
   source="com_jiantoux2"/>
</e:Skin>`;

test("转生赋值: 清单属性项/条件组/红点", () => {
  const data = circleSkinData({
    tables, circle: 0, level: 80, sectionOpenDay: 10,
    balanceFor: balance({ "2:2": 200000, "0:851": 5 }) });
  const list = buildDrawList(parseExmlSkin(SKIN), {
    skinFor: (name) => name === "RoleCircleAttrItemSkin"
      ? parseExmlSkin(ITEM_SKIN) : null,
    listItemsFor: circleListItemsFor(data),
  });
  const stats = applyCircleSkinData(list, data);
  assert.equal(stats.attrItems, 3);
  assert.equal(stats.materItems, 3);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("txt_circle").runtimeData.text,
    "当前转生等级：0转");
  assert.equal(byId("txt_get_repair").runtimeData.text,
    "获得修为");
  assert.equal(byId("txt_get_repair").visible, false);
  assert.equal(byId("conditionGroup").visible, true);
  assert.equal(byId("txt_max_lev").visible, false);
  assert.equal(byId("mater2").visible, true);
  assert.equal(byId("red").visible, true);
  assert.equal(byId("txt_get").runtimeData.unassigned,
    true);
  const nextTexts = list.items
    .filter((i) => i.id === "txt_next")
    .map((i) => i.runtimeData.text);
  assert.deepEqual(new Set(nextTexts),
    new Set(["+100", "1-3", "1%"]));
  const arrows = list.items.filter(
    (i) => i.id === "arrow");
  assert.ok(arrows.every((a) => a.visible));
});

test("转生赋值: 未加载保持皮肤默认/满转隐条件", () => {
  const empty = circleSkinData({ tables });
  const list = buildDrawList(parseExmlSkin(SKIN), {
    skinFor: (name) => name === "RoleCircleAttrItemSkin"
      ? parseExmlSkin(ITEM_SKIN) : null,
    listItemsFor: circleListItemsFor(empty),
  });
  const stats = applyCircleSkinData(list, empty);
  assert.equal(stats.attrItems, 0);
  assert.equal(stats.materItems, 0);
  const title = list.items.find(
    (i) => i.id === "txt_circle");
  assert.equal(title.runtimeData?.text, undefined);
  const max = circleSkinData({ tables, circle: 2 });
  const list2 = buildDrawList(parseExmlSkin(SKIN), {
    skinFor: (name) => name === "RoleCircleAttrItemSkin"
      ? parseExmlSkin(ITEM_SKIN) : null,
    listItemsFor: circleListItemsFor(max),
  });
  applyCircleSkinData(list2, max);
  const byId = (id) => list2.items.find(
    (i) => i.id === id);
  assert.equal(byId("conditionGroup").visible, false);
  assert.equal(byId("txt_max_lev").visible, true);
  assert.equal(byId("txt_max_lev").runtimeData.text,
    "转生已达最大等级");
  const arrows = list2.items.filter(
    (i) => i.id === "arrow");
  assert.ok(arrows.every((a) => !a.visible));
});
