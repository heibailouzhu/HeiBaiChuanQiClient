// 充值 QRCode 渠道窗 1:1 数据赋值
// 测试: 仿真实 RechargeQRCodeSkin
// 结构 (背景+closeBtn+rect+img+
// pf37+linkLabel+unusualGroup),
// 真实资源核对走 tools/check_skin_view
// rechargeqrcode=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  rechargeQrCodeSkinData,
  rechargeQrCodeQrIntent,
  rechargeQrCodeLinkIntent,
  rechargeQrCodeListItemsFor,
  applyRechargeQrCodeSkinData,
  rechargeQrCodeSkinSignature,
} from "../src/recharge_qrcode_skin_data.mjs";

test("QRCode: sougou 换背景/link 畸形下划线/img 先隐藏", () => {
  const d = rechargeQrCodeSkinData({});
  assert.equal(d.channel, "sougou");
  assert.equal(d.dragSource,
    "saomachongzhi3_png");
  assert.equal(d.rectVisible, true);
  assert.equal(d.imgVisible, false);
  assert.equal(d.linkVisible, true);
  assert.equal(d.linkX, 311);
  assert.equal(d.linkText, "前往官网充值");
  // 闭合写成第二个 <u> 照录
  assert.equal(d.linkFlow,
    "<u>前往官网充值<u>");
  // pf37/unusualGroup/unusualLabel 恒未赋
  assert.equal(d.unassigned, 3);
  assert.deepEqual(
    rechargeQrCodeQrIntent(d),
    { kind: "rechargeQrCodeFetch",
      channel: "sougou",
      reproduced: false });
  assert.deepEqual(
    rechargeQrCodeLinkIntent(d),
    { kind: "rechargeQrCodePayLink",
      channel: "sougou",
      reproduced: false });
});

test("QRCode: 各渠道 link/rect/意图分支", () => {
  const ludashi = rechargeQrCodeSkinData({
    channel: "ludashi" });
  assert.equal(ludashi.dragSource,
    "saomachongzhi2_png");
  assert.equal(ludashi.linkVisible, false);
  assert.equal(ludashi.linkX, 311);
  assert.equal(ludashi.linkText, null);
  assert.equal(ludashi.unassigned, 4);
  assert.equal(
    rechargeQrCodeLinkIntent(ludashi),
    null);
  for (const channel of
      ["aqiyi", "pf2144", "shunwang"]) {
    const d = rechargeQrCodeSkinData({
      channel });
    assert.equal(d.linkVisible, true,
      channel);
    assert.equal(d.linkX, 192, channel);
    assert.equal(d.linkFlow,
      "<u>更多充值<u>", channel);
    assert.equal(d.rectVisible,
      channel !== "shunwang", channel);
  }
  assert.equal(rechargeQrCodeQrIntent(
    rechargeQrCodeSkinData({
      channel: "aqiyi" })).kind,
    "rechargeQrCodeIqiyiPay");
  assert.equal(rechargeQrCodeQrIntent(
    rechargeQrCodeSkinData({
      channel: "shunwang" })).kind,
    "rechargeQrCodeOrderChain");
  assert.equal(rechargeQrCodeLinkIntent(
    rechargeQrCodeSkinData({
      channel: "pf2144" })).kind,
    "rechargeQrCodeMgrRecharge");
  const other = rechargeQrCodeSkinData({
    channel: "other" });
  assert.equal(other.rectVisible, true);
  assert.equal(other.linkVisible, false);
  assert.equal(
    rechargeQrCodeQrIntent(other), null);
  assert.equal(
    rechargeQrCodeLinkIntent(other), null);
  // 未知渠道按 other 无分支
  assert.equal(rechargeQrCodeSkinData({
    channel: "zzz" }).channel, "other");
});

test("QRCode: 无参 ludashi/sougou 抛错显形/基础赋值已生效", () => {
  for (const channel of
      ["ludashi", "sougou"]) {
    const d = rechargeQrCodeSkinData({
      channel, hasArg: false,
      qrState: "loaded" });
    assert.equal(d.missingArg, true,
      channel);
    // 请求未发, img 不显
    assert.equal(d.imgVisible, false,
      channel);
    assert.equal(
      rechargeQrCodeQrIntent(d), null);
  }
  // sougou 抛错前 link/背景已赋
  const sougou = rechargeQrCodeSkinData({
    channel: "sougou", hasArg: false });
  assert.equal(sougou.linkVisible, true);
  assert.equal(sougou.dragSource,
    "saomachongzhi3_png");
  // aqiyi/pf2144/shunwang 不读参数
  for (const channel of
      ["aqiyi", "pf2144", "shunwang",
       "other"]) {
    assert.equal(rechargeQrCodeSkinData({
      channel, hasArg: false })
      .missingArg, false, channel);
  }
});

test("QRCode: 二维码 loaded 才显/其余状态恒隐藏", () => {
  const loaded = rechargeQrCodeSkinData({
    qrState: "loaded" });
  assert.equal(loaded.imgVisible, true);
  assert.equal(loaded.imgTextureSet, true);
  for (const qrState of
      ["pending", "empty", "error",
       "loadfail", "payerror",
       "ordererror"]) {
    const d = rechargeQrCodeSkinData({
      qrState });
    assert.equal(d.imgVisible, false,
      qrState);
    assert.equal(d.imgTextureSet, false,
      qrState);
  }
});

