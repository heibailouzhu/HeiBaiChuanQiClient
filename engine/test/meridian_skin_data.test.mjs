// 经脉面板 1:1 数据赋值测试: 合成
// MeridiansConfig/皮肤镜像真实结构
// (MeridiansViewSkin 的 id 与 visible 默认
// 与真实皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs
// meridian=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables } from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  meridianSkinData, meridianListItemsFor,
  applyMeridianSkinData, meridianSkinSignature,
  meridianAttrLine, meridianLevelDigits,
} from "../src/meridian_skin_data.mjs";

// 真实表形: MeridiansConfig[level]{circle,
// cost[{type0,id1015,count}],attrs type
// 47/141/5/76/77} level0-100, limit=100。
// 合成缩到 0/9/10/100 验各分支。
const attrs = (a, b, c, lo, hi) => [
  { type: 47, value: a }, { type: 141, value: b },
  { type: 5, value: c }, { type: 76, value: lo },
  { type: 77, value: hi }];
const row = (level, circle, count, at) => ({
  level, circle, levellimit: 1, serveropenday: 1,
  ...(count == null ? {}
    : { cost: [{ type: 0, id: 1015, count }] }),
  attrs: at });
const tables = new ConfigTables({
  MeridiansConfig: {
    0: row(0, 5, null, attrs(0, 0, 0, 0, 0)),
    1: row(1, 5, 2, attrs(1, 0, 10, 0, 0)),
    9: row(9, 6, 6, attrs(9, 300, 90, 0, 2)),
    10: row(10, 6, 6, attrs(10, 600, 100, 0, 2)),
    99: row(99, 7, 300, attrs(99, 5700, 990, 11, 20)),
    100: row(100, 7, 300, attrs(100, 6000, 1000, 11, 20)),
  },
  MeridiansSetConfig: {
    limit: 100, equipOpen: { openDay: 8 },
    equipOpenBS: { openDay: 8 } },
  StdItems: {
    1015: { id: 1015, name: "内功丹", icon: 13480 } },
});
const balance = (map) => (type, id) =>
  map[`${type}:${id}`] ?? null;

test("经脉数据: 穴位/连线/数字/属性/条件/红点", () => {
  const data = meridianSkinData({
    tables, level: 9, circle: 6, sectionOpenDay: 10,
    balanceFor: balance({ "0:1015": 10 }) });
  assert.equal(data.loaded, true);
  assert.equal(data.isMax, false);
  assert.equal(data.breakthrough, true);
  assert.equal(data.btnLabel, "突破");
  // r=9: 连线 r>o+1 点亮前 8 条
  assert.deepEqual(data.lines, [
    ...Array(8).fill("Meridians_xian_1"),
    "Meridians_xian_2"]);
  assert.deepEqual(data.points.map((p) => p.lit),
    [...Array(9).fill(true), false]);
  assert.deepEqual(data.digits.map((d) => d.digit),
    ["9", "ji"]);
  // 76 下限型过滤, 余 4 行; 当前带名/下一无名
  assert.deepEqual(data.curItems.map((i) => i.text), [
    "生命回复：+9", "药品回复率：+3%",
    "体力上限：+90", "攻魔道：0 - 2"]);
  assert.deepEqual(data.nextItems.map((i) => i.text), [
    "10", "6%", "100", "0 - 2"]);
  assert.equal(data.levelText, "需要转生：6");
  assert.equal(data.levelSegments[1].color, "0x28ee01");
  assert.equal(data.cost.text, "10/6");
  assert.equal(data.cost.iconSource, "13480");
  assert.equal(data.cost.itemId, 1015);
  assert.equal(data.getRepairText, "获取道具");
  assert.equal(data.getRepairVisible, false);
  assert.equal(data.redVisible, true);
  // 内功页签: 开服 10>=8 两页签, 选中末项宝石
  assert.deepEqual(data.ngTabs.map((t) => t.type),
    ["equipOpen", "equipOpenBS"]);
  assert.equal(data.ngSelectedIndex, 1);
  assert.equal(data.neiGongBtnVisible, true);
  assert.equal(data.neiGongGrpVisible, false);
  assert.equal(data.ngGemVisible, true);
  assert.equal(data.ngEquipVisible, false);
});

