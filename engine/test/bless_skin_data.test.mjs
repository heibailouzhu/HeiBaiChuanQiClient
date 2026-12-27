// 祝福面板 1:1 数据赋值测试: 合成
// BlessStore/配置/皮肤镜像真实结构
// (BlessSkin 的 id 与 visible 默认与真实
// 皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs
// bless=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { BlessStore } from "../src/bless.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  blessSkinData, blessListItemsFor,
  applyBlessSkinData, blessSkinSignature,
} from "../src/bless_skin_data.mjs";

// 真实表形: BlessConfig[level]{level,
// needBlessValue,blessdown,attrs[{type:45,
// value:level}]} level0-20; 常量 blessone1/
// blessten10/itemid269。合成缩到 0-3 与
// 11/21 验月亮/太阳档 (need 单调)。
const row = (level, need, down) => ({
  level, needBlessValue: need, blessdown: down,
  attrs: [{ type: 45, value: level }] });
const tables = new ConfigTables({
  BlessConfig: {
    0: row(0, 0, 0), 1: row(1, 8, 0),
    2: row(2, 38, 0), 3: row(3, 98, 5),
    11: row(11, 1688, 100),
    21: row(21, 9999, 1088),
  },
  BlesseConstConfig: { blessone: 1, blessten: 10,
    itemid: 269, openlv: 0 },
  StdItems: { 269: { id: 269, name: "祝福油",
    icon: 13003 } },
});
function storeFor() {
  const store = new BlessStore();
  store.setConfProviders({
    blessRows: () => tables.blessConfRows(),
    blessConst: () => tables.blessConstConfig(),
  });
  return store;
}

test("祝福数据: 星级/进度/星图/属性配对/消耗/红点", () => {
  const data = blessSkinData({
    store: storeFor(), tables, blessValue: 58,
    itemCount: 3, vipLevel: 0, circle: 6 });
  assert.equal(data.loaded, true);
  assert.equal(data.level, 2);
  assert.equal(data.starText, "祝福星级:2");
  assert.equal(data.blessingText, "祝福值:58/98");
  // floor(100*(58-38)/(98-38))=33
  assert.equal(data.progressPct, 33);
  assert.equal(data.maskEndDeg, 360 * (0.75 - 0.33));
  assert.equal(data.descVisible, false);
  assert.equal(data.descText, "每天0点自动回收0祝福值");
  assert.deepEqual(data.stars.slice(0, 3),
    ["blessing_xingxing1", "blessing_xingxing1",
     "blessing_xingxing"]);
  assert.equal(data.items.length, 2);
  assert.equal(data.items[0].curText, "当前");
  // 标题行 desc2 无冒号: 只剩名段
  assert.equal(data.items[0].nextText, "下一级");
  assert.equal(data.items[1].curText, "幸运：+2");
  assert.deepEqual(data.items[1].nextSegments, [
    { text: "幸运：", color: "0xf0c896" },
    { text: " +3", color: "0x28ee01" }]);
  assert.equal(data.items[1].arrowVisible, false);
  assert.equal(data.consume.text, "消耗:     3/1");
  assert.equal(data.consume.segments[1].color,
    "0x28ee01");
  assert.equal(data.btnBless1Label, "祝 福");
  assert.equal(data.btnBless0Label, "自动祝福");
  // 转生6>5 可自动, 油3>=1 双红点
  assert.equal(data.canAuto, true);
  assert.equal(data.btnBless0Gray, false);
  assert.equal(data.redDot1Visible, true);
  assert.equal(data.redDot0Visible, true);
  assert.equal(data.redUnknown, 0);
});

