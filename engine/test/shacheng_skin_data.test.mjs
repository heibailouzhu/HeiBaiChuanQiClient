// scStarcraft 目录一皮肤 1:1 数据赋值测试:
// ShaChengStarcraftWinSkin 单宿主三活动,
// check shacheng=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SHACHENG_SKINS,
  shachengSkinData,
  shachengListItemsFor,
  applyShachengSkinData,
  shachengSkinSignature,
  shachengCdText,
  shachengPlainText,
} from "../src/shacheng_skin_data.mjs";

// 2026-12-30 周三 / 2027-01-03 周日 /
// 2027-01-04 周一 (本地时区构造)
const WED_1910 = new Date(2026, 11, 30, 19, 10).getTime();
const WED_2100 = new Date(2026, 11, 30, 21, 0).getTime();
const SUN_1910 = new Date(2027, 0, 3, 19, 10).getTime();
const MON_1910 = new Date(2027, 0, 4, 19, 10).getTime();

const openWin = (params) => shachengSkinData({
  event: "open",
  prev: shachengSkinData({
    event: "initUI", params }),
  params });

test("皮肤元数据: 912x646/单宿主/引用数/默认隐", () => {
  const m = SHACHENG_SKINS.ShaChengStarcraftWinSkin;
  assert.equal(Object.keys(SHACHENG_SKINS).length, 1);
  assert.equal(m.width, 912);
  assert.equal(m.height, 646);
  assert.equal(m.host, "app.ShaChengStarcraftWin");
  assert.equal(m.exmlRefs, 0);
  assert.equal(m.jsRefs, 1);
  assert.equal(m.parts.tabGrp1.visible, false);
  assert.equal(m.parts.imgModel0.source, "sbk_czp1");
  assert.equal(m.parts.receliveBtn.text, "领  取");
});

test("空态: 未赋值全部件, 默认 actID13", () => {
  const d = shachengSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.actID, 13);
  assert.equal(d.isHaveGuild, false);
  assert.equal(d.unassigned, Object.keys(
    SHACHENG_SKINS.ShaChengStarcraftWinSkin.parts).length);
});

test("initUI: 标题沙城争霸 + 渲染器透出", () => {
  const d = shachengSkinData({ event: "initUI" });
  assert.equal(d.title, "沙城争霸");
  assert.equal(d.parts.dragDropUI.text, "沙城争霸");
  assert.ok(d.effects.includes(
    "renderers:TradeLineTabView/ItemBase"));
});

test("open act13: 周三未到 CD1小时 + 奖励6/3 + 隐名", () => {
  const d = openWin({ sectionOpenDay: 10, level: 60,
    serverTimeMs: WED_1910 });
  assert.equal(d.actID, 13);
  assert.equal(d.cdRemainMs, 3600000);
  assert.match(d.parts.actTimeLab.text, /01小时00分钟/);
  assert.equal(d.rewards.length, 6);
  assert.equal(d.czRewards.length, 3);
  assert.deepEqual(d.tabItems.map((t) => t.name),
    ["沙城争霸", "活动说明"]);
  assert.equal(d.parts.name0.visible, false);
  assert.equal(d.parts.appoint1.visible, false);
  assert.equal(d.parts.tabGrp0.visible, true);
  assert.equal(d.parts.tabGrp1.visible, false);
  assert.ok(d.effects.includes("send_10_25透出"));
  assert.ok(d.effects.includes("send_26_66透出"));
  assert.match(d.parts.actTimeLab2.text, /开服第3天首沙/);
});

test("open act41: 开服<=3 首沙每日型 CD", () => {
  const d = openWin({ sectionOpenDay: 3, level: 60,
    serverTimeMs: MON_1910 });
  assert.equal(d.actID, 41);
  assert.equal(d.cdRemainMs, 3600000);
  assert.equal(d.rewards.length, 6);
});

test("open act26: 跨服周日 + 奖励5/1", () => {
  const d = openWin({ sectionOpenDay: 30, level: 1,
    isCross: true, serverTimeMs: SUN_1910 });
  assert.equal(d.actID, 26);
  assert.equal(d.cdRemainMs, 3600000);
  assert.equal(d.rewards.length, 5);
  assert.equal(d.czRewards.length, 1);
  assert.match(d.parts.actTimeLab2.text, /跨服/);
});