test("经脉数据: 条件不满足/未知/满级/未开服", () => {
  const poor = meridianSkinData({
    tables, level: 0, circle: 3, sectionOpenDay: 3,
    balanceFor: balance({ "0:1015": 1 }) });
  assert.equal(poor.btnLabel, "冲穴");
  assert.deepEqual(poor.points.map((p) => p.lit),
    Array(10).fill(false));
  assert.ok(poor.lines.every(
    (s) => s === "Meridians_xian_2"));
  assert.equal(poor.levelSegments[1].color, "0xe50000");
  assert.equal(poor.cost.text, "1/2");
  assert.equal(poor.cost.segments[0].color, "0xe50000");
  assert.equal(poor.getRepairVisible, true);
  assert.equal(poor.redVisible, false);
  assert.equal(poor.redUnknown, 0);
  // 开服 3<8 内功按钮隐/无页签
  assert.equal(poor.neiGongBtnVisible, false);
  assert.equal(poor.ngTabs.length, 0);
  const unknown = meridianSkinData({
    tables, level: 9 });
  assert.equal(unknown.levelText, "需要转生：6");
  assert.equal(unknown.levelSegments[1].color, null);
  assert.equal(unknown.cost.text, null);
  assert.equal(unknown.cost.iconSource, "13480");
  assert.equal(unknown.balanceUnknown, 1);
  assert.equal(unknown.redVisible, false);
  assert.equal(unknown.redUnknown, 1);
  assert.equal(unknown.ngUnknown, 1);
  assert.equal(unknown.neiGongBtnVisible, false);
  const max = meridianSkinData({
    tables, level: 100, circle: 7,
    sectionOpenDay: 10,
    balanceFor: balance({ "0:1015": 0 }) });
  assert.equal(max.isMax, true);
  assert.equal(max.btnVisible, false);
  assert.equal(max.levelText, "");
  assert.equal(max.maxTipsText, "内功已达最大等级");
  assert.equal(max.maxTipsVisible, true);
  assert.equal(max.costTipsVisible, false);
  assert.equal(max.nextListVisible, false);
  assert.equal(max.curListX, 110);
  assert.equal(max.nextItems.length, 0);
  assert.equal(max.curItems.length, 4);
  // 满级 r=0 十点全亮 (怪癖公式)
  assert.ok(max.points.every((p) => p.lit));
  assert.deepEqual(max.digits.map((d) => d.digit),
    ["1", "11", "ji"]);
  assert.equal(max.redVisible, false);
});

test("经脉数据: 属性文案各型/拆字/未喂不冒充", () => {
  const all = attrs(1, 2, 3, 4, 5);
  assert.equal(meridianAttrLine(all[3], all, false), "");
  assert.equal(meridianAttrLine(all[4], all, true),
    "4 - 5");
  assert.equal(meridianAttrLine(
    { type: 70, value: 250 }, [], false), "切割：+2.5%");
  assert.equal(meridianAttrLine(
    { type: 70, value: 250 }, [], true), "2.5%");
  // 64 只在当前行百分比表, 下一级出原值
  assert.equal(meridianAttrLine(
    { type: 64, value: 250 }, [], false),
    "护身效果：+2.5%");
  assert.equal(meridianAttrLine(
    { type: 64, value: 250 }, [], true), "250");
  assert.equal(meridianAttrLine(
    { type: 999, value: 1 }, [], false), "null：+1");
  assert.equal(meridianAttrLine(
    { type: 67, value: 0 }, [], false),
    "麻痹时长：未激活");
  // value2 富文本标记平文赋值怪癖照录
  assert.equal(meridianAttrLine(
    { type: 5, value: 10, value2: 2 }, [], false),
    "|C:0x2eb52d&T:体力上限：+10(2)|");
  const digits = (n) =>
    meridianLevelDigits(n).map((d) => d.digit);
  assert.deepEqual(digits(0), ["0", "ji"]);
  assert.deepEqual(digits(10), ["10", "ji"]);
  assert.deepEqual(digits(20), ["2", "10", "ji"]);
  assert.deepEqual(digits(101), ["1", "11", "0", "1", "ji"]);
  assert.deepEqual(digits(110),
    ["1", "11", "1", "10", "ji"]);
  const empty = meridianSkinData({ tables });
  assert.equal(empty.loaded, false);
  assert.equal(empty.btnLabel, null);
  assert.equal(empty.lines, null);
  assert.equal(empty.curItems.length, 0);
  assert.equal(empty.maxTipsText, "内功已达最大等级");
  const missing = meridianSkinData({
    tables, level: 50, circle: 7 });
  assert.equal(missing.missingConf, 2);
  assert.equal(missing.redUnknown, 1);
  assert.notEqual(meridianSkinSignature(empty), "none");
  assert.equal(meridianSkinSignature(null), "none");
});

const pointSkin = (i) => `
  <app:MeridiansItemView id="meridiansitemView${i}"
    skinName="MerdiansItemSkin" width="20" height="20"
    x="${i * 22}" y="30"/>`;
