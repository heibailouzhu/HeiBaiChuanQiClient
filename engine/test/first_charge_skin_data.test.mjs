// 首充面板 1:1 数据赋值测试:
// 合成 Activity10003Config
// [10003][职业][天] (Description
// 仅 [1][1]) + sys25 info
// {sum,state}+redDot 位图 +
// 皮肤镜像真实结构
// (ActivityFirstChargeViewSkin/
// ItemBaseSkin 的 id 与默认与
// 真实皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs
// firstcharge=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  firstChargeSkinData,
  firstChargeListItemsFor,
  applyFirstChargeSkinData,
  firstChargeSkinSignature,
  FIRST_CHARGE_ACT_ID,
  FIRST_CHARGE_OPERATE,
} from "../src/first_charge_skin_data.mjs";

const dayRow = (days, extra = {}) => ({
  Id: 10003, name: "首充", Count: 1, days,
  weaponeff: `eff_sc${days}`,
  GiftTable: [
    { type: 0, id: 100, count: 1 },
    { type: 0, id: 101, count: 8 },
    { type: 2, id: 2, count: 500000 },
    { type: 0, id: 999, count: 3 },
  ],
  ...extra });
const tables = new ConfigTables({
  StdItems: {
    100: { id: 100, name: "甲道具", icon: 11000,
      showQuality: 2, iseffect: 3 },
    101: { id: 101, name: "乙道具", icon: 11001,
      showQuality: 0 },
  },
  NumericalIcon: {
    2: { id: 2, name: "金币", icon: "icon_jb" },
  },
  Activity10003Config: {
    10003: {
      1: { 1: dayRow(1, { Description: "fc_t4" }),
           2: dayRow(2), 3: dayRow(3) },
      2: { 1: dayRow(1), 2: dayRow(2),
           3: dayRow(3, { weaponeff: null }) },
    },
  },
});
const infoOf = (sum, state, redDot) => ({
  info: { sum, state }, redDot });

test("首充数据: open 红点选天/可领态", () => {
  // redDot 位2 置位 -> 选第二天
  const data = firstChargeSkinData({
    tables, job: 1,
    info: infoOf(10, 0, 0b010) });
  assert.equal(data.actID, FIRST_CHARGE_ACT_ID);
  assert.equal(data.operate,
    FIRST_CHARGE_OPERATE);
  assert.equal(data.openDay, 2);
  assert.equal(data.openDayFromRedDot, true);
  assert.equal(data.day, 2);
  assert.deepEqual(data.selectedDays, [2]);
  assert.deepEqual(data.redPoints,
    [false, true, false]);
  // sum>=Count 未领: label 显/领取钮显
  assert.equal(data.sumReached, true);
  assert.equal(data.claimed, false);
  assert.equal(data.labelVisible, true);
  assert.equal(data.receiveVisible, false);
  assert.equal(data.btnGetVisible, true);
  assert.equal(data.btnChargeVisible, false);
  // imgDesc 恒 [1][1].Description
  assert.equal(data.descSource, "fc_t4");
  assert.equal(data.weaponEff, "eff_sc2");
  assert.equal(data.effGrpVisible, true);
  assert.equal(data.chargeCount, 1);
  // 礼包四项: 品质/数量/货币/缺行
  assert.equal(data.items.length, 4);
  assert.equal(data.items[0].bgSource,
    "quality_2");
  assert.equal(data.items[0].countText, "");
  assert.equal(data.items[0].imgNuSource,
    "yan_3");
  assert.equal(data.items[1].countText, "8");
  assert.equal(data.items[2].bgSource,
    "quality_0");
  assert.equal(data.items[2].iconSource,
    "icon_jb");
  assert.equal(data.items[3].missingConf, true);
  assert.equal(data.missingGiftConf, 1);
  assert.equal(data.unassigned, 1);
  assert.equal(tables.firstChargeConfMissing(),
    false);
});

