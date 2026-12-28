// 排行榜面板 1:1 数据赋值测试:
// 合成 0/71 榜单 + RankConfig/
// ranktitleconfig/MonthCardConfig
// + 按钮/分页/自己名次分支 + 皮肤
// 镜像真实结构 (RankViewSkin/
// RankBtnItemSkin/RankListItemSkin
// 的 id 与默认与真实皮肤一致),
// 真实资源核对走
// tools/check_skin_view.mjs
// rank=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { Writer, Reader }
  from "../src/codec.mjs";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import { RankStore, rankTypeForBtn }
  from "../src/rank.mjs";
import {
  rankSkinData, rankListItemsFor,
  applyRankSkinData, rankSkinSignature,
  rankVipLvFor,
} from "../src/rank_skin_data.mjs";

const tables = new ConfigTables({
  RankConfig: { openlv: 25, loadlv: 30 },
  ranktitleconfig: {
    1: { 1: { pictips: "ch_show_0010",
              tips: "战士排行榜第一",
              rank: 1, enRankLevel: 1 },
         2: { pictips: "ch_show_0037",
              tips: "战士排行榜前10名",
              rank: 2, enRankLevel: 1 } },
    5: { 1: { pictips: "ch_show_0013",
              tips: "物攻第一", rank: 1 } },
  },
  MonthCardConfig: Object.fromEntries(
    [1, 2, 3, 4, 5, 6, 7].map((lv) => [
      lv + 4, { superRightLV: lv }])),
});
const row = (rank, extra = {}) => ({
  isSelected: 0, rank,
  playerId: 1000 + rank, level: 80,
  name: `样本${rank}`, circle: 0,
  superPL: 0, sexjob: "1",
  guildName: "样本行会", vipLv: "0",
  ...extra });
const entryOf = (n, myRank = 0) => ({
  list: Array.from({ length: n },
    (_, i) => row(i + 1)),
  myData: { rank: myRank, value: 80 },
});

test("0/71 解码 dicRank/myData + superPL 平台清零", () => {
  const w = new Writer().i16(1).i8(2);
  w.u32(11).u32(90).string("甲").u32(3)
    .u32(777).string("1").string("行会甲")
    .string("8");
  w.u32(12).u32(85).string("乙").u32(0)
    .u32(0).string("1001").string("")
    .string("0");
  w.u32(90).i16(5);
  const store = new RankStore(
    { pfID: 10001 }); // YFBX 非 QQ/YY
  const ev = store.apply(0, 71,
    new Reader(w.bytes()));
  assert.equal(ev.rankType, 1);
  assert.equal(store.type, 1);
  assert.deepEqual(store.entry(1).myData,
    { rank: 5, value: 90 });
  assert.equal(store.entry(1).list[0]
    .superPL, 0); // 清零
  assert.equal(store.entry(1).list[0]
    .vipLv, "8");
  assert.equal(store.apply(0, 72,
    new Reader(new Uint8Array())), null);
  // pfID 未注入保留原值计数
  const w2 = new Writer().i16(0).i8(1);
  w2.u32(1).u32(1).string("丙").u32(0)
    .u32(9).string("1").string("")
    .string("0");
  w2.u32(1).i16(0);
  const store2 = new RankStore();
  const ev2 = store2.apply(0, 71,
    new Reader(w2.bytes()));
  assert.equal(ev2.superPLKept, 1);
  assert.equal(store2.entry(0).list[0]
    .superPL, 9);
});

test("send_0_23 节流: 首次回调+发包/缓存/过期", () => {
  const store = new RankStore();
  assert.deepEqual(
    store.requestDecision(0, 1000),
    { send: true, callbackFirst: true,
      cached: false });
  assert.deepEqual(
    store.requestDecision(0, 2000),
    { send: false, callbackFirst: false,
      cached: true });
  assert.deepEqual(
    store.requestDecision(0, 1000 + 600001),
    { send: true, callbackFirst: false,
      cached: false });
  // 恰好 600000 未过期 (旧 > 判定)
  assert.equal(store.requestDecision(
    0, 1000 + 600001 + 600000).cached, true);
});

