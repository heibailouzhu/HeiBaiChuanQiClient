// 360 福利双宿主
// 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// fuli360=sample[0-2|-empty]。
// 配置/info 为合成样本,
// 真实 Platform360Config={}。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  FULI360_WIN_SKIN,
  FULI360_ATTEST_SKIN,
  FULI360_ENTRIES,
  FULI360_TEXTS,
  fuli360RuleIcons,
  fuli360SkinData,
  fuli360ListItemsFor,
  applyFuli360SkinData,
  fuli360SkinSignature,
} from "../src/fuli360_skin_data.mjs";

const synthConfig = {
  reward1: {
    1: { id: 1001, count: 1 },
    2: { id: 1002, count: 2 },
    3: { id: 1003, count: 3 } },
  authentication: [
    { id: 2001, count: 1 },
    { id: 2002, count: 1 } ],
};
const info = (daw, fcm, gift) => ({
  dawanjiaFlag: daw, fcm,
  fcmGiftFlag: gift });
const openBoth = (env, extra = []) =>
  fuli360SkinData({
    env,
    events: [{ type: "initUI" },
      { type: "openAttest" },
      { type: "openDawanjia" },
      ...extra] });

test("空态未赋值: 双皮肤/双入口 level999与1, 未赋值13", () => {
  const d = fuli360SkinData({});
  assert.equal(FULI360_WIN_SKIN.width, null);
  assert.equal(FULI360_ATTEST_SKIN.width, 1027);
  assert.equal(FULI360_ATTEST_SKIN.height, 690);
  assert.equal(FULI360_ENTRIES[0].id, 80);
  // 大玩家入口 level999 照录
  assert.equal(FULI360_ENTRIES[0].level, 999);
  assert.equal(FULI360_ENTRIES[1].id, 89);
  assert.equal(FULI360_ENTRIES[1].level, 1);
  assert.deepEqual(
    FULI360_ENTRIES[0].pfIDArray, [10001]);
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 13);
  // 两窗红点皮肤默认显
  assert.equal(d.dawRedVisible, true);
  assert.equal(d.attRedVisible, true);
});

test("RuleIcon: 认证已领检查顺手关窗, 大玩家已领点击走openDawanjia", () => {
  const un = fuli360RuleIcons({
    info: { dawanjiaFlag: 0,
      fcmGiftFlag: 0, fcm: 1 } });
  assert.equal(un.dawanjia.showIcon, true);
  assert.equal(un.dawanjia.redPoint, 1);
  assert.equal(un.dawanjia.clickAction,
    "openView");
  assert.equal(un.attestation.showIcon, true);
  assert.equal(un.attestation.redPoint, 1);
  assert.equal(
    un.attestation.closeAttestOnCheck, false);
  const done = fuli360RuleIcons({
    info: { dawanjiaFlag: 1,
      fcmGiftFlag: 1, fcm: 1 } });
  // 大玩家已领仍挂, 点击外链
  assert.equal(done.dawanjia.showIcon, true);
  assert.equal(done.dawanjia.redPoint, 0);
  assert.equal(done.dawanjia.clickAction,
    "openDawanjia");
  // 认证已领不挂且关窗副作用
  assert.equal(done.attestation.showIcon,
    false);
  assert.equal(
    done.attestation.closeAttestOnCheck, true);
  const none = fuli360RuleIcons({});
  assert.equal(none.dawanjia.showIcon, false);
  assert.equal(none.attestation.showIcon,
    false);
  assert.equal(none.attestation.redPoint, 0);
});

test("真实空表: reward1缺replaceAll清空, authentication缺itemList永不赋值", () => {
  const d = openBoth({
    config: {}, info: info(0, 0, 0),
    userCm: null });
  assert.deepEqual(d.dawAwardData, []);
  assert.equal(d.attItemData, null);
  assert.ok(!d.assigned
    .includes("att:itemList"));
  assert.equal(d.unassigned, 1);
  assert.equal(d.dawDescText,
    FULI360_TEXTS.common265);
  assert.equal(d.attDescText,
    FULI360_TEXTS.omission160);
  assert.deepEqual(d.attTabData,
    [{ txt: "认证礼包" }]);
  assert.equal(d.attTabSelected, 0);
});

