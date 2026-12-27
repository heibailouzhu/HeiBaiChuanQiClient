// 交易行 1:1 数据赋值测试:
// 合成 TradeLineConfig/taxconfig/
// editionConf 行 (真实口径:
// TradeLineConfig 7 行 id0-6、
// taxconfig cost1000/tax3、
// editionConf Button0) + 合成
// TradeLineStore 状态 + 皮肤
// 镜像真实结构 (TradeLineWinSkin
// 及四子视图/项皮肤 id/默认与
// 真实皮肤一致), 真实资源核对
// 走 tools/check_skin_view.mjs
// tradeline=sample[0-3|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  tradeLineSkinData, tradeLineListItemsFor,
  applyTradeLineSkinData,
  tradeLineSkinSignature, tradeLineTimeText,
} from "../src/trade_line_skin_data.mjs";

const tables = new ConfigTables({
  StdItems: {
    100: { id: 100, name: "甲装备", icon: 11000,
      showQuality: 2, packageType: 1, type: 1,
      suggVocation: 0, trade: 1 },
    101: { id: 101, name: "乙道具", icon: 11001,
      showQuality: 9, packageType: 0,
      trade: 3 },
  },
  NumericalIcon: {
    4: { id: 4, name: "元宝", icon: "icon_yb" },
  },
  TradeLineConfig: {
    0: { id: 0, name: "全部" },
    1: { id: 1, name: "装备" },
    3: { id: 3, name: "特殊道具" },
  },
  taxconfig: { cost: 1000, tax: 3,
    minSellPrice: 10, maxSellPrice: 999999,
    sellTime: 24, rule1: "规则一",
    sellTitleDesc: "出售说明" },
  editionConf: { Button: 0 },
});
const NOW = 1000000;
const item = (over = {}) => ({
  wItemId: 100, btCount: 1, wStar: 2,
  topLine: "", index: 11, itemPrice: 500,
  itemState: 1, itemTimeMs: NOW + 3661000,
  ...over });
const store = {
  loaded: true, buyLoaded: true,
  sellingLoaded: true, receiveLoaded: true,
  itemInfo: [[item(), item({
    wItemId: 101, btCount: 3, wStar: 0,
    index: 12, itemPrice: 60,
    itemTimeMs: NOW - 1000 })], [item()]],
  selling: [item({ index: 21 }),
    item({ wItemId: 999, index: 22 })],
  receive: [item({ index: 31, itemState: 3,
      itemPrice: 700 }),
    item({ index: 32, itemState: 0 }),
    item({ index: 33, itemState: 9 })],
  getMoney: 700, isRed: true,
  receiveRed() { return this.isRed ? 1 : 0; },
};

test("交易行数据: 主窗页签/标题/红点/ruleDesc", () => {
  const data = tradeLineSkinData({
    store, tables, tabIndex: 0, nowMs: NOW,
    notBindYuanBao: 12345 });
  assert.equal(data.title, "购买");
  assert.equal(data.viewSkinClass,
    "TradeLineBuyViewSkin");
  assert.deepEqual(data.tabs.map((t) => t.icon1),
    ["jishou_tab_buy1", "jishou_tab_sell1",
     "jishou_tab_isSell1",
     "jishou_tab_receive1"]);
  assert.deepEqual(
    data.tabs.map((t) => t.selected),
    [true, false, false, false]);
  assert.equal(data.receiveRed, 1);
  assert.equal(data.ruleDesc, "规则一");
  assert.equal(data.taxMissing, 0);
  // 越界 idx: 标题/子视图不动计数
  const bad = tradeLineSkinData({
    store, tables, tabIndex: 9, nowMs: NOW });
  assert.equal(bad.title, null);
  assert.equal(bad.viewSkinClass, null);
});

