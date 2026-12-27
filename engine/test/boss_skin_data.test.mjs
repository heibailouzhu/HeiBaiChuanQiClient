// Boss 面板 1:1 数据赋值测试: 合成
// BossStore 条目 + 合成配置表 + 皮肤镜像
// 真实结构 (BossSkin/BossItemSkin/
// BossDropItemSkin/ItemSlotSkin/
// CommonTarBtnWinSkin2 的 id 与 visible
// 默认与真实皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs
// boss=sample[0-5|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { BossStore } from "../src/boss.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  bossSkinData, bossListItemsFor,
  applyBossSkinData, bossSkinSignature,
  bossFormat5, bossFormat17, bossRefreshText,
} from "../src/boss_skin_data.mjs";

// 合成配置: mold1 神装/2 经典 (含 vip 与
// 同 entityid 去重对)/4 领主/5 禁地/6 个人
const CFG = {
  1: { Serial: 1, mold: 2, entityid: 101,
    describe: "经典一", delivery: 1, openday: 0,
    dropId: [{ type: 0, id: 1001, count: 2 },
             { type: 4, id: 4, count: 100000 }] },
  2: { Serial: 2, mold: 2, entityid: 102,
    describe: "经典二", delivery: 1, vip: 3,
    openday: 2, dropId: [] },
  3: { Serial: 3, mold: 2, entityid: 101,
    describe: "同怪晚刷", delivery: 1, openday: 0,
    dropId: [] },
  4: { Serial: 4, mold: 4, entityid: 104,
    describe: "领主", delivery: 0,
    flytab: { tabid: 1, flyid: 2 },
    flydesc: "使用飞鞋传送至领主",
    dropId: [{ type: 0, id: 9999, count: 1 }] },
  5: { Serial: 5, mold: 5, entityid: 105,
    describe: "禁地", delivery: 1, dropId: [] },
  6: { Serial: 6, mold: 1, entityid: 106,
    endmap: 900, describe: "神装", delivery: 1,
    levellimit: 30, dropId: [],
    showascription: [{ type: 0, id: 1001, count: 1 }],
    showbrave: [{ type: 4, id: 4, count: 5 }],
    showpartake: [] },
  7: { Serial: 7, mold: 6, entityid: 107,
    describe: "个人一", delivery: 1, openday: 1,
    dropId: [{ type: 0, id: 1001, count: 3 }],
    firstprize: [{ type: 4, id: 4, count: 9 }] },
  8: { Serial: 8, mold: 1, entityid: 108,
    endmap: 901, describe: "神装二", delivery: 1,
    berebornlimit: 2, dropId: [] },
  9: { Serial: 9, mold: 6, entityid: 109,
    describe: "个人二", delivery: 0, openday: 11,
    flytab: { tabid: 3, flyid: 4 },
    flydesc: "飞鞋到个人二",
    dropId: [], firstprize: [] },
};
const VIEW = {
  1: { name: "沃玛教主", icon: 30098, hp: 800000 },
  2: { name: "牛魔王", icon: 30108, hp: 800000 },
  3: { name: "沃玛教主", icon: 30098, hp: 800000 },
  4: { name: "[领]陵中统领", icon: 30098, hp: 2000 },
  5: { name: "极品白野猪", icon: 30097, hp: 2000 },
  6: { name: "森罗地狱一层", icon: 30159, hp: 10000,
       monsterName: "神装怪一" },
  7: { name: "个人Boss", icon: 30164, hp: 5000 },
  8: { name: "神装地图二", icon: 30160, hp: 20000,
       monsterName: "神装怪二" },
  9: { name: "个人Boss二", icon: 30165, hp: 6000 },
};
const tables = {
  bossRow: (s) => CFG[s] ?? null,
  bossView: (s) => VIEW[s] ?? null,
  itemView: (id) => id === 1001
    ? { quality: 5, icon: 12345 } : null,
  numericalIcon: (t) => t === 4
    ? { icon: "icon_yuanbao" } : null,
};
const NOW = new Date(2026, 11, 28, 12, 0, 0).getTime();
const storeWith = () => {
  const store = new BossStore();
  store.setConfProviders({
    bossRow: (s) => CFG[s] ?? null,
    bossRows: () => Object.values(CFG),
    shenZhuang: () => ({ number: 10000, level: 1,
                         pidlevel: 999 }),
  });
  const add = (serial, refreshTime, deliveryTime) => {
    store.bossList[serial] = {
      mold: CFG[serial].mold,
      bossVo: { serial, refreshTime, deliveryTime,
                hpMaxCount: 1, hpCurrent: 1 },
    };
  };
  add(1, NOW + 3600000, 3); // 1 小时后刷
  add(2, NOW - 1000, 5); // 已刷新, vip3
  add(3, NOW + 7200000, 2); // 同 entityid 晚刷保留
  add(4, NOW, -1);
  add(5, NOW, 0);
  add(6, NOW + 3600000, 2); // 未刷新
  add(7, NOW, 1);
  add(8, 0, 4); // refreshTime0 已就绪
  add(9, NOW, 0);
  store.bossList[6].bossVo.hpMaxCount = 10000;
  store.bossList[6].bossVo.hpCurrent = 2500;
  return store;
};
const base = { store: storeWith(), tables,
  nowMs: NOW, sectionOpenDay: 10, level: 80 };

