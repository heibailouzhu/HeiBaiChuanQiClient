// vipPrivilege 两皮肤 1:1 数据赋值测试:
// VipPrivilegeView VIP6/7 特权窗 +
// VipPrivilegeItem 豪礼项,
// check vipprivilege=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  VIP_PRIVILEGE_SKINS,
  VIP_PRIVILEGE_ITEMS6,
  VIP_PRIVILEGE_ITEMS7,
  vipPrivilegeSkinData,
  vipPrivilegeListItemsFor,
  applyVipPrivilegeSkinData,
  vipPrivilegeSkinSignature,
} from "../src/vip_privilege_skin_data.mjs";

const ev = (d, event, params = {}, hosts = {}) =>
  vipPrivilegeSkinData({
    skin: d.skinName, event, prev: d, params, hosts });

test("皮肤元数据: 两皮肤/宿主/引用数/尺寸", () => {
  assert.equal(
    Object.keys(VIP_PRIVILEGE_SKINS).length, 2);
  const a = VIP_PRIVILEGE_SKINS.VipPrivilegeViewSkin;
  assert.equal(a.host, "app.VipPrivilegeView");
  assert.equal(a.width, 400);
  assert.equal(a.height, 500);
  assert.equal(a.exmlRefs, 0);
  assert.equal(a.jsRefs, 1);
  assert.equal(a.parts.labTitle1.text, "会员专属特权");
  assert.match(a.parts.labDesc1.text, /1000000元宝/);
  const b = VIP_PRIVILEGE_SKINS.VipPrivilegeItemSkin;
  assert.equal(b.host, "app.VipPrivilegeItem");
  assert.equal(b.width, 350);
  assert.equal(b.height, null);
  assert.equal(b.exmlRefs, 1);
  assert.equal(b.jsRefs, 0);
});

test("空态: 主窗未赋值11件/列表空", () => {
  const d = vipPrivilegeSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 11);
  assert.equal(d.listItems, null);
  assert.equal(d.level, null);
});

test("initUI: 绑关闭/滚动/渲染器", () => {
  const d = vipPrivilegeSkinData({ event: "initUI" });
  assert.equal(d.scrollerBound, true);
  assert.equal(d.itemRendererSet, true);
  assert.equal(d.parts.labDesc3List.state,
    "VipPrivilegeItem");
  assert.equal(d.unassigned, 8);
});