const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="MeridiansViewSkin" width="382"
  height="471" xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
 <e:Group name="group_2" width="385" height="468">
  <e:Group width="377">
   <e:Group name="reinGroup" width="377" height="418">
    <e:Image id="bg0" source="Meridians_bg"/>
    ${Array.from({ length: 9 }, (_, o) =>
      `<e:Image id="meridiansLine${o}"`
      + ` source="meridians_json.Meridians_xian_2"/>`)
      .join("")}
    ${Array.from({ length: 10 }, (_, i) => pointSkin(i))
      .join("")}
    <app:MeridiansLevelView id="meridiansShowLevel"
      skinName="MeridiansLevelSkin" x="320" y="25"/>
    <e:Group id="roleGP" width="18" height="22"/>
    <e:Group id="tipsGP" width="18" height="22"/>
   </e:Group>
   <e:Group name="arrGroup" width="376" height="60"
     x="1" y="290">
    <e:List id="gCurList" name="list" x="0" y="5">
     <e:layout><e:VerticalLayout gap="0"/></e:layout>
    </e:List>
    <e:List id="gNextList" name="list" x="226" y="5">
     <e:layout><e:VerticalLayout gap="0"/></e:layout>
    </e:List>
   </e:Group>
   <e:Group id="conditionGroup" width="369" x="4"
     y="393" height="48">
    <e:Label id="txt_level" text="" size="18"/>
    <e:Label id="costTipsLabel" text="消耗："
      size="18"/>
    <e:Label id="maxTipsLabel" text="消耗：" size="18"
      visible="false"/>
    <e:Image id="materImg" width="24" height="24"
      source=""/>
    <e:Label id="costLabel" text="" size="18"/>
    <e:Label id="txt_get_repair" text="" size="16"/>
   </e:Group>
   <e:Button id="btnUp" name="btnCircle" label="冲穴"
     x="249" y="395" skinName="Btn30Skin"/>
   <app:RedDotControl id="redDotMeridians" width="20"
     height="20" x="344" y="395"/>
   <e:Button id="neiGongBtn" label="" x="40" y="40"
     skinName="Btn0Skin" icon="btn_ngbs"/>
   <e:Group id="neiGongGrp" width="309" height="234"
     y="81" x="35" visible="false">
    <e:TabBar id="ngEquiTabBar"
      itemRendererSkinName="NGEquipTabSkin" x="-32" y="10">
     <e:layout><e:VerticalLayout gap="-11"/></e:layout>
    </e:TabBar>
    <app:NGEquipView id="ngEquipView"
      skinName="NGEquipViewSkin"/>
    <app:NGEquipView id="ngGemstoneView"
      skinName="NGEquipViewSkin"/>
   </e:Group>
  </e:Group>
 </e:Group>
</e:Skin>`;
const ITEM_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="MerdiansItemSkin" currentState="dark"
  width="60" height="60"
  xmlns:e="http://ns.egret.com/eui"
  states="open,select,dark">
 <e:Image id="bg" width="18" height="18"
   source="meridians_json.Meridians_dian_1"
   visible.open="false" visible.select="false"/>
 <e:Image id="item" source="meridians_json.Meridians_dian_2"
   visible.open="false" visible.dark="false"
   visible.select="false"/>
 <e:Group id="effGp" width="18" height="18"/>
 <e:Group id="effGp0" width="18" height="18"/>
</e:Skin>`;
const LEVEL_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="MeridiansLevelSkin" width="33"
  xmlns:e="http://ns.egret.com/eui">
 <e:Group>
  <e:Image source="Meridians_jie_bg1"/>
  <e:List id="imgList"
    itemRendererSkinName="MerdiansLevelItemSkin">
   <e:layout><e:VerticalLayout gap="0"/></e:layout>
  </e:List>
 </e:Group>
</e:Skin>`;
const LEVEL_ITEM_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="MerdiansLevelItemSkin" width="24"
  height="24" xmlns:e="http://ns.egret.com/eui">
 <e:Image id="img" source="Meridians_jie_0"/>
</e:Skin>`;
const CUR_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="MeridiansAttrItemCurSkin" height="21"
  xmlns:e="http://ns.egret.com/eui">
 <e:Label id="txt_cur" text="" x="28" y="2" size="18"
   width="200"/>
</e:Skin>`;
const NEXT_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="MeridiansAttrItemNextSkin" height="21"
  xmlns:e="http://ns.egret.com/eui">
 <e:Label id="txt_next" text="" x="52" y="2" size="18"
   width="80"/>
 <e:Image id="arrow" width="20" height="20"
   source="com_jiantoux2"/>
</e:Skin>`;
const TAB_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="NGEquipTabSkin" states="up,down"
  width="32" height="90"
  xmlns:e="http://ns.egret.com/eui">
 <e:Image id="txtIcon1" source="tab_ngzbt01"
   visible.up="false"/>
 <e:Image id="txtIcon2" source="tab_ngzbt02"
   visible.down="false"/>