test("open 优先级: 开服<=3 压过跨服标志", () => {
  const d = openWin({ sectionOpenDay: 3, level: 60,
    isCross: true, serverTimeMs: WED_1910 });
  assert.equal(d.actID, 41);
});

test("redDot: 活动进行中摘定时器", () => {
  const d = openWin({ sectionOpenDay: 10, level: 60,
    redDot: true, serverTimeMs: WED_1910 });
  assert.match(d.parts.actTimeLab.text, /活动进行中/);
  assert.ok(d.effects.includes("cdTimerRemove"));
  assert.equal(d.cdRemainMs, null);
});

test("isCheckOpen 假: openDay 差照录可为负", () => {
  const d = openWin({ sectionOpenDay: 10, level: 10,
    serverTimeMs: WED_1910 });
  assert.match(d.parts.actTimeLab.text, /-6天/);
});

test("周三已过: 拼 3天 (周六分支 f=3)", () => {
  const d = openWin({ sectionOpenDay: 10, level: 60,
    serverTimeMs: WED_2100 });
  assert.match(d.parts.actTimeLab.text, /3天后开启/);
});

test("周一/周日: 差2天 / 周日硬编码3天", () => {
  const mon = openWin({ sectionOpenDay: 10, level: 60,
    serverTimeMs: MON_1910 });
  assert.match(mon.parts.actTimeLab.text, /2天后开启/);
  const sun = openWin({ sectionOpenDay: 10, level: 60,
    serverTimeMs: SUN_1910 });
  assert.match(sun.parts.actTimeLab.text, /3天后开启/);
});

test("updateName: 空暂无/有行会/isHaveGuild 残留", () => {
  let d = openWin({ sectionOpenDay: 10, level: 60,
    serverTimeMs: WED_1910 });
  d = shachengSkinData({ event: "updateName", prev: d,
    params: { guildName: "" } });
  assert.match(d.parts.guildName.text, /沙城行会:暂无/);
  assert.equal(d.isHaveGuild, false);
  d = shachengSkinData({ event: "updateName", prev: d,
    params: { guildName: "黑白楼" } });
  assert.match(d.parts.guildName.text, /黑白楼/);
  assert.equal(d.isHaveGuild, true);
  d = shachengSkinData({ event: "updateName", prev: d,
    params: { guildName: "" } });
  assert.equal(d.isHaveGuild, true);
});

test("updateTab1Info: 城主+双副位 appoint 覆盖", () => {
  let d = openWin({ sectionOpenDay: 10, level: 60,
    serverTimeMs: WED_1910 });
  d = shachengSkinData({ event: "updateName", prev: d,
    params: { guildName: "黑白楼" } });
  d = shachengSkinData({
    event: "updateTab1Info", prev: d,
    params: { entries: [
      { type: 4, otherInfo: { name: "城主甲" } },
      { type: 3, otherInfo: { name: "副乙" } },
      { type: 3, otherInfo: { name: "副丙" } },
    ] } });
  assert.equal(d.parts.name0.text, "城主甲");
  assert.equal(d.parts.name0.visible, true);
  assert.equal(d.parts.imgModel0.visible, false);
  assert.equal(d.parts.name1.text, "副乙");
  assert.equal(d.parts.name2.text, "副丙");
  assert.equal(d.parts.appoint1.visible, false);
  assert.equal(d.parts.appoint2.visible, false);
  assert.deepEqual(d.modelsSet, [0, 1, 2]);
});

