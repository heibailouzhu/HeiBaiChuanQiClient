// 7game 福利双宿主
// 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// fuli7game=sample[0-2|-empty]。
// limit/kfQQ 为合成样本,
// 真实 Platform7youxiConfig={}。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  FULI7GAME_VIP_SKIN,
  FULI7GAME_WX_SKIN,
  FULI7GAME_ENTRIES,
  FULI7GAME_TEXTS,
  fuli7gameRuleIcons,
  fuli7gameSkinData,
  fuli7gameListItemsFor,
  applyFuli7gameSkinData,
  fuli7gameSkinSignature,
} from "../src/fuli7game_skin_data.mjs";

const openBoth = (env, extra = []) =>
  fuli7gameSkinData({
    env,
    events: [{ type: "initUI" },
      { type: "openVip" },
      { type: "openWx" },
      ...extra] });

test("空态未赋值: 双皮肤1027x690/四入口id81-84, 未赋值11", () => {
  const d = fuli7gameSkinData({});
  assert.equal(FULI7GAME_VIP_SKIN.width, 1027);
  assert.equal(FULI7GAME_WX_SKIN.height, 690);
  assert.deepEqual(
    FULI7GAME_ENTRIES.map((e) => e.id),
    [81, 82, 83, 84]);
  // VIP 入口图标借 4366 照录
  assert.equal(FULI7GAME_ENTRIES[0].icon,
    "icon_4366VIP");
  // 拆红包/福利群无 view
  assert.equal(FULI7GAME_ENTRIES[2].view, null);
  assert.equal(FULI7GAME_ENTRIES[3].view, null);
  assert.deepEqual(
    FULI7GAME_ENTRIES[1].pfIDArray, [10001]);
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 11);
});

test("RuleIcon: VIP/拆红包/福利群恒假, 拆红包红点恒真, 微信已领关窗", () => {
  const un = fuli7gameRuleIcons({
    info: { isWxGift: 0 } });
  assert.equal(un.vip.showIcon, false);
  assert.equal(un.cai.showIcon, false);
  assert.equal(un.cai.redPoint, true);
  assert.equal(un.cai.clickAction,
    "openWebUrl");
  assert.equal(un.qun.showIcon, false);
  assert.equal(un.qun.clickAction,
    "openKfQQGroupUrl");
  assert.equal(un.wx.showIcon, true);
  assert.equal(un.wx.closeWxOnCheck, false);
  assert.deepEqual(un.wx.ogSurv,
    ["post_26_28", "post_32_4"]);
  const done = fuli7gameRuleIcons({
    info: { isWxGift: 1 } });
  assert.equal(done.wx.showIcon, false);
  assert.equal(done.wx.closeWxOnCheck, true);
  // 基类假时已领也不关窗
  const baseOff = fuli7gameRuleIcons({
    info: { isWxGift: 1 },
    baseShow: false });
  assert.equal(baseOff.wx.closeWxOnCheck,
    false);
  // isWxGift=2: 1== 不成立照样挂
  const two = fuli7gameRuleIcons({
    info: { isWxGift: 2 } });
  assert.equal(two.wx.showIcon, true);
  const none = fuli7gameRuleIcons({});
  assert.equal(none.wx.showIcon, false);
});

test("真实空表: limit缺need=NaN走达标, 零累充也显QQ不灰", () => {
  const d = openBoth({
    config: {}, rechargeSum: 0,
    info: { isWxGift: 0 } });
  assert.equal(d.showLimit, undefined);
  assert.ok(Number.isNaN(d.need));
  assert.equal(d.labVisible, false);
  assert.equal(d.qqVisible, true);
  assert.equal(d.copyGray, false);
  assert.equal(d.lab2Text,
    FULI7GAME_TEXTS.system97);
  assert.equal(d.qqText, "SYNTH-QQ");
  // InputCode 永未赋值
  assert.equal(d.unassigned, 1);
  assert.ok(fuli7gameSkinSignature(d)
    .includes('"NaN"'));
});

test("合成limit未达标: lab填need显/qq隐/copy灰, 灰化点击弹System98", () => {
  const d = openBoth({
    config: { limit: 10000 },
    rechargeSum: 2500,
    info: { isWxGift: 0 } },
    [{ type: "clickCopy" }]);
  assert.equal(d.need, 7500);
  assert.equal(d.labText,
    "再充值7500元宝就可以显示我的QQ号哦~");
  assert.equal(d.labVisible, true);
  assert.equal(d.qqVisible, false);
  assert.equal(d.copyGray, true);
  assert.equal(d.tip,
    FULI7GAME_TEXTS.system98);
  assert.equal(d.action, "tip");
});