test("祝福数据: 0星星图全空/满星/月亮太阳档", () => {
  const zero = blessSkinData({
    store: storeFor(), tables, blessValue: 0,
    itemCount: 0, vipLevel: 0, circle: 0 });
  assert.equal(zero.level, 0);
  assert.deepEqual(zero.stars, Array(10).fill(""));
  assert.equal(zero.progressPct, 0);
  assert.equal(zero.maskEndDeg, 270);
  assert.equal(zero.consume.segments[1].color,
    "0xe50000");
  assert.equal(zero.btnBless0Gray, true);
  assert.equal(zero.redDot1Visible, false);
  const moon = blessSkinData({
    store: storeFor(), tables, blessValue: 2000,
    itemCount: 9 });
  assert.equal(moon.level, 11);
  assert.equal(moon.stars[0], "blessing_yueliang1");
  assert.equal(moon.stars[1], "blessing_yueliang");
  assert.equal(moon.descVisible, true);
  assert.equal(moon.descText,
    "每天0点自动回收100祝福值");
  // VIP/转生未喂: 自动资格未知不置灰, 红点未知
  assert.equal(moon.canAuto, null);
  assert.equal(moon.btnBless0Gray, false);
  assert.equal(moon.redUnknown, 1);
  const max = blessSkinData({
    store: storeFor(), tables, blessValue: 99999,
    itemCount: 9, autoOn: true });
  assert.equal(max.level, 21);
  assert.equal(max.isMax, true);
  assert.equal(max.progressPct, 100);
  assert.equal(max.maskEndDeg, -90);
  assert.equal(max.blessingText, "祝福值:99999");
  assert.equal(max.stars[0], "blessing_taiyan1");
  assert.equal(max.stars[1], "blessing_taiyan");
  // 满星 attrsNext 空: desc2 全假
  assert.equal(max.items[1].nextText, "");
  assert.equal(max.btnBless0Label, "取 消");
  // 负值落满星怪癖
  const neg = blessSkinData({
    store: storeFor(), tables, blessValue: -5 });
  assert.equal(neg.level, 21);
});

