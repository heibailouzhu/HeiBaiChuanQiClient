// 商店面板 1:1 数据赋值测试: 合成 Store/皮肤镜像
// 真实结构 (ShopViewSkin/TradeLineTabSkin/
// ShopItemViewSkin/ViewBgWin1Skin 的 id 与 visible
// 默认与真实皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs shop=sample[0-6|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ShopStore } from "../src/shop.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  shopSkinData, shopListItemsFor, applyShopSkinData,
  shopSkinSignature, shopCountText, shopHotViewState,
} from "../src/shop_skin_data.mjs";

// 真实表形四表 (字段名同真实表, 值合成)
const tables = new ConfigTables({
  StdItems: {
    251: { id: 251, name: "样本药", icon: 11027 },
    755: { id: 755, name: "样本套装件", icon: 12001 },
  },
  NumericalIcon: {
    2: { id: 2, name: "绑定金币", icon: 13009 },
    3: { id: 3, name: "银两", icon: 13131 },
    4: { id: 4, name: "元宝", icon: 13123 },
    10: { id: 10, name: "行会贡献", icon: 13135 },
    20: { id: 20, name: "战令币", icon: 13199 },
  },
  ShopnameConfig: {
    1: { shopname: "商城", shoptype: 1,
      costtype: [{ id: 0, type: 3 }, { id: 0, type: 4 },
        { id: 0, type: 2 }] },
    2: { shopname: "行会商店", shoptype: 2,
      costtype: [{ id: 0, type: 10 }] },
    6: { shopname: "战令商店", shoptype: 6,
      costtype: [{ id: 20, type: 20 }] },
  },
  ShoptagConfig: {
    1: {
      1: { Tabshop: 1, name: "功能", title: "商城",
        dealtype: "兑换银两", sctype: 2 },
      6: { Tabshop: 6, name: "打宝", title: "商城",
        dealtype: "兑换银两", sctype: 2 },
    },
    2: { 1: { Tabshop: 1, name: "行会商店",
      dealtype: "", sctype: 0 } },
    6: { 1: { Tabshop: 1, name: "战令",
      dealtype: "", sctype: 0 } },
  },
  ShopConfig: {
    1: {
      1: {
        1: { shopid: 1, shop: { type: 2, id: 2,
            count: 50000 },
          price: { type: 4, id: 4, count: 10 } },
        2: { shopid: 2, batchbuy: 1, Maxbatchbuy: 99,
          shop: { type: 0, id: 251, count: 150000 },
          price: { type: 3, id: 3, count: 250000 } },
        3: { shopid: 3, shop: { type: 0, id: 999,
            count: 1 },
          price: { type: 2, id: 2, count: 100 } },
      },
      6: {
        1: { shopid: 1, batchbuy: 1, Maxbatchbuy: 1,
          shop: { type: 0, id: 755, count: 1 },
          price: { type: 4, id: 4, count: 100 } },
      },
    },
    2: { 1: { 60: { shopid: 60,
      shop: { type: 0, id: 251, count: 1 },
      price: { type: 10, id: 0, count: 30 },
      guildLevel: 2 } } },
  },
  SuitConfig: {
    1: { name: "样本套装", equip: { 1: { id: 755 } } },
  },
});
const entry = (shopId, extra = {}) => ({
  shopType: 1, shopSmallType: 1, shopId,
  buyCountNum: 0, buyLimitNum: 0, buySell: 0,
  isLimit: 0, ...extra });
const sampleStore = (type = 1, tab = 1, list = null) => {
  const store = new ShopStore();
  store.setConfProviders({
    shopRowFor: (t, s, id) => tables.shopRow(t, s, id) });
  store.loaded = true;
  store.shopType = type;
  store.shopSmallType = tab;
  store.shopList = list ?? [
    entry(2, { buyCountNum: 1, buyLimitNum: 3,
      buySell: 75 }),
    entry(1, { buySell: 101 }),
    entry(3, { buyLimitNum: -1, buySell: 8 }),
    entry(99, { buyLimitNum: 5, buyCountNum: 2 }),
  ];
  return store;
};
const money = { bindCoin: 1234567, bindYuanBao: 2500,
  notBindYuanBao: 100000, guildDevote: 777,
  activity: 42 };
const dataFor = (extra = {}) => shopSkinData({
  store: sampleStore(), tables, money, ...extra });