test("合成配置: reward1逐键push三项, authentication两项赋值", () => {
  const d = openBoth({
    config: synthConfig,
    info: info(0, 1, 0) });
  assert.equal(d.dawAwardData.length, 3);
  assert.equal(d.dawAwardData[0].id, 1001);
  assert.equal(d.attItemData.length, 2);
  assert.equal(d.unassigned, 0);
  assert.equal(d.attGetVisible, true);
  assert.equal(d.attRedVisible, true);
  assert.equal(d.attReceiveVisible, false);
  assert.equal(d.attDescText,
    FULI360_TEXTS.omission161);
  assert.equal(d.dawOpen, true);
  assert.equal(d.viewSkinClass,
    "FuLi360WinSkin");
});

test("大玩家已领 open 自动关窗, 未领红点显", () => {
  const done = fuli360SkinData({
    env: { config: synthConfig,
      info: info(1, 1, 0) },
    events: [{ type: "openDawanjia" }] });
  assert.equal(done.branch,
    "openDawanjiaAutoClose");
  assert.equal(done.dawOpen, false);
  assert.equal(done.dawAutoClosed, true);
  assert.equal(done.viewSkinClass, null);
  assert.ok(done.pendingSegments
    .includes("closeView:FuLi360Win"));
  const un = fuli360SkinData({
    env: { config: {}, info: info(0, 0, 0) },
    events: [{ type: "openDawanjia" }] });
  assert.equal(un.dawRedVisible, true);
  assert.ok(un.assigned
    .includes("daw:redPoint"));
});

test("大玩家 info 空: 红点保持皮肤默认显不赋值, 点击照发send32_11", () => {
  const d = fuli360SkinData({
    env: { config: {}, info: null },
    events: [{ type: "openDawanjia" },
      { type: "clickDawanjiaGet" }] });
  assert.equal(d.dawOpen, true);
  assert.equal(d.dawRedVisible, true);
  assert.ok(!d.assigned
    .includes("daw:redPoint"));
  assert.equal(d.action, "send32_11");
  assert.ok(d.pendingSegments
    .includes("send:32_11"));
});

test("认证 giftInfo 空: updateInfo 无守卫读 fcm 抛, 三件已隐 desc 残留", () => {
  const d = fuli360SkinData({
    env: { config: synthConfig, info: null },
    events: [{ type: "openAttest" }] });
  assert.equal(d.branch, "openAttestThrow");
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "giftInfo.fcm");
  assert.equal(d.attGetVisible, false);
  assert.equal(d.attReceiveVisible, false);
  assert.equal(d.attRedVisible, false);
  assert.equal(d.attDescText, "");
  // tabBar/itemList/绑钮已赋值
  assert.equal(d.attTabData.length, 1);
  assert.equal(d.attItemData.length, 2);
  assert.equal(d.attBoundGet, true);
});

test("认证未认证未领: getBtn显红点隐 desc160, 点击走ActorInfoFunction只透出", () => {
  const d = openBoth({
    config: synthConfig,
    info: info(0, 0, 0), userCm: null },
    [{ type: "clickAttestGet" }]);
  assert.equal(d.attGetVisible, true);
  assert.equal(d.attRedVisible, false);
  assert.equal(d.attDescText,
    FULI360_TEXTS.omission160);
  assert.equal(d.action, "actorInfoFunction");
  assert.ok(d.pendingSegments
    .includes("external:ActorInfoFunction"));
});