test("QRCode: 未 open 空态/close 残留/重开残留照录", () => {
  const empty = rechargeQrCodeSkinData({
    opened: false });
  assert.equal(empty.linkVisible, null);
  assert.equal(empty.imgVisible, null);
  assert.equal(empty.unassigned, 7);
  // 未 open 先 close 旧读 httpReq 抛错
  assert.equal(empty.closeWithoutOpen,
    true);
  const loaded = rechargeQrCodeSkinData({
    qrState: "loaded" });
  const closed = rechargeQrCodeSkinData({
    opened: false, prev: loaded });
  assert.equal(closed.residual, true);
  assert.equal(closed.imgVisible, true);
  assert.equal(closed.dragSource,
    "saomachongzhi3_png");
  assert.equal(closed.linkText,
    "前往官网充值");
  assert.equal(closed.unassigned, 3);
  // 重开 ludashi: img 先隐藏旧 texture
  // 残留, 背景不恢复默认, link 隐藏
  // x 复位 311 旧文案残留
  const reopened = rechargeQrCodeSkinData({
    channel: "ludashi", prev: closed });
  assert.equal(reopened.imgVisible, false);
  assert.equal(reopened.imgTextureSet,
    true);
  assert.equal(reopened.dragSource,
    "saomachongzhi3_png");
  assert.equal(reopened.linkVisible,
    false);
  assert.equal(reopened.linkX, 311);
  assert.equal(reopened.linkText,
    "前往官网充值");
  assert.equal(reopened.linkAssigned,
    false);
  assert.equal(reopened.residual, true);
  assert.equal(reopened.unassigned, 3);
  assert.notEqual(
    rechargeQrCodeSkinSignature(empty),
    rechargeQrCodeSkinSignature(loaded));
  assert.equal(
    rechargeQrCodeListItemsFor(loaded)(
      { tag: "List", attrs: {} }), null);
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="RechargeQRCodeSkin" xmlns:e="http://ns.egret.com/eui" width="458" height="573">
  <e:Image id="dragDropUI" source="saomachongzhi2_png"/>
  <e:Image id="closeBtn" source="fuli4366_json.btn_smczx" x="412" y="11"/>
  <e:Rect id="rect" width="190" height="190" x="134" y="309" fillColor="0xffffff"/>
  <e:Image id="img" width="174" height="174" y="317" x="142"/>
  <e:Group id="pf37" width="174" height="174" x="142" y="317" visible="false">
    <e:Image source="37_smczzq_0"/>
    <e:Image source="37_smczzq_1" anchorOffsetX="87" anchorOffsetY="87" x="87" y="87"/>
  </e:Group>
  <e:Label id="linkLabel" text="+更多充值方式" x="311" y="528" size="20" textColor="0x28EE01" stroke="2" visible="false"/>
  <e:Group id="unusualGroup" width="458" height="200" y="313" x="0" visible="false">
    <e:Image source="37_smcz_tanhao" width="150" height="150" x="154"/>
    <e:Label id="unusualLabel" text="渠道异常" y="169" horizontalCenter="0" size="20" stroke="2" x="-284" textColor="0xe5ddcf"/>
  </e:Group>
</e:Skin>`;

test("QRCode: 赋值到绘制清单/空态保留默认/pf37 恒隐", () => {
  const skin = parseExmlSkin(SKIN);
  const d = rechargeQrCodeSkinData({
    qrState: "loaded" });
  const list = buildDrawList(skin, {});
  const stats = applyRechargeQrCodeSkinData(
    list, d, {});
  // drag/rect/img/link 四项
  assert.equal(stats.itemsAssigned, 4);
  assert.equal(stats.unassigned, 3);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("dragDropUI")
    .image.source, "saomachongzhi3_png");
  assert.equal(byId("rect").visible, true);
  assert.equal(byId("img").visible, true);
  assert.equal(byId("img")
    .effectiveVisible, true);
  assert.equal(byId("linkLabel")
    .visible, true);
  assert.equal(byId("linkLabel")
    .label.text, "前往官网充值");
  assert.equal(byId("linkLabel")
    .runtimeData.textFlow,
    "<u>前往官网充值<u>");
  // 37 窗节点本窗不赋, 保持隐藏
  assert.equal(byId("pf37").visible,
    false);
  assert.equal(byId("unusualGroup")
    .visible, false);
  assert.equal(byId("unusualLabel")
    .effectiveVisible, false);
  const empty = rechargeQrCodeSkinData({
    opened: false });
  const list2 = buildDrawList(skin, {});
  const stats2 =
    applyRechargeQrCodeSkinData(
      list2, empty, {});
  assert.equal(stats2.itemsAssigned, 0);
  assert.equal(stats2.unassigned, 7);
  const img2 = list2.items.find(
    (i) => i.id === "img");
  assert.equal(img2.visible, true);
  // shunwang rect 隐/link x192
  const sw = rechargeQrCodeSkinData({
    channel: "shunwang" });
  const list3 = buildDrawList(skin, {});
  applyRechargeQrCodeSkinData(
    list3, sw, {});
  assert.equal(list3.items.find(
    (i) => i.id === "rect").visible,
    false);
  assert.equal(list3.items.find(
    (i) => i.id === "linkLabel")
    .rect.x, 192);
});
