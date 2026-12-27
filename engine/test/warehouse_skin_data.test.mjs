// 仓库面板 1:1 数据赋值测试: 合成 Store/皮肤镜像
// 真实结构 (WarehouseWinSkin/CommonTarBtnWinSkin3/
// CheckBox2 的 id 与 visible 默认与真实皮肤一致),
// 真实资源核对走 tools/check_skin_view.mjs
// warehouse=sample[0-4|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { WarehouseStore } from "../src/warehouse.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  warehouseSkinData, warehouseListItemsFor,
  applyWarehouseSkinData, warehouseSkinSignature,
  WAREHOUSE_GRID,
} from "../src/warehouse_skin_data.mjs";

// 真实表形 StdItems/WarehouseConfig (字段名同真实表)
const tables = new ConfigTables({
  StdItems: {
    1: { id: 1, name: "样本剑", icon: 10001, type: 1,
      showQuality: 5, packageType: 1, suggVocation: 1,
      iseffect: 3, itemEff: 7 },
    2: { id: 2, name: "样本药", icon: 10002, type: 0,
      packageType: 0 },
    3: { id: 3, name: "样本法杖", icon: 10003, type: 1,
      showQuality: 2, packageType: 1, suggVocation: 2 },
  },
  WarehouseConfig: {
    initial: 4,
    warehouses: [{ vip: 1, count: 4 }, { vip: 3, count: 84 }],
    viptips1: "升VIP扩仓库",
  },
});
const item = (wItemId, extra = {}) => ({
  series: wItemId * 10, wItemId, bagType: 1,
  btCount: 1, wStar: 0, topLine: "", ...extra });
const sampleStore = () => {
  const store = new WarehouseStore();
  store.loaded = true;
  store.pages = [
    [item(1, { wStar: 3, topLine: "极品" }),
     item(2, { btCount: 1500 }), item(999),
     item(3), item(2, { series: 25 })],
    [], [item(2, { series: 26 })],
  ];
  store.createGezi();
  return store;
};
const dataFor = (tabIndex, extra = {}) => warehouseSkinData({
  store: sampleStore(), tables, tabIndex,
  vipLv: 1, job: 1, ...extra });

test("页签/可用格: 缺省页签0, VIP格数与默认6怪癖", () => {
  const def = warehouseSkinData({
    store: sampleStore(), tables, vipLv: 1 });
  assert.equal(def.tabIndex, 0); // 旧 open 复位 0
  assert.deepEqual(def.tabs.map((t) => t.tabImg),
    ["cangku_tabt1_", "cangku_tabt2_", "cangku_tabt3_",
     "cangku_tabt4_", "cangku_tabt5_"]);
  assert.equal(def.haveGezi, 4); // vip1
  assert.equal(def.vipTip, "升VIP扩仓库");
  assert.equal(def.title, null); // 旧无 setTitle
  assert.equal(warehouseSkinData({ store: sampleStore(),
    tables, vipLv: 0 }).haveGezi, 6); // VIP0 无匹配默认6
  assert.equal(warehouseSkinData({ store: sampleStore(),
    tables, vipLv: 3 }).haveGezi, 84);
  assert.equal(warehouseSkinData({ store: sampleStore(),
    tables }).haveGezi, null); // VIP 未喂不冒充
  assert.equal(warehouseSkinData({ tabIndex: 9 }).tabIndex, 0);
  assert.deepEqual(def.tabCounts, [5, 0, 1, 0, 0]);
});

test("格子: 6列64.5/行65.8步距, 42格全建, 未加载无格", () => {
  const data = dataFor(0);
  assert.equal(data.cells.length, 42);
  assert.deepEqual([data.cells[7].x, data.cells[7].y],
    [WAREHOUSE_GRID.pitchX, WAREHOUSE_GRID.pitchY]);
  assert.deepEqual([data.cells[41].x, data.cells[41].y],
    [5 * 64.5, 6 * 65.8]);
  assert.equal(data.cells[41].geziIdx, 42);
  assert.equal(dataFor(2).cells[0].geziIdx, 85);
  const unloaded = warehouseSkinData({
    store: new WarehouseStore(), tables, vipLv: 1 });
  assert.equal(unloaded.loaded, false);
  assert.equal(unloaded.cells.length, 0); // 23/1 未到旧无格
  const emptyStore = new WarehouseStore();
  emptyStore.loaded = true;
  emptyStore.createGezi();
  const empty = warehouseSkinData({
    store: emptyStore, tables, vipLv: 1 });
  assert.equal(empty.cells.length, 42);
  assert.equal(empty.filledCells, 0);
});

