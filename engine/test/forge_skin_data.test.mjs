// 锻造主窗 1:1 数据赋值测试:
// 合成 ForgeBase/ForgeConfig/
// StdItems 喂赋值层, 仿真实
// ForgeViewSkin 结构核 apply;
// 真实资源核对走
// tools/check_skin_view
// forge=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  forgeSkinData, forgeClickIntent,
  forgeListItemsFor, applyForgeSkinData,
  forgeSkinSignature,
} from "../src/forge_skin_data.mjs";

const items = {
  263: { id: 263, name: "金刚石",
    showQuality: 0, icon: 13129,
    iseffect: null, itemEff: null },
  25: { id: 25, name: "甲", showQuality: 3,
    icon: 11025, iseffect: 2, itemEff: 7 },
  26: { id: 26, name: "乙", showQuality: 0,
    icon: 11026, iseffect: null,
    itemEff: null },
};
const tables = {
  forgeBaseConfig: () => ({
    itemID: 263, one: 10, ten: 100,
    forgeonelevel: 999,
    forgetenlevel: 999 }),
  forgeConfigRow: (id) => id === 1
    ? { id: 1, showRewards: [
        { id: 25, type: 0, count: 1 },
        { id: 26, type: 0, count: 5 },
        { id: 999, type: 0, count: 1 },
        { id: 1, type: 4, count: 100 }] }
    : id === 2
      ? { id: 2, showRewards: [
          { id: 26, type: 0, count: 1 }] }
      : null,
  stdItemRow: (id) => items[id] ?? null,
  getItemRouteRow: () => null,
  bagRemainRow: (i) => ({
    bagremain: i, bagtips: `余量${i}` }),
};

test("锻造: 材料双签/txt_get无行隐藏/概率档列表", () => {
  const d = forgeSkinData(
    { tables, itemCount: 25 });
  assert.equal(d.useMaterialText,
    "锻造一次消耗10个金刚石");
  assert.equal(d.curHaveText,
    "您当前拥有25颗");
  assert.equal(d.txtGetVisible, false);
  assert.equal(d.obtainVisible, false);
  assert.equal(d.itemQuaVisible, false);
  assert.equal(d.rewardListVisible, false);
  assert.equal(d.ruleId, 24);
  assert.equal(d.showItems.length, 4);
  assert.equal(d.showItems[0].bgSource,
    "quality_3");
  assert.equal(d.showItems[0].iconSource,
    "11025");
  assert.equal(d.showItems[0].countText, "");
  assert.equal(d.showItems[0].imgNuSource,
    "yan_2");
  assert.equal(d.showItems[1].countText, "5");
  // StdItems 缺行残留皮肤默认
  assert.equal(d.showItems[2].assigned, false);
  assert.equal(d.showItems[2].bgSource,
    "quality_1");
  assert.equal(d.showItems[2].countText, "30");
  // type!=0 货币分支只透出
  assert.equal(d.showItems[3].currency, true);
  assert.equal(d.unassigned, 1);
});

test("锻造: 概率档缺行空列表/ruleId越界", () => {
  const d = forgeSkinData(
    { tables, probabilityID: 99 });
  assert.deepEqual(d.showItems, []);
  assert.equal(d.showRowMissing, true);
  assert.equal(d.ruleId, null);
  assert.equal(forgeClickIntent(
    d, "rule", { tables }), null);
  // 19/3 回 <=0 写 undefined
  const u = forgeSkinData(
    { tables, probabilityID: null });
  assert.equal(u.ruleId, null);
  assert.deepEqual(u.showItems, []);
  const d2 = forgeSkinData(
    { tables, probabilityID: 2 });
  assert.equal(d2.ruleId, 25);
  assert.deepEqual(forgeClickIntent(
    d2, "rule", { tables }),
    { kind: "openRule", ruleId: 25,
      reproduced: false });
});

