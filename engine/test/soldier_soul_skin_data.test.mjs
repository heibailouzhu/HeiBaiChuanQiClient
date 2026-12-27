// 兵魂面板 1:1 数据赋值测试: 合成
// soul 七表/皮肤镜像真实结构
// (SoldierSoulWinSkin/SoldierSoulTabSkin/
// CommonTarBtnWinSkin2/SoldierSoulOrder
// ViewSkin/FourImagesAttrItemCur·NextSkin/
// FourImagesCostItemSkin/ViewBgWin7Skin 的
// id 与 visible 默认与真实皮肤一致),
// 真实资源核对走 tools/check_skin_view.mjs
// soldiersoul=sample[0-3|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables } from "../src/config_tables.mjs";
import { SoldierSoulStore }
  from "../src/soldier_soul.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  soldierSoulSkinData, soldierSoulListItemsFor,
  applySoldierSoulSkinData,
  soldierSoulSkinSignature, soulRichSegments,
  soulChineseNumber, soulRefineAttrLine,
} from "../src/soldier_soul_skin_data.mjs";

// 真实表形: tab{type,tabImg,wpname,ruleid},
// 阶/级[pos][lv]{attr,cost,buffattr?},
// 星[pos][level]{attribute,consume,rate,
// limitMsg?}, 洗炼[pos]{consume,limitMsg},
// 替代[kind][pos][itemid]{idx,type,price,
// itemid}, 视图[type]{view,icon,showLimit?}
const tabRow = (type) => ({
  type, tabImg: `sw_bh_icon${type}`,
  wpname: `sw_bh_mc${type}`, ruleid: 86 + type });
