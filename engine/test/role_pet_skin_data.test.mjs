// 圣宠页 1:1 数据赋值测试: 合成
// lootPetConfig 代表行 (id≠type 以验
// 他人版按 id 查键) + PetSettingStore
// 条目 + 皮肤镜像真实结构
// (RolePetSkin/RolePetItemSkin 的 id 与
// visible/label 默认与真实皮肤一致),
// 真实资源核对走 tools/check_skin_view.mjs
// rolepet=sample[0-3|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { PetSettingStore }
  from "../src/pet_setting.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  rolePetSkinData, rolePetListItemsFor,
  applyRolePetSkinData,
  rolePetSkinSignature, rolePetFormatRemain,
} from "../src/role_pet_skin_data.mjs";

const NOW = 1_000_000_000_000;
const ATTR = [
  { type: 9, value: 5 }, // 双值下限行旧出空串过滤
  { type: 11, value: 15 },
  { type: 6, value: 1000 },
];
// 代表行故意乱序喂入验 type 升序;
// id≠type (真实表代表行 id==type)
const tables = {
  lootPetRows: () => [
    { type: 2, id: 9, icon: "pet_icon2",
      nameIcon: "pet_name2",
      PetStr: "自动拾取范围：7*7", attr: ATTR },
    { type: 1, id: 5, icon: "pet_icon1",
      nameIcon: "pet_name1",
      PetStr: "自动拾取范围：7*7", attr: ATTR },
    { type: 3, id: 13, icon: "pet_icon3",
      nameIcon: "pet_name3",
      PetStr: "自动拾取范围：7*7", attr: [] },
  ],
};
const storeWith = (entries) => {
  const s = new PetSettingStore();
  s.loaded = true;
  s.listLoaded = true;
  for (const e of entries) s.peiTypeList[e.type] = e;
  return s;
};
// type1 激活剩余 2天3时4分余秒, type3 已过期
const activeEntry = { id: 5, type: 1,
  time: NOW + (2 * 86400 + 3 * 3600 + 4 * 60 + 30)
    * 1000 };
const expiredEntry = { id: 13, type: 3,
  time: NOW - 1000 };

test("圣宠数据: 列表派生 type 升序/选中", () => {
  const data = rolePetSkinData({
    store: storeWith([activeEntry]), tables,
    selectedIndex: 0, serverTimeMs: NOW,
    pickUpPet: 0 });
  assert.deepEqual(data.items.map((i) => i.type),
    [1, 2, 3]);
  assert.deepEqual(data.items.map((i) => i.id),
    [5, 9, 13]);
  assert.equal(data.items[0].selected, true);
  assert.equal(data.items[1].selected, false);
  assert.equal(data.title, "圣宠");
  assert.equal(data.imgNameSource, "pet_name1");
  assert.equal(data.petMcIcon, "pet_icon1");
  assert.equal(data.labTipsText,
    "自动拾取范围：7*7");
  const listFor = rolePetListItemsFor(data);
  const fed = listFor({ tag: "TabBar",
    attrs: { id: "iconList" }, path: "x" });
  assert.equal(fed.length, 3);
  assert.equal(fed[0].skinName, "RolePetItemSkin");
  assert.equal(listFor({ tag: "TabBar",
    attrs: { id: "other" }, path: "x" }), null);
});

test("圣宠数据: 激活富文本/按钮两态", () => {
  const shown = rolePetSkinData({
    store: storeWith([activeEntry]), tables,
    selectedIndex: 0, serverTimeMs: NOW,
    pickUpPet: 5 }); // 条目 id==AP_PICKUPPET
  assert.equal(shown.active, true);
  assert.equal(shown.shown, true);
  assert.equal(shown.iconStateSource,
    "chongwu_btn2");
  assert.equal(shown.iconStateVisible, true);
  assert.equal(shown.btnVisible, true);
  assert.equal(shown.btnLabel, "不展示");
  assert.equal(shown.labTipsColor, 16742144);
  assert.equal(shown.remainText, "2天3时4分");
  assert.equal(shown.attributeRaw,
    "|C:0x28ee01&T:剩余时间：2天3时4分|\n"
    + "|C:0xE0AE75&T:物攻：||C:0x28ee01&T:5 - 15|\n"
    + "|C:0xE0AE75&T:体力加成：|"
    + "|C:0x28ee01&T:+10%|");
  assert.equal(shown.attributeText,
    "剩余时间：2天3时4分\n物攻：5 - 15\n"
    + "体力加成：+10%");
  assert.equal(shown.unassigned, 1); // petMc
  const hidden = rolePetSkinData({
    store: storeWith([activeEntry]), tables,
    selectedIndex: 0, serverTimeMs: NOW,
    pickUpPet: 9 });
  assert.equal(hidden.shown, false);
  assert.equal(hidden.btnLabel, "展 示");
  // pickUpPet 取不到: label 不赋值计数
  const unknown = rolePetSkinData({
    store: storeWith([activeEntry]), tables,
    selectedIndex: 0, serverTimeMs: NOW });
  assert.equal(unknown.btnLabel, null);
  assert.equal(unknown.pickUpPetMissing, true);
  assert.equal(unknown.unassigned, 2);
  assert.notEqual(rolePetSkinSignature(shown),
    rolePetSkinSignature(hidden));
});