test("标题/页签/兑换: open 赋 shopname, 切页签赋 title", () => {
  const def = dataFor();
  assert.equal(def.title, "商城"); // open 语义
  assert.equal(def.tabIndex, 0);
  assert.equal(def.tab, 1);
  assert.deepEqual(def.tabs.map((t) => t.name),
    ["功能", "打宝"]); // label=data.name 非 tabname
  assert.equal(def.tabs[0].selected, true);
  assert.equal(def.exchangeVisible, true); // sctype=2
  assert.equal(def.exchangeLabel, "兑换银两");
  assert.equal(def.bannerVisible, false); // 非 66666
  assert.equal(def.tabFilterUnknown, true);
  // 显式 tabIndex=切页签语义: 标题行 title
  const tab6 = shopSkinData({
    store: sampleStore(1, 6, [entry(1,
      { shopSmallType: 6 })]),
    tables, money, tabIndex: 1 });
  assert.equal(tab6.title, "商城");
  assert.equal(tab6.tab, 6);
  // 无 title 行切页签: setTitle(undefined) 空串计数
  const guild = shopSkinData({
    store: sampleStore(2, 1, []), tables, money,
    shopType: 2, tabIndex: 0 });
  assert.equal(guild.title, "");
  assert.equal(guild.titleUndefined, true);
  assert.equal(guild.exchangeVisible, false); // sctype=0
});

test("商品项: 排序/限购三态/价格数量折万/缺行", () => {
  const data = dataFor();
  // getShopList shopId 升序
  assert.deepEqual(data.items.map((i) => i.shopId),
    [1, 2, 3, 99]);
  const [a, b, c, missing] = data.items;
  // 商品为货币 type2: NumericalIcon 名/图标
  assert.equal(a.name, "绑定金币");
  assert.equal(a.goodsIconSource, "13009");
  assert.equal(a.countText, "50000"); // <10万取整
  assert.equal(a.priceText, "10");
  assert.equal(a.priceIconSource, "13123");
  assert.equal(a.numTxtVisible, false); // limit=0 双隐
  assert.equal(a.numLbVisible, false);
  assert.equal(a.numTxtText, null); // 旧不赋文本
  // 限购剩余 3-1=2, 批量透出
  assert.equal(b.name, "样本药");
  assert.equal(b.numTxtText, "剩余次数：");
  assert.equal(b.numLbText, "2");
  assert.equal(b.numColor, "0xe5ddcf");
  assert.equal(b.countText, "15万");
  assert.equal(b.priceText, "25万");
  assert.equal(b.batchbuy, true);
  assert.equal(b.maxBatchBuy, 99);
  // limit=-1: numLb 空串双显; 商品查无 StdItems 行
  assert.equal(c.numLbText, "");
  assert.equal(c.numLbVisible, true);
  assert.equal(c.missingGoods, true);
  assert.equal(c.name, "配置错误");
  assert.equal(c.goodsIconSource, null); // 保持皮肤图
  // 配置行缺失: num 照赋, buyBtn/count 不赋, hot 默认显
  assert.equal(missing.missingConf, true);
  assert.equal(missing.numLbText, "3");
  assert.equal(missing.priceText, null);
  assert.equal(missing.countText, null);
  assert.equal(missing.hot.visible, true);
  assert.equal(missing.hot.unassigned, true);
  assert.equal(data.missingConf, 1);
  assert.equal(data.missingGoods, 1);
});

test("打宝页签: 套装名替限购, ORANGE 色", () => {
  const data = shopSkinData({
    store: sampleStore(1, 6, [entry(1,
      { shopSmallType: 6, buyLimitNum: 1 })]),
    tables, money, tabIndex: 1 });
  const item = data.items[0];
  assert.equal(item.numTxtText, "样本套"); // 套装->套
  assert.equal(item.numTxtVisible, true);
  assert.equal(item.numLbVisible, false);
  assert.equal(item.numLbText, "");
  assert.equal(item.numColor, "0x6e8246"); // ORANGE
});

test("热卖: odd/dual/图标三态与 max(10) 怪癖", () => {
  assert.equal(shopHotViewState(0).visible, false);
  const low = shopHotViewState(8); // 抬到 10
  assert.equal(low.value, 10);
  assert.equal(low.state, "odd");
  assert.equal(low.oddNumSource, "shop_zhekou_1");
  assert.equal(shopHotViewState(100).oddNumSource,
    "shop_zhekou_10");
  const hot = shopHotViewState(101);
  assert.equal(hot.iconVisible, true);
  assert.equal(hot.iconSource, "shop_rexiao");
  assert.equal(hot.oddNumVisible, false);
  assert.equal(shopHotViewState(102).iconSource,
    "shop_xianshi");
  assert.equal(shopHotViewState(103).iconSource,
    "shop_rexiao"); // 其余保持皮肤图
  const dual = shopHotViewState(75);
  assert.equal(dual.state, "dual");
  assert.deepEqual(dual.dualSources,
    ["shop_zhekou_7", "shop_zhekou_5"]);
  const data = dataFor();
  assert.equal(data.hotVisible, 4); // 含缺行默认显
});

