// 角色面板 1:1 数据赋值测试: 合成 self/EquipStore/
// 皮肤镜像真实结构 (RoleViewSkin/UIViewBgWinSkin
// 的 id 与 visible 默认与真实皮肤一致), 真实资源
// 核对走 tools/check_skin_view.mjs role=sample[-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { EquipStore } from "../src/equip.mjs";
import { PROP } from "../src/entity.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { parseExmlSkin, parseResIndex }
  from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  roleSkinData, roleListItemsFor, applyRoleSkinData,
  roleSkinSignature, rolePercentText, roleRichText,
} from "../src/role_skin_data.mjs";

// 真实表形 (字段名同真实表, 值合成): SystemOpen
// hierarchy1 六行 + 子行, SystemOpenMain 六组,
// HumanAttrConfig 子集, StdItems 武器/衣服/头盔
const tables = new ConfigTables({
  StdItems: {
    1: { id: 1, name: "样本剑", type: 1, icon: 10000,
      showQuality: 3, imgeff: 7 },
    47: { id: 47, name: "样本衣", type: 2, icon: 11000,
      showQuality: 2, imgeff: 3 },
    76: { id: 76, name: "样本盔", type: 3, icon: 12000,
      showQuality: 1 },
    155: { id: 155, name: "样本链", type: 4,
      icon: 13000, showQuality: 0 },
    372: { id: 372, name: "样本盾", type: 14,
      icon: 14000, showQuality: 4 },
  },
  SystemOpen: {
    1: { id: 1, hierarchy: 1, level: 0, circle: 0,
      day: 0, openLevel: 0, openCircle: 0, openDay: 0 },
    2: { id: 2, hierarchy: 2, level: 0, circle: 0,
      day: 0, openLevel: 0, openCircle: 0, openDay: 0 },
    3: { id: 3, hierarchy: 2, level: 30, circle: 0,
      day: 0, openLevel: 30, openCircle: 0,
      openDay: 1 },
    4: { id: 4, hierarchy: 2, level: 0, circle: 0,
      day: 0, openLevel: 0, openCircle: 0, openDay: 0 },
    5: { id: 5, hierarchy: 1, level: 0, circle: 0,
      day: 0, openLevel: 0, openCircle: 0, openDay: 0 },
    9: { id: 9, hierarchy: 1, level: 1, circle: 0,
      day: 0, openLevel: 60, openCircle: 0,
      openDay: 0 },
    11: { id: 11, hierarchy: 1, level: 0, circle: 0,
      day: 0, openLevel: 0, openCircle: 0, openDay: 0 },
    12: { id: 12, hierarchy: 2, level: 0, circle: 0,
      day: 0, openLevel: 0, openCircle: 0, openDay: 0 },
    13: { id: 13, hierarchy: 2, level: 0, circle: 0,
      day: 0, openLevel: 0, openCircle: 0, openDay: 0 },
    15: { id: 15, hierarchy: 1, level: 999, circle: 0,
      day: 999, openLevel: 999, openCircle: 0,
      openDay: 0 },
    17: { id: 17, hierarchy: 2, level: 0, circle: 0,
      day: 0, openLevel: 0, openCircle: 0, openDay: 0 },
    19: { id: 19, hierarchy: 1, level: 0, circle: 3,
      day: 0, openLevel: 0, openCircle: 3, openDay: 0 },
  },
  SystemOpenMain: {
    1: { id: 1, sub: [{ id: 2 }, { id: 3 }, { id: 13 },
      { id: 12 }, { id: 17 }, { id: 4 }] },
    2: { id: 2, sub: [{ id: 6 }, { id: 7 }] },
    3: { id: 3, sub: [{ id: 10 }] },
    4: { id: 4, sub: [{ id: 14 }] },
    5: { id: 5, sub: [{ id: 16 }] },
    6: { id: 6, sub: [{ id: 20 }] },
  },
  HumanAttrConfig: {
    1: { id: 1, attrName: "体力值", attrID: 5 },
    2: { id: 2, attrName: "物攻", attrID: 9 },
    8: { id: 8, attrName: "魔法躲避", attrID: 35 },
    9: { id: 9, attrName: "生命回复", attrID: 47 },
    99: { id: 99, attrName: "未知项", attrID: 999 },
    100: { id: 100, attrName: "高等级项", attrID: 45,
      lv: 100 },
  },
  LevelUpExp: { 80: { level: 80, value: 1000000 } },
  editionConf: { Button: 0 },
  MeridiansSetConfig: {
    equipOpen: { openDay: 8 },
    equipOpenBS: { openDay: 8 },
  },
  OfficeConfig: {
    2: { officelevel: 2, circle: 0, levellimit: 50,
      consume: [{ type: 1, id: 1, count: 1 }] },
  },
});
const selfFor = (extra = {}) => ({
  name: "样本角色", guildName: "样本行会",
  props: new Map(Object.entries({
    AP_LEVEL: 80, AP_ACTOR_CIRCLE: 2, AP_JOB: 1,
    AP_SEX: 0, AP_BODY_ID: 5, AP_FACE_ID: 3,
    AP_HP: 12345, AP_MAX_HP: 20000,
    AP_PHYSICAL_ATTACK_MIN: 100,
    AP_PHYSICAL_ATTACK_MAX: 200,
    AP_MAGIC_DOGERATE: 1234, AP_CURSE: 7,
    AP_EXP_L: 123456, AP_EXP_H: 0,
    AP_NOT_BIND_COIN: 100000, AP_BIND_COIN: 2000,
    AP_NOT_BIND_YUANBAO: 300, AP_BIND_YUANBAO: 4000,
    WAR_CURRENCY: 66, PROP_ACTOR_FLYSHOES: 12,
    AP_PK_VALUE: 3, RESURRECTION_VIP: -1,
    AP_DIMENSION_KEY: 9, OFFICIAL_POSITION: 1,
    ...extra,
  }).map(([k, v]) => [PROP[k], v])),
});
const equipFor = () => {
  const equip = new EquipStore();
  equip.loaded = true;
  equip.equips = [
    { series: 1, wItemId: 1, nPos: 1, btCount: 1,
      wStar: 3, topLine: "极品" },
    { series: 2, wItemId: 47, nPos: 2, btCount: 1,
      wStar: 0, topLine: "" },
    { series: 3, wItemId: 76, nPos: 3, btCount: 1,
      wStar: 0, topLine: "" },
    { series: 4, wItemId: 372, nPos: 14, btCount: 1,
      wStar: 0, topLine: "" },
    { series: 5, wItemId: 999999, nPos: 5, btCount: 2,
      wStar: 0, topLine: "" },
    { series: 6, wItemId: 1, nPos: 10, btCount: 1,
      wStar: 0, topLine: "" },
    { series: 7, wItemId: 1, nPos: 16, btCount: 1,
      wStar: 0, topLine: "" },
  ];
  return equip;
};
const dataFor = (extra = {}) => roleSkinData({
  self: selfFor(), equip: equipFor(), tables,
  sectionOpenDay: 30, serverAlias: "样本服",
  ...extra });

