// 充值 4366 渠道窗 1:1 数据赋值
// 测试: 仿真实 Recharge4366Skin
// 结构 (背景+closeBtn+img+
// linkLabel), 真实资源核对走
// tools/check_skin_view
// recharge4366=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  recharge4366SkinData,
  recharge4366QrIntent,
  recharge4366LinkIntent,
  recharge4366ListItemsFor,
  applyRecharge4366SkinData,
  recharge4366SkinSignature,
  RECHARGE_4366_LINK_FLOW,
} from "../src/recharge_4366_skin_data.mjs";

test("4366: open 赋 linkLabel 畸形下划线/img 先隐藏", () => {
  const d = recharge4366SkinData({});
  assert.equal(d.linkText, "前往官网充值");
  // 闭合写成第二个 <u> 照录
  assert.equal(d.linkFlow,
    "<u>前往官网充值<u>");
  assert.equal(d.linkFlow,
    RECHARGE_4366_LINK_FLOW);
  assert.equal(d.imgVisible, false);
  assert.equal(d.imgTextureSet, false);
  assert.equal(d.unassigned, 0);
  assert.deepEqual(recharge4366QrIntent(),
    { kind: "recharge4366QrCode",
      reproduced: false });
  assert.deepEqual(recharge4366LinkIntent(),
    { kind: "recharge4366PayLink",
      reproduced: false });
});

test("4366: 二维码 loaded 才显/empty·error·loadfail 恒隐藏", () => {
  const loaded = recharge4366SkinData({
    qrState: "loaded" });
  assert.equal(loaded.imgVisible, true);
  assert.equal(loaded.imgTextureSet, true);
  for (const qrState of
      ["pending", "empty", "error",
       "loadfail"]) {
    const d = recharge4366SkinData({
      qrState });
    assert.equal(d.imgVisible, false,
      qrState);
    assert.equal(d.imgTextureSet, false,
      qrState);
  }
});

test("4366: 未 open 空态/close 残留/重开 texture 残留", () => {
  const empty = recharge4366SkinData({
    opened: false });
  assert.equal(empty.linkText, null);
  assert.equal(empty.imgVisible, null);
  assert.equal(empty.unassigned, 2);
  // 未 open 先 close 旧读 httpReq 抛错
  assert.equal(empty.closeWithoutOpen,
    true);
  const loaded = recharge4366SkinData({
    qrState: "loaded" });
  const closed = recharge4366SkinData({
    opened: false, prev: loaded });
  assert.equal(closed.residual, true);
  assert.equal(closed.imgVisible, true);
  assert.equal(closed.linkText,
    "前往官网充值");
  assert.equal(closed.unassigned, 0);
  // 重开 img 先隐藏, 旧 texture 残留
  const reopened = recharge4366SkinData({
    prev: closed });
  assert.equal(reopened.imgVisible, false);
  assert.equal(reopened.imgTextureSet,
    true);
  assert.equal(reopened.residual, true);
  assert.notEqual(
    recharge4366SkinSignature(empty),
    recharge4366SkinSignature(loaded));
  assert.equal(
    recharge4366ListItemsFor(loaded)(
      { tag: "List", attrs: {} }), null);
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="Recharge4366Skin" xmlns:e="http://ns.egret.com/eui" width="458" height="573">
  <e:Image id="dragDropUI" source="saomachongzhi2_png"/>
  <e:Image id="closeBtn" source="fuli4366_json.btn_smczx" x="412" y="11"/>
  <e:Image id="img" width="174" height="174" y="337" x="142"/>
  <e:Label id="linkLabel" text="前往官网充值" x="321" y="528" size="20" textColor="0x28ee01"/>
</e:Skin>`;

test("4366: 赋值到绘制清单/空态保留默认", () => {
  const skin = parseExmlSkin(SKIN);
  const d = recharge4366SkinData({
    qrState: "loaded" });
  const list = buildDrawList(skin, {});
  const stats = applyRecharge4366SkinData(
    list, d, {});
  assert.equal(stats.itemsAssigned, 2);
  assert.equal(stats.sourceHit, 0);
  assert.equal(stats.sourceMissing, 0);
  assert.deepEqual(stats.hostMissing, []);
  const link = list.items.find(
    (i) => i.id === "linkLabel");
  assert.equal(link.label.text,
    "前往官网充值");
  assert.equal(link.runtimeData.textFlow,
    "<u>前往官网充值<u>");
  const img = list.items.find(
    (i) => i.id === "img");
  assert.equal(img.visible, true);
  assert.equal(img.effectiveVisible, true);
  const empty = recharge4366SkinData({
    opened: false });
  const list2 = buildDrawList(skin, {});
  const stats2 =
    applyRecharge4366SkinData(
      list2, empty, {});
  assert.equal(stats2.itemsAssigned, 0);
  assert.equal(stats2.unassigned, 2);
  const img2 = list2.items.find(
    (i) => i.id === "img");
  assert.equal(img2.visible, true);
});