</e:Skin>`;
const NG_VIEW_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="NGEquipViewSkin" width="309" height="234"
  xmlns:e="http://ns.egret.com/eui">
 <e:Image id="imgTitle" source=""/>
</e:Skin>`;
const RED_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="RedDotSkin"
  xmlns:e="http://ns.egret.com/eui">
 <e:Image id="img" source="common_hongdian"/>
</e:Skin>`;
const BTN_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="Btn30Skin" width="110" height="46"
  xmlns:e="http://ns.egret.com/eui">
 <e:Label id="labelDisplay" text=""/>
</e:Skin>`;
const SKINS = {
  MerdiansItemSkin: ITEM_SKIN,
  MeridiansLevelSkin: LEVEL_SKIN,
  MerdiansLevelItemSkin: LEVEL_ITEM_SKIN,
  MeridiansAttrItemCurSkin: CUR_SKIN,
  MeridiansAttrItemNextSkin: NEXT_SKIN,
  NGEquipTabSkin: TAB_SKIN,
  NGEquipViewSkin: NG_VIEW_SKIN,
  RedDotSkin: RED_SKIN,
  Btn30Skin: BTN_SKIN,
};
const build = (data) => buildDrawList(
  parseExmlSkin(SKIN), {
    skinFor: (name) => SKINS[name]
      ? parseExmlSkin(SKINS[name]) : null,
    listItemsFor: meridianListItemsFor(data),
  });

test("经脉赋值: 清单穴位/属性/条件/红点/页签", () => {
  const data = meridianSkinData({
    tables, level: 9, circle: 6, sectionOpenDay: 10,
    balanceFor: balance({ "0:1015": 10 }) });
  const list = build(data);
  const stats = applyMeridianSkinData(list, data);
  assert.equal(stats.attrCurItems, 4);
  assert.equal(stats.attrNextItems, 4);
  assert.equal(stats.digitItems, 2);
  assert.equal(stats.pointItems, 10);
  assert.equal(stats.lineItems, 9);
  assert.equal(stats.tabItems, 2);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("txt_level").runtimeData.text,
    "需要转生：6");
  assert.equal(byId("costLabel").runtimeData.text,
    "10/6");
  assert.equal(byId("materImg").runtimeData.itemID, 1015);
  assert.equal(byId("maxTipsLabel").runtimeData.text,
    "内功已达最大等级");
  assert.equal(byId("maxTipsLabel").visible, false);
  assert.equal(byId("redDotMeridians").visible, true);
  assert.equal(byId("neiGongBtn").visible, true);
  assert.equal(byId("neiGongGrp").visible, false);
  assert.equal(byId("ngGemstoneView").visible, true);
  assert.equal(byId("ngEquipView").visible, false);
  const litItems = list.items.filter(
    (i) => i.id === "item" && i.visible);
  assert.equal(litItems.length, 9);
  const nextTexts = list.items
    .filter((i) => i.id === "txt_next")
    .map((i) => i.runtimeData.text);
  assert.deepEqual(nextTexts, ["10", "6%", "100", "0 - 2"]);
  const arrows = list.items.filter(
    (i) => i.id === "arrow");
  assert.ok(arrows.every((a) => a.visible));
});

test("经脉赋值: 未加载保持皮肤默认/满级右移隐条件", () => {
  const empty = meridianSkinData({ tables });
  const list = build(empty);
  const stats = applyMeridianSkinData(list, empty);
  assert.equal(stats.attrCurItems, 0);
  assert.equal(stats.pointItems, 0);
  const title = list.items.find(
    (i) => i.id === "txt_level");
  assert.equal(title.runtimeData?.text, undefined);
  const max = meridianSkinData({
    tables, level: 100, circle: 7,
    sectionOpenDay: 10 });
  const list2 = build(max);
  const curBefore = list2.items.find(
    (i) => i.id === "gCurList").rect.x;
  applyMeridianSkinData(list2, max);
  const byId = (id) => list2.items.find(
    (i) => i.id === id);
  assert.equal(byId("gCurList").rect.x, curBefore + 110);
  assert.equal(byId("gNextList").visible, false);
  assert.equal(byId("btnUp").visible, false);
  assert.equal(byId("maxTipsLabel").visible, true);
  assert.equal(byId("costTipsLabel").visible, false);
  assert.equal(byId("materImg").visible, false);
  assert.equal(byId("redDotMeridians").visible, false);
  const litItems = list2.items.filter(
    (i) => i.id === "item" && i.visible);
  assert.equal(litItems.length, 10);
});
