// VIP 会员面板 1:1 数据赋值测试:
// 合成 MonthCardConfig (ViewType2
// 特权令档/ViewType1 双价档/7 档
// 色缺失/displaylimit) +
// privilegeLevelConfig (数字 1/2
// 与字符串 "1" 混排) + 位图等级
// + 获取道具子窗, 皮肤镜像真实
// 结构 (VipViewSkin/VipItemSkin/
// ItemBaseSkin/VipGaimItemWinSKin
// 的 id 与默认与真实皮肤一致),
// 真实资源核对走
// tools/check_skin_view.mjs
// vip=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  vipSkinData, vipListItemsFor,
  applyVipSkinData, applyVipGaimSkinData,
  vipSkinSignature,
} from "../src/vip_skin_data.mjs";

const tables = new ConfigTables({
  MonthCardConfig: {
    1: { idx: 1, name: "月卡" },
    5: { idx: 5, name: "白卡",
         superRightLV: 1, ViewType: 2,
         Ybprice: 2,
         buyAward: [
           { type: 0, id: 474, count: 1 },
           { type: 3, id: 3, count: 18 },
           { type: 0, id: 9999, count: 1 }],
         pictures: ["tq_p_1_1", "tq_p_1_2",
           "tq_p_1_3"],
         consume: { type: 0, id: 1242,
           count: 2 } },
    6: { idx: 6, name: "绿卡",
         superRightLV: 2, ViewType: 1,
         Ybprice: 10, Ylprice: 100,
         buyAward: [],
         pictures: ["tq_p_2_2"],
         consume: { type: 0, id: 1242,
           count: 10 } },
    7: { idx: 7, name: "蓝卡",
         superRightLV: 3, ViewType: 2,
         Ybprice: 20, buyAward: [],
         pictures: [],
         consume: { type: 0, id: 1242,
           count: 20 } },
    8: { idx: 8, name: "紫卡",
         superRightLV: 4, ViewType: 2,
         Ybprice: 70, buyAward: [],
         pictures: [],
         consume: { type: 0, id: 1242,
           count: 70 } },
    9: { idx: 9, name: "橙卡",
         superRightLV: 5, ViewType: 2,
         Ybprice: 220, buyAward: [],
         pictures: [],
         consume: { type: 0, id: 1242,
           count: 220 } },
    12: { idx: 12, name: "橙星",
          superRightLV: 6, ViewType: 2,
          Ybprice: 250,
          displaylimit: { openDay: 1,
            vip: 0 },
          heraldid: "tq_btnt14_4",
          buyAward: [],
          pictures: ["tq_p_6_2", "tq_p_6_1",
            "tq_p_6_3"],
          consume: { type: 0, id: 1242,
            count: 250 } },
    13: { idx: 13, name: "橙月",
          superRightLV: 7, ViewType: 2,
          Ybprice: 350,
          displaylimit: { openDay: 1,
            vip: 0 },
          heraldid: "tq_btnt14_3",
          buyAward: [],
          pictures: ["tq_p_7_2", "tq_p_7_1",
            "tq_p_7_3"],
          consume: { type: 0, id: 1242,
            count: 350 } },
  },
  privilegeLevelConfig: {
    1: { idx: 1, tequan: "智能回收",
         baika: 1, lvka: 2, lanka: "1",
         zika: "随身126格", chengka: 1,
         tips: "样本提示" },
    2: { idx: 2, tequan: "会员仓库",
         baika: "4格", lvka: "8格",
         lanka: "84格", zika: "随身126格",
         chengka: "随身168格", tips: "" },
  },
  StdItems: {
    474: { id: 474, name: "样本称号",
           icon: 111, showQuality: 3 },
    1242: { id: 1242, name: "特权令",
            icon: 13670, showQuality: 5,
            iseffect: 119, itemEff: 5 },
  },
  NumericalIcon: {
    3: { id: 3, name: "银两", icon: 222 },
    4: { id: 4, name: "元宝", icon: 333 },
  },
  GetItemRouteConfig: {
    1242: { itemid: 1242, itemdesc: "特权令",
            shopid: { shoptype: 1,
              Tabshop: 1, shopid: 93 } },
  },
  ShopConfig: {
    1: { 1: { 93: { shopid: 93,
      shoptype: 1, Tabshop: 1,
      shop: { type: 0, id: 1242,
        count: 1 },
      price: { type: 4, id: 4,
        count: 88 } } } },
  },
});
// vipState 位 s+4: lv1 = bit4
const stateFor = (lv) => lv <= 0 ? 0
  : 1 << (lv + 2);
