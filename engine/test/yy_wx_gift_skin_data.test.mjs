// YY 微信红包子窗
// YYWxGiftWinSkin 单宿主
// 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// yywxgift=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  YY_WX_GIFT_SKIN,
  YY_WX_GIFT_ACTIVITY,
  YY_WX_CODE_TEXTS,
  yyWxCodeTip,
  yyWxGiftSkinData,
  yyWxGiftListItemsFor,
  applyYyWxGiftSkinData,
  yyWxGiftSkinSignature,
} from "../src/yy_wx_gift_skin_data.mjs";

test("空态未赋值: 1027x690, 活动10027真配置, 未赋值4", () => {
  const d = yyWxGiftSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(YY_WX_GIFT_SKIN.width, 1027);
  assert.equal(YY_WX_GIFT_SKIN.height, 690);
  assert.equal(d.className, "YYWxGiftWin");
  assert.equal(YY_WX_GIFT_ACTIVITY.id, 10027);
  assert.equal(
    YY_WX_GIFT_ACTIVITY.activityType, 10014);
  assert.equal(YY_WX_GIFT_ACTIVITY.isClosed, 1);
  assert.deepEqual(
    YY_WX_GIFT_ACTIVITY.normalRewards,
    [{ id: 492, type: 0, count: 1 }]);
  assert.equal(d.boundClose, false);
  assert.equal(d.itemData, null);
  assert.equal(d.unassigned, 4);
});

test("initUI只绑两钮; 部件缺失绑钮抛且前钮已绑", () => {
  const d = yyWxGiftSkinData({
    events: [{ type: "initUI" }] });
  assert.equal(d.boundClose, true);
  assert.equal(d.boundGet, true);
  assert.equal(d.unassigned, 2);
  const bad = yyWxGiftSkinData({
    hosts: { btnGetAward: false },
    events: [{ type: "initUI" }] });
  assert.equal(bad.boundClose, true);
  assert.equal(bad.boundGet, false);
  assert.equal(bad.throwStage,
    "btnGetAward.bind");
});

test("open清输入+赋NormalRewards[0]; 参数忽略", () => {
  const d = yyWxGiftSkinData({
    events: [{ type: "initUI" },
      { type: "input", value: "旧码" },
      { type: "open", args: [1, 2] }] });
  assert.equal(d.cdKeyText, "");
  assert.deepEqual(d.itemData,
    { id: 492, type: 0, count: 1 });
  assert.equal(d.itemAssigned, true);
  assert.equal(d.unassigned, 0);
});

test("open配置缺: itemData残留旧奖励不清空", () => {
  const first = yyWxGiftSkinData({
    events: [{ type: "initUI" },
      { type: "open" }] });
  const d = yyWxGiftSkinData({
    prev: first,
    env: { activityConfig: null },
    events: [{ type: "input",
        value: "x" },
      { type: "open" }] });
  assert.equal(d.cdKeyText, "");
  assert.deepEqual(d.itemData,
    { id: 492, type: 0, count: 1 });
});

test("open NormalRewards缺失抛/空数组赋null; cdKeyText缺先抛", () => {
  const bad = yyWxGiftSkinData({
    env: { activityConfig:
      { Id: 10027 } },
    events: [{ type: "open" }] });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "NormalRewards[0]");
  const empty = yyWxGiftSkinData({
    env: { activityConfig:
      { Id: 10027, NormalRewards: [] } },
    events: [{ type: "open" }] });
  assert.equal(empty.itemData, null);
  assert.equal(empty.itemAssigned, true);
  const noTxt = yyWxGiftSkinData({
    hosts: { cdKeyText: false },
    events: [{ type: "open" }] });
  assert.equal(noTxt.throwStage,
    "cdKeyText.text");
  assert.equal(noTxt.itemAssigned, false);
});

test("clickGet空/纯空格静默return无提示不发送", () => {
  for (const v of ["", "   ", "\t\n"]) {
    const d = yyWxGiftSkinData({
      events: [{ type: "initUI" },
        { type: "open" },
        { type: "input", value: v },
        { type: "clickGet" }] });
    assert.equal(d.action, "silentReturn");
    assert.equal(d.sendCount, 0);
    assert.equal(d.tip, null);
  }
});

test("clickGet发未trim原文, 无长度下限, 不清框可重复发", () => {
  const d = yyWxGiftSkinData({
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "input", value: " ab " },
      { type: "clickGet" },
      { type: "clickGet" }] });
  assert.equal(d.sendCount, 2);
  assert.equal(d.lastSent, " ab ");
  assert.equal(d.cdKeyText, " ab ");
  assert.ok(d.pendingSegments
    .includes("send26_63"));
});

