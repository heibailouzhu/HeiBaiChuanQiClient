// 时装面板 1:1 数据赋值测试: 合成
// FashionStore/配置/皮肤镜像真实结构
// (FashionSkin 的 id 与 visible 默认与真实
// 皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs
// fashion=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { FashionStore } from "../src/fashion.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  fashionSkinData, fashionListItemsFor,
  applyFashionSkinData, fashionSkinSignature,
  FASHION_DESC_SUIT,
} from "../src/fashion_skin_data.mjs";

// 真实表形: FashionattributeConfig[type][id]
// {type,tabImg,id,con,name,display,wear,
// consume[{type,id,count}],itemId};
// FashionupgradeConfig[id][lv]
// {id,lv,consume?,attribute[{type,value}]},
// lv0 无 consume。type1 tabImg=sz_tab_t2、
// type2=sz_tab_t1 互换同真实表。
const ATTR = (base) => [
  { type: 76, value: base }, { type: 77, value: base + 1 },
  { type: 5, value: base * 10 }];
function upRows(id, maxLv, itemId) {
  const rows = {};
  for (let lv = 0; lv <= maxLv; lv++)
    rows[lv] = { id, lv, attribute: ATTR(lv + 1),
      ...(lv ? { consume: [{ type: 0, id: itemId,
        count: lv }] } : {}) };
  return rows;
}
const tables = new ConfigTables({
  FashionattributeConfig: {
    1: {
      1: { type: 1, tabImg: "sz_tab_t2", id: 1,
        con: 10040, name: "武器甲", display: 1,
        wear: 1, consume: [{ type: 0, id: 41,
          count: 1 }], itemId: 41 },
      2: { type: 1, tabImg: "sz_tab_t2", id: 2,
        con: 10041, name: "武器乙", display: 2,
        wear: 1, consume: [{ type: 0, id: 42,
          count: 1 }], itemId: 42 },
    },
    2: {
      501: { type: 2, tabImg: "sz_tab_t1", id: 501,
        con: 13288, name: "衣服甲", display: 1,
        wear: 1, consume: [{ type: 0, id: 490,
          count: 1 }], itemId: 490 },
    },
    3: {
      800: { type: 3, tabImg: "sz_tab_t3", id: 800,
        con: 13475, name: "套装甲", display: 1,
        wear: 1, consume: [{ type: 0, id: 1008,
          count: 1 }], itemId: 1008 },
    },
  },
  FashionupgradeConfig: {
    1: upRows(1, 2, 41), 2: upRows(2, 2, 42),
    501: upRows(501, 1, 490), 800: upRows(800, 1, 1008),
  },
  FashionsetConfig: { cover: [[1, 3], [2, 3],
    [1, 2, 3]], openlv: 25, serveropenday: 1 },
  StdItems: {
    41: { id: 41, name: "时装卡甲", icon: 13041 },
    42: { id: 42, name: "时装卡乙", icon: 13042 },
    490: { id: 490, name: "时装卡丙", icon: 13490 },
    1008: { id: 1008, name: "时装卡丁", icon: 14008 },
  },
});
function storeFor(entries) {
  const store = new FashionStore();
  for (const e of entries) store.dic.set(e.id, e);
  store.loaded = true;
  return store;
}
// 背包只有 41 卡 1 张
const balanceFor = (type, id) =>
  type === 0 ? (id === 41 ? 1 : 0) : null;

