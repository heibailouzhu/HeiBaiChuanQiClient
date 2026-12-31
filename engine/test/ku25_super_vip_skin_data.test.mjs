// Ku25 超级 VIP 窗
// 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// ku25supervip=sample[0-2|-empty]。
// limit/kfQQ 为合成样本, 真实
// PlatformKU25Config={} 空表。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  KU25_SUPER_VIP_SKIN,
  KU25_SUPER_VIP_ENTRY,
  ku25SuperVipRuleIcon,
  ku25SuperVipSkinData,
  ku25SuperVipListItemsFor,
  applyKu25SuperVipSkinData,
  ku25SuperVipSkinSignature,
} from "../src/ku25_super_vip_skin_data.mjs";

const SYNTH = { config: { limit: 10000 },
  kfQQ: "SYNTH-QQ" };
const openWin = (env, extra = []) =>
  ku25SuperVipSkinData({
    env,
    events: [{ type: "initUI" },
      { type: "open" }, ...extra] });

test("空态未赋值: 皮肤1027x690/入口id92借图, 未赋值6", () => {
  const d = ku25SuperVipSkinData({});
  assert.equal(KU25_SUPER_VIP_SKIN.width,
    1027);
  assert.equal(KU25_SUPER_VIP_SKIN.height,
    690);
  assert.equal(KU25_SUPER_VIP_ENTRY.id, 92);
  assert.equal(KU25_SUPER_VIP_ENTRY.icon,
    "icon_4366VIP");
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 6);
});

test("RuleIcon: checkShowIcon恒假/红点恒0照录", () => {
  const r = ku25SuperVipRuleIcon();
  assert.equal(r.showIcon, false);
  assert.equal(r.redPoint, 0);
  assert.deepEqual(r.ogSurv,
    ["post_26_28"]);
  assert.deepEqual(r.eAvIy, []);
});

test("sample0达标: qq显合成号, 复制成功+onPay只透出", () => {
  const d = openWin(
    { ...SYNTH, rechargeSum: 15000 },
    [{ type: "clickCopy" },
      { type: "clickRecharge" }]);
  assert.equal(d.qqVisible, true);
  assert.equal(d.qqText, "SYNTH-QQ");
  assert.equal(d.showLimit, 10000);
  assert.equal(d.tip, "复制成功");
  assert.equal(d.action, "onPay");
  assert.ok(d.pendingSegments
    .includes("external:copy:qqLabel"));
  assert.ok(d.pendingSegments
    .includes("external:onPay:"));
  assert.equal(d.unassigned, 0);
});

test("sample1真实空表: limit undefined恒隐, 复制弹System98", () => {
  const d = openWin(
    { config: {}, rechargeSum: 999999 },
    [{ type: "clickCopy" }]);
  assert.equal(d.showLimit, undefined);
  assert.equal(d.qqVisible, false);
  assert.equal(d.qqText, null);
  assert.equal(d.tip, "language_System98");
  assert.equal(d.action, "tipSystem98");
  assert.equal(d.unassigned, 1);
});

test("sample2等号达标+手机版: qq显但复制不支持", () => {
  const d = openWin(
    { ...SYNTH, rechargeSum: 10000,
      isMobile: true },
    [{ type: "clickCopy" }]);
  assert.equal(d.qqVisible, true);
  assert.equal(d.tip, "手机版暂不支持~");
  assert.equal(d.action, "tipMobile");
  assert.ok(!d.pendingSegments
    .includes("external:copy:qqLabel"));
});

test("未达标/无payer: qq隐且text不动", () => {
  const under = openWin(
    { ...SYNTH, rechargeSum: 9999 });
  assert.equal(under.qqVisible, false);
  assert.equal(under.qqText, null);
  const none = openWin({ ...SYNTH });
  assert.equal(none.qqVisible, false);
  assert.equal(none.qqText, null);
});

test("config缺: 三钮已绑qq已隐后读limit抛", () => {
  const d = openWin({ config: null,
    rechargeSum: 15000 });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "open:config.limit");
  assert.equal(d.boundRecharge, true);
  assert.equal(d.boundCopy, true);
  assert.equal(d.qqVisible, false);
  assert.equal(d.open, false);
});

