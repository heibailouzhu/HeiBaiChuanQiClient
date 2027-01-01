// role/exchange 两皮肤 1:1 数据赋值测试:
// RoleExchangView 获得修为兑换窗 +
// RoleExchangItemView 兑换行,
// check roleexchange=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ROLE_EXCHANGE_SKINS,
  ROLE_EXCHANGE_SAMPLE_ENTRIES,
  roleExchangeSkinData,
  roleExchangeListItemsFor,
  applyRoleExchangeSkinData,
  roleExchangeSkinSignature,
} from "../src/role_exchange_skin_data.mjs";

const ev = (d, event, params = {}, hosts = {}) =>
  roleExchangeSkinData({
    skin: d.skinName, event, prev: d, params, hosts });
const item = (data, params = {}) =>
  roleExchangeSkinData({
    skin: "RoleExchangtemSkin",
    event: "dataChanged",
    params: { data, ...params } });

test("皮肤元数据: 两皮肤/宿主/引用数/尺寸", () => {
  assert.equal(
    Object.keys(ROLE_EXCHANGE_SKINS).length, 2);
  const a = ROLE_EXCHANGE_SKINS.RoleExchangSkin;
  assert.equal(a.host, "app.RoleExchangView");
  assert.equal(a.width, 381);
  assert.equal(a.height, 460);
  assert.equal(a.exmlRefs, 0);
  assert.equal(a.jsRefs, 1);
  const b = ROLE_EXCHANGE_SKINS.RoleExchangtemSkin;
  assert.equal(b.host, "app.RoleExchangItemView");
  assert.equal(b.width, 337);
  assert.equal(b.height, 115);
  assert.equal(b.exmlRefs, 0);
  assert.equal(b.jsRefs, 1);
  assert.equal(b.parts.btn_exchange.text, "兑换");
});

test("空态: 主窗未赋值2件/列表空/静态默认", () => {
  const d = roleExchangeSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 2);
  assert.equal(d.listItems, null);
  assert.equal(d.typeExchange, 0);
  assert.equal(d.index, -1);
});

test("open: 标题/滚动容器/send_11_1, 不直接 setData", () => {
  const d = roleExchangeSkinData({ event: "open" });
  assert.equal(d.title, "获得修为");
  assert.equal(d.scrollContainer, true);
  assert.equal(d.listItems, null);
  assert.ok(d.effects.some((e) => e.includes("send_11_1")));
  assert.equal(d.unassigned, 0);
});

test("open dragDropUI 缺失: 抛错不发包", () => {
  const d = roleExchangeSkinData({
    event: "open", hosts: { dragDropUI: false } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "open:dragDropUI");
  assert.equal(d.effects.length, 0);
});

test("setData 三行: 物品/经验/积分分支与文案", () => {
  const d = ev(roleExchangeSkinData({ event: "open" }),
    "setData", { exp: 300000, recycleIntegral: 10,
      itemCounts: { 259: 3 } });
  assert.equal(d.listItems.length, 3);
  const [a, b, c] = d.listItems;
  assert.equal(a.branch, "item");
  assert.equal(a.desc1Text, "增加100修为");
  assert.equal(a.desc2Text, "合成转生丹:剩余3个");
  assert.match(a.desc2, /0x28ee01/);
  assert.equal(a.desc3Text, "今日剩余:50次");
  assert.equal(a.btnLabel, "使用");
  assert.equal(a.slot.iconSource, "91001");
  // 合成行无 showQuality -> quality_0 (同真实259)
  assert.equal(a.slot.bgSource, "quality_0");
  assert.equal(a.slot.countVisible, false);
  assert.equal(b.branch, "exp");
  assert.equal(b.desc2Text, "经验兑换：消耗200000经验");
  assert.match(b.desc2, /0x28ee01/); // 经验够绿
  assert.equal(b.slot.iconSource, "91005");
  assert.equal(b.btnLabel, "使用"); // 死赋值被覆盖
  assert.equal(c.branch, "recycle");
  assert.equal(c.desc2Text, "回收积分:消耗30分");
  assert.match(c.desc2, /0xe50000/); // 积分10<30 红
  assert.equal(c.slot.iconSource, "91009");
});

test("经验不足红/useTimes0 红/物品0红", () => {
  const d = ev(roleExchangeSkinData({ event: "open" }),
    "setData", { exp: 1, recycleIntegral: 99,
      itemCounts: {},
      entries: ROLE_EXCHANGE_SAMPLE_ENTRIES.map(
        (e) => ({ ...e, useTimes: 0 })) });
  const [a, b, c] = d.listItems;
  assert.match(a.desc2, /0xe50000/);
  assert.match(b.desc2, /0xe50000/);
  assert.match(c.desc2, /0x28ee01/);
  for (const v of d.listItems) {
    assert.equal(v.desc3Text, "今日剩余:0次");
    assert.match(v.desc3, /0xe50000/);
  }
});

test("type 松比较: \"2\" 进经验分支", () => {
  const d = item({ idx: 0, type: "2", value: 30,
    cost: 5, useTimes: 1, id: 0 }, { exp: 9 });
  assert.equal(d.itemView.branch, "exp");
});

test("StdItems 缺行: desc1 已赋后抛错, desc2/3 不赋", () => {
  const d = item({ idx: 0, type: 1, value: 100,
    cost: 1, useTimes: 50, id: 259 },
    { stdItems: {} });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "dataChanged:StdItems.name");
  assert.equal(d.itemView.desc1Text, "增加100修为");
  assert.equal(d.itemView.desc2, null);
  assert.equal(d.itemView.desc3, null);
  assert.equal(d.itemView.slot, null);
  assert.equal(d.itemView.btnLabel, "兑换");
});