test("圣宠数据: 未激活/过期平文属性", () => {
  const inactive = rolePetSkinData({
    store: storeWith([activeEntry, expiredEntry]),
    tables, selectedIndex: 1,
    serverTimeMs: NOW, pickUpPet: 5 });
  assert.equal(inactive.active, false);
  assert.equal(inactive.iconStateSource,
    "chongwu_btn1");
  assert.equal(inactive.btnVisible, false);
  assert.equal(inactive.btnLabel, null);
  assert.equal(inactive.labTipsColor, 15064527);
  assert.equal(inactive.attributeRaw,
    "激活后属性加成\n物攻：5 - 15\n"
    + "体力加成：+10%");
  const expired = rolePetSkinData({
    store: storeWith([expiredEntry]), tables,
    selectedIndex: 2, serverTimeMs: NOW,
    pickUpPet: 13 });
  assert.equal(expired.active, false);
  assert.equal(expired.attributeRaw,
    "激活后属性加成");
  assert.equal(expired.btnVisible, false);
  // serverTime 取不到: 有条目也按未激活+计数
  const noTime = rolePetSkinData({
    store: storeWith([activeEntry]), tables,
    selectedIndex: 0, pickUpPet: 5 });
  assert.equal(noTime.active, false);
  assert.equal(noTime.serverTimeMissing, true);
  assert.equal(noTime.unassigned, 2);
});

test("圣宠数据: 他人版按 id 查键/按钮恒隐", () => {
  // peiInfo 以代表行 id=5 为键命中;
  // 以 type=1 为键的条目旧查不到照录
  const other = rolePetSkinData({
    tables, view: "other", selectedIndex: 0,
    serverTimeMs: NOW,
    otherPeiInfo: { 5: activeEntry,
      1: { id: 99, type: 1,
        time: NOW + 999999000 } } });
  assert.equal(other.active, true);
  assert.equal(other.entry.id, 5);
  assert.equal(other.btnVisible, false);
  assert.equal(other.btnLabel, null);
  assert.equal(other.iconStateSource,
    "chongwu_btn2");
  const byTypeOnly = rolePetSkinData({
    tables, view: "other", selectedIndex: 0,
    serverTimeMs: NOW,
    otherPeiInfo: { 1: activeEntry } });
  assert.equal(byTypeOnly.active, false);
  const none = rolePetSkinData({
    tables, view: "other", selectedIndex: 0,
    serverTimeMs: NOW });
  assert.equal(none.active, false);
  assert.equal(none.btnVisible, false);
});

test("圣宠数据: 空配置/越界计数显形", () => {
  const missing = rolePetSkinData({});
  assert.equal(missing.items.length, 0);
  assert.equal(missing.selected, null);
  assert.equal(missing.missingConf, 1);
  assert.equal(missing.attributeRaw, null);
  assert.equal(missing.btnVisible, null);
  assert.ok(missing.unassigned >= 1);
  const empty = rolePetSkinData({
    tables: { lootPetRows: () => [] } });
  assert.equal(empty.emptyConfig, 1);
  assert.equal(empty.missingConf, 0);
  const oob = rolePetSkinData({
    tables, selectedIndex: 9,
    serverTimeMs: NOW });
  assert.equal(oob.outOfRange, 1);
  assert.equal(oob.selected, null);
  assert.equal(oob.items.length, 3);
  assert.ok(oob.items.every((i) => !i.selected));
});

test("圣宠剩余时间: format_18_1 口径", () => {
  assert.equal(rolePetFormatRemain(0), "0时0分");
  assert.equal(rolePetFormatRemain(59), "0时0分");
  assert.equal(rolePetFormatRemain(3600 + 60),
    "1时1分");
  assert.equal(rolePetFormatRemain(86400), "1天0时0分");
  assert.equal(rolePetFormatRemain(
    2 * 86400 + 3 * 3600 + 4 * 60 + 30),
    "2天3时4分");
});

// 皮肤镜像 (真实 id/visible/label 默认)
const itemSkin = parseExmlSkin(
  `<e:Skin class="RolePetItemSkin" states="up,down"
     width="62" height="62"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image visible.up="false" source="chongwu_icon"
     x="-22" y="-4"/>
   <e:Image id="icon" source=""/>
  </e:Skin>`);
const btnSkin = parseExmlSkin(
  `<e:Skin class="Btn4Skin"
     xmlns:e="http://ns.egret.com/eui">
   <e:Label id="labelDisplay" text=""/>
  </e:Skin>`);
