// dimensionBoss 三皮肤 1:1 数据赋值测试:
// DimensionBossView 次元首领窗 +
// DimensionBossListItem 奖励项 +
// DimensionBossRoleInfo 人数牌,
// check dimensionboss=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DIMENSION_BOSS_SKINS,
  dimensionBossSkinData,
  dimensionBossListItemsFor,
  applyDimensionBossSkinData,
  dimensionBossSkinSignature,
} from "../src/dimension_boss_skin_data.mjs";

const ev = (d, event, params = {}) =>
  dimensionBossSkinData({
    skin: d.skinName, event, prev: d, params });
const openIn = (extra = {}) =>
  dimensionBossSkinData({ event: "open",
    params: { serverSecOfDay: 38000, ...extra } });

test("皮肤元数据: 三皮肤/宿主/引用数/尺寸", () => {
  assert.equal(
    Object.keys(DIMENSION_BOSS_SKINS).length, 3);
  const a = DIMENSION_BOSS_SKINS.DimensionBossSkin;
  assert.equal(a.host, "app.DimensionBossView");
  assert.equal(a.width, 984);
  assert.equal(a.height, 676);
  assert.equal(a.exmlRefs, 0);
  assert.equal(a.jsRefs, 1);
  assert.equal(a.parts.btn_go.text, "参与");
  assert.equal(a.parts.imgBossName.source, "kf_cy_cysl");
  const b =
    DIMENSION_BOSS_SKINS.DimensionBossListItemSkin;
  assert.equal(b.host, "app.DimensionBossListItem");
  assert.equal(b.exmlRefs, 3);
  const c =
    DIMENSION_BOSS_SKINS.DimensionBossRoleInfoSkin;
  assert.equal(c.host, "app.DimensionBossRoleInfo");
  assert.equal(c.width, 225);
  assert.equal(c.parts.labRoleNum.text,
    "当前玩家数量：100");
});

test("空态: 主窗未赋值16件/bossConfig空", () => {
  const d = dimensionBossSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 16);
  assert.equal(d.bossConfig, null);
  assert.equal(d.countdownTime, null);
});

test("open 活动时段内: actTime/actTime2/奖励三项", () => {
  const d = openIn();
  assert.equal(d.parts.btn_go.text, "立即参与");
  assert.equal(d.parts.actTime.text,
    "活动时间 10:30:00-10:50:00   ");
  assert.equal(d.parts.actTime2.text,
    "刷新时间段\n\n10:30-10:50\n14:30-14:50");
  assert.equal(d.parts.labTips.text,
    "所有奖励回到原服时邮件发放");
  assert.equal(d.rewardData.rewardItem1.title,
    "kf_cy_gsj");
  assert.equal(d.rewardData.rewardItem1.list1.length, 2);
  assert.equal(d.rewardData.rewardItem2.list2.length, 0);
  assert.ok(d.effects.some(
    (e) => e.includes("send_49_1")));
});

test("open 非活动时段: actTime 空文/闭区间端点命中", () => {
  const out = dimensionBossSkinData({ event: "open",
    params: { serverSecOfDay: 40000 } });
  assert.equal(out.parts.actTime.text, "");
  const edge = dimensionBossSkinData({ event: "open",
    params: { serverSecOfDay: 39000 } });
  assert.match(edge.parts.actTime.text, /10:30:00/);
});

test("open Serial 找不到残留旧 bossConfig", () => {
  const d = openIn();
  const d2 = ev(d, "open",
    { args: [999], serverSecOfDay: 38000 });
  assert.equal(d2.bossConfig.Serial, 7);
  assert.equal(d2.bindCount, 2);
});

test("open 表空首开: btn_go 已赋后 timeslot 抛错", () => {
  const d = dimensionBossSkinData({ event: "open",
    params: { cfgList: [], serverSecOfDay: 38000 } });
  assert.equal(d.threw, true);
  assert.match(d.throwStage, /timeslot/);
  assert.equal(d.parts.btn_go.text, "立即参与");
  assert.equal(d.parts.actTime.text,
    "活动时间：12:00:00-12:30:00");
});

test("open 无 bossInfo: 四重置/hpBar 残留/无定时器", () => {
  const d = openIn();
  assert.equal(d.parts.redPoint.visible, false);
  assert.equal(d.parts.bg_boss.source, "kf_cy_bg1_png");
  assert.equal(d.parts.imgDead.source, "kf_cy_bg6");
  assert.equal(d.parts.txt_refresh.visible, false);
  assert.equal(d.hpMaximum, null);
  assert.ok(!d.effects.some(
    (e) => e.includes("tBiJo")));
});

