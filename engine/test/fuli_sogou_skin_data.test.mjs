// sogou 福利双宿主
// 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// fulisogou=sample[0-2|-empty]。
// limit/showLabValue 为合成
// 样本, 真实
// PlatformSogouConfig={}、
// showLabValue 旧类硬编码
// 真号不入仓。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  FULI_SOGOU_VIP_SKIN,
  FULI_SOGOU_WX_SKIN,
  FULI_SOGOU_ENTRIES,
  FULI_SOGOU_TEXTS,
  fuliSogouLoginWay,
  fuliSogouRuleIcons,
  fuliSogouSkinData,
  fuliSogouListItemsFor,
  applyFuliSogouSkinData,
  fuliSogouSkinSignature,
} from "../src/fuli_sogou_skin_data.mjs";

const openBoth = (env, extra = []) =>
  fuliSogouSkinData({
    env,
    events: [{ type: "initUI" },
      { type: "openVip" },
      { type: "openWx" },
      ...extra] });

test("空态未赋值: 双皮肤1027x690/三入口id94-96, 未赋值10", () => {
  const d = fuliSogouSkinData({});
  assert.equal(FULI_SOGOU_VIP_SKIN.width, 1027);
  assert.equal(FULI_SOGOU_WX_SKIN.height, 690);
  assert.deepEqual(
    FULI_SOGOU_ENTRIES.map((e) => e.id),
    [94, 95, 96]);
  // VIP 入口图标借 4366 照录
  assert.equal(FULI_SOGOU_ENTRIES[2].icon,
    "icon_4366VIP");
  assert.equal(FULI_SOGOU_ENTRIES[0].view,
    "app.FuliSogouWin");
  assert.deepEqual(
    FULI_SOGOU_ENTRIES[1].pfIDArray, [10001]);
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 10);
});

test("loginWay: isLocal1/mini2/skin3/否则0, userInfo缺抛", () => {
  assert.equal(fuliSogouLoginWay(
    { isLocal: "1" }), 1);
  assert.equal(fuliSogouLoginWay(
    { wanclient: "mini" }), 2);
  assert.equal(fuliSogouLoginWay(
    { wanclient: "skin" }), 3);
  assert.equal(fuliSogouLoginWay({}), 0);
  // isLocal 优先于 wanclient
  assert.equal(fuliSogouLoginWay(
    { isLocal: 1, wanclient: "mini" }), 1);
  assert.throws(
    () => fuliSogouLoginWay(undefined));
});

test("RuleIcon: 两枚基类&&info才挂, 已领照挂无副作用", () => {
  const un = fuliSogouRuleIcons({
    info: { isWxGift: 0 } });
  assert.equal(un.vip.showIcon, true);
  assert.equal(un.wx.showIcon, true);
  assert.deepEqual(un.wx.ogSurv,
    ["post_26_28", "postSogouGift"]);
  assert.deepEqual(un.vip.ogSurv,
    ["post_26_28", "postSogouGift"]);
  // 已领照样挂 (与 7game 不同)
  const done = fuliSogouRuleIcons({
    info: { isWxGift: 1 } });
  assert.equal(done.wx.showIcon, true);
  assert.equal(done.wx.closeWxOnCheck, false);
  assert.equal(done.vip.showIcon, true);
  const baseOff = fuliSogouRuleIcons({
    info: { isWxGift: 0 },
    baseShow: false });
  assert.equal(baseOff.wx.showIcon, false);
  const none = fuliSogouRuleIcons({});
  assert.equal(none.wx.showIcon, false);
  assert.equal(none.vip.showIcon, false);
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
  assert.equal(d.qqText, "SYNTH-QQ");
  // InputCode 永未赋值
  assert.equal(d.unassigned, 1);
  assert.ok(fuliSogouSkinSignature(d)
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
    FULI_SOGOU_TEXTS.system98);
  assert.equal(d.action, "tip");
});

