// 背包面板 1:1 数据赋值测试: 合成 Store/皮肤镜像
// 真实结构 (BagViewSkin/Btn3Skin/ViewBgWin2Skin 的
// id 与 visible 默认与真实皮肤一致), 真实资源核对
// 走 tools/check_skin_view.mjs bag=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { BagStore } from "../src/bag.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  bagSkinData, bagListItemsFor, applyBagSkinData,
  bagSkinSignature, bagMoneyText, bagMoneyColor,
  BAG_TEXT,
} from "../src/bag_skin_data.mjs";

// 真实表形 StdItems 行 (字段名同真实表)
const tables = new ConfigTables({ StdItems: {
  1: { id: 1, name: "样本剑", icon: 10001, type: 1,
    showQuality: 5, packageType: 1, suggVocation: 1,
    iseffect: 3, itemEff: 7 },
  2: { id: 2, name: "样本药", icon: 10002, type: 0,
    packageType: 0, forcetips: 1 },
  3: { id: 3, name: "样本橙", icon: 10003, type: 0,
    packageType: 0, forcetips: 2,
    Redpointlimit: [{ type: 1, id: 1, count: 1 }] },
  4: { id: 4, name: "样本限次", icon: 10004, type: 0,
    packageType: 0, UseLimit: 1 },
  5: { id: 5, name: "样本锁装", icon: 10005, type: 2,
    packageType: 1, suggVocation: 0, openDaylimit: 7 },
} });
const item = (wItemId, bagType, extra = {}) => ({
  series: wItemId * 10 + bagType, wItemId, bagType,
  btCount: 1, wStar: 0, topLine: "", ...extra });
const sampleStore = () => {
  const store = new BagStore();
  store.loaded = true;
  store.gridNums = [16, 80, 24];
  store.tabs = [
    [item(2, 0, { btCount: 1500 }), item(4, 0)],
    [item(1, 1, { wStar: 3, topLine: "极品" }),
     item(5, 1), item(999, 1)],
    [item(3, 2)],
  ];
  store.surplusUse = new Map([[4, 2]]);
  return store;
};
const money = { notBindCoin: 1234567, bindCoin: 500,
  notBindYuanBao: 2500, bindYuanBao: 100000 };
const dataFor = (tabIndex, extra = {}) => bagSkinData({
  store: sampleStore(), tables, tabIndex, money,
  job: 1, sectionOpenDay: 3, withdrawVisible: false,
  ...extra });

test("页签/容量/滑杆: 缺省装备页, 容量扣10, 药品页隐滑杆", () => {
  const def = bagSkinData({ store: sampleStore(), tables });
  assert.equal(def.tabIndex, 1); // 旧 open 缺省 n=1
  assert.deepEqual(def.tabs.map((t) => t.name), BAG_TEXT.tabs);
  assert.equal(def.capacityText, "3/70"); // 80-10
  assert.equal(def.sildVisible, true);
  assert.equal(def.sildMaximum, 1188);
  const drug = dataFor(0);
  assert.equal(drug.capacityText, "2/16"); // 药品不扣
  assert.equal(drug.sildVisible, false);
  assert.equal(dataFor(2).capacityText, "1/14");
  assert.equal(bagSkinData({ tabIndex: 9 }).tabIndex, 1);
});

test("格子: 8列62.5步距/只建前7行/超格不进格", () => {
  const data = dataFor(1);
  assert.equal(data.totalCells, 80);
  assert.equal(data.visibleCells, 56); // 7行x8
  assert.equal(data.cells.length, 56);
  assert.deepEqual([data.cells[9].x, data.cells[9].y],
    [62.5, 62.5]);
  assert.equal(data.cells[3].empty, true);
  assert.equal(data.cells[3].bgSource, "quality_0");
  assert.equal(data.cells[3].selectVisible, true); // setVis怪癖
  const store = sampleStore();
  store.gridNums = [2, 2, 2];
  const over = bagSkinData({ store, tables, tabIndex: 1 });
  assert.equal(over.visibleCells, 2);
  assert.equal(over.overflowItems, 1); // 第3件不进格
  assert.equal(over.capacityText, "3/-8"); // 旧公式照旧
});