test("达标: lab隐文案残留, copy桌面复制只透出/手机弹不支持", () => {
  const env = {
    config: { limit: 10000 },
    rechargeSum: 10000,
    info: { isWxGift: 0 } };
  const d = openBoth(env,
    [{ type: "clickCopy" }]);
  assert.equal(d.need, 0);
  assert.equal(d.labVisible, false);
  assert.equal(d.qqVisible, true);
  assert.equal(d.action, "copyKfQQ");
  assert.ok(d.pendingSegments
    .includes("external:copyKfQQ"));
  const mob = openBoth(
    { ...env, isMobile: true },
    [{ type: "clickCopy" }]);
  assert.equal(mob.tip,
    FULI7GAME_TEXTS.mobileNoCopy);
  // 先未达标再 playerChange 达标:
  // lab 文案残留不清
  const prev = openBoth({
    config: { limit: 10000 },
    rechargeSum: 0,
    info: { isWxGift: 0 } });
  const after = fuli7gameSkinData({
    prev,
    env: { config: { limit: 10000 },
      rechargeSum: 20000,
      info: { isWxGift: 0 } },
    events: [{ type: "playerChange" }] });
  assert.equal(after.labVisible, false);
  assert.ok(after.labText.includes("10000"));
});

test("recharge点击onPay只透出, close走mAYZL关窗透出", () => {
  const d = openBoth({
    config: {}, info: { isWxGift: 0 } },
    [{ type: "clickRecharge" }]);
  assert.equal(d.action, "onPay");
  assert.ok(d.pendingSegments
    .includes("external:onPay:"));
  const c = openBoth({
    config: {}, info: { isWxGift: 0 } },
    [{ type: "clickVipClose" },
     { type: "clickWxClose" }]);
  assert.equal(c.vipOpen, false);
  assert.equal(c.wxOpen, false);
  assert.equal(c.viewSkinClass, null);
});

test("微信兑换: 未领有码send26_63, 空码静默, 已领弹Tips124", () => {
  const env = {
    config: {}, info: { isWxGift: 0 } };
  const d = openBoth(env,
    [{ type: "clickWxBuy",
       input: "SYNTH-CODE" }]);
  assert.equal(d.action, "send26_63");
  assert.ok(d.pendingSegments
    .includes("send:26_63"));
  const empty = openBoth(env,
    [{ type: "clickWxBuy", input: "" }]);
  assert.equal(empty.action, "none");
  assert.equal(empty.tip, null);
  const done = openBoth({
    config: {}, info: { isWxGift: 1 } },
    [{ type: "clickWxBuy",
       input: "SYNTH-CODE" }]);
  assert.equal(done.tip,
    FULI7GAME_TEXTS.tips124);
  // isWxGift=2 点击走已领提示
  const two = openBoth({
    config: {}, info: { isWxGift: 2 } },
    [{ type: "clickWxBuy",
       input: "SYNTH-CODE" }]);
  assert.equal(two.tip,
    FULI7GAME_TEXTS.tips124);
});

test("微信info空快照点击无事, post32_4刷新已领自动关窗含2", () => {
  const d = openBoth(
    { config: {}, info: null },
    [{ type: "clickWxBuy",
       input: "SYNTH-CODE" }]);
  assert.equal(d.branch, "clickWxBuyNoInfo");
  assert.equal(d.action, "none");
  // 已领开窗不自动关 (open 不调
  // updateActorInfo)
  const claimed = openBoth({
    config: {}, info: { isWxGift: 1 } });
  assert.equal(claimed.wxOpen, true);
  const post = openBoth(
    { config: {}, info: { isWxGift: 0 } },
    [{ type: "post32_4",
       info: { isWxGift: 2 } }]);
  assert.equal(post.wxOpen, false);
  assert.equal(post.wxAutoClosed, true);
  assert.equal(post.viewSkinClass, null);
});

test("post26_80: 0发send32_11跨平台复用, 非0无事", () => {
  const env = {
    config: {}, info: { isWxGift: 0 } };
  const d = openBoth(env,
    [{ type: "post26_80", code: 0 }]);
  assert.equal(d.action, "send32_11");
  assert.ok(d.pendingSegments
    .includes("send:32_11"));
  const nz = openBoth(env,
    [{ type: "post26_80", code: 1 }]);
  assert.equal(nz.action, "none");
});