test("认证已认证未领点击 send32_14(1,1); ActorInfoFunction 缺时未认证点击静默", () => {
  const d = openBoth({
    config: synthConfig,
    info: info(0, 1, 0) },
    [{ type: "clickAttestGet" }]);
  assert.equal(d.action, "send32_14");
  assert.ok(d.pendingSegments
    .includes("send:32_14:1,1"));
  const noFn = openBoth({
    config: {}, info: info(0, 0, 0),
    userCm: null, hasActorInfoFn: false },
    [{ type: "clickAttestGet" }]);
  assert.equal(noFn.action, "none");
});

test("认证已领: receiveImg显 getBtn隐 desc161, 隐钮点击照弹Tips152手机礼包文案", () => {
  const d = openBoth({
    config: {}, info: info(1, 1, 1) },
    [{ type: "clickAttestGet" }]);
  assert.equal(d.attReceiveVisible, true);
  assert.equal(d.attGetVisible, false);
  assert.equal(d.attDescText,
    FULI360_TEXTS.omission161);
  assert.equal(d.tip, "已经领取过了手机礼包了");
  assert.equal(d.action, "tip");
  // 大玩家同批自动关
  assert.equal(d.dawAutoClosed, true);
});

test("fcm getter: _fcm为0走window.userInfo.cm parseInt, userInfo缺抛", () => {
  const viaCm = fuli360SkinData({
    env: { config: {}, info: info(0, 0, 0),
      userCm: "1" },
    events: [{ type: "openAttest" },
      { type: "clickAttestGet" }] });
  assert.equal(viaCm.attDescText,
    FULI360_TEXTS.omission161);
  assert.equal(viaCm.action, "send32_14");
  const missing = fuli360SkinData({
    env: { config: {}, info: info(0, 0, 0),
      userCm: undefined },
    events: [{ type: "openAttest" }] });
  assert.equal(missing.threw, true);
  assert.equal(missing.throwStage,
    "fcm:window.userInfo");
  // getBtn 已显、红点未定
  assert.equal(missing.attGetVisible, true);
});

test("fcm=2 三口径不一致: desc已认证红点亮, 点击不走send走ActorInfoFunction", () => {
  const d = openBoth({
    config: {}, info: info(0, 2, 0) },
    [{ type: "clickAttestGet" }]);
  assert.equal(d.attDescText,
    FULI360_TEXTS.omission161);
  assert.equal(d.attRedVisible, true);
  assert.equal(d.action, "actorInfoFunction");
});

test("tabChange 空函数; 未绑点击静默; close 解绑且认证清 giftInfo", () => {
  const d = openBoth({
    config: synthConfig,
    info: info(0, 1, 0) },
    [{ type: "tabChange" }]);
  assert.equal(d.branch, "tabChangeNoop");
  assert.equal(d.attTabSelected, 0);
  const unbound = fuli360SkinData({
    events: [{ type: "clickAttestGet" },
      { type: "clickDawanjiaGet" }] });
  assert.equal(unbound.action, "none");
  const closed = openBoth({
    config: {}, info: info(0, 1, 0) },
    [{ type: "closeAttest" },
     { type: "closeDawanjia" }]);
  assert.equal(closed.attBoundGet, false);
  assert.equal(closed.attGiftInfoNull, true);
  assert.equal(closed.dawBoundGet, false);
  assert.equal(closed.dawOpen, false);
});

test("部件缺失抛错截断: 大玩家绑钮缺 desc已赋; 认证 tabBar 缺全不赋", () => {
  const daw = fuli360SkinData({
    env: { config: synthConfig,
      info: info(0, 1, 0) },
    hosts: { dawBtnGet: false },
    events: [{ type: "openDawanjia" }] });
  assert.equal(daw.throwStage,
    "daw:btnGetGfit.bind");
  assert.equal(daw.dawDescText,
    FULI360_TEXTS.common265);
  assert.equal(daw.dawAwardData.length, 3);
  assert.equal(daw.dawOpen, false);
  const att = fuli360SkinData({
    env: { config: synthConfig,
      info: info(0, 1, 0) },
    hosts: { attTabBar: false },
    events: [{ type: "openAttest" }] });
  assert.equal(att.throwStage,
    "att:tabBar.dataProvider");
  assert.equal(att.attTabData, null);
  assert.equal(att.attItemData, null);
});