test("容器: 标题/页签过滤/子按钮状态/帮助钮", () => {
  const data = dataFor();
  assert.equal(data.title, "样本角色");
  assert.equal(data.panelId, 2);
  assert.equal(data.panelSupported, true);
  assert.equal(data.helpVisible, true);
  assert.equal(data.helpRuleId, 4);
  assert.equal(data.helpX, 23); // 皮肤 24 旧覆盖
  // hierarchy1: 15 (999 级) 与 19 (3 转) 未达标过滤
  assert.deepEqual(data.tabs.map((t) => t.id),
    [1, 5, 9, 11]);
  assert.deepEqual(data.tabs.map((t) => t.nameSource),
    ["role_tab_js", "role_tab_jn", "role_tab_zs",
     "role_tab_bw"]);
  assert.equal(data.tabs[0].selected, true);
  assert.equal(data.tabs[2].isOpen, true); // 80>=60
  // 子按钮六个全显 (神装 30 级已达), 当前 up 其余 down
  assert.deepEqual(data.subBtns.map((b) => b.btnId),
    [2, 3, 13, 12, 17, 4]);
  assert.deepEqual(data.subBtns.map((b) => b.state),
    ["up", "down", "down", "down", "down", "down"]);
  assert.equal(data.subBtns[0].image, "btn_js_zb");
  assert.equal(data.lineVisible, true);
  // 低等级: 神装子按钮过滤, 转生页签 isOpen false
  const low = roleSkinData({
    self: selfFor({ AP_LEVEL: 10, AP_ACTOR_CIRCLE: 0 }),
    equip: equipFor(), tables, sectionOpenDay: 0 });
  assert.deepEqual(low.subBtns.map((b) => b.btnId),
    [2, 13, 12, 17, 4]);
  assert.equal(low.tabs.find((t) => t.id === 9)
    .isOpen, false);
  // 未喂 sectionOpenDay: 过滤未知全显计数
  const unknown = roleSkinData({
    self: selfFor(), equip: equipFor(), tables });
  assert.equal(unknown.subFilterUnknown > 0, true);
  // 其余子面板未做显形
  const other = dataFor({ main: 1, sub: 0 });
  assert.equal(other.panelSupported, false);
  assert.equal(other.title, null);
  assert.equal(other.equipPanel, null);
  // 转生 main2: line/btnGroup 隐, 子按钮图空
  const circle = dataFor({ main: 2, sub: 0 });
  assert.equal(circle.lineVisible, false);
  assert.equal(circle.btnGroupVisible, false);
  assert.equal(circle.subBtns[0].image, null);
});