test("货币栏: iconArr 按行 id, 分档色, 未赋类型保持 0", () => {
  const data = dataFor();
  assert.deepEqual(data.moneyPanels.map((p) => p.type),
    [3, 4, 2]);
  assert.deepEqual(data.moneyPanels.map((p) => p.x),
    [200, 389, 578]); // 189*i+200
  // type3 银两: iconArr[3-1]=icon_yinliang, 色分档蓝
  assert.equal(data.moneyPanels[0].iconSource,
    "icon_yinliang");
  assert.equal(data.moneyPanels[0].countText, "2,500");
  assert.equal(data.moneyPanels[0].countColor, "0x0066ff");
  // type4 元宝 100000: 红档
  assert.equal(data.moneyPanels[1].iconSource,
    "icon_yuanbao");
  assert.equal(data.moneyPanels[1].countColor, "0xe50000");
  // type2 绑金: icon_bangding + 白色千分位
  assert.equal(data.moneyPanels[2].iconSource,
    "icon_bangding");
  assert.equal(data.moneyPanels[2].countText, "1,234,567");
  assert.equal(data.moneyPanels[2].countColor, "0xe5ddcf");
  // 无 propSet: 全栏 0
  const noMoney = shopSkinData({
    store: sampleStore(), tables });
  assert.deepEqual(noMoney.moneyPanels.map(
    (p) => p.countText), ["0", "0", "0"]);
  // 战令 type20: 图标取行 icon, 计数旧不赋保持 0
  const war = shopSkinData({
    store: sampleStore(6, 1, []), tables, money,
    shopType: 6 });
  assert.equal(war.moneyPanels[0].iconSource, "13199");
  assert.equal(war.moneyPanels[0].countText, "0");
  assert.equal(war.moneyPanels[0].assigned, false);
  assert.equal(war.moneyUnassigned, 1);
  // 行会 type10: guildDevote 白色
  const guild = shopSkinData({
    store: sampleStore(2, 1, []), tables, money,
    shopType: 2 });
  assert.equal(guild.moneyPanels[0].countText, "777");
  assert.equal(guild.moneyPanels[0].iconSource, "13135");
});

test("stale/2-6 守卫/未加载: 不冒充别页数据", () => {
  // Store 在打宝页签, 当前选功能页签: stale 空列表
  const stale = shopSkinData({
    store: sampleStore(1, 6, [entry(1,
      { shopSmallType: 6 })]), tables, money });
  assert.equal(stale.stale, true);
  assert.equal(stale.items.length, 0);
  // type2/6 ShopView 不 replaceAll: 列表守卫空
  const guild = shopSkinData({
    store: sampleStore(2, 1, [entry(60,
      { shopType: 2 })]), tables, money, shopType: 2 });
  assert.equal(guild.listGuarded, true);
  assert.equal(guild.items.length, 0);
  const unloaded = shopSkinData({ tables, money });
  assert.equal(unloaded.loaded, false);
  assert.equal(unloaded.shopType, 1); // 旧缺省
  assert.equal(unloaded.items.length, 0);
  assert.equal(unloaded.tabs.length, 2); // 页签照显
  assert.equal(shopCountText(99999), "99999");
  assert.equal(shopCountText(100000), "10万");
  assert.equal(shopCountText(200000000), "2亿");
});

