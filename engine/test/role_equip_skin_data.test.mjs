// role/equip 剩余两皮肤 1:1 数据赋值测试:
// StateView 状态面板 (死宿主) +
// RoleAttrItemView/OtherPlayerAttrtemView
// 双宿主属性行, check roleequip=sample[0-2|-empty]。
import { test} from "node:test";
import assert from "node:assert/strict";
import {
ROLE_EQUIP_SKINS,
roleEquipSkinData,
roleEquipListItemsFor,
applyRoleEquipSkinData,
roleEquipSkinSignature,
} from "../src/role_equip_skin_data.mjs";

const ev = (d, event, params = {}, hosts = {}) =>
roleEquipSkinData({
skin: d.skinName, host: d.host,
event, prev: d, params, hosts});
const item = (data, params = {}, host) =>
roleEquipSkinData({
skin: "RoleAttrItemSkin", host,
event: "dataChanged",
params: { data,...params}});

test("皮肤元数据: 两皮肤/宿主/引用数/尺寸/残留默认文", () => {
assert.equal(
Object.keys(ROLE_EQUIP_SKINS).length, 2);
const a = ROLE_EQUIP_SKINS.StateSkin;
assert.equal(a.host, "app.StateView");
assert.equal(a.width, 194);
assert.equal(a.height, 573);
assert.equal(a.exmlRefs, 0);
assert.equal(a.jsRefs, 1);
const b = ROLE_EQUIP_SKINS.RoleAttrItemSkin;
assert.equal(b.host, "app.RoleAttrItemView");
assert.equal(b.width, 232);
assert.equal(b.height, 28);
assert.equal(b.exmlRefs, 0);
assert.equal(b.jsRefs, 2); // 双宿主同皮
assert.equal(b.parts.txt_name.text, "药品回复率:");
assert.equal(b.parts.txt_value.text, "1000");
});

test("空态: StateSkin 未赋值4件/列表空", () => {
const d = roleEquipSkinData({});
assert.equal(d.branch, "empty");
assert.equal(d.unassigned, 4);
assert.equal(d.listItems, null);
});

test("init: 16行 (13/15跳过) 绑钮/bind, 未赋值0", () => {
const d = roleEquipSkinData({
event: "childrenCreated"});
assert.equal(d.branch, "StateView.init");
assert.equal(d.listItems.length, 16);
assert.deepEqual(d.listItems.map((v) => v.entry.idx),
[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 17]);
assert.equal(d.unassigned, 0);
assert.equal(d.parts.list.state, "RoleStateItemView");
});

test("状态行文案: 等级/升级经验差/开服天/额度无限制", () => {
const d = roleEquipSkinData({
event: "childrenCreated"});
const by = (idx) =>
d.listItems.find((v) => v.entry.idx === idx);
assert.equal(by(0).nameText, "等  级 ");
assert.equal(by(0).valueText, ": 80");
assert.equal(by(2).valueText, ": 76544");
assert.equal(by(5).valueText, ": 30天");
// editionButton=0 (真实 editionConf.Button=0)
assert.equal(by(11).valueText, ": 无限制");
assert.equal(by(11).entry.attrConfigVo.name, "交易额度");
assert.equal(by(0).entry.attrConfigVo, undefined);
});

test("等级<50 转生行跳过, editionConf 缺失额度行跳过", () => {
const d = roleEquipSkinData({
event: "refreshData",
params: { level: 49, editionConfMissing: true}});
assert.equal(d.listItems.length, 14);
assert.ok(!d.listItems.some(
(v) => v.entry.idx === 3));
assert.ok(!d.listItems.some(
(v) => v.entry.idx === 11));
});

test("editionButton 真: 额度行给数值", () => {
const d = roleEquipSkinData({
event: "refreshData",
params: { editionButton: 1, tradeQuota: 777}});
const row = d.listItems.find(
(v) => v.entry.idx === 11);
assert.equal(row.valueText, ": 777");
});

test("复活加速特判: -1永久/0时/>0 pending 不冒充", () => {
const mk = (r) => roleEquipSkinData({
event: "refreshData",
params: { resurrection: r}})
.listItems.find((v) => v.entry.idx === 16);
assert.equal(mk(-1).branch, "resurrection");
assert.equal(mk(-1).nameText, "复活加速 ");
assert.equal(mk(-1).valueText, ": 永久");
assert.equal(mk(0).valueText, ": 0时");
const d = roleEquipSkinData({
event: "refreshData",
params: { resurrection: 999999}});
const row = d.listItems.find(
(v) => v.entry.idx === 16);
assert.equal(row.valueText, null);
assert.ok(d.pendingSegments.includes(
"resurrectionCountdown"));
});

