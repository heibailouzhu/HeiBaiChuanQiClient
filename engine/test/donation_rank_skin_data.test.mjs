// 捐献榜面板 1:1 数据赋值测试:
// 合成 ActivitiesConf[20]+
// Activity16Config 扁平表 (rewards
// 跳过 6) + sys25 info (排行/空榜
// 占位/未上榜/未到达) + 皮肤镜像
// 真实结构 (DonationRankWinSkin/
// ItemSkin/TradeLineTabSkin/
// ViewBgWin7Skin 的 id 与默认与
// 真实皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs
// donationrank=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  donationRankSkinData,
  donationRankListItemsFor,
  applyDonationRankSkinData,
  donationRankSkinSignature,
  DONATION_ACT_ID, DONATION_OPERATE,
} from "../src/donation_rank_skin_data.mjs";

const tables = new ConfigTables({
  ActivitiesConf: {
    20: { Id: 20, ActivityType: 16 } },
  Activity16Config: {
    minValue: 10, ruleID: 43,
    name: "捐献榜", Id: 20,
    rewards: [
      { content: "|C:0xda1e00&T:属性奖励甲|",
        reward: 1 },
      { content: "|C:0xf56f00&T:属性奖励乙|",
        reward: 2 },
      { content: "|C:0x2eb52d&T:属性奖励丙|",
        reward: 7 },
    ],
  },
});
const info = { info: { myDonaTion: 5000,
  myRanking: 2, item: [
    { actorid: 101, value: 22900,
      name: "甲", idx: 1 },
    { actorid: 102, value: 5000,
      name: "乙", idx: 2 }] } };
const mk = (over = {}) =>
  donationRankSkinData({
    tables, info, ...over });

test("配置整表回退: 扁平表/minValue/rewards跳号", () => {
  assert.equal(DONATION_ACT_ID, 20);
  assert.equal(DONATION_OPERATE, 24);
  // 详情行口径为 null, 整表回退命中
  assert.equal(tables.activityDetailRow(20),
    null);
  const conf = tables.donationRankConf(20);
  assert.equal(conf.minValue, 10);
  assert.equal(conf.ruleID, 43);
  assert.deepEqual(
    conf.rewards.map((r) => r.reward),
    [1, 2, 7]);
  assert.equal(
    tables.donationConfMissing(20), false);
  assert.equal(
    tables.donationConfMissing(999), true);
});

test("说明页签: desc分支隐moneyLab/jxpm按reward", () => {
  const d = mk({ tabIndex: 0 });
  assert.equal(d.loaded, true);
  assert.equal(d.minNum, 10);
  assert.deepEqual(d.tabs.map((t) => t.name),
    ["捐献说明", "捐献排行"]);
  assert.deepEqual(
    d.items.map((i) => i.branch),
    ["desc", "desc", "desc"]);
  assert.deepEqual(
    d.items.map((i) => i.rankImgSource),
    ["jxpm_1", "jxpm_2", "jxpm_7"]);
  assert.deepEqual(
    d.items.map((i) => i.moneyVisible),
    [false, false, false]);
  assert.equal(d.items[0].nameText,
    "属性奖励甲");
  assert.equal(
    d.items[0].nameSegments[0].color,
    0xda1e00);
  assert.equal(d.descText,
    "每次捐献元宝数量需要为10的倍数");
  assert.equal(d.titleText,
    "每月1号或合区会重置榜单"
    + "（属性奖励重新登录后生效）");
  assert.equal(d.unassigned, 0);
});

test("排行页签: rank分支/myDonation/myRank纯数字", () => {
  const d = mk({ tabIndex: 1 });
  assert.deepEqual(
    d.items.map((i) => i.branch),
    ["rank", "rank"]);
  assert.deepEqual(
    d.items.map((i) => i.rankImgSource),
    ["jxpm_1", "jxpm_2"]);
  assert.equal(d.items[0].moneyText,
    "捐献元宝:22900");
  assert.equal(d.items[0].moneyVisible, true);
  assert.equal(d.items[0].nameText, "甲");
  assert.equal(
    d.items[0].nameSegments[0].color,
    0xeee104);
  assert.equal(d.myDonationText,
    "我已捐献:5000");
  assert.equal(d.myRankText, "我的排名：2");
  // 上榜名次无色段 (怪癖)
  assert.equal(d.myRankRich, "我的排名：2");
  assert.equal(d.placeholderCount, 0);
});

