// 再充面板 1:1 数据赋值测试:
// 合成 Activity10021Config
// [10274][职业][1] (name 仍首充/
// Count=1/门槛写死 sum>=2) +
// sys25 info {sum,state}+redDot +
// 皮肤镜像真实结构
// (ActivitySecondChargeViewSkin/
// ItemBaseSkin 的 id 与默认与
// 真实皮肤一致, 无天钮/红点),
// 真实资源核对走
// tools/check_skin_view.mjs
// secondcharge=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  secondChargeSkinData,
  secondChargeListItemsFor,
  applySecondChargeSkinData,
  secondChargeSkinSignature,
  SECOND_CHARGE_ACT_ID,
  SECOND_CHARGE_OPERATE,
  SECOND_CHARGE_THRESHOLD,
} from "../src/second_charge_skin_data.mjs";

const rowOf = (extra = {}) => ({
  Id: 10274, name: "首充", Count: 1, days: 1,
  weaponeff: "eff_sc1",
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
  Activity10021Config: {
    10274: {
      1: { 1: rowOf({ Description: "fc_t6" }) },
      2: { 1: rowOf({ weaponeff: null }) },
    },
  },
});
const infoOf = (sum, state, redDot) => ({
  info: { sum, state }, redDot });

test("再充数据: sum>=2 可领态", () => {
  const data = secondChargeSkinData({
    tables, job: 1,
    info: infoOf(2, 0, 1) });
  assert.equal(data.actID, SECOND_CHARGE_ACT_ID);
  assert.equal(data.activityType, 10021);
  assert.equal(data.operate,
    SECOND_CHARGE_OPERATE);
  assert.equal(data.day, 1);
  assert.equal(data.threshold,
    SECOND_CHARGE_THRESHOLD);
  assert.equal(data.chargeCount, 1);
  assert.equal(data.confName, "首充");
  assert.equal(data.sumReached, true);
  assert.equal(data.claimed, false);
  assert.equal(data.labelVisible, true);
  assert.equal(data.labelText, "您已完成再次充值");
  assert.equal(data.receiveVisible, false);
  assert.equal(data.btnGetVisible, true);
  assert.equal(data.btnChargeVisible, false);
  // imgDesc 恒 [1][1].Description
  assert.equal(data.descSource, "fc_t6");
  assert.equal(data.weaponEff, "eff_sc1");
  assert.equal(data.effGrpVisible, true);
  assert.equal(data.iconRedDot, true);
  assert.equal(data.iconShow, true);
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
  assert.equal(tables.secondChargeConfMissing(),
    false);
});

test("再充数据: 已领态两钮皆隐", () => {
  const data = secondChargeSkinData({
    tables, job: 1,
    info: infoOf(5, 0b001, 0) });
  assert.equal(data.claimed, true);
  assert.equal(data.receiveVisible, true);
  assert.equal(data.btnGetVisible, false);
  assert.equal(data.btnChargeVisible, false);
  assert.equal(data.labelVisible, true);
  assert.equal(data.iconShow, false);
  assert.equal(data.iconRedDot, false);
});

test("再充数据: sum=1 未达写死门槛2", () => {
  // Count=1 已满仍未达: 充值钮显
  const data = secondChargeSkinData({
    tables, job: 2,
    info: infoOf(1, 0, 0) });
  assert.equal(data.sumReached, false);
  assert.equal(data.labelVisible, false);
  assert.equal(data.receiveVisible, false);
  assert.equal(data.btnGetVisible, false);
  assert.equal(data.btnChargeVisible, true);
  assert.equal(data.iconShow, true);
  // 职业2 weaponeff 缺失: effGrp 隐,
  // desc 仍取职业1 行
  assert.equal(data.weaponEff, null);
  assert.equal(data.effGrpVisible, false);
  assert.equal(data.descSource, "fc_t6");
});

test("再充数据: 无 info 按钮未赋值", () => {
  const data = secondChargeSkinData({
    tables, job: 1, info: null });
  assert.equal(data.loaded, false);
  assert.equal(data.btnChargeVisible, null);
  assert.equal(data.btnGetVisible, null);
  assert.equal(data.labelVisible, false);
  assert.equal(data.iconShow, null);
  assert.equal(data.items.length, 4);
  // 状态1+按钮1+缺行1
  assert.equal(data.unassigned, 3);
});