test("updateTab1Info: 无 otherInfo 跳过, 第三副位抛错", () => {
  let d = openWin({ sectionOpenDay: 10, level: 60,
    serverTimeMs: WED_1910 });
  d = shachengSkinData({
    event: "updateTab1Info", prev: d,
    params: { entries: [
      { type: 3 },
      { type: 9, otherInfo: { name: "x" } },
      { type: 3, otherInfo: { name: "副乙" } },
      { type: 3, otherInfo: { name: "副丙" } },
      { type: 3, otherInfo: { name: "副丁" } },
      { type: 4, otherInfo: { name: "城主甲" } },
    ] } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "imgModel3.visible");
  assert.equal(d.parts.name0.visible, false);
});

test("onChange: 页签1 切换, 其他下标残留", () => {
  let d = openWin({ sectionOpenDay: 10, level: 60,
    serverTimeMs: WED_1910 });
  d = shachengSkinData({ event: "onChange", prev: d,
    params: { index: 1 } });
  assert.equal(d.parts.tabGrp0.visible, false);
  assert.equal(d.parts.tabGrp1.visible, true);
  d = shachengSkinData({ event: "onChange", prev: d,
    params: { index: 5 } });
  assert.equal(d.parts.tabGrp1.visible, true);
});

test("tap: 领取发包透出, 前往沙城确认+飞鞋透出", () => {
  let d = openWin({ sectionOpenDay: 10, level: 60,
    serverTimeMs: WED_1910 });
  d = shachengSkinData({ event: "tap", prev: d,
    params: { target: "receliveBtn" } });
  assert.ok(d.effects.includes("send_10_24透出"));
  d = shachengSkinData({ event: "tap", prev: d,
    params: { target: "goBtn" } });
  assert.ok(d.effects.some(
    (e) => e.includes("确定前往沙巴克")));
  assert.ok(d.effects.includes("s_1_6:5,69透出"));
});

test("tap goBtn 跨服无 toflyid: 只弹确认无飞鞋", () => {
  let d = openWin({ sectionOpenDay: 30, level: 1,
    isCross: true, serverTimeMs: SUN_1910 });
  d = shachengSkinData({ event: "tap", prev: d,
    params: { target: "goBtn" } });
  assert.ok(d.effects.some(
    (e) => e.includes("确定前往沙巴克")));
  assert.ok(!d.effects.some(
    (e) => e.startsWith("s_1_6")));
});

test("updateCDTime 到期: 先赋 flow 后清 text", () => {
  let d = openWin({ sectionOpenDay: 10, level: 60,
    serverTimeMs: WED_1910 });
  d = shachengSkinData({
    event: "updateCDTime", prev: d,
    params: { remainMs: 0 } });
  assert.equal(d.parts.actTimeLab.text, "");
  assert.match(d.parts.actTimeLab.textFlow,
    /00小时00分钟/);
});

test("close: 已 open 销毁透出, 未 open 抛错照录", () => {
  const opened = shachengSkinData({
    event: "close",
    prev: openWin({ sectionOpenDay: 10, level: 60,
      serverTimeMs: WED_1910 }) });
  assert.equal(opened.closed, true);
  assert.equal(opened.threw, false);
  const fresh = shachengSkinData({ event: "close" });
  assert.equal(fresh.threw, true);
  assert.equal(fresh.throwStage,
    "roleInnerModel0.destory");
});

test("listItems/apply/signature/cdText/plain", () => {
  const d = openWin({ sectionOpenDay: 10, level: 60,
    serverTimeMs: WED_1910 });
  const itemsFor = shachengListItemsFor(d);
  assert.equal(itemsFor(
    { tag: "List", attrs: { id: "tabList" } })
    .length, 2);
  assert.equal(itemsFor(
    { tag: "List", attrs: { id: "actReward" } })[0]
    .skinName, "ItemBaseSkin");
  assert.equal(itemsFor(
    { tag: "List", attrs: { id: "dukeRewadr" } })
    .length, 3);
  const list = { items: [
    { id: "imgModel0", tag: "Image",
      path: "a/imgModel0", visible: true,
      image: { source: "sbk_czp1" } },
    { id: "guildName", tag: "Label",
      path: "a/guildName", visible: true,
      label: { text: "旧" } },
  ] };
  const stats = applyShachengSkinData(list, d);
  assert.equal(stats.tabItems, 2);
  assert.equal(stats.rewards, 6);
  assert.ok(stats.hostMissing.includes("tabList"));
  assert.equal(shachengCdText(3661000),
    "01小时01分钟");
  assert.equal(shachengPlainText(
    "|C:0x28ee01&T:活动进行中|"), "活动进行中");
  assert.equal(typeof shachengSkinSignature(d),
    "string");
});
