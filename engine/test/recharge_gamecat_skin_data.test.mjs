// 充值 GameCat 渠道窗 1:1 数据赋值
// 测试: 合成 ProdItemMapConf/
// RechargeConf (仿真实 pf10001 八档/
// pf10007 十档/pf10025 返利隐藏渠道)
// + 皮肤镜像真实结构, 真实资源核对
// 走 tools/check_skin_view
// rechargegamecat=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  rechargeGameCatSkinData,
  rechargeGameCatPayIntent,
  rechargeGameCatListItemsFor,
  applyRechargeGameCatSkinData,
  rechargeGameCatSkinSignature,
} from "../src/recharge_gamecat_skin_data.mjs";

const row = (price, itemId) => ({
  currency: 1, PfId: "10001",
  price, ItemName: `${itemId * 100}元宝`,
  description: `${itemId * 100}元宝`,
  ProdId: `prod-${itemId}`, ItemId: itemId,
});
const ten = () => Object.fromEntries(
  Array.from({ length: 10 }, (_, i) =>
    [`k${i}`, row((i + 1) * 1000, i + 1)]));
const tables = new ConfigTables({
  ProdItemMapConf: {
    10001: {
      a: row(300000, 8), b: row(1000, 1),
      c: row(5000, 3), d: row(3000, 2),
      e: row(10000, 4), f: row(30000, 5),
      g: row(50000, 6), h: row(100000, 7),
    },
    10007: ten(),
    10025: ten(),
  },
  RechargeConf: Object.fromEntries(
    Array.from({ length: 10 }, (_, i) =>
      [i + 1, { Num: (i + 1) * 100,
        ItemId: i + 1 }])),
});

test("GameCat: 八档升序/返利可见/icon 逐档", () => {
  const d = rechargeGameCatSkinData({
    tables, pfID: 10001 });
  assert.equal(d.rowCount, 8);
  assert.equal(d.itemCount, 8);
  assert.equal(d.rebateTxtVisible, true);
  assert.equal(d.unassigned, 0);
  assert.deepEqual(
    d.items.map((i) => i.btnLab),
    ["10 元", "30 元", "50 元", "100 元",
     "300 元", "500 元", "1000 元",
     "3000 元"]);
  assert.deepEqual(
    d.items.map((i) => i.iconSource),
    ["cz_icon1", "cz_icon2", "cz_icon3",
     "cz_icon4", "cz_icon5", "cz_icon6",
     "cz_icon7", "cz_icon8"]);
  assert.ok(d.items.every(
    (i) => i.rebateVisible));
  assert.deepEqual(
    rechargeGameCatPayIntent(d, 0), {
      prodId: "prod-1", price: 1000,
      itemName: "100元宝",
      description: "100元宝",
      rechargeNum: 100 });
});

test("GameCat: 十档全显不截断/icon 封顶", () => {
  const d = rechargeGameCatSkinData({
    tables, pfID: 10007 });
  assert.equal(d.itemCount, 10);
  assert.equal(d.items[8].iconSource,
    "cz_icon8");
  assert.equal(d.items[9].iconSource,
    "cz_icon8");
  assert.equal(d.items[9].btnLab, "100 元");
});

test("GameCat: 四渠道返利隐藏/pf 缺失清空", () => {
  const hide = rechargeGameCatSkinData({
    tables, pfID: 10025 });
  assert.equal(hide.rebateHide, true);
  assert.equal(hide.rebateTxtVisible, false);
  assert.ok(hide.items.every(
    (i) => !i.rebateVisible));
  for (const pfID of [10038, 10039, 10046]) {
    const d = rechargeGameCatSkinData({
      tables, pfID });
    assert.equal(d.rebateTxtVisible, false);
    assert.equal(d.pfMissing, true);
    assert.equal(d.itemCount, 0);
  }
  // 缺组 dataProvider 空数组清空,
  // 与主窗残留不同
  const prev = rechargeGameCatSkinData({
    tables, pfID: 10001 });
  const miss = rechargeGameCatSkinData({
    tables, pfID: 99999, prev });
  assert.equal(miss.pfMissing, true);
  assert.equal(miss.itemCount, 0);
  assert.equal(miss.rebateTxtVisible, true);
  assert.equal(
    rechargeGameCatPayIntent(miss, 0), null);
});