test("锻造: 单件奖励显 oneGrp 赋品质图标", () => {
  const d = forgeSkinData({ tables,
    rewards: [{ id: 25, type: 0, count: 1 }] });
  assert.equal(d.rewardState, "single");
  assert.equal(d.obtainVisible, true);
  assert.equal(d.oneGrpVisible, true);
  assert.equal(d.itemQuaVisible, true);
  assert.equal(d.itemQuaSource, "quality_3");
  assert.equal(d.itemIconSource, "11025");
  assert.equal(d.itemIconItemID, 25);
  assert.equal(d.rewardListVisible, false);
  // id 缺行: 显形但来源残留默认
  const miss = forgeSkinData({ tables,
    rewards: [{ id: 999, type: 0, count: 1 }] });
  assert.equal(miss.singleAssigned, false);
  assert.equal(miss.itemQuaSource, "quality_0");
  assert.equal(miss.itemIconSource, "11000");
  assert.equal(miss.obtainVisible, true);
});

test("锻造: 多件奖励 rewardList/空数组不动", () => {
  const d = forgeSkinData({ tables,
    rewards: [
      { id: 25, type: 0, count: 1 },
      { id: 999, type: 0, count: 3 }] });
  assert.equal(d.rewardState, "multi");
  assert.equal(d.oneGrpVisible, false);
  assert.equal(d.rewardListVisible, true);
  assert.equal(d.obtainVisible, true);
  assert.equal(d.rewardItems[0].bgSource,
    "quality_3");
  // 缺行残留 ForgeRewardItem 默认
  assert.equal(d.rewardItems[1].assigned,
    false);
  assert.equal(d.rewardItems[1].bgSource,
    "quality_1");
  const empty = forgeSkinData(
    { tables, rewards: [] });
  assert.equal(empty.rewardState, "empty");
  assert.equal(empty.obtainVisible, false);
});

test("锻造: 未open皮肤默认/base缺失抛错显形", () => {
  const d = forgeSkinData(
    { tables, opened: false });
  assert.equal(d.obtainVisible, true);
  assert.equal(d.itemQuaVisible, true);
  assert.equal(d.txtGetVisible, true);
  assert.equal(d.useMaterialText, null);
  assert.equal(d.unassigned, 5);
  const noBase = forgeSkinData({
    tables: { ...tables,
      forgeBaseConfig: () => null } });
  assert.equal(noBase.threwStage,
    "forgeBaseConfig");
  assert.equal(noBase.obtainVisible, false);
  assert.equal(noBase.useMaterialText, null);
  // 材料行缺: useMaterial 残留,
  // curHave 照赋
  const noMat = forgeSkinData({
    tables: { ...tables,
      stdItemRow: () => null },
    itemCount: 3 });
  assert.equal(noMat.useMaterialAssigned,
    false);
  assert.equal(noMat.curHaveText,
    "您当前拥有3颗");
});