test("Boss 数据: 页签键序/组切换/helpBtn", () => {
  const data = bossSkinData(base);
  // mold6 等级 80 < pidlevel999 不出页签
  assert.deepEqual(data.tabs.map((t) => t.mold),
    [1, 2, 4, 5]);
  assert.deepEqual(data.tabs.map((t) => t.label),
    ["神装", "boss_tab_classic", "boss_tab_Lord",
     "禁地"]);
  // 页签图 data+"1"/"2", 中文拼图照录
  assert.equal(data.tabs[0].icon1, "神装1");
  assert.equal(data.tabs[1].icon1,
    "boss_tab_classic1");
  assert.equal(data.tabs[1].icon2,
    "boss_tab_classic2");
  // 缺省页签 0 = mold1 神装组
  assert.equal(data.curMold, 1);
  assert.equal(data.group, "magic");
  assert.equal(data.magicVisible, true);
  assert.equal(data.commonVisible, false);
  assert.deepEqual(data.helpBtn,
    { ruleId: 58, x: 589, y: 560 });
  assert.equal(data.txtGetVisible, false);
  // mold1 行无 entityid, getNoRepeat 删除
  // 判 null==undefined 恒真, 单行也被删
  // (旧 mold1 走 magic 子窗不经此列表)
  assert.equal(data.rows.length, 0);
  // monsterName 配置无字段拼字面 undefined
  // (行被删前派生, 直接核刷新文案函数)
  assert.equal(bossRefreshText(
    { type: 1, monsterName: undefined }, {}).text,
    "undefined");
  // 经典页签 common 组 + helpBtn 44
  const classic = bossSkinData({ ...base,
    tabIndex: 1 });
  assert.equal(classic.curMold, 2);
  assert.equal(classic.group, "common");
  assert.deepEqual(classic.helpBtn,
    { ruleId: 44, x: 477, y: 573 });
  // 禁地页签 txt_get 显 + ruleId 47
  const ban = bossSkinData({ ...base, tabIndex: 3 });
  assert.equal(ban.curMold, 5);
  assert.equal(ban.txtGetVisible, true);
  assert.equal(ban.helpBtn.ruleId, 47);
  // 等级未知 mold6 页签 gated 透出
  const gated = bossSkinData({ ...base, level: null });
  assert.equal(gated.tabs.at(-1).mold, 6);
  assert.equal(gated.tabs.at(-1).gated, null);
  const personal = bossSkinData({ ...base,
    level: null, tabIndex: 4 });
  assert.equal(personal.group, "personal");
  assert.equal(personal.helpBtn.ruleId, 79);
});