const tables = new ConfigTables({
  soulWptableConfig: { 1: tabRow(1), 2: tabRow(2),
    3: tabRow(3), 4: tabRow(4) },
  soulWpViewConfig: {
    1: { type: 1, view: "app.SoldierSoulOrderView",
         icon: "sw_bh_bhjj" },
    2: { type: 2, view: "app.SoldierSoulLevelView",
         icon: "sw_bh_bhsj" },
    3: { type: 3, view: "app.SoldierSoulUpStarView",
         icon: "sw_bh_bhsx",
         showLimit: { zsLevel: 4 } },
    4: { type: 4,
         view: "app.SoldierSoulUpRefineView",
         icon: "sw_bh_bhxl",
         showLimit: { zsLevel: 4 } },
  },
  soulWeaponLorderConfig: {
    1: { 2: { pos: 1, lv: 2,
              attr: [{ type: 85, value: 600000 }],
              cost: [{ type: 0, id: 1059,
                       count: 1 }] },
         3: { pos: 1, lv: 3,
              attr: [{ type: 85, value: 900000 }],
              cost: [{ type: 0, id: 1059,
                       count: 2 }] } },
    2: { 0: { pos: 2, lv: 0,
              attr: [{ type: 88, value: 0 }],
              cost: [{ type: 0, id: 1060,
                       count: 0 }] },
         1: { pos: 2, lv: 1,
              attr: [{ type: 88, value: 30 }],
              cost: [{ type: 0, id: 1060,
                       count: 1 }] } },
    3: { 20: { pos: 3, lv: 20,
               attr: [{ type: 91, value: 100 }],
               cost: [{ type: 0, id: 1061,
                        count: 9 }] } },
    4: { 3: { pos: 4, lv: 3,
              attr: [{ type: 79, value: 50 }],
              buffattr: [{ type: 79, value: 50 },
                         { type: 83, value: 100 }],
              cost: [{ type: 0, id: 1062,
                       count: 1 }] },
         4: { pos: 4, lv: 4,
              attr: [{ type: 79, value: 80 }],
              buffattr: [{ type: 79, value: 80 }],
              cost: [{ type: 0, id: 1062,
                       count: 2 }] } },
  },
  soulWeaponLvConfig: {
    1: { 10: { pos: 1, lv: 10,
               attr: [{ type: 5, value: 400 }],
               cost: [] },
         11: { pos: 1, lv: 11,
               attr: [{ type: 5, value: 440 }],
               cost: [{ type: 0, id: 1063,
                        count: 1 }] } },
    4: { 15: { pos: 4, lv: 15,
               attr: [{ type: 6, value: 750 }],
               cost: [] },
         16: { pos: 4, lv: 16,
               attr: [{ type: 6, value: 800 }],
               cost: [{ type: 0, id: 1066,
                        count: 10 }] } },
  },
  soulWeaponstarConfig: {
    1: { 6: { pos: 1, level: 6, rate: 8500,
              attribute: [{ type: 9, value: 5 },
                          { type: 11, value: 9 },
                          { type: 79, value: 100 }],
              consume: [] },
         7: { pos: 1, level: 7, rate: 8500,
              limitMsg: "救主灵刃3阶后可升星",
              attribute: [{ type: 9, value: 6 },
                          { type: 11, value: 11 }],
              consume: [{ type: 0, id: 954,
                          count: 1 },
                        { type: 4, id: 4,
                          count: 10 }] } },
    3: { 12: { pos: 3, level: 12, rate: 3000,
               attribute: [{ type: 11, value: 30 }],
               consume: [] } },
  },
  soulWpRefiningConfig: {
    1: { type: 1, attribute: 11,
         consume: [{ type: 0, id: 480, count: 10 },
                   { type: 0, id: 1063,
                     count: 5 }],
         limitMsg: "救主灵刃7阶后可洗炼" },
  },
  soulWpReplaceConfig: {
    1: { 1: { 1059: { idx: 1, type: 1, pos: 1,
                      itemid: 1059,
                      price: { type: 4, id: 4,
                               count: 80 } },
              954: { idx: 2, type: 1, pos: 1,
                     itemid: 954,
                     price: { type: 4, id: 4,
                              count: 10 } } } },
    2: { 1: { 1063: { idx: 1, type: 2, pos: 1,
                      itemid: 1063,
                      price: { type: 4, id: 4,
                               count: 80 } },
              480: { idx: 2, type: 2, pos: 1,
                     itemid: 480,
                     price: { type: 4, id: 4,
                              count: 10 } } } },
  },
  StdItems: {
    480: { id: 480, name: "洗炼石", icon: 13200,
           showQuality: 2 },
    954: { id: 954, name: "星之碎片", icon: 13300,
           showQuality: 3 },
    1059: { id: 1059, name: "救主灵刃",
            icon: 13538, showQuality: 4 },
    1060: { id: 1060, name: "剧毒裁决",
            icon: 13539, showQuality: 4 },
    1061: { id: 1061, name: "霜之哀伤",
            icon: 13537, showQuality: 4 },
    1062: { id: 1062, name: "血饮狂刀",
            icon: 13540, showQuality: 4 },
    1063: { id: 1063, name: "救主灵刃碎片",
            icon: 13541, showQuality: 3 },
    1066: { id: 1066, name: "血饮狂刀碎片",
            icon: 13544, showQuality: 3 },
  },
  NumericalIcon: { 4: { name: "元宝", icon: 13123 } },
  GetItemRouteConfig: {
    1062: { itemid: 1062, Route: [28, 27],
            itemstr: "获取道具" } },
});
const storeWith = () => {
  const store = new SoldierSoulStore();
  store.loaded = true;
  const rows = [
    [1, 2, 6, 10, "5,100|11,20|47,500",
     "5,120|11,20|29,300"],
    [2, 0, 0, 0, "", ""],
    [3, 20, 12, 50, "5,999", "5,999"],
    [4, 3, 2, 15, "79,50", ""],
  ];
  for (const [id, o, s, l, top, refine] of rows)
    store.dic.set(id, { soulID: id, soulOrder: o,
      soulStar: s, soulLv: l, soulTopLine: top,
      soulRefine: refine });
  return store;
};
const base = {
  store: storeWith(), tables, circle: 5,
  level: 80, sectionOpenDay: 10,
  balanceFor: (type, id) => type === 0
    ? (id === 1062 ? 0 : 5) : 50,
};

