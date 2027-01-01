// role/halidom 两皮肤 1:1 数据赋值测试:
// RoleWeaponSoulView/OtherRoleWeaponSoulView
// 双宿主兵魂总览 + WeaponSoulItemView 四件,
// check halidom=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  HALIDOM_SKINS,
  HALIDOM_SAMPLE_DATA,
  halidomSkinData,
  halidomListItemsFor,
  applyHalidomSkinData,
  halidomSkinSignature,
} from "../src/halidom_skin_data.mjs";

const main = (params = {}, event = "childrenCreated") =>
  halidomSkinData({ event, params });
const other = (params = {}, event = "childrenCreated") =>
  halidomSkinData({
    host: "app.OtherRoleWeaponSoulView",
    event, params });
const item = (params = {}, event = "setData", prev) =>
  halidomSkinData({
    skin: "WeaponSoulItemViewSkin",
    event, params, prev });

test("皮肤元数据: 两皮肤/双宿主/引用数/尺寸/残留默认", () => {
  assert.equal(Object.keys(HALIDOM_SKINS).length, 2);
  const a = HALIDOM_SKINS.RoleWeaponSoulViewSkin;
  assert.equal(a.host, "app.RoleWeaponSoulView");
  assert.equal(a.width, 379);
  assert.equal(a.height, 443);
  assert.equal(a.exmlRefs, 0);
  assert.equal(a.jsRefs, 2); // 双宿主同皮
  assert.equal(a.parts.goBtn.text, "前往提升");
  assert.equal(a.parts.redPoint.visible, false);
  const b = HALIDOM_SKINS.WeaponSoulItemViewSkin;
  assert.equal(b.width, null);
  assert.equal(b.exmlRefs, 4); // 主皮内嵌四件
  assert.equal(b.jsRefs, 0); // 靠 EXML 赋皮
  assert.equal(b.parts.weaponName.source, "role_bh_mc4");
  assert.equal(b.parts.curOrder.text, "二十阶");
});

test("空态: 未赋值6件/标题兵魂/无四件", () => {
  const d = halidomSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.titleStr, "兵魂");
  assert.equal(d.unassigned, 6);
  assert.equal(d.weaponItems, null);
});

test("主宿主 childrenCreated: 发58_1/绑goBtn/四件阶数/红点", () => {
  const d = main({ weaponRed: 1 });
  assert.equal(d.branch,
    "RoleWeaponSoulView.childrenCreated");
  assert.ok(d.effects.some(
    (e) => e.includes("send_58_1:1")));
  assert.ok(d.effects.some(
    (e) => e.includes("bind:goBtn")));
  assert.equal(d.parts.goBtn.visible, true);
  assert.equal(d.parts.redPoint.visible, true);
  assert.equal(d.observeCount, 3);
  assert.deepEqual(d.weaponItems.map((v) => v.orderText),
    ["二十阶", "一阶", "零阶", "零阶"]);
  assert.deepEqual(d.weaponItems.map((v) => v.nameSource),
    ["role_bh_mc1", "role_bh_mc2",
     "role_bh_mc3", "role_bh_mc4"]);
  assert.ok(d.weaponItems.every((v) => v.type === 1));
  assert.equal(d.unassigned, 0);
});

test("主宿主红点假: updateRed 隐/函数注入", () => {
  const d = main({ weaponRed: 0 });
  assert.equal(d.parts.redPoint.visible, false);
  const e = halidomSkinData({ event: "updateRed",
    prev: d, params: { weaponRed: () => 1 } });
  assert.equal(e.parts.redPoint.visible, true);
  assert.equal(e.redVisible, true);
});

test("主宿主 init 重调: 观察重复累加/阶数按新数据", () => {
  const d = main({});
  const e = halidomSkinData({ event: "init", prev: d,
    params: { weaponInfo: { 1: { soulOrder: 5 } } } });
  assert.equal(e.observeCount, 6);
  assert.equal(e.weaponItems[0].orderText, "五阶");
  assert.equal(e.weaponItems[1].orderText, "零阶");
});

test("主宿主 onClick: goBtn 开兵魂窗/其他目标静默", () => {
  const d = main({});
  const e = halidomSkinData({ event: "onClick", prev: d });
  assert.ok(e.effects.some(
    (x) => x.includes("open:SoldierSoulWin")));
  const f = halidomSkinData({ event: "onClick", prev: d,
    params: { target: "weaponItem1" } });
  assert.ok(!f.effects.some(
    (x) => x.includes("open:SoldierSoulWin")));
});

test("主宿主 $onClose: super+解绑goBtn", () => {
  const d = halidomSkinData({ event: "$onClose" });
  assert.equal(d.closed, true);
  assert.ok(d.effects.some(
    (e) => e.includes("unbind:goBtn")));
});

