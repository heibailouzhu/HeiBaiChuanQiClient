// sogou 福利微端窗
// 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// fulisogoumicro=sample[0-2|-empty]。
// reward2 为合成样本, 真实
// PlatformSogouConfig={} 空表。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  FULI_SOGOU_MICRO_SKIN,
  FULI_SOGOU_MICRO_ENTRY,
  fuliSogouMicroRed,
  fuliSogouMicroRuleIcon,
  fuliSogouMicroSkinData,
  fuliSogouMicroListItemsFor,
  applyFuliSogouMicroSkinData,
  fuliSogouMicroSkinSignature,
} from "../src/fuli_sogou_micro_skin_data.mjs";

const SYNTH_REWARD2 = [
  { type: 1, id: 1, count: 100 },
  { type: 1, id: 2, count: 5 }];
const openWin = (env, extra = []) =>
  fuliSogouMicroSkinData({
    env,
    events: [{ type: "initUI" },
      { type: "open" }, ...extra] });

test("空态未赋值: 皮肤739x424/无PlayFun入口, 未赋值9", () => {
  const d = fuliSogouMicroSkinData({});
  assert.equal(FULI_SOGOU_MICRO_SKIN.width,
    739);
  assert.equal(FULI_SOGOU_MICRO_SKIN.height,
    424);
  assert.equal(FULI_SOGOU_MICRO_ENTRY, null);
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 9);
});

test("RuleIcon: 基类/info空不挂, flag非0摘图标并关窗", () => {
  const un = fuliSogouMicroRuleIcon({
    info: { microGiftFlag: 0 } });
  assert.equal(un.showIcon, true);
  assert.equal(un.closeMicroOnCheck, false);
  assert.deepEqual(un.ogSurv,
    ["post_26_28", "postSogouGift"]);
  const done = fuliSogouMicroRuleIcon({
    info: { microGiftFlag: 1 } });
  assert.equal(done.showIcon, false);
  assert.equal(done.closeMicroOnCheck, true);
  // flag=2 同样摘图标 (isGetAllMicro
  // 按 !=0 判, 与 open 按 ==1 不同)
  const two = fuliSogouMicroRuleIcon({
    info: { microGiftFlag: 2 } });
  assert.equal(two.showIcon, false);
  assert.equal(two.closeMicroOnCheck, true);
  assert.equal(fuliSogouMicroRuleIcon({
    info: { microGiftFlag: 0 },
    baseShow: false }).showIcon, false);
  assert.equal(
    fuliSogouMicroRuleIcon({}).showIcon,
    false);
});

test("getRed_microGift: flag0且(loginWay3或等级>50)才红", () => {
  const info = { microGiftFlag: 0 };
  assert.equal(fuliSogouMicroRed({
    info, loginWay: 3 }), true);
  assert.equal(fuliSogouMicroRed({
    info, loginWay: 0,
    payerLevel: 51 }), true);
  assert.equal(fuliSogouMicroRed({
    info, loginWay: 0,
    payerLevel: 50 }), false);
  assert.equal(fuliSogouMicroRed({
    info, loginWay: 0 }), false);
  assert.equal(fuliSogouMicroRed({
    info: { microGiftFlag: 1 },
    loginWay: 3 }), false);
  assert.equal(fuliSogouMicroRed({
    loginWay: 3 }), false);
});

test("loginWay3未领: 显领取钮+红点隐下载钮, 合成reward2两行", () => {
  const d = openWin({
    config: { reward2: SYNTH_REWARD2 },
    info: { microGiftFlag: 0 },
    loginWay: 3 });
  assert.equal(d.receiveVisible, true);
  assert.equal(d.microDownVisible, false);
  assert.equal(d.redVisible, true);
  assert.equal(d.receiveImgVisible, false);
  assert.equal(d.rewardCount, 2);
  assert.equal(d.unassigned, 0);
  assert.equal(d.boundReceive, true);
  assert.equal(d.boundClose, true);
});