test("兵魂数据: 升阶页签/红点/buff列/消耗", () => {
  const data = soldierSoulSkinData({
    ...base, tabIndex: 0, weaponIndex: 3 });
  assert.equal(data.title, "兵魂");
  assert.equal(data.viewKind, "order");
  assert.equal(data.viewSkinClass,
    "SoldierSoulOrderViewSkin");
  assert.equal(data.weaponId, 4);
  assert.equal(data.ruleId, 90);
  // 四视图页签 (转生5 升星/洗炼开放)
  assert.deepEqual(data.viewTabs.map((t) => t.type),
    [1, 2, 3, 4]);
  assert.equal(data.viewTabs[0].txtIcon1,
    "sw_bh_bhjj1");
  assert.equal(data.viewTabs[0].txtIcon2,
    "sw_bh_bhjj2");
  // 武器红点 kind1: pos1/2 余额够, pos3
  // 满阶无下一行, pos4 材料 0 不够
  assert.deepEqual(data.weaponTabs.map((w) => w.red),
    [1, 1, 0, 0]);
  assert.equal(data.redPoint1, true);
  assert.equal(data.redPoint2, true);
  const sub = data.sub;
  assert.equal(sub.curLVText, "当前阶数：3");
  assert.equal(sub.curOrderText, "三阶");
  assert.equal(sub.weaponTipsSource, "sw_bh_4");
  assert.deepEqual(sub.curItems.map((i) => i.text),
    ["吸血：+0.5%"]);
  // buffattr 双色富文本, 特殊列显+上移
  assert.equal(sub.specialCurVisible, true);
  assert.equal(sub.gCurVerticalCenter, 18);
  assert.equal(sub.curBuffItems[0].text,
    "吸血：+0.5%");
  assert.deepEqual(sub.curBuffItems[0].segments, [
    { text: "吸血：", color: "0xD48842" },
    { text: "+0.5%", color: "0xF4D1A4" }]);
  assert.equal(sub.nextBuffItems[0].segments[1]
    .color, "0x28ee01");
  // 消耗 0/2 不够红, txt_get 路由显
  assert.equal(sub.costs[0].text, "0/2");
  assert.equal(sub.costs[0].enough, false);
  assert.deepEqual(sub.txtGet,
    { text: "获取道具", visible: true,
      underline: true });
  assert.equal(sub.redPoint, 0);
  // 转生不足: 升星/洗炼页签过滤, tabIndex
  // 钳到末页 (升级), 红点 kind 随下标
  const low = soldierSoulSkinData({
    ...base, tabIndex: 3, circle: 2 });
  assert.deepEqual(low.viewTabs.map((t) => t.type),
    [1, 2]);
  assert.equal(low.viewKind, "level");
  // 满阶 pos3: lbMax 文案+消耗隐
  const max = soldierSoulSkinData({
    ...base, tabIndex: 0, weaponIndex: 2 });
  assert.equal(max.sub.lbMaxVisible, true);
  assert.equal(max.sub.lbMaxText,
    "霜之哀伤已达满阶");
  assert.equal(max.sub.curOrderText, "二十阶");
  assert.equal(max.sub.costVisible, false);
  assert.equal(max.sub.txtGet.visible, false);
});