test("他宿主 childrenCreated: 不发不绑/按钮红点隐/四件 type2", () => {
  const d = other({});
  assert.equal(d.branch,
    "OtherRoleWeaponSoulView.childrenCreated");
  assert.ok(!d.effects.some(
    (e) => e.includes("send_58_1")));
  assert.ok(!d.effects.some(
    (e) => e.includes("bind:goBtn")));
  assert.equal(d.parts.goBtn.visible, false);
  assert.equal(d.parts.redPoint.visible, false);
  assert.equal(d.observeCount, 0);
  assert.deepEqual(d.weaponItems.map((v) => v.orderText),
    ["三阶", "十二阶", "零阶", "零阶"]);
  assert.ok(d.weaponItems.every((v) => v.type === 2));
  assert.equal(d.unassigned, 0);
});

test("他宿主无 onClick/updateRed 方法照录", () => {
  const d = other({});
  const e = halidomSkinData({
    host: "app.OtherRoleWeaponSoulView",
    event: "onClick", prev: d });
  assert.match(e.branch, /死,未绑定/);
  assert.ok(!e.effects.some(
    (x) => x.includes("SoldierSoulWin")));
  const f = halidomSkinData({
    host: "app.OtherRoleWeaponSoulView",
    event: "updateRed", prev: d,
    params: { weaponRed: 1 } });
  assert.match(f.branch, /无此方法/);
  assert.equal(f.parts.redPoint.visible, false);
});

test("他宿主 $onClose 只 super", () => {
  const d = halidomSkinData({
    host: "app.OtherRoleWeaponSoulView",
    event: "$onClose" });
  assert.equal(d.closed, true);
  assert.ok(!d.effects.some(
    (e) => e.includes("unbind:goBtn")));
});

test("他人数据缺失: otherPlayerEquips 空显零阶不抛", () => {
  const d = other({ otherPlayerEquips: null });
  assert.equal(d.threw, false);
  assert.deepEqual(d.weaponItems.map((v) => v.orderText),
    ["零阶", "零阶", "零阶", "零阶"]);
});

test("他人 weaponSoulInfo 缺失: 名图已赋后抛错截断", () => {
  const d = other({ otherPlayerEquips: {} });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "setData:weaponSoulInfo");
  assert.equal(d.weaponItems.length, 1);
  assert.equal(d.weaponItems[0].nameSource, "role_bh_mc1");
  assert.equal(d.weaponItems[0].orderText, null);
});

test("项 setData type1: 名图/特效/阶数/tipsGrp 未赋值", () => {
  const d = item({ weaponID: 2, type: 1 });
  assert.equal(d.branch, "WeaponSoulItemView.setData");
  assert.equal(d.parts.weaponName.source, "role_bh_mc2");
  assert.equal(d.parts.curOrder.text, "一阶");
  assert.equal(d.weaponMc, true);
  assert.ok(d.effects.some(
    (e) => e.includes("eff_bh2")));
  assert.equal(d.unassigned, 1); // tipsGrp
});

test("项 setData type 非1 走他人路 (type3 照录)", () => {
  const d = item({ weaponID: 2, type: 3 });
  assert.equal(d.parts.curOrder.text, "十二阶");
  assert.equal(d.type, 3);
});

test("项阶数表外: >99/负数/soulOrder 缺失只剩阶", () => {
  const a = item({ weaponID: 1, type: 1,
    weaponInfo: { 1: { soulOrder: 100 } } });
  assert.equal(a.parts.curOrder.text, "阶");
  const b = item({ weaponID: 1, type: 1,
    weaponInfo: { 1: { soulOrder: -1 } } });
  assert.equal(b.parts.curOrder.text, "阶");
  const c = item({ weaponID: 1, type: 1,
    weaponInfo: { 1: {} } });
  assert.equal(c.parts.curOrder.text, "阶");
  const e = item({ weaponID: 1, type: 1,
    weaponInfo: { 1: { soulOrder: 99 } } });
  assert.equal(e.parts.curOrder.text, "九十九阶");
});

test("项 weaponInfo 整表缺失显零阶", () => {
  const d = item({ weaponID: 4, type: 1,
    weaponInfo: {} });
  assert.equal(d.parts.weaponName.source, "role_bh_mc4");
  assert.equal(d.parts.curOrder.text, "零阶");
});

test("项重复 setData: weaponMc 只建一次/特效每调播", () => {
  const d = item({ weaponID: 1, type: 1 });
  const e = item({ weaponID: 3, type: 1 },
    "setData", d);
  assert.equal(e.parts.weaponName.source, "role_bh_mc3");
  assert.equal(e.parts.curOrder.text, "零阶");
  assert.equal(e.effects.filter(
    (x) => x.includes("playFileEff")).length, 2);
});

test("项 $onAddToStage 双绑 tipsGrp", () => {
  const d = item({}, "$onAddToStage");
  assert.equal(d.parts.tipsGrp.state, "mouseMoveBound");
  assert.ok(d.effects.some(
    (e) => e.includes("双路")));
});