test("交易行数据: 购买页分类/行/货币/额度", () => {
  const data = tradeLineSkinData({
    store, tables, tabIndex: 0, nowMs: NOW,
    notBindYuanBao: 12345, job: 1 });
  assert.deepEqual(
    data.buy.tabRows.map((r) => r.name),
    ["全部", "装备", "特殊道具"]);
  assert.equal(data.buy.rows.length, 2);
  const [a, b] = data.buy.rows;
  // idx 重编斑马交替
  assert.equal(a.zebraSource, "bg_quyu_1");
  assert.equal(b.zebraSource, "bg_quyu_2");
  assert.equal(a.itemName, "甲装备");
  assert.equal(a.itemNameColor, 26367);
  assert.equal(a.curMoneyText, "500");
  assert.equal(a.timeVisible, true);
  assert.equal(a.timeText, "01:01:01");
  assert.equal(a.slot.bgSource, "quality_2");
  assert.equal(a.slot.starText, "+2");
  // showQuality 9 缺档色回退 15774976,
  // 过期 time 隐
  assert.equal(b.itemNameColor, 15774976);
  assert.equal(b.timeVisible, false);
  assert.equal(b.timeText, null);
  assert.equal(b.slot.countText, "3");
  // 装备行对比箭头未知计数
  assert.equal(a.compareUnknown, true);
  assert.equal(b.compareUnknown, false);
  // moneyPanel 元宝图 + 千分位 + 色档
  assert.equal(data.buy.money.iconSource,
    "icon_yuanbao");
  assert.equal(data.buy.money.countText,
    "12,345");
  assert.equal(data.buy.money.countColor,
    "0xff1ac2");
  // edition Button0 恒无限制
  assert.equal(data.buy.curQuotaText,
    "交易额度：无限制");
  // 未喂货币不赋值计数
  const noMoney = tradeLineSkinData({
    store, tables, nowMs: NOW });
  assert.equal(noMoney.buy.money.countText,
    null);
  assert.ok(noMoney.unassigned
    > data.unassigned);
  assert.equal(tradeLineTimeText(90061),
    "25:01:01");
});

test("交易行数据: 出售/在售/领取页派生与怪癖", () => {
  const sell = tradeLineSkinData({
    store, tables, tabIndex: 1, nowMs: NOW,
    sellItem: item({ btCount: 2 }),
    priceText: "888" });
  assert.equal(sell.title, "出售");
  assert.equal(sell.sell.handlingMoneyText,
    "1000");
  assert.equal(sell.sell.dealText,
    "交易成功后将扣除售价的3%交易税");
  assert.equal(sell.sell.titleDescText,
    "出售说明");
  assert.equal(sell.sell.slot.countText, "2");
  assert.equal(sell.sell.priceText, "888");
  // 空格出售
  const emptySell = tradeLineSkinData({
    store, tables, tabIndex: 1, nowMs: NOW });
  assert.equal(emptySell.sell.slot.empty, true);
  assert.equal(emptySell.sell.slot.bgSource,
    "quality_0");
  assert.equal(emptySell.sell.priceText, "");

  const selling = tradeLineSkinData({
    store, tables, tabIndex: 2, nowMs: NOW });
  assert.equal(selling.title, "正在出售");
  assert.equal(selling.selling.curSellText,
    "正在出售物品：2");
  // idx 恒 0 底纹恒 bg_quyu_1
  assert.deepEqual(
    selling.selling.rows.map(
      (r) => r.zebraSource),
    ["bg_quyu_1", "bg_quyu_1"]);
  // 缺 StdItems 行名不赋值计数
  assert.equal(selling.selling.rows[1]
    .itemName, null);
  assert.equal(selling.selling.rows[1]
    .missingConf, true);

  const receive = tradeLineSkinData({
    store, tables, tabIndex: 3, nowMs: NOW });
  assert.equal(receive.title, "领取物品");
  assert.equal(receive.receive.getMoneyText,
    "获得元宝：700");
  assert.equal(receive.receive.shouxufeiText,
    "手续费：3%");
  assert.equal(receive.receive.notHaveVisible,
    false);
  assert.equal(receive.receive.listVisible,
    true);
  assert.deepEqual(
    receive.receive.rows.map(
      (r) => r.stateSource),
    ["trade_zt2", "", null]);
  assert.equal(receive.stateUnknown, 1);
});