test("Boss 行: 去重/选中下标/刷新文案/vip", () => {
  const data = bossSkinData({ ...base, tabIndex: 1 });
  // serial1/3 同 entityid101, 保留晚刷 3;
  // 选中下标去重前定 (bossId 缺省首行
  // serial1 被删, 无选中行怪癖)
  assert.deepEqual(data.rows.map((r) => r.serial),
    [2, 3]);
  assert.equal(data.rows.some(
    (r) => r.isSelected === 1), false);
  const [vipRow, lateRow] = data.rows;
  // 已刷新绿字, vip 图显
  assert.equal(vipRow.refreshText, "已刷新");
  assert.equal(vipRow.refreshSegments[0].color,
    "0x28ee01");
  assert.equal(vipRow.vipVisible, true);
  assert.equal(vipRow.vipSource, "bs_tq_3");
  assert.equal(vipRow.bgSource, "boss_yeqian_bg2");
  assert.equal(vipRow.iconSource, "monhead30108");
  // 2 小时后: 刷新时间 HH:MM + 剩余追加
  assert.match(lateRow.refreshText,
    /^刷新时间:14:00 {2}剩余02时$/);
  assert.equal(lateRow.vipVisible, false);
  // bossId 指定行选中 + 详情跟随
  const sel = bossSkinData({ ...base, tabIndex: 1,
    bossId: 2 });
  assert.equal(sel.rows[0].isSelected, 1);
  assert.equal(sel.rows[0].bgSource,
    "boss_yeqian_bg1");
  assert.equal(sel.rows[0].selectVisible, true);
  assert.equal(sel.detailSerial, 2);
  // format_5/17 边界
  assert.equal(bossFormat5(90061000), "1天01时");
  assert.equal(bossFormat5(61000), "01分01秒");
  assert.equal(bossFormat5(0), "");
  assert.equal(bossFormat17(NOW + 90000000, NOW),
    "1天");
  assert.equal(bossFormat17(NOW - 1, NOW), "");
  // >=1 天拼「N天后刷新」, openday 门只管
  // 剩余追加段
  const far = bossRefreshText(
    { type: 0, mold: 3, openday: 99,
      refreshTime: NOW + 90000000 },
    { nowMs: NOW, sectionOpenDay: 10 });
  assert.equal(far.text, "1天后刷新");
  const unknown = bossRefreshText(
    { type: 0, mold: 2, openday: 5,
      refreshTime: NOW + 3600000 },
    { nowMs: NOW, sectionOpenDay: null });
  assert.equal(unknown.openDayUnknown, true);
  assert.match(unknown.text, /剩余01时$/);
  // mold4 血量文案, mold7 无分支不赋值
  const hp = bossRefreshText(
    { type: 0, mold: 4, hp: 2000 }, {});
  assert.equal(hp.text, "怪物血量:2000");
  const none = bossRefreshText(
    { type: 0, mold: 7, hp: 1 }, {});
  assert.equal(none.assigned, false);
});

test("Boss 详情: 掉落格/次数/vip 传送/飞鞋", () => {
  // 缺省详情首行 serial1: 掉落两格
  const data = bossSkinData({ ...base, tabIndex: 1 });
  assert.equal(data.detailSerial, 1);
  assert.equal(data.drops.length, 2);
  assert.equal(data.drops[0].bgSource, "quality_5");
  assert.equal(data.drops[0].iconSource, "12345");
  assert.equal(data.drops[0].countText, "2");
  // type!=0 bg 恒 quality_0, 数量折万
  assert.equal(data.drops[1].bgSource, "quality_0");
  assert.equal(data.drops[1].iconSource,
    "icon_yuanbao");
  assert.equal(data.drops[1].countText, "10万");
  assert.equal(data.detail.btnGoVisible, true);
  assert.equal(data.detail.btnGo2Visible, false);
  assert.equal(data.detail.txtInfos, "经典一");
  assert.equal(data.detail.txtTrans,
    "今日快捷挑战次数：3");
  assert.equal(data.detail.txtTransVisible, true);
  assert.equal(data.detail.txtTrans2Visible, false);
  // vip 行: vipName 未接线文案不动计数,
  // visible 照显
  const vip = bossSkinData({ ...base, tabIndex: 1,
    bossId: 2 });
  assert.equal(vip.detail.txtTrans, null);
  assert.equal(vip.detail.txtTransVisible, true);
  assert.equal(vip.vipNameMissing, 1);
  const vipNamed = bossSkinData({ ...base,
    tabIndex: 1, bossId: 2,
    vipNameFor: (v) => `VIP${v}` });
  assert.equal(vipNamed.detail.txtTrans,
    "VIP3专属快捷传送");
  // 领主 delivery0+flytab: 飞鞋钮显,
  // deliveryTime-1 次数隐, 掉落缺行计数
  const lord = bossSkinData({ ...base, tabIndex: 2 });
  assert.equal(lord.detail.btnGoVisible, false);
  assert.equal(lord.detail.btnGo2Visible, true);
  assert.equal(lord.detail.txtTrans2,
    "使用飞鞋传送至领主");
  assert.equal(lord.detail.txtTrans,
    "今日快捷挑战次数：-1");
  assert.equal(lord.detail.txtTransVisible, false);
  assert.equal(lord.drops[0].missingConf, true);
  assert.equal(lord.dropMissingConf, 1);
  assert.equal(lord.rows[0].refreshText,
    "怪物血量:2000");
  // bossId 不在列表照用详情, 条目缺失计数
  const ghost = bossSkinData({ ...base,
    tabIndex: 1, bossId: 4 });
  assert.equal(ghost.detailSerial, 4);
  assert.equal(ghost.detail.txtInfos, "领主");
});