const SKIN = `<e:Skin class="ShopViewSkin" width="910"
 height="645" xmlns:e="http://ns.egret.com/eui"
 xmlns:app="app.*">
 <e:Group id="win" width="910" height="645">
  <app:UIViewFrame id="dragDropUI"
   skinName="ViewBgWin1Skin"/>
  <e:TabBar id="optTab" x="28" y="61"
   itemRendererSkinName="TradeLineTabSkin">
   <e:layout><e:VerticalLayout gap="-3"/></e:layout>
  </e:TabBar>
  <e:Group height="496" x="185" y="56" width="697">
   <e:Group id="bannerGrp" horizontalCenter="0">
    <e:Image id="imgBanner" source="shop_yybsc"/>
    <e:Label id="timeLabel" text="倒计时" y="75"
     size="18" right="15"/>
   </e:Group>
   <e:Label id="noListTipsLb" text="" visible="false"/>
   <e:Scroller id="scroller" top="0" bottom="5">
    <e:List id="gList" height="503" x="3"
     itemRendererSkinName="ShopItemViewSkin">
     <e:layout><e:TileLayout orientation="rows"
      verticalGap="5" horizontalGap="7"
      paddingLeft="10" paddingTop="10"
      requestedColumnCount="3"/></e:layout>
    </e:List>
   </e:Scroller>
  </e:Group>
  <e:Button id="btnExchangeMoney" label="兑换绑金"
   x="758" y="564" width="113" height="46"
   visible="false">
   <e:skinName><e:Skin states="up,down,disabled">
    <e:Image source="btn_30"/>
    <e:Label id="labelDisplay" size="20"/>
   </e:Skin></e:skinName>
  </e:Button>
  <e:Label id="txt0" text="" size="22" x="68" y="569"
   visible="false"/>
  <app:RuleTipsButton label="Button" x="33" y="570"
   ruleId="17"/>
 </e:Group>
</e:Skin>`;
const ITEM_SKINS = {
  ViewBgWin1Skin: `<e:Skin class="ViewBgWin1Skin"
   width="912" height="646"
   xmlns:e="http://ns.egret.com/eui">
   <e:Group width="100%" height="100%">
    <e:Image source="com_bg_kuang_3_png"
     width="100%" height="100%"/>
    <e:Label id="txt_name" size="24" top="17"
     horizontalCenter="0"/>
    <e:Button id="btn_close" label="" width="60"
     right="-50" top="-9">
     <e:skinName><e:Skin states="up,down,disabled">
      <e:Image source="btn_guanbi3"/>
      <e:Label id="labelDisplay"/>
     </e:Skin></e:skinName>
    </e:Button>
   </e:Group>
  </e:Skin>`,
  TradeLineTabSkin: `<e:Skin class="TradeLineTabSkin"
   states="up,down" xmlns:e="http://ns.egret.com/eui">
   <e:Image horizontalCenter="0" verticalCenter="0"
    source="tab_01_2"/>
   <e:Image horizontalCenter="0" verticalCenter="0"
    visible.up="false" source="tab_01_1"/>
   <e:Label id="label" text="基  础" size="22"
    horizontalCenter="0" verticalCenter="0"/>
  </e:Skin>`,
  ShopItemViewSkin: `<e:Skin class="ShopItemViewSkin"
   width="224" height="143"
   xmlns:e="http://ns.egret.com/eui">
   <e:Group id="gp" width="224" height="143">
    <e:Image id="bg" source="shop_bg"/>
    <e:Image source="shop_iconk" x="22" y="63"/>
    <e:Label id="shopItemNameLb" text="绑定金币"
     size="22" verticalCenter="-43.5"
     horizontalCenter="-4"/>
    <e:Group id="surplusCountLb" width="112"
     height="20" x="103" y="64">
     <e:Label id="numTxt" text="" size="18" width="91"/>
     <e:Label id="numLb" text="" size="18" width="32"
      x="81"/>
    </e:Group>
    <e:Image id="goodsItem" source="11027" x="22"
     y="63"/>
    <e:Label id="countLb" text="10" y="105" size="18"
     right="142"/>
   </e:Group>
  </e:Skin>`,
};
const skinFor = (name) => ITEM_SKINS[name]
  ? parseExmlSkin(ITEM_SKINS[name]) : null;
const RES = parseResIndex({ resources: [
  "com_bg_kuang_3_png", "btn_guanbi3", "tab_01_1",
  "tab_01_2", "shop_yybsc", "shop_bg", "shop_iconk",
  "11027", "13009", "13123", "13131", "btn_30",
  "shop_jiaobiao", "shop_rexiao", "shop_xianshi",
  "shop_zhekou_bg", "shop_zhekou_1", "shop_zhekou_5",
  "shop_zhekou_7", "common_json.btn_0",
  "itemIcon_json.13123", "9s_bg_2", "icon_jinbi",
  "icon_bangding", "icon_yinliang", "icon_yuanbao",
].map((name) => ({ name, type: "image",
  url: `${name}.png` })) });
const build = (data) => {
  const list = buildDrawList(parseExmlSkin(SKIN), {
    resIndex: RES, skinFor,
    listItemsFor: shopListItemsFor(data),
  });
  const stats = applyShopSkinData(list, data,
    { resIndex: RES });
  return { list, stats };
};
const find = (list, id, nth = 0) =>
  list.items.filter((i) => i.id === id)[nth];

