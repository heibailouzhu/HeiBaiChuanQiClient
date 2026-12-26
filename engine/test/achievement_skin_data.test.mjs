// 成就面板 1:1 数据赋值测试: 合成配置/Store/皮肤镜像
// 真实结构 (页签/成就项/勋章区 id 与真实皮肤一致),
// 真实资源核对走 tools/check_skin_view.mjs achieve=sample。
import { test } from "node:test";
import assert from "node:assert/strict";
import { Writer, Reader } from "../src/codec.mjs";
import { AchievementStore } from "../src/achievement.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  achievementSkinData, achievementListItemsFor,
  applyAchievementSkinData, achievementSkinSignature,
  achievementDetailSkinData, achievementDetailListItemsFor,
  applyAchievementDetailSkinData, achievementDetailSkinSignature,
  ACHIEVE_COLOR,
} from "../src/achievement_skin_data.mjs";

const makeTables = () => new ConfigTables({
  StdItems: {
    217: { id: 217, name: "勋章甲", icon: 12115, showQuality: 2 },
    218: { id: 218, name: "勋章乙", icon: 12116 },
  },
  NumericalIcon: {
    2: { id: 2, name: "金币", icon: 13009 },
    11: { id: 11, name: "声望", icon: 13010 },
  },
  AchievePageConfig: {
    1: { id: 1, page: "提升等级" },
    2: { id: 2, page: "收藏装备" },
  },
  AchieveConfig: {
    1: {
      1: { id: 1, page: 1, name: "甲成就", achievement: "达到10级",
           award: [{ type: 2, id: 0, count: 1000 },
             { type: 0, id: 217, count: 1 },
             { type: 99, id: 0, count: 3 }] },
      2: { id: 2, page: 1, name: "乙成就", achievement: "达到20级" },
      3: { id: 3, page: 1, name: "丙成就", achievement: "达到30级" },
    },
    2: {
      210: { id: 210, page: 2, name: "丁成就", achievement: "穿装备" },
    },
  },
  MedalConfig: {
    0: { level: 0, medal: 0, nextmedal: 217, nextlevel: 28,
         openday: 8, needitem: [{ type: 2, id: 0, count: 50000 },
           { type: 0, id: 0, count: 0 }], achievementid: [] },
    1: { level: 1, medal: 217, nextmedal: 218, nextlevel: 35,
         openday: 8, circle: 1,
         needitem: [{ type: 11, id: 0, count: 40 },
           { type: 0, id: 217, count: 1 }], achievementid: [] },
    2: { level: 2, medal: 218, nextmedal: 0 },
  },
});

const storeWith = ({ page = 1, entries = [], reds = null,
                     medal = null } = {}) => {
  const store = new AchievementStore();
  const tables = makeTables();
  store.setConfProviders({
    achieveNameFor: (id) => tables.achieveConf(id)?.name ?? null,
  });
  if (entries !== null) {
    const w = new Writer().i8(page).i32(entries.length);
    for (const [id, c1, d1, c2, d2, nSate] of entries)
      w.i32(id).i32(c1).i32(d1).i32(c2).i32(d2).i8(nSate);
    store.apply(28, 1, new Reader(w.bytes()));
  }
  if (reds) {
    const w = new Writer().i8(reds.length);
    for (const p of reds) w.i8(p);
    store.apply(28, 3, new Reader(w.bytes()));
  }
  if (medal) {
    const w = new Writer().i32(medal.level).i8(medal.state.length);
    for (const [id, state] of medal.state) w.i32(id).i32(state);
    store.apply(28, 11, new Reader(w.bytes()));
  }
  return store;
};