test("Boss 空态: 无 store/空列表 NaN 空态", () => {
  const empty = bossSkinData({ tables });
  assert.equal(empty.loaded, false);
  assert.deepEqual(empty.tabs, []);
  assert.equal(empty.curMold, null);
  assert.equal(empty.group, "common");
  assert.equal(empty.commonVisible, true);
  assert.deepEqual(empty.helpBtn,
    { ruleId: 19, x: 477, y: 573 });
  assert.equal(empty.detailSerial, null);
  assert.equal(empty.detail.btnGoVisible, false);
  assert.equal(empty.detail.txtInfos, "");
  assert.equal(empty.detail.txtTrans, "");
  assert.equal(empty.rows.length, 0);
  assert.equal(empty.drops.length, 0);
  assert.notEqual(bossSkinSignature(empty),
    bossSkinSignature(bossSkinData(base)));
});

// 皮肤镜像 (真实 id/visible 默认)
const bossSkin = parseExmlSkin(
  `<e:Skin class="BossSkin" width="910" height="649"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <app:UIViewFrame id="dragDropUI"
     skinName="ViewBgWin1Skin"/>
   <e:TabBar id="tabBar" x="908" y="50"
     itemRendererSkinName="CommonTarBtnWinSkin2">
     <e:layout><e:VerticalLayout gap="-11"/></e:layout>
   </e:TabBar>
   <e:Group id="commonGp" x="19" y="53"
     width="871" height="563">
     <e:Group id="item_list" width="434" height="547">
       <e:Scroller name="scroller" width="438"
         height="546"/>
       <e:List name="list" x="2" y="2"
         itemRendererSkinName="BossItemSkin">
         <e:layout>
           <e:VerticalLayout gap="-3"/>
         </e:layout>
       </e:List>
     </e:Group>
     <e:Group x="447" y="0">
       <e:Group id="drop_list" width="401"
         height="184" x="9" y="298">
         <e:Scroller name="scroller" x="5" y="9"
           width="386" height="169"/>
         <e:List name="list" x="5" y="9">
           <e:layout>
             <e:TileLayout requestedColumnCount="6"
               horizontalGap="5" verticalGap="5"/>
           </e:layout>
         </e:List>
       </e:Group>
       <e:Label id="txt_trans" text="挑战次数：5"/>
       <e:Label id="txt_infos" text=""/>
       <e:Label id="txt_get" text=""/>
       <e:Label id="txt_trans2" text="使用飞鞋传送"
         visible="false"/>
       <e:Button id="btn_go" label="立即前往"
         visible="false"/>
       <e:Button id="btn_go2" label="飞鞋传送"
         visible="false"/>
     </e:Group>
   </e:Group>
   <e:Group id="magicBossGp" x="19" y="61"
     visible="false">
     <app:MagicBossView id="mboss"
       skinName="MagicBossSkin"/>
   </e:Group>
   <e:Group id="personalGp" x="19" y="53"
     visible="false">
     <app:PersonalBossView id="personalBoss"
       skinName="PersonalBossSkin"/>
   </e:Group>
   <app:RuleTipsButton id="helpBtn" x="477" y="573"
     ruleId="19"/>
  </e:Skin>`);
const tabSkin = parseExmlSkin(
  `<e:Skin class="CommonTarBtnWinSkin2" states="up,down"
     width="39" height="111"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image source="role_tab4"/>
   <e:Image source="role_tab3" visible.up="false"/>
   <e:Image id="txtIcon1" width="39" height="111"
     visible.up="false" source="hc_tab_hc1"/>
   <e:Image id="txtIcon2" width="39" height="111"
     visible.down="false" source="hc_tab_hc2"/>
  </e:Skin>`);
