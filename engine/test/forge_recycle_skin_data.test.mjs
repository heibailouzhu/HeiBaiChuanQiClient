// 锻造回收窗 1:1 数据赋值
// 测试: 合成 YBrecover 行喂
// 赋值层, 仿真实
// ForgeRecycleViewSkin 结构
// 核 apply; 真实资源核对走
// tools/check_skin_view
// forgerecycle=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  forgeRecycleSkinData,
  forgeRecycleClickIntent,
  forgeRecycleCdExpiredIntent,
  forgeRecycleListItemsFor,
  applyForgeRecycleSkinData,
  forgeRecycleSkinSignature,
  forgeRecycleCdText,
  forgeRecycleOverLength,
} from "../src/forge_recycle_skin_data.mjs";

const ROWS = [
  { id: 1, privilegelimit: 0,
    displaylimit: { openDay: 1 },
    recoverlimit: { openDay: 1 },
    item: [{ type: 2, id: 2,
      count: 500000 }],
    displayaward: { type: 3, id: 3,
      count: 20 } },
  { id: 2, privilegelimit: 1,
    displaylimit: { openDay: 1 },
    recoverlimit: { openDay: 1 },
    item: [{ type: 2, id: 2,
      count: 250000 }],
    displayaward: { type: 3, id: 3,
      count: 10 } },
  { id: 11, privilegelimit: 2,
    displaylimit: { openDay: 1 },
    recoverlimit: { openDay: 1 },
    item: [{ type: 2, id: 2,
      count: 260000 }],
    displayaward: { type: 0, id: 236,
      count: 1 } },
];
const tables = {
  ybRecoverRows: () => ROWS,
  ybRecoverRow: (id) =>
    ROWS.find((r) => r.id === id)
      ?? null,
  stdItemRow: (id) => id === 236
    ? { id: 236, name: "小金块",
        icon: 13014, showQuality: 0 }
    : null,
  numericalIcon: (type) =>
    type === 2
      ? { name: "绑定金币", icon: 13009 }
      : type === 3
      ? { name: "银两", icon: 13131 }
      : null,
};
const openAll = () => true;

test("回收: getRecycleArr 过滤与条目赋值", () => {
  const d = forgeRecycleSkinData({
    tables, recycleLoaded: true,
    checkOpen: openAll, vipLv: 1,
    recycleInfo: {
      1: { cd: 90061, num: 1 },
      2: { cd: 0, num: 5 },
      11: { cd: 1800, num: -1 },
    } });
  // cd==0 的 id2 被过滤消失
  assert.deepEqual(d.ids, [1, 11]);
  assert.equal(d.title, "金币回收");
  assert.equal(d.listUpdated, true);
  const [a, b] = d.items;
  assert.equal(a.titleText, "绑定金币");
  assert.equal(a.angleSource, "");
  assert.equal(a.moneySource, "13131");
  assert.equal(a.recycleMoneyText, "*20");
  assert.equal(a.itemBgSource,
    "quality_0");
  assert.equal(a.itemIconSource, "13009");
  assert.equal(a.itemCountText, "50万");
  assert.equal(a.numText, "剩余次数：1");
  assert.equal(a.numVisible, true);
  // 90061 秒 floor/3600=25 小时
  assert.equal(a.cdText, "倒计时：25小时");
  assert.equal(a.cdVisible, true);
  assert.equal(a.rectVisible, false);
  // privilegelimit2 > vip1 遮罩
  assert.equal(b.angleSource,
    "recovery_zs_2");
  assert.equal(b.moneySource, "13014");
  assert.equal(b.recycleMoneyText, "*1");
  // num=-1 赋「任意回收」但隐藏
  assert.equal(b.numText, "任意回收");
  assert.equal(b.numVisible, false);
  // 不足 1 小时显 0小时
  assert.equal(b.cdText, "倒计时：0小时");
  assert.equal(b.rectVisible, true);
  assert.equal(d.masked, 1);
  assert.equal(d.cdCount, 2);
  assert.equal(d.unassigned, 0);
});