test("时装数据: 页签互换图/佩戴选中/升级消耗", () => {
  const store = storeFor([
    { id: 1, state: 0, lv: 1 },
    { id: 2, state: 1, lv: 2 }]);
  const data = fashionSkinData({
    store, tables, balanceFor });
  assert.equal(data.loaded, true);
  assert.deepEqual(data.tabs.map((t) => t.tabImg),
    ["sz_tab_t2", "sz_tab_t1", "sz_tab_t3"]);
  // 页签1: id1 下一级 consume 41x2 余额1 不够,
  // id2 满级不重置 -> 红点隐; 页签2/3 未拥有
  // 激活卡余额 0 -> 隐
  assert.deepEqual(data.tabs.map((t) => t.redVisible),
    [false, false, false]);
  // 无 openId: 选中随佩戴行 id2 (下标1)
  assert.equal(data.tabIndex, 0);
  assert.equal(data.selectedIndex, 1);
  assert.equal(data.selectedId, 2);
  assert.equal(data.items[1].signVisible, true);
  assert.equal(data.items[1].effectVisible, true);
  assert.equal(data.items[0].lvText, "1级");
  assert.equal(data.items[0].iconSource, "10040");
  // id1 红点: 下一级 41x2 余额1 不够隐;
  // id2 满级隐
  assert.deepEqual(data.items.map((i) => i.redVisible),
    [false, false]);
  // 选中已拥有佩戴中: 升级组+不展示, 满级
  // list_cost 隐
  assert.equal(data.lvGrpVisible, true);
  assert.equal(data.btnWearVisible, true);
  assert.equal(data.btnWearLabel, "不展示");
  assert.equal(data.btnActivatVisible, false);
  assert.equal(data.listCostVisible, false);
  assert.equal(data.costs.length, 0);
  // 属性 lv2>0: 当前/下一级标题, 满级文案
  assert.equal(data.attr.curDescText, "当前属性加成");
  assert.equal(data.attr.nextDescText, "当前时装已达满级！");
  assert.equal(data.attr.nextDescVisible, true);
  assert.equal(data.attr.descVisible, false);
  assert.deepEqual(data.attr.curLines.map((l) => l.text),
    ["攻魔道：3 - 4", "体力上限：+30"]);
  assert.equal(data.attr.curLines[0].segments[1].color,
    "0xcbc2b2");
});

test("时装数据: 未拥有激活态/openId 定页签选中", () => {
  const store = storeFor([{ id: 2, state: 1, lv: 1 }]);
  // openId=501 (type2) -> 页签下标1 选中衣服甲
  const data = fashionSkinData({
    store, tables, balanceFor, openId: 501 });
  assert.equal(data.tabIndex, 1);
  assert.equal(data.selectedId, 501);
  assert.equal(data.btnActivatVisible, true);
  assert.equal(data.btnWearVisible, false);
  assert.equal(data.lvGrpVisible, false);
  // 激活卡 490 余额0: 红点隐, 消耗 0/1
  assert.equal(data.activationRedVisible, false);
  assert.equal(data.listCostVisible, true);
  assert.equal(data.costs[0].text, "0/1");
  assert.equal(data.costs[0].iconSource, "13490");
  assert.equal(data.costs[0].segments[0].color,
    "0xe50000");
  // lv0 属性: 激活后标题橙+说明显+下一级隐
  assert.equal(data.attr.curDescText, "激活后属性加成");
  assert.equal(data.attr.curDescColor, "0xff7700");
  assert.equal(data.attr.descVisible, true);
  assert.equal(data.attr.nextDescVisible, false);
  assert.deepEqual(data.attr.curLines.map((l) => l.text),
    ["攻魔道：1 - 2", "体力上限：+10"]);
  assert.equal(data.attr.nextLines.length, 0);
  // 页签1 红点: id1 未拥有卡41 余额1 够 -> 红
  assert.equal(data.tabs[0].redVisible, true);
  // 点击选中模拟: type1 页签选下标0 (未拥有)
  const clicked = fashionSkinData({
    store, tables, balanceFor, tabIndex: 0,
    selectedIndex: 0 });
  assert.equal(clicked.selectedId, 1);
  assert.equal(clicked.items[0].effectVisible, true);
  assert.equal(clicked.items[1].effectVisible, false);
  assert.equal(clicked.items[1].signVisible, true);
  assert.equal(clicked.activationRedVisible, true);
});

test("时装数据: 套装说明/已拥有未佩戴/下一级属性", () => {
  const store = storeFor([{ id: 800, state: 0, lv: 0 }]);
  const data = fashionSkinData({
    store, tables, balanceFor, tabIndex: 2 });
  assert.equal(data.selectedId, 800);
  assert.equal(data.btnWearLabel, "展 示");
  assert.equal(data.lvGrpVisible, true);
  // 下一级 lv1 consume 1008x1 余额0 红点隐
  assert.equal(data.lvRedVisible, false);
  assert.equal(data.costs[0].text, "0/1");
  // lv0 已拥有: 属性走激活后分支, 套装说明
  assert.equal(data.attr.suit, true);
  assert.equal(data.attr.descText, FASHION_DESC_SUIT);
  assert.equal(data.attr.descVisible, true);
  // state 非0/1 也「不展示」
  const odd = fashionSkinData({
    store: storeFor([{ id: 800, state: 7, lv: 1 }]),
    tables, balanceFor, tabIndex: 2 });
  assert.equal(odd.btnWearLabel, "不展示");
  assert.equal(odd.items[0].signVisible, false);
  assert.equal(odd.attr.nextDescText, "当前时装已达满级！");
});

