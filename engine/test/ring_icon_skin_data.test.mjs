// role/ring 两皮肤 1:1 数据赋值测试:
// RingIconItemView 特戒图标项 + RingItemView
// 未接线死宿主, check ringicon=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  RING_ICON_SKINS,
  RING_ICON_SAMPLE_DATA,
  ringIconSkinData,
  ringIconListItemsFor,
  applyRingIconSkinData,
  ringIconSkinSignature,
} from "../src/ring_icon_skin_data.mjs";

const item = (params = {}, event = "dataChanged", prev) =>
  ringIconSkinData({ event, params, prev });
const item2 = (params = {}, event = "setData", prev) =>
  ringIconSkinData({
    skin: "RingIconItemSkin2", event, params, prev });

test("皮肤元数据: 两皮肤/宿主/引用数/尺寸/残留默认", () => {
  assert.equal(Object.keys(RING_ICON_SKINS).length, 2);
  const a = RING_ICON_SKINS.RingIconItemSkin;
  assert.equal(a.host, "app.RingIconItemView");
  assert.equal(a.width, 72);
  assert.equal(a.height, 72);
  assert.equal(a.exmlRefs, 2); // 隐藏 tabBar 两处
  assert.equal(a.jsRefs, 1);
  assert.equal(a.parts.effect.source, "icon_ring_xuanzhong");
  assert.equal(a.parts.effect.visible, false);
  assert.equal(a.parts.icon.source, "");
  const b = RING_ICON_SKINS.RingIconItemSkin2;
  assert.equal(b.host, "app.RingItemView");
  assert.equal(b.width, 80);
  assert.equal(b.height, 80);
  assert.equal(b.exmlRefs, 0); // 无引用未接线
  assert.equal(b.jsRefs, 0);
  assert.equal(b.parts.icon.source, "ring_json.icon_ring_4");
  assert.equal(b.parts.redPoint, undefined);
});

test("空态: 未赋值3件/根可见/无红点结论", () => {
  const d = ringIconSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 3);
  assert.equal(d.rootVisible, true);
  assert.equal(d.redVisible, null);
  assert.equal(d.unwired, false);
});

test("选中 pos1: effect亮/icon _u/下一级 cost 够红点亮", () => {
  const d = item({});
  assert.equal(d.branch, "RingIconItemView.dataChanged");
  assert.equal(d.rootVisible, true);
  assert.equal(d.pos, 1);
  assert.equal(d.lv, 0);
  assert.equal(d.parts.effect.visible, true);
  assert.equal(d.parts.icon.source, "btn_sj_1_u");
  assert.equal(d.parts.redPoint.visible, true);
  assert.equal(d.redVisible, true);
  assert.equal(d.unassigned, 0);
  assert.equal(d.threw, false);
});

test("未选中 pos2: effect隐/icon _d/未激活 cost 不够红点隐", () => {
  const d = item({ data: RING_ICON_SAMPLE_DATA.unselected });
  assert.equal(d.parts.effect.visible, false);
  assert.equal(d.parts.icon.source, "btn_sj_2_d");
  assert.equal(d.parts.redPoint.visible, false);
  assert.equal(d.unassigned, 0);
});

test("pos2 持有够: 红点亮 (job2 仍查硬编码 job1 行)", () => {
  const d = item({
    data: { pos: 2, lv: 1, job: 3, ZbzdY: 0 },
    owned: { "0:823": 1 },
  });
  assert.equal(d.parts.redPoint.visible, true);
});

test("pos2 已激活: 红点恒隐不查表", () => {
  const d = item({
    data: { pos: 2, lv: 1, job: 1, ZbzdY: 1 },
    ringLive: [2],
    owned: { "0:823": 99 },
  });
  assert.equal(d.parts.icon.source, "btn_sj_2_u");
  assert.equal(d.parts.redPoint.visible, false);
  assert.equal(d.threw, false);
});

test("pos1 满级无下一行: 红点恒隐", () => {
  const d = item({ data: { pos: 1, lv: 1, ZbzdY: 0 } });
  // 合成表 pos1 只有 lv0/1, lv+1=2 无行
  assert.equal(d.parts.redPoint.visible, false);
  assert.equal(d.threw, false);
});

test("pos1 下一级 cost 空数组: isRedDot 返1 红点亮", () => {
  const d = item({
    data: { pos: 1, lv: 0, ZbzdY: 0 },
    specialRingConfig: { 1: { 1: { cost: [] } } },
    owned: {},
  });
  assert.equal(d.parts.redPoint.visible, true);
});

