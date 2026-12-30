// YY 平台福利入口
// YYPlatformFuLiWinSkin 双宿主
// 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// yyfuli=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  YY_FULI_SKIN,
  YY_PLAY_FUN_CONFIG,
  YY_FULI_LISTENERS,
  yyGetValueAtBit,
  yyUpdateYYRed,
  yyDaTingBtn,
  yyPlatformFuliSkinData,
  yyPlatformFuliListItemsFor,
  applyYyPlatformFuliSkinData,
  yyPlatformFuliSkinSignature,
} from "../src/yy_platform_fuli_skin_data.mjs";

const RED_ENV = {
  pfID: 10001, loginWay: 1,
  yyInfo: { YYNoviceGift: 0 },
  activity10027: { id: 10027 } };

test("空态未赋值: 72x72, 三条子钮配置, 监听序, 未赋值4", () => {
  const d = yyPlatformFuliSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(YY_FULI_SKIN.width, 72);
  assert.equal(YY_FULI_SKIN.height, 72);
  assert.equal(d.className,
    "YYPlatformFuLiWin");
  assert.equal(d.ruleClassName,
    "YYPlatformFuLiRuleIcon");
  assert.deepEqual(
    Object.values(YY_PLAY_FUN_CONFIG)
      .map((r) => [r.id, r.icon, r.view]),
    [[1, "icon_dttq",
      "app.YYLobbyPrivilegesWin"],
     [2, "icon_yyhy", "app.YYMemberWin"],
     [3, "icon_wxhb", "app.YYWxGiftWin"]]);
  assert.deepEqual(YY_FULI_LISTENERS.red,
    ["post_25_9", "post_25_10",
     "post_25_1", "post_25_2",
     "post_25_3", "post_25_4",
     "post_25_5"]);
  assert.equal(d.iconGrpVisible, false);
  assert.equal(d.unassigned, 4);
});

test("createTar: icon_ptfl/ID34+三钮全在绑钮", () => {
  const d = yyPlatformFuliSkinData({
    env: RED_ENV,
    events: [{ type: "createTar" }] });
  assert.equal(d.icon, "icon_ptfl");
  assert.equal(d.iconAssigned, true);
  assert.equal(d.entryId, 34);
  assert.deepEqual(
    d.buttons.map((b) => b.type),
    [1, 2, 3]);
  assert.ok(d.buttons.every(
    (b) => b.bound && !b.redVisible));
  assert.deepEqual(d.skipped, []);
});

test("icon setter: _icon先赋, iconDisplay缺失后抛", () => {
  const bad = yyPlatformFuliSkinData({
    hosts: { iconDisplay: false },
    events: [{ type: "icon",
      value: "icon_ptfl" }] });
  assert.equal(bad.icon, "icon_ptfl");
  assert.equal(bad.iconAssigned, false);
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "iconDisplay.source");
});

test("addBtnArr重跑: 先解绑旧子再重建", () => {
  const d = yyPlatformFuliSkinData({
    env: RED_ENV,
    events: [{ type: "createTar" },
      { type: "addBtnArr" }] });
  assert.equal(d.addBtnArrCount, 2);
  assert.equal(d.unbindCount, 3);
  assert.equal(d.buttons.length, 3);
  const bad = yyPlatformFuliSkinData({
    hosts: { arrGrp: false },
    events: [{ type: "addBtnArr" }] });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "arrGrp.numChildren");
  assert.equal(bad.addBtnArrCount, 0);
});

test("yyDaTingBtn: YYInfo缺/新手假返1, 空member表真必返0关窗", () => {
  assert.equal(yyDaTingBtn(
    {}, YY_PLAY_FUN_CONFIG).value, 1);
  assert.equal(yyDaTingBtn(
    { yyInfo: { YYNoviceGift: 0 },
      memberConfig: {} },
    YY_PLAY_FUN_CONFIG).value, 1);
  const r = yyDaTingBtn(
    { yyInfo: { YYNoviceGift: 1 },
      memberConfig: {} },
    YY_PLAY_FUN_CONFIG);
  assert.equal(r.value, 0);
  assert.equal(r.closeLobby, true);
});

