// 角色/装备面板纯逻辑测试: 合成自己实体 + EquipStore + 配置表
// (真实 config.json / 真实 sys7 字节不入仓, 见 equip.mjs 说明)。
import { test } from "node:test";
import assert from "node:assert/strict";
import { PROP } from "../src/entity.mjs";
import { EquipStore } from "../src/equip.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { rolePanelStateFor, roleSlotDetailText, roleStatsFor,
         jobLabel } from "../src/role_panel.mjs";

const tables = new ConfigTables({
  StdItems: {
    1: { id: 1, name: "木剑", icon: 10000, type: 1 },
    2: { id: 2, name: "布衣", icon: 10001, type: 2, showQuality: 2 },
  },
});
function selfWith(props) {
  return { name: "测试角色", kind: "self",
    props: new Map(Object.entries(props).map(([k, v]) => [PROP[k], v])) };
}
const item = (series, wItemId, nPos, extra = {}) => ({
  series, wItemId, nPos, btCount: 1, wStar: 0, btStrong: 0,
  topLine: "", ...extra,
});
function loadedEquip() {
  const equip = new EquipStore();
  equip.applyFull({ items: [
    item(11, 1, 0, { wStar: 2, btStrong: 5, topLine: "极品" }),
    item(12, 2, 1),
    item(13, 99999, 10), // 斗笠 suit 槽 + 未知物品
    item(14, 1, 17),     // 16+ 扩展槽有件才展示
  ] });
  return equip;
}

test("jobLabel: 1战士/2法师/3道士, 未知占位", () => {
  assert.deepEqual([1, 2, 3].map(jobLabel), ["战士", "法师", "道士"]);
  assert.equal(jobLabel(9), "职业9");
  assert.equal(jobLabel(null), "职业?");
});

test("roleStatsFor: min-max 区间与单值, 缺失属性不展示", () => {
  const self = selfWith({
    AP_PHYSICAL_ATTACK_MIN: 10, AP_PHYSICAL_ATTACK_MAX: 25,
    AP_PHYSICAL_DEFENCE_MIN: 3, AP_PHYSICAL_DEFENCE_MAX: 8,
    AP_HIT_RATE: 15, AP_LUCK: 5,
  });
  assert.deepEqual(roleStatsFor(self), [
    { label: "物攻", value: "10-25" },
    { label: "物防", value: "3-8" },
    { label: "物理命中", value: "15" },
    { label: "幸运", value: "5" },
  ]);
  assert.deepEqual(roleStatsFor(null), []);
});

test("rolePanelStateFor: 身份/属性/16 固定槽+扩展槽/空槽明示", () => {
  const self = selfWith({
    AP_LEVEL: 84, AP_ACTOR_CIRCLE: 5, AP_JOB: 1, AP_SEX: 0,
    AP_HP: 800, AP_MAX_HP: 1000, AP_MP: 100, AP_MAX_MP: 200,
    AP_EXP_L: 50, AP_EXP_H: 0, AP_MAX_EXP_L: 100, AP_MAX_EXP_H: 0,
    AP_PHYSICAL_ATTACK_MIN: 10, AP_PHYSICAL_ATTACK_MAX: 25,
  });
  const st = rolePanelStateFor({ self, equip: loadedEquip(), tables,
    open: true, selectedPos: 0 });
  assert.equal(st.loaded, true);
  assert.equal(st.wornCount, 4);
  assert.equal(st.identity.jobLabel, "战士");
  assert.equal(st.identity.hp.text, "800/1000");
  assert.equal(st.identity.exp.text, "50/100");
  assert.equal(st.slots.length, 17); // 0-15 固定 + 17 扩展
  assert.equal(st.slots[0].name, "木剑");
  assert.equal(st.slots[2].empty, true);
  assert.equal(st.slots[2].label, "头盔");
  assert.equal(st.slots[10].suit, true);
  assert.equal(st.slots[10].unknown, true);
  assert.equal(st.slots[16].pos, 17);
  assert.match(st.summaryText, /已穿 4 件/);
  assert.equal(roleSlotDetailText(st.selected),
    "武器: 木剑 · +2 · 强化+5 · 极品 · 图标资源 10000");
});

test("未加载/无 self 不崩, 选中空槽自动失效", () => {
  const none = rolePanelStateFor({});
  assert.equal(none.loaded, false);
  assert.equal(none.identity, null);
  assert.equal(none.slots.length, 16);
  assert.ok(none.slots.every((s) => s.empty));
  assert.match(none.summaryText, /装备未加载/);
  const st = rolePanelStateFor({ equip: loadedEquip(), tables,
    selectedPos: 2 });
  assert.equal(st.selected, null);
  assert.match(roleSlotDetailText(null), /未选中装备/);
  const unknown = rolePanelStateFor({ equip: loadedEquip(), tables,
    selectedPos: 10 });
  assert.match(roleSlotDetailText(unknown.selected),
    /配置表无此物品 id=99999/);
});

test("signature: 状态不变稳定, 装备/属性变化必变", () => {
  const equip = loadedEquip();
  const self = selfWith({ AP_LEVEL: 84, AP_HP: 800, AP_MAX_HP: 1000 });
  const a = rolePanelStateFor({ self, equip, tables, open: true });
  const b = rolePanelStateFor({ self, equip, tables, open: true });
  assert.equal(a.signature, b.signature);
  equip.drop(11);
  const c = rolePanelStateFor({ self, equip, tables, open: true });
  assert.notEqual(a.signature, c.signature);
  self.props.set(PROP.AP_HP, 700);
  const d = rolePanelStateFor({ self, equip, tables, open: true });
  assert.notEqual(c.signature, d.signature);
});