test("装备面板: job/guild/gz/内功/格子映射/模型", () => {
  const ep = dataFor().equipPanel;
  assert.equal(ep.jobText, "战士  2转80级");
  assert.equal(ep.guildText, "样本行会");
  assert.equal(ep.gzSource, "gz_zw_1");
  assert.equal(ep.gzRedUnknown, true); // 门槛过 consume 未核
  assert.equal(ep.gzRedVisible, false);
  assert.equal(ep.neiGongVisible, true); // 开服 30>=8
  assert.deepEqual(ep.ngTabs.map((t) => t.type),
    ["equipOpen", "equipOpenBS"]);
  assert.equal(ep.ngEquipVisible, true);
  // 格子: nPos1->格1, 14->格10, 10/16 跳过, 缺行格5
  assert.equal(ep.skippedEquips, 2);
  assert.equal(ep.missingConf, 1);
  const slot1 = ep.slots[1];
  assert.equal(slot1.iconSource, "10000");
  assert.equal(slot1.bgSource, "quality_3");
  assert.equal(slot1.bestVisible, true);
  assert.equal(slot1.starVisible, true);
  assert.equal(slot1.starText, "+3");
  assert.equal(slot1.countText, "1");
  assert.equal(slot1.countVisible, false); // 旧恒隐
  assert.equal(slot1.equipBgSource, "equipd_1");
  assert.equal(ep.slots[10].wItemId, 372); // 盾牌落格10
  assert.equal(ep.slots[5].missingConf, true);
  assert.equal(ep.slots[5].bgSource, "quality_0");
  assert.equal(ep.slots[5].iconSource, "");
  assert.equal(ep.slots[0].empty, true);
  assert.equal(ep.slots[0].bgSource, "qh_icon_bg");
  // 模型: 衣服 bodyId 5, 武器/头盔 icon, 特效底
  assert.equal(ep.model.clothSource, "body005_0_png");
  assert.equal(ep.model.armSource, "weapon_10000_png");
  assert.equal(ep.model.helmetSource,
    "helmet_12000_png");
  assert.equal(ep.model.bgSource, "bodyimgeff3_0_png");
  assert.equal(ep.model.bgVisible, true);
  assert.equal(ep.model.weaponEff, 7);
  // 无转生/无行会/女法师
  const plain = roleSkinData({
    self: { ...selfFor({ AP_ACTOR_CIRCLE: 0,
      AP_JOB: 2, AP_SEX: 1 }), guildName: "" },
    equip: new EquipStore(), tables,
    sectionOpenDay: 30 }).equipPanel;
  assert.equal(plain.jobText, "法师  80级");
  assert.equal(plain.guildText, "");
  assert.equal(plain.model.clothSource,
    "body002_1_png"); // 无衣服缺省
  assert.equal(plain.model.helmetSource,
    "hair003_1_png");
  assert.equal(plain.model.armSource, "");
});

