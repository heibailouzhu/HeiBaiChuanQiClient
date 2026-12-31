// QQ 超级会员福利窗双宿主
// 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// qqvipfuli=sample[0-2|-empty]。
// kfQQ/累充为合成样本。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  QQ_VIP_FULI_SKIN,
  QQ_VIP_CODE_SKIN,
  QQ_VIP_FULI_ENTRY,
  QQ_VIP_FULI_SHOW_LIMIT,
  QQ_VIP_FULI_TEXTS,
  qqVipFuLiRuleIcon,
  qqVipFuLiSkinData,
  qqVipFuLiListItemsFor,
  applyQqVipFuLiSkinData,
  qqVipFuLiSkinSignature,
} from "../src/qq_vip_fuli_skin_data.mjs";

const richEnv = {
  rechargeSum: 12000,
  kfQQ: "10000",
};
const poorEnv = {
  rechargeSum: 3000,
  kfQQ: "10000",
};
const open = (env, extra = []) =>
  qqVipFuLiSkinData({
    env,
    events: [{ type: "initUI" },
      { type: "open" }, ...extra] });

test("空态未赋值: 双皮肤/入口/showLimit, 未赋值8", () => {
  const d = qqVipFuLiSkinData({});
  assert.equal(QQ_VIP_FULI_SKIN.width, 1027);
  assert.equal(QQ_VIP_FULI_SKIN.height, 690);
  assert.equal(QQ_VIP_CODE_SKIN.width, null);
  assert.equal(QQ_VIP_FULI_ENTRY.id, 77);
  assert.equal(QQ_VIP_FULI_ENTRY.icon,
    "icon_4366VIP");
  assert.equal(QQ_VIP_FULI_SHOW_LIMIT, 10000);
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 8);
  // qqLabel 皮肤默认显
  assert.equal(d.qqLabelVisible, true);
  assert.equal(d.labText, "");
});

test("RuleIcon checkShowIcon 恒假入口永不挂", () => {
  const r = qqVipFuLiRuleIcon();
  assert.equal(r.showIcon, false);
  assert.deepEqual(r.ogSurv,
    ["post_26_28", "post_updateLevel"]);
  assert.equal(r.redPoint, 0);
});

test("未达门槛: lab 微信号文案+qq隐+两钮灰化", () => {
  const d = open(poorEnv);
  assert.equal(d.branch, "open");
  assert.equal(d.need, 7000);
  assert.equal(d.labText,
    "再充值7000元宝就可以显示我的微信号哦~");
  assert.equal(d.labVisible, true);
  assert.equal(d.qqLabelVisible, false);
  // kfQQ 未达也已赋值仅靠 visible 遮
  assert.equal(d.qqLabelText, "10000");
  assert.equal(d.lab2Text,
    QQ_VIP_FULI_TEXTS.system97);
  assert.equal(d.copyGray, true);
  assert.equal(d.codeGray, true);
  assert.equal(d.boundCopy, true);
  // dialogCloseBtn 未开子窗未赋值
  assert.equal(d.unassigned, 1);
});

test("恰达 10000 即显 QQ: lab 隐 text 残留", () => {
  const poor = open(poorEnv);
  const d = qqVipFuLiSkinData({
    env: { ...poorEnv, rechargeSum: 10000 },
    prev: poor,
    events: [{ type: "postPlayerChange" }] });
  assert.equal(d.need, 0);
  assert.equal(d.labVisible, false);
  assert.equal(d.labText,
    "再充值7000元宝就可以显示我的微信号哦~");
  assert.equal(d.qqLabelVisible, true);
  assert.equal(d.copyGray, false);
  assert.equal(d.codeGray, false);
});

test("超额 need 负同样显 QQ", () => {
  const d = open(richEnv);
  assert.equal(d.need, -2000);
  assert.equal(d.qqLabelVisible, true);
  assert.equal(d.labVisible, false);
  assert.equal(d.labText, "");
});

test("未达点复制/二维码: 灰化仍可点弹 System98", () => {
  const d = open(poorEnv, [
    { type: "clickCopy" }]);
  assert.equal(d.action, "tip");
  assert.equal(d.tip,
    QQ_VIP_FULI_TEXTS.system98);
  assert.equal(d.copied, false);
  const d2 = open(poorEnv, [
    { type: "clickCode" }]);
  assert.equal(d2.action, "tip");
  assert.equal(d2.codeViewOpen, false);
});

test("已达点复制: 只透出 copy 无成功提示", () => {
  const d = open(richEnv, [
    { type: "clickCopy" }]);
  assert.equal(d.action, "copyQQ");
  assert.equal(d.copied, true);
  assert.equal(d.tip, null);
  assert.ok(d.pendingSegments
    .includes("copy:kfQQ"));
});

test("已达点二维码开子窗, codeClose 关", () => {
  const d = open(richEnv, [
    { type: "clickCode" }]);
  assert.equal(d.codeViewOpen, true);
  assert.equal(d.viewSkinClass,
    "QQVipCodeSkin");
  assert.equal(d.unassigned, 0);
  const d2 = qqVipFuLiSkinData({
    env: richEnv, prev: d,
    events: [{ type: "codeClose" }] });
  assert.equal(d2.codeViewOpen, false);
  assert.equal(d2.viewSkinClass, null);
  assert.ok(d2.pendingSegments
    .includes("closeView:QQVipCodeView"));
});