test("回收: 无状态行/displaylimit 关/未下发", () => {
  const d = forgeRecycleSkinData({
    tables, recycleLoaded: true,
    checkOpen: (c) => c.openDay <= 1,
    vipLv: 0, recycleInfo: {} });
  assert.deepEqual(d.ids, [1, 2, 11]);
  // 无状态: 次数/倒计时藏且移出
  assert.equal(d.items[0].numVisible,
    false);
  assert.equal(d.items[0].numText,
    "剩余次数：10");
  assert.equal(d.items[0].cdVisible,
    false);
  assert.equal(d.items[0].cdInTree,
    false);
  assert.equal(d.items[0].rectVisible,
    false);
  assert.equal(d.items[1].rectVisible,
    true);
  // 19/7 未到: provider 空喂,
  // 列表未更新未赋值 1
  const pending = forgeRecycleSkinData(
    { tables, checkOpen: openAll });
  assert.equal(pending.providerAssigned,
    true);
  assert.equal(pending.listUpdated,
    false);
  assert.deepEqual(pending.items, []);
  assert.equal(pending.unassigned, 1);
  // checkOpen 未注入整列未知
  const unknown = forgeRecycleSkinData({
    tables, recycleLoaded: true });
  assert.equal(unknown.arrUnknown, true);
  assert.deepEqual(unknown.items, []);
  // checkOpen 回 null 同未知
  const unknown2 = forgeRecycleSkinData({
    tables, recycleLoaded: true,
    checkOpen: () => null });
  assert.equal(unknown2.arrUnknown, true);
});

test("回收: 缺行/data假/moneyImg残留怪癖", () => {
  const d = forgeRecycleSkinData({
    tables, ids: [999, 0],
    checkOpen: openAll, vipLv: 9,
    recycleInfo: {} });
  assert.equal(d.missingConf, 1);
  assert.equal(d.items[0].assigned, false);
  assert.equal(d.items[0].titleText,
    "逆魔王布鞋");
  assert.equal(d.items[0].moneySource,
    "icon_yuanbao");
  assert.equal(d.items[0]
    .recycleMoneyText, "*20");
  assert.equal(d.items[0].angleSource,
    "recovery_zs_1");
  assert.equal(d.items[0].rectVisible,
    true);
  assert.equal(d.items[1].missingConf,
    false);
  assert.equal(d.unassigned, 1);
  // 奖励图标查不到: == 无操作
  // 不预清, 残留皮肤默认
  const noIcon = {
    ...tables,
    numericalIcon: (t) => t === 2
      ? { name: "绑定金币", icon: 13009 }
      : null };
  const d2 = forgeRecycleSkinData({
    tables: noIcon, ids: [1],
    checkOpen: openAll, vipLv: 0 });
  assert.equal(d2.items[0].moneySource,
    "icon_yuanbao");
  assert.equal(d2.items[0].moneyAssigned,
    false);
  assert.equal(d2.items[0]
    .recycleMoneyText, "*20");
  // 无玩家 sztgR 回 "": title 残留,
  // 货币图标残留, type0 奖励照赋
  const d3 = forgeRecycleSkinData({
    tables, ids: [1, 11],
    checkOpen: openAll, vipLv: 9,
    playerReady: false });
  assert.equal(d3.items[0].titleText,
    "逆魔王布鞋");
  assert.equal(d3.items[0].moneySource,
    "icon_yuanbao");
  assert.equal(d3.items[1].moneySource,
    "13014");
});

test("回收: vip/checkOpen 未知遮罩计数", () => {
  const d = forgeRecycleSkinData({
    tables, ids: [1, 2],
    checkOpen: openAll, vipLv: null });
  assert.equal(d.items[0].rectVisible,
    false);
  assert.equal(d.items[1].rectVisible,
    true);
  assert.equal(d.items[1].rectUnknown,
    true);
  assert.equal(d.unassigned, 1);
  const d2 = forgeRecycleSkinData({
    tables, ids: [1], vipLv: 9,
    checkOpen: () => null });
  assert.equal(d2.items[0].rectVisible,
    true);
  assert.equal(d2.items[0].rectUnknown,
    true);
});