test("格子赋值: 品质/图标/数量/星/极品/特效/缺行", () => {
  const data = dataFor(1);
  const sword = data.cells[0];
  assert.equal(sword.bgSource, "quality_5");
  assert.equal(sword.iconSource, "10001");
  assert.equal(sword.countText, ""); // btCount=1 不显
  assert.equal(sword.starText, "+3");
  assert.equal(sword.bestVisible, true);
  assert.equal(sword.nuBgSource, "yan_3");
  assert.equal(sword.effName, "eff_zb7");
  assert.equal(sword.ascensionSource, "quality_sheng");
  const locked = data.cells[1];
  assert.equal(locked.lockVisible, true); // 开服3<=7
  const missing = data.cells[2];
  assert.equal(missing.missingConf, true);
  assert.equal(missing.bgSource, "quality_0"); // cleanImg态
  assert.equal(data.missingConf, 1);
  const drug = dataFor(0);
  assert.equal(drug.cells[0].countText, "1500"); // 不折万
  // 开服天数未喂: 锁不赋值计数
  const noDay = bagSkinData({ store: sampleStore(), tables,
    tabIndex: 1, job: 1 });
  assert.equal(noDay.cells[1].lockVisible, false);
  assert.equal(noDay.lockUnknown, 1);
  // 已穿戴同部位: itemScore 未核不赋值
  const worn = dataFor(1, {
    equippedByPos: (pos) => pos === 0 ? { series: 1 } : null });
  assert.equal(worn.cells[0].ascensionSource, "");
  assert.equal(worn.ascensionUnknown, 1);
});

test("红点: 格红点与页签红点规则不同", () => {
  const drug = dataFor(0);
  // forcetips=1 无 limit: 格红点显, 页签不点;
  // UseLimit surplus>0: 格+页签红
  assert.equal(drug.cells[0].redVisible, true);
  assert.equal(drug.cells[0].redSource, "redPoint");
  assert.equal(drug.cells[1].redVisible, true);
  assert.deepEqual(drug.tabReds.map((r) => r.value),
    [1, 0, 0]);
  assert.equal(drug.tabReds[0].redImg, "common_hongdian");
  // forcetips=2 带 limit: redDotFor 未喂不赋值计数
  const mat = dataFor(2);
  assert.equal(mat.cells[0].redVisible, false);
  assert.equal(mat.redUnknown, 1);
  assert.equal(mat.tabReds[2].value, 0);
  assert.equal(mat.tabReds[2].unknown, 1);
  const hit = dataFor(2, { redDotFor: () => true });
  assert.equal(hit.cells[0].redVisible, true);
  assert.equal(hit.cells[0].redSource, "orangePoint");
  assert.deepEqual(hit.tabReds.map((r) => r.value),
    [1, 0, 2]);
  assert.equal(hit.tabReds[2].redImg, "common_chengdian");
});

test("货币: 千分位/分档色/无propSet四处0", () => {
  assert.equal(bagMoneyText(1234567), "1,234,567");
  assert.equal(bagMoneyText(0), "0");
  assert.equal(bagMoneyColor(500), "0xe5ddcf");
  assert.equal(bagMoneyColor(501), "0x28ee01");
  assert.equal(bagMoneyColor(2500), "0x0066ff");
  assert.equal(bagMoneyColor(20000), "0xff1ac2");
  assert.equal(bagMoneyColor(99999), "0xff7700");
  assert.equal(bagMoneyColor(100000), "0xe50000");
  assert.equal(bagMoneyColor(-1), "0xe50000"); // 旧公式照旧
  const data = dataFor(1);
  assert.deepEqual(data.moneyLabels.map((m) => m.text),
    ["1,234,567", "500", "2,500", "100,000"]);
  assert.deepEqual(data.moneyLabels.map((m) => m.color),
    ["0xe5ddcf", "0xe5ddcf", "0x0066ff", "0xe50000"]);
  const none = bagSkinData({ store: sampleStore(), tables });
  assert.deepEqual(none.moneyLabels.map((m) => m.text),
    ["0", "0", "0", "0"]);
  assert.equal(none.moneyAssigned, false);
});