test("成就项赋值: 排序/状态0-1-2/进度色/奇偶底图/缺配置行", () => {
  const store = storeWith({
    entries: [
      [1, 10, 10, 0, 0, 2],   // 已领取
      [2, 20, 20, 0, 0, 1],   // 可领取
      [3, 30, 12, 0, 0, 0],   // 未达成
      [999, 5, 5, 5, 1, 1],   // 可领取但无配置行
    ],
    reds: [2],
  });
  const data = achievementSkinData({ store, tables: makeTables() });
  // 排序: 可领取 (2,999) > 未达成 (3) > 已领取 (1)
  assert.deepEqual(data.achieveItems.map((i) => i.id),
    [2, 999, 3, 1]);
  const [claim, missing, pending, done] = data.achieveItems;
  assert.equal(claim.title, "乙成就");
  assert.equal(claim.target, "达到20级");
  assert.equal(claim.proText, "进度：");
  assert.equal(claim.progressText, "20/20");
  assert.equal(claim.progressColor, ACHIEVE_COLOR.progressReached);
  assert.equal(claim.btnGetVisible, true);
  assert.equal(claim.btnGetEnabled, true);
  assert.equal(claim.btnGetLabel, "领取");
  assert.equal(claim.reachedIconVisible, false);
  assert.equal(missing.title, null); // 查不到不赋值
  assert.equal(missing.missingConf, true);
  assert.equal(missing.progressText, "1/1"); // 双条件任一达成
  assert.equal(data.missingConf, 1);
  assert.equal(pending.btnGetVisible, false);
  assert.equal(pending.btnGetEnabled, null); // 旧代码不碰
  assert.equal(pending.reachedIconVisible, false);
  assert.equal(pending.progressText, "12/30");
  assert.equal(pending.progressColor, ACHIEVE_COLOR.progressPending);
  assert.equal(done.btnGetVisible, false);
  assert.equal(done.reachedIconVisible, true);
  // 奇偶底图: index 奇 state_0 显, 偶 state_1 显
  assert.deepEqual(data.achieveItems.map((i) => i.state0Visible),
    [false, true, false, true]);
  assert.deepEqual(data.achieveItems.map((i) => i.state1Visible),
    [true, false, true, false]);
  // 页签红点: 页2 在红点表
  assert.deepEqual(data.pages.map((p) => [p.page, p.red, p.selected]),
    [["提升等级", 0, true], ["收藏装备", 1, false]]);
  assert.deepEqual(data.tabs.map((t) => t.text), ["成 就", "勋 章"]);
});

test("未加载/空列表/选中页与 Store 页不一致不冒充", () => {
  const tables = makeTables();
  const fresh = new AchievementStore();
  let data = achievementSkinData({ store: fresh, tables });
  assert.equal(data.loaded, false);
  assert.deepEqual(data.achieveItems, []);
  assert.equal(data.medal, null);
  const empty = storeWith({ entries: [] });
  data = achievementSkinData({ store: empty, tables });
  assert.equal(data.loaded, true);
  assert.deepEqual(data.achieveItems, []);
  assert.equal(data.stalePage, false);
  const page1 = storeWith({ entries: [[1, 10, 1, 0, 0, 0]] });
  data = achievementSkinData({ store: page1, tables,
    selectedPageIndex: 1 });
  assert.equal(data.selectedPageId, 2);
  assert.equal(data.stalePage, true);
  assert.deepEqual(data.achieveItems, []); // 不拿页1数据冒充页2
  // 无配置表: 页签空、成就项缺配置行计数
  data = achievementSkinData({ store: page1, tables: null });
  assert.deepEqual(data.pages, []);
  assert.equal(data.missingConf, 1);
});

test("勋章区: 当前/下一勋章/条件行/needitem/属性未注入不喂", () => {
  const store = storeWith({
    entries: [],
    medal: { level: 1, state: [[1, 1], [2, 0]] },
  });
  const data = achievementSkinData({
    store, tables: makeTables(), tabIndex: 1,
    popularity: 123, playerLevel: 40, circle: 0, openDay: 8,
  });
  const m = data.medal;
  assert.equal(m.lbCount, "123");
  assert.equal(m.lbCurItem, "勋章甲");
  assert.equal(m.lbNextItem, "勋章乙");
  assert.equal(m.curItem.itemBgSource, "quality_2");
  assert.equal(m.curItem.itemIconSource, "12115");
  assert.equal(m.curItem.itemCountText, "");
  assert.equal(m.nextItem.itemBgSource, "quality_0"); // 缺省0
  assert.equal(m.attribUnfed, true);
  assert.equal(m.curAttrib, null);
  assert.equal(m.txtMaxLev, null);
  assert.deepEqual(m.needItems.map((n) => n.lbGift),
    ["声望*40", "勋章甲*1"]);
  assert.deepEqual(m.upConditions.map((c) => [c.content, c.state]),
    [["等级达到35级", 1], ["开服天数达到8天", 1],
     ["转生等级达到1级", 0], ["完成成就：甲成就", 1],
     ["完成成就：乙成就", 0]]);
  assert.equal(m.upConditions[0].textColor, ACHIEVE_COLOR.medalDone);
  assert.equal(m.upConditions[2].textColor,
    ACHIEVE_COLOR.medalPending);
  // 玩家值未给: state/textColor 不猜
  const unknown = achievementSkinData({ store, tables: makeTables() });
  assert.equal(unknown.medal.upConditions[0].state, null);
  assert.equal(unknown.medal.upConditions[0].textColor, null);
  assert.equal(unknown.medal.lbCount, null);
});