test("首充数据: sum 真值无红点恒第一天 (死分支)", () => {
  // state 位2/3 已领也回退不到:
  // 0==o 恒假, 选第一天且已领态
  const data = firstChargeSkinData({
    tables, job: 1,
    info: infoOf(10, 0b111, 0) });
  assert.equal(data.openDay, 1);
  assert.equal(data.openDayFromRedDot, false);
  assert.equal(data.claimed, true);
  assert.equal(data.receiveVisible, true);
  assert.equal(data.btnGetVisible, false);
  assert.equal(data.btnChargeVisible, false);
  assert.equal(data.labelVisible, true);
});

test("首充数据: 未达 Count 充值钮显", () => {
  const data = firstChargeSkinData({
    tables, job: 2, curDay: 3,
    info: infoOf(0, 0, 0) });
  assert.equal(data.day, 3);
  assert.equal(data.sumReached, false);
  assert.equal(data.labelVisible, false);
  assert.equal(data.receiveVisible, false);
  assert.equal(data.btnGetVisible, false);
  assert.equal(data.btnChargeVisible, true);
  // 职业2 天3 weaponeff 缺失: effGrp 隐
  assert.equal(data.weaponEff, null);
  assert.equal(data.effGrpVisible, false);
  assert.equal(data.bottomEff, null);
});

test("首充数据: 无 info 按钮红点未赋值", () => {
  const data = firstChargeSkinData({
    tables, job: 1, info: null });
  assert.equal(data.loaded, false);
  assert.equal(data.openDay, 1);
  assert.deepEqual(data.redPoints,
    [null, null, null]);
  assert.equal(data.btnChargeVisible, null);
  assert.equal(data.btnGetVisible, null);
  assert.equal(data.labelVisible, false);
  assert.equal(data.items.length, 4);
  // 状态1+按钮1+红点3+缺行1
  assert.equal(data.unassigned, 6);
});

test("首充数据: 缺职业行/异常天计数不崩", () => {
  const noJob = firstChargeSkinData({
    tables, job: 9,
    info: infoOf(10, 0, 0) });
  assert.equal(noJob.rowMissing, 1);
  assert.deepEqual(noJob.items, []);
  assert.equal(noJob.btnChargeVisible, null);
  const badDay = firstChargeSkinData({
    tables, job: 1, curDay: 4,
    info: infoOf(10, 0, 0) });
  assert.equal(badDay.dayValid, false);
  assert.deepEqual(badDay.selectedDays, []);
  const noTables = firstChargeSkinData({});
  assert.equal(noTables.confMissing, 1);
  assert.equal(noTables.descSource, null);
  assert.ok(noTables.unassigned >= 5);
});

test("首充数据: 残留选中天透出", () => {
  const data = firstChargeSkinData({
    tables, job: 1, curDay: 2,
    prevSelectedDays: [1, 2],
    info: infoOf(10, 0, 0) });
  assert.deepEqual(data.staleSelectedDays, [1]);
  assert.equal(
    firstChargeSkinSignature(data),
    JSON.stringify(data));
  assert.equal(firstChargeSkinSignature(null),
    "none");
});

// 皮肤镜像 (真实 id/默认)
const itemBaseSkin = parseExmlSkin(
  `<e:Skin class="ItemBaseSkin" width="60"
     height="60"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image id="itemBg" source="quality_1"/>
   <e:Image id="itemIcon" source="11000"
     width="60" height="60"/>
   <e:Image id="compareImg"
     source="quality_sheng" visible="false"/>
   <e:Label id="itemCount" text="30"/>
   <e:Image id="imgNuBg" source="yan_1"
     visible="false"/>
   <e:Image id="bestEquip"
     source="quality_jipin" visible="false"/>
   <e:BitmapLabel id="starLabel" text=""
     visible="false"/>
  </e:Skin>`);