test("loginWay3已领: receiveImg显红点隐, 点击照样send32_25", () => {
  const d = openWin({
    config: {},
    info: { microGiftFlag: 1 },
    loginWay: 3 },
    [{ type: "clickReceive" }]);
  assert.equal(d.receiveImgVisible, true);
  assert.equal(d.redVisible, false);
  // 真实空表 rewards 赋空列表
  assert.equal(d.rewardCount, 0);
  // 无已领守卫照录
  assert.equal(d.action, "send32_25");
  assert.ok(d.pendingSegments
    .includes("send:32_25"));
});

test("flag2口径不一致: 开窗红点显receiveImg不显, 图标却摘除", () => {
  const d = openWin({
    config: {},
    info: { microGiftFlag: 2 },
    loginWay: 3 });
  assert.equal(d.redVisible, true);
  assert.equal(d.receiveImgVisible, false);
  assert.equal(fuliSogouMicroRuleIcon({
    info: { microGiftFlag: 2 } })
    .closeMicroOnCheck, true);
});

test("非微端: 显下载钮, 等级>50红点/50不红/无payer不红", () => {
  const hi = openWin({
    config: {},
    info: { microGiftFlag: 0 },
    loginWay: 0, payerLevel: 51 });
  assert.equal(hi.microDownVisible, true);
  assert.equal(hi.receiveVisible, false);
  assert.equal(hi.redVisible, true);
  const edge = openWin({
    config: {},
    info: { microGiftFlag: 0 },
    loginWay: 2, payerLevel: 50 });
  assert.equal(edge.redVisible, false);
  const none = openWin({
    config: {},
    info: { microGiftFlag: 0 },
    loginWay: 1 });
  assert.equal(none.redVisible, false);
  // 非 loginWay3 点领取钮无事
  const click = openWin({
    config: {},
    info: { microGiftFlag: 0 },
    loginWay: 0, payerLevel: 99 },
    [{ type: "clickReceive" }]);
  assert.equal(click.action, "none");
});

test("下载点击: MicroDown+reporting只透出, isDown置1", () => {
  const d = openWin({
    config: {},
    info: { microGiftFlag: 0 },
    loginWay: 0 },
    [{ type: "clickMicroDown" }]);
  assert.equal(d.action, "microDown");
  assert.equal(d.isDown, 1);
  assert.ok(d.pendingSegments.includes(
    "external:MicroDownFunction"));
  assert.ok(d.pendingSegments.includes(
    "external:reporting:"
    + "MICROTERMS_DOWNLOAD"));
  const noFn = openWin({
    config: {},
    info: { microGiftFlag: 0 },
    loginWay: 0, hasMicroDown: false },
    [{ type: "clickMicroDown" }]);
  assert.ok(!noFn.pendingSegments.includes(
    "external:MicroDownFunction"));
  assert.equal(noFn.isDown, 1);
});

test("关窗弹下载: windowLoginWay!=1且未下载才触发且不置isDown", () => {
  const env = {
    config: {},
    info: { microGiftFlag: 0 },
    loginWay: 0 };
  // index.js window.loginWay=1 不触发
  const normal = openWin(env,
    [{ type: "clickClose" }]);
  assert.equal(normal.action, "close");
  assert.ok(!normal.pendingSegments
    .includes("external:MicroDownFunction"));
  const pop = openWin(
    { ...env, windowLoginWay: 0 },
    [{ type: "clickClose" }]);
  assert.equal(pop.action, "closeMicroDown");
  assert.equal(pop.open, false);
  // 关窗触发不置 isDown 照录
  assert.equal(pop.isDown, 0);
  const afterDown = openWin(
    { ...env, windowLoginWay: 0 },
    [{ type: "clickMicroDown" },
     { type: "clickClose" }]);
  assert.equal(afterDown.action, "close");
});

test("info空开窗抛: 三件全隐后显钮已显, 绑钮rewards未到", () => {
  const d = openWin({
    config: {}, info: null,
    loginWay: 3 });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "open:giftInfo.microGiftFlag");
  assert.equal(d.receiveVisible, true);
  assert.equal(d.microDownVisible, false);
  assert.equal(d.redVisible, false);
  assert.equal(d.boundReceive, false);
  assert.equal(d.rewardCount, null);
  const down = openWin({
    config: {}, info: null,
    loginWay: 0 });
  assert.equal(down.microDownVisible, true);
  assert.equal(down.receiveVisible, false);
});