test("格子赋值: 品质/图标/数量/星/极品/特效/缺行", () => {
  const data = dataFor(0);
  const sword = data.cells[0];
  assert.equal(sword.bgSource, "quality_5");
  assert.equal(sword.iconSource, "10001");
  assert.equal(sword.countText, ""); // btCount=1 不显
  assert.equal(sword.starText, "+3");
  assert.equal(sword.starVisible, true);
  assert.equal(sword.bestVisible, true);
  assert.equal(sword.nuBgSource, "yan_3");
  assert.equal(sword.effName, "eff_zb7");
  assert.equal(sword.redVisible, false); // itemRed 恒0
  assert.equal(sword.redSource, "orangePoint"); // 恒赋值
  const drug = data.cells[1];
  assert.equal(drug.countText, "1500"); // 不折万
  assert.equal(drug.starText, "+0"); // 恒赋但隐
  assert.equal(drug.starVisible, false);
  const missing = data.cells[2];
  assert.equal(missing.missingConf, true);
  assert.equal(missing.bgSource, "quality_0"); // cleanImg态
  assert.equal(missing.ascensionVisible, true); // setVis怪癖
  assert.equal(data.missingConf, 1);
  const empty = data.cells[5];
  assert.equal(empty.empty, true);
  assert.equal(empty.bgSource, "quality_0");
  assert.equal(empty.iconSource, "");
  assert.equal(empty.starText, "");
  assert.equal(data.effCells, 1);
});

test("锁格: filled有配置恒隐, 空格超可用格显锁", () => {
  const data = dataFor(0); // haveGezi=4
  // gezi5 的 filled 格 (下标4) 有配置恒不显锁
  assert.equal(data.cells[4].geziIdx, 5);
  assert.equal(data.cells[4].lockVisible, false);
  // 缺配置格 gezi3 未超格不显锁
  assert.equal(data.cells[2].lockVisible, false);
  // 空格 gezi6 起显锁: 下标5..41 共 37 格
  assert.equal(data.cells[5].lockVisible, true);
  assert.equal(data.cells[5].lockSource, "cangku_lock");
  assert.equal(data.lockedCells, 37);
  // VIP3 可用84: 页签0 无锁, 页签2 (gezi85起) 全锁
  assert.equal(dataFor(0, { vipLv: 3 }).lockedCells, 0);
  assert.equal(dataFor(2, { vipLv: 3 }).lockedCells, 41);
  // VIP 未喂: 空格锁未知计数, filled 不计
  const noVip = warehouseSkinData({
    store: sampleStore(), tables, job: 1 });
  assert.equal(noVip.cells[5].lockVisible, false);
  assert.equal(noVip.lockUnknown, 38); // 37空格+1缺配置
  // geziIdx 未设 (23/2 追加): 空占位形判锁
  const store = sampleStore();
  store.itemInfo[0][5] = { empty: true };
  const stale = warehouseSkinData({
    store, tables, vipLv: 3, job: 1 });
  assert.equal(stale.cells[5].geziIdx, null);
  assert.equal(stale.cells[5].lockVisible, true);
});

test("升箭头: useState/itemScore未核不赋值计数", () => {
  const data = dataFor(0);
  // 样本剑 packageType1+职业合: 可能成立, 未核计数
  assert.equal(data.cells[0].ascensionSource, "");
  assert.equal(data.cells[0].ascensionVisible, false);
  assert.equal(data.cells[0].ascensionUnknown, true);
  // 样本药 packageType0: 确定无箭头不计数
  assert.equal(data.cells[1].ascensionUnknown, false);
  // 法杖 suggVocation2 与 job1 不合: 不计数
  assert.equal(data.cells[3].ascensionUnknown, false);
  assert.equal(data.ascensionUnknown, 1);
  // job 未喂: 法杖亦不可定
  const noJob = warehouseSkinData({
    store: sampleStore(), tables, vipLv: 1 });
  assert.equal(noJob.ascensionUnknown, 2);
});