test("兵魂数据: 升级/升星/替代材料", () => {
  const level = soldierSoulSkinData({
    ...base, tabIndex: 1, weaponIndex: 3 });
  assert.equal(level.viewKind, "level");
  assert.equal(level.sub.weaponNameSource,
    "sw_bh_mc4");
  assert.equal(level.sub.weaponTipsSource,
    "sw_bh_Lv_4");
  assert.equal(level.sub.curLVText, "当前等级：15");
  assert.equal(level.sub.curOrderText, "15");
  assert.deepEqual(level.sub.curItems
    .map((i) => i.text), ["体力加成：+7.5%"]);
  // 消耗 5/10, 无路由行 txt_get 隐
  assert.equal(level.sub.costs[0].text, "5/10");
  assert.equal(level.sub.txtGet.visible, false);
  // 非 id4 weaponTips 空串照赋
  const level1 = soldierSoulSkinData({
    ...base, tabIndex: 1, weaponIndex: 0 });
  assert.equal(level1.sub.weaponTipsSource, "");

  const star = soldierSoulSkinData({
    ...base, tabIndex: 2, weaponIndex: 0,
    checkedReplaceIdx: [1] });
  assert.equal(star.viewKind, "star");
  assert.equal(star.sub.lbTitle, "救主灵刃");
  assert.equal(star.sub.itemIconSource, "13538");
  // 6 星 xx1, 第 7 颗起背景
  assert.deepEqual(star.sub.stars
    .map((s) => s.source),
    [...Array(6).fill("forge_xx1"),
     ...Array(6).fill("forge_xxbg")]);
  // 双值行无色平文, 单值双色
  assert.equal(star.sub.curItems[0].text,
    "物攻：5 - 9");
  assert.deepEqual(star.sub.curItems[0].segments,
    [{ text: "物攻：5 - 9", color: null }]);
  assert.equal(star.sub.rateText,
    "当前成功率：85%\n失败会降星哟");
  assert.equal(star.sub.upTips.text,
    "救主灵刃3阶后可升星");
  // listGoods: type0 显持有/count,
  // type4 只显 count (十进制色)
  assert.equal(star.sub.goods[0].text, "5/1");
  assert.equal(star.sub.goods[0].bgSource,
    "quality_3");
  assert.equal(star.sub.goods[1].text, "10");
  assert.deepEqual(star.sub.goods[1].segments,
    [{ text: "10", color: "15779990" }]);
  assert.equal(star.sub.goods[1].bgSource,
    "quality_0");
  // 替代材料文案+勾选掩码 1<<1
  assert.equal(star.sub.money[0].text,
    "80元宝/个替换救主灵刃");
  assert.deepEqual(star.sub.money[0].segments
    .map((s) => s.color),
    ["2682369", "0xdcb789", "0xe68246"]);
  assert.equal(star.sub.money[0].checked, true);
  assert.equal(star.sub.selectMask, 2);
  // 满星 pos3: lbMax 显/rate 空/listMoney 隐
  const maxStar = soldierSoulSkinData({
    ...base, tabIndex: 2, weaponIndex: 2 });
  assert.equal(maxStar.sub.lbMaxVisible, true);
  assert.equal(maxStar.sub.rateText, "");
  assert.equal(maxStar.sub.moneyVisible, false);
  assert.equal(maxStar.sub.money.length, 0);
  assert.equal(maxStar.sub.stars[11].source,
    "forge_xx2");
});

test("兵魂数据: 洗炼待替换/回包态/未知透出", () => {
  const refine = soldierSoulSkinData({
    ...base, tabIndex: 3, weaponIndex: 0,
    checkedReplaceIdx: [2] });
  assert.equal(refine.viewKind, "refine");
  assert.equal(refine.sub.lbShowDesc.text,
    "查看详情");
  assert.equal(refine.sub.btnReplaceVisible, true);
  assert.equal(refine.sub.lbFailVisible, false);
  // 当前属性十进制色; type47 未映射平文
  assert.equal(refine.sub.curItems[0].text,
    "体力上限：+100");
  assert.deepEqual(refine.sub.curItems[0].segments
    .map((s) => s.color), ["14214305", "14214305"]);
  assert.equal(refine.sub.curItems[2].raw,
    "生命回复： +500");
  // 待替换 sort: 5 升/11 平/29 无同 type
  // 残留初值 1 升 (怪癖)
  assert.deepEqual(refine.sub.newItems
    .map((i) => i.sort), [1, 0, 1]);
  assert.equal(refine.sub.upTips.text,
    "救主灵刃7阶后可洗炼");
  assert.equal(refine.sub.goods[0].text, "5/10");
  assert.equal(refine.sub.goods[0].enough, false);
  assert.equal(refine.sub.selectMask, 4);
  // 自动替换态: lbReplaceState 显, 新列自比全平
  const auto = soldierSoulSkinData({
    ...base, tabIndex: 3, weaponIndex: 0,
    refineOutcome: "auto" });
  assert.equal(auto.sub.lbReplaceStateVisible,
    true);
  assert.equal(auto.sub.btnReplaceVisible, false);
  assert.deepEqual(auto.sub.newItems
    .map((i) => i.sort), [0, 0, 0]);
  // 失败态: lbFail 显, 新列空
  const fail = soldierSoulSkinData({
    ...base, tabIndex: 3, weaponIndex: 0,
    refineOutcome: "fail" });
  assert.equal(fail.sub.lbFailVisible, true);
  assert.equal(fail.sub.newItems.length, 0);
  // top==refine 视无待替换 (pos3)
  const same = soldierSoulSkinData({
    ...base, tabIndex: 3, weaponIndex: 2 });
  assert.equal(same.sub.btnReplaceVisible, false);
  assert.equal(same.sub.newItems.length, 0);
  // 余额/开放条件未喂: 红点与页签未知计数
  const unknown = soldierSoulSkinData({
    store: storeWith(), tables, tabIndex: 0,
    weaponIndex: 0, balanceFor: null });
  assert.equal(unknown.weaponTabs[0].red, null);
  assert.ok(unknown.redUnknown >= 1);
  assert.ok(unknown.balanceUnknown >= 1);
  assert.ok(unknown.openUnknown >= 1);
  assert.equal(unknown.viewTabs.length, 4);
  assert.notEqual(soldierSoulSkinSignature(refine),
    soldierSoulSkinSignature(unknown));
});