test("空榜六占位暂无+未上榜红段", () => {
  const d = mk({ tabIndex: 1,
    info: { info: { myDonaTion: 0,
      myRanking: 0, item: [] } } });
  assert.equal(d.placeholderCount, 6);
  assert.equal(d.items.length, 6);
  assert.ok(d.items.every(
    (i) => i.placeholder
      && i.branch === "rank"
      && i.nameText === "暂无"
      && i.moneyText === "捐献元宝:0"));
  assert.deepEqual(
    d.items.map((i) => i.rankImgSource),
    ["jxpm_1", "jxpm_2", "jxpm_3",
     "jxpm_4", "jxpm_5", "jxpm_6"]);
  assert.equal(d.myRankText,
    "我的排名：未上榜");
  assert.ok(d.myRankRich.includes("0xe50000"));
});

test("未到达: 列表/my/desc未赋值计数", () => {
  const d = donationRankSkinData({
    tables, info: null });
  assert.equal(d.loaded, false);
  assert.equal(d.stateMissing, 1);
  assert.deepEqual(d.items, []);
  assert.equal(d.myDonationText, null);
  assert.equal(d.myRankText, null);
  assert.equal(d.descText, null);
  assert.equal(d.minNum, 10); // 初值保留
  // state1+my2+desc1
  assert.equal(d.unassigned, 4);
  // 页签与标题 open 即赋值
  assert.equal(d.tabs.length, 2);
  assert.equal(d.title, "捐献排行榜");
});

test("post到达但info缺失: 占位榜+my未赋值", () => {
  const d = donationRankSkinData({
    tables, info: null,
    actInfoArrived: true, tabIndex: 1 });
  assert.equal(d.loaded, true);
  assert.equal(d.infoMissing, 1);
  assert.equal(d.placeholderCount, 6);
  assert.equal(d.items.length, 6);
  assert.equal(d.myDonationText, null);
  assert.ok(d.descText.includes("10的倍数"));
});

test("捐献窗: canDonate守卫/输入文本", () => {
  assert.equal(mk({ curInputNum: 0 })
    .canDonate, false);
  assert.equal(mk({ curInputNum: 5 })
    .canDonate, false); // <minNum
  assert.equal(mk({ curInputNum: 10 })
    .canDonate, true);
  const d = mk({ donateOpen: true,
    curInputNum: 200 });
  assert.equal(d.donateOpen, true);
  assert.equal(d.inputText, "200");
  assert.equal(d.canDonate, true);
});

test("怪癖: 异常页签/残留行/缺字段拼undefined", () => {
  const bad = mk({ tabIndex: 2 });
  assert.equal(bad.tabValid, false);
  assert.deepEqual(bad.items, []);
  const d = mk({ tabIndex: 1,
    info: { info: { item: [
      { actorid: 0, value: 0, name: "x" },
      { actorid: 9, value: 3, name: "y" },
    ] } } });
  // actorid假+无content 残留; idx缺失
  assert.equal(d.items[0].branch, "stale");
  assert.equal(d.items[1].rankImgSource,
    "jxpm_undefined");
  assert.equal(d.staleItems, 1);
  assert.equal(d.sourceFieldMissing, 1);
  // myDonaTion缺字段拼 undefined 照录
  assert.equal(d.myDonationText,
    "我已捐献:undefined");
  assert.equal(d.myFieldMissing, 1);
  assert.equal(d.myRankText,
    "我的排名：未上榜");
});

test("配置缺失: minNum保留旧值/confMissing", () => {
  const d = donationRankSkinData({
    info, tabIndex: 0, prevMinNum: 50 });
  assert.equal(d.confMissing, 1);
  assert.equal(d.minNum, 50);
  assert.deepEqual(d.descItems, []);
  assert.ok(d.descText.includes("50的倍数"));
});