test("按钮拼装与 type 映射: 普通四榜/单职业物攻", () => {
  assert.deepEqual([0, 1, 2, 3].map(
    (i) => rankTypeForBtn(i, 0)),
    [0, 1, 2, 3]);
  assert.deepEqual([0, 1, 2].map(
    (i) => rankTypeForBtn(i, 1)),
    [0, 1, 5]);
  const normal = rankSkinData({
    tables, entry: entryOf(3),
    btnIndex: 1, gameMode: 0, pfID: 10001,
    level: 80, guildName: "我的行会",
    sectionOpenDay: 10 });
  assert.deepEqual(normal.btns.map(
    (b) => b.label),
    ["玛法英雄榜", "战神榜", "法神榜",
     "道尊榜"]);
  assert.equal(normal.type, 1);
  assert.equal(normal.btns[1].state, "down");
  assert.equal(normal.valueText, "等级");
  const single = rankSkinData({
    tables, entry: entryOf(3),
    btnIndex: 2, gameMode: 1, pfID: 10001,
    level: 80, guildName: "",
    sectionOpenDay: 10 });
  assert.deepEqual(single.btns.map(
    (b) => b.label),
    ["玛法英雄榜", "战神榜", "物攻榜"]);
  assert.equal(single.type, 5);
  assert.equal(single.valueText, "物攻");
  assert.equal(single.guildText,
    "所属行会：暂无");
  // 越界按钮回首项计数
  const bad = rankSkinData({
    tables, btnIndex: 9, gameMode: 0,
    pfID: 10001, level: 80,
    guildName: "", sectionOpenDay: 10 });
  assert.equal(bad.invalidBtn, 1);
  assert.equal(bad.selectedBtn, 0);
});

test("榜单行 type0: 名次色/转级/VIP 位图/logo", () => {
  const entry = { list: [
    row(1, { circle: 7, level: 140,
      vipLv: String(1 << 3) }), // 档1
    row(2, { vipLv: String((1 << 3)
      | (1 << 9)) }), // 最高档7
    row(3, { superPL: 5 }),
    row(4), row(11),
  ], myData: { rank: 4, value: 80 } };
  const data = rankSkinData({
    tables, entry, btnIndex: 0,
    gameMode: 0, pfID: 10001, level: 80,
    guildName: "会", sectionOpenDay: 10 });
  assert.equal(data.rows[0].levelDes,
    "7转140");
  assert.equal(data.rows[0].nameColor,
    16718530);
  assert.equal(data.rows[0].rankImgSource,
    "rank_pm1");
  assert.equal(data.rows[0].txtRankVisible,
    false);
  assert.equal(data.rows[0].imgVipSource,
    "rank_bk");
  assert.equal(data.rows[1].imgVipSource,
    "rank_cy");
  assert.equal(data.rows[1].bgSource,
    "rank_bg3");
  assert.equal(data.rows[2].logoVisible,
    true); // 非 QQ superPL>0
  assert.equal(data.rows[3].nameColor,
    15064527);
  assert.equal(data.rows[3].txtRankText,
    "4");
  assert.equal(data.rows[4].imgTitleVisible,
    false); // type0 恒隐
  assert.equal(data.rows[0].isSelected, 1);
  assert.equal(data.descText,
    "我的排名：4");
  assert.equal(rankVipLvFor("8", 7), 1);
  assert.equal(rankVipLvFor("0", 7), 0);
  assert.equal(rankVipLvFor("8", null), null);
});