test("勋章边界: 0级无当前勋章/满级/配置行缺失/属性注入", () => {
  const tables = makeTables();
  let store = storeWith({ entries: [],
    medal: { level: 0, state: [] } });
  let data = achievementSkinData({ store, tables,
    medalAttribFor: (id, isNext) => (isNext ? ["攻击+5"] : []) });
  assert.equal(data.medal.lbCurItem, null); // 旧代码不碰
  assert.equal(data.medal.curItem.data, null);
  assert.equal(data.medal.curItem.itemBgSource, "quality_0");
  assert.equal(data.medal.curItem.itemIconSource, "");
  assert.equal(data.medal.lbNextItem, "勋章甲");
  assert.deepEqual(data.medal.needItems.map((n) => n.lbGift),
    ["金币*50000", null]); // StdItems[0] 无行
  assert.equal(data.medal.needItems[1].missing, true);
  assert.deepEqual(data.medal.curAttrib, []); // h=nextmedal
  assert.deepEqual(data.medal.nextAttrib, [{ text: "攻击+5" }]);
  assert.equal(data.medal.txtMaxLev, null);
  store = storeWith({ entries: [], medal: { level: 2, state: [] } });
  data = achievementSkinData({ store, tables,
    medalAttribFor: () => [] });
  assert.equal(data.medal.lbNextItem, ""); // 满级置空
  assert.equal(data.medal.txtMaxLev, "已满级");
  assert.deepEqual(data.medal.upConditions, []);
  store = storeWith({ entries: [], medal: { level: 9, state: [] } });
  data = achievementSkinData({ store, tables });
  assert.equal(data.medal, null);
  assert.equal(data.medalConfMissing, true);
});