test("init btn_close 缺失: 行已赋后抛错 bind 不到达", () => {
const d = roleEquipSkinData({
event: "childrenCreated",
hosts: { btn_close: false}});
assert.equal(d.threw, true);
assert.equal(d.throwStage, "init:btn_close");
assert.equal(d.listItems.length, 16);
assert.equal(d.parts.scroller.state, null);
});

test("init list 缺失: 先抛错无行", () => {
const d = roleEquipSkinData({
event: "childrenCreated",
hosts: { list: false}});
assert.equal(d.throwStage, "init:list");
assert.equal(d.listItems, null);
});

test("refreshData 无玩家: propSet 抛错", () => {
const d = roleEquipSkinData({
event: "refreshData",
params: { noPlayer: true}});
assert.equal(d.threw, true);
assert.equal(d.throwStage, "refreshData:propSet");
});

test("onClose 只发无参事件不自关", () => {
const d = ev(roleEquipSkinData({
event: "childrenCreated"}), "onClose");
assert.equal(d.closed, false);
assert.ok(d.effects.some(
(e) => e.includes("ROLE_ATTR_CLOSE无参")));
});

test("$onClose 后 collection 置 null, 再 refresh 抛错", () => {
const open = roleEquipSkinData({
event: "childrenCreated"});
const closed = ev(open, "$onClose");
assert.equal(closed.closed, true);
assert.equal(closed.collectionNull, true);
assert.equal(closed.listItems.length, 0);
const again = ev(closed, "refreshData");
assert.equal(again.threw, true);
assert.equal(again.throwStage, "creatItem:replaceAll");
assert.equal(again.entries.length, 16); // dataAry 已填
});

test("属性行活宿主: 名无冒号/值/func 储存", () => {
const d = item({ attr_name: "物攻",
attr_value: "10-20", attr_explain: "x",
func: () => {}});
assert.equal(d.hostVisible, true);
assert.equal(d.parts.txt_name.text, "物攻");
assert.equal(d.parts.txt_value.text, "10-20");
assert.equal(d.funcBound, true);
assert.equal(d.unassigned, 0);
});

test("属性行死宿主: 名加全角冒号", () => {
const d = item({ attr_name: "物攻",
attr_value: "10-20", attr_explain: ""},
{}, "app.OtherPlayerAttrtemView");
assert.equal(d.branch,
"OtherPlayerAttrtemView.dataChanged");
assert.equal(d.parts.txt_name.text, "物攻：");
});

test("属性行空 data: 不可见残留默认文不赋值", () => {
const d = item(null);
assert.equal(d.hostVisible, false);
assert.equal(d.unassigned, 2);
assert.equal(d.parts.txt_name.text, "药品回复率:");
});

test("属性行 txt_name 缺失: 先抛错值不到达", () => {
const d = roleEquipSkinData({
skin: "RoleAttrItemSkin", event: "dataChanged",
params: { data: { attr_name: "物攻",
attr_value: "1", attr_explain: ""}},
hosts: { txt_name: false}});
assert.equal(d.threw, true);
assert.equal(d.throwStage, "dataChanged:txt_name");
assert.equal(d.parts.txt_value.text, "1000");
});

test("onOver tips 形态: 活宿主{desc}/死宿主原始串/状态行", () => {
const data = { attrConfigVo:
{ name: "PK值", desc: "说明"}};
const a = roleEquipSkinData({
skin: "RoleAttrItemSkin", event: "onOver",
params: { data}});
assert.deepEqual(a.tips, { desc: "说明"});
const b = roleEquipSkinData({
skin: "RoleAttrItemSkin",
host: "app.OtherPlayerAttrtemView",
event: "onOver", params: { data}});
assert.equal(b.tips, "说明");
const c = roleEquipSkinData({
event: "onOverState", params: { data}});
assert.deepEqual(c.tips, { desc: "【PK值】说明"});
const e = roleEquipSkinData({
skin: "RoleAttrItemSkin", event: "onOver",
params: { data, mouseOut: true}});
assert.equal(e.tips, null);
assert.ok(e.effects.some((x) => x.includes("closeTips")));
});