test("属性/状态行: 格式/错位 getter/跳过/未赋值", () => {
  const ap = dataFor().attrPanel;
  // 未知 attrID 与 lv 超等级整行跳过
  assert.equal(ap.attrRows.length, 4);
  assert.equal(ap.attrSkipped, 2);
  const byName = Object.fromEntries(ap.attrRows.map(
    (r) => [r.name, r.valueText]));
  assert.equal(byName["体力值"], "12345/20000");
  assert.equal(byName["物攻"], "100-200");
  assert.equal(byName["魔法躲避"], "12.34%");
  assert.equal(byName["生命回复"], "7"); // AP_CURSE 错位
  // 状态行: 13/15 跳过, 其余 16 行全赋值
  assert.equal(ap.stateRows.length, 16);
  assert.equal(ap.stateUnassigned, 0);
  const state = Object.fromEntries(ap.stateRows.map(
    (r) => [r.index, r]));
  assert.equal(state[0].nameText, "等  级 ");
  assert.equal(state[0].valueText, ": 80");
  assert.equal(state[2].valueText, ": 876544");
  assert.equal(state[3].valueText, ": 2");
  assert.equal(state[4].valueText, ": 样本服");
  assert.equal(state[5].valueText, ": 30天");
  assert.equal(state[6].valueText, ": 100000");
  assert.equal(state[9].valueText, ": 4000"); // 银两
  assert.equal(state[11].valueText, ": 无限制");
  assert.equal(state[16].nameText, "复活加速");
  assert.equal(state[16].valueText, ": 永久");
  assert.equal(state[16].valueColor, "0x3794fb");
  // 低等级转生行跳过; 未喂 alias/openDay 不赋值
  const low = roleSkinData({
    self: selfFor({ AP_LEVEL: 40 }),
    equip: equipFor(), tables }).attrPanel;
  assert.equal(low.stateRows.some((r) => r.index === 3),
    false);
  assert.equal(low.stateUnassigned, 2);
  assert.equal(rolePercentText(2500), "25%");
  assert.equal(rolePercentText(null), "0%");
  assert.deepEqual(roleRichText("|C:0x00ab08&T:金  币 |"),
    { text: "金  币 ", color: "0x00ab08" });
  assert.deepEqual(roleRichText("复活加速"),
    { text: "复活加速", color: null });
});

const SKIN = `<e:Skin class="RoleViewSkin"
 height="641" width="427"
 xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
 <e:Group height="641">
  <app:UIViewFrame id="dragDropUI"
   skinName="UIViewBgWinSkin"/>
  <e:Group id="type_group" width="382" height="440"
   x="23" y="92"/>
  <e:Group id="attrGroup" x="428" y="73"/>
  <e:Group id="stateGroup" x="688" y="113"/>
  <e:Group id="skillDescGroup" x="428" y="113"/>
  <e:Group id="title2Group" x="428" y="73"/>
  <e:Group id="tab_group" height="39" y="115" x="-38">
   <e:layout><e:VerticalLayout gap="-25"/></e:layout>
  </e:Group>
  <e:Group id="btnGroup" x="30" y="555" width="369">
   <e:layout><e:HorizontalLayout gap="0"/></e:layout>
  </e:Group>
  <app:RuleTipsButton id="helpBtn" label="Button"
   x="24" y="96" ruleId="4"/>
  <e:Image id="lineImg" y="539" source="role_k2"
   x="18.5"/>
 </e:Group>
</e:Skin>`;
const FRAME_SKIN = `<e:Skin class="UIViewBgWinSkin"
 width="428" height="641"
 xmlns:e="http://ns.egret.com/eui">
 <e:Group width="428" height="641">
  <e:Image source="role_k_png" x="0" y="0"/>
  <e:Label id="txt_name" text="" size="24" top="39"
   y="39" horizontalCenter="0"/>
  <e:Button id="btn_close" label="" x="-41.34"
   y="62.97" width="60">
   <e:skinName><e:Skin states="up,down,disabled">
    <e:Image source="btn_guanbi3"/>
    <e:Label id="labelDisplay"/>
   </e:Skin></e:skinName>
  </e:Button>
 </e:Group>
</e:Skin>`;