test("yyDaTingBtn三组逐位: 未领返1, 全领返0, 无id1返undefined", () => {
  const cfg = {
    memberConfig: {
      loginGift: { 1: {}, 2: {} },
      levelGift: { 1: {} },
      nobleGift: { 1: {} } } };
  const unclaimed = yyDaTingBtn({
    ...cfg,
    yyInfo: { YYNoviceGift: 1,
      YYLoginGift: 1, YYLevelGift: 1,
      YYNobleGift: 1 } },
    YY_PLAY_FUN_CONFIG);
  assert.equal(unclaimed.value, 1);
  const claimed = yyDaTingBtn({
    ...cfg,
    yyInfo: { YYNoviceGift: 1,
      YYLoginGift: 3, YYLevelGift: 1,
      YYNobleGift: 1 } },
    YY_PLAY_FUN_CONFIG);
  assert.equal(claimed.value, 0);
  assert.equal(yyDaTingBtn(
    { yyInfo: { YYNoviceGift: 1 } },
    { 2: YY_PLAY_FUN_CONFIG[2] }).value,
    undefined);
  assert.equal(0 == undefined, false);
  assert.equal(yyGetValueAtBit(4, 3), 1);
  assert.equal(yyGetValueAtBit(4, 2), 0);
});

test("id1全领+id3活动缺: 只剩会员钮并透出关两窗", () => {
  const d = yyPlatformFuliSkinData({
    env: {
      yyInfo: { YYNoviceGift: 1 },
      activity10027: null,
      openWins: {
        YYWxGiftWin: true,
        YYLobbyPrivilegesWin: true } },
    events: [{ type: "createTar" }] });
  assert.deepEqual(
    d.buttons.map((b) => b.type), [2]);
  assert.deepEqual(d.skipped, [1, 3]);
  assert.ok(d.pendingSegments.includes(
    "closeView:app.YYLobbyPrivilegesWin"));
  assert.ok(d.pendingSegments.includes(
    "closeView:app.YYWxGiftWin"));
  assert.equal(d.openWins.YYWxGiftWin,
    false);
});

test("updateYYRed真实空表: type1仅n1可红, type2恒0", () => {
  assert.equal(yyUpdateYYRed(
    RED_ENV, 1, 1), 1);
  for (const n of [2, 3, 4])
    assert.equal(yyUpdateYYRed(
      RED_ENV, 1, n), 0);
  assert.equal(yyUpdateYYRed(
    { ...RED_ENV,
      yyMemberInfo: { isYYVip: 1 } },
    2, 1), 0);
  assert.equal(yyUpdateYYRed(
    { ...RED_ENV, pfID: 9999 }, 1, 1), 0);
  assert.equal(yyUpdateYYRed(
    { ...RED_ENV, loginWay: null },
    1, 1), 0);
});

test("updateBtnRed: type1查1-4/type2查1-3/type3不查, 返最后正值非计数", () => {
  const d = yyPlatformFuliSkinData({
    env: {
      ...RED_ENV,
      yyMemberInfo: { isYYVip: 1,
        YYVipLv: 5, newServerGift: 0 },
      vipConfig: {
        newServerGiftDisplay: {
          0: { 1: { viplvl: 1,
            index: 1 } } } } },
    events: [{ type: "createTar" },
      { type: "updateRed" }] });
  assert.deepEqual(d.redChecks, [
    "1/1=1", "1/2=0", "1/3=0", "1/4=0",
    "2/1=1", "2/2=0", "2/3=0"]);
  assert.deepEqual(
    d.buttons.map((b) => b.redVisible),
    [true, true, false]);
  assert.equal(d.redReturn, 1);
});

test("updateBtnRed子钮redImage缺失先抛; type假跳查", () => {
  const bad = yyPlatformFuliSkinData({
    env: RED_ENV,
    hosts: { childRedImage: false },
    events: [{ type: "createTar" },
      { type: "updateRed" }] });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "child.redImage.visible");
  const zero = yyPlatformFuliSkinData({
    config: { 9: { id: 0,
      icon: "x", view: "app.X" } },
    events: [{ type: "addBtnArr" },
      { type: "updateRed" }] });
  assert.deepEqual(zero.redChecks, []);
  assert.equal(zero.redReturn, 0);
});

