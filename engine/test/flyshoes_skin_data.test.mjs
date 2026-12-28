// 飞鞋面板 1:1 数据赋值测试:
// 合成 FlyTable/FlyLevel (hidden
// 页签/显示与解锁两道门槛/缺行/
// cost 不一致) + 页签下标错位 +
// 皮肤镜像真实结构 (FlyShoesSkin/
// TradeLineTabSkin/FlyShoesList-
// ItemSkin/Btn15Skin 的 id 与默认
// 与真实皮肤一致), 真实资源核对
// 走 tools/check_skin_view.mjs
// flyshoes=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  flyShoesSkinData, flyShoesListItemsFor,
  applyFlyShoesSkinData,
  flyShoesSkinSignature,
  FLYSHOES_LABEL_OPEN,
  FLYSHOES_LABEL_LOCKED,
} from "../src/flyshoes_skin_data.mjs";

const tables = new ConfigTables({
  FlyTable: {
    1: { id: 1, name: "主城传送",
         cost: 1, map: [{ id: 3 },
           { id: 1 }, { id: 99 }] },
    2: { id: 2, name: "打宝练级",
         cost: 1, map: [{ id: 47 }] },
    5: { id: 5, name: "通用", cost: 1,
         hidden: 1, map: [{ id: 1 }] },
    6: { id: 6, name: "沙城传送",
         cost: 1, map: [{ id: 8 }] },
  },
  FlyLevel: {
    1: { id: 1, name: "比奇", cost: 1,
         level: 0, circle: 0, day: 0,
         openlevel: 0, opencircle: 0,
         openday: 0, yuanbao: 0 },
    3: { id: 3, name: "盟重", cost: 2,
         level: 0, circle: 0, day: 0,
         openlevel: 20, opencircle: 0,
         openday: 0, yuanbao: 0 },
    8: { id: 8, name: "沙巴克", cost: 1,
         level: 50, circle: 1, day: 3,
         openlevel: 50, opencircle: 1,
         openday: 3, yuanbao: 1 },
    47: { id: 47, name: "石墓", cost: 1,
          level: 30, circle: 0, day: 0,
          openlevel: 30, opencircle: 0,
          openday: 0, yuanbao: 0 },
  },
});

test("页签跳过 hidden + 旧下标错位怪癖", () => {
  const d = flyShoesSkinData({
    tables, selectedId: 6,
    level: 80, circle: 2,
    sectionOpenDay: 10,
    flyshoesCount: 5 });
  assert.deepEqual(d.tabs.map((t) => t.name),
    ["主城传送", "打宝练级", "沙城传送"]);
  assert.equal(d.hiddenTabs, 1);
  assert.equal(d.selectedTabIndex, 2);
  assert.equal(d.oldSelectedIndex, 5);
  assert.equal(d.indexMismatch, 1);
  assert.equal(d.tabs[2].state, "down");
  const d1 = flyShoesSkinData({
    tables, level: 80, circle: 2,
    sectionOpenDay: 10,
    flyshoesCount: 5 });
  assert.equal(d1.selectedId, 1); // 缺省 1
  assert.equal(d1.indexMismatch, 0);
});

test("目的地两道门槛/缺行/cost 不一致", () => {
  const d = flyShoesSkinData({
    tables, selectedId: 1,
    selectedFlyId: 3,
    level: 10, circle: 0,
    sectionOpenDay: 1,
    flyshoesCount: 7 });
  // map 顺序 3,1,99: 99 缺行计数
  assert.deepEqual(d.dests.map((x) => x.id),
    [3, 1]);
  assert.equal(d.missingLevel, 1);
  // 盟重 openlevel20 未解锁: 锁+灰字
  assert.equal(d.dests[0].isOpen, 0);
  assert.equal(d.dests[0].lockVisible, true);
  assert.equal(d.dests[0].labelColor,
    FLYSHOES_LABEL_LOCKED);
  assert.equal(d.dests[0].selectVisible,
    true);
  // 比奇已解锁: 无锁+亮字
  assert.equal(d.dests[1].isOpen, 1);
  assert.equal(d.dests[1].lockVisible,
    false);
  assert.equal(d.dests[1].labelColor,
    FLYSHOES_LABEL_OPEN);
  // 行 cost2 != 页签 cost1
  assert.equal(d.costMismatch, 1);
  assert.equal(d.countText, "当前飞鞋:7");
  assert.equal(d.consumeText,
    "传送一次消耗飞鞋:1");
});

test("显示门槛未达目的地不入列表", () => {
  const d = flyShoesSkinData({
    tables, selectedId: 2,
    level: 10, circle: 0,
    sectionOpenDay: 1,
    flyshoesCount: 0 });
  assert.equal(d.dests.length, 0);
  assert.equal(d.filteredOut, 1);
  const d2 = flyShoesSkinData({
    tables, selectedId: 2,
    level: 30, circle: 0,
    sectionOpenDay: 1,
    flyshoesCount: 0 });
  assert.equal(d2.dests.length, 1);
  assert.equal(d2.dests[0].isOpen, 1);
});

test("门槛/飞鞋数未知传 null 计数不猜", () => {
  const d = flyShoesSkinData({ tables });
  assert.equal(d.gateUnknown, 1);
  assert.equal(d.dests.length, 2);
  assert.equal(d.dests[0].isOpen, null);
  assert.equal(d.dests[0].lockVisible,
    null);
  assert.equal(d.dests[0].labelColor, null);
  assert.equal(d.countText, null);
  assert.equal(d.consumeText,
    "传送一次消耗飞鞋:1");
  assert.ok(d.unassigned >= 3);
});