test("榜单行 type1: 称号图/Tips 数据/缺行计数", () => {
  const data = rankSkinData({
    tables, entry: entryOf(12),
    btnIndex: 1, gameMode: 0, pfID: 10001,
    level: 80, guildName: "会",
    sectionOpenDay: 10 });
  assert.equal(data.rows[0].imgTitleSource,
    "rank_ch1");
  assert.equal(data.rows[0].titleTip
    .pictips, "ch_show_0010");
  assert.equal(data.rows[1].imgTitleSource,
    "rank_ch2");
  assert.equal(data.rows[2].titleTip, null);
  assert.equal(data.titleTipMissing, 8);
  assert.equal(data.rows[9].imgTitleVisible,
    true);
  assert.equal(data.totalPage, 2);
  assert.equal(data.pageText, "1 / 2");
  const page2 = rankSkinData({
    tables, entry: entryOf(12), page: 2,
    btnIndex: 1, gameMode: 0, pfID: 10001,
    level: 80, guildName: "会",
    sectionOpenDay: 10 });
  assert.deepEqual(page2.rows.map(
    (r) => r.rank), [11, 12]);
  assert.equal(page2.rows[0].imgTitleVisible,
    false); // rank>=11 隐
  assert.equal(page2.rows[0].imgTitleSource,
    "rank_ch2"); // type1 source 不看上限
  assert.equal(page2.rows[0].isSelected, 1);
  // 页码钳制: 超页回末页
  assert.equal(rankSkinData({
    tables, entry: entryOf(12), page: 99,
    gameMode: 0, pfID: 10001, level: 80,
    guildName: "", sectionOpenDay: 10,
  }).curPage, 2);
});

test("自己名次/空榜/未到达分支", () => {
  const base = { tables, gameMode: 0,
    pfID: 10001, sectionOpenDay: 10 };
  assert.equal(rankSkinData({ ...base,
    entry: entryOf(3), level: 20,
    guildName: "" }).descText,
    "我的排名：未开启");
  assert.equal(rankSkinData({ ...base,
    entry: entryOf(3, 2), level: 27,
    guildName: "" }).descText,
    "我的排名：未上榜");
  assert.equal(rankSkinData({ ...base,
    entry: entryOf(3, 0), level: 80,
    guildName: "" }).descText,
    "我的排名：未上榜");
  const empty = rankSkinData({ ...base,
    entry: entryOf(0), level: 80,
    guildName: "" });
  assert.equal(empty.rankNoVisible, true);
  assert.equal(empty.pageText, "0 / 0");
  assert.equal(empty.curPage, 0);
  const pending = rankSkinData({ ...base,
    entry: null, level: 80, guildName: "",
    sectionOpenDay: 1 });
  assert.equal(pending.loaded, false);
  assert.equal(pending.rankNoVisible, true);
  assert.equal(rankSkinData({ ...base,
    entry: null, level: 80, guildName: "",
    sectionOpenDay: 5 }).rankNoVisible,
    false);
  // 未知项计数显形
  const unknown = rankSkinData({});
  assert.equal(unknown.descText, null);
  assert.equal(unknown.guildText, null);
  assert.equal(unknown.rankNoVisible, null);
  assert.ok(unknown.unassigned >= 5);
});

test("QQ 平台 logo 位段与蓝钻年", () => {
  const superPL = ((2 << 8 | 1) << 16) | 3;
  const data = rankSkinData({
    tables, pfID: 10006, gameMode: 0,
    entry: { list: [row(1, { superPL })],
      myData: { rank: 0, value: 0 } },
    level: 80, guildName: "",
    sectionOpenDay: 10 });
  assert.equal(data.isQQ, true);
  assert.equal(data.rows[0].logoVisible,
    true);
  assert.equal(data.rows[0].logoSource,
    "lz_hh4");
  assert.equal(data.rows[0].isBlueYearVisible,
    true);
  assert.equal(data.qqSkinUnassigned, 1);
});