test("onRefreshData 活怪: hpMaxCount 直用/红点/2秒重拉", () => {
  const d = openIn({ bossInfo: { bossVo: {
    hpMaxCount: 999, hpCurrent: 500,
    refreshTime: 0 } } });
  assert.equal(d.hpMaximum, 999);
  assert.equal(d.hpValue, 500);
  assert.equal(d.hpLabelVisible, true);
  assert.equal(d.parts.redPoint.visible, true);
  assert.ok(d.effects.some(
    (e) => e.includes("tBiJo(2000")));
});

test("onRefreshData hpMaxCount0: Monster/Props 兜底", () => {
  const d = openIn({ bossInfo: { bossVo: {
    hpMaxCount: 0, hpCurrent: 10,
    refreshTime: 0 } } });
  assert.equal(d.hpMaximum, 123456);
});

test("onRefreshData Monster 缺失抛错/重置已生效", () => {
  const d = openIn({ monster: {},
    bossInfo: { bossVo: {
      hpMaxCount: 0, hpCurrent: 10,
      refreshTime: 0 } } });
  assert.equal(d.threw, true);
  assert.match(d.throwStage, /Monster/);
  assert.equal(d.hpValue, null);
  assert.equal(d.parts.imgDead.source, "kf_cy_bg6");
});

test("onRefreshData bossVo 缺失抛错", () => {
  const d = openIn({ bossInfo: {} });
  assert.equal(d.threw, true);
  assert.match(d.throwStage, /bossVo/);
});

test("死怪倒计时: bg5/bg4/立即刷/挂1秒定时器", () => {
  const d = openIn({ serverTimeMs: 100000,
    bossInfo: { bossVo: {
      hpMaxCount: 999, hpCurrent: 0,
      refreshTime: 100000 + 3661000 } } });
  assert.equal(d.parts.bg_boss.source, "kf_cy_bg5_png");
  assert.equal(d.parts.imgDead.source, "kf_cy_bg4");
  assert.equal(d.parts.txt_refresh.visible, true);
  assert.match(d.parts.txt_refresh.text,
    /倒计时：01:01:01/);
  assert.equal(d.countdownTime, 3660);
  assert.ok(d.effects.some(
    (e) => e.includes("tBiJo(1000")));
});

test("倒计时初始1秒: update 后0不挂定时器不发包", () => {
  const d = openIn({ serverTimeMs: 0,
    bossInfo: { bossVo: {
      hpMaxCount: 9, hpCurrent: 0,
      refreshTime: 1000 } } });
  assert.equal(d.countdownTime, 0);
  assert.ok(!d.effects.some(
    (e) => e.includes("tBiJo(1000")));
  assert.equal(d.effects.filter(
    (e) => e === "send_49_1()透出").length, 1);
});

test("updateCountdownTime 到0: 发49_1 后仍再减", () => {
  let d = openIn({ serverTimeMs: 0,
    bossInfo: { bossVo: {
      hpMaxCount: 9, hpCurrent: 0,
      refreshTime: 2000 } } });
  d = ev(d, "updateCountdownTime");
  assert.equal(d.countdownTime, 0);
  d = ev(d, "updateCountdownTime");
  assert.equal(d.countdownTime, -1);
  assert.ok(d.effects.filter(
    (e) => e === "send_49_1()透出").length >= 2);
});

test("onClick btn_go 发49_2 不查时段/closeBtn 关", () => {
  const d = dimensionBossSkinData({ event: "open",
    params: { serverSecOfDay: 0 } });
  const d2 = ev(d, "onClick", { which: "btn_go" });
  assert.ok(d2.effects.some(
    (e) => e.includes("send_49_2(7,900)")));
  const d3 = ev(d2, "onClick", { which: "closeBtn" });
  assert.equal(d3.closed, true);
});

test("onEnterMap: mold7未成功关类/mold异不动/行缺失抛", () => {
  const d = openIn();
  const a = ev(d, "onEnterMap",
    { bossRow: { mold: 7 }, isSuccess: 0 });
  assert.equal(a.closed, true);
  const b = ev(d, "onEnterMap",
    { bossRow: { mold: 1 }, isSuccess: 0 });
  assert.equal(b.closed, false);
  const c = ev(d, "onEnterMap", {});
  assert.equal(c.threw, true);
  assert.match(c.throwStage, /n\.mold/);
});