test("无表/无页签行空态计数", () => {
  const d = flyShoesSkinData({});
  assert.deepEqual(d.tabs, []);
  assert.deepEqual(d.dests, []);
  assert.equal(d.confMissing.table, true);
  assert.equal(d.confMissing.level, true);
  assert.equal(d.consumeText, null);
  const d2 = flyShoesSkinData({
    tables, selectedId: 42,
    level: 80, circle: 2,
    sectionOpenDay: 10,
    flyshoesCount: 1 });
  assert.equal(d2.tableName, null);
  assert.deepEqual(d2.dests, []);
  assert.equal(d2.consumeText, null);
  assert.equal(d2.selectedTabIndex, -1);
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="FlyShoesSkin" width="419"
  height="469" xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <e:Group width="419" height="460">
    <app:UIViewFrame id="dragDropUI" x="-3"
      y="1" skinName="ViewBgWin4Skin"/>
    <e:Group id="btn_list" height="378"
      x="18" y="55">
      <e:List name="list" scaleX="0.9"
        scaleY="0.9"
        itemRendererSkinName="TradeLineTabSkin"
        x="4" y="2">
        <e:layout><e:VerticalLayout gap="-3"/>
        </e:layout>
      </e:List>
    </e:Group>
    <e:Group id="list" width="228"
      height="322" x="172" y="59">
      <e:List name="list"
        itemRendererSkinName="FlyShoesListItemSkin">
        <e:layout><e:TileLayout
          requestedColumnCount="2"
          horizontalGap="11" verticalGap="5"/>
        </e:layout>
      </e:List>
    </e:Group>
    <e:Label id="txt_count" text="" x="169"
      y="396" width="150" height="20"
      size="19" textColor="0xf0c896"/>
    <e:Label id="txt_consume" text="" x="169"
      y="420" width="200" height="20"
      size="19" textColor="0xf0c896"/>
  </e:Group>
  <app:RuleTipsButton id="ruleBtn"
    label="Button" x="20" y="415"
    ruleId="73"/>
</e:Skin>`;
const TAB_SKIN = `<?xml version="1.0"?>
<e:Skin class="TradeLineTabSkin"
  xmlns:e="http://ns.egret.com/eui"
  states="up,down">
  <e:Image horizontalCenter="0"
    verticalCenter="0" source="tab_01_2"/>
  <e:Image horizontalCenter="0"
    verticalCenter="0" visible.up="false"
    source="tab_01_1"/>
  <e:Label id="label" text="基  础"
    textColor="0xF0C896" size="22"
    horizontalCenter="0" verticalCenter="0"/>
</e:Skin>`;
const ITEM_SKIN = `<?xml version="1.0"?>
<e:Skin class="FlyShoesListItemSkin"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <app:BtnItem id="btn_go" x="0" y="0"
    skinName="Btn15Skin"/>
</e:Skin>`;
const BTN_SKIN = `<?xml version="1.0"?>
<e:Skin class="Btn15Skin"
  xmlns:e="http://ns.egret.com/eui"
  states="up,down">
  <e:Image id="icon" source="btn_9"/>
  <e:Label id="labelDisplay" text="25级打宝"
    size="19" width="100"
    textColor="0xf0c896"/>
  <e:Image id="lock" source="common_lock"
    visible="false"/>
  <e:Image id="select" source="t_b_xuanfu"
    visible="false"/>
</e:Skin>`;
const skinFor = (name) => ({
  TradeLineTabSkin: parseExmlSkin(TAB_SKIN),
  FlyShoesListItemSkin:
    parseExmlSkin(ITEM_SKIN),
  Btn15Skin: parseExmlSkin(BTN_SKIN),
}[name] ?? null);

test("皮肤赋值: 页签/目的地/底文/标题", () => {
  const data = flyShoesSkinData({
    tables, selectedId: 1,
    selectedFlyId: 3,
    level: 10, circle: 0,
    sectionOpenDay: 1,
    flyshoesCount: 7 });
  const list = buildDrawList(
    parseExmlSkin(SKIN), {
      skinFor,
      listItemsFor:
        flyShoesListItemsFor(data) });
  const stats = applyFlyShoesSkinData(
    list, data);
  assert.equal(stats.tabItems, 3);
  assert.equal(stats.destItems, 2);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.filter(
    (i) => i.id === id);
  assert.equal(byId("txt_count")[0]
    .label.text, "当前飞鞋:7");
  assert.equal(byId("txt_consume")[0]
    .label.text, "传送一次消耗飞鞋:1");
  assert.equal(byId("dragDropUI")[0]
    .runtimeData.title, "飞鞋");
  assert.deepEqual(
    byId("label").map((i) => i.label.text),
    ["主城传送", "打宝练级", "沙城传送"]);
  assert.deepEqual(
    byId("labelDisplay")
      .map((i) => i.label.text),
    ["盟重", "比奇"]);
  assert.deepEqual(
    byId("lock").map((i) => i.visible),
    [true, false]);
  assert.deepEqual(
    byId("select").map((i) => i.visible),
    [true, false]);
});

test("签名随数据变化", () => {
  const a = flyShoesSkinData({
    tables, flyshoesCount: 1 });
  const b = flyShoesSkinData({
    tables, flyshoesCount: 2 });
  assert.notEqual(flyShoesSkinSignature(a),
    flyShoesSkinSignature(b));
  assert.equal(flyShoesSkinSignature(null),
    "none");
});