const balance = (n) => (type, id) =>
  type === 0 && id === 1242 ? n : null;

test("位图等级/下一档标题/ViewType2 赋值", () => {
  const d = vipSkinData({ tables,
    vipState: 0, sectionOpenDay: 10,
    balanceFor: balance(1) });
  assert.equal(d.myLv, 0);
  assert.equal(d.configMaxLv, 7);
  assert.equal(d.maxLv, 7);
  assert.equal(d.showLv, 1);
  assert.equal(d.titleLv, 1);
  assert.equal(d.iconVipSource, "tq_icon_0");
  assert.match(d.needMoney.text,
    /使用 2个特权令激活永久白卡会员/);
  assert.equal(d.barMaximum, 2);
  assert.equal(d.barValue, 1);
  assert.equal(d.barLabel, "1/2");
  assert.equal(d.moneyLab, "已拥有:");
  assert.equal(d.moneyImgSource, "13670");
  assert.equal(d.moneyLab2, "*1");
  assert.equal(d.moneyLab3.text, "1/2");
  assert.equal(d.moneyLab3.segments[0].color,
    0xe50000);
  assert.equal(d.moneyLab4.text, "赞助白卡会员");
  assert.equal(d.btnchargeVisible, false);
  assert.equal(d.btncharge2GrpVisible, true);
  assert.equal(d.btnBuyVisible, false);
  assert.equal(d.btnBuy2GrpVisible, true);
  assert.equal(d.imgGetVisible, false);
  assert.deepEqual(d.pictures,
    ["tq_p_1_1_png", "tq_p_1_2_png",
     "tq_p_1_3_png"]);
  assert.equal(d.iconTitleSource, "tq_jlt1");
  // buyAward: 物品/货币/缺行
  assert.equal(d.goods.length, 3);
  assert.equal(d.goods[0].bgSource,
    "quality_3");
  assert.equal(d.goods[0].countText, "");
  assert.equal(d.goods[1].bgSource,
    "quality_0");
  assert.equal(d.goods[1].countText, "18");
  assert.equal(d.goods[2].missingConf, true);
  assert.equal(d.awardMissing, 1);
});

test("已拥有浏览档 imgGet + 标题档恒下一档", () => {
  const d = vipSkinData({ tables,
    vipState: stateFor(1), showLv: 1,
    sectionOpenDay: 10,
    notBindYuanBao: 3, bindYuanBao: 40,
    balanceFor: balance(0) });
  assert.equal(d.myLv, 1);
  assert.equal(d.titleLv, 2); // 浏览 1 档
  assert.equal(d.titleName, "绿卡");
  assert.equal(d.imgGetVisible, true);
  assert.equal(d.btnBuyVisible, false);
  assert.equal(d.btnBuy2GrpVisible, false);
  // ViewType1 双价: p=100-3 > u=10-40
  // maximum=Ylprice, value=绑定元宝
  assert.match(d.needMoney.text,
    /赞助 10元宝或 100银两激活永久绿卡会员/);
  assert.equal(d.barMaximum, 100);
  assert.equal(d.barValue, 40);
  assert.equal(d.view1BarSwap, 1);
  assert.equal(d.btnchargeVisible, true);
  assert.equal(d.btncharge2GrpVisible,
    false);
  // pictures 属浏览档 1, 非标题档 2
  assert.deepEqual(d.pictures,
    ["tq_p_1_1_png", "tq_p_1_2_png",
     "tq_p_1_3_png"]);
});

test("6/7 档特效/色缺失/displaylimit 钳档", () => {
  const d = vipSkinData({ tables,
    vipState: stateFor(6), showLv: 7,
    sectionOpenDay: 10,
    balanceFor: balance(400) });
  assert.equal(d.myLv, 6);
  assert.equal(d.iconVipVisible, false);
  assert.equal(d.effVip, "eff_cxhy1");
  assert.equal(d.titleLv, 7);
  assert.equal(d.colorMissing, 1);
  assert.equal(d.effTitle, "eff_cyhy2");
  assert.equal(d.iconTitleVisible, false);
  assert.equal(d.moneyLab3.segments[0].color,
    0x28ee01);
  // 开服 0 天: 6/7 档 displaylimit
  // 不过, max 只数 1-5 五档
  const d0 = vipSkinData({ tables,
    vipState: stateFor(6), showLv: 7,
    sectionOpenDay: 0,
    balanceFor: balance(0) });
  assert.equal(d0.maxLv, 5);
  assert.equal(d0.showLv, 5);
  assert.equal(d0.titleLv, 5);
  // 开服天数未知 max 未知不钳档计数
  const du = vipSkinData({ tables,
    vipState: 0, balanceFor: balance(0) });
  assert.equal(du.maxLv, null);
  assert.equal(du.maxUnknown, 1);
});