test("apply: 合成子树/标题/显隐/签名", () => {
  const skin = parseExmlSkin(SKIN);
  const frame = parseExmlSkin(FRAME_SKIN);
  const list = buildDrawList(skin, {
    skinFor: (name) =>
      name === "UIViewBgWinSkin" ? frame : null,
    listItemsFor: roleListItemsFor(dataFor()),
  });
  const data = dataFor();
  const stats = applyRoleSkinData(list, data);
  assert.equal(stats.titleAssigned, true);
  assert.equal(stats.tabItems, 4);
  assert.equal(stats.subBtnItems, 6);
  assert.equal(stats.slotItems, 12);
  assert.equal(stats.attrItems, 4);
  assert.equal(stats.stateItems, 16);
  assert.deepEqual(stats.hostMissing, []);
  const byPath = (suffix) => list.items.find(
    (i) => i.path.endsWith(suffix));
  const txtName = list.items.find(
    (i) => i.id === "txt_name");
  assert.equal(txtName.label.text, "样本角色");
  const help = list.items.find((i) => i.id === "helpBtn");
  assert.equal(help.visible, true);
  assert.equal(help.rect.x, 23);
  // 选中页签 _selectImg/_nameTf 显, 未选 _nameTf 隐
  // _nameTf2 两态都显 (旧怪癖)
  assert.equal(byPath("RolePriBtnView[0]/_selectImg")
    .visible, true);
  assert.equal(byPath("RolePriBtnView[0]/_normalImg")
    .visible, false);
  assert.equal(byPath("RolePriBtnView[1]/_nameTf")
    .visible, false);
  assert.equal(byPath("RolePriBtnView[1]/_nameTf2")
    .visible, true);
  assert.equal(byPath("RolePriBtnView[0]/_nameTf")
    .image.source, "role_tab_js1");
  // 子按钮当前 up bg0 隐, 其余 down bg0 显
  assert.equal(byPath("btn_0/bg0").visible, false);
  assert.equal(byPath("btn_1/bg0").visible, true);
  assert.equal(byPath("btn_1/bg0").image.source,
    "btn_js_shiz2");
  // 装备格/属性/状态合成
  assert.equal(byPath("icon_1/icon").image.source,
    "10000");
  assert.equal(byPath("icon_1/starLabel").label.text,
    "+3");
  assert.equal(byPath("attrItem[0]/txt_value")
    .label.text, "12345/20000");
  const stateScroller = byPath("stateScroller");
  assert.equal(stateScroller.visible, false);
  assert.equal(byPath("stateItem[0]/txt_value")
    .effectiveVisible, false); // 祖先隐
  // 签名随数据变化
  const sig = roleSkinSignature(data);
  assert.notEqual(sig, roleSkinSignature(
    dataFor({ main: 1 })));
  assert.equal(sig, roleSkinSignature(dataFor()));
  assert.equal(roleSkinSignature(null), "none");
});

test("空态: 无 self/无装备不冒充", () => {
  const data = roleSkinData({ tables });
  assert.equal(data.identityMissing, true);
  assert.equal(data.title, "");
  assert.equal(data.equipPanel.jobText, null);
  assert.equal(data.equipPanel.guildText, null);
  assert.equal(data.equipPanel.gzSource, null);
  assert.equal(data.equipPanel.neiGongVisible, false);
  assert.equal(data.equipPanel.neiGongUnknown, true);
  assert.equal(data.equipPanel.model.assigned, false);
  assert.equal(data.equipPanel.slots.every(
    (s) => s.empty), true);
  // 属性行在但值未赋值; 状态行 13/15 跳过其余未赋值
  assert.equal(data.attrPanel.attrRows.every(
    (r) => r.valueText === null), true);
  assert.equal(data.attrPanel.stateRows.length, 16);
  assert.equal(data.attrPanel.stateUnassigned, 16);
  // 页签过滤未知全显
  assert.equal(data.tabs.length, 6);
});