test("GameCat: 未 open 空态/close 残留", () => {
  const empty = rechargeGameCatSkinData({
    tables, opened: false });
  assert.equal(empty.itemCount, 0);
  assert.equal(empty.rebateTxtVisible, true);
  assert.equal(empty.unassigned, 1);
  const prev = rechargeGameCatSkinData({
    tables, pfID: 10025 });
  const closed = rechargeGameCatSkinData({
    tables, opened: false, prev });
  assert.equal(closed.itemCount, 10);
  assert.equal(closed.rebateTxtVisible,
    false);
  assert.notEqual(
    rechargeGameCatSkinSignature(empty),
    rechargeGameCatSkinSignature(prev));
});

test("GameCat: RechargeConf 缺行 onTouch 抛错显形", () => {
  const t = new ConfigTables({
    ProdItemMapConf: {
      1: { a: row(1000, 99) } },
    RechargeConf: {},
  });
  const d = rechargeGameCatSkinData({
    tables: t, pfID: 1 });
  assert.equal(d.items[0].rechargeMissing,
    true);
  assert.deepEqual(
    rechargeGameCatPayIntent(d, 0),
    { threwStage: "rechargeConf",
      itemId: 99 });
  const noTable = rechargeGameCatSkinData({
    tables: new ConfigTables({}),
    pfID: 10001 });
  assert.equal(noTable.tableMissing, true);
  assert.equal(noTable.itemCount, 0);
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="RechargeGameCatSkin" xmlns:e="http://ns.egret.com/eui" width="1027" height="696">
  <e:Image id="dragDropUI" source="apay_bg2_png" width="1027" height="696"/>
  <e:Button id="closeBtn" label="" width="61" height="57" x="931" y="56">
    <e:skinName><e:Skin states="up,down,disabled">
      <e:Image source="apay_x2"/>
      <e:Label id="labelDisplay"/>
    </e:Skin></e:skinName>
  </e:Button>
  <e:Scroller id="payScroller" width="870" height="552" x="79" y="110">
    <e:List id="rechargeList" itemRendererSkinName="RechargeGameCatItemSkin">
      <e:layout><e:TileLayout requestedColumnCount="4" verticalGap="1" horizontalGap="6"/></e:layout>
    </e:List>
  </e:Scroller>
  <e:Label id="rebateTxt" text="任意档位充值，立享10倍超额返利！" x="541" y="609"/>
</e:Skin>`;
const ITEM_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="RechargeGameCatItemSkin" xmlns:e="http://ns.egret.com/eui" height="228">
  <e:Image source="cz_bg1" width="213" height="228"/>
  <e:Image id="icon" source="cz_icon8"/>
  <e:Button id="buyButton" label="10 元" skinName="Btn32Skin"/>
  <e:Label id="lab" text=""/>
  <e:Image id="rebateImg" source="cz_10bei1"/>
</e:Skin>`;
const BTN_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="Btn32Skin" xmlns:e="http://ns.egret.com/eui" states="up,down,disabled">
  <e:Image source="btn32"/>
  <e:Label id="labelDisplay"/>
</e:Skin>`;

test("GameCat: 赋值到绘制清单", () => {
  const skin = parseExmlSkin(SKIN);
  const itemSkin = parseExmlSkin(ITEM_SKIN);
  const btnSkin = parseExmlSkin(BTN_SKIN);
  const skinFor = (name) =>
    name === "RechargeGameCatItemSkin"
      ? itemSkin
      : name === "Btn32Skin" ? btnSkin
      : null;
  const d = rechargeGameCatSkinData({
    tables, pfID: 10025 });
  const list = buildDrawList(skin, {
    skinFor,
    listItemsFor:
      rechargeGameCatListItemsFor(d),
  });
  const stats = applyRechargeGameCatSkinData(
    list, d, {});
  assert.equal(stats.itemsAssigned, 10);
  assert.deepEqual(stats.hostMissing, []);
  const rebate = list.items.find(
    (i) => i.id === "rebateTxt");
  assert.equal(rebate.visible, false);
  assert.equal(rebate.effectiveVisible, false);
  const labs = list.items.filter(
    (i) => i.id === "lab");
  assert.equal(labs.length, 10);
  assert.equal(labs[0].label.text, "100元宝");
  const icons = list.items.filter(
    (i) => i.id === "icon");
  assert.equal(icons[0].image.source,
    "cz_icon1");
  assert.equal(icons[9].image.source,
    "cz_icon8");
  const imgs = list.items.filter(
    (i) => i.id === "rebateImg");
  assert.ok(imgs.every((i) => !i.visible
    && !i.effectiveVisible));
  const btns = list.items.filter(
    (i) => i.id === "buyButton");
  assert.equal(btns[0].runtimeData.label,
    "10 元");
  assert.equal(
    btns[0].runtimeData.payIntent
      .rechargeNum, 100);
});