const itemSkin = parseExmlSkin(
  `<e:Skin class="BossItemSkin" width="433" height="95"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image id="bg" x="2" y="4" source="boss_yeqian_bg1"/>
   <e:Image id="select" width="431" height="97"
     source="liebiaoxuanzhong" visible="false"/>
   <e:Image id="icon" x="26" y="15" source=""/>
   <e:Image id="imgVip" x="320" y="15" source="bs_tq_1"/>
   <e:Label id="txt_name" text="暗之双头血魔[4转]"/>
   <e:Label id="txt_refresh" text="怪物血量：25000"/>
  </e:Skin>`);
const dropSkin = parseExmlSkin(
  `<e:Skin class="BossDropItemSkin" width="60"
     height="60" xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <app:ItemSlot id="itemSlot" skinName="ItemSlotSkin"/>
  </e:Skin>`);
const slotSkin = parseExmlSkin(
  `<e:Skin class="ItemSlotSkin" width="60" height="60"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image id="bg" source="qh_icon_bg"/>
   <e:Image id="icon" source=""/>
   <e:Label id="count" text=""/>
   <e:Image id="bestEquip" source="quality_jipin"
     visible="false"/>
   <e:BitmapLabel id="starLabel" text=""
     visible="false"/>
  </e:Skin>`);
const magicItemSkin = parseExmlSkin(
  `<e:Skin class="MagicBossItemSkin" width="512"
     height="98" xmlns:e="http://ns.egret.com/eui">
   <e:Image id="bg" source="boss_yeqian_bg4"/>
   <e:Image id="select" source="liebiaoxuanzhong"
     visible="false"/>
   <e:Image id="icon" source="monster_json.monhead30001"/>
   <e:Label id="txt_name" text="精英白野猪"/>
   <e:Label id="txt_taget" text="1转开放"/>
   <e:Label id="txtNeeds" text="1转"/>
   <e:ProgressBar id="hpBar" width="352" value="0"
     skinName="bloodBarSkin3"/>
   <e:Label id="txt_dead" text="已死亡"/>
   <e:Label id="txt_refresh" text="刷新时间：15：30"/>
  </e:Skin>`);
const magicSkin = parseExmlSkin(
  `<e:Skin class="MagicBossSkin" width="873"
     height="563" xmlns:e="http://ns.egret.com/eui">
   <e:List id="list0" itemRendererSkinName="BossDropItemSkin"/>
   <e:List id="list1"/>
   <e:List id="list2"/>
   <e:List id="list_item"
     itemRendererSkinName="MagicBossItemSkin"/>
   <e:Label id="txt_trans" text=""/>
   <e:Button id="btn_go" label="立即前往"/>
  </e:Skin>`);
const personalSkin = parseExmlSkin(
  `<e:Skin class="PersonalBossSkin" width="867"
     height="563" xmlns:e="http://ns.egret.com/eui">
   <e:Group id="item_list">
     <e:List name="list"
       itemRendererSkinName="BossItemSkin"/>
   </e:Group>
   <e:Label id="txt_skill_desc"
     text="击杀1000只开启下一档BOSS"/>
   <e:Group id="drop_list"><e:List name="list"/></e:Group>
   <e:Group id="award_list"><e:List name="list"/></e:Group>
   <e:Label id="txt_infos" text=""/>
   <e:ProgressBar id="slider" width="298" value="50"
     skinName="bar3Skin"/>
   <e:Label id="txt_slider" text="50%"
     visible="false"/>
   <e:Label id="txt_trans2"
     text="使用飞鞋传送可快速到达洞穴门口"
     visible="false"/>
   <e:Label id="txt_trans" text=""/>
   <e:Button id="btn_go" label="立即挑战"/>
   <e:Image id="red" source="common_chengdian"/>
   <e:Button id="btn_go2" label="飞鞋传送"
     visible="false"/>
  </e:Skin>`);
const skins = { CommonTarBtnWinSkin2: tabSkin,
  BossItemSkin: itemSkin,
  BossDropItemSkin: dropSkin,
  ItemSlotSkin: slotSkin,
  MagicBossSkin: magicSkin,
  MagicBossItemSkin: magicItemSkin,
  PersonalBossSkin: personalSkin };