// 皮肤镜像 (id/默认同真实皮肤)
const SKIN = `<?xml version="1.0"?>
<e:Skin class="DonationRankWinSkin"
  width="912" height="646"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <app:UIViewFrame id="dragDropUI"
    skinName="ViewBgWin7Skin"/>
  <e:Group width="861" height="559"
    x="23.5" y="56.5">
    <e:List id="tabList" x="-1" y="0"
      itemRendererSkinName="TradeLineTabSkin">
      <e:layout><e:VerticalLayout gap="-4"/>
      </e:layout>
    </e:List>
    <e:Label id="titleLab" text="" x="330"
      y="63" size="20" textColor="0xeee104"/>
    <e:List id="itemList" x="159" y="100"
      itemRendererSkinName="DonationRankItemSkin"
      height="353">
      <e:layout><e:VerticalLayout gap="-1"/>
      </e:layout>
    </e:List>
    <e:Label id="myDonation" text="" y="502"
      size="20" left="168"/>
    <e:Label id="myRank" text="" y="530"
      size="20" left="169"/>
    <e:Button id="donationBtn" label="我要捐献"
      x="731" y="505" skinName="Btn9Skin"
      width="109" height="44"/>
  </e:Group>
  <e:Group id="donaTionGrp" width="426"
    height="301" visible="false">
    <e:Label id="doanaTionDescLab" text=""
      y="95" size="20"/>
    <e:Label id="inputNum" text="0" size="20"/>
    <e:Button id="sureBtn" label="立即捐献"
      skinName="Btn9Skin"/>
    <e:Button id="closeBtn" label="取消捐献"
      skinName="Btn9Skin"/>
    <e:Button id="lessBtn" label="Button"/>
    <e:Button id="addBtn" label="Button"/>
    <e:Button id="btn_close" label=""/>
    <e:Button id="jianYiBai" label="-100"/>
    <e:Button id="addYiBai" label="+100"/>
  </e:Group>
</e:Skin>`;
const FRAME = `<?xml version="1.0"?>
<e:Skin class="ViewBgWin7Skin"
  xmlns:e="http://ns.egret.com/eui">
  <e:Group>
    <e:Label id="txt_name" text="" size="24"/>
  </e:Group>
</e:Skin>`;
const TAB = `<?xml version="1.0"?>
<e:Skin class="TradeLineTabSkin"
  xmlns:e="http://ns.egret.com/eui"
  states="up,down">
  <e:Image source="tab_01_2"/>
  <e:Image visible.up="false"
    source="tab_01_1"/>
  <e:Label id="label" text="基  础"
    textColor="0xF0C896" size="22"/>
</e:Skin>`;
const ITEM = `<?xml version="1.0"?>
<e:Skin class="DonationRankItemSkin"
  width="701" height="59"
  xmlns:e="http://ns.egret.com/eui">
  <e:Image source="jxpm_bg1"/>
  <e:Image id="rankImg" x="54" y="18"
    source="jxpm_1"/>
  <e:Label id="nameLab" text="属性奖励"
    size="20" textColor="0xe50000"
    y="20" left="195"/>
  <e:Label id="moneyLab"
    text="捐献元宝:22900" size="20"
    left="460"/>
</e:Skin>`;
const BTN9 = `<?xml version="1.0"?>
<e:Skin class="Btn9Skin"
  xmlns:e="http://ns.egret.com/eui"
  states="up,down,disabled">
  <e:Image source="btn_9"/>
  <e:Label id="labelDisplay" text="button"
    size="18"/>
</e:Skin>`;
const skinFor = (name) => ({
  ViewBgWin7Skin: parseExmlSkin(FRAME),
  TradeLineTabSkin: parseExmlSkin(TAB),
  DonationRankItemSkin: parseExmlSkin(ITEM),
  Btn9Skin: parseExmlSkin(BTN9),
}[name] ?? null);

test("皮肤赋值: 页签/说明行/标题/my/捐献窗", () => {
  const data = mk({ tabIndex: 0,
    donateOpen: true, curInputNum: 200 });
  const list = buildDrawList(
    parseExmlSkin(SKIN), {
      skinFor,
      listItemsFor:
        donationRankListItemsFor(data) });
  const stats = applyDonationRankSkinData(
    list, data);
  assert.equal(stats.tabItems, 2);
  assert.equal(stats.itemItems, 3);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.filter(
    (i) => i.id === id);
  assert.equal(byId("txt_name")[0].label.text,
    "捐献排行榜");
  assert.deepEqual(
    byId("label").map((i) => i.label.text),
    ["捐献说明", "捐献排行"]);
  assert.deepEqual(
    byId("rankImg").map((i) => i.image.source),
    ["jxpm_1", "jxpm_2", "jxpm_7"]);
  assert.deepEqual(
    byId("moneyLab").map((i) => i.visible),
    [false, false, false]);
  assert.equal(byId("myDonation")[0].label.text,
    "我已捐献:5000");
  assert.equal(byId("myRank")[0].label.text,
    "我的排名：2");
  assert.equal(byId("donaTionGrp")[0].visible,
    true);
  assert.equal(byId("inputNum")[0].label.text,
    "200");
  assert.equal(
    byId("doanaTionDescLab")[0].label.text,
    "每次捐献元宝数量需要为10的倍数");
});

test("签名随数据变化", () => {
  const a = mk();
  const b = mk({ tabIndex: 1 });
  assert.notEqual(
    donationRankSkinSignature(a),
    donationRankSkinSignature(b));
  assert.equal(
    donationRankSkinSignature(null), "none");
});
