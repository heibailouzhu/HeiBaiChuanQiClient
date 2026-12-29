// Boss 刷新提示窗
// TipsBossRefreshView 1:1
// 数据赋值测试: 合成
// bossSouce 条目/Monster 行
// 喂赋值层, 仿真实
// TipsBossRefreshSkin 结构
// 核 apply; 真实资源核对走
// tools/check_skin_view
// tipsbossrefresh=
// sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  tipsBossRefreshSkinData,
  tipsBossRefreshShowPlan,
  tipsBossRefreshRightMiddlePos,
  tipsBossRefreshClickIntent,
  tipsBossRefreshListItemsFor,
  applyTipsBossRefreshSkinData,
  tipsBossRefreshSkinSignature,
} from "../src/tips_boss_refresh_skin_data.mjs";

const MONSTER = {
  92: { entityid: 92,
    name: "沃玛教主", modelid: 30098 },
  146: { entityid: 146,
    name: "暗之双头血魔",
    modelid: 30100 },
};
const monsterFor = (id) =>
  MONSTER[id] ?? null;
const entry1 = { bossId: 1,
  entityid: 92, showwindow: 1,
  mold: 2, AutoFly: undefined };
const prevOf = (d) => ({
  iconSource: d.iconSource,
  itemName: d.itemName,
  checkBoxSelected:
    d.checkBoxSelected,
  checkBindCount: d.checkBindCount,
  initUICount: d.initUICount,
  listenerAdds: d.listenerAdds,
  listenerRemoves: d.listenerRemoves,
  isShowTip: d.isShowTip,
  data: d.data,
  bossTipsIndex: d.bossTipsIndex,
  right: d.right,
  bottom: d.bottom,
  alpha: d.alpha });

test("bossRefresh: 构造覆盖文案与Monster命中", () => {
  const d = tipsBossRefreshSkinData({
    entry: entry1, monsterFor });
  assert.equal(d.labTitle, "BOSS已刷新");
  assert.equal(d.checkLabel, "不再提示");
  assert.equal(d.closeBtnName, "closeBtn");
  assert.equal(d.goBtnName, "goBtn");
  assert.equal(d.goLabel, "前  往");
  assert.equal(d.iconSource, "monhead30098");
  assert.equal(d.itemName, "沃玛教主");
  assert.equal(d.iconAssigned, true);
  assert.equal(d.nameAssigned, true);
  assert.equal(d.checkBoxSelected, false);
  assert.equal(d.isShowTip, true);
  assert.equal(d.checkBindCount, 1);
  assert.equal(d.initUICount, 1);
  assert.equal(d.right, 30);
  assert.equal(d.bottom, 0);
  assert.equal(d.alpha, 1);
  assert.equal(d.isBossWait, true);
  assert.equal(d.unassigned, 0);
});

test("bossRefresh: Monster缺失残留皮肤默认仍重绑", () => {
  const d = tipsBossRefreshSkinData({
    entry: { bossId: 99,
      entityid: 999999,
      showwindow: 1, mold: 2 },
    monsterFor });
  assert.equal(d.iconSource, "11000");
  assert.equal(d.itemName, "手戳");
  assert.equal(d.iconAssigned, false);
  assert.equal(d.nameAssigned, false);
  assert.equal(d.checkBindCount, 1);
  assert.equal(d.initUICount, 1);
  assert.equal(d.unassigned, 2);
  // 上次残留不被缺失覆盖
  const prev = tipsBossRefreshSkinData({
    entry: entry1, monsterFor });
  const d2 = tipsBossRefreshSkinData({
    entry: { bossId: 99,
      entityid: 999999,
      showwindow: 1, mold: 2 },
    monsterFor, prev: prevOf(prev) });
  assert.equal(d2.iconSource,
    "monhead30098");
  assert.equal(d2.itemName, "沃玛教主");
  assert.equal(d2.checkBindCount, 2);
  assert.equal(d2.unassigned, 2);
});

test("bossRefresh: data缺失抛错阶段未重绑", () => {
  const d = tipsBossRefreshSkinData({
    entry: null, monsterFor });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "dataEntityid");
  assert.equal(d.data, null);
  assert.equal(d.iconSource, "11000");
  assert.equal(d.itemName, "手戳");
  assert.equal(d.checkBindCount, 0);
  assert.equal(d.initUICount, 0);
  assert.equal(d.unassigned, 2);
});

test("bossRefresh: checkBox勾选翻转与selected残留", () => {
  const d = tipsBossRefreshSkinData({
    entry: entry1, monsterFor,
    checkBoxSelected: true,
    clickCheck: true });
  assert.equal(d.checkBoxSelected, true);
  assert.equal(d.isShowTip, false);
  // 重复 setData 不重置 selected
  const d2 = tipsBossRefreshSkinData({
    entry: { bossId: 12,
      entityid: 146, showwindow: 2,
      mold: 3 },
    monsterFor, prev: prevOf(d) });
  assert.equal(d2.checkBoxSelected, true);
  assert.equal(d2.isShowTip, false);
  assert.equal(d2.iconSource,
    "monhead30100");
  assert.equal(d2.itemName, "暗之双头血魔");
  assert.equal(d2.checkBindCount, 2);
  assert.equal(d2.listenerAdds, 2);
  // 取消勾选 clickCheck 翻回
  const d3 = tipsBossRefreshSkinData({
    entry: entry1, monsterFor,
    prev: prevOf(d2),
    checkBoxSelected: false,
    clickCheck: true });
  assert.equal(d3.isShowTip, true);
});