test("Boss 赋值: 绘制清单页签/行/掉落/详情", () => {
  const data = bossSkinData({ ...base, tabIndex: 1,
    bossId: 2 });
  const list = buildDrawList(bossSkin, {
    skinFor: (name) => skins[name] ?? null,
    listItemsFor: bossListItemsFor(data),
  });
  const stats = applyBossSkinData(list, data);
  assert.equal(stats.tabItems, 4);
  assert.equal(stats.bossItems, 2);
  // 详情 serial2 dropId 空
  assert.equal(stats.dropItems, 0);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.group, "common");
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("commonGp").visible, true);
  assert.equal(byId("magicBossGp").visible, false);
  assert.equal(byId("personalGp").visible, false);
  assert.equal(byId("helpBtn").runtimeData.ruleId, 44);
  assert.equal(byId("txt_infos").label.text, "经典二");
  assert.equal(byId("btn_go").visible, true);
  assert.equal(byId("txt_get").visible, false);
  // 页签图赋值
  const tabIcons = list.items.filter(
    (i) => i.id === "txtIcon1")
    .map((i) => i.image.source);
  assert.deepEqual(tabIcons,
    ["神装1", "boss_tab_classic1",
     "boss_tab_Lord1", "禁地1"]);
  // 选中行 select 显 + bg1
  const selects = list.items.filter(
    (i) => i.id === "select");
  assert.deepEqual(selects.map((i) => i.visible),
    [true, false]);
  // 缺省详情掉落格赋值
  const data2 = bossSkinData({ ...base, tabIndex: 1 });
  const list2 = buildDrawList(bossSkin, {
    skinFor: (name) => skins[name] ?? null,
    listItemsFor: bossListItemsFor(data2),
  });
  const stats2 = applyBossSkinData(list2, data2);
  assert.equal(stats2.dropItems, 2);
  const bgs = list2.items.filter(
    (i) => i.id === "bg"
      && i.path.includes("drop_list"))
    .map((i) => i.image.source);
  assert.deepEqual(bgs, ["quality_5", "quality_0"]);
  const counts = list2.items.filter(
    (i) => i.id === "count")
    .map((i) => i.label.text);
  assert.deepEqual(counts, ["2", "10万"]);
  // 神装页签组切换 effectiveVisible
  const magic = bossSkinData(base);
  const list3 = buildDrawList(bossSkin, {
    skinFor: (name) => skins[name] ?? null,
    listItemsFor: bossListItemsFor(magic),
  });
  applyBossSkinData(list3, magic);
  const common = list3.items.find(
    (i) => i.id === "commonGp");
  assert.equal(common.visible, false);
  assert.equal(common.effectiveVisible, false);
  assert.equal(list3.items.find(
    (i) => i.id === "helpBtn").rect.x, 589);
});

test("Boss magic 行: sort2/门槛/血条/刷新标", () => {
  // level80/reborn1: serial8 refreshTime0
  // 但 bereborn2>1 未就绪 ready-1,
  // serial6 levellimit30 已达但未刷新
  // ready-1; bereborn*ready: 6 行 0 >
  // 8 行 -2, 6 在前
  const data = bossSkinData({ ...base, reborn: 1 });
  assert.equal(data.group, "magic");
  assert.deepEqual(data.magic.rows.map(
    (r) => r.serial), [6, 8]);
  const [a, b] = data.magic.rows;
  assert.equal(a.isSelected, 1);
  assert.equal(a.bgSource, "boss_yeqian_bg4");
  assert.equal(b.bgSource, "boss_yeqian_bg5");
  // txt_name 取 Monster 名非场景名
  assert.equal(a.monsterName, "神装怪一");
  assert.equal(a.iconSource, "monhead30159");
  assert.equal(a.needsText, "30级");
  assert.equal(b.needsText, "2转");
  // 未刷新: dead/refresh 显, 文案无色码
  assert.equal(a.deadVisible, true);
  assert.equal(a.refreshText, "刷新时间:13:00");
  // refreshTime0 已刷新: 两标隐不赋值
  assert.equal(b.deadVisible, false);
  assert.equal(b.refreshVisible, false);
  assert.equal(b.refreshText, null);
  // taget: 6 级已达隐, 8 转未达显
  assert.equal(a.tagetVisible, false);
  assert.equal(b.tagetVisible, true);
  assert.equal(b.tagetText, "2转开放");
  assert.equal(a.hpMaxCount, 10000);
  assert.equal(a.hpCurrent, 2500);
  // txt_trans 首行次数
  assert.equal(data.magic.txtTrans,
    "神装BOSS次数：2");
  assert.equal(data.magic.selectedSerial, 6);
  // reborn 达标+refreshTime0 就绪行靠前:
  // 8 ready1 bereborn*1=2 > 6 行 0
  const ready = bossSkinData({ ...base, reborn: 2 });
  assert.deepEqual(ready.magic.rows.map(
    (r) => r.serial), [8, 6]);
  assert.equal(ready.magic.rows[0].tagetVisible,
    false);
  // 等级/转生未知计数, taget 不赋值
  const unknown = bossSkinData({ ...base,
    level: 80, reborn: null });
  assert.equal(unknown.magic.sortUnknown, 1);
  assert.equal(unknown.magic.rows.find(
    (r) => r.serial === 8).tagetVisible, null);
  assert.equal(unknown.magic.tagetUnknown, 1);
});