test("clickChild: YYClick置位+openView透出, 未绑不达", () => {
  const d = yyPlatformFuliSkinData({
    env: RED_ENV,
    events: [{ type: "createTar" },
      { type: "clickChild",
        childType: 2 }] });
  assert.equal(d.yyClick, true);
  assert.equal(d.action, "openView");
  assert.ok(d.pendingSegments.includes(
    "openView:app.YYMemberWin"));
  const unbound = yyPlatformFuliSkinData({
    events: [{ type: "clickChild",
      childType: 2 }] });
  assert.equal(unbound.branch,
    "clickChildUnbound");
  assert.equal(unbound.yyClick, false);
});

test("clickRule: toggle展开收起; YYClick真被吞清位不toggle", () => {
  const open = yyPlatformFuliSkinData({
    env: RED_ENV,
    events: [{ type: "createTar" },
      { type: "clickRule" }] });
  assert.equal(open.iconGrpVisible, true);
  assert.equal(open.tweenCount, 1);
  const swallowed = yyPlatformFuliSkinData({
    env: RED_ENV, prev: open,
    events: [{ type: "clickChild",
        childType: 1 },
      { type: "clickRule" }] });
  assert.equal(swallowed.branch,
    "clickRuleSwallow");
  assert.equal(swallowed.yyClick, false);
  assert.equal(swallowed.iconGrpVisible,
    true);
  const shut = yyPlatformFuliSkinData({
    env: RED_ENV, prev: swallowed,
    events: [{ type: "clickRule" }] });
  assert.equal(shut.iconGrpVisible, false);
  const bad = yyPlatformFuliSkinData({
    hosts: { iconGrp: false },
    events: [{ type: "clickRule" }] });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "iconGrp.visible");
});

test("checkRed首建双addBtnArr; updateRule连调两次父红点赋值", () => {
  const d = yyPlatformFuliSkinData({
    env: RED_ENV,
    events: [{ type: "checkRed" }] });
  assert.equal(d.createTarCount, 1);
  assert.equal(d.addBtnArrCount, 2);
  assert.equal(d.redReturn, 1);
  const u = yyPlatformFuliSkinData({
    env: RED_ENV,
    events: [{ type: "createTar" },
      { type: "clickRule" },
      { type: "updateRule" }] });
  assert.equal(u.addBtnArrCount, 3);
  assert.equal(u.parentRedVisible, true);
  assert.equal(u.parentRedSource,
    "common_hongdian");
  assert.equal(u.unassigned, 0);
  const off = yyPlatformFuliSkinData({
    env: { activity10027: {} },
    events: [{ type: "updateRule" }] });
  assert.equal(off.parentRedVisible, false);
  assert.equal(off.parentRedSource,
    "common_chengdian");
});

test("checkShowIcon恒false; 未知事件pending; apply仿皮肤核赋值", () => {
  const skin = parseExmlSkin(
    `<e:Skin class="YYPlatformFuLiWinSkin" `
    + `xmlns:e="http://ns.egret.com/eui" `
    + `width="72" height="72" `
    + `states="up,down">`
    + `<e:Image id="iconDisplay" `
    + `source=""/>`
    + `<e:Image id="redImage" `
    + `source="common_hongdian"/>`
    + `<e:Group id="iconGrp" `
    + `visible="false">`
    + `<e:Group id="arrGrp"/>`
    + `</e:Group></e:Skin>`);
  const list = buildDrawList(skin, {});
  const data = yyPlatformFuliSkinData({
    env: RED_ENV,
    events: [{ type: "createTar" },
      { type: "clickRule" },
      { type: "updateRule" },
      { type: "checkShowIcon" },
      { type: "bogus" }] });
  assert.equal(data.showIcon, false);
  assert.equal(data.isShow, false);
  assert.equal(data.branch, "unknownEvent");
  assert.ok(data.pendingSegments
    .includes("unknownEvent"));
  const stats = applyYyPlatformFuliSkinData(
    list, data, {});
  assert.equal(stats.hostMissing.length, 0);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items
    .find((i) => i.id === id);
  assert.equal(
    byId("iconDisplay").runtimeData.source,
    "icon_ptfl");
  assert.equal(byId("redImage").visible,
    true);
  assert.equal(byId("iconGrp").visible,
    true);
  assert.equal(
    byId("arrGrp").runtimeData
      .buttons.length, 3);
  assert.equal(
    yyPlatformFuliListItemsFor(data)(),
    null);
  assert.match(
    yyPlatformFuliSkinSignature(data),
    /YYPlatformFuLiWin/);
  assert.equal(
    yyPlatformFuliSkinSignature(null),
    "none");
});
