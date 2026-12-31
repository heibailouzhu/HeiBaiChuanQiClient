// VIP 客服二维码窗三宿主
// 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// vipcode=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  VIP_CODE_HOSTS,
  VIP_CODE_ENTRY,
  vipCodeSkinData,
  vipCodeListItemsFor,
  applyVipCodeSkinData,
  vipCodeSkinSignature,
} from "../src/vip_code_skin_data.mjs";

const openWin = (host, extra = []) =>
  vipCodeSkinData({ host,
    events: [{ type: "initUI" },
      { type: "open" }, ...extra] });

test("空态未赋值: 无PlayFun入口, 未赋值1, percent100", () => {
  const d = vipCodeSkinData({});
  assert.equal(VIP_CODE_ENTRY, null);
  assert.equal(d.host, "qq");
  assert.equal(d.percentWidth, 100);
  assert.equal(d.percentHeight, 100);
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 1);
});

test("三宿主皮肤差异照录: 标题/码图/宽/关闭x", () => {
  assert.equal(VIP_CODE_HOSTS.qq.title,
    "vip客服微信二维码");
  assert.equal(VIP_CODE_HOSTS.qq.codeImage,
    "weixincode_qq_png");
  assert.equal(VIP_CODE_HOSTS.f4366.title,
    "vip客服QQ二维码");
  assert.equal(
    VIP_CODE_HOSTS.f4366.codeImage,
    "qqcode_png");
  assert.equal(VIP_CODE_HOSTS.ludashi.title,
    null);
  assert.equal(
    VIP_CODE_HOSTS.ludashi.codeImage, null);
  assert.equal(
    VIP_CODE_HOSTS.ludashi.groupWidth, 352);
  assert.equal(VIP_CODE_HOSTS.qq.closeX, 405);
  assert.equal(
    VIP_CODE_HOSTS.ludashi.closeX, 335);
});

test("父窗门控记录: qq/4366看qqLabel, 鲁大师看wxLabel", () => {
  assert.equal(VIP_CODE_HOSTS.qq.entryGate,
    "qqLabel.visible");
  assert.equal(
    VIP_CODE_HOSTS.f4366.entryGate,
    "qqLabel.visible");
  assert.equal(
    VIP_CODE_HOSTS.ludashi.entryGate,
    "wxLabel.visible");
});

test("sample0 QQ open: 只绑关闭钮, 未赋值0", () => {
  const d = openWin("qq");
  assert.equal(d.open, true);
  assert.equal(d.boundClose, true);
  assert.equal(d.unassigned, 0);
  assert.equal(d.className, "QQVipCodeView");
  assert.deepEqual(d.pendingSegments, []);
});

test("onClick不看target: 任意点击都关窗只透出", () => {
  const d = openWin("f4366",
    [{ type: "clickAny" }]);
  assert.equal(d.open, false);
  assert.equal(d.action, "close");
  assert.ok(d.pendingSegments.includes(
    "closeView:VIP4366CodeView"));
});

test("clickClose关窗只透出", () => {
  const d = openWin("qq",
    [{ type: "clickClose" }]);
  assert.equal(d.open, false);
  assert.ok(d.pendingSegments.includes(
    "closeView:QQVipCodeView"));
});

test("鲁大师close游离表达式照录, 其余宿主无", () => {
  const d = openWin("ludashi",
    [{ type: "close" }]);
  assert.equal(d.boundClose, false);
  assert.ok(d.pendingSegments.includes(
    "stray:FuLi4366MicroWin"));
  const q = openWin("qq",
    [{ type: "close" }]);
  assert.deepEqual(q.pendingSegments, []);
});

test("open部件缺在此抛: 关闭钮缺绑钮抛错", () => {
  const d = vipCodeSkinData({
    hosts: { dialogCloseBtn: false },
    events: [{ type: "open" }] });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "dialogCloseBtn.bind");
  assert.equal(d.open, false);
  assert.equal(d.unassigned, 1);
});

test("未绑点击无动作, 未知事件/宿主透出", () => {
  const d = vipCodeSkinData({
    events: [{ type: "clickClose" },
      { type: "clickAny" },
      { type: "bogus" }] });
  assert.equal(d.action, "none");
  assert.deepEqual(d.pendingSegments,
    ["unknownEvent"]);
  const u = vipCodeSkinData({
    host: "nope",
    events: [{ type: "open" }] });
  assert.equal(u.host, "qq");
  assert.ok(u.pendingSegments
    .includes("unknownHost"));
});

test("close后重开: 重新绑钮, pending残留", () => {
  const closed = openWin("ludashi",
    [{ type: "close" }]);
  const d = vipCodeSkinData({
    host: "ludashi", prev: closed,
    events: [{ type: "open" }] });
  assert.equal(d.open, true);
  assert.equal(d.boundClose, true);
  assert.ok(d.pendingSegments.includes(
    "stray:FuLi4366MicroWin"));
});

test("apply仿真QQ皮肤: 绑钮/宿主齐", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="QQVipCodeSkin"
  xmlns:e="http://ns.egret.com/eui">
  <e:Image id="dialogMask" source="dialog_mask"/>
  <e:Group width="420">
    <e:Image id="bg" source="bg_tipstc2_png"/>
    <e:Label id="titleLabel" text="t"/>
    <e:Button id="dialogCloseBtn" x="405" y="-10" width="60" height="60"/>
  </e:Group>
</e:Skin>`);
  const list = buildDrawList(skin, {});
  const stats = applyVipCodeSkinData(
    list, openWin("qq"), {});
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const btn = list.items
    .find((i) => i.id === "dialogCloseBtn");
  assert.equal(btn.runtimeData.bound, true);
});

test("apply仿真鲁大师皮肤: 无标题不报缺失", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="FuliLuDaShiVipCodeSkin"
  xmlns:e="http://ns.egret.com/eui">
  <e:Image id="dialogMask" source="dialog_mask"/>
  <e:Group width="352">
    <e:Image id="bg" source="bg_ldschaojivip2_png"/>
    <e:Button id="dialogCloseBtn" x="335" y="-10" width="60" height="60"/>
  </e:Group>
</e:Skin>`);
  const list = buildDrawList(skin, {});
  const stats = applyVipCodeSkinData(
    list, openWin("ludashi"), {});
  assert.deepEqual(stats.hostMissing, []);
});

test("ListItemsFor恒null/签名稳定", () => {
  const d = openWin("qq");
  assert.equal(
    vipCodeListItemsFor(d)(
      { tag: "List", attrs: { id: "x" } }),
    null);
  assert.equal(vipCodeSkinSignature(d),
    vipCodeSkinSignature(d));
  assert.equal(vipCodeSkinSignature(null),
    "none");
});