const SKIN = `<e:Skin class="WarehouseWinSkin" width="416"
 height="529" xmlns:e="http://ns.egret.com/eui">
 <e:Image id="dragDropUI" source="cangku_bg_png"/>
 <e:TabBar id="tabBar" y="43" x="-34"
  itemRendererSkinName="CommonTarBtnWinSkin3" width="36">
  <e:layout><e:VerticalLayout gap="-11"/></e:layout>
 </e:TabBar>
 <e:Group id="warehouseGrp" width="383" height="455"
  x="16" y="19">
  <e:Scroller width="383" height="455"
   scrollPolicyH="off" scrollPolicyV="off">
   <e:Group>
    <e:Group id="equipBg" width="383" height="455"/>
    <e:Group id="equipLab" width="383" height="455"/>
    <e:Group id="equipStar" width="383" height="455"/>
    <e:Group id="itemEffGrp" width="383" height="455"/>
   </e:Group>
  </e:Scroller>
 </e:Group>
 <e:Button id="finishingBtn" label="整 理"
  horizontalCenter="137.5" bottom="7">
  <e:skinName><e:Skin states="up,down,disabled">
   <e:Image source="bagbtn_1"/>
   <e:Label id="labelDisplay" size="20"
    textColor="0xeee104"/>
  </e:Skin></e:skinName>
 </e:Button>
 <e:CheckBox id="saveCheck" label="CheckBox" x="24"
  y="486" skinName="CheckBox2"/>
 <e:Label text="一键存取" x="70" y="496" size="18"/>
 <e:Button id="btn_close" label="" y="-7.67" x="-41.32">
  <e:skinName><e:Skin states="up,down,disabled">
   <e:Image source="btn_guanbi3"/>
   <e:Label id="labelDisplay"/>
  </e:Skin></e:skinName>
 </e:Button>
</e:Skin>`;
const ITEM_SKINS = {
  CommonTarBtnWinSkin3: `<e:Skin
   class="CommonTarBtnWinSkin3" states="up,down"
   width="36" height="81"
   xmlns:e="http://ns.egret.com/eui">
   <e:Image verticalCenter="0" horizontalCenter="0"
    source="cangku_tab1"/>
   <e:Image verticalCenter="0" horizontalCenter="0"
    visible.up="false" source="cangku_tab2"/>
   <e:Image id="txtIcon1" visible.up="false"
    source="cangku_tabt1_1"/>
   <e:Image id="txtIcon2" x="0" visible.down="false"
    source="cangku_tabt1_2"/>
  </e:Skin>`,
  CheckBox2: `<e:Skin class="CheckBox2"
   states="up,down,disabled" currentState="up"
   width="37" height="36"
   xmlns:e="http://ns.egret.com/eui">
   <e:Group height="50" width="50" verticalCenter="0"
    horizontalCenter="0"/>
   <e:Image id="iconDisplay" source.up="com_gou_1"
    source.down="com_gou_2" left="0"
    verticalCenter="0"/>
  </e:Skin>`,
};
const skinFor = (name) => ITEM_SKINS[name]
  ? parseExmlSkin(ITEM_SKINS[name]) : null;
const RES = parseResIndex({ resources: [
  "cangku_bg_png", "cangku_tab1", "cangku_tab2",
  "cangku_tabt1_1", "cangku_tabt1_2", "cangku_tabt2_1",
  "cangku_tabt2_2", "cangku_tabt3_1", "cangku_tabt3_2",
  "cangku_tabt4_1", "cangku_tabt4_2", "cangku_tabt5_1",
  "cangku_tabt5_2", "cangku_lock", "bagbtn_1",
  "btn_guanbi3", "com_gou_1", "com_gou_2",
  "quality_0", "quality_5", "quality_2",
  "quality_jipin", "yan_3", "redPoint", "orangePoint",
  "10001", "10002", "10003",
].map((name) => ({ name, type: "image",
  url: `${name}.png` })) });