// 合成皮肤镜像真实 AchievementViewSkin 结构与 id
const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="AchievementViewSkin" width="941" height="618" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
 <e:Group id="gpAll" width="941" height="617">
  <app:UIViewFrame id="dragDropUI" width="898" height="617" x="44" currentState="default5" skinName="UIViewFrameSkin"/>
  <e:TabBar id="tabBar" width="45" height="556" y="49" x="2" itemRendererSkinName="CommonTarBtnItemSkin1">
   <e:layout><e:VerticalLayout gap="3"/></e:layout>
  </e:TabBar>
  <e:Group id="gp_0" width="880" height="564" x="53" y="47">
   <e:TabBar id="optTab" width="141" height="556" x="6" y="3" itemRendererSkinName="GuildTarBtnItemSkin">
    <e:layout><e:VerticalLayout gap="-2"/></e:layout>
   </e:TabBar>
   <e:Scroller id="scroller" width="723" height="505" x="149" y="2">
    <e:List id="listAchieve" width="723" height="505" itemRendererSkinName="AchievementItemViewSkin">
     <e:layout><e:VerticalLayout gap="1"/></e:layout>
    </e:List>
   </e:Scroller>
   <e:Button id="shopBtn" label="活跃商城" x="745" y="517" skinName="Btn4Skin"/>
  </e:Group>
  <e:Group id="gp_1" width="880" height="564" x="53" y="47" visible="false">
   <app:ItemBase id="curItem" skinName="ItemBaseSkin" x="100" y="133" width="60" height="60"/>
   <app:ItemBase id="nextItem" skinName="ItemBaseSkin" x="350" y="133" width="60" height="60"/>
   <e:List id="gCurList" x="74" y="304"><e:layout><e:VerticalLayout gap="0"/></e:layout></e:List>
   <e:List id="gNextList" x="352" y="304"><e:layout><e:VerticalLayout gap="0"/></e:layout></e:List>
   <e:Scroller width="324" height="192" x="539" y="47">
    <e:List id="gUpList" width="327" itemRendererSkinName="MedalItemViewSkin">
     <e:layout><e:VerticalLayout gap="12"/></e:layout>
    </e:List>
   </e:Scroller>
   <e:Scroller width="324" height="192" x="538" y="292">
    <e:List id="gUpNeedList" itemRendererSkinName="MedalItemViewSkin">
     <e:layout><e:VerticalLayout gap="12"/></e:layout>
    </e:List>
   </e:Scroller>
   <e:Label id="txtMyCount" text="" x="29" y="516" size="20"/>
   <e:Label id="txtCurAtt" text="" x="73" y="278" size="18"/>
   <e:Label id="txtNextAtt" text="" x="349" y="278" size="18"/>
   <e:Label id="lbCount" text="" x="175" y="516" size="20"/>
   <e:Label id="lbCurItem" text="" x="100" y="225" size="20"/>
   <e:Label id="lbNextItem" text="" x="350" y="225" size="20"/>
   <e:Label id="txt_max_lev" text="" x="328" y="330" size="20"/>
   <e:Button id="btnUp" label="升  级" x="221" y="445" skinName="Btn4Skin" width="82" height="38"/>
  </e:Group>
 </e:Group>