test("祝福数据: 值未喂不冒充/签名", () => {
  const data = blessSkinData({
    store: storeFor(), tables });
  assert.equal(data.loaded, false);
  assert.equal(data.level, null);
  assert.equal(data.starText, null);
  assert.equal(data.stars, null);
  assert.equal(data.items.length, 0);
  assert.equal(data.consume, null);
  assert.equal(data.progressPct, null);
  assert.equal(data.redUnknown, 2);
  assert.notEqual(blessSkinSignature(data), "none");
  assert.equal(blessSkinSignature(null), "none");
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="BlessSkin" width="384" height="448"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
 <e:Group height="448" width="384">
  <e:Image source="blessing_bg_png"/>
  <e:Label id="txt_star" text="祝福星级：6" x="86.5"
    y="8" size="20" width="220"/>
  <e:Group id="group_star" height="23" y="271"
    horizontalCenter="0">
   ${'<e:Image source="blessing_xingxing"/>'.repeat(10)}
   <e:layout><e:HorizontalLayout gap="-2"/></e:layout>
  </e:Group>
  <e:Group id="arrGroup" width="376" height="87"
    y="307.5" horizontalCenter="0">
   <e:List name="list" y="15"
     itemRendererSkinName="BlessAttrItemSkin"
     width="372">
    <e:layout><e:VerticalLayout paddingLeft="38"
      gap="5"/></e:layout>
   </e:List>
  </e:Group>
  <e:Label id="txt_blessing" text="当前祝福值为58"
    y="228" size="18"/>
  <e:Label id="txt_desc" text="每天0带你" y="255"
    size="16" width="300"/>
  <e:Group id="group_consume1" x="8" y="378">
   <e:Label id="txt_consume1" text="消耗 10/10"
     x="5" y="15" size="18"/>
   <e:Image id="icon_1" width="40" height="40"
     x="38" y="3" source="13003"/>
  </e:Group>
  <e:Button id="btn_bless1" label="祝 福" x="140"
    y="394" width="113" height="46">
   <e:skinName><e:Skin states="up,down,disabled">
    <e:Label id="labelDisplay" size="20"/>
   </e:Skin></e:skinName>
  </e:Button>
  <e:Button id="btn_bless0" label="祝 福" x="262"
    y="394" width="113" height="46">
   <e:skinName><e:Skin states="up,down,disabled">
    <e:Label id="labelDisplay" size="20"/>
   </e:Skin></e:skinName>
  </e:Button>
  <e:Label id="txt_get" text="" x="13" y="421"
    size="18"/>
  <app:RedDotControl id="redDot1" width="20"
    height="20" x="240" y="393" visible="false"/>
  <app:RedDotControl id="redDot0" width="20"
    height="20" x="362" y="393" visible="false"/>
  <e:Group id="mcGrp" x="193" y="173"/>
  <e:Image id="arrowImg" x="181.5" y="196"
    source="blessing_jdt1" visible="false"/>
 </e:Group>
 <e:ProgressBar id="starPro" x="146" y="123"
   skinName="BlessProgressBarSkin" value="70"
   visible="false"/>
</e:Skin>`;
const ITEM_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="BlessAttrItemSkin" width="384"
  height="23" xmlns:e="http://ns.egret.com/eui">
 <e:Label id="txt_cur" text="需要祝福值" y="3"
   size="16" width="180" left="0"/>
 <e:Label id="txt_next" text="需要祝福值" y="3"
   size="16" width="180" right="0"/>
 <e:Image id="arrow" width="20" height="20" x="180"
   source="com_jiantoux2" visible="false"/>
</e:Skin>`;

test("祝福赋值: 清单星图/属性项/进度环合成", () => {
  const data = blessSkinData({
    store: storeFor(), tables, blessValue: 58,
    itemCount: 3, circle: 6 });
  const skin = parseExmlSkin(SKIN);
  const itemSkin = parseExmlSkin(ITEM_SKIN);
  const list = buildDrawList(skin, {
    skinFor: (name) =>
      name === "BlessAttrItemSkin" ? itemSkin : null,
    listItemsFor: blessListItemsFor(data),
  });
  const stats = applyBlessSkinData(list, data);
  assert.equal(stats.attrItems, 2);
  assert.equal(stats.starItems, 10);
  assert.equal(stats.synthImages, 2);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("txt_star").runtimeData.text,
    "祝福星级:2");
  assert.equal(byId("txt_blessing").runtimeData.text,
    "祝福值:58/98");
  assert.equal(byId("txt_desc").visible, false);
  assert.equal(byId("redDot1").visible, true);
  assert.equal(byId("txt_get").visible, false);
  assert.equal(byId("icon_1").runtimeData.unassigned,
    true);
  assert.equal(byId("starPro").runtimeData.unassigned,
    true);
  const bar = byId("bar");
  assert.equal(bar.runtimeData.source, "blessing_jdt");
  assert.equal(bar.transform.scaleX, -1);
  assert.equal(byId("barGroup").runtimeData
    .progressPct, 33);
  const nextLabels = list.items.filter(
    (i) => i.id === "txt_next");
  assert.equal(nextLabels[1].runtimeData.text,
    "幸运： +3");
  const arrows = list.items.filter(
    (i) => i.id === "arrow");
  assert.ok(arrows.every((a) => !a.visible));
});

test("祝福赋值: 未加载保持皮肤默认无合成", () => {
  const data = blessSkinData({
    store: storeFor(), tables });
  const list = buildDrawList(parseExmlSkin(SKIN), {
    skinFor: () => parseExmlSkin(ITEM_SKIN),
    listItemsFor: blessListItemsFor(data),
  });
  const stats = applyBlessSkinData(list, data);
  assert.equal(stats.attrItems, 0);
  assert.equal(stats.starItems, 0);
  assert.equal(stats.synthImages, 0);
  const star = list.items.find(
    (i) => i.id === "txt_star");
  assert.equal(star.runtimeData?.text, undefined);
});