test("部件缺失: 绑钮序recharge先抛, qqLabel缺抛", () => {
  const noBtn = ku25SuperVipSkinData({
    hosts: { rechargeBtn: false },
    events: [{ type: "open" }] });
  assert.equal(noBtn.throwStage,
    "rechargeBtn.bind");
  assert.equal(noBtn.boundClose, false);
  const noQq = ku25SuperVipSkinData({
    hosts: { qqLabel: false },
    events: [{ type: "open" }] });
  assert.equal(noQq.throwStage,
    "qqLabel.visible");
  assert.equal(noQq.boundCopy, true);
});

test("未绑点击无动作, 未知事件透出", () => {
  const d = ku25SuperVipSkinData({
    events: [{ type: "clickCopy" },
      { type: "clickRecharge" },
      { type: "clickClose" },
      { type: "bogus" }] });
  assert.equal(d.action, "none");
  assert.ok(d.pendingSegments
    .includes("unknownEvent"));
  assert.deepEqual(d.pendingSegments,
    ["unknownEvent"]);
});

test("close: 解绑三钮, qq显隐文本残留不复位", () => {
  const opened = openWin(
    { ...SYNTH, rechargeSum: 15000 });
  const d = ku25SuperVipSkinData({
    prev: opened,
    events: [{ type: "close" }] });
  assert.equal(d.boundRecharge, false);
  assert.equal(d.boundClose, false);
  assert.equal(d.boundCopy, false);
  assert.equal(d.qqVisible, true);
  assert.equal(d.qqText, "SYNTH-QQ");
  assert.equal(d.open, false);
});

test("clickClose关窗只透出", () => {
  const d = openWin(
    { ...SYNTH, rechargeSum: 15000 },
    [{ type: "clickClose" }]);
  assert.equal(d.open, false);
  assert.equal(d.action, "close");
  assert.ok(d.pendingSegments.includes(
    "closeView:Ku25BoxSuperVipView"));
});

test("apply仿真皮肤: qq显隐/文本/绑钮/宿主缺失", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="Ku25SuperVipSkin" width="1027" height="690"
  xmlns:e="http://ns.egret.com/eui">
  <e:Image id="dragDropUI" source="apay_bg2_png"/>
  <e:Button id="closeBtn" x="924" y="57" width="61" height="57"/>
  <e:Button id="rechargeBtn" x="771" y="159" width="137" height="56"/>
  <e:Button id="copyBtn" x="813" y="514" width="137" height="56"/>
  <e:Label id="qqLabel" text="skin-default" x="545" y="523"/>
</e:Skin>`);
  const list = buildDrawList(skin, {});
  const d = openWin(
    { ...SYNTH, rechargeSum: 15000 });
  const stats = applyKu25SuperVipSkinData(
    list, d, {});
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const qq = list.items
    .find((i) => i.id === "qqLabel");
  assert.equal(qq.visible, true);
  assert.equal(qq.runtimeData.text,
    "SYNTH-QQ");
  // 空表未达标: qq 隐, 文本不赋值
  const list2 = buildDrawList(skin, {});
  const d2 = openWin({ config: {},
    rechargeSum: 999999 });
  applyKu25SuperVipSkinData(list2, d2, {});
  const qq2 = list2.items
    .find((i) => i.id === "qqLabel");
  assert.equal(qq2.visible, false);
  assert.equal(qq2.runtimeData.text,
    undefined);
});

test("ListItemsFor恒null/签名稳定", () => {
  const d = openWin(
    { ...SYNTH, rechargeSum: 15000 });
  assert.equal(
    ku25SuperVipListItemsFor(d)(
      { tag: "List", attrs: { id: "x" } }),
    null);
  assert.equal(
    ku25SuperVipSkinSignature(d),
    ku25SuperVipSkinSignature(d));
  assert.equal(
    ku25SuperVipSkinSignature(null),
    "none");
});
