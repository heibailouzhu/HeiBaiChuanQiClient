// 资源不足提示窗
// TipsInsuffResourcesView
// 1:1 数据赋值测试: 合成
// open/close/未 open 喂赋值层,
// 仿真实 TipsInsuffResourcesSkin
// 结构核 apply; 真实资源核对
// 走 tools/check_skin_view
// tipsinsuffresources=
// sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  tipsInsuffResourcesSkinData,
  tipsInsuffResourcesClickIntent,
  tipsInsuffResourcesListItemsFor,
  applyTipsInsuffResourcesSkinData,
  tipsInsuffResourcesSkinSignature,
  QAT_YUANBAO,
  TIPS136_RAW,
  SKIN_DEFAULT_TEXT,
} from "../src/tips_insuff_resources_skin_data.mjs";

const prevOf = (d) => ({
  moneyType: d.moneyType,
  text: d.text,
  raw: d.raw,
  segments: d.segments,
  textAssigned: d.textAssigned });

test("资源不足: 元宝分支富文本零花钱单叹号", () => {
  const d =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: QAT_YUANBAO });
  assert.equal(d.branch, "yuanbao");
  assert.equal(d.moneyType, 4);
  assert.equal(d.argApplied, true);
  assert.equal(d.raw, TIPS136_RAW);
  assert.equal(d.text,
    "还差点元宝，充点零花钱玩玩！");
  assert.equal(d.segments.length, 1);
  assert.equal(d.segments[0].color,
    0xe5ddcf);
  assert.equal(d.unassigned, 0);
  assert.equal(d.skinName,
    "TipsInsuffResourcesSkin");
  assert.equal(d.postMode,
    "OPENVIEW_CENTER");
});

test("资源不足: 皮肤默认小钱双叹号与语言表不一致", () => {
  const d =
    tipsInsuffResourcesSkinData({
      opened: false });
  assert.equal(d.text,
    SKIN_DEFAULT_TEXT);
  assert.equal(d.text,
    "还差点元宝，充点小钱玩玩！！");
  assert.notEqual(d.text,
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 4 }).text);
  assert.equal(d.branch, "unopened");
  assert.equal(d.textAssigned, false);
  assert.equal(d.unassigned, 1);
  assert.deepEqual(d.listenersBound,
    []);
});

test("资源不足: 首开不传参 moneyType0 空文案", () => {
  const d =
    tipsInsuffResourcesSkinData({});
  assert.equal(d.moneyType, 0);
  assert.equal(d.argApplied, false);
  assert.equal(d.branch, "empty");
  assert.equal(d.text, "");
  assert.equal(d.textAssigned, true);
  assert.equal(d.unassigned, 0);
});

test("资源不足: 非元宝类型只清 text 分支", () => {
  // qatBindYb=3 真实枚举,
  // 当前无调用方传 (死分支)
  const d =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 3 });
  assert.equal(d.moneyType, 3);
  assert.equal(d.branch, "empty");
  assert.equal(d.text, "");
  assert.equal(d.raw, null);
});

test("资源不足: 传0不覆写残留元宝类型", () => {
  const first =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 4 });
  const d =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 0,
      prev: prevOf(first) });
  assert.equal(d.argApplied, false);
  assert.equal(d.moneyType, 4);
  assert.equal(d.branch, "yuanbao");
  assert.equal(d.text,
    "还差点元宝，充点零花钱玩玩！");
});

test("资源不足: 不传参重开残留元宝文案", () => {
  const first =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 4 });
  const closed =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 4,
      prev: prevOf(first),
      closed: true });
  const d =
    tipsInsuffResourcesSkinData({
      prev: prevOf(closed) });
  assert.equal(d.moneyType, 4);
  assert.equal(d.branch, "yuanbao");
  assert.equal(d.opened, true);
});