test("交易行数据: 未加载/缺配置保默认计数", () => {
  const data = tradeLineSkinData({
    tables: new ConfigTables({}), nowMs: NOW });
  assert.equal(data.loaded, false);
  assert.equal(data.taxMissing, 1);
  assert.equal(data.ruleDesc, null);
  assert.deepEqual(data.buy.tabRows, []);
  assert.deepEqual(data.buy.rows, []);
  assert.equal(data.buy.curQuotaText, null);
  assert.equal(data.sell.handlingMoneyText,
    null);
  // 领取未到达: notHave/列表保皮肤默认显,
  // shouxufei 缺表回退 5%
  assert.equal(data.receive.notHaveVisible,
    true);
  assert.equal(data.receive.listVisible, true);
  assert.equal(data.receive.getMoneyText, null);
  assert.equal(data.receive.shouxufeiText,
    "手续费：5%");
  assert.equal(data.selling.curSellText, null);
  assert.ok(data.unassigned >= 8);
  assert.notEqual(tradeLineSkinSignature(data),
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
const frameSkin = parseExmlSkin(
  `<e:Skin class="ViewBgWin1Skin" width="912"
     height="646"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image source="com_bg_kuang_3_png"/>
   <e:Label id="txt_name" text=""/>
  </e:Skin>`);
const tabSkin = parseExmlSkin(
  `<e:Skin class="CommonTarBtnWinSkin2"
     states="up,down" width="39" height="111"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image source="role_tab4"/>
   <e:Image visible.up="false"
     source="role_tab3"/>
   <e:Image id="txtIcon1" visible.up="false"
     source="hc_tab_hc1"/>
   <e:Image id="txtIcon2" visible.down="false"
     source="hc_tab_hc2"/>
  </e:Skin>`);
const buyTabSkin = parseExmlSkin(
  `<e:Skin class="TradeLineTabSkin"
     states="up,down"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image source="tab_01_2"/>
   <e:Image visible.up="false"
     source="tab_01_1"/>
   <e:Label id="label" text="基  础"
     textColor="0xF0C896"
     textColor.down="0xe5ddcf"/>
  </e:Skin>`);
const buyItemSkin = parseExmlSkin(
  `<e:Skin class="TradeLineBuyItemViewSkin"
     width="701" height="77"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <e:Image id="itemBg" source="bg_quyu_1"/>
   <app:ItemBase id="curItem"
     skinName="ItemBaseSkin"/>
   <e:Label id="itemName" text=""/>
   <e:Label id="time" text=""/>
   <e:Label id="curMoney" text=""/>
   <e:Button id="buyBtn" label="购  买"/>
  </e:Skin>`);
const moneySkin = parseExmlSkin(
  `<e:Skin class="moneyPanelSkin" width="119"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image id="icon" source="icon_jinbi"/>
   <e:Label id="count" text="0"/>
  </e:Skin>`);
const buyViewSkin = parseExmlSkin(
  `<e:Skin class="TradeLineBuyViewSkin"
     width="869" height="558"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <e:Scroller width="147" height="481">
    <e:List id="tabList"
      itemRendererSkinName="TradeLineTabSkin">
     <e:layout>
      <e:VerticalLayout gap="-2"/>
     </e:layout>
    </e:List>
   </e:Scroller>
   <e:Label id="curQuota" text=""/>
   <e:Scroller id="buyScroller" width="701"
     height="448">
    <e:List id="buyList"
      itemRendererSkinName="TradeLineBuyItemViewSkin"/>
   </e:Scroller>
   <app:moneyPanel id="moneyPanel"
     skinName="moneyPanelSkin" width="155"/>
  </e:Skin>`);
const receiveItemSkin = parseExmlSkin(
  `<e:Skin class="TradeLineReceiveItemViewSkin"
     width="855" height="79"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <e:Image id="itemBg" source="bg_quyu_2"/>
   <app:ItemBase id="curItem"
     skinName="ItemBaseSkin"/>
   <e:Label id="itemName" text=""/>
   <e:Image id="itemState" source="trade_zt1"/>
   <e:Label id="curMoney" text=""/>
   <e:Button id="receiveBtn" label="领  取"/>
  </e:Skin>`);
const receiveViewSkin = parseExmlSkin(
  `<e:Skin class="TradeLineReceiveViewSkin"
     width="869" height="558"
     xmlns:e="http://ns.egret.com/eui">
   <e:Scroller id="receiveScroller"
     width="855" height="445">
    <e:List id="receliveList"
      itemRendererSkinName="TradeLineReceiveItemViewSkin">
     <e:layout>
      <e:VerticalLayout gap="2"/>
     </e:layout>
    </e:List>
   </e:Scroller>
   <e:Label id="getMoney" text=""/>
   <e:Label id="shouxufei" text=""/>
   <e:Button id="allReceive" label="全部领取"
     visible="false"/>
   <e:Label id="notHave" text="当前无任何物品"/>
  </e:Skin>`);
const winSkin = parseExmlSkin(
  `<e:Skin class="TradeLineWinSkin" width="909"
     height="645"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <app:UIViewFrame id="dragDropUI"
     skinName="ViewBgWin1Skin"/>
   <e:TabBar id="tab" x="908" height="442"
     itemRendererSkinName="CommonTarBtnWinSkin2">
    <e:layout>
     <e:VerticalLayout gap="-11"/>
    </e:layout>
   </e:TabBar>
   <e:Group id="pageGroup" width="869"
     horizontalCenter="1" top="57"
     bottom="30"/>
   <app:RedDotControl width="20" height="20"
     x="936" y="337" visible="false"/>
   <app:RuleTipsButton id="ruleTips"
     label="Button" x="50" y="573"/>
  </e:Skin>`);
const skinFor = (name) => ({
  ItemBaseSkin: itemBaseSkin,
  ViewBgWin1Skin: frameSkin,
  CommonTarBtnWinSkin2: tabSkin,
  TradeLineTabSkin: buyTabSkin,
  TradeLineBuyItemViewSkin: buyItemSkin,
  moneyPanelSkin: moneySkin,
  TradeLineReceiveItemViewSkin:
    receiveItemSkin,
}[name] ?? null);

test("交易行赋值: 购买页落清单+子视图合并", () => {
  const data = tradeLineSkinData({
    store, tables, tabIndex: 0, nowMs: NOW,
    notBindYuanBao: 12345, job: 1 });
  const listItemsFor =
    tradeLineListItemsFor(data);
  const list = buildDrawList(winSkin,
    { skinFor, listItemsFor });
  const subList = buildDrawList(buyViewSkin,
    { skinFor, listItemsFor });
  const stats = applyTradeLineSkinData(
    list, data, { subList });
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.tabItems, 4);
  assert.equal(stats.buyTabItems, 3);
  assert.equal(stats.buyItems, 2);
  assert.ok(stats.subNodes > 0);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("txt_name").runtimeData.text,
    "购买");
  assert.equal(byId("curQuota").runtimeData.text,
    "交易额度：无限制");
  assert.equal(byId("ruleTips")
    .runtimeData.ruleDesc, "规则一");
  const redDot = list.items.find(
    (i) => i.tag === "RedDotControl");
  assert.equal(redDot.visible, true);
  // 选中页签 txtIcon1 显/txtIcon2 隐
  const tabs = list.items.filter(
    (i) => i.data?.kind === "tradeTab");
  const icon1 = list.items.find(
    (i) => i.id === "txtIcon1"
      && i.path.startsWith(`${tabs[0].path}@`));
  assert.equal(icon1.image.source,
    "jishou_tab_buy1");
  assert.equal(icon1.visible, true);
  // 购买项名/价/时间
  const rows = list.items.filter(
    (i) => i.data?.kind === "tradeBuy");
  const name = list.items.find(
    (i) => i.id === "itemName"
      && i.path.startsWith(`${rows[0].path}@`));
  assert.equal(name.runtimeData.text, "甲装备");
  assert.equal(name.label.textColor, 26367);
  const time = list.items.find(
    (i) => i.id === "time"
      && i.path.startsWith(`${rows[1].path}@`));
  assert.equal(time.visible, false);
});

test("交易行赋值: 领取页状态图/隐藏按钮怪癖", () => {
  const data = tradeLineSkinData({
    store, tables, tabIndex: 3, nowMs: NOW });
  const listItemsFor =
    tradeLineListItemsFor(data);
  const list = buildDrawList(winSkin,
    { skinFor, listItemsFor });
  const subList = buildDrawList(
    receiveViewSkin, { skinFor, listItemsFor });
  const stats = applyTradeLineSkinData(
    list, data, { subList });
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.receiveItems, 3);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("txt_name").runtimeData.text,
    "领取物品");
  assert.equal(byId("getMoney").runtimeData.text,
    "获得元宝：700");
  assert.equal(byId("notHave").visible, false);
  assert.equal(byId("allReceive").visible,
    false);
  const rows = list.items.filter(
    (i) => i.data?.kind === "tradeReceive");
  const state = list.items.find(
    (i) => i.id === "itemState"
      && i.path.startsWith(`${rows[0].path}@`));
  assert.equal(state.image.source, "trade_zt2");
  // state0 空串赋值
  const state0 = list.items.find(
    (i) => i.id === "itemState"
      && i.path.startsWith(`${rows[1].path}@`));
  assert.equal(state0.image.source, "");
});