</e:Skin>`;
const ITEM_SKINS = {
  UIViewFrameSkin: `<e:Skin class="UIViewFrameSkin" width="898" height="617" xmlns:e="http://ns.egret.com/eui" states="default,default5">
    <e:Group width="898" height="617">
     <e:Label id="txt_name" width="156" textAlign="center" size="22" top.default5="11" horizontalCenter.default5="0" bold.default5="true" includeIn="default,default5"/>
    </e:Group></e:Skin>`,
  CommonTarBtnItemSkin1: `<e:Skin class="CommonTarBtnItemSkin1" width="46" height="93" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*" states="up,down">
    <e:Label id="barText" width="24" size="22" text=""/>
    <app:RedDotControl id="redDot" width="20" height="20" visible="false"/></e:Skin>`,
  GuildTarBtnItemSkin: `<e:Skin class="GuildTarBtnItemSkin" width="147" height="59" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*" states="down,up">
    <e:Label id="labelDisplay" text="" size="22"/>
    <app:RedDotControl id="redDot" width="20" height="20"/></e:Skin>`,
  AchievementItemViewSkin: `<e:Skin class="AchievementItemViewSkin" width="717" height="83" xmlns:e="http://ns.egret.com/eui">
    <e:Group id="gp" width="717" height="83">
     <e:Image id="state_0" source="bg_quyu_1" width="717" height="83"/>
     <e:Image id="state_1" source="bg_quyu_2" width="717" height="83"/>
     <e:Label id="lbTitle" text="" size="20" x="40" y="11"/>
     <e:Label id="lbTarget" text="" size="20" x="40" y="50"/>
     <e:Label id="protxt" text="" size="20" x="421" y="11"/>
     <e:Label id="lbProgress" text="" size="20" x="473" y="11"/>
     <e:Button id="btnGet" label="领取" x="620" y="30" skinName="Btn4Skin"/>
     <e:Button id="btnShow" label="查看" x="524" y="30" skinName="Btn4Skin"/>
     <e:Image id="reachedIcon" source="ach_yidacheng" x="611" y="7" visible="false"/>
    </e:Group></e:Skin>`,
  Btn4Skin: `<e:Skin class="Btn4Skin" width="82" height="38" xmlns:e="http://ns.egret.com/eui" states="up,down,disabled">
    <e:Image source="btn_bg" width="82" height="38"/>
    <e:Label id="labelDisplay" text="整  理" size="18"/></e:Skin>`,
  ItemBaseSkin: `<e:Skin class="ItemBaseSkin" width="60" height="60" xmlns:e="http://ns.egret.com/eui">
    <e:Image id="itemBg" source="quality_1" width="60" height="60"/>
    <e:Image id="itemIcon" source="11000" width="60" height="60"/>
    <e:Label id="itemCount" text="30" size="15"/>
    <e:Image id="imgNuBg" source="yan_1" visible="false"/>
    <e:Image id="bestEquip" source="quality_jipin" visible="false"/>
    <e:BitmapLabel id="starLabel" text="" visible="false"/></e:Skin>`,
  MedalItemViewSkin: `<e:Skin class="MedalItemViewSkin" width="324" height="22" xmlns:e="http://ns.egret.com/eui">
    <e:Label id="lbGift" text="" size="18"/></e:Skin>`,
  MedalAttrItemCurSkin: `<e:Skin class="MedalAttrItemCurSkin" width="250" height="21" xmlns:e="http://ns.egret.com/eui">
    <e:Label id="txt_cur" text="" size="18" width="172"/>
    <e:Image id="arrow" source="com_jiantoux2" width="20" height="20"/></e:Skin>`,
  MedalAttrItemNextSkin: `<e:Skin class="MedalAttrItemNextSkin" width="80" height="21" xmlns:e="http://ns.egret.com/eui">
    <e:Label id="txt_next" text="" size="18" width="80"/></e:Skin>`,
};
const skinFor = (name) => ITEM_SKINS[name]
  ? parseExmlSkin(ITEM_SKINS[name]) : null;
const RES = parseResIndex({ resources: [
  { name: "bg_quyu_1", type: "image", url: "bg_quyu_1.png" },
  { name: "bg_quyu_2", type: "image", url: "bg_quyu_2.png" },
  { name: "ach_yidacheng", type: "image", url: "ach.png" },
  { name: "quality_0", type: "image", url: "q0.png" },
  { name: "quality_2", type: "image", url: "q2.png" },
  { name: "12115", type: "image", url: "i12115.png" },
  { name: "12116", type: "image", url: "i12116.png" },
] });
const build = (data) => {
  const list = buildDrawList(parseExmlSkin(SKIN), {
    resIndex: RES, skinFor,
    listItemsFor: achievementListItemsFor(data),
  });
  const stats = applyAchievementSkinData(list, data,
    { resIndex: RES });
  return { list, stats };
};
const find = (list, id, nth = 0) =>
  list.items.filter((i) => i.id === id)[nth];

test("清单赋值: 页签/红点/成就项/gp显隐/Button label传播", () => {
  const store = storeWith({
    entries: [[2, 20, 20, 0, 0, 1], [1, 10, 10, 0, 0, 2]],
    reds: [1],
  });
  const data = achievementSkinData({ store, tables: makeTables() });
  const { list, stats } = build(data);
  assert.equal(stats.tabItems, 2);
  assert.equal(stats.pageItems, 2);
  assert.equal(stats.achieveItems, 2);
  assert.equal(stats.redDots, 1);
  assert.equal(stats.gpVisible, 0);
  // initUI 标题 dragDropUI.setTitle(language_System50)
  assert.equal(data.title, "成就");
  assert.equal(stats.titleAssigned, true);
  assert.equal(find(list, "dragDropUI").runtimeData.title, "成就");
  assert.equal(find(list, "txt_name").label.text, "成就");
  assert.deepEqual(stats.hostMissing, []);
  assert.deepEqual(list.items.filter((i) => i.id === "barText")
    .map((i) => i.label.text), ["成 就", "勋 章"]);
  assert.deepEqual(list.items.filter((i) => i.id === "labelDisplay"
    && i.path.includes("optTab")).map((i) => i.label.text),
    ["提升等级", "收藏装备"]);
  const reds = list.items.filter((i) => i.id === "redDot");
  // tabBar 两项恒隐 + optTab 页1亮页2隐
  assert.deepEqual(reds.map((i) => i.visible),
    [false, false, true, false]);
  assert.equal(find(list, "lbTitle").label.text, "乙成就");
  assert.equal(find(list, "lbProgress").label.text, "20/20");
  assert.equal(find(list, "lbProgress").label.textColor, "0x28ee01");
  assert.equal(find(list, "btnGet").visible, true);
  assert.equal(find(list, "btnGet", 1).visible, false);
  assert.equal(find(list, "reachedIcon").visible, false);
  assert.equal(find(list, "reachedIcon", 1).visible, true);
  assert.equal(find(list, "state_0").visible, false);
  assert.equal(find(list, "state_1").visible, true);
  // Button label -> labelDisplay (皮肤默认「整理」被覆盖)
  const btnLabels = list.items.filter((i) => i.id === "labelDisplay"
    && i.path.includes("listAchieve")).map((i) => i.label.text);
  assert.deepEqual(btnLabels, ["领取", "查看", "领取", "查看"]);
  assert.equal(find(list, "shopBtn").effectiveVisible, true);
  assert.equal(find(list, "btnUp").effectiveVisible, false);
  assert.equal(find(list, "txtMyCount").label.text, "我的声望点数：");
});

test("清单赋值: 勋章页 gp_1/ItemBase/条件与消耗列表/属性项皮肤", () => {
  const store = storeWith({
    entries: [], medal: { level: 1, state: [[1, 1]] },
  });
  const data = achievementSkinData({
    store, tables: makeTables(), tabIndex: 1, popularity: 7,
    playerLevel: 40, openDay: 8, circle: 1,
    medalAttribFor: (id, isNext) => isNext ? ["攻击+9"] : ["攻击+5"],
  });
  const { list, stats } = build(data);
  assert.equal(stats.gpVisible, 1);
  assert.equal(stats.curAttribItems, 1);
  assert.equal(stats.nextAttribItems, 1);
  assert.equal(stats.upItems, 4); // 等级/开服/转生/完成成就
  assert.equal(stats.needItems, 2);
  assert.equal(stats.sourceHit, 4); // 两 ItemBase 的 bg+icon
  assert.equal(stats.sourceMissing, 0);
  assert.equal(find(list, "lbCount").label.text, "7");
  assert.equal(find(list, "lbCurItem").label.text, "勋章甲");
  assert.equal(find(list, "itemBg").image.source, "quality_2");
  assert.equal(find(list, "itemIcon").image.source, "12115");
  assert.equal(find(list, "itemCount").label.text, "");
  assert.equal(find(list, "txt_cur").label.text, "攻击+5");
  assert.equal(find(list, "txt_next").label.text, "攻击+9");
  assert.deepEqual(list.items.filter((i) => i.id === "lbGift")
    .map((i) => i.label.text),
    ["等级达到35级", "开服天数达到8天", "转生等级达到1级",
     "完成成就：甲成就", "声望*40", "勋章甲*1"]);
  assert.equal(find(list, "listAchieve").effectiveVisible, false);
  assert.equal(find(list, "gUpList").effectiveVisible, true);
  // 属性未注入时 gCurList/gNextList 不展开 (itemCount=null)
  const unfed = achievementSkinData({ store, tables: makeTables(),
    tabIndex: 1 });
  const list2 = buildDrawList(parseExmlSkin(SKIN), {
    resIndex: RES, skinFor,
    listItemsFor: achievementListItemsFor(unfed),
  });
  assert.equal(find(list2, "gCurList").list.itemCount, null);
  assert.equal(find(list2, "gUpList").list.itemCount, 4);
});

test("覆盖层重建签名: 同数据同签名, 状态/红点/勋章变化必变", () => {
  const tables = makeTables();
  const base = achievementSkinData({
    store: storeWith({ entries: [[1, 4, 10, 0, 0, 0]] }), tables });
  const same = achievementSkinData({
    store: storeWith({ entries: [[1, 4, 10, 0, 0, 0]] }), tables });
  assert.equal(achievementSkinSignature(base),
    achievementSkinSignature(same));
  const progressed = achievementSkinData({
    store: storeWith({ entries: [[1, 10, 10, 0, 0, 1]] }), tables });
  assert.notEqual(achievementSkinSignature(base),
    achievementSkinSignature(progressed));
  const red = achievementSkinData({
    store: storeWith({ entries: [[1, 4, 10, 0, 0, 0]],
      reds: [2] }), tables });
  assert.notEqual(achievementSkinSignature(base),
    achievementSkinSignature(red));
  const medal = achievementSkinData({
    store: storeWith({ entries: [[1, 4, 10, 0, 0, 0]],
      medal: { level: 1, state: [] } }), tables });
  assert.notEqual(achievementSkinSignature(base),
    achievementSkinSignature(medal));
  assert.equal(achievementSkinSignature(null), "none");
});

test("主面板标题: 缺 dragDropUI/txt_name 显形不崩", () => {
  const data = achievementSkinData({
    store: storeWith({ entries: [] }), tables: makeTables() });
  // 无 dragDropUI 宿主
  const bare = `<e:Skin class="AchievementViewSkin" width="941" height="618" xmlns:e="http://ns.egret.com/eui">
   <e:Group id="gpAll" width="941" height="617">
    <e:Group id="gp_0" width="880" height="564"/>
    <e:Group id="gp_1" width="880" height="564" visible="false"/>
   </e:Group></e:Skin>`;
  const list = buildDrawList(parseExmlSkin(bare), {});
  const stats = applyAchievementSkinData(list, data, {});
  assert.equal(stats.titleAssigned, false);
  assert.deepEqual(stats.hostMissing, ["dragDropUI"]);
  // 有宿主但展开皮肤无 txt_name (旧守卫不赋值)
  const noName = bare.replace("<e:Group id=\"gp_0\"",
    "<app:UIViewFrame id=\"dragDropUI\" width=\"898\" height=\"617\""
    + " skinName=\"NoNameFrameSkin\"/><e:Group id=\"gp_0\"")
    .replace("xmlns:e=", "xmlns:app=\"app.*\" xmlns:e=");
  const list2 = buildDrawList(parseExmlSkin(noName), {
    skinFor: (name) => name === "NoNameFrameSkin"
      ? parseExmlSkin(`<e:Skin class="NoNameFrameSkin" width="898" height="617" xmlns:e="http://ns.egret.com/eui"><e:Group width="898" height="617"/></e:Skin>`)
      : null,
  });
  const stats2 = applyAchievementSkinData(list2, data, {});
  assert.equal(stats2.titleAssigned, false);
  assert.deepEqual(stats2.hostMissing, ["txt_name"]);
  assert.equal(find(list2, "dragDropUI").runtimeData.title, "成就");
});

// 合成皮肤镜像真实 AchievementDetailedViewSkin 结构与 id
const DETAIL_SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="AchievementDetailedViewSkin" width="426" height="301" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
 <e:Group x="0" y="0" width="426" height="301">
  <app:UIViewFrame id="dragDropUI" x="0" y="0" skinName="ViewBgWin6Skin"/>
  <e:Button id="btnConfim" label="确 定" x="159" y="239" width="109" height="44">
   <e:skinName><e:Skin states="up,down,disabled">
    <e:Image horizontalCenter="0" verticalCenter="0" source="tips_btn"/>
    <e:Label id="labelDisplay" horizontalCenter="0" verticalCenter="0" size="20" textColor="0xf0c896"/>
   </e:Skin></e:skinName>
  </e:Button>
  <e:Label id="lbDetail" text="" x="24" y="57" size="18" wordWrap="true" height="50" width="374" lineSpacing="6"/>
  <e:Label id="txtGift" text="" x="23" y="110" size="18"/>
  <e:Scroller width="371" height="88" x="23" y="137">
   <e:List id="listGift" height="88" itemRendererSkinName="AchieveDetailItemViewSkin" y="20" x="1">
    <e:layout><e:VerticalLayout/></e:layout>
   </e:List>
  </e:Scroller>
 </e:Group>
</e:Skin>`;
const DETAIL_ITEM_SKINS = {
  AchieveDetailItemViewSkin:
    `<e:Skin class="AchieveDetailItemViewSkin" width="371" height="18" xmlns:e="http://ns.egret.com/eui">
      <e:Label id="lbGift" text="" x="0" y="0" size="18"/></e:Skin>`,
  ViewBgWin6Skin:
    `<e:Skin class="ViewBgWin6Skin" width="426" height="301" xmlns:e="http://ns.egret.com/eui">
      <e:Image source="win_bg" width="426" height="301"/>
      <e:Label id="txt_name" size="24" top="17" horizontalCenter="0"/></e:Skin>`,
};
const detailSkinFor = (name) => DETAIL_ITEM_SKINS[name]
  ? parseExmlSkin(DETAIL_ITEM_SKINS[name]) : null;