test("addListener: 活宿主空函数/死宿主真绑; 点击空 data 抛错", () => {
const a = roleEquipSkinData({
skin: "RoleAttrItemSkin", event: "addListener"});
assert.ok(a.effects.some((x) => x.includes("no-op")));
const b = roleEquipSkinData({
skin: "RoleAttrItemSkin",
host: "app.OtherPlayerAttrtemView",
event: "addListener"});
assert.ok(b.effects.some(
(x) => x.includes("TOUCH_TAP")));
const c = roleEquipSkinData({
skin: "RoleAttrItemSkin",
event: "onClickHandler",
params: { data: null}});
assert.equal(c.threw, true);
assert.equal(c.effects.length, 0);
});

test("childrenCreated 绑定: 移动 tap/桌面 mouse/死宿主恒 mouse", () => {
const a = roleEquipSkinData({
skin: "RoleAttrItemSkin",
event: "childrenCreated",
params: { mobile: true}});
assert.ok(a.effects.some(
(x) => x.includes("TOUCH_TAP->onOver")));
const b = roleEquipSkinData({
skin: "RoleAttrItemSkin",
host: "app.OtherPlayerAttrtemView",
event: "childrenCreated",
params: { mobile: true}});
assert.ok(b.effects.some((x) => x.includes("恒定")));
});

test("listItemsFor: id=list 才给行带 RoleStateItemSkin", () => {
const d = roleEquipSkinData({
event: "childrenCreated"});
const fn = roleEquipListItemsFor(d);
const rows = fn({ tag: "List",
attrs: { id: "list"},
itemRendererSkinName: "RoleStateItemSkin"});
assert.equal(rows.length, 16);
assert.equal(rows[0].skinName, "RoleStateItemSkin");
assert.equal(rows[0].data.kind, "roleEquipStateItem");
assert.equal(fn({ tag: "List", attrs: { id: "x"},
itemRendererSkinName: null}), null);
assert.equal(fn({ tag: "Group", attrs: {},
itemRendererSkinName: null}), null);
});

test("apply: 状态行子树与属性行顶层赋值", () => {
const d = roleEquipSkinData({
event: "childrenCreated"});
const mk = (id, tag, path, extra = {}) =>
({ id, tag, path, visible: true,...extra});
const items = [
mk("attrGroup", "Group", "attrGroup"),
mk("scroller", "Scroller", "attrGroup/scroller"),
mk("list", "List", "attrGroup/scroller/list"),
mk("btn_close", "Button", "attrGroup/btn_close"),
];
d.listItems.slice(0, 2).forEach((view, i) => {
const base = `attrGroup/scroller/list[${i}]`;
items.push(mk(null, "ItemRenderer", base,
{ data: view}));
items.push(mk("txt_name", "Label",
`${base}/txt_name`, { label: { text: ""}}));
items.push(mk("txt_value", "Label",
`${base}/txt_value`, { label: { text: ""}}));
});
const stats = applyRoleEquipSkinData({ items}, d, {});
assert.equal(stats.stateItems, 2);
assert.deepEqual(stats.hostMissing, []);
assert.deepEqual(items.filter(
(i) => i.id === "txt_value")
.map((i) => i.label.text), [": 80", ": 123456"]);

const a = item({ attr_name: "物攻",
attr_value: "10-20", attr_explain: ""});
const items2 = [
mk("txt_name", "Label", "txt_name",
{ label: { text: "药品回复率:"}}),
mk("txt_value", "Label", "txt_value",
{ label: { text: "1000"}}),
];
const s2 = applyRoleEquipSkinData(
{ items: items2}, a, {});
assert.equal(s2.attrItems, 1);
assert.equal(items2[0].label.text, "物攻");
assert.equal(items2[1].label.text, "10-20");
});

test("signature 稳定且区分分支", () => {
const a = roleEquipSkinData({
event: "childrenCreated"});
assert.equal(roleEquipSkinSignature(a),
roleEquipSkinSignature(roleEquipSkinData({
event: "childrenCreated"})));
assert.notEqual(roleEquipSkinSignature(a),
roleEquipSkinSignature(roleEquipSkinData({})));
});