const BTN_SKIN = `<e:Skin class="RankBtnItemSkin"
  xmlns:e="http://ns.egret.com/eui" states="up,down">
  <e:Image source="rank_tab2"/>
  <e:Image visible.up="false" source="rank_tab1"/>
  <e:Label id="label" text="基  础"/>
</e:Skin>`;
const ROW_SKIN = `<e:Skin class="RankListItemSkin"
  xmlns:e="http://ns.egret.com/eui" width="524" height="45">
  <e:Image id="bg" width="524" height="45" source="rank_bg2"/>
  <e:Image id="select" width="524" source="liebiaoxuanzhong"/>
  <e:Label id="txt_rank" text="1"/>
  <e:Image id="rankImg" source="rank_pm1"/>
  <e:Label id="txt_name" text=""/>
  <e:Label id="txt_level" text=""/>
  <e:Label id="txt_guild" text=""/>
  <e:Image id="logo" source="logo_chaowan" visible="false"/>
  <e:Image id="imgTitle" source="rank_ch1"/>
  <e:Image id="imgVip" source="rank_ck"/>
</e:Skin>`;
const VIEW_SKIN = `<e:Skin class="RankViewSkin"
  xmlns:e="http://ns.egret.com/eui">
  <e:Group width="1189" height="693">
    <e:Image id="dragDropUI" source="rank_bg_png"/>
    <e:Button id="closeBtn" label=""/>
    <e:TabBar id="tabBar" visible="false"
      itemRendererSkinName="CommonTarBtnItemSkin1"/>
    <e:Group visible="false">
      <e:Label id="valueStr" text="等级"/>
    </e:Group>
    <e:Group id="modelGroup" width="450" height="525">
      <e:Image name="bg" source=""/>
      <e:Image name="cloth" source=""/>
      <e:Image name="arm" source=""/>
      <e:Image name="helmet" source=""/>
    </e:Group>
    <e:Group id="btn_list" width="122" height="554">
      <e:List name="list"
        itemRendererSkinName="RankBtnItemSkin">
        <e:layout><e:VerticalLayout gap="3"/></e:layout>
      </e:List>
    </e:Group>
    <e:Group id="rank_list" width="524" height="458">
      <e:List name="list"
        itemRendererSkinName="RankListItemSkin">
        <e:layout><e:VerticalLayout gap="0"/></e:layout>
      </e:List>
      <e:Group id="menu_group"/>
    </e:Group>
    <e:Button id="btn_home" label="首页" visible="false"/>
    <e:Button id="btn_pre" label=""/>
    <e:Button id="btn_next" label=""/>
    <e:Label id="rank_desc" text="我的排名：未上榜"/>
    <e:Label id="rank_guild" text="所属行会：金近十三少保"/>
    <e:Label id="rank_no" text="暂时没有排名"/>
    <e:Label id="pageLab" text="1/3"/>
    <e:Button id="btn_operation" label="查  看"/>
  </e:Group>
</e:Skin>`;

test("赋值到绘制清单: 按钮/行/页码/宿主齐", () => {
  const skins = {
    RankBtnItemSkin: parseExmlSkin(BTN_SKIN),
    RankListItemSkin: parseExmlSkin(ROW_SKIN),
  };
  const data = rankSkinData({
    tables, entry: entryOf(12, 3),
    btnIndex: 1, gameMode: 0, pfID: 10001,
    level: 80, guildName: "我的行会",
    sectionOpenDay: 10 });
  const list = buildDrawList(
    parseExmlSkin(VIEW_SKIN), {
      skinFor: (name) => skins[name] ?? null,
      listItemsFor: rankListItemsFor(data),
    });
  const stats = applyRankSkinData(list, data);
  assert.equal(stats.btnItems, 4);
  assert.equal(stats.rowItems, 10);
  assert.equal(stats.tabItems, 1);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("pageLab").label.text,
    "1 / 2");
  assert.equal(byId("rank_desc").label.text,
    "我的排名：3");
  assert.equal(byId("rank_guild").label.text,
    "所属行会：我的行会");
  assert.equal(byId("rank_no").visible, false);
  assert.equal(byId("tabBar").visible, false);
  assert.equal(byId("menu_group").visible,
    false);
  const labels = list.items.filter(
    (i) => i.id === "label")
    .map((i) => i.label.text);
  assert.deepEqual(labels,
    ["玛法英雄榜", "战神榜", "法神榜",
     "道尊榜"]);
  assert.ok(rankSkinSignature(data)
    .includes("战神榜"));
});