const build = (data) => {
  const list = buildDrawList(parseExmlSkin(SKIN), {
    resIndex: RES, skinFor,
    listItemsFor: warehouseListItemsFor(data),
  });
  const stats = applyWarehouseSkinData(list, data,
    { resIndex: RES });
  return { list, stats };
};
const find = (list, id, nth = 0) =>
  list.items.filter((i) => i.id === id)[nth];

test("清单赋值: 页签图/勾选/合成格子/整理label", () => {
  const { list, stats } = build(dataFor(0));
  assert.equal(stats.tabItems, 5);
  assert.equal(stats.warehouseCells, 42);
  assert.equal(stats.titleAssigned, false); // 旧无标题赋值
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.sourceMissing, 0);
  // 页签 txtIcon 按 data+"1"/"2" 赋值
  assert.deepEqual(list.items.filter(
    (i) => i.id === "txtIcon1").map((i) => i.image.source),
    [1, 2, 3, 4, 5].map((n) => `cangku_tabt${n}_1`));
  assert.deepEqual(list.items.filter(
    (i) => i.id === "txtIcon2").map((i) => i.image.source),
    [1, 2, 3, 4, 5].map((n) => `cangku_tabt${n}_2`));
  // saveCheck 未选 com_gou_1, 选中 com_gou_2
  assert.equal(find(list, "iconDisplay").image.source,
    "com_gou_1");
  const checked = build(dataFor(0, { saveSelect: true }));
  assert.equal(find(checked.list, "iconDisplay").image.source,
    "com_gou_2");
  // 合成格子: 首格底/icon/极品, 空格 quality_0+锁
  const cellImg = (field, nth) => list.items.filter(
    (i) => i.id === field
      && i.runtimeData?.synthetic
        === "WarehouseItemGrid")[nth];
  assert.equal(cellImg("imgBg", 0).image.source, "quality_5");
  assert.equal(cellImg("imgicon", 0).image.source, "10001");
  assert.equal(cellImg("bestEquip", 0).visible, true);
  assert.equal(cellImg("isLock", 0).visible, false);
  assert.equal(cellImg("imgBg", 5).image.source, "quality_0");
  assert.equal(cellImg("imgicon", 5).image.sourceEmpty, true);
  assert.equal(cellImg("isLock", 5).visible, true);
  assert.equal(cellImg("isLock", 5).image.source,
    "cangku_lock");
  // 格子矩形: equipBg 原点 + 步距, 带 Scroller clip
  assert.deepEqual([cellImg("imgBg", 7).rect.x,
    cellImg("imgBg", 7).rect.y], [16 + 64.5, 19 + 65.8]);
  assert.ok(cellImg("imgBg", 0).clip);
  assert.equal(find(list, "lab", 1).label.text, "1500");
  assert.equal(find(list, "starLabel", 0).label.text, "+3");
  assert.equal(find(list, "starLabel", 0)
    .runtimeData.bitmapFont, "num_8_fnt");
  assert.equal(stats.effCells, 1);
  assert.equal(stats.lockedCells, 37);
  // finishingBtn label 传播
  const btn = find(list, "finishingBtn");
  assert.equal(list.items.find((i) => i.id === "labelDisplay"
    && i.path.startsWith(`${btn.path}/`)).label.text,
    "整 理");
});

test("清单赋值: 未加载无格/签名稳定与变化", () => {
  const unloaded = build(warehouseSkinData({
    store: new WarehouseStore(), tables, vipLv: 1 }));
  assert.equal(unloaded.stats.warehouseCells, 0);
  assert.equal(unloaded.stats.tabItems, 5);
  assert.equal(warehouseSkinSignature(null), "none");
  assert.equal(warehouseSkinSignature(dataFor(0)),
    warehouseSkinSignature(dataFor(0)));
  assert.notEqual(warehouseSkinSignature(dataFor(0)),
    warehouseSkinSignature(dataFor(2)));
  assert.notEqual(warehouseSkinSignature(dataFor(0)),
    warehouseSkinSignature(dataFor(0, { vipLv: 3 })));
  assert.notEqual(warehouseSkinSignature(dataFor(0)),
    warehouseSkinSignature(dataFor(0,
      { saveSelect: true })));
});