test("NumericalIcon 缺行: 经验/积分分支抛错点", () => {
  const a = item({ idx: 1, type: 2, value: 30,
    cost: 5, useTimes: 5, id: 0 },
    { exp: 9, numericalIcons: {} });
  assert.equal(a.throwStage,
    "dataChanged:NumericalIcon[5]");
  assert.notEqual(a.itemView.desc2, null);
  assert.equal(a.itemView.desc3, null);
  const b = item({ idx: 2, type: 3, value: 10,
    cost: 30, useTimes: 1, id: 0 },
    { recycleIntegral: 99, numericalIcons: {} });
  assert.equal(b.throwStage,
    "dataChanged:NumericalIcon[9]");
  assert.notEqual(b.itemView.desc2, null);
});

test("dataChanged 空 data: 不可见不赋值", () => {
  const d = item(null);
  assert.equal(d.hostVisible, false);
  assert.equal(d.itemView.visible, false);
  assert.equal(d.unassigned, 5);
});

test("onTouchAp: 写静态并发 send_11_3, 空 data 抛错", () => {
  const d = roleExchangeSkinData({
    skin: "RoleExchangtemSkin", event: "tap",
    params: { data: { type: 2, idx: 1 } } });
  assert.equal(d.typeExchange, 2);
  assert.equal(d.index, 1);
  assert.ok(d.effects.some(
    (e) => e.includes("send_11_3:2")));
  const e = roleExchangeSkinData({
    skin: "RoleExchangtemSkin", event: "tap",
    params: { data: null } });
  assert.equal(e.threw, true);
  assert.equal(e.effects.length, 0);
});

test("onRefreshExchange: 扣次数钳制, 无行不动", () => {
  const open = ev(roleExchangeSkinData({ event: "open" }),
    "setData", {});
  const d = ev(open, "onRefreshExchange",
    { typeExchange: 3, index: 2 });
  assert.equal(d.listItems[2].entry.useTimes, 0);
  const e = ev(d, "onRefreshExchange",
    { typeExchange: 3, index: 2,
      entries: d.listItems.map((v) => v.entry) });
  assert.equal(e.listItems[2].entry.useTimes, 0);
  const f = ev(open, "onRefreshExchange",
    { typeExchange: 99, index: -1 });
  assert.ok(f.effects.some((x) => x.includes("无行")));
});

test("close 后 dataAry 置 null, 再 setData 抛错", () => {
  const open = roleExchangeSkinData({ event: "open" });
  const closed = ev(open, "close");
  assert.equal(closed.closed, true);
  assert.equal(closed.dataAryNull, true);
  const again = ev(closed, "setData", {});
  assert.equal(again.threw, true);
  assert.equal(again.throwStage, "setData:dataAry.length");
});