test("未开子窗 codeClose noop", () => {
  const d = open(richEnv, [
    { type: "codeClose" }]);
  assert.equal(d.branch, "codeCloseUnopened");
  assert.equal(d.action, "none");
});

test("充值钮 onPay 空参只透出, 未达也可点", () => {
  const d = open(poorEnv, [
    { type: "clickRecharge" }]);
  assert.equal(d.action, "onPay");
  assert.ok(d.pendingSegments
    .includes("onPay:"));
});

test("关窗/未绑点击 noop/close 解绑", () => {
  const unbound = qqVipFuLiSkinData({
    env: richEnv,
    events: [{ type: "clickCopy" }] });
  assert.equal(unbound.branch,
    "clickCopyUnbound");
  assert.equal(unbound.copied, false);
  const d = open(richEnv, [
    { type: "clickClose" },
    { type: "close" }]);
  assert.ok(d.pendingSegments
    .includes("closeView:self"));
  assert.equal(d.boundClose, false);
  assert.equal(d.boundCode, false);
});

test("绑钮缺失抛: 后续赋值全不执行门误开", () => {
  const d = qqVipFuLiSkinData({
    env: poorEnv,
    hosts: { copyBtn: false },
    events: [{ type: "open" }] });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "copyBtn.bind");
  assert.equal(d.boundClose, true);
  assert.equal(d.boundCode, false);
  assert.equal(d.lab2Text, "");
  assert.equal(d.qqLabelText, "");
  // qqLabel 默认显, 门误开照录
  assert.equal(d.qqLabelVisible, true);
  assert.equal(d.need, null);
});

test("getPayer 缺 updateData 抛, lab2/qq 已赋", () => {
  const d = open({ ...richEnv,
    hasPlayer: false });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "getRechargeSum");
  assert.equal(d.branch, "openThrow");
  assert.equal(d.lab2Text,
    QQ_VIP_FULI_TEXTS.system97);
  assert.equal(d.qqLabelText, "10000");
});

test("apply 仿皮肤: 文案显隐/灰化 enabled/子窗合并", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="QQVipFuLiSkin"
  xmlns:e="http://ns.egret.com/eui"
  width="1027" height="690">
  <e:Image id="dragDropUI" source="apay_bg2_png"/>
  <e:Button id="closeBtn" x="924" y="57"
    width="61" height="57"/>
  <e:Button id="rechargeBtn" x="771" y="159"
    width="137" height="56"/>
  <e:Button id="copyBtn" x="513" y="519"
    width="137" height="56"/>
  <e:Button id="codeBtn" x="724" y="519"
    width="137" height="56"/>
  <e:Label id="lab" x="127" y="594" width="777"/>
  <e:Label id="lab2" x="127" y="625" width="777"/>
  <e:Label id="qqLabel" x="557" y="476"/>
</e:Skin>`);
  const codeSkin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="QQVipCodeSkin"
  xmlns:e="http://ns.egret.com/eui">
  <e:Image id="dialogMask" source="dialog_mask"/>
  <e:Label id="titleLabel" text="vip客服微信二维码"/>
  <e:Button id="dialogCloseBtn" x="405" y="-10"
    width="60" height="60"/>
</e:Skin>`);
  const data = open(richEnv, [
    { type: "clickCode" }]);
  const list = buildDrawList(skin, {
    listItemsFor: qqVipFuLiListItemsFor(data),
  });
  const subList = buildDrawList(codeSkin, {});
  const stats = applyQqVipFuLiSkinData(
    list, data, { subList });
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  assert.ok(stats.subNodes > 0);
  const byId = (id) => list.items
    .find((i) => i.id === id);
  assert.equal(byId("qqLabel").visible, true);
  assert.equal(byId("qqLabel").text, "10000");
  assert.equal(byId("lab").visible, false);
  assert.equal(
    byId("copyBtn").runtimeData.gray, false);
  assert.equal(
    byId("copyBtn").runtimeData.enabled, true);
  assert.equal(
    byId("dialogCloseBtn")
      .runtimeData.bound, true);
  assert.ok(byId("dialogCloseBtn").path
    .startsWith("qqVipCode/"));
  // 未达态灰化
  const poor = open(poorEnv);
  const list2 = buildDrawList(skin, {});
  applyQqVipFuLiSkinData(list2, poor, {});
  const byId2 = (id) => list2.items
    .find((i) => i.id === id);
  assert.equal(byId2("lab").visible, true);
  assert.equal(byId2("qqLabel").visible, false);
  assert.equal(
    byId2("codeBtn").runtimeData.gray, true);
  assert.equal(
    byId2("rechargeBtn").runtimeData.gray,
    false);
  assert.equal(
    qqVipFuLiListItemsFor(data)({ id: "lab" }),
    null);
  assert.notEqual(
    qqVipFuLiSkinSignature(data), "none");
  assert.equal(qqVipFuLiSkinSignature(null),
    "none");
});
