// 充值 Request 等待窗 1:1 数据赋值
// 测试: 仿真实 RechargeRequestSkin
// 结构 (Rect 遮罩+tipsLabel), 真实
// 资源核对走 tools/check_skin_view
// rechargerequest=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  rechargeRequestSkinData,
  rechargeRequestOrderIntent,
  rechargeRequestListItemsFor,
  applyRechargeRequestSkinData,
  rechargeRequestSkinSignature,
  RECHARGE_REQUEST_TIPS_TEXT,
} from "../src/recharge_request_skin_data.mjs";

test("Request: initUI 唯一赋值 tipsLabel", () => {
  const d = rechargeRequestSkinData({});
  assert.equal(d.tipsText,
    "正在拉起支付...\n"
    + "如果长时间无响应，请检测网络状况重新购买");
  assert.equal(d.tipsText,
    RECHARGE_REQUEST_TIPS_TEXT);
  assert.equal(d.tipsAssigned, true);
  assert.equal(d.residual, false);
  assert.equal(d.unassigned, 0);
  // 构造 percent 100 覆盖皮肤 400x300
  assert.equal(d.percentWidth, 100);
  assert.equal(d.percentHeight, 100);
  assert.deepEqual(
    rechargeRequestOrderIntent(),
    { kind: "rechargeRequestOrder",
      reproduced: false });
});

test("Request: 未 init 空态/close 残留/重开不重赋值", () => {
  const empty = rechargeRequestSkinData({
    inited: false });
  assert.equal(empty.tipsText, null);
  assert.equal(empty.tipsAssigned, false);
  assert.equal(empty.unassigned, 1);
  const first = rechargeRequestSkinData({});
  // close 不清 tipsLabel
  const closed = rechargeRequestSkinData({
    inited: false, prev: first });
  assert.equal(closed.tipsText,
    RECHARGE_REQUEST_TIPS_TEXT);
  assert.equal(closed.residual, true);
  assert.equal(closed.tipsAssigned, false);
  assert.equal(closed.unassigned, 0);
  // 重开 initUI 不重跑, 残留同值
  const reopened = rechargeRequestSkinData({
    inited: true, prev: closed });
  assert.equal(reopened.tipsText,
    RECHARGE_REQUEST_TIPS_TEXT);
  assert.equal(reopened.tipsAssigned, false);
  assert.equal(reopened.residual, true);
  assert.notEqual(
    rechargeRequestSkinSignature(empty),
    rechargeRequestSkinSignature(first));
  assert.equal(
    rechargeRequestListItemsFor(first)(
      { tag: "List", attrs: {} }), null);
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="RechargeRequestSkin" width="400" height="300" xmlns:e="http://ns.egret.com/eui">
  <e:Rect width="100%" height="100%" fillAlpha="0.3"/>
  <e:Label id="tipsLabel" text="" verticalCenter="0" size="26" width="100%" textAlign="center"/>
</e:Skin>`;

test("Request: 赋值到绘制清单/空态保留默认", () => {
  const skin = parseExmlSkin(SKIN);
  const d = rechargeRequestSkinData({});
  const list = buildDrawList(skin, {});
  const stats = applyRechargeRequestSkinData(
    list, d, {});
  assert.equal(stats.itemsAssigned, 1);
  assert.equal(stats.sourceHit, 0);
  assert.equal(stats.sourceMissing, 0);
  assert.deepEqual(stats.hostMissing, []);
  const tips = list.items.find(
    (i) => i.id === "tipsLabel");
  assert.equal(tips.label.text,
    RECHARGE_REQUEST_TIPS_TEXT);
  assert.equal(tips.effectiveVisible, true);
  const empty = rechargeRequestSkinData({
    inited: false });
  const list2 = buildDrawList(skin, {});
  const stats2 =
    applyRechargeRequestSkinData(
      list2, empty, {});
  assert.equal(stats2.itemsAssigned, 0);
  assert.equal(stats2.unassigned, 1);
  const tips2 = list2.items.find(
    (i) => i.id === "tipsLabel");
  assert.equal(tips2.label.text, "");
});