test("未 open 先 close: 滚动容器缺失抛错", () => {
  const d = roleExchangeSkinData({ event: "close" });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "close:_scrollViewContainer");
  assert.equal(d.closed, false);
});

test("listItemsFor: name=list 才给三项带项皮肤名", () => {
  const d = ev(roleExchangeSkinData({ event: "open" }),
    "setData", {});
  const fn = roleExchangeListItemsFor(d);
  const rows = fn({ tag: "List", attrs: { name: "list" },
    itemRendererSkinName: null });
  assert.equal(rows.length, 3);
  assert.equal(rows[0].skinName, "RoleExchangtemSkin");
  assert.equal(rows[0].data.kind, "roleExchangeItem");
  assert.equal(fn({ tag: "List", attrs: { name: "x" },
    itemRendererSkinName: null }), null);
  assert.equal(fn({ tag: "Group", attrs: {},
    itemRendererSkinName: null }), null);
});

test("apply: 项子树赋值与标题", () => {
  const d = ev(roleExchangeSkinData({ event: "open" }),
    "setData", { exp: 300000, itemCounts: { 259: 2 } });
  const mk = (id, tag, path, extra = {}) =>
    ({ id, tag, path, visible: true, ...extra });
  const items = [
    mk("dragDropUI", "UIViewFrame", "dragDropUI"),
    mk("txt_name", "Label", "dragDropUI@UIViewFrameSkin/txt_name",
      { label: { text: "" } }),
    mk("exchange_list", "Group", "exchange_list"),
  ];
  d.listItems.forEach((view, i) => {
    const base = `exchange_list/list[${i}]`;
    items.push(mk(null, "ItemRenderer", base,
      { data: view }));
    items.push(mk("item", "ItemSlot", `${base}/item`));
    items.push(mk("bg", "Image", `${base}/item@ItemSlotSkin/bg`));
    items.push(mk("icon", "Image",
      `${base}/item@ItemSlotSkin/icon`));
    items.push(mk("count", "Label",
      `${base}/item@ItemSlotSkin/count`,
      { label: { text: "x" } }));
    items.push(mk("bestEquip", "Image",
      `${base}/item@ItemSlotSkin/bestEquip`));
    items.push(mk("starLabel", "Label",
      `${base}/item@ItemSlotSkin/starLabel`,
      { label: { text: "" } }));
    for (const n of [1, 2, 3])
      items.push(mk(`txt_desc${n}`, "Label",
        `${base}/txt_desc${n}`, { label: { text: "" } }));
    items.push(mk("btn_exchange", "Button",
      `${base}/btn_exchange`));
    items.push(mk("labelDisplay", "Label",
      `${base}/btn_exchange@inline/labelDisplay`,
      { label: { text: "兑换" } }));
  });
  const stats = applyRoleExchangeSkinData(
    { items }, d, {});
  assert.equal(stats.exchangeItems, 3);
  assert.deepEqual(stats.hostMissing, []);
  const title = items.find((i) => i.id === "txt_name");
  assert.equal(title.label.text, "获得修为");
  const desc2 = items.filter(
    (i) => i.id === "txt_desc2").map((i) => i.label.text);
  assert.deepEqual(desc2, [
    "合成转生丹:剩余2个",
    "经验兑换：消耗200000经验",
    "回收积分:消耗30分"]);
  const btns = items.filter(
    (i) => i.id === "labelDisplay")
    .map((i) => i.label.text);
  assert.deepEqual(btns, ["使用", "使用", "使用"]);
  const icons = items.filter((i) => i.id === "icon")
    .map((i) => i.source);
  assert.deepEqual(icons, ["91001", "91005", "91009"]);
});

test("signature 稳定且区分分支", () => {
  const a = roleExchangeSkinData({ event: "open" });
  const b = roleExchangeSkinData({});
  assert.equal(roleExchangeSkinSignature(a),
    roleExchangeSkinSignature(
      roleExchangeSkinData({ event: "open" })));
  assert.notEqual(roleExchangeSkinSignature(a),
    roleExchangeSkinSignature(b));
});
