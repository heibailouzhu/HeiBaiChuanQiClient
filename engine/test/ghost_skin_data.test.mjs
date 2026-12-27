// 神魔面板 1:1 数据赋值测试: 合成
// demonsbody/demonslevel/demonsconst/
// DemonsReplace/皮肤镜像真实结构
// (GhostSkin/ResonateItemSkin/
// ResonateItem2Skin/TradeLineTabSkin/
// FourImagesCostItemSkin/ItemBaseSkin 的
// id/name 与 visible 默认与真实皮肤
// 一致), 真实资源核对走
// tools/check_skin_view.mjs
// ghost=sample[0-3|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables } from "../src/config_tables.mjs";
import { GhostStore } from "../src/ghost.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  ghostSkinData, ghostListItemsFor,
  applyGhostSkinData, ghostSkinSignature,
  ghostRichSegments, ghostOverLength,
} from "../src/ghost_skin_data.mjs";

// 真实表形: body[pos][level]{name,attr[{type,
// value}],cost[{type,id,count}]}, level
// [kind][level]{text,attr}, const{maxlevel,
// titleattr,demonspoints}, replace 行表。
const COST = [{ type: 0, id: 970, count: 1 },
  { type: 2, id: 2, count: 100 }];
const bodyRow = (pos, level, name, type, value) => ({
  pos, level, name, attr: [{ type, value }],
  cost: COST });
const tables = new ConfigTables({
  demonsbodyConfig: {
    1: { 0: bodyRow(1, 0, "嗜血", 79, 0),
         3: bodyRow(1, 3, "嗜血", 79, 300) },
    2: { 0: bodyRow(2, 0, "穿杨", 82, 0),
         5: bodyRow(2, 5, "穿杨", 82, 1000) },
    3: { 0: bodyRow(3, 0, "怒斩", 75, 0) },
    4: { 0: bodyRow(4, 0, "激斗", 136, 0) },
    5: { 0: bodyRow(5, 0, "强身", 6, 0),
         10: bodyRow(5, 10, "强身", 6, 2000) },
  },
  demonslevelConfig: {
    0: { 1: { level: 1, text: "均达1",
              attr: [{ type: 77, value: 2 }] },
         3: { level: 3, text: "均达3",
              attr: [{ type: 77, value: 8 }] } },
    1: { 1: { level: 1, text: "最高1",
              attr: [{ type: 77, value: 5 }] },
         3: { level: 3, text: "最高3",
              attr: [{ type: 77, value: 15 }] },
         5: { level: 5, text: "最高5",
              attr: [{ type: 77, value: 25 }] } },
  },
  demonsconstConfig: { maxlevel: 10,
    titleattr: ["吸血+1%", "无视双防+1%"],
    demonspoints: "|C:0xe5ddcf&T:祝福值3888点|" },
  DemonsReplaceConfig: {
    0: { id: 0, itemid: 970, price: 50 } },
  StdItems: { 970: { id: 970, name: "神魔结晶",
    icon: 13417, showQuality: 0 } },
  NumericalIcon: { 2: { name: "绑定金币",
    icon: 13009 } },
  GetItemRouteConfig: { 970: { itemid: 970,
    Route: [3, 2, 12], itemstr: "获取道具" } },
});
const storeWith = (info) => {
  const store = new GhostStore();
  store.setConfProviders({
    bodyRow: (p, l) => tables.ghostBodyRow(p, l),
    bodyPosList: () => tables.ghostPosList(),
    levelRow: (k, l) => tables.ghostLevelRow(k, l),
    constConfig: () => tables.ghostConstConfig(),
    replaceConfig: () => tables.ghostReplaceConfig(),
  });
  store.ghostInfo = info;
  store.loaded = true;
  return store;
};
const base = {
  store: storeWith({
    1: { nLv: 3, nBless: 12345 },
    2: { nLv: 5, nBless: 5000 },
    5: { nLv: 10, nBless: 0 } }),
  tables, circle: 5, itemCount: 3,
  balanceFor: (type) => type === 0 ? 3 : 50,
  sectionOpenDay: 10,
};