test("资源不足: 非元宝后传元宝切换文案", () => {
  const first =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 3 });
  const d =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 4,
      prev: prevOf(first) });
  assert.equal(d.branch, "yuanbao");
  assert.equal(d.text,
    "还差点元宝，充点零花钱玩玩！");
});

test("资源不足: 元宝后传非元宝清文案 raw残留", () => {
  const first =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 4 });
  const d =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 1,
      prev: prevOf(first) });
  assert.equal(d.branch, "empty");
  assert.equal(d.text, "");
  // 旧只赋 text="", raw/
  // segments 字段残留透出
  assert.equal(d.raw, TIPS136_RAW);
  assert.equal(d.segments.length, 1);
});

test("资源不足: 监听绑定序 goto后close", () => {
  const d =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 4 });
  assert.deepEqual(d.listenersBound,
    ["btnGoto", "btnClose"]);
  assert.equal(d.gotoLabel, "前往充值");
  assert.equal(d.gotoLabelAssigned,
    false);
  assert.equal(d.closeLabel, "");
  assert.equal(d.closeLabelAssigned,
    false);
  assert.equal(d.redDots, 0);
});

test("资源不足: close解绑序相反文案全残留", () => {
  const first =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 4 });
  const d =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 4,
      prev: prevOf(first),
      closed: true });
  assert.equal(d.closed, true);
  assert.equal(d.opened, false);
  assert.deepEqual(d.listenersBound,
    []);
  assert.deepEqual(d.closeUnbindOrder,
    ["btnClose", "btnGoto"]);
  assert.equal(d.moneyType, 4);
  assert.equal(d.text,
    "还差点元宝，充点零花钱玩玩！");
  assert.equal(d.unassigned, 0);
});

test("资源不足: 点击意图 goto充值后关 close只关", () => {
  const d =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 4 });
  const goto =
    tipsInsuffResourcesClickIntent(
      d, "btnGoto");
  assert.equal(goto.kind, "recharge");
  assert.equal(goto.onPayArg, "");
  assert.equal(goto.onPayEffect,
    "close+open RechargeView");
  assert.equal(goto.thenClose, true);
  assert.equal(goto.reproduced, false);
  const close =
    tipsInsuffResourcesClickIntent(
      d, "btnClose");
  assert.equal(close.kind, "close");
  const none =
    tipsInsuffResourcesClickIntent(
      d, "strLab");
  assert.equal(none.kind, "none");
});

test("资源不足: apply仿皮肤赋值与签名", () => {
  const skin = parseExmlSkin(`<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="TipsInsuffResourcesSkin" xmlns:e="http://ns.egret.com/eui" width="331" height="145">
<e:Image id="dragDropUI" source="revive_bg" scale9Grid="37,18,227,109" width="331"/>
<e:Label id="strLab" text="还差点元宝，充点小钱玩玩！！" width="280" height="50" size="20" textColor="0xe5ddcf"/>
<e:Button id="btnGoto" label="前往充值" y="90"/>
<e:Button id="btnClose" label="" width="60" height="60" y="-10" x="315"/>
</e:Skin>`);
  const list = buildDrawList(skin, {});
  const d =
    tipsInsuffResourcesSkinData({
      moneyTypeArg: 4 });
  const stats =
    applyTipsInsuffResourcesSkinData(
      list, d, {});
  assert.equal(stats.textAssigned, true);
  assert.equal(stats.segmentCount, 1);
  assert.equal(stats.unassigned, 0);
  assert.deepEqual(stats.hostMissing,
    []);
  const lab = list.items
    .find((i) => i.id === "strLab");
  assert.equal(lab.runtimeData.text,
    "还差点元宝，充点零花钱玩玩！");
  assert.equal(
    tipsInsuffResourcesListItemsFor(d)(),
    null);
  assert.notEqual(
    tipsInsuffResourcesSkinSignature(d),
    tipsInsuffResourcesSkinSignature(
      tipsInsuffResourcesSkinData({
        opened: false })));
  assert.equal(
    tipsInsuffResourcesSkinSignature(
      null), "none");
});