const petSkin = parseExmlSkin(
  `<e:Skin class="RolePetSkin" width="379"
     height="443"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <e:Image source="chongwu_bg_png"/>
   <e:Group width="300" height="443">
     <e:Image source="chongwu_bg1"/>
     <e:Image source="chongwu_bg2"/>
     <e:Group id="effGrp"/>
     <e:Image id="imgName" source=""/>
     <e:Image id="iconState" source="chongwu_btn"/>
     <e:Label id="labAttribute"
       text="宠物名字宠物名字" textColor="0xe5ddcf"/>
     <e:Label id="labTips" text="自动拾取范围：7*7"
       textColor="0xe5ddcf"/>
     <e:Button id="btn_goOut" label="升 级"
       skinName="Btn4Skin"/>
   </e:Group>
   <e:Scroller>
     <e:TabBar id="iconList" name="list"
       itemRendererSkinName="RolePetItemSkin">
       <e:layout>
         <e:VerticalLayout gap="5"/>
       </e:layout>
     </e:TabBar>
   </e:Scroller>
  </e:Skin>`);
const refSkins = { RolePetItemSkin: itemSkin,
  Btn4Skin: btnSkin };
const skinFor = (name) => refSkins[name] ?? null;

test("圣宠赋值: 清单图标/选中框/按钮", () => {
  const data = rolePetSkinData({
    store: storeWith([activeEntry, expiredEntry]),
    tables, selectedIndex: 0,
    serverTimeMs: NOW, pickUpPet: 5 });
  const list = buildDrawList(petSkin,
    { skinFor,
      listItemsFor: rolePetListItemsFor(data) });
  const stats = applyRolePetSkinData(list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.petItems, 3);
  assert.equal(stats.active, true);
  assert.equal(stats.unassigned, 1);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("imgName").image.source,
    "pet_name1");
  assert.equal(byId("iconState").image.source,
    "chongwu_btn2");
  assert.equal(byId("iconState").visible, true);
  assert.equal(byId("labAttribute")
    .runtimeData.text,
    "剩余时间：2天3时4分\n物攻：5 - 15\n"
    + "体力加成：+10%");
  assert.equal(byId("labTips").runtimeData.textColor,
    16742144);
  assert.equal(byId("btn_goOut").visible, true);
  assert.equal(byId("btn_goOut").runtimeData.label,
    "不展示");
  assert.equal(byId("effGrp").runtimeData.petMcIcon,
    "pet_icon1");
  assert.equal(byId("effGrp").runtimeData.petMcFile,
    "pet/pet_icon1");
  const renderers = list.items.filter(
    (i) => i.tag === "ItemRenderer");
  assert.equal(renderers.length, 3);
  const child = (host, id) => list.items.find(
    (i) => i.id === id
      && i.path.startsWith(`${host.path}@`));
  assert.equal(child(renderers[0], "icon")
    .image.source, "pet_icon1");
  assert.equal(child(renderers[1], "icon")
    .image.source, "pet_icon2");
  const frame = (host) => list.items.find(
    (i) => i.path.startsWith(`${host.path}@`)
      && i.image?.source === "chongwu_icon");
  assert.equal(frame(renderers[0]).visible, true);
  assert.equal(frame(renderers[1]).visible, false);
  assert.equal(frame(renderers[0])
    .effectiveVisible, true);
});

test("圣宠赋值: 未激活按钮隐/空配置保默认", () => {
  const data = rolePetSkinData({
    store: storeWith([]), tables,
    selectedIndex: 1, serverTimeMs: NOW,
    pickUpPet: 0 });
  const list = buildDrawList(petSkin,
    { skinFor,
      listItemsFor: rolePetListItemsFor(data) });
  const stats = applyRolePetSkinData(list, data);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("iconState").image.source,
    "chongwu_btn1");
  assert.equal(byId("btn_goOut").visible, false);
  // label 不动保持皮肤「升 级」
  assert.equal(byId("btn_goOut").runtimeData.label,
    "升 级");
  assert.equal(byId("labTips").runtimeData.textColor,
    15064527);
  const emptyData = rolePetSkinData({});
  const emptyList = buildDrawList(petSkin,
    { skinFor,
      listItemsFor: rolePetListItemsFor(
        emptyData) });
  const emptyStats = applyRolePetSkinData(
    emptyList, emptyData);
  assert.equal(emptyStats.petItems, 0);
  assert.equal(emptyStats.missingConf, 1);
  const eById = (id) => emptyList.items.find(
    (i) => i.id === id);
  // 旧抛错中断, 本层皮肤默认保留
  assert.equal(eById("iconState").image.source,
    "chongwu_btn");
  assert.equal(eById("labAttribute").label.text,
    "宠物名字宠物名字");
  assert.equal(eById("btn_goOut").visible, true);
});