test("apply 合并大玩家子清单: 显隐/文案/绑钮落点, listItemsFor 行数, signature", () => {
  const attSkin = parseExmlSkin(
    `<?xml version="1.0"?>
<e:Skin class="Fuli360AttestationWinSkin"
  width="1027" height="690"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <e:Image id="dragDropUI"
    source="apay_bg2_png" />
  <e:Group id="infoGrp" width="675"
    height="540" x="270" y="117">
    <e:Label id="descLab" text="旧" />
    <e:List id="itemList"
      itemRendererSkinName="FuLi4366ItemSkin">
      <e:layout><e:HorizontalLayout
        gap="20" /></e:layout>
    </e:List>
    <e:Button id="getBtn" label=""
      icon="fl_jhm_btn_1"
      skinName="Btn0Skin"
      width="137" height="56" />
    <app:RedDotControl id="redPoint" />
    <e:Image id="receiveImg"
      source="apay_yilingqu" />
  </e:Group>
  <e:Scroller id="btnScroller"
    width="185" height="536">
    <e:TabBar id="tabBar" width="200"
      height="200"
      itemRendererSkinName="FuliLuDaShiGiftTabSkin2">
      <e:layout><e:VerticalLayout
        gap="-3" /></e:layout>
    </e:TabBar>
  </e:Scroller>
  <e:Button id="closeBtn" label=""
    width="61" height="57" />
</e:Skin>`);
  const dawSkin = parseExmlSkin(
    `<?xml version="1.0"?>
<e:Skin class="FuLi360WinSkin"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <e:Image source="bg_360dawanjia_png" />
  <e:Label id="descLab" text="旧" />
  <e:Button id="btnClose" label="" />
  <e:Button id="btnGetGfit" label="" />
  <app:RedDotControl id="redPoint" />
  <e:List id="itemList"
    itemRendererSkinName="ItemBaseSkin">
    <e:layout><e:HorizontalLayout
      gap="20" /></e:layout>
  </e:List>
</e:Skin>`);
  const d = openBoth({
    config: synthConfig,
    info: info(0, 0, 0), userCm: null },
    [{ type: "clickAttestGet" }]);
  const itemsFor = fuli360ListItemsFor(d);
  assert.equal(itemsFor(
    { id: "tabBar", path: "tabBar" }).length, 1);
  assert.equal(itemsFor(
    { id: "itemList", path: "itemList" })
    .length, 2);
  assert.equal(itemsFor(
    { id: "itemList",
      path: "fuli360/itemList" }).length, 3);
  const list = buildDrawList(attSkin,
    { listItemsFor: itemsFor });
  const sub = buildDrawList(dawSkin,
    { listItemsFor: itemsFor });
  const stats = applyFuli360SkinData(
    list, d, { subList: sub });
  assert.equal(stats.hostMissing.length, 0);
  assert.ok(stats.subNodes > 0);
  assert.equal(stats.unassigned, 0);
  const attDesc = list.items.find(
    (i) => i.id === "descLab"
      && !i.path.includes("fuli360/"));
  assert.equal(attDesc.text,
    FULI360_TEXTS.omission160);
  const dawDesc = list.items.find(
    (i) => i.id === "descLab"
      && i.path.includes("fuli360/"));
  assert.equal(dawDesc.text,
    FULI360_TEXTS.common265);
  const get = list.items.find(
    (i) => i.id === "getBtn");
  assert.equal(get.visible, true);
  assert.equal(get.runtimeData.bound, true);
  const recv = list.items.find(
    (i) => i.id === "receiveImg");
  assert.equal(recv.visible, false);
  assert.ok(fuli360SkinSignature(d)
    .includes("actorInfoFunction"));
  assert.equal(fuli360SkinSignature(null),
    "none");
});