test("close 不重置 bossConfig/旧文", () => {
  const d = ev(openIn(), "close");
  assert.equal(d.closed, true);
  assert.equal(d.bossConfig.Serial, 7);
  assert.equal(d.parts.actTime.text,
    "活动时间 10:30:00-10:50:00   ");
  assert.ok(d.effects.some(
    (e) => e.includes("removeAll")));
});

test("ListItem childrenCreated/dataChanged 角标121/122", () => {
  let d = dimensionBossSkinData({
    skin: "DimensionBossListItemSkin",
    event: "childrenCreated" });
  d = ev(d, "dataChanged", { data: {
    title: "kf_cy_ydj",
    list1: [{ type: 0, id: 9001, count: 3 }],
    list2: undefined } });
  assert.equal(d.parts.imgTitle.source, "kf_cy_ydj");
  assert.equal(d.listData.list1[0].imgNuBgSource,
    "yan_121");
  assert.equal(d.listData.list1[0].imgNuBgVisible,
    true);
  assert.equal(d.listData.list1[0].itemCountText, "3");
  assert.equal(d.listData.list2.length, 0);
});

test("ListItem data 假残留/removeFromStage 清表留标题", () => {
  let d = dimensionBossSkinData({
    skin: "DimensionBossListItemSkin",
    event: "dataChanged",
    params: { data: { title: "kf_cy_cyj",
      list1: [{ type: 0, id: 9999, count: 1 }],
      list2: [{ type: 2, id: 2, count: 5 }] } } });
  // StdItems 行缺失残留默认但角标照覆盖
  assert.equal(d.listData.list1[0].stdMissing, true);
  assert.equal(d.listData.list1[0].imgNuBgSource,
    "yan_121");
  assert.equal(d.listData.list2[0].imgNuBgSource,
    "yan_122");
  const d2 = ev(d, "dataChanged", { data: null });
  assert.equal(d2.parts.imgTitle.source, "kf_cy_cyj");
  const d3 = ev(d2, "$onRemoveFromStage");
  assert.equal(d3.listData.list1.length, 0);
  assert.equal(d3.parts.imgTitle.source, "kf_cy_cyj");
});

test("RoleInfo open: 三表实际奖励/人数计数", () => {
  const d = dimensionBossSkinData({
    skin: "DimensionBossRoleInfoSkin",
    event: "open",
    params: { entities: {
      a: { isCharRole: true },
      b: { isCharRole: false },
      c: { isCharRole: 1 } } } });
  assert.equal(d.roleLists.list1.length, 1);
  assert.equal(d.roleLists.list3[0].itemCountText,
    "10");
  assert.equal(d.roleCount, 2);
  assert.equal(d.parts.labRoleNum.text,
    "当前剩余人数：2");
  assert.equal(d.touchEnabled, false);
  assert.ok(d.pendingSegments
    .includes("platformPosition"));
});

test("RoleInfo 表空 open 抛错/labRoleNum 残留", () => {
  const d = dimensionBossSkinData({
    skin: "DimensionBossRoleInfoSkin",
    event: "open", params: { cfgList: [] } });
  assert.equal(d.threw, true);
  assert.match(d.throwStage, /ascription/);
  assert.equal(d.parts.labRoleNum.text,
    "当前玩家数量：100");
});

test("RoleInfo updateView 实体表 null 计数0", () => {
  const d = dimensionBossSkinData({
    skin: "DimensionBossRoleInfoSkin",
    event: "updateView", params: {} });
  assert.equal(d.roleCount, 0);
  assert.equal(d.parts.labRoleNum.text,
    "当前剩余人数：0");
});

test("listItemsFor/apply/signature 合成清单", () => {
  const d = openIn();
  const forFn = dimensionBossListItemsFor(d);
  const items = forFn({ tag: "List",
    itemRendererSkinName: "ItemBaseSkin",
    id: "list1",
    path: "rewardItem1@DimensionBossListItemSkin/list1" });
  assert.equal(items.length, 2);
  assert.equal(forFn({ tag: "Group" }), null);
  const list = { items: [
    { id: "btn_go", path: "btn_go", tag: "Button",
      label: { text: "参与" }, visible: true },
    { id: "actTime", path: "actTime", tag: "Label",
      label: { text: "" }, visible: true },
  ] };
  const stats = applyDimensionBossSkinData(list, d);
  assert.ok(stats.hostMissing.includes("hpBar"));
  assert.equal(list.items[0].label.text, "立即参与");
  assert.ok(dimensionBossSkinSignature(d)
    .includes("DimensionBossView.open"));
});