test("再充数据: 缺职业行/无表计数不崩", () => {
  const noJob = secondChargeSkinData({
    tables, job: 9,
    info: infoOf(2, 0, 0) });
  assert.equal(noJob.rowMissing, 1);
  assert.deepEqual(noJob.items, []);
  // 按钮判定不依赖配置行, 照常赋值
  assert.equal(noJob.btnGetVisible, true);
  const noInfo = secondChargeSkinData({
    tables, job: 1, info: { redDot: 0 } });
  assert.equal(noInfo.infoMissing, 1);
  assert.equal(noInfo.btnChargeVisible, null);
  const noTables = secondChargeSkinData({});
  assert.equal(noTables.confMissing, 1);
  assert.equal(noTables.descSource, null);
  assert.ok(noTables.unassigned >= 4);
});

test("再充数据: 签名与活动直读", () => {
  const data = secondChargeSkinData({
    tables, job: 1,
    activity: { getActivityInfo: (id) =>
      id === 10274 ? infoOf(2, 0, 0) : null } });
  assert.equal(data.loaded, true);
  assert.equal(data.sum, 2);
  assert.equal(
    secondChargeSkinSignature(data),
    JSON.stringify(data));
  assert.equal(secondChargeSkinSignature(null),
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
  `<e:Skin class="ActivitySecondChargeViewSkin"
     width="846" height="439"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <e:Group id="dragDropUI" width="844"
     height="437"/>
   <e:Image x="40" source="fc_bg2"/>
   <e:Image x="-55" y="-76" source="fc_p_2"/>
   <e:Group id="effGrp" x="117" y="210"/>
   <e:Image id="imgDesc" x="160" y="20"
     source="fc_t5"/>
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
   <e:Label id="label" text="您已完成首充"/>
  </e:Skin>`);
const skinFor = (name) => ({
  ItemBaseSkin: itemBaseSkin,
}[name] ?? null);

test("再充赋值: 可领态落清单", () => {
  const data = secondChargeSkinData({
    tables, job: 1,
    info: infoOf(2, 0, 1) });
  const list = buildDrawList(winSkin,
    { skinFor,
      listItemsFor:
        secondChargeListItemsFor(data) });
  const stats = applySecondChargeSkinData(
    list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.itemItems, 4);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("imgDesc").image.source,
    "fc_t6");
  assert.equal(byId("effGrp").visible, true);
  assert.equal(byId("effGrp")
    .runtimeData.weaponEff, "eff_sc1");
  assert.equal(byId("label").visible, true);
  assert.equal(byId("label").label.text,
    "您已完成再次充值");
  assert.equal(byId("receiveGroup").visible,
    false);
  assert.equal(byId("btnCharge").visible,
    false);
  assert.equal(byId("btnGetGfit").visible,
    true);
});

test("再充赋值: 已领/无 info 默认残留", () => {
  const claimed = secondChargeSkinData({
    tables, job: 1,
    info: infoOf(2, 0b001, 0) });
  const list1 = buildDrawList(winSkin,
    { skinFor,
      listItemsFor:
        secondChargeListItemsFor(claimed) });
  applySecondChargeSkinData(list1, claimed);
  const byId1 = (id) => list1.items.find(
    (i) => i.id === id);
  assert.equal(byId1("receiveGroup").visible,
    true);
  assert.equal(byId1("btnCharge").visible,
    false);
  assert.equal(byId1("btnGetGfit").visible,
    false);

  const empty = secondChargeSkinData({
    tables, job: 1, info: null });
  const list2 = buildDrawList(winSkin,
    { skinFor,
      listItemsFor:
        secondChargeListItemsFor(empty) });
  const stats2 = applySecondChargeSkinData(
    list2, empty);
  const byId2 = (id) => list2.items.find(
    (i) => i.id === id);
  // 皮肤默认残留: btnCharge 显/
  // btnGetGfit 隐/label 隐 (恒赋值)
  // 但 label 文案已被 open 改写
  assert.equal(byId2("btnCharge").visible,
    true);
  assert.equal(byId2("btnGetGfit").visible,
    false);
  assert.equal(byId2("label").visible, false);
  assert.equal(byId2("label").label.text,
    "您已完成再次充值");
  assert.equal(stats2.unassigned, 3);
});