test("回收: cd文案/overLength/意图", () => {
  assert.equal(forgeRecycleCdText(3599),
    "倒计时：0小时");
  assert.equal(forgeRecycleCdText(3600),
    "倒计时：1小时");
  assert.equal(forgeRecycleOverLength(30),
    "30");
  assert.equal(
    forgeRecycleOverLength(500000),
    "50万");
  assert.equal(
    forgeRecycleOverLength(260000),
    "26万");
  const d = forgeRecycleSkinData({
    tables, ids: [1, 11],
    checkOpen: openAll, vipLv: 9,
    recycleInfo: { 1: { cd: 7200,
      num: 2 } } });
  assert.deepEqual(forgeRecycleClickIntent(
    d, "recycleBtn", 1),
    { kind: "forgeRecycle", id: 1,
      reproduced: false });
  assert.equal(forgeRecycleClickIntent(
    d, "moneyImg", 1).tips, "money");
  assert.equal(forgeRecycleClickIntent(
    d, "moneyImg", 11).tips, "equip");
  assert.deepEqual(
    forgeRecycleCdExpiredIntent(d, 1),
    { kind: "forgeRecycleCdExpired",
      id: 1, reload: "19/7",
      reproduced: false });
  assert.equal(
    forgeRecycleCdExpiredIntent(d, 11),
    null);
  const closed = forgeRecycleSkinData(
    { tables, opened: false });
  assert.equal(closed.unassigned, 2);
  assert.deepEqual(closed.items, []);
  assert.equal(forgeRecycleClickIntent(
    closed, "recycleBtn", 1), null);
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="ForgeRecycleViewSkin" width="869" height="558" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<e:Image id="bgImg" source="recovery_banner" width="875"/>
<e:Group width="869" height="427">
<e:Scroller id="recycleScroller" width="869" height="427">
<e:List id="recycleList" itemRendererSkinName="ForgeRecycleItemViewSkin"/>
</e:Scroller>
</e:Group>
</e:Skin>`;
const ITEM = `<?xml version="1.0"?>
<e:Skin class="ForgeRecycleItemViewSkin" width="212" height="288" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<e:Group>
<e:Image source="recovery_bg"/>
<e:Label id="title" text="逆魔王布鞋"/>
<app:ItemBase id="item" skinName="ItemBaseSkin"/>
<e:Group id="txtGrp">
<e:Image id="moneyImg" source="icon_yuanbao"/>
<e:Label id="recycleMoney" text="*20"/>
<e:Label id="cdTime" text="倒计时：30小时"/>
<e:Label id="recycleNum" text="剩余次数：10"/>
</e:Group>
<e:Button id="recycleBtn" label="回 收"/>
<e:Rect id="rect" fillAlpha="0.5"/>
<e:Image id="angleImg" source="recovery_zs_1"/>
</e:Group>
</e:Skin>`;
const ITEMBASE = `<?xml version="1.0"?>
<e:Skin class="ItemBaseSkin" width="80" height="80" xmlns:e="http://ns.egret.com/eui">
<e:Image id="itemBg" source="quality_1"/>
<e:Image id="itemIcon" source="11000"/>
<e:Label id="itemCount" text="30"/>
<e:Image id="imgNuBg" source=""/>
<e:Image id="bestEquip" source=""/>
<e:Label id="starLabel" text=""/>
<e:Image id="compareImg" source=""/>
</e:Skin>`;

test("回收: apply 条目/遮罩/角标", () => {
  const d = forgeRecycleSkinData({
    tables, recycleLoaded: true,
    checkOpen: openAll, vipLv: 1,
    recycleInfo: {
      1: { cd: 90061, num: 1 },
      11: { cd: 1800, num: -1 } } });
  const list = buildDrawList(
    parseExmlSkin(SKIN), {
      skinFor: (name) =>
        name === "ForgeRecycleItemViewSkin"
          ? parseExmlSkin(ITEM)
          : name === "ItemBaseSkin"
          ? parseExmlSkin(ITEMBASE)
          : null,
      listItemsFor:
        forgeRecycleListItemsFor(d),
    });
  const stats =
    applyForgeRecycleSkinData(list, d);
  assert.equal(stats.recycleItems, 3);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.filter(
    (i) => i.id === id);
  assert.equal(byId("recycleList")[0]
    .runtimeData.listUpdated, true);
  assert.deepEqual(
    byId("title").map(
      (i) => i.runtimeData.text),
    ["绑定金币", "绑定金币", "绑定金币"]);
  assert.deepEqual(
    byId("angleImg").map(
      (i) => i.runtimeData.source),
    ["", "recovery_zs_1",
     "recovery_zs_2"]);
  assert.deepEqual(
    byId("rect").map((i) => i.visible),
    [false, false, true]);
  assert.deepEqual(
    byId("moneyImg").map(
      (i) => i.runtimeData.source),
    ["13131", "13131", "13014"]);
  assert.deepEqual(
    byId("itemCount").map(
      (i) => i.runtimeData.text),
    ["50万", "25万", "26万"]);
  assert.equal(byId("cdTime")[0]
    .runtimeData.text, "倒计时：25小时");
  assert.equal(byId("recycleNum")[2]
    .visible, false);
  assert.notEqual(
    forgeRecycleSkinSignature(d), "none");
});

test("回收: apply 空态宿主齐", () => {
  const d = forgeRecycleSkinData(
    { tables, opened: false });
  const list = buildDrawList(
    parseExmlSkin(SKIN), {
      skinFor: (name) =>
        name === "ForgeRecycleItemViewSkin"
          ? parseExmlSkin(ITEM) : null,
      listItemsFor:
        forgeRecycleListItemsFor(d),
    });
  const stats =
    applyForgeRecycleSkinData(list, d);
  assert.equal(stats.recycleItems, 0);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 2);
});