test("initUI btnClose 缺失: 抛错后续不到达", () => {
  const d = vipPrivilegeSkinData({
    event: "initUI", hosts: { btnClose: false } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "initUI:btnClose");
  assert.equal(d.scrollerBound, false);
  assert.equal(d.itemRendererSet, false);
});

test("open 6: 标题/描述/五项硬编码", () => {
  const d = vipPrivilegeSkinData({
    event: "open", params: { level: 6 } });
  assert.equal(d.branch,
    "VipPrivilegeView.open:showVip6");
  assert.equal(d.parts.labTitle2.text, "会员专属称号");
  assert.match(d.parts.labDesc1.text, /150次世界聊天/);
  assert.match(d.parts.labDesc2.text, /橙星会员/);
  assert.equal(d.listItems.length, 5);
  assert.deepEqual(
    d.listItems.map((i) => i.itemData.id),
    [1146, 1115, 1066, 970, 300]);
  assert.deepEqual(
    d.listItems.map((i) => i.itemData.count),
    [1, 1, 300, 666, 100]);
  assert.equal(d.listItems[2].view.itemCountText, "300");
  assert.equal(d.listItems[0].view.itemCountText, "");
  assert.match(d.listItems[0].descText, /天之散件自选箱/);
});

test("open 7: 橙月文案/五项硬编码", () => {
  const d = vipPrivilegeSkinData({
    event: "open", params: { level: 7 } });
  assert.match(d.parts.labDesc1.text, /180次世界聊天/);
  assert.match(d.parts.labDesc2.text, /橙月会员/);
  assert.deepEqual(
    d.listItems.map((i) => i.itemData.id),
    [1272, 1241, 265, 970, 852]);
  assert.equal(d.listItems[2].view.itemCountText, "1888");
});

test("open 松比较: 字符串6也进 showVip6", () => {
  const d = vipPrivilegeSkinData({
    event: "open", params: { level: "6" } });
  assert.equal(d.branch,
    "VipPrivilegeView.open:showVip6");
  assert.equal(d.listItems.length, 5);
});

test("open 非6/7: 什么都不赋默认残留", () => {
  for (const level of [undefined, 5, 8, null]) {
    const d = vipPrivilegeSkinData({
      event: "open", params: { level } });
    assert.equal(d.branch,
      "VipPrivilegeView.open:noop");
    assert.equal(d.listItems, null);
    assert.equal(d.parts.labTitle2.text, "会员专属特权");
    assert.match(d.parts.labDesc1.text, /1000000元宝/);
    assert.equal(d.unassigned, 11);
  }
});

test("open 6 后 open 8: 旧文案列表残留不清", () => {
  const d0 = vipPrivilegeSkinData({
    event: "open", params: { level: 6 } });
  const d = ev(d0, "open", { level: 8 });
  assert.equal(d.branch, "VipPrivilegeView.open:noop");
  assert.match(d.parts.labDesc2.text, /橙星会员/);
  assert.equal(d.listItems.length, 5);
});

test("showVip 宿主缺失: 赋值序抛错后项不到达", () => {
  const d = vipPrivilegeSkinData({
    event: "open", params: { level: 6 },
    hosts: { labDesc1: false } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "showVip6:labDesc1");
  assert.equal(d.parts.labTitle1.text, "会员专属特权");
  assert.equal(d.listItems, null);
});

test("StdItems 缺行: stdMissing 显形不抛错", () => {
  const d = vipPrivilegeSkinData({
    event: "open",
    params: { level: 6, stdItems: {} } });
  assert.equal(d.threw, false);
  assert.equal(d.listItems[0].view.stdMissing, true);
  assert.equal(d.listItems[0].view.itemBgSource,
    "quality_1");
});

test("tap btnClose 关窗/其它目标不动", () => {
  const d0 = vipPrivilegeSkinData({
    event: "open", params: { level: 6 } });
  const d = ev(d0, "tap", { target: "btnClose" });
  assert.equal(d.closed, true);
  const e = ev(d0, "tap", { target: "labTitle1" });
  assert.equal(e.closed, false);
});

test("close: 无 superClose 依次解绑", () => {
  const d0 = vipPrivilegeSkinData({ event: "initUI" });
  const d = ev(d0, "close");
  assert.equal(d.closed, true);
  assert.equal(d.scrollerBound, false);
  assert.ok(d.effects.some(
    (s) => s.includes("MouseScroller.unbind")));
  assert.ok(!d.effects.some(
    (s) => s.includes("superClose")));
});

test("close itemScroller 缺失: 抛错解绑不到达", () => {
  const d = vipPrivilegeSkinData({
    event: "close", hosts: { itemScroller: false } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "close:itemScroller");
  assert.equal(d.closed, false);
});

test("项 dataChanged: itemBase 派生+描述", () => {
  const d = vipPrivilegeSkinData({
    skin: "VipPrivilegeItemSkin",
    event: "dataChanged",
    params: { data: VIP_PRIVILEGE_ITEMS6[2] } });
  assert.equal(d.unassigned, 0);
  assert.equal(d.itemView.itemCountText, "300");
  assert.match(d.parts.labDesc.text, /血饮狂刀/);
});

test("项 dataChanged data 空/itemBase 缺失抛错", () => {
  const d = vipPrivilegeSkinData({
    skin: "VipPrivilegeItemSkin",
    event: "dataChanged", params: { data: null } });
  assert.equal(d.throwStage, "dataChanged:data.itemData");
  const e = vipPrivilegeSkinData({
    skin: "VipPrivilegeItemSkin",
    event: "dataChanged",
    params: { data: VIP_PRIVILEGE_ITEMS7[0] },
    hosts: { itemBase: false } });
  assert.equal(e.throwStage, "dataChanged:itemBase");
  assert.match(e.parts.labDesc.text, /1000000元宝/);
});

test("listItemsFor/apply/signature", () => {
  const d = vipPrivilegeSkinData({
    event: "open", params: { level: 7 } });
  const fn = vipPrivilegeListItemsFor(d);
  const items = fn({ tag: "List",
    itemRendererSkinName: "VipPrivilegeItemSkin" });
  assert.equal(items.length, 5);
  assert.equal(items[0].data.kind, "vipPrivilegeItem");
  assert.equal(fn({ tag: "List",
    itemRendererSkinName: "ItemBaseSkin" }), null);
  const list = { items: [
    { id: "labTitle1", tag: "Label", path: "a",
      visible: true, label: { text: "" } },
  ] };
  const stats = applyVipPrivilegeSkinData(list, d);
  assert.equal(stats.unassigned, d.unassigned);
  assert.ok(stats.hostMissing.includes("btnClose"));
  assert.equal(list.items[0].label.text, "会员专属特权");
  assert.equal(vipPrivilegeSkinSignature(null), "none");
  assert.match(vipPrivilegeSkinSignature(d),
    /showVip7/);
});