test("项 mouseMove: 悬停显 tips 带 ID/TYPE, 移出关闭", () => {
  const d = item({ weaponID: 2, type: 2 });
  const e = item({}, "mouseMove", d);
  assert.ok(e.effects.some(
    (x) => x.includes("TIPS_SOLDIERSOUL/ID=2/TYPE=2")));
  const f = item({ mouseOut: true }, "mouseMove", d);
  assert.ok(f.effects.some(
    (x) => x.includes("closeTips")));
});

test("项 $onRemoveFromStage: 重复解绑两次/销毁特效", () => {
  const d = item({ weaponID: 1, type: 1 });
  const e = item({}, "$onRemoveFromStage", d);
  assert.equal(e.effects.filter(
    (x) => x.includes("unbind:tipsGrp")).length, 2);
  assert.equal(e.weaponMc, false);
  assert.ok(e.effects.some(
    (x) => x.includes("weaponMc.destroy")));
});

test("配置计数注入: 类型数/各件最高阶/SystemOpen20", () => {
  const d = main({
    soulWptableConfig: { 1: {}, 2: {}, 3: {}, 4: {} },
    soulWeaponLorderConfig: {
      1: { 0: {}, 20: {} }, 2: { 0: {}, 20: {} } },
    systemOpen: { 20: { circle: 3, openCircle: 3 } },
  });
  assert.equal(d.configCounts.soulWpTypes, 4);
  assert.equal(d.configCounts.lorderMax[1], 20);
  assert.equal(d.configCounts.systemOpen20.circle, 3);
});

test("样本数据形状: 主三件有数据/他人两件", () => {
  assert.equal(Object.keys(
    HALIDOM_SAMPLE_DATA.weaponInfo).length, 3);
  assert.equal(Object.keys(
    HALIDOM_SAMPLE_DATA.otherWeaponSoulInfo).length, 2);
});

test("listItemsFor 恒 null (内嵌件不走列表)", () => {
  const fn = halidomListItemsFor(main({}));
  assert.equal(fn({ tag: "List",
    attrs: { id: "x" } }), null);
  assert.equal(fn({ tag: "TabBar",
    attrs: { id: "y" } }), null);
});

test("apply 主面板: 四件子树赋值/goBtn 标签/签名", () => {
  const d = main({ weaponRed: 1 });
  const mk = (id, tag, path, extra = {}) => ({
    id, tag, path, visible: true, label: null,
    image: null, source: null, runtimeData: null,
    ...extra });
  const items = [];
  for (let t = 1; t <= 4; t++) {
    items.push(mk(`weaponItem${t}`,
      "WeaponSoulItemView", `w${t}`));
    items.push(mk("weaponName", "Image",
      `w${t}/weaponName`));
    items.push(mk("curOrder", "BitmapLabel",
      `w${t}/curOrder`, { label: { text: "二十阶" } }));
  }
  items.push(mk("goBtn", "Button", "g"));
  items.push(mk("labelDisplay", "Label", "g/labelDisplay",
    { label: { text: "" } }));
  items.push(mk("redPoint", "RedDotControl", "r",
    { visible: false }));
  const list = { items };
  const stats = applyHalidomSkinData(list, d, {});
  assert.equal(stats.weaponItems, 4);
  assert.equal(stats.redVisible, true);
  assert.deepEqual(stats.hostMissing, []);
  const byPath = Object.fromEntries(
    items.map((i) => [i.path, i]));
  assert.equal(byPath["w1/weaponName"].source,
    "role_bh_mc1");
  assert.equal(byPath["w2/curOrder"].label.text, "一阶");
  assert.equal(byPath["w4/curOrder"].label.text, "零阶");
  assert.equal(byPath["g/labelDisplay"].label.text,
    "前往提升");
  assert.equal(byPath.r.visible, true);
  assert.match(halidomSkinSignature(d),
    /RoleWeaponSoulView/);
  assert.equal(halidomSkinSignature(null), "none");
});

test("apply 项皮肤: 名图/阶数直赋", () => {
  const d = item({ weaponID: 2, type: 2 });
  const mk = (id, tag, path, extra = {}) => ({
    id, tag, path, visible: true, label: null,
    image: null, source: null, runtimeData: null,
    ...extra });
  const list = { items: [
    mk("weaponName", "Image", "a"),
    mk("curOrder", "BitmapLabel", "b",
      { label: { text: "二十阶" } }),
    mk("weaponEff", "Group", "c"),
    mk("tipsGrp", "Group", "d"),
  ] };
  const stats = applyHalidomSkinData(list, d, {});
  assert.equal(stats.weaponItems, 1);
  assert.equal(list.items[0].source, "role_bh_mc2");
  assert.equal(list.items[1].label.text, "十二阶");
});