const SKIN = `<e:Skin class="BagViewSkin" width="582" height="570"
 xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
 <app:UIViewFrame id="dragDropUI" skinName="ViewBgWin2Skin"/>
 <e:Group name="装备" width="498" height="372" x="19" y="17">
  <e:Scroller id="equipScroller" width="498" height="372"
   scrollPolicyH="off" scrollPolicyV="off">
   <e:Group id="equipList">
    <e:Group id="equipBg" width="498" height="372"/>
    <e:Group id="equipLab" width="498" height="372"/>
    <e:Group id="equipStar" width="498" height="372"/>
    <e:Group id="itemEffGrp" width="498" height="372"/>
   </e:Group>
  </e:Scroller>
 </e:Group>
 <e:TabBar id="tab" itemRendererSkinName="Btn3Skin" x="17" y="403">
  <e:layout><e:HorizontalLayout gap="5"/></e:layout>
 </e:TabBar>
 <app:RedDotControl id="redPoint0" width="20" height="20" x="142" y="418"/>
 <app:RedDotControl id="redPoint1" width="20" height="20" x="211" y="418"/>
 <app:RedDotControl id="redPoint2" width="20" height="20" x="280" y="418"/>
 <e:Button id="arrange" label="整  理" x="477" y="403">
  <e:skinName><e:Skin states="up,down,disabled">
   <e:Image source="bagbtn_1"/>
   <e:Label id="labelDisplay" size="20" textColor="0xeee104"/>
  </e:Skin></e:skinName>
 </e:Button>
 <e:Label id="curCapacity" text="fafaf" size="24" x="380" y="409"/>
 <e:Button id="function" label="回 收" x="477" y="403" visible="false">
  <e:skinName><e:Skin states="up,down,disabled">
   <e:Image source="bagbtn_1"/>
   <e:Label id="labelDisplay" size="20"/>
  </e:Skin></e:skinName>
 </e:Button>
 <e:Group id="moneyGrp" x="33" y="455" visible="false"/>
 <e:Group id="sildGrp" x="525" y="87" visible="false">
  <e:VSlider id="silding" width="20" height="94" maximum="415"/>
 </e:Group>
 <app:RuleTipsButton label="Button" x="292" y="406" ruleId="1"/>
 <e:Label id="goldNum" text="99,999,999" size="20"/>
 <e:Label id="yuanbaoNum" text="99,999,999" size="20"/>
 <e:Label id="withdrawIcon" text="[提现]" size="20"/>
 <e:Label id="bindGoldNum" text="9,999,999,999" size="20"/>
 <e:Label id="yinliangNum" text="9,999,999,999" size="20"/>
 <e:Button id="wareHouseBtn" label="" x="454" y="475" width="60" height="60"/>
 <e:Group id="effGrp" x="405" y="510"/>
</e:Skin>`;
const ITEM_SKINS = {
  ViewBgWin2Skin: `<e:Skin class="ViewBgWin2Skin" width="536"
   height="570" xmlns:e="http://ns.egret.com/eui">
   <e:Group width="536" height="529">
    <e:Image source="bag_bg_png"/>
    <e:Label id="txt_name" size="24" top="17"
     horizontalCenter="0" visible="false"/>
   </e:Group></e:Skin>`,
  Btn3Skin: `<e:Skin class="Btn3Skin" currentState="up"
   states="up,down,disabled" xmlns:e="http://ns.egret.com/eui">
   <e:Image source="bagbtn_1"/>
   <e:Label id="labelDisplay" size="20" horizontalCenter="0"
    verticalCenter="0" text="{data}"/>
   <e:Image visible.up="false" source="bagbtn_2"/>
  </e:Skin>`,
};
const skinFor = (name) => ITEM_SKINS[name]
  ? parseExmlSkin(ITEM_SKINS[name]) : null;
const RES = parseResIndex({ resources: [
  "bag_bg_png", "bagbtn_1", "bagbtn_2", "quality_0",
  "quality_5", "quality_lock", "quality_sheng",
  "quality_jipin", "yan_3", "redPoint", "10001", "10005",
].map((name) => ({ name, type: "image",
  url: `${name}.png` })) });
const build = (data) => {
  const list = buildDrawList(parseExmlSkin(SKIN), {
    resIndex: RES, skinFor, listItemsFor: bagListItemsFor(data),
  });
  const stats = applyBagSkinData(list, data, { resIndex: RES });
  return { list, stats };
};
const find = (list, id, nth = 0) =>
  list.items.filter((i) => i.id === id)[nth];