test("config缺不抛赋空列表, 部件缺抛错序残留", () => {
  const noCfg = openWin({
    config: null,
    info: { microGiftFlag: 0 },
    loginWay: 3 });
  assert.equal(noCfg.threw, false);
  assert.equal(noCfg.rewardCount, 0);
  const noPart = fuliSogouMicroSkinData({
    env: { config: {},
      info: { microGiftFlag: 0 },
      loginWay: 3 },
    hosts: { microDownBtn: false },
    events: [{ type: "initUI" },
      { type: "open" }] });
  assert.equal(noPart.throwStage,
    "microDownBtn.visible");
  assert.equal(noPart.redVisible, false);
  assert.equal(noPart.receiveVisible, true);
  const noRewards = fuliSogouMicroSkinData({
    env: { config: {},
      info: { microGiftFlag: 0 } },
    hosts: { rewards: false },
    events: [{ type: "open" }] });
  assert.equal(noRewards.throwStage,
    "rewards.dataProvider");
  assert.equal(noRewards.boundClose, true);
});

test("未绑点击无事, close解绑置giftInfo空, unknownEvent透出", () => {
  const d = fuliSogouMicroSkinData({
    events: [{ type: "clickReceive" },
      { type: "clickMicroDown" },
      { type: "bogus" }] });
  assert.equal(d.action, "none");
  assert.ok(d.pendingSegments
    .includes("unknownEvent"));
  const c = openWin({
    config: {},
    info: { microGiftFlag: 0 },
    loginWay: 3 },
    [{ type: "close" },
     { type: "clickReceive" }]);
  assert.equal(c.branch,
    "clickReceiveUnbound");
  assert.equal(c.boundReceive, false);
  assert.equal(c.giftInfoNull, true);
});

test("apply 显隐/绑钮/rewards行, listItemsFor展开ItemBaseSkin", () => {
  const skin = parseExmlSkin(
    `<?xml version="1.0"?>
<e:Skin class="FuliSogouMicroWinSkin"
  width="739" height="424"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <e:Image id="dragDropUI"
    source="bg_zhuanshupifu_png" />
  <e:List id="rewards"
    itemRendererSkinName="ItemBaseSkin"
    horizontalCenter="0"
    verticalCenter="34">
    <e:layout>
      <e:HorizontalLayout/>
    </e:layout>
  </e:List>
  <e:Image id="receiveImg"
    source="apay_yilingqu" />
  <e:Button id="receiveBtn" label=""
    width="144" height="62" />
  <e:Button id="microDownBtn" label=""
    icon="txt_djxz"
    skinName="Btn31Skin" />
  <e:Button id="closeBtn" label=""
    width="61" height="57" />
  <app:RedDotControl id="redPoint" />
</e:Skin>`);
  const d = openWin({
    config: { reward2: SYNTH_REWARD2 },
    info: { microGiftFlag: 0 },
    loginWay: 3 },
    [{ type: "clickReceive" }]);
  const items = fuliSogouMicroListItemsFor(d)(
    { tag: "List", attrs: { id: "rewards" } });
  assert.equal(items.length, 2);
  assert.equal(items[0].skinName,
    "ItemBaseSkin");
  assert.equal(fuliSogouMicroListItemsFor(d)(
    { tag: "List", attrs: { id: "other" } }),
    null);
  const list = buildDrawList(skin, {});
  const stats = applyFuliSogouMicroSkinData(
    list, d, {});
  assert.equal(stats.hostMissing.length, 0);
  assert.equal(stats.unassigned, 0);
  const find = (id) => list.items
    .find((i) => i.id === id);
  assert.equal(find("receiveBtn").visible,
    true);
  assert.equal(find("microDownBtn").visible,
    false);
  assert.equal(find("redPoint").visible,
    true);
  assert.equal(find("receiveImg").visible,
    false);
  assert.equal(
    find("receiveBtn").runtimeData.bound,
    true);
  assert.equal(
    find("rewards").runtimeData.rewardCount,
    2);
  assert.ok(fuliSogouMicroSkinSignature(d)
    .includes("send32_25"));
  assert.equal(
    fuliSogouMicroSkinSignature(null),
    "none");
});
