// 强化面板 1:1 数据赋值测试: 合成
// StrengthenStore/配置/皮肤镜像真实结构
// (StrengthenSkin 的 id 与 visible 默认与
// 真实皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs
// strengthen=sample[-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { StrengthenStore } from "../src/strengthen.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  strengthenSkinData, strengthenListItemsFor,
  applyStrengthenSkinData, strengthenSkinSignature,
  strengthenOverLength, STRENGTHEN_POINTS,
} from "../src/strengthen_skin_data.mjs";

// 真实表形: EquipStrengthenConfig[pos][lv]
// {pos,lv,attrnew,cost,limit?}, lv1 起无 lv0;
// AttrLookupConfig[1] {name,attrnew}
function equipRow(pos, lv, attrnew, cost, limit) {
  return { pos, lv, id: pos * 100 + lv, attrnew,
    cost: cost ?? [{ type: 0, id: 411, count: lv },
      { type: 2, id: 2, count: 100 * lv }],
    ...(limit ? { limit } : {}) };
}
const ATTRNEW = (base) => [
  { type: 76, value: base }, { type: 77, value: base + 1 },
  { type: 5, value: base * 10 },
  { type: 21, value: 1 }, { type: 23, value: 2 },
  { type: 25, value: 0 }, { type: 27, value: 0 }];
const tables = new ConfigTables({
  EquipStrengthenConfig: {
    1: { 5: equipRow(1, 5, ATTRNEW(5)),
      6: equipRow(1, 6, ATTRNEW(6)) },
    2: { 3: equipRow(2, 3, ATTRNEW(3)) },
    3: { 4: equipRow(3, 4, ATTRNEW(4)),
      5: equipRow(3, 5, ATTRNEW(9)) },
    8: { 7: equipRow(8, 7, ATTRNEW(7)) },
  },
  AttrLookupConfig: {
    1: { id: 1,
      name: [1, 2, 3, 4, 5, 6, 7, 8].map((equipid) => ({
        equipid, equippc: {
          equippcid: `icon${equipid}2`,
          equipname: `t${equipid}` } })),
      attrnew: [
        { att: [76, 77], des: "全职业攻击" },
        { att: [5], des: "体力上限" },
        { att: [21, 23], des: "物防" },
        { att: [25, 27], des: "魔御" }] },
  },
  StdItems: { 411: { id: 411, name: "强化石", icon: 13123 } },
  NumericalIcon: { 2: { type: 2, name: "绑定金币",
    icon: "icon_bindcoin" } },
});
function storeFor(lvs) {
  const store = new StrengthenStore();
  store.dic[1] = lvs.map((lv, i) => ({ pos: i + 1, lv }));
  return store;
}
const balanceFor = (type, id) =>
  type === 0 && id === 411 ? 3
    : type === 2 ? 25000 : null;

test("强化数据: 最低部位选中/前槽当前行/消耗", () => {
  // pos3 lv4 最低 (pos2 lv3 更低? 否 3<4)
  // 用 lv: [5,6,4,6,6,6,6,7] 最低 pos3
  const data = strengthenSkinData({
    store: storeFor([5, 6, 4, 6, 6, 6, 6, 7]),
    tables, balanceFor });
  assert.equal(data.loaded, true);
  assert.equal(data.selectPos, 3);
  assert.equal(data.selectPosLv, 4);
  assert.equal(data.minIndex, 2);
  // 当前行取前一槽 e[1]=pos2 lv6: 配置无
  // pos2 lv6 行 -> u 缺失, desc1 为 :0
  assert.equal(data.curEntryPos, 2);
  assert.equal(data.curEntryLv, 6);
  assert.equal(data.curRowExists, false);
  assert.equal(data.nextRowExists, true);
  assert.equal(data.descText, "腰带部位:4级");
  assert.equal(data.desc2Text, "5级");
  assert.equal(data.txtMaxVisible, false);
  assert.equal(data.group2Visible, true);
  assert.equal(data.selectImgSource, "icon32");
  assert.equal(data.selectNameSource, "t3");
  assert.deepEqual(data.attrRows.map((r) => r.desc1),
    ["全职业攻击:0", "体力上限:0", "物防:0", "魔御:0"]);
  assert.deepEqual(data.attrRows.map((r) => r.desc2),
    ["全职业攻击:9-10", "体力上限:+90",
      "物防:1-2", "魔御:0-0"]);
  // 选中槽 index2 到 point0, 其余轮转
  assert.equal(data.slots[2].pointIndex, 0);
  assert.equal(data.slots[3].pointIndex, 1);
  assert.equal(data.slots[1].pointIndex, 7);
  assert.equal(data.slots[0].addText, "+5");
  // 消耗取下一级行 pos3 lv5 cost
  assert.equal(data.costs.length, 2);
  assert.equal(data.costs[0].have, 3);
  assert.equal(data.costs[0].enough, false);
  assert.equal(data.costs[0].text, "3/5");
  assert.equal(data.costs[0].iconSource, "13123");
  assert.equal(data.costs[1].text, "2.5万/500");
  assert.equal(data.costs[1].iconSource, "icon_bindcoin");
  assert.equal(data.consume2.text, "3/5");
  assert.equal(data.consume2.visible, false);
  assert.equal(data.consume2.segments[0].color,
    "0xe50000");
});