test("清单赋值: 标题隐/页签/容量/货币/红点/合成格子", () => {
  const { list, stats } = build(dataFor(1));
  assert.equal(stats.tabItems, 3);
  assert.equal(stats.bagCells, 56);
  assert.equal(stats.titleAssigned, true);
  assert.equal(stats.titleVisible, false); // setTitle不打开
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(find(list, "txt_name").label.text, "背包");
  assert.deepEqual(list.items.filter(
    (i) => i.id === "labelDisplay").slice(0, 3)
    .map((i) => i.label.text), BAG_TEXT.tabs);
  assert.equal(find(list, "curCapacity").label.text, "3/70");
  assert.equal(find(list, "goldNum").label.text, "1,234,567");
  assert.equal(find(list, "yuanbaoNum").label.textColor,
    "0x0066ff");
  assert.equal(find(list, "withdrawIcon").visible, false);
  assert.equal(find(list, "sildGrp").visible, true);
  assert.equal(find(list, "silding").runtimeData.maximum, 1188);
  assert.equal(find(list, "moneyGrp").visible, false);
  assert.equal(find(list, "function").visible, false);
  assert.deepEqual([0, 1, 2].map(
    (i) => find(list, `redPoint${i}`).visible),
    [true, false, false]);
  assert.equal(find(list, "redPoint0").runtimeData.redImg,
    "common_hongdian");
  // 合成格子: 首格底/icon/极品/升箭头, 空格 quality_0
  const cellImg = (field, nth) => list.items.filter(
    (i) => i.id === field
      && i.runtimeData?.synthetic === "BbgItemGrid")[nth];
  assert.equal(cellImg("imgBg", 0).image.source, "quality_5");
  assert.equal(cellImg("imgicon", 0).image.source, "10001");
  assert.equal(cellImg("bestEquip", 0).visible, true);
  assert.equal(cellImg("imgAscension", 0).image.source,
    "quality_sheng");
  assert.equal(cellImg("imgBg", 3).image.source, "quality_0");
  assert.equal(cellImg("imgicon", 3).image.sourceEmpty, true);
  assert.equal(cellImg("imgLock", 1).visible, true);
  // 格子矩形: equipBg 原点 + 步距, 带 Scroller clip
  assert.deepEqual([cellImg("imgBg", 9).rect.x,
    cellImg("imgBg", 9).rect.y], [19 + 62.5, 17 + 62.5]);
  assert.ok(cellImg("imgBg", 0).clip);
  assert.equal(find(list, "lab", 0).label.text, "");
  assert.equal(find(list, "starLabel", 0).label.text, "+3");
  assert.equal(find(list, "starLabel", 0)
    .runtimeData.bitmapFont, "num_8_fnt");
  assert.equal(stats.effCells, 1);
  assert.equal(stats.sourceMissing, 0);
  // arrange label 传播
  const arrange = find(list, "arrange");
  assert.equal(list.items.find((i) => i.id === "labelDisplay"
    && i.path.startsWith(`${arrange.path}/`)).label.text,
    "整  理");
});

test("清单赋值: 空 Store/药品页/签名稳定与变化", () => {
  const empty = build(bagSkinData({
    store: new BagStore(), tables }));
  assert.equal(empty.stats.bagCells, 0); // gridNum=0 无格
  assert.equal(find(empty.list, "curCapacity").label.text,
    "0/-10");
  assert.equal(find(empty.list, "goldNum").label.text, "0");
  const drug = build(dataFor(0));
  assert.equal(find(drug.list, "sildGrp").visible, false);
  assert.equal(drug.stats.bagCells, 16);
  assert.equal(find(drug.list, "lab", 0).label.text, "1500");
  assert.equal(bagSkinSignature(null), "none");
  assert.equal(bagSkinSignature(dataFor(1)),
    bagSkinSignature(dataFor(1)));
  assert.notEqual(bagSkinSignature(dataFor(1)),
    bagSkinSignature(dataFor(0)));
  assert.notEqual(bagSkinSignature(dataFor(1)),
    bagSkinSignature(dataFor(1, {
      money: { ...money, notBindCoin: 1 } })));
});