test("神魔数据: 行/红点/共鸣/消耗末行泄漏", () => {
  const data = ghostSkinData(base);
  assert.equal(data.loaded, true);
  assert.deepEqual(data.tabs.map((t) => t.name),
    ["神魔之体", "神魔共鸣", "神魔说明",
     "神魔保险"]);
  assert.deepEqual(data.groupVisible,
    [true, false, false, false]);
  assert.equal(data.rows.length, 5);
  const [r1, r2, r3, , r5] = data.rows;
  // 已激活: 当前行 attr, type79 吸血->吸血效果
  assert.equal(r1.nLv, 3);
  assert.equal(r1.attr, "吸血效果：+3%");
  assert.equal(r1.isRed, false);
  assert.equal(r1.totallyVisible, true);
  assert.equal(r1.successText, "当前成功率：100%");
  assert.equal(r2.attr, "无视双防：+10%");
  assert.equal(r2.successText, "当前成功率：45%");
  // 未激活 pos3/4: lv0 行 + getRed (转生5
  // 结晶3) 红点亮, dotImage 显
  assert.equal(r3.nLv, 0);
  assert.equal(r3.isRed, 1);
  assert.equal(data.dotVisible, true);
  assert.equal(r5.lvText, "Lv.10");
  // 共鸣: 任一未激活 l=0, p=10 无 level 行
  // 加成 0 (行缺失该项 0 照录)
  assert.deepEqual(data.resonance,
    { minLv: 0, maxLv: 10, bonusMin: 0,
      bonusMax: 0, bonus: 0 });
  assert.equal(data.desc2.text,
    "当前所有神魔均达0级，最高10级，"
    + "额外获得攻魔道上限：+0");
  // 消耗取末 pos5 当前行 cost; 余额 3/1 够
  // 绿, 绑金 50/100 不够红
  assert.equal(data.cfgCurPos, 5);
  assert.equal(data.costs.length, 2);
  assert.equal(data.costs[0].text, "3/1");
  assert.equal(data.costs[0].enough, true);
  assert.equal(data.costs[1].text, "50/100");
  assert.equal(data.costs[1].enough, false);
  assert.equal(data.costs[1].iconSource, "13009");
  // info1_Item 槽: 结晶名/品质底 + 绑金名
  assert.equal(data.itemSlots[0].name, "神魔结晶");
  assert.equal(data.itemSlots[0].bgSource,
    "quality_0");
  assert.equal(data.itemSlots[1].name, "绑定金币");
  assert.equal(data.lbMoney,
    "使用元宝代替神魔结晶，50元宝/个");
  assert.deepEqual(data.txtGet,
    { text: "获取道具", visible: true,
      underline: true });
  // 共鸣行拼 kind0+，+kind1; 称号属性原样
  assert.deepEqual(data.info2Items.map((i) => i.text),
    ["均达1，最高1", "均达3，最高3"]);
  assert.deepEqual(data.info3Items.map((i) => i.text),
    ["吸血+1%", "无视双防+1%"]);
  assert.equal(data.info4Desc1.text, "祝福值3888点");
});

test("神魔数据: 全激活共鸣/页签/自动/未知透出", () => {
  const all = ghostSkinData({ ...base,
    store: storeWith({
      1: { nLv: 3, nBless: 0 },
      2: { nLv: 5, nBless: 0 },
      3: { nLv: 0, nBless: 250 },
      4: { nLv: 3, nBless: 0 },
      5: { nLv: 10, nBless: 0 } }),
    tabIndex: 3, autoPos: 2, checkYes: true });
  // pos3 nLv0 未激活 l 仍 0; pos4 无 lv3 行
  // missingConf 计数 attr 空
  assert.equal(all.resonance.minLv, 0);
  assert.equal(all.resonance.maxLv, 10);
  assert.ok(all.missingConf >= 1);
  assert.equal(all.rows[3].attr, "");
  assert.deepEqual(all.groupVisible,
    [false, false, false, true]);
  assert.equal(all.rows[1].button2Label, "取消自动");
  assert.equal(all.rows[0].button2Label, "自动修炼");
  assert.equal(all.checkYes, true);
  assert.equal(all.rows[2].successText,
    "当前成功率：40.2%");
  // 全激活且行齐: l=min p=max 加成双项
  const full = ghostSkinData({ ...base,
    store: storeWith({
      1: { nLv: 3, nBless: 0 },
      2: { nLv: 5, nBless: 0 },
      3: { nLv: 0, nBless: 0 },
      4: { nLv: 0, nBless: 0 },
      5: { nLv: 10, nBless: 0 } }) });
  assert.equal(full.resonance.minLv, 0);
  // 转生/结晶未喂: 红点未知计数不冒充
  const unknown = ghostSkinData({ ...base,
    circle: null, itemCount: null,
    balanceFor: null });
  assert.equal(unknown.rows[2].isRed, null);
  assert.equal(unknown.redUnknown, 2);
  assert.equal(unknown.dotVisible, false);
  assert.equal(unknown.balanceUnknown, 2);
  assert.equal(unknown.costs[0].have, 0);
  assert.notEqual(ghostSkinSignature(base.store
    ? ghostSkinData(base) : null),
    ghostSkinSignature(unknown));
});