test("清单赋值: 标题/页签/商品/hot/buyBtn/货币栏合成", () => {
  const { list, stats } = build(dataFor());
  assert.equal(stats.tabItems, 2);
  assert.equal(stats.shopItems, 4);
  assert.equal(stats.hotItems, 4);
  assert.equal(stats.buyBtnItems, 4);
  assert.equal(stats.moneyPanels, 3);
  assert.equal(stats.titleAssigned, true);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.sourceMissing, 0);
  assert.equal(find(list, "txt_name").label.text, "商城");
  assert.deepEqual(list.items.filter(
    (i) => i.id === "label").map((i) => i.label.text),
    ["功能", "打宝"]);
  assert.equal(find(list, "txt0").label.text, "当前拥有：");
  assert.equal(find(list, "txt0").visible, false);
  assert.equal(find(list, "noListTipsLb").label.text,
    "当前没有任何商品");
  assert.equal(find(list, "bannerGrp").visible, false);
  const exchange = find(list, "btnExchangeMoney");
  assert.equal(exchange.visible, true);
  assert.equal(list.items.find((i) => i.id === "labelDisplay"
    && i.path.startsWith(`${exchange.path}/`)).label.text,
    "兑换银两");
  // 商品名/限购/数量
  assert.deepEqual(list.items.filter(
    (i) => i.id === "shopItemNameLb")
    .map((i) => i.label.text),
    ["绑定金币", "样本药", "配置错误", "配置错误"]);
  assert.equal(find(list, "numLb", 1).label.text, "2");
  assert.equal(find(list, "numTxt", 0).visible, false);
  assert.equal(find(list, "countLb", 0).label.text, "50000");
  assert.equal(find(list, "goodsItem", 0).image.source,
    "13009");
  assert.equal(find(list, "goodsItem", 2).image.source,
    "11027"); // 缺行保持皮肤图
  // hot: 首项 101 图标态, 次项 75 dual
  const hot0 = find(list, "ShopHotView", 0);
  assert.equal(hot0.visible, true);
  assert.equal(hot0.runtimeData.state, "odd");
  assert.equal(find(list, "hotIon0", 0).visible, true);
  assert.equal(find(list, "hotIon0", 0).image.source,
    "shop_rexiao");
  assert.equal(find(list, "oddNum", 0).visible, false);
  assert.equal(find(list, "ShopHotView", 1)
    .runtimeData.state, "dual");
  assert.equal(find(list, "dualNum_0", 0).image.source,
    "shop_zhekou_7");
  assert.equal(find(list, "dualNum_1", 0).image.source,
    "shop_zhekou_5");
  // buyBtn 价格/图标 (缺行项无 labelDisplay 合成)
  const priceLabels = list.items.filter(
    (i) => i.id === "labelDisplay"
      && i.runtimeData?.synthetic === "ShopBuyBtnView");
  assert.deepEqual(priceLabels.map((i) => i.label.text),
    ["10", "25万", "100"]);
  assert.equal(find(list, "iconDisplay", 0).image.source,
    "13123");
  // 货币栏合成: 图标/计数/位置
  assert.deepEqual(list.items.filter(
    (i) => i.id === "count"
      && i.runtimeData?.synthetic === "moneyPanel")
    .map((i) => i.label.text),
    ["2,500", "100,000", "1,234,567"]);
  assert.deepEqual(list.items.filter(
    (i) => i.id === "icon"
      && i.runtimeData?.synthetic === "moneyPanel")
    .map((i) => i.image.source),
    ["icon_yinliang", "icon_yuanbao", "icon_bangding"]);
});

test("清单赋值: 空列表/签名稳定与变化", () => {
  const empty = build(shopSkinData({
    store: sampleStore(1, 1, []), tables, money }));
  assert.equal(empty.stats.shopItems, 0);
  assert.equal(empty.stats.tabItems, 2);
  assert.equal(empty.stats.moneyPanels, 3);
  assert.equal(find(empty.list, "noListTipsLb").visible,
    false); // 空列表旧也不显提示
  assert.equal(shopSkinSignature(null), "none");
  assert.equal(shopSkinSignature(dataFor()),
    shopSkinSignature(dataFor()));
  assert.notEqual(shopSkinSignature(dataFor()),
    shopSkinSignature(dataFor({ tabIndex: 1 })));
  assert.notEqual(shopSkinSignature(dataFor()),
    shopSkinSignature(shopSkinData({
      store: sampleStore(), tables,
      money: { ...money, bindCoin: 1 } })));
});