const winSkin = parseExmlSkin(
  `<e:Skin class="ActivityFirstChargeViewSkin"
     width="846" height="439"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <e:Group id="dragDropUI" width="844"
     height="437"/>
   <e:Image x="40" source="fc_bg2"/>
   <e:Group id="effGrp" x="117" y="210"/>
   <e:Image id="imgDesc" x="160" y="20"
     source="fc_t3"/>
   <e:Button id="btnClose" label=""
     width="61" height="57"/>
   <e:Button id="btnCharge" x="343" y="310"
     width="204" height="97"/>
   <e:Button id="btnGetGfit" label="" x="343"
     y="310" width="204" height="97"
     visible="false"/>
   <e:List id="itemList"
     itemRendererSkinName="ItemBaseSkin">
     <e:layout>
       <e:HorizontalLayout
         horizontalAlign="center"/>
     </e:layout>
   </e:List>
   <e:Group id="receiveGroup" visible="false">
     <e:Image source="fc_yilingqu"/>
   </e:Group>
   <e:Group id="itemEffGrp"/>
   <e:ToggleButton id="btnDay1" label="第一天"/>
   <e:ToggleButton id="btnDay2" label="第二天"/>
   <e:ToggleButton id="btnDay3" label="第三天"/>
   <app:RedDotControl id="redPoint1"/>
   <app:RedDotControl id="redPoint2"/>
   <app:RedDotControl id="redPoint3"/>
   <e:Label id="label" text="您已完成首充"/>
  </e:Skin>`);
const skinFor = (name) => ({
  ItemBaseSkin: itemBaseSkin,
}[name] ?? null);

test("首充赋值: 可领态落清单", () => {
  const data = firstChargeSkinData({
    tables, job: 1,
    info: infoOf(10, 0, 0b010) });
  const list = buildDrawList(winSkin,
    { skinFor,
      listItemsFor:
        firstChargeListItemsFor(data) });
  const stats = applyFirstChargeSkinData(
    list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.itemItems, 4);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("imgDesc").image.source,
    "fc_t4");
  assert.equal(byId("effGrp").visible, true);
  assert.equal(byId("effGrp")
    .runtimeData.weaponEff, "eff_sc2");
  assert.equal(byId("label").visible, true);
  assert.equal(byId("receiveGroup").visible,
    false);
  assert.equal(byId("btnCharge").visible,
    false);
  assert.equal(byId("btnGetGfit").visible,
    true);
  assert.equal(byId("redPoint1").visible,
    false);
  assert.equal(byId("redPoint2").visible,
    true);
  assert.equal(byId("btnDay2")
    .runtimeData.selected, true);
  assert.equal(byId("btnDay1")
    .runtimeData.selected, false);
});

test("首充赋值: 已领/无 info 默认残留", () => {
  const claimed = firstChargeSkinData({
    tables, job: 1,
    info: infoOf(10, 0b001, 0) });
  const list1 = buildDrawList(winSkin,
    { skinFor,
      listItemsFor:
        firstChargeListItemsFor(claimed) });
  applyFirstChargeSkinData(list1, claimed);
  const byId1 = (id) => list1.items.find(
    (i) => i.id === id);
  assert.equal(byId1("receiveGroup").visible,
    true);
  assert.equal(byId1("btnCharge").visible,
    false);
  assert.equal(byId1("btnGetGfit").visible,
    false);

  const empty = firstChargeSkinData({
    tables, job: 1, info: null });
  const list2 = buildDrawList(winSkin,
    { skinFor,
      listItemsFor:
        firstChargeListItemsFor(empty) });
  const stats2 = applyFirstChargeSkinData(
    list2, empty);
  const byId2 = (id) => list2.items.find(
    (i) => i.id === id);
  // 皮肤默认残留: btnCharge 显/
  // btnGetGfit 隐/label 隐 (恒赋值)
  assert.equal(byId2("btnCharge").visible,
    true);
  assert.equal(byId2("btnGetGfit").visible,
    false);
  assert.equal(byId2("label").visible, false);
  assert.equal(stats2.unassigned, 6);
});