test("bossRefresh: hide残留与监听摘一次", () => {
  const shown = tipsBossRefreshSkinData({
    entry: entry1, monsterFor,
    checkBoxSelected: true,
    clickCheck: true });
  const d = tipsBossRefreshSkinData({
    entry: entry1, monsterFor,
    prev: { ...prevOf(shown),
      bottom: 350, alpha: 0 },
    closed: true });
  assert.equal(d.closed, true);
  assert.equal(d.pooled, true);
  assert.equal(d.isBossWait, false);
  assert.equal(d.deletedBossId, 1);
  assert.equal(d.listenerAdds, 2);
  assert.equal(d.listenerRemoves, 1);
  assert.equal(d.iconSource,
    "monhead30098");
  assert.equal(d.checkBoxSelected, true);
  assert.equal(d.bottom, 350);
  assert.equal(d.alpha, 0);
  assert.equal(d.unassigned, 0);
});

test("bossRefresh: tween计划120+10000+1000", () => {
  const d = tipsBossRefreshSkinData({
    entry: entry1, monsterFor });
  assert.deepEqual(d.tweenPlan, [
    { to: { bottom: 350 }, ms: 120 },
    { wait: 10000 },
    { to: { alpha: 0 }, ms: 1000 },
    { call: ["hideBossTip",
      "showBossTip"] }]);
  assert.equal(d.tweenTotalMs, 11120);
});

test("bossRefresh: AutoFly自动前往条件", () => {
  const fly = { ...entry1, AutoFly: 1 };
  assert.equal(tipsBossRefreshSkinData({
    entry: fly, monsterFor,
    mapID: 150 }).autoFlyGo, true);
  assert.equal(tipsBossRefreshSkinData({
    entry: fly, monsterFor,
    mapID: 151 }).autoFlyGo, false);
  assert.equal(tipsBossRefreshSkinData({
    entry: entry1, monsterFor,
    mapID: 150 }).autoFlyGo, false);
  assert.equal(tipsBossRefreshSkinData({
    entry: { ...entry1, AutoFly: "1" },
    monsterFor, mapID: "150" })
    .autoFlyGo, true);
});

test("bossRefresh: show门控三分支", () => {
  assert.deepEqual(
    tipsBossRefreshShowPlan({
      isShowTip: false,
      bossSouce: { 1: entry1 } }),
    { kind: "clearSource",
      bossSouce: {} });
  assert.deepEqual(
    tipsBossRefreshShowPlan({
      isBossWait: true,
      bossSouce: { 1: entry1 } }),
    { kind: "wait" });
  const show = tipsBossRefreshShowPlan({
    bossSouce: { 12: { bossId: 12 },
      1: entry1 } });
  assert.equal(show.kind, "show");
  assert.equal(show.bossTipsIndex, "1");
  assert.deepEqual(
    tipsBossRefreshShowPlan({}),
    { kind: "empty" });
});

test("bossRefresh: getRightMiddlePos双槽", () => {
  const a = tipsBossRefreshRightMiddlePos(
    {});
  assert.deepEqual(a, { x: 0,
    hash: ["bossTipView", null],
    slot: 0 });
  const b = tipsBossRefreshRightMiddlePos({
    hash: ["curItemTips", null],
    curItemTips: "curItemTips",
    curItemTipsWidth: 200 });
  assert.equal(b.x, 230);
  assert.equal(b.slot, 1);
  const c = tipsBossRefreshRightMiddlePos({
    hash: ["curItemTips", "other"],
    curItemTips: "curItemTips",
    curItemTipsWidth: 200,
    bossTipView: "bossTipView",
    bossTipViewWidth: 156 });
  // 两槽满不登记, x 两轮累加
  // (self 即 bossTipView 不累加)
  assert.equal(c.slot, -1);
  assert.equal(c.x, 2 * 230);
  assert.deepEqual(c.hash,
    ["curItemTips", "other"]);
});