const WIN_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="SoldierSoulWinSkin" width="912"
  height="646" xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
 <app:UIViewFrame id="dragDropUI"
   skinName="ViewBgWin7Skin"/>
 <e:Group width="864" height="562" x="22" y="56">
  <e:Scroller height="542" x="3" y="14">
   <e:TabBar id="weaponTab" x="13" y="22"
     itemRendererSkinName="SoldierSoulTabSkin">
    <e:layout><e:VerticalLayout gap="12"
      paddingLeft="8"/></e:layout>
   </e:TabBar>
  </e:Scroller>
  <e:Group id="infoGrp" width="709" height="562"
    y="0" right="0"/>
 </e:Group>
 <e:TabBar id="tabBar" width="45" height="552"
   y="50" x="908"
   itemRendererSkinName="CommonTarBtnWinSkin2">
  <e:layout><e:VerticalLayout gap="-11"/>
  </e:layout>
 </e:TabBar>
 <e:Image id="redPoint1" x="1046" y="85"
   visible="false"/>
 <e:Image id="redPoint2" x="1046" y="165"
   visible="false"/>
 <app:RuleTipsButton id="ruleTips" label=""
   x="185" y="65"/>
</e:Skin>`;
const ORDER_SKIN = `<?xml version="1.0"?>
<e:Skin class="SoldierSoulOrderViewSkin"
  width="709" height="562"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
 <e:Group width="709" height="562">
  <e:BitmapLabel id="curOrder" text="二十阶"
    width="27" verticalCenter="-192"
    horizontalCenter="-254"/>
  <e:Button id="btnUp" label="立即升阶"
    skinName="Btn9Skin" horizontalCenter="-9"
    verticalCenter="230"/>
  <e:Label id="curLV" text="当前等级:9" y="259"
    left="141"/>
  <e:Label id="nextLv" text="下一等级:10" y="259"
    left="400"/>
  <e:List id="gCurList" name="list"
    itemRendererSkinName="FourImagesAttrItemCurSkin"
    verticalCenter="17" horizontalCenter="-121">
   <e:layout><e:VerticalLayout gap="6"/></e:layout>
  </e:List>
  <e:List id="gNextList" name="list"
    itemRendererSkinName="FourImagesAttrItemNextSkin"
    verticalCenter="17" horizontalCenter="126">
   <e:layout><e:VerticalLayout gap="6"/></e:layout>
  </e:List>
  <e:Label id="lbMax" text="青龙之魂已达满阶"
    x="268" y="421"/>
  <e:Label id="lbMax0" text="已满阶" x="428"
    y="299" visible="false"/>
  <e:List id="costList" x="134" y="419"
    itemRendererSkinName="FourImagesCostItemSkin">
   <e:layout><e:VerticalLayout gap="4"/></e:layout>
  </e:List>
  <e:Label id="txt_get" text="获取道具" bottom="37"
    right="84"/>
  <e:Label id="specialCurLab" text="血饮BUFF属性："
    x="141" y="324" visible="false"/>
  <e:Label id="specialNextLab" text="血饮BUFF属性："
    x="400" y="324" visible="false"/>
  <e:List id="gCurList0" name="list"
    itemRendererSkinName="FourImagesAttrItemCurSkin"
    horizontalCenter="-121" y="348" visible="false">
   <e:layout><e:VerticalLayout gap="-2"/></e:layout>
  </e:List>
  <e:List id="gNextList0" name="list"
    itemRendererSkinName="FourImagesAttrItemNextSkin"
    horizontalCenter="126" y="347" visible="false">
   <e:layout><e:VerticalLayout gap="-5"/></e:layout>
  </e:List>
  <e:Image id="weaponTips" right="27" top="40"
    source="sw_bh_1"/>
  <e:Image id="redPoint" x="386" y="484"
    visible="false"/>
 </e:Group>