test("神魔富文本/数量折算", () => {
  const rich = ghostRichSegments(
    "甲|C:0x28ee01&T:乙|丙");
  assert.equal(rich.text, "甲乙丙");
  assert.deepEqual(rich.segments, [
    { text: "甲", color: null },
    { text: "乙", color: "0x28ee01" },
    { text: "丙", color: null }]);
  assert.equal(ghostOverLength(99999), "99999");
  assert.equal(ghostOverLength(100000), "10万");
  assert.equal(ghostOverLength(200000000), "2亿");
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="GhostSkin" width="912" height="646"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
 <app:UIViewFrame id="dragDropUI"
   skinName="ViewBgWin1Skin"/>
 <e:TabBar id="optTab" x="25" y="61"
   itemRendererSkinName="TradeLineTabSkin">
  <e:layout><e:VerticalLayout gap="-3"/></e:layout>
 </e:TabBar>
 <e:Image id="dotImage" source="common_hongdian"
   x="153" y="64" visible="false"/>
 <e:Group id="infoGroup" width="709" height="550"
   x="181" y="61">
  <e:Group id="group1" width="701" height="441">
   <e:Label id="info1_desc1" text="" x="25" y="27"/>
   <e:Label id="info1_desc2" text="" x="25" y="68"/>
   <e:Label id="info1_desc3" text="" x="36" y="454"/>
   <e:Label id="txt_get" text="" x="577" y="486"/>
   <e:Group id="info1_Item" width="200" height="86"
     x="341" y="449" visible="false">
    <app:ItemBase x="10" y="0"
      skinName="ItemBaseSkin" name="item0"/>
    <e:Label text="" width="120" y="64" x="-21"
      name="itemName0"/>
    <app:ItemBase x="100" y="0"
      skinName="ItemBaseSkin" name="item1"/>
    <e:Label text="" width="120" y="64" x="69"
      name="itemName1"/>
   </e:Group>
   <e:List id="info1_List" width="683" height="323"
     x="19" y="109"
     itemRendererSkinName="ResonateItemSkin"/>
   <e:List id="listCost" width="200" x="342" y="450">
    <e:layout><e:VerticalLayout gap="2"/></e:layout>
   </e:List>
   <e:CheckBox id="checkYes" x="36" y="514"
     skinName="CheckBox3"/>
   <e:Label id="lbMoney" text="神魔结晶不足时使用元宝代替，50元宝/个"
     x="68" y="518"/>
  </e:Group>
  <e:Group id="group2" width="701" height="548"
    visible="false">
   <e:Label id="info2_desc1" text="" x="23" y="15"/>
   <e:Label id="info2_desc2" text="" x="23" y="55"/>
   <e:List id="info2_list" width="655" x="24" y="97"
     itemRendererSkinName="ResonateItem2Skin">
    <e:layout><e:VerticalLayout gap="14"/></e:layout>
   </e:List>
  </e:Group>
  <e:Group id="group3" width="701" height="538"
    visible="false">
   <e:List id="info3_list" width="649" x="26" y="240"
     height="302"
     itemRendererSkinName="ResonateItem2Skin">
    <e:layout><e:VerticalLayout gap="0"/></e:layout>
   </e:List>
   <e:Label id="info3_desc" text="" x="25" y="27"/>
   <e:Label id="info3_desc1" text="" x="25" y="68"/>
   <e:Label id="info3_desc2" text="" x="25" y="113"/>
   <e:Label id="info3_desc4" text="" x="25" y="154"/>
   <e:Label id="info3_desc5" text="" x="25" y="203"/>
  </e:Group>
  <e:Group id="group4" width="701" height="549"
    visible="false">
   ${[1, 2, 3, 4, 5].map((i) => `
   <e:Image x="52" y="${161 + (i - 1) * 42}"
     name="img${i}" source="t_shenmo_${i}"/>
   <e:ProgressBar width="182" height="20" x="141"
     y="${161 + (i - 1) * 42}" value="0"
     name="bar${i}">
    <e:Skin>
     <e:Image source="sm_jyt1" width="100%"
       height="100%"/>
     <e:Image id="thumb" height="100%"
       source="sm_jyt2"/>
     <e:Label id="labelDisplay" textAlign="center"/>
    </e:Skin>
   </e:ProgressBar>
   <e:Label text="" x="365" y="${161 + (i - 1) * 42}"
     name="lab${i}"/>`).join("")}
   <e:Button id="receiveBtn" label="" x="283"
     skinName="Btn9Skin" y="486"/>
   <e:Label id="info4_desc" text="" x="25" y="27"
     width="665"/>
   <e:Label id="info4_desc1" text="" x="10" y="441"
     width="680"/>
  </e:Group>
 </e:Group>
</e:Skin>`;
const TAB_SKIN = `<?xml version="1.0"?>
<e:Skin class="TradeLineTabSkin" states="up,down"
  xmlns:e="http://ns.egret.com/eui">
 <e:Image source="tab_01_2"/>
 <e:Label id="label" text="基  础"/>
</e:Skin>`;
const ITEM_SKIN = `<?xml version="1.0"?>
<e:Skin class="ResonateItemSkin" width="697"
  height="62" xmlns:e="http://ns.egret.com/eui">
 <e:Image id="nameImage" source="sm_t1" x="10" y="15"/>
 <e:Label id="attrLabel" text="攻击" x="190" y="23"/>
 <e:Label id="lvLabel" text="Lv.8" x="110" y="23"/>
 <e:Button id="button" label="" x="430"
   skinName="Btn9Skin" y="10"/>
 <e:Button id="button2" label="" x="560"
   skinName="Btn9Skin" y="10"/>
 <e:Image id="totallyImage" x="380" y="7"
   source="sm_t6"/>
 <e:Image id="dotImage" source="common_hongdian"
   x="525" y="6" visible="false"/>
</e:Skin>`;
const ITEM2_SKIN = `<?xml version="1.0"?>
<e:Skin class="ResonateItem2Skin" width="779"
  height="32" xmlns:e="http://ns.egret.com/eui">
 <e:Image source="sm_p1" y="5"/>
 <e:Label id="label" text="最小" x="22" y="6"
   width="631"/>
</e:Skin>`;
const COST_SKIN = `<?xml version="1.0"?>
<e:Skin class="FourImagesCostItemSkin" width="221"
  height="29" xmlns:e="http://ns.egret.com/eui">
 <e:Label text="消耗:" x="7" y="7"/>
 <e:Label id="txtCost" text="3124/9527" x="90" y="7"/>
 <e:Image id="iconGoods" x="51" y="-4"
   source="13107" width="60" height="60"/>
</e:Skin>`;
const ITEMBASE_SKIN = `<?xml version="1.0"?>
<e:Skin class="ItemBaseSkin" width="60" height="60"
  xmlns:e="http://ns.egret.com/eui">
 <e:Image id="itemBg" source="quality_1"/>
 <e:Image id="itemIcon" source="11000" width="60"
   height="60"/>
 <e:Image id="compareImg" source="quality_sheng"
   visible="false"/>
 <e:Label id="itemCount" text="30" y="43"/>
 <e:Group id="effGrp"/>
 <e:Image id="imgNuBg" source="yan_1" visible="false"/>
 <e:Image id="bestEquip" source="quality_jipin"
   visible="false"/>
 <e:BitmapLabel id="starLabel" text=""
   visible="false"/>
</e:Skin>`;
const BTN_SKIN = `<?xml version="1.0"?>
<e:Skin class="Btn9Skin" states="up,down"
  xmlns:e="http://ns.egret.com/eui">
 <e:Image source="tips_btn"/>
 <e:Label id="labelDisplay" text="button"/>
</e:Skin>`;
const CHECK_SKIN = `<?xml version="1.0"?>
<e:Skin class="CheckBox3" states="up,down,disabled"
  width="25" height="24"
  xmlns:e="http://ns.egret.com/eui">
 <e:Image id="iconDisplay" source.up="forge_gou1"
   source.down="forge_gou2"/>
</e:Skin>`;
const SKINS = { TradeLineTabSkin: TAB_SKIN,
  ResonateItemSkin: ITEM_SKIN,
  ResonateItem2Skin: ITEM2_SKIN,
  FourImagesCostItemSkin: COST_SKIN,
  ItemBaseSkin: ITEMBASE_SKIN, Btn9Skin: BTN_SKIN,
  CheckBox3: CHECK_SKIN };
const build = (data) => buildDrawList(
  parseExmlSkin(SKIN), {
    skinFor: (name) => SKINS[name]
      ? parseExmlSkin(SKINS[name]) : null,
    listItemsFor: ghostListItemsFor(data),
  });

test("神魔赋值: 清单页签/行/消耗/保险条", () => {
  const data = ghostSkinData(base);
  const list = build(data);
  const stats = applyGhostSkinData(list, data);
  assert.equal(stats.tabItems, 4);
  assert.equal(stats.ghostItems, 5);
  assert.equal(stats.costItems, 2);
  assert.equal(stats.resonateItems, 2);
  assert.equal(stats.titleAttrItems, 2);
  assert.equal(stats.redDots, 2);
  assert.equal(stats.barItems, 5);
  assert.deepEqual(stats.hostMissing, []);
  const tabLabels = list.items
    .filter((i) => i.id === "label"
      && i.runtimeData?.text
      && data.tabs.some(
        (t) => t.name === i.runtimeData.text))
    .map((i) => i.runtimeData.text);
  assert.deepEqual(tabLabels,
    ["神魔之体", "神魔共鸣", "神魔说明",
     "神魔保险"]);
  const lvLabels = list.items
    .filter((i) => i.id === "lvLabel")
    .map((i) => i.runtimeData.text);
  assert.deepEqual(lvLabels,
    ["Lv.3", "Lv.5", "Lv.0", "Lv.0", "Lv.10"]);
  // info1_Item 永隐照录, 槽名已赋值
  const info1Item = list.items.find(
    (i) => i.id === "info1_Item");
  assert.equal(info1Item.visible, false);
  const slotNames = list.items
    .filter((i) => i.attrs?.name?.startsWith(
      "itemName"))
    .map((i) => i.runtimeData.text);
  assert.deepEqual(slotNames, ["神魔结晶", "绑定金币"]);
  // bar2 祝福5000/10000 thumb 半宽
  const bar2 = list.items.find(
    (i) => i.attrs?.name === "bar2");
  assert.equal(bar2.runtimeData.value, 5000);
  const thumb2 = list.items.find(
    (i) => i.id === "thumb"
      && (i.path.startsWith(`${bar2.path}@`)
        || i.path.startsWith(`${bar2.path}/`)));
  assert.equal(thumb2.rect.width, bar2.rect.width / 2);
  const dot = list.items.find(
    (i) => i.id === "dotImage"
      && i.path.indexOf("@") < 0);
  assert.equal(dot.visible, true);
});

test("神魔赋值: 保险页签显隐/未加载皮肤默认", () => {
  const data = ghostSkinData({ ...base, tabIndex: 3 });
  const list = build(data);
  applyGhostSkinData(list, data);
  const groups = [1, 2, 3, 4].map((i) =>
    list.items.find((x) => x.id === `group${i}`)
      .visible);
  assert.deepEqual(groups, [false, false, false, true]);
  // 配置未喂: 静态文案/页签仍赋, 行不喂
  const empty = ghostSkinData({});
  assert.equal(empty.loaded, false);
  assert.equal(empty.rows.length, 0);
  assert.equal(empty.tabs.length, 4);
  const list2 = build(empty);
  const stats2 = applyGhostSkinData(list2, empty);
  assert.equal(stats2.ghostItems, 0);
  assert.equal(stats2.tabItems, 4);
  assert.equal(stats2.loaded, false);
});