test("特权详情页签五卡严格 1/2 与字符串", () => {
  const d = vipSkinData({ tables,
    vipState: 0, tab: "tq",
    sectionOpenDay: 10,
    balanceFor: balance(0) });
  assert.equal(d.groupTqVisible, true);
  assert.equal(d.groupWelfareVisible,
    false);
  assert.equal(d.togTqSelected, true);
  assert.equal(d.privilegeItems.length, 2);
  const cells = d.privilegeItems[0].cells;
  assert.equal(cells[0].flagSource,
    "tq_sf_s"); // 数字 1
  assert.equal(cells[1].flagSource,
    "tq_sf_f"); // 数字 2
  assert.equal(cells[2].labelVisible, true);
  assert.equal(cells[2].labelText, "1");
  assert.equal(cells[3].labelText,
    "随身126格");
  const w = vipSkinData({ tables,
    vipState: 0, sectionOpenDay: 10,
    balanceFor: balance(0) });
  assert.deepEqual(w.privilegeItems, []);
  assert.equal(w.skinDefaultRows, 11);
});

test("广告页 heraldid/页签隐藏", () => {
  const d = vipSkinData({ tables,
    vipState: stateFor(7), tab: "advert",
    sectionOpenDay: 10,
    balanceFor: balance(0) });
  assert.equal(d.groupWelfare2Visible,
    true);
  assert.equal(d.groupWelfareVisible,
    false);
  assert.equal(d.togVisible, false);
  assert.equal(d.imgWelfareSource,
    "tq_btnt14_3");
  assert.equal(d.effVip, "eff_cyhy1");
});

test("获取道具子窗派生/补齐文案/单价", () => {
  const d = vipSkinData({ tables,
    vipState: 0, sectionOpenDay: 10,
    balanceFor: balance(1) });
  const g = d.gaim;
  assert.equal(g.itemId, 1242);
  assert.equal(g.needCount, 2);
  assert.equal(g.curNum, 1);
  assert.equal(g.buyNum, 1);
  assert.equal(g.consumeLab, "已有：");
  assert.equal(g.consumeLab2, "1");
  assert.equal(g.consumeLab4, "1");
  assert.equal(g.itemBg, "quality_5");
  assert.equal(g.itemNuSource, "yan_119");
  assert.equal(g.itemNuVisible, true);
  assert.equal(g.itemDesc.text, "特权令");
  assert.equal(g.itemDesc2.text,
    "消耗88元宝补齐1个特权令");
  assert.equal(g.priceLab.text, "单价:88元宝");
  assert.equal(g.shopCfg.priceCount, 88);
  // 已满档 isMax buyNum 恒 0
  const dm = vipSkinData({ tables,
    vipState: stateFor(7),
    sectionOpenDay: 10,
    balanceFor: balance(0) });
  assert.equal(dm.gaim.isMax, true);
  assert.equal(dm.gaim.buyNum, 0);
});