</e:Skin>`;
const SKINS = {
  ViewBgWin7Skin: `<?xml version="1.0"?>
<e:Skin class="ViewBgWin7Skin" width="912"
  height="646" xmlns:e="http://ns.egret.com/eui">
 <e:Group>
  <e:Label id="txt_name" size="24" top="17"
    horizontalCenter="0"/>
 </e:Group>
</e:Skin>`,
  SoldierSoulTabSkin: `<?xml version="1.0"?>
<e:Skin class="SoldierSoulTabSkin" width="131"
  height="119" states="up,down"
  xmlns:e="http://ns.egret.com/eui">
 <e:Image source="sw_bh_icon0"/>
 <e:Image id="weaponIcon" source="sw_bh_icon3"
   y="12" x="30"/>
 <e:Image id="weaponName" source="sw_bh_mc1"
   y="84" x="21"/>
 <e:Image id="redPoint" x="93" y="4"
   visible="false"/>
</e:Skin>`,
  CommonTarBtnWinSkin2: `<?xml version="1.0"?>
<e:Skin class="CommonTarBtnWinSkin2" width="39"
  height="111" states="up,down"
  xmlns:e="http://ns.egret.com/eui">
 <e:Image id="txtIcon1" width="39" height="111"
   visible.up="false" source="hc_tab_hc1"/>
 <e:Image id="txtIcon2" width="39" height="111"
   visible.down="false" source="hc_tab_hc2"/>
</e:Skin>`,
  FourImagesAttrItemCurSkin: `<?xml version="1.0"?>
<e:Skin class="FourImagesAttrItemCurSkin"
  width="183" height="22"
  xmlns:e="http://ns.egret.com/eui">
 <e:Label id="txt_cur" text="体力加成：+0%"
   size="20" left="1"/>
 <e:Image id="arrow" source="com_jiantoux2"
   visible="false"/>
</e:Skin>`,
  FourImagesAttrItemNextSkin: `<?xml version="1.0"?>
<e:Skin class="FourImagesAttrItemNextSkin"
  width="162" height="25"
  xmlns:e="http://ns.egret.com/eui">
 <e:Label id="txt_next" text="体力上限：+50"
   size="20" left="0"/>
</e:Skin>`,
  FourImagesCostItemSkin: `<?xml version="1.0"?>
<e:Skin class="FourImagesCostItemSkin" width="221"
  height="29" xmlns:e="http://ns.egret.com/eui">
 <e:Label id="txtCost" text="3124/9527" x="90"/>
 <e:Image id="iconGoods" x="51" source="13107"
   width="60" height="60"/>
</e:Skin>`,
  Btn9Skin: `<?xml version="1.0"?>
<e:Skin class="Btn9Skin" states="up,down"
  xmlns:e="http://ns.egret.com/eui">
 <e:Label id="labelDisplay" text="button"/>