test("未绑钮点击无动作; close解绑后点击失效", () => {
  const unbound = yyWxGiftSkinData({
    events: [{ type: "input",
        value: "code1" },
      { type: "clickGet" },
      { type: "clickClose" }] });
  assert.equal(unbound.sendCount, 0);
  assert.equal(unbound.branch,
    "clickCloseUnbound");
  const closed = yyWxGiftSkinData({
    events: [{ type: "initUI" },
      { type: "close" },
      { type: "input", value: "code1" },
      { type: "clickGet" }] });
  assert.equal(closed.boundGet, false);
  assert.equal(closed.sendCount, 0);
  assert.equal(closed.branch,
    "clickGetUnbound");
});

test("clickClose只透出closeView:self", () => {
  const d = yyWxGiftSkinData({
    events: [{ type: "initUI" },
      { type: "clickClose" }] });
  assert.equal(d.action, "closeSelf");
  assert.ok(d.pendingSegments
    .includes("closeView:self"));
});

test("updateCode死代码: codeState恒undefined必未知错误", () => {
  const d = yyWxGiftSkinData({
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "updateCode" }] });
  assert.equal(d.tip, "未知错误");
  const assumed = yyWxGiftSkinData({
    env: { codeState: 0 },
    events: [{ type: "updateCode" }] });
  assert.equal(assumed.tip,
    YY_WX_CODE_TEXTS[0]);
});

test("yyWxCodeTip: 0成功/空串7-10与越界落未知错误", () => {
  assert.match(yyWxCodeTip(0), /兑换成功/);
  assert.match(yyWxCodeTip(2), /激活码不存在/);
  for (const i of [7, 8, 9, 10, 14, -1,
      undefined, null])
    assert.equal(yyWxCodeTip(i),
      "未知错误");
  assert.equal(YY_WX_CODE_TEXTS.length, 14);
});

test("post2680: 0播payResult+成功提示, 非0只提示", () => {
  const ok = yyWxGiftSkinData({
    events: [{ type: "post2680",
      code: 0 }] });
  assert.equal(ok.payResult, true);
  assert.match(ok.tip, /兑换成功/);
  assert.ok(ok.pendingSegments
    .includes("payResultMC:2"));
  const used = yyWxGiftSkinData({
    events: [{ type: "post2680",
      code: 1 }] });
  assert.equal(used.payResult, false);
  assert.match(used.tip, /已被使用/);
  const blank = yyWxGiftSkinData({
    events: [{ type: "post2680",
      code: 7 }] });
  assert.equal(blank.tip, "未知错误");
});

test("prev残留承接输入与奖励; 未知事件pending", () => {
  const first = yyWxGiftSkinData({
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "input", value: "keep" }] });
  const d = yyWxGiftSkinData({
    prev: first,
    events: [{ type: "bogus" }] });
  assert.equal(d.cdKeyText, "keep");
  assert.deepEqual(d.itemData,
    { id: 492, type: 0, count: 1 });
  assert.equal(d.branch, "unknownEvent");
  assert.ok(d.pendingSegments
    .includes("unknownEvent"));
});

test("apply仿皮肤核赋值; listItems空; signature", () => {
  const skin = parseExmlSkin(
    `<e:Skin class="YYWxGiftWinSkin" `
    + `xmlns:e="http://ns.egret.com/eui" `
    + `xmlns:app="app.*" `
    + `width="1027" height="690">`
    + `<e:Image id="dragDropUI" `
    + `source="apay_bg2_png"/>`
    + `<e:Button id="closeBtn" `
    + `width="61" height="57"/>`
    + `<e:Group width="868" height="545">`
    + `<e:EditableText id="cdKeyText" `
    + `text="" width="399"/>`
    + `<e:Button id="btnGetAward" `
    + `width="137" height="56"/>`
    + `<app:ItemBase id="itemData" `
    + `x="726" y="419"/>`
    + `</e:Group></e:Skin>`);
  const list = buildDrawList(skin, {});
  const data = yyWxGiftSkinData({
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "input", value: " code9 " },
      { type: "clickGet" }] });
  const stats = applyYyWxGiftSkinData(
    list, data, {});
  assert.equal(stats.hostMissing.length, 0);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items
    .find((i) => i.id === id);
  assert.equal(
    byId("cdKeyText").runtimeData.text,
    " code9 ");
  assert.equal(
    byId("cdKeyText").runtimeData.prompt,
    "<请输入激活码>");
  assert.deepEqual(
    byId("itemData").runtimeData.data,
    { id: 492, type: 0, count: 1 });
  assert.equal(
    byId("btnGetAward").runtimeData
      .lastSent, " code9 ");
  assert.equal(
    byId("closeBtn").runtimeData.bound,
    true);
  assert.equal(
    yyWxGiftListItemsFor(data)(), null);
  assert.match(
    yyWxGiftSkinSignature(data),
    /YYWxGiftWin/);
  assert.equal(
    yyWxGiftSkinSignature(null), "none");
});