test("pos1 下一级 cost 缺失: isRedDot 假值返1 红点亮", () => {
  const d = item({
    data: { pos: 1, lv: 0, ZbzdY: 0 },
    specialRingConfig: { 1: { 1: {} } },
    owned: {},
  });
  assert.equal(d.parts.redPoint.visible, true);
});

test("松比较: ZbzdY 字符串1/true 亦选中, 2 不选中", () => {
  const a = item({ data: { pos: 1, lv: 0, ZbzdY: "1" } });
  assert.equal(a.parts.effect.visible, true);
  assert.equal(a.parts.icon.source, "btn_sj_1_u");
  const b = item({ data: { pos: 1, lv: 0, ZbzdY: true } });
  assert.equal(b.parts.effect.visible, true);
  const c = item({ data: { pos: 1, lv: 0, ZbzdY: 2 } });
  assert.equal(c.parts.effect.visible, false);
  assert.equal(c.parts.icon.source, "btn_sj_1_d");
});

test("松比较 pos 字符串1 走 Special 路, lv 字符串拼串查表", () => {
  const d = item({ data: { pos: "1", lv: 0, ZbzdY: 0 } });
  assert.equal(d.threw, false);
  assert.equal(d.parts.icon.source, "btn_sj_1_d");
  const e = item({ data: { pos: 1, lv: "0", ZbzdY: 0 } });
  // "0"+1="01" 无行 -> 红点隐, 不抛
  assert.equal(e.threw, false);
  assert.equal(e.parts.redPoint.visible, false);
});