test("达标: lab隐文案残留, copy桌面复制只透出无成功提示/手机弹不支持", () => {
  const env = {
    config: { limit: 10000 },
    rechargeSum: 10000,
    info: { isWxGift: 0 } };
  const d = openBoth(env,
    [{ type: "clickCopy" }]);
  assert.equal(d.need, 0);
  assert.equal(d.labVisible, false);
  assert.equal(d.qqVisible, true);
  assert.equal(d.action, "copyShowLabValue");
  assert.ok(d.pendingSegments
    .includes("external:copyShowLabValue"));
  assert.equal(d.tip, null);
  const mob = openBoth(
    { ...env, isMobile: true },
    [{ type: "clickCopy" }]);
  assert.equal(mob.tip,
    FULI_SOGOU_TEXTS.mobileNoCopy);
  const prev = openBoth({
    config: { limit: 10000 },
    rechargeSum: 0,
    info: { isWxGift: 0 } });
  const after = fuliSogouSkinData({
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
    FULI_SOGOU_TEXTS.tips124);
  const two = openBoth({
    config: {}, info: { isWxGift: 2 } },
    [{ type: "clickWxBuy",
       input: "SYNTH-CODE" }]);
  assert.equal(two.tip,
    FULI_SOGOU_TEXTS.tips124);
});

test("微信info空快照点击无事且post后仍空, 非空快照post已领自动关含2", () => {
  const d = openBoth(
    { config: {}, info: null },
    [{ type: "postSogouGift",
       info: { isWxGift: 1 } },
     { type: "clickWxBuy",
       input: "SYNTH-CODE" }]);
  // 快照空: post 新建对象也不
  // 自动关、点击仍无事
  assert.equal(d.wxOpen, true);
  assert.equal(d.wxGiftInfoNull, true);
  assert.equal(d.branch, "clickWxBuyNoInfo");
  assert.equal(d.action, "none");
  // 已领开窗不自动关
  const claimed = openBoth({
    config: {}, info: { isWxGift: 1 } });
  assert.equal(claimed.wxOpen, true);
  const post = openBoth(
    { config: {}, info: { isWxGift: 0 } },
    [{ type: "postSogouGift",
       info: { isWxGift: 2 } }]);
  assert.equal(post.wxOpen, false);
  assert.equal(post.wxAutoClosed, true);
  assert.equal(post.viewSkinClass, null);
});

test("post26_80: 0发send32_24(loginWay)拉信息, 非0无事", () => {
  const env = {
    config: {}, info: { isWxGift: 0 },
    loginWay: 2 };
  const d = openBoth(env,
    [{ type: "post26_80", code: 0 }]);
  assert.equal(d.action, "send32_24");
  assert.ok(d.pendingSegments
    .includes("send:32_24:2"));
  const nz = openBoth(env,
    [{ type: "post26_80", code: 1 }]);
  assert.equal(nz.action, "none");
});

test("抛错序: 配置表缺/payer空/部件缺, 已绑已赋残留", () => {
  const noCfg = fuliSogouSkinData({
    env: { config: null },
    events: [{ type: "openVip" }] });
  assert.equal(noCfg.throwStage,
    "vip:PlatformSogouConfig.limit");
  assert.equal(noCfg.vipBoundClose, false);
  const noPayer = fuliSogouSkinData({
    env: { config: { limit: 1 },
      rechargeSum: null },
    events: [{ type: "openVip" }] });
  assert.equal(noPayer.throwStage,
    "vip:getPayer.propSet");
  assert.equal(noPayer.qqText, "SYNTH-QQ");
  assert.equal(noPayer.vipBoundCopy, true);
  const noPart = fuliSogouSkinData({
    env: { config: {} },
    hosts: { vipCopyBtn: false },
    events: [{ type: "openVip" }] });
  assert.equal(noPart.throwStage,
    "vip:copyBtn.bind");
  assert.equal(noPart.vipBoundClose, true);
  assert.equal(noPart.qqText, "");
});

test("未绑点击无事, close解绑置giftInfo空, unknownEvent透出", () => {
  const d = fuliSogouSkinData({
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
  assert.equal(c.wxGiftInfoNull, true);
});

test("apply 合并微信子清单: 显隐/文案/绑钮/InputCode未赋值显形", () => {
  const vipSkin = parseExmlSkin(
    `<?xml version="1.0"?>
<e:Skin class="FuliSogouVipWinSkin"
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
  <e:Label id="qqLabel" text="" />
</e:Skin>`);
  const wxSkin = parseExmlSkin(
    `<?xml version="1.0"?>
<e:Skin class="FuliSogouWeixinWinSkin"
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
    fuliSogouListItemsFor(d)({ id: "x" }),
    null);
  const list = buildDrawList(vipSkin, {});
  const sub = buildDrawList(wxSkin, {});
  const stats = applyFuliSogouSkinData(
    list, d, { subList: sub });
  assert.equal(stats.hostMissing.length, 0);
  assert.ok(stats.subNodes > 0);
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
    FULI_SOGOU_TEXTS.inputPrompt);
  const buy = list.items.find(
    (i) => i.id === "wxBuyBtn");
  assert.equal(buy.runtimeData.bound, true);
  assert.ok(fuliSogouSkinSignature(d)
    .includes("send26_63"));
  assert.equal(fuliSogouSkinSignature(null),
    "none");
});