test("Boss magic 详情: 三组列表/点行怪癖/缺字段", () => {
  const data = bossSkinData({ ...base, reborn: 1 });
  assert.equal(data.magic.ascription.length, 1);
  assert.equal(data.magic.ascription[0].bgSource,
    "quality_5");
  assert.equal(data.magic.brave.length, 1);
  assert.equal(data.magic.brave[0].bgSource,
    "quality_0");
  assert.equal(data.magic.partake.length, 0);
  assert.equal(data.magic.showMissing, 0);
  // 点行 serial8: 选中/三组跟随 (配置无
  // show* 三字段缺计数), txt_trans 仍首行
  const tap = bossSkinData({ ...base, reborn: 1,
    bossId: 8 });
  assert.equal(tap.magic.selectedSerial, 8);
  assert.equal(tap.magic.rows.find(
    (r) => r.serial === 8).isSelected, 1);
  assert.equal(tap.magic.txtTrans,
    "神装BOSS次数：2");
  assert.equal(tap.magic.showMissing, 3);
  assert.equal(tap.magic.ascription.length, 0);
  // 赋值: magic 行/格计数, 同名节点作用域
  const list = buildDrawList(bossSkin, {
    skinFor: (name) => skins[name] ?? null,
    listItemsFor: bossListItemsFor(data),
  });
  const stats = applyBossSkinData(list, data);
  assert.equal(stats.magicItems, 2);
  assert.equal(stats.magicDropItems, 2);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 2);
  const magicTrans = list.items.find(
    (i) => i.id === "txt_trans"
      && i.path.includes("magicBossGp"));
  assert.equal(magicTrans.label.text,
    "神装BOSS次数：2");
  const hpBars = list.items.filter(
    (i) => i.id === "hpBar");
  assert.equal(hpBars[0].runtimeData.value, 2500);
  assert.equal(hpBars[0].runtimeData.maximum, 10000);
  const names = list.items.filter(
    (i) => i.id === "txt_name"
      && i.path.includes("magicBossGp"))
    .map((i) => i.label.text);
  assert.deepEqual(names, ["神装怪一", "神装怪二"]);
});

test("Boss personal 行/详情: 降序/首奖/red/飞鞋", () => {
  const data = bossSkinData({ ...base, level: null,
    tabIndex: 4, sectionOpenDay: 6 });
  assert.equal(data.group, "personal");
  // openday 降序 9(11) 在 7(1) 前, 首行选中
  assert.deepEqual(data.personal.rows.map(
    (r) => r.serial), [9, 7]);
  assert.equal(data.personal.rows[0].isSelected, 1);
  assert.equal(data.personal.rows[0].refreshText,
    "怪物血量:6000");
  assert.equal(data.detailSerial, 9);
  const pd = data.personal.detail;
  // delivery0+flytab 飞鞋钮显, txt_trans 隐
  assert.equal(pd.btnGoVisible, false);
  assert.equal(pd.btnGo2Visible, true);
  assert.equal(pd.txtTransVisible, false);
  assert.equal(pd.txtTrans, "今日快捷挑战次数：0");
  assert.equal(pd.redVisible, false);
  assert.equal(pd.txtTrans2, "飞鞋到个人二");
  assert.equal(pd.txtInfos, "个人二");
  assert.equal(data.personal.drops.length, 0);
  assert.equal(data.personal.awardDrops.length, 0);
  // 点行 serial7: 掉落+首奖, red 显
  const tap = bossSkinData({ ...base, level: null,
    tabIndex: 4, bossId: 7, sectionOpenDay: 6 });
  assert.equal(tap.personal.detail.btnGoVisible,
    true);
  assert.equal(tap.personal.detail.redVisible, true);
  assert.equal(tap.personal.drops.length, 1);
  assert.equal(tap.personal.awardDrops.length, 1);
  assert.equal(tap.personal.awardDrops[0].countText,
    "9");
});