test("pos '01' 松等1 但表键缺失: effect/icon 已赋后抛错", () => {
  const d = item({ data: { pos: "01", lv: 0, ZbzdY: 1 } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "dataChanged:SpecialRingConfig[pos]");
  assert.equal(d.parts.effect.visible, true);
  assert.equal(d.parts.icon.source, "btn_sj_01_u");
  assert.equal(d.redVisible, null);
  assert.equal(d.unassigned, 1); // redPoint
});

test("pos4 未激活: RingBuyJobConfig 无 pos4 抛错截断", () => {
  const d = item({ data: { pos: 4, lv: 0, ZbzdY: 0 } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "dataChanged:RingBuyJobConfig[pos][lv][1]");
  assert.equal(d.parts.icon.source, "btn_sj_4_d");
  assert.equal(d.unassigned, 1);
});

test("pos2 lv 非1 未激活: 表无该 lv 抛错", () => {
  const d = item({ data: { pos: 2, lv: 0, ZbzdY: 0 } });
  assert.equal(d.threw, true);
  assert.equal(d.parts.icon.source, "btn_sj_2_d");
});

test("pos4 已激活不抛: 红点隐", () => {
  const d = item({
    data: { pos: 4, lv: 0, ZbzdY: 1 },
    ringLive: (pos) => pos === 4,
  });
  assert.equal(d.threw, false);
  assert.equal(d.parts.redPoint.visible, false);
});

test("data 空: 只隐根, 残留赋值不清除", () => {
  const d = item({});
  const e = item({ data: null }, "dataChanged", d);
  assert.equal(e.rootVisible, false);
  assert.equal(e.parts.icon.source, "btn_sj_1_u");
  assert.equal(e.parts.effect.visible, true);
  assert.equal(e.parts.redPoint.visible, true);
  const f = item({ data: undefined }, "dataChanged");
  assert.equal(f.rootVisible, true); // 缺省样本
  const g = ringIconSkinData({
    event: "dataChanged", params: { data: 0 } });
  assert.equal(g.rootVisible, true); // null!=0
  assert.equal(g.threw, false); // data 假不进赋值
  assert.equal(g.unassigned, 3);
});

test("name 字段从不使用: 图标只按 pos 拼", () => {
  const d = item({
    data: { name: "icon_ring_5", pos: 3, lv: 1, ZbzdY: 1 },
    owned: { "0:824": 1 },
  });
  assert.equal(d.parts.icon.source, "btn_sj_3_u");
  assert.equal(d.parts.redPoint.visible, true);
});

test("destroy 透出", () => {
  const d = item({}, "destroy");
  assert.equal(d.branch, "RingIconItemView.destroy");
  assert.ok(d.effects.some((e) => e.includes("Naoc")));
});

test("Skin2 空态: 未接线显形/残留 icon_ring_4/未赋值2", () => {
  const d = ringIconSkinData({ skin: "RingIconItemSkin2" });
  assert.equal(d.unwired, true);
  assert.equal(d.unassigned, 2);
  assert.equal(d.parts.icon.source, "ring_json.icon_ring_4");
  assert.equal(d.parts.effect.visible, false);
});

test("Skin2 childrenCreated: 只隐 effect", () => {
  const d = item2({}, "childrenCreated");
  assert.match(d.branch, /未接线/);
  assert.equal(d.parts.effect.visible, false);
  assert.equal(d.parts.icon.source, "ring_json.icon_ring_4");
  assert.equal(d.unassigned, 1);
  assert.ok(d.pendingSegments.includes("ringItemViewUnwired"));
});

test("Skin2 setData: source 任意直赋不拼串", () => {
  const d = item2({ source: "icon_ring_1" });
  assert.equal(d.parts.icon.source, "icon_ring_1");
  assert.equal(d.iconSource, "icon_ring_1");
  assert.equal(d.unassigned, 1); // effect
  const e = item2({ source: null }, "setData", d);
  assert.equal(e.parts.icon.source, null);
  const f = item2({ source: 12345 });
  assert.equal(f.parts.icon.source, 12345);
});

test("Skin2 destroy 未接线照录", () => {
  const d = item2({}, "destroy");
  assert.match(d.branch, /未接线/);
  assert.ok(d.effects.some((e) => e.includes("Naoc")));
});

test("配置计数注入: special/buy pos 与 attr ringid", () => {
  const d = item({
    specialRingConfig: {
      1: { 0: {}, 380: {} }, 4: { 0: {}, 55: {} } },
    ringBuyJobConfig: { 2: {}, 3: {} },
    attrLookupName: [{ ringid: 1 }, { ringid: 2 },
      { ringid: 3 }, { ringid: 4 }],
  });
  assert.deepEqual(d.configCounts.specialPos, ["1", "4"]);
  assert.equal(d.configCounts.specialMaxLv[1], 380);
  assert.equal(d.configCounts.specialMaxLv[4], 55);
  assert.deepEqual(d.configCounts.buyPos, ["2", "3"]);
  assert.deepEqual(d.configCounts.attrRingIds, [1, 2, 3, 4]);
});

test("样本数据形状: 选中 pos1/未选中 pos2", () => {
  assert.equal(RING_ICON_SAMPLE_DATA.selected.pos, 1);
  assert.equal(RING_ICON_SAMPLE_DATA.selected.ZbzdY, 1);
  assert.equal(RING_ICON_SAMPLE_DATA.unselected.pos, 2);
  assert.equal(RING_ICON_SAMPLE_DATA.unselected.ZbzdY, 0);
});

test("listItemsFor 恒 null (itemRenderer 类赋皮)", () => {
  const fn = ringIconListItemsFor(item({}));
  assert.equal(fn({ tag: "List",
    attrs: { id: "iconList" } }), null);
  assert.equal(fn({ tag: "TabBar",
    attrs: { id: "tabBar" } }), null);
});

test("apply 图标项: effect/icon/redPoint 赋值与签名", () => {
  const d = item({});
  const mk = (id, tag, path, extra = {}) => ({
    id, tag, path, visible: true, label: null,
    image: null, source: null, runtimeData: null,
    ...extra });
  const list = { items: [
    mk("effect", "Image", "a", { visible: false }),
    mk("icon", "Image", "b"),
    mk("redPoint", "RedDotControl", "c"),
  ] };
  const stats = applyRingIconSkinData(list, d, {});
  assert.equal(stats.redVisible, true);
  assert.equal(stats.iconSource, "btn_sj_1_u");
  assert.equal(stats.effectVisible, true);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(list.items[0].visible, true);
  assert.equal(list.items[0].source, "icon_ring_xuanzhong");
  assert.equal(list.items[1].source, "btn_sj_1_u");
  assert.equal(list.items[2].visible, true);
  assert.match(ringIconSkinSignature(d),
    /RingIconItemView/);
  assert.equal(ringIconSkinSignature(null), "none");
});

test("apply Skin2: icon 直赋/effect 隐", () => {
  const d = item2({ source: "icon_ring_3" },
    "setData",
    item2({}, "childrenCreated"));
  const mk = (id, tag, path, extra = {}) => ({
    id, tag, path, visible: true, label: null,
    image: null, source: null, runtimeData: null,
    ...extra });
  const list = { items: [
    mk("effect", "Image", "a"),
    mk("icon", "Image", "b"),
  ] };
  const stats = applyRingIconSkinData(list, d, {});
  assert.equal(stats.iconSource, "icon_ring_3");
  assert.equal(list.items[0].visible, false);
  assert.equal(list.items[1].source, "icon_ring_3");
  assert.equal(list.items[1].runtimeData.unwired, true);
});