</e:Skin>`,
};
const skinFor = (name) => SKINS[name]
  ? parseExmlSkin(SKINS[name]) : null;

test("兵魂赋值: Win+子视图合并清单", () => {
  const data = soldierSoulSkinData({
    ...base, tabIndex: 0, weaponIndex: 3 });
  const listItemsFor = soldierSoulListItemsFor(data);
  const list = buildDrawList(parseExmlSkin(WIN_SKIN),
    { skinFor, listItemsFor });
  const subList = buildDrawList(
    parseExmlSkin(ORDER_SKIN),
    { skinFor, listItemsFor });
  const subNodes = subList.items.length;
  const stats = applySoldierSoulSkinData(list,
    data, { subList });
  assert.equal(stats.weaponTabs, 4);
  assert.equal(stats.viewTabs, 4);
  assert.equal(stats.attrItems, 2);
  assert.equal(stats.buffItems, 3);
  assert.equal(stats.costItems, 1);
  assert.equal(stats.redDots, 2);
  assert.equal(stats.subNodes, subNodes);
  assert.deepEqual(stats.hostMissing, []);
  const title = list.items.find(
    (i) => i.id === "txt_name");
  assert.equal(title.runtimeData.text, "兵魂");
  // 子视图节点路径在 infoGrp/curPanel 下,
  // 矩形已偏移 infoGrp 原点
  const curLV = list.items.find(
    (i) => i.id === "curLV");
  assert.ok(curLV.path.includes("/curPanel/"));
  assert.equal(curLV.runtimeData.text,
    "当前阶数：3");
  const infoGrp = list.items.find(
    (i) => i.id === "infoGrp");
  assert.ok(curLV.rect.x >= infoGrp.rect.x);
  // buff 列显, gCurList verticalCenter 18
  // 平移 (皮肤 17 -> +1)
  const gCur = list.items.find(
    (i) => i.id === "gCurList");
  assert.equal(gCur.runtimeData.verticalCenter,
    18);
  assert.equal(list.items.find(
    (i) => i.id === "specialCurLab").visible,
    true);
  assert.equal(list.items.find(
    (i) => i.id === "redPoint1").visible, true);
  assert.equal(list.items.find(
    (i) => i.id === "ruleTips")
    .runtimeData.ruleId, 90);
  const icons = list.items
    .filter((i) => i.id === "weaponIcon")
    .map((i) => i.runtimeData.source);
  assert.deepEqual(icons, ["sw_bh_icon1",
    "sw_bh_icon2", "sw_bh_icon3", "sw_bh_icon4"]);
});

test("兵魂富文本/中文数字/未加载皮肤默认", () => {
  const rich = soulRichSegments(
    "|C:2682369&T:80|C:0xdcb789&T:元宝/个替换"
    + "|C:0xe68246&T:救主灵刃|");
  assert.equal(rich.text, "80元宝/个替换救主灵刃");
  assert.deepEqual(rich.segments.map((s) => s.color),
    ["2682369", "0xdcb789", "0xe68246"]);
  // 末段无闭合 + 下划线剥除
  assert.equal(soulRichSegments(
    "|C:15779990&T:10").text, "10");
  const u = soulRichSegments(
    "|C:0xe68246&T:<u>查看详情</u>|");
  assert.equal(u.text, "查看详情");
  assert.equal(u.underline, true);
  assert.equal(soulChineseNumber(0), "零");
  assert.equal(soulChineseNumber(10), "十");
  assert.equal(soulChineseNumber(21), "二十一");
  assert.equal(soulChineseNumber(99), "九十九");
  assert.equal(soulChineseNumber(100), "");
  // 洗炼百分比型集合少 35: 有色但不折百分比;
  // 未映射色平文多一空格
  assert.equal(soulRefineAttrLine(
    { type: 35, value: 100 }),
    "|C:14325396&T:魔法躲避：|"
    + "|C:14325396&T:+100|");
  assert.equal(soulRefineAttrLine(
    { type: 47, value: 100 }), "生命回复： +100");
  // 配置未喂: 标题仍赋, 页签/子视图不喂
  const empty = soldierSoulSkinData({});
  assert.equal(empty.loaded, false);
  assert.equal(empty.title, "兵魂");
  assert.equal(empty.viewTabs.length, 0);
  assert.equal(empty.sub, null);
  const list = buildDrawList(parseExmlSkin(WIN_SKIN),
    { skinFor,
      listItemsFor: soldierSoulListItemsFor(empty) });
  const stats = applySoldierSoulSkinData(list,
    empty);
  assert.equal(stats.weaponTabs, 0);
  assert.equal(stats.viewTabs, 0);
  assert.equal(stats.subNodes, 0);
  assert.deepEqual(stats.hostMissing, []);
});