test("Boss personal 进度: serial+1 公式/技能文案", () => {
  // 选中 7 (openday1), +1 行 8 (mold1 无
  // openday -> undefined 比较): 用选中 9,
  // +1 行无配置 slider=100 txt_slider 不赋
  const data = bossSkinData({ ...base, level: null,
    tabIndex: 4, sectionOpenDay: 6 });
  assert.equal(data.personal.sliderValue, 100);
  assert.equal(data.personal.txtSlider, null);
  assert.equal(data.personal.txtSliderVisible,
    false);
  assert.equal(data.personal.skillDescText,
    "击杀10000只开启下一档BOSS");
  assert.equal(data.personal.skillDescMissing, 0);
  // 选中 7: next=8 openday 缺失 (undefined)
  // 公式 NaN 照录不修正
  const tap = bossSkinData({ ...base, level: null,
    tabIndex: 4, bossId: 7, sectionOpenDay: 6 });
  assert.equal(tap.personal.nextSerial, 8);
  assert.ok(Number.isNaN(tap.personal.sliderValue));
  // 开服天数未知不赋值计数
  const unknown = bossSkinData({ ...base,
    level: null, tabIndex: 4, bossId: 7,
    sectionOpenDay: null });
  assert.equal(unknown.personal.sliderValue, null);
  assert.equal(unknown.personal.sliderUnknown, 1);
  // 赋值: personal 行/格/宿主作用域
  const list = buildDrawList(bossSkin, {
    skinFor: (name) => skins[name] ?? null,
    listItemsFor: bossListItemsFor(data),
  });
  const stats = applyBossSkinData(list, data);
  assert.equal(stats.personalItems, 2);
  assert.equal(stats.bossItems, 0);
  assert.deepEqual(stats.hostMissing, []);
  const slider = list.items.find(
    (i) => i.id === "slider");
  assert.equal(slider.runtimeData.value, 100);
  assert.equal(slider.runtimeData.labelText, "100%");
  const txtSlider = list.items.find(
    (i) => i.id === "txt_slider");
  assert.equal(txtSlider.visible, false);
  assert.equal(txtSlider.label.text, "50%");
  const red = list.items.find((i) => i.id === "red");
  assert.equal(red.visible, false);
});

test("Boss 子窗空态/缺行: ghost serial 计数", () => {
  // personal bossId 无配置行: 详情空态+
  // 条目缺计数, slider 无下一行 100
  const ghost = bossSkinData({ ...base, level: null,
    tabIndex: 4, bossId: 999, sectionOpenDay: 6 });
  assert.equal(ghost.detailSerial, 999);
  assert.equal(ghost.personal.detail.btnGoVisible,
    false);
  assert.equal(ghost.personal.detail.txtTrans, "");
  assert.equal(ghost.personal.detail.txtTrans2, "");
  assert.equal(ghost.personal.detail.redVisible,
    false);
  assert.equal(ghost.personal.sliderValue, 100);
  assert.ok(ghost.detailEntryMissing >= 1);
  // magic bossId 不在行内回退首行选中
  const magic = bossSkinData({ ...base, reborn: 1,
    bossId: 999 });
  assert.equal(magic.magic.selectedSerial, 6);
  // 无 store 时子窗为 null, unassigned=2
  const empty = bossSkinData({ tables });
  assert.equal(empty.magic, null);
  assert.equal(empty.personal, null);
  assert.equal(empty.unassigned, 2);
});