test("时装数据: 空页签默认态/余额未知/签名", () => {
  // tabIndex 越界 type 无行: 皮肤默认
  const empty = fashionSkinData({
    store: storeFor([]), tables, balanceFor,
    tabIndex: 9 });
  assert.equal(empty.items.length, 0);
  assert.equal(empty.selectedId, null);
  assert.equal(empty.btnActivatVisible, false);
  assert.equal(empty.listCostVisible, true);
  assert.equal(empty.attr.curDescVisible, false);
  assert.equal(empty.attr.descVisible, false);
  assert.equal(empty.unassigned, 2);
  // 余额未知: 红点隐+计数, 消耗 haveKnown 假
  const unknown = fashionSkinData({
    store: storeFor([]), tables, balanceFor: null });
  assert.equal(unknown.selectedId, 1);
  assert.equal(unknown.activationRedVisible, false);
  assert.ok(unknown.redUnknown > 0);
  assert.equal(unknown.costs[0].haveKnown, false);
  assert.equal(unknown.balanceUnknown, 1);
  assert.notEqual(fashionSkinSignature(unknown),
    fashionSkinSignature(empty));
  assert.equal(fashionSkinSignature(null), "none");
});

const TAB_SKIN = `<e:Skin class="CommonTarBtnItemSkin3"
  width="85" height="33"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*" states="up,down">
  <e:Image source="sz_tab_1"/>
  <e:Image id="barText" source="sz_tab_t1"/>
  <app:RedDotControl id="redDot" width="20"
    height="20" x="68.5" y="-2" visible="false"/>
</e:Skin>`;
const ITEM_SKIN = `<e:Skin class="FashionNewListItem"
  width="80" height="83"
  xmlns:e="http://ns.egret.com/eui">
  <e:Image y="4" x="10" source="quality_0"/>
  <e:Image id="icon" source=""/>
  <e:Image id="sign" source="sz_chuandai"
    visible="false"/>
  <e:Label id="txtName" text="蓝色欧罗巴" y="64"
    size="14" width="80"/>
  <e:Label id="Lv" text="" x="10" y="46" width="60"
    size="16"/>
  <e:Image id="effect" source="sz_xuanzhong"
    visible="false"/>
  <e:Image id="redPoint" source="common_hongdian"
    x="57" y="2" visible="false"/>
</e:Skin>`;
const COST_SKIN = `<e:Skin class="FourImagesCostItemSkin"
  width="221" height="29"
  xmlns:e="http://ns.egret.com/eui">
  <e:Label text="消耗:" x="7" y="7" size="17"/>
  <e:Label id="txtCost" text="3124/9527" x="90" y="7"
    size="17"/>
  <e:Image id="iconGoods" x="51" y="-4"
    source="13107" width="60" height="60"/>
</e:Skin>`;
const SKIN = `<e:Skin class="FashionSkin" width="384"
  height="447" xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <e:Image source="sz_bg_1_png"/>
  <e:Scroller id="scroller" width="361" height="94">
    <e:List id="list"
      itemRendererSkinName="FashionNewListItem">
      <e:layout><e:HorizontalLayout gap="-1"/></e:layout>
    </e:List>
  </e:Scroller>
  <e:Group width="378" height="396" x="3" y="48">
    <app:FashionBtnItemView id="attack" label=""
      x="30" y="6" skinName="Btn18Skin"/>
    <app:FashionBtnItemView id="await" label=""
      x="30" y="80" skinName="Btn17Skin"/>
    <app:FashionBtnItemView id="walk" label=""
      x="295" y="4" skinName="Btn19Skin"/>
    <app:FashionBtnItemView id="run" label=""
      x="294" y="80" skinName="Btn20Skin"/>
    <e:Button id="btn_activat" label="激 活" x="193"
      y="352" width="113" height="46" visible="false">
      <e:skinName><e:Skin states="up,down,disabled">
        <e:Image source="btn_apay"/>
        <e:Label id="labelDisplay" size="22"/>
      </e:Skin></e:skinName>
    </e:Button>
    <app:RedDotControl id="activationRed" x="265"
      y="347" visible="false"/>
    <e:Group id="lvGrp" width="85" height="40" x="283"
      y="350" visible="false">
      <e:Button id="btn_upgrade" label="升 级" x="-1"
        y="2" width="113" height="46">
        <e:skinName><e:Skin states="up,down,disabled">
          <e:Image source="btn_apay"/>
          <e:Label id="labelDisplay" size="22"/>
        </e:Skin></e:skinName>
      </e:Button>
      <app:RedDotControl id="lvRed" x="71" y="-2"
        visible="false"/>
    </e:Group>
    <e:Button id="btn_wear" label="展 示" x="193"
      y="352" width="113" height="46" visible="false">
      <e:skinName><e:Skin states="up,down,disabled">
        <e:Image source="btn_apay"/>
        <e:Label id="labelDisplay" size="22"/>
      </e:Skin></e:skinName>
    </e:Button>
    <e:Label id="txt_get" text="" x="77" y="358"
      size="16"/>
    <e:List id="list_cost" x="-3" y="300"
      itemRendererSkinName="FourImagesCostItemSkin">
      <e:layout><e:VerticalLayout gap="2"/></e:layout>
    </e:List>
    <e:Group id="bodyContainer" x="190" y="123"/>
  </e:Group>
  <e:Group id="fashionAtrrGroup" x="405" y="-18"/>
  <e:TabBar id="tabBar"
    itemRendererSkinName="CommonTarBtnItemSkin3"
    x="16" y="258">
    <e:layout><e:HorizontalLayout gap="0"/></e:layout>
  </e:TabBar>
  <e:Label id="txt_max" text="" x="118" y="393"
    size="18" visible="false"/>
</e:Skin>`;