test("锻造: 六钮意图与锻造门槛链", () => {
  const d = forgeSkinData(
    { tables, itemCount: 25 });
  assert.equal(forgeClickIntent(
    d, "recycle", { tables }).kind,
    "openBagRecycle");
  assert.equal(forgeClickIntent(
    d, "bulkRecycle", { tables }).kind,
    "openForgeFunMenu");
  assert.equal(forgeClickIntent(
    d, "historyRecord", { tables }).kind,
    "openForgeRecord");
  // 等级门槛 999 照实
  const low = forgeClickIntent(
    d, "forge", { tables, level: 84 });
  assert.equal(low.kind, "levelTips");
  assert.match(low.text, /999级开启锻造/);
  // 材料不足: 单锻带 getProps
  const poor = forgeSkinData(
    { tables, itemCount: 5 });
  const mt = forgeClickIntent(poor, "forge",
    { tables, level: 999 });
  assert.equal(mt.kind, "materialTips");
  assert.equal(mt.getProps, true);
  const mt10 = forgeClickIntent(d, "forgeTen",
    { tables, level: 999 });
  assert.equal(mt10.kind, "materialTips");
  assert.equal(mt10.getProps, false);
  // 背包余量不过先于等级
  const bag = forgeClickIntent(d, "forge",
    { tables, level: 1,
      bagCapacityOk: false });
  assert.equal(bag.kind, "bagTips");
  assert.equal(bag.text, "余量8");
  // 齐了发 19/2
  assert.deepEqual(forgeClickIntent(
    d, "forge", { tables, level: 999 }),
    { kind: "sendForge", times: 1,
      reproduced: false });
  // BagRemain 行缺静默
  assert.equal(forgeClickIntent(d, "forge", {
    tables: { ...tables,
      bagRemainRow: () => null },
    level: 999 }), null);
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="ForgeViewSkin" width="869" height="558" xmlns:e="http://ns.egret.com/eui">
<e:Image id="obtain" source="forge_huode" x="300" y="60"/>
<e:Group>
${["recycle", "bulkRecycle", "historyRecord",
   "forge", "forgeTen", "rule"].map((b, i) =>
`<e:Button id="${b}" label="${b}" x="${i * 100}" y="500"/>`)
  .join("\n")}
</e:Group>
<e:Group id="oneGrp" x="200" y="150">
<e:Image source="forge_equip1"/>
<e:Image id="itemQua" source="quality_0"/>
<e:Image id="itemIcon" source="11000"/>
</e:Group>
<e:Scroller id="scroller" width="219" height="411" x="634" y="50">
<e:List id="forgeList" width="219" height="411" itemRendererSkinName="ItemBaseSkin">
<e:layout><e:TileLayout requestedColumnCount="3" horizontalGap="19" verticalGap="11"/></e:layout>
</e:List>
</e:Scroller>
<e:List id="rewardList" itemRendererSkinName="ForgeRewardItemSkin" x="326" y="260" visible="false">
<e:layout><e:TileLayout requestedColumnCount="5"/></e:layout>
</e:List>
<e:Label id="txt_get" text="" x="529" y="475"/>
</e:Skin>`;
const ITEM_BASE = `<?xml version="1.0"?>
<e:Skin class="ItemBaseSkin" width="60" height="60" xmlns:e="http://ns.egret.com/eui">
<e:Image id="itemBg" source="quality_1"/>
<e:Image id="itemIcon" source="11000" width="60" height="60"/>
<e:Image id="compareImg" source="quality_sheng" visible="false"/>
<e:Label id="itemCount" text="30" y="43"/>
<e:Image id="imgNuBg" source="yan_1" visible="false"/>
<e:Image id="bestEquip" source="quality_jipin" visible="false"/>
<e:Label id="starLabel" text="" visible="false"/>
</e:Skin>`;
const REWARD_ITEM = `<?xml version="1.0"?>
<e:Skin class="ForgeRewardItemSkin" xmlns:e="http://ns.egret.com/eui">
<e:Image source="forge_equip2"/>
<e:Image id="itemBg" source="quality_1"/>
<e:Image id="itemIcon" source="11000"/>
</e:Skin>`;

test("锻造: apply 双列表/显隐/六钮", () => {
  const d = forgeSkinData({ tables,
    itemCount: 25,
    rewards: [
      { id: 25, type: 0, count: 1 },
      { id: 26, type: 0, count: 1 }] });
  const list = buildDrawList(
    parseExmlSkin(SKIN), {
      skinFor: (name) =>
        name === "ItemBaseSkin"
          ? parseExmlSkin(ITEM_BASE)
          : name === "ForgeRewardItemSkin"
            ? parseExmlSkin(REWARD_ITEM)
            : null,
      listItemsFor: forgeListItemsFor(d),
    });
  const stats = applyForgeSkinData(list, d);
  assert.equal(stats.showItems, 4);
  assert.equal(stats.rewardItems, 2);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("obtain").visible, true);
  assert.equal(byId("oneGrp").visible, false);
  assert.equal(byId("rewardList").visible,
    true);
  assert.equal(byId("txt_get").visible, false);
  assert.equal(byId("oneGrp")
    .runtimeData.useMaterialText,
    "锻造一次消耗10个金刚石");
  assert.equal(byId("forge")
    .runtimeData.action, "forge");
  assert.equal(byId("rule")
    .runtimeData.ruleId, 24);
  const bgs = list.items.filter(
    (i) => i.id === "itemBg");
  assert.ok(bgs.some(
    (i) => i.runtimeData?.source
      === "quality_3"));
  assert.notEqual(forgeSkinSignature(d),
    "none");
});