test("抛错序: 配置表缺/kfQQ缺/payer空/部件缺, 已绑已赋残留", () => {
  const noCfg = fuli7gameSkinData({
    env: { config: null },
    events: [{ type: "openVip" }] });
  assert.equal(noCfg.throwStage,
    "vip:Platform7youxiConfig.limit");
  assert.equal(noCfg.vipBoundClose, false);
  const noQq = fuli7gameSkinData({
    env: { config: {},
      kfQQ: undefined },
    events: [{ type: "openVip" }] });
  assert.equal(noQq.throwStage,
    "vip:Main.vZzwB.kfQQ");
  assert.equal(noQq.vipBoundCopy, true);
  assert.equal(noQq.lab2Text,
    FULI7GAME_TEXTS.system97);
  assert.equal(noQq.qqText, "");
  const noPayer = fuli7gameSkinData({
    env: { config: { limit: 1 },
      rechargeSum: null },
    events: [{ type: "openVip" }] });
  assert.equal(noPayer.throwStage,
    "vip:getPayer.propSet");
  assert.equal(noPayer.qqText, "SYNTH-QQ");
  const noPart = fuli7gameSkinData({
    env: { config: {} },
    hosts: { vipCopyBtn: false },
    events: [{ type: "openVip" }] });
  assert.equal(noPart.throwStage,
    "vip:copyBtn.bind");
  assert.equal(noPart.vipBoundClose, true);
  assert.equal(noPart.lab2Text, "");
});

test("未绑点击无事, close解绑, unknownEvent透出", () => {
  const d = fuli7gameSkinData({
    events: [{ type: "clickCopy" },
      { type: "clickWxBuy", input: "x" },
      { type: "bogus" }] });
  assert.equal(d.action, "none");
  assert.ok(d.pendingSegments
    .includes("unknownEvent"));
  const c = openBoth({
    config: {}, info: { isWxGift: 0 } },
    [{ type: "closeVip" },
     { type: "closeWx" },
     { type: "clickCopy" }]);
  assert.equal(c.branch,
    "clickCopyUnbound");
  assert.equal(c.vipBoundCopy, false);
  assert.equal(c.wxBoundBuy, false);
});

test("apply 合并微信子清单: 显隐/文案/绑钮/InputCode未赋值显形", () => {
  const vipSkin = parseExmlSkin(
    `<?xml version="1.0"?>
<e:Skin class="Fuli7GameVipWinSkin"
  width="1027" height="690"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <e:Image id="dragDropUI"
    source="apay_bg2_png" />
  <e:Button id="closeBtn" label=""
    width="61" height="57" />
  <e:Button id="rechargeBtn" label=""
    icon="t_lijichongzhi"
    skinName="Btn26Skin"
    width="137" height="56" />
  <e:Button id="copyBtn" label=""
    icon="t_fuzhi" skinName="Btn26Skin"
    width="137" height="56" />
  <e:Label id="lab" text="" />
  <e:Label id="lab2" text="" />
  <e:Label id="qqLabel" text="" />
</e:Skin>`);
  const wxSkin = parseExmlSkin(
    `<?xml version="1.0"?>
<e:Skin class="Fuli7GameWXGiftWinSkin"
  width="1027" height="690"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <e:Image id="dragDropUI"
    source="apay_bg2_png" />
  <e:Button id="closeBtn" label=""
    width="61" height="57" />
  <e:EditableText id="InputCode"
    width="393" height="30" text=""
    prompt="&lt;请输入激活码>" />
  <e:Button id="wxBuyBtn" label=""
    icon="fl_jhm_btn_1"
    skinName="Btn0Skin"
    width="137" height="56" />
</e:Skin>`);
  const d = openBoth({
    config: { limit: 10000 },
    rechargeSum: 2500,
    info: { isWxGift: 0 } },
    [{ type: "clickWxBuy",
       input: "SYNTH-CODE" }]);
  assert.equal(
    fuli7gameListItemsFor(d)({ id: "x" }),
    null);
  const list = buildDrawList(vipSkin, {});
  const sub = buildDrawList(wxSkin, {});
  const stats = applyFuli7gameSkinData(
    list, d, { subList: sub });
  assert.equal(stats.hostMissing.length, 0);
  assert.ok(stats.subNodes > 0);
  // InputCode 永未赋值
  assert.equal(stats.unassigned, 1);
  const lab = list.items.find(
    (i) => i.id === "lab");
  assert.equal(lab.visible, true);
  assert.ok(lab.text.includes("7500"));
  const qq = list.items.find(
    (i) => i.id === "qqLabel");
  assert.equal(qq.visible, false);
  const copy = list.items.find(
    (i) => i.id === "copyBtn");
  assert.equal(copy.runtimeData.gray, true);
  const input = list.items.find(
    (i) => i.id === "InputCode");
  assert.equal(
    input.runtimeData.assigned, false);
  assert.equal(input.runtimeData.prompt,
    FULI7GAME_TEXTS.inputPrompt);
  const buy = list.items.find(
    (i) => i.id === "wxBuyBtn");
  assert.equal(buy.runtimeData.bound, true);
  assert.ok(fuli7gameSkinSignature(d)
    .includes("send26_63"));
  assert.equal(fuli7gameSkinSignature(null),
    "none");
});