test("bossRefresh: bossClick三分支意图", () => {
  const d1 = tipsBossRefreshSkinData({
    entry: entry1, monsterFor });
  assert.deepEqual(
    tipsBossRefreshClickIntent(
      d1, "closeBtn"),
    { kind: "close", hide: true,
      showNext: true,
      reproduced: false });
  assert.deepEqual(
    tipsBossRefreshClickIntent(
      d1, "goBtn"),
    { kind: "go",
      send_49_2: { bossId: 1,
        entityid: 92 },
      openBossView: null,
      hide: true, showNext: true,
      reproduced: false });
  const d2 = tipsBossRefreshSkinData({
    entry: { bossId: 12,
      entityid: 146, showwindow: 2,
      mold: 3 },
    monsterFor });
  assert.deepEqual(
    tipsBossRefreshClickIntent(
      d2, "goBtn").openBossView,
    { mold: 3, bossId: 12 });
  const d3 = tipsBossRefreshSkinData({
    entry: { bossId: 7, entityid: 92,
      showwindow: 9, mold: 2 },
    monsterFor });
  const go3 = tipsBossRefreshClickIntent(
    d3, "goBtn");
  assert.equal(go3.send_49_2, null);
  assert.equal(go3.openBossView, null);
  assert.equal(go3.hide, true);
  assert.equal(go3.showNext, true);
  assert.equal(
    tipsBossRefreshClickIntent(
      d1, "itemIcon",
      { isButton: false }).kind,
    "none");
  assert.equal(
    tipsBossRefreshClickIntent(
      d1, "unknownBtn").kind, "none");
});

test("bossRefresh: 空态构造文案皮肤默认", () => {
  const d = tipsBossRefreshSkinData({
    opened: false });
  assert.equal(d.everOpened, false);
  assert.equal(d.labTitle, "BOSS已刷新");
  assert.equal(d.checkLabel, "不再提示");
  assert.equal(d.iconSource, "11000");
  assert.equal(d.itemName, "手戳");
  assert.equal(d.checkBoxSelected, false);
  assert.equal(d.checkBindCount, 0);
  assert.equal(d.tweenTotalMs, 0);
  assert.equal(d.unassigned, 2);
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="TipsBossRefreshSkin" xmlns:e="http://ns.egret.com/eui" xmlns:w="http://ns.egret.com/wing" xmlns:app="app.*" width="156" height="250">
\t<e:Image source="bg_bosstips1"/>
    <e:Image source="bg_bosstips2" horizontalCenter="0" y="45"/>
\t<e:Button id="btn_close" label="" width="60" height="60" y="-9" x="139">
\t\t<e:skinName>
\t\t\t<e:Skin states="up,down,disabled">
\t\t\t<e:Image width="100%" height="100%" source="btn_guanbi3" source.down="btn_guanbi4" source.disabled="btn_guanbi4"/>
\t\t\t<e:Label id="labelDisplay" horizontalCenter="0" verticalCenter="0"/>
\t\t\t</e:Skin>
\t\t</e:skinName>
\t</e:Button>
\t<e:Label id="labTitle" text="更好的装备" size="20" textColor="0xeee104" y="18" stroke="2" horizontalCenter="0"/>
\t<e:Image id="itemIcon" source="11000" verticalCenter="-28.5" horizontalCenter="-0.5"/>
\t<e:Label id="itemName" text="手戳" size="18" textColor="0xc9a87b" bold="true" touchEnabled="false" horizontalCenter="1.5" verticalCenter="22" stroke="2"/>
\t<e:Button id="btn_go" label="前  往" scaleX="1" scaleY="1" width="113" height="44" horizontalCenter="1.5" verticalCenter="59">
\t\t<e:skinName>
\t\t<e:Skin states="up,down,disabled" xmlns:app="app.*">
\t\t\t<e:Image source="tips_btn" source.down="tips_btn" horizontalCenter="0" verticalCenter="0" scaleX.down="0.95" scaleY.down="0.95"/>
\t\t\t<e:Label id="labelDisplay" horizontalCenter="0" verticalCenter="0" size="18" textColor="0xf0c896" stroke="2"/>
\t\t\t</e:Skin>
\t\t</e:skinName>
\t</e:Button>
\t<e:Label id="checkLabel" text="不再提示" x="54" y="213" size="19" stroke="2" textColor="0x28ee01"/>
\t<app:SetUpCheckBoxEui id="checkBox" x="22" y="208" skinName="SetUpCheckBox" scaleX="0.8" scaleY="0.8"/>
</e:Skin>`;

test("bossRefresh: apply仿真实皮肤", () => {
  const skin = parseExmlSkin(SKIN);
  const list = buildDrawList(skin, {});
  const d = tipsBossRefreshSkinData({
    entry: entry1, monsterFor });
  const stats =
    applyTipsBossRefreshSkinData(
      list, d, {});
  assert.equal(stats.iconSource,
    "monhead30098");
  assert.equal(stats.itemName, "沃玛教主");
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const title = list.items
    .find((i) => i.id === "labTitle");
  assert.equal(title.runtimeData.text,
    "BOSS已刷新");
  const icon = list.items
    .find((i) => i.id === "itemIcon");
  assert.equal(icon.runtimeData.source,
    "monhead30098");
  const check = list.items
    .find((i) => i.id === "checkBox");
  assert.equal(
    check.runtimeData.checkBindCount, 1);
  assert.equal(
    tipsBossRefreshListItemsFor(d)(),
    null);
  assert.match(
    tipsBossRefreshSkinSignature(d),
    /monhead30098/);
  assert.equal(
    tipsBossRefreshSkinSignature(null),
    "none");
});