test("时装赋值: 绘制清单页签/列表/消耗/属性合成", () => {
  const skins = {
    CommonTarBtnItemSkin3: parseExmlSkin(TAB_SKIN),
    FashionNewListItem: parseExmlSkin(ITEM_SKIN),
    FourImagesCostItemSkin: parseExmlSkin(COST_SKIN),
  };
  const store = storeFor([
    { id: 1, state: 0, lv: 1 },
    { id: 2, state: 1, lv: 1 }]);
  const data = fashionSkinData({
    store, tables, balanceFor });
  // 选中佩戴 id2 lv1: 下一级 consume 42x2
  assert.equal(data.selectedId, 2);
  assert.equal(data.costs[0].text, "0/2");
  const list = buildDrawList(parseExmlSkin(SKIN), {
    skinFor: (name) => skins[name] ?? null,
    listItemsFor: fashionListItemsFor(data),
  });
  const stats = applyFashionSkinData(list, data);
  assert.equal(stats.tabItems, 3);
  assert.equal(stats.fashionItems, 2);
  assert.equal(stats.costItems, 1);
  assert.equal(stats.attrItems, 4);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.modelUnassigned, 1);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("btn_wear").visible, true);
  assert.equal(byId("btn_activat").visible, false);
  assert.equal(byId("lvGrp").visible, true);
  assert.equal(byId("txt_max").runtimeData.unassigned,
    true);
  const names = list.items.filter(
    (i) => i.id === "txtName")
    .map((i) => i.label.text);
  assert.deepEqual(names, ["武器甲", "武器乙"]);
  const signs = list.items.filter(
    (i) => i.id === "sign").map((i) => i.visible);
  assert.deepEqual(signs, [false, true]);
  const curDesc = byId("txt_cur_desc");
  assert.equal(curDesc.label.text, "当前属性加成");
  assert.equal(curDesc.effectiveVisible, true);
  const nextDesc = byId("txt_next_desc");
  assert.equal(nextDesc.label.text, "下一级属性加成");
});