test("奖励弹窗数据: 当前页查行/award 拼名/缺名计数/不跨页", () => {
  const tables = makeTables();
  const data = achievementDetailSkinData(
    { tables, pageIndex: 1, achieveId: 1 });
  assert.equal(data.title, "成就奖励");
  assert.equal(data.txtGift, "可获得奖励：");
  assert.equal(data.lbDetail, "达到10级");
  assert.equal(data.missingConf, false);
  // type=2 查 NumericalIcon, type=0 查 StdItems, type=99 无行
  assert.deepEqual(data.awardItems.map((a) => a.lbGift),
    ["金币*1000", "勋章甲*1", null]);
  assert.equal(data.missingAwardNames, 1);
  // id 210 在页2, 当前页1 查不到不跨页冒充
  const cross = achievementDetailSkinData(
    { tables, pageIndex: 1, achieveId: 210 });
  assert.equal(cross.missingConf, true);
  assert.equal(cross.lbDetail, null);
  assert.equal(cross.awardItems, null); // listGift 不喂
  // 页/id 未给 (Store 未加载) 同样缺行显形
  const unloaded = achievementDetailSkinData({ tables });
  assert.equal(unloaded.missingConf, true);
  assert.equal(unloaded.awardItems, null);
  // 签名: 同数据同签名, 换 id 必变
  assert.equal(achievementDetailSkinSignature(data),
    achievementDetailSkinSignature(achievementDetailSkinData(
      { tables, pageIndex: 1, achieveId: 1 })));
  assert.notEqual(achievementDetailSkinSignature(data),
    achievementDetailSkinSignature(cross));
  assert.equal(achievementDetailSkinSignature(null), "none");
});

