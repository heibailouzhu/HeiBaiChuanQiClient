// 充值主窗 1:1 数据赋值测试:
// 合成 ProdItemMapConf/RechargeConf
// (仿真实 pf10001 八档/pf10007 十档
// 溢出) + 皮肤镜像真实结构, 真实
// 资源核对走 tools/check_skin_view
// recharge=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  rechargeSkinData, rechargePayIntent,
  rechargeListItemsFor,
  applyRechargeSkinData,
  rechargeSkinSignature,
  RECHARGE_DEFAULT_BUTTON_LABEL,
} from "../src/recharge_skin_data.mjs";

const row = (price, itemId) => ({
  currency: 1, PfId: "10001",
  price, ItemName: `${itemId * 100}元宝`,
  description: `${itemId * 100}元宝`,
  ProdId: `prod-${itemId}`, ItemId: itemId,
});
const tables = new ConfigTables({
  ProdItemMapConf: {
    // 乱序入表, 旧按 price 升序
    10001: {
      a: row(300000, 8), b: row(1000, 1),
      c: row(5000, 3), d: row(3000, 2),
      e: row(10000, 4), f: row(30000, 5),
      g: row(50000, 6), h: row(100000, 7),
    },
    10007: Object.fromEntries(
      Array.from({ length: 10 }, (_, i) =>
        [`k${i}`, row((i + 1) * 1000, i + 1)])),
    10002: { a: row(1000, 1), b: row(3000, 2) },
  },
  RechargeConf: Object.fromEntries(
    Array.from({ length: 8 }, (_, i) =>
      [i + 1, { Num: (i + 1) * 100,
        ItemId: i + 1 }])),
});

test("充值主窗: 八档按 price 升序赋值", () => {
  const d = rechargeSkinData({
    tables, pfID: 10001 });
  assert.equal(d.rowCount, 8);
  assert.equal(d.assignedCount, 8);
  assert.equal(d.unassigned, 0);
  assert.equal(d.threwStage, null);
  assert.deepEqual(
    d.slots.map((s) => s.buttonLabel),
    ["10 元", "30 元", "50 元", "100 元",
     "300 元", "500 元", "1000 元",
     "3000 元"]);
  assert.equal(d.slots[0].labText, "100元宝");
  assert.equal(d.iconStatic, 8);
  assert.deepEqual(rechargePayIntent(d, 0), {
    prodId: "prod-1", price: 1000,
    itemName: "100元宝",
    description: "100元宝",
    rechargeNum: 100 });
});

test("充值主窗: 十档组 lab9 抛错截断", () => {
  const d = rechargeSkinData({
    tables, pfID: 10007 });
  assert.equal(d.rowCount, 10);
  assert.equal(d.assignedCount, 8);
  assert.equal(d.threwStage, "slotOverflow");
  assert.equal(d.overflowCount, 2);
  assert.equal(d.slots[7].buttonLabel,
    "80 元");
});

test("充值主窗: pf 缺失/少档尾部残留", () => {
  const prev = rechargeSkinData({
    tables, pfID: 10001 });
  const miss = rechargeSkinData({
    tables, pfID: 99999, prev });
  assert.equal(miss.pfMissing, true);
  assert.equal(miss.assignedCount, 0);
  assert.equal(miss.unassigned, 8);
  // close 不清赋值, 重开缺组全残留
  assert.equal(miss.slots[0].labText,
    "100元宝");
  assert.equal(miss.slots[0].residual, true);
  const few = rechargeSkinData({
    tables, pfID: 10002, prev });
  assert.equal(few.assignedCount, 2);
  assert.equal(few.slots[2].labText,
    "300元宝");
  assert.equal(few.slots[2].residual, true);
  assert.equal(rechargePayIntent(few, 5),
    null);
});

test("充值主窗: RechargeConf 缺行 onPay 抛错显形", () => {
  const t = new ConfigTables({
    ProdItemMapConf: {
      1: { a: row(1000, 99) } },
    RechargeConf: {},
  });
  const d = rechargeSkinData({
    tables: t, pfID: 1 });
  assert.equal(d.slots[0].rechargeMissing,
    true);
  assert.deepEqual(rechargePayIntent(d, 0),
    { threwStage: "rechargeConf",
      itemId: 99 });
  const noTable = rechargeSkinData({
    tables: new ConfigTables({}),
    pfID: 10001 });
  assert.equal(noTable.tableMissing, true);
  assert.equal(noTable.slots[0].buttonLabel,
    RECHARGE_DEFAULT_BUTTON_LABEL);
});

test("充值主窗空态/赋值到绘制清单", () => {
  const empty = rechargeSkinData({
    tables, opened: false });
  assert.equal(empty.assignedCount, 0);
  assert.equal(empty.slots[0].labText, "");
  assert.equal(empty.slots[0].buttonLabel,
    "10 元");
  assert.notEqual(
    rechargeSkinSignature(empty),
    rechargeSkinSignature(rechargeSkinData({
      tables, pfID: 10001 })));

  const slotsXml = Array.from(
    { length: 8 }, (_, i) => `
    <e:Image id="icon${i + 1}" source="cz_icon${i + 1}" x="${i * 10}" y="200"/>
    <e:Button id="buyButton${i + 1}" label="10 元" x="${i * 10}" y="328" skinName="Btn32Skin"/>
    <e:Label id="lab${i + 1}" text="" x="${i * 10}" y="149"/>`)
    .join("");
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="RechargeSkin" width="1027" height="696" xmlns:e="http://ns.egret.com/eui">
  <e:Image id="dragDropUI" source="apay_bg2_png" width="1027" height="696"/>
  ${slotsXml}
  <e:Button id="closeBtn" label="" x="931" y="56"/>
</e:Skin>`);
  const btnSkin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="Btn32Skin" xmlns:e="http://ns.egret.com/eui">
  <e:Image source="btn_bg"/>
  <e:Label id="labelDisplay" text=""/>
</e:Skin>`);
  const d = rechargeSkinData({
    tables, pfID: 10001 });
  const list = buildDrawList(skin, {
    skinFor: (name) =>
      name === "Btn32Skin" ? btnSkin : null,
    listItemsFor: rechargeListItemsFor(d),
  });
  const stats = applyRechargeSkinData(list, d);
  assert.equal(stats.slotsAssigned, 8);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("lab1").runtimeData.text,
    "100元宝");
  assert.equal(byId("buyButton8")
    .button.label, "3000 元");
  assert.equal(byId("buyButton1")
    .runtimeData.payIntent.rechargeNum, 100);
  assert.equal(byId("icon1")
    .runtimeData.static, true);
  assert.equal(byId("closeBtn")
    .runtimeData.action, "close");
  const displays = list.items.filter(
    (i) => i.id === "labelDisplay");
  assert.equal(displays[0].runtimeData.text,
    "10 元");
});