test("强化数据: 全等最低首槽/尾槽当前行", () => {
  const data = strengthenSkinData({
    store: storeFor([5, 5, 5, 5, 5, 5, 5, 5]),
    tables, balanceFor });
  assert.equal(data.selectPos, 1);
  assert.equal(data.minIndex, 0);
  // a=7 当前行 pos8 lv5 无行 -> desc1 :0
  assert.equal(data.curEntryPos, 8);
  assert.equal(data.descText, "武器部位:5级");
  assert.equal(data.slots[0].pointIndex, 0);
  // 下一级 pos1 lv6 在
  assert.equal(data.nextRowExists, true);
  assert.deepEqual(data.attrRows.map((r) => r.desc2),
    ["全职业攻击:6-7", "体力上限:+60",
      "物防:1-2", "魔御:0-0"]);
});

test("强化数据: 当前行在/满级/未加载/MC瞬态", () => {
  // pos2 lv3 最低, 前槽 pos1 lv5 有行
  const cur = strengthenSkinData({
    store: storeFor([5, 3, 6, 6, 6, 6, 6, 7]),
    tables, balanceFor });
  assert.equal(cur.selectPos, 2);
  assert.equal(cur.curEntryPos, 1);
  assert.equal(cur.curRowExists, true);
  // 下一级 pos2 lv4 无行 -> 满级态
  assert.equal(cur.nextRowExists, false);
  assert.equal(cur.txtMaxVisible, true);
  assert.equal(cur.group2Visible, false);
  assert.equal(cur.desc2Text, "4级");
  assert.deepEqual(cur.attrRows.map((r) => r.desc1),
    ["全职业攻击:5-6", "体力上限:+50",
      "物防:1-2", "魔御:0-0"]);
  assert.deepEqual(cur.attrRows.map((r) => r.desc2),
    [null, null, null, null]);
  assert.equal(cur.attrRows[0].arrowVisible, false);
  assert.equal(cur.consumeStale, true);
  assert.equal(cur.costs.length, 0);
  assert.equal(cur.consume2, null);
  // 未加载: 皮肤默认不赋值
  const empty = strengthenSkinData({
    store: new StrengthenStore(), tables });
  assert.equal(empty.loaded, false);
  assert.equal(empty.selectPos, null);
  assert.equal(empty.txtMaxVisible, null);
  assert.equal(empty.slots[0].assigned, false);
  assert.equal(empty.txtConsumeText, "消耗");
  assert.equal(empty.txtGetText, "获取道具");
  // MC 瞬态: 只赋槽
  const mc = strengthenSkinData({
    store: storeFor([5, 6, 4, 6, 6, 6, 6, 7]),
    tables, balanceFor, updatePos: 1 });
  assert.equal(mc.mcPlaying, true);
  assert.equal(mc.slots[2].assigned, true);
  assert.equal(mc.slots[2].pointIndex, null);
  assert.equal(mc.descText, null);
  assert.equal(mc.costs.length, 0);
  // 条目不足截断
  const trunc = strengthenSkinData({
    store: storeFor([5, 6, 4]), tables });
  assert.equal(trunc.truncated, 5);
  assert.equal(trunc.slots[2].assigned, true);
  assert.equal(trunc.slots[3].assigned, false);
});

test("强化纯函数: overLengthChange 分档", () => {
  assert.equal(strengthenOverLength(0), "0");
  assert.equal(strengthenOverLength(9999.9), "9999");
  assert.equal(strengthenOverLength(10000), "1万");
  assert.equal(strengthenOverLength(123456), "12.3万");
  // 恰 1e8 走万支 (旧 >1e8 才亿)
  assert.equal(strengthenOverLength(1e8), "10000万");
  assert.equal(strengthenOverLength(123456789), "1.2亿");
});