test("未知状态/无表空态计数不猜", () => {
  const d = vipSkinData({});
  assert.equal(d.myLv, null);
  assert.equal(d.maxLv, null);
  assert.equal(d.needMoney, null);
  assert.equal(d.barValue, null);
  assert.equal(d.confMissing.monthCard,
    true);
  assert.equal(d.confMissing.privilege,
    true);
  assert.equal(d.gaim, null);
  assert.ok(d.unassigned >= 6);
  assert.equal(d.deadBigIconSkin, 1);
  assert.equal(d.openArgIgnored, 1);
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="VipViewSkin" width="1027"
  height="690" xmlns:e="http://ns.egret.com/eui">
  <e:Image id="dragDropUI" source="apay_bg2_png"/>
  <e:Button id="btnClose" x="931" y="56"/>
  <e:Image id="iconVip" x="115" y="155"
    source=""/>
  <e:Group id="effVipGrp" x="196" y="185"/>
  <e:Button id="btncharge" x="777" y="153"
    icon="tq_btnt1" skinName="Btn26Skin"/>
  <e:Group id="btncharge2Grp" x="777"
    y="143" width="137">
    <e:Button id="btncharge2" icon="tq_btnt16"
      skinName="Btn26Skin"/>
    <e:Label id="moneyLab" text="当前已拥有："/>
    <e:Image id="moneyImg" source="icon_yuanbao"/>
    <e:Label id="moneyLab2" text="*0"/>
  </e:Group>
  <e:Image id="ImgTabBgleft" source="tq_tabbg1"/>
  <e:Image id="ImgTabBgRigth" source="tq_tabbg1"/>
  <e:ProgressBar id="bar" x="316" y="197"
    skinName="bar4Skin" value="0"/>
  <e:Group id="groupWelfare" y="290" x="90">
    <e:Button id="btn_prev"/>
    <e:Button id="btn_next"/>
    <e:Image id="iconTitle" source=""/>
    <e:Group id="effTitleGrp"/>
    <e:Scroller><e:List id="itemList"
      itemRendererSkinName="ItemBaseSkin">
      <e:layout><e:HorizontalLayout/>
      </e:layout></e:List></e:Scroller>
    <e:Button id="btnBuy" icon="tq_btnt2"
      skinName="Btn26Skin"/>
    <e:Group id="btnBuy2Grp">
      <e:Button id="btnBuy2" icon="tq_btnt15"
        skinName="Btn26Skin"/>
      <e:Label id="moneyLab4" text=""/>
      <e:Image id="moneyImg2" source="11001"/>
      <e:Label id="moneyLab3" text="*0"/>
    </e:Group>
    <e:Button id="btnViptq"/>
    <e:Image id="icon_Vip0" source=""/>
    <e:Image id="icon_Vip1" source=""/>
    <e:Image id="icon_Vip2" source=""/>
    <e:Image id="imgGet" source="apay_yilingqu"
      visible="false"/>
  </e:Group>
  <e:Group id="groupWelfare2" visible="false">
    <e:Image id="imgWelfare" source="tq_btnt14"/>
    <e:Button id="btnWelfare"/>
  </e:Group>
  <e:Label id="lbNeedMoney"
    text="需要1000000元宝即可购买橙卡会员"/>
  <e:ToggleButton id="togBtnVipWel"
    label="会员福利" selected="true"/>
  <e:ToggleButton id="togBtnViptq"
    label="特权详情"/>
  <e:Group id="groupTq" visible="false">
    <e:Scroller id="scroller">
      <e:List id="gList"
        itemRendererSkinName="VipItemSkin">
        <e:layout><e:VerticalLayout gap="2"/>
        </e:layout></e:List>
    </e:Scroller>
  </e:Group>
</e:Skin>`;
const ITEM_SKIN = `<?xml version="1.0"?>
<e:Skin class="ItemBaseSkin" width="60"
  height="60" xmlns:e="http://ns.egret.com/eui">
  <e:Image id="itemBg" source="quality_1"/>
  <e:Image id="itemIcon" source="11000"/>
  <e:Image id="compareImg" source="quality_sheng"
    visible="false"/>
  <e:Label id="itemCount" text="30"/>
  <e:Image id="imgNuBg" source="yan_1"
    visible="false"/>
  <e:Image id="bestEquip" source="quality_jipin"
    visible="false"/>
  <e:BitmapLabel id="starLabel" text=""
    visible="false"/>
</e:Skin>`;
const PRIV_SKIN = `<?xml version="1.0"?>
<e:Skin class="VipItemSkin" width="839"
  height="32" xmlns:e="http://ns.egret.com/eui">
  <e:Image id="nameBg" source="tq_bg4"/>
  <e:Label id="lbVipName" text="专属打宝地图"/>
  <e:Image id="flagVip1" source="tq_sf_f"/>
  <e:Image id="flagVip2" source="tq_sf_s"/>
  <e:Image id="flagVip3" source="tq_sf_s"/>
  <e:Image id="flagVip4" source="tq_sf_s"/>
  <e:Image id="flagVip5" source="tq_sf_s"/>
  <e:Label id="lbVip1" text="复古冰雪"
    visible="false"/>
  <e:Label id="lbVip2" text="1" visible="false"/>
  <e:Label id="lbVip3" text="Label"
    visible="false"/>
  <e:Label id="lbVip4" text="Label"
    visible="false"/>
  <e:Label id="lbVip5" text="Label"
    visible="false"/>
</e:Skin>`;
const BAR_SKIN = `<?xml version="1.0"?>
<e:Skin class="bar4Skin"
  xmlns:e="http://ns.egret.com/eui">
  <e:Image id="thumb" source="tq_jdt"/>
  <e:Label id="labelDisplay" text=""/>
</e:Skin>`;
const GAIM_SKIN = `<?xml version="1.0"?>
<e:Skin class="VipGaimItemWinSKin" width="347"
  height="406" xmlns:e="http://ns.egret.com/eui">
  <e:Image id="dragDropUI" source="tq_bg7_png"/>
  <e:Image id="consumeImg" source="11001"/>
  <e:Image id="consumeImg2" source="11001"/>
  <e:Image id="itemBg" source="quality_4"/>
  <e:Image id="itemIcon" source="11001"/>
  <e:Image id="itemNu"/>
  <e:Label id="itemName" text="道具名称"/>
  <e:Label id="itemDesc" text="使用xxxx"/>
  <e:Label id="itemDesc2" text="使用xxxx"/>
  <e:Label id="priceLab" text="价格:500元宝"/>
  <e:Label id="consumeLab" text="已有："/>
  <e:Label id="consumeLab2" text="*0"/>
  <e:Label id="consumeLab3" text="还差："/>
  <e:Label id="consumeLab4" text="*0"/>
  <e:Button id="buyBtn" label="购  买"/>
  <e:Button id="btnClose"/>
</e:Skin>`;
const skinFor = (name) => ({
  ItemBaseSkin: parseExmlSkin(ITEM_SKIN),
  VipItemSkin: parseExmlSkin(PRIV_SKIN),
  bar4Skin: parseExmlSkin(BAR_SKIN),
}[name] ?? null);

test("皮肤赋值: 主窗/奖励格/特权行", () => {
  const data = vipSkinData({ tables,
    vipState: 0, tab: "tq",
    sectionOpenDay: 10,
    balanceFor: balance(1) });
  const list = buildDrawList(
    parseExmlSkin(SKIN), { skinFor,
      listItemsFor: vipListItemsFor(data) });
  const stats = applyVipSkinData(list, data);
  assert.equal(stats.awardItems, 3);
  assert.equal(stats.privilegeItems, 2);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.filter(
    (i) => i.id === id);
  assert.match(byId("lbNeedMoney")[0]
    .label.text, /白卡会员/);
  assert.equal(byId("iconVip")[0]
    .image.source, "tq_icon_0");
  assert.equal(byId("groupTq")[0].visible,
    true);
  assert.equal(byId("groupWelfare")[0]
    .visible, false);
  assert.deepEqual(byId("lbVipName")
    .map((i) => i.label.text),
    ["智能回收", "会员仓库"]);
  assert.equal(byId("flagVip1")[0]
    .image.source, "tq_sf_s");
  assert.equal(byId("lbVip3")[0].visible,
    true);
  assert.equal(byId("lbVip3")[0].label.text,
    "1");
});

test("皮肤赋值: 获取道具子窗", () => {
  const data = vipSkinData({ tables,
    vipState: 0, sectionOpenDay: 10,
    balanceFor: balance(1) });
  const list = buildDrawList(
    parseExmlSkin(GAIM_SKIN), { skinFor });
  const stats = applyVipGaimSkinData(
    list, data);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("itemName").label.text,
    "特权令");
  assert.equal(byId("itemDesc2").label.text,
    "消耗88元宝补齐1个特权令");
  assert.equal(byId("priceLab").label.text,
    "单价:88元宝");
  assert.equal(byId("consumeLab4")
    .label.text, "1");
});

test("签名随数据变化", () => {
  const a = vipSkinData({ tables,
    vipState: 0, sectionOpenDay: 10,
    balanceFor: balance(1) });
  const b = vipSkinData({ tables,
    vipState: 0, sectionOpenDay: 10,
    balanceFor: balance(2) });
  assert.notEqual(vipSkinSignature(a),
    vipSkinSignature(b));
  assert.equal(vipSkinSignature(null),
    "none");
});