test("奖励弹窗清单赋值: lbDetail/txtGift/listGift/btnConfim label", () => {
  const tables = makeTables();
  const data = achievementDetailSkinData(
    { tables, pageIndex: 1, achieveId: 1 });
  const list = buildDrawList(parseExmlSkin(DETAIL_SKIN), {
    resIndex: RES, skinFor: detailSkinFor,
    listItemsFor: achievementDetailListItemsFor(data),
  });
  const stats = applyAchievementDetailSkinData(list, data);
  assert.equal(stats.giftItems, 3);
  assert.equal(stats.missingNames, 1);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(find(list, "lbDetail").label.text, "达到10级");
  assert.equal(find(list, "txtGift").label.text, "可获得奖励：");
  assert.deepEqual(list.items.filter((i) => i.id === "lbGift")
    .map((i) => i.label.text), ["金币*1000", "勋章甲*1", ""]);
  // setTitle -> dragDropUI 展开皮肤内 txt_name
  assert.equal(find(list, "dragDropUI").runtimeData.title, "成就奖励");
  assert.equal(find(list, "txt_name").label.text, "成就奖励");
  // btnConfim 皮肤 label 经 Button 传播到内联 labelDisplay
  const label = list.items.find((i) => i.id === "labelDisplay");
  assert.equal(label.label.text, "确 定");
  // 缺配置行: listGift 不展开, lbDetail 不赋值
  const missing = achievementDetailSkinData(
    { tables, pageIndex: 1, achieveId: 210 });
  const list2 = buildDrawList(parseExmlSkin(DETAIL_SKIN), {
    resIndex: RES, skinFor: detailSkinFor,
    listItemsFor: achievementDetailListItemsFor(missing),
  });
  const stats2 = applyAchievementDetailSkinData(list2, missing);
  assert.equal(find(list2, "listGift").list.itemCount, null);
  assert.equal(find(list2, "lbDetail").label.text, "");
  assert.equal(stats2.giftItems, 0);
});