const SLOT_SKIN = `<e:Skin class="NewStrengthenSkin"
  width="60" height="60"
  xmlns:e="http://ns.egret.com/eui">
  <e:Image source="qh_icon_bg"/>
  <e:Image id="icon" verticalCenter="0"
    horizontalCenter="0" source=""/>
  <e:Label id="txtName" text="鞋子" x="23" y="42"
    size="16"/>
  <e:Label id="txtAdd" text="" x="7" y="2" size="16"/>
</e:Skin>`;
const SKIN = `<e:Skin class="StrengthenSkin" width="378"
  height="441" xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <e:Image source="qh_bg_png" width="378"/>
  <e:Group id="icon_group" width="371" height="267"
    x="4" y="19">
    ${STRENGTHEN_POINTS.map(([x, y], i) =>
      `<app:StrengthenItemSlot name="icon_${i}"
        skinName="NewStrengthenSkin" x="${x}" y="${y}"/>`)
      .join("\n")}
    <e:Image id="selectImg" x="154" y="93"
      source="qh_icon_wuqi2"/>
    <e:Image id="selectName" x="148" y="168"
      source="qh_t_wuqi"/>
  </e:Group>
  <e:List id="itemList" width="383" height="88" x="1"
    y="301">
    <e:layout><e:TileLayout requestedColumnCount="1"
      verticalGap="-2" orientation="columns"/></e:layout>
  </e:List>
  <e:Group id="group2" width="372" x="2" y="391">
    <e:Image id="img_money" source="13123"
      visible="false"/>
    <e:Label id="txt_consume" text="消耗：" size="16"
      visible="false"/>
    <e:Label id="txt_consume2" text="5000" size="16"
      visible="false"/>
    <e:List id="ListCost" width="200" x="-4">
      <e:layout><e:VerticalLayout gap="-1"/></e:layout>
    </e:List>
    <e:Label id="txt_get" text="" size="16"/>
    <e:Label id="txt_desc" text="衣服部位:12级"
      size="16"/>
    <e:Label id="txt_desc2" text="12级" size="15"/>
  </e:Group>
  <e:Label id="txt_max" text="强化已达最高等级"
    size="18" visible="true"/>
</e:Skin>`;
const ITEM_SKINS = {
  NewStrengthenSkin: SLOT_SKIN,
  StrengthenAttrItemSkin: `<e:Skin
    class="StrengthenAttrItemSkin" width="383"
    height="23" xmlns:e="http://ns.egret.com/eui">
    <e:Label id="txt_cur" text="" x="20" size="16"/>
    <e:Label id="txt_next" text="" x="225" size="15"/>
    <e:Image id="arrow" x="188" source="com_jiantoux2"/>
  </e:Skin>`,
  FourImagesCostItemSkin: `<e:Skin
    class="FourImagesCostItemSkin" width="221"
    height="29" xmlns:e="http://ns.egret.com/eui">
    <e:Label text="消耗:" x="7" size="17"/>
    <e:Label id="txtCost" text="3124/9527" x="90"
      size="17"/>
    <e:Image id="iconGoods" x="51" source="13107"
      width="60" height="60"/>
  </e:Skin>`,
};
const skinFor = (name) => ITEM_SKINS[name]
  ? parseExmlSkin(ITEM_SKINS[name]) : null;

test("强化 apply: 槽轮转/展开项/显隐/签名", () => {
  const data = strengthenSkinData({
    store: storeFor([5, 6, 4, 6, 6, 6, 6, 7]),
    tables, balanceFor });
  const list = buildDrawList(parseExmlSkin(SKIN), {
    skinFor, listItemsFor: strengthenListItemsFor(data) });
  const stats = applyStrengthenSkinData(list, data);
  assert.equal(stats.slotItems, 8);
  assert.equal(stats.attrItems, 4);
  assert.equal(stats.costItems, 2);
  assert.deepEqual(stats.hostMissing, []);
  const slot2 = list.items.find(
    (i) => i.attrs?.name === "icon_2");
  // 选中槽移到 icon_group(4,19)+point0(154,1)
  assert.equal(slot2.rect.x, 158);
  assert.equal(slot2.rect.y, 20);
  const name2 = list.items.find((i) =>
    i.id === "txtName"
    && i.path.startsWith(`${slot2.path}@`));
  assert.equal(name2.label.text, "腰带");
  const add2 = list.items.find((i) =>
    i.id === "txtAdd"
    && i.path.startsWith(`${slot2.path}@`));
  assert.equal(add2.label.text, "+4");
  const byId = (id) => list.items.find((i) => i.id === id);
  assert.equal(byId("txt_desc").label.text, "腰带部位:4级");
  assert.equal(byId("txt_max").visible, false);
  assert.equal(byId("group2").visible, true);
  assert.equal(byId("txt_consume").label.text, "消耗");
  assert.equal(byId("txt_consume").visible, false);
  assert.equal(byId("txt_consume2").label.text, "3/5");
  assert.equal(byId("txt_consume2").visible, false);
  assert.equal(byId("txt_get").label.text, "获取道具");
  assert.equal(byId("selectImg").image.source, "icon32");
  const cost0 = list.items.find((i) =>
    i.tag === "ItemRenderer"
    && i.data?.kind === "strengthenCost");
  const txtCost = list.items.find((i) =>
    i.id === "txtCost"
    && i.path.startsWith(`${cost0.path}@`)
    || i.id === "txtCost"
    && i.path.startsWith(`${cost0.path}/`));
  assert.equal(txtCost.label.text, "3/5");
  assert.equal(strengthenSkinSignature(data),
    strengthenSkinSignature(strengthenSkinData({
      store: storeFor([5, 6, 4, 6, 6, 6, 6, 7]),
      tables, balanceFor })));
  assert.notEqual(strengthenSkinSignature(data),
    strengthenSkinSignature(strengthenSkinData({
      store: storeFor([5, 5, 5, 5, 5, 5, 5, 5]),
      tables, balanceFor })));
  assert.equal(strengthenSkinSignature(null), "none");
});
