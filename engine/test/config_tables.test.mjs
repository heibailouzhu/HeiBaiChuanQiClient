// 配置表消费层测试: 合成小表 (真实 config.json 不入仓,
// 本地另以真实表核对条数与样本, 见 README 记录)。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables, bagCellsFor } from "../src/config_tables.mjs";
import { skillSlotsFor } from "../src/hud.mjs";

const raw = {
  StdItems: {
    1: { id: 1, name: "木剑", icon: 10000, type: 1, dup: 0, desc: "新手伙伴" },
    394: { id: 394, name: "1元代金券", icon: 13726, type: 135, dup: 999,
           showQuality: 5, iseffect: 1 },
  },
  SkillConf: {
    7: { id: 7, name: "狮子吼", vocation: 1, commonCd: 1000, isSwitch: false },
    34: { id: 34, name: "", vocation: 0 },
  },
  SkillsLevelConf: {
    7: {
      1: { id: 7, level: 1, skillName: "skillicon_zs7", cooldownTime: 10000 },
      3: { id: 7, level: 3, skillName: "skillicon_zs7", cooldownTime: 8000 },
    },
  },
};
const tables = new ConfigTables(raw);

test("itemView: 名/图标资源名/品质底, showQuality 缺省 0, 未知 id null", () => {
  const sword = tables.itemView(1);
  assert.equal(sword.name, "木剑");
  assert.equal(sword.iconName, "10000");
  assert.equal(sword.quality, 0);
  assert.equal(sword.qualityBg, "quality_0");
  const ticket = tables.itemView(394);
  assert.equal(ticket.qualityBg, "quality_5");
  assert.equal(ticket.dup, 999);
  assert.equal(tables.itemView(99999), null);
});

test("skillView: 名/图标/CD 按等级, 等级行缺失回退不高于该级最高级", () => {
  const lv1 = tables.skillView(7, 1);
  assert.equal(lv1.name, "狮子吼");
  assert.equal(lv1.iconName, "skillicon_zs7");
  assert.equal(lv1.cooldownMs, 10000);
  assert.equal(tables.skillView(7, 2).cooldownMs, 10000); // 无 2 级行
  assert.equal(tables.skillView(7, 9).cooldownMs, 8000);  // 超最高级
  const unnamed = tables.skillView(34, 1); // 怪技能 name 空
  assert.equal(unnamed.name, "");
  assert.equal(unnamed.displayName, "技能34");
  assert.equal(tables.skillView(99999), null);
});

test("缺表/空 raw 不崩, 全部降级未知", () => {
  const empty = new ConfigTables();
  assert.equal(empty.itemView(1), null);
  assert.equal(empty.skillView(7), null);
  assert.equal(new ConfigTables({ StdItems: null }).items.size, 0);
});

test("bagCellsFor: 格子补齐/数量星数文本/未知物品占位/超格不丢", () => {
  const bag = {
    gridNums: [4, 0, 0],
    tabs: [[
      { series: 11, wItemId: 394, btCount: 3, wStar: 0, btStrong: 0, topLine: "" },
      { series: 12, wItemId: 1, btCount: 1, wStar: 2, btStrong: 5, topLine: "极品" },
      { series: 13, wItemId: 77777, btCount: 1, wStar: 0, btStrong: 0, topLine: "" },
    ], [], []],
  };
  const cells = bagCellsFor(bag, tables, 0);
  assert.equal(cells.length, 4);
  assert.equal(cells[0].name, "1元代金券");
  assert.equal(cells[0].countText, "3");
  assert.equal(cells[1].countText, ""); // 数量 1 不显示 (旧客户端)
  assert.equal(cells[1].starText, "+2");
  assert.equal(cells[1].bestEquip, true);
  assert.equal(cells[2].unknown, true);
  assert.equal(cells[2].name, "物品77777");
  assert.deepEqual(cells[3], { index: 3, empty: true });
  // 物品多于 gridNum 时扩格不丢
  bag.gridNums[0] = 1;
  assert.equal(bagCellsFor(bag, tables, 0).length, 3);
});

test("HUD 技能格接 tables 补名/图标, 不传回退占位", () => {
  const skills = [{ skillId: 7, level: 3, isOpen: true }];
  const withTables = skillSlotsFor(skills, 6, tables);
  assert.equal(withTables[0].name, "狮子吼");
  assert.equal(withTables[0].iconName, "skillicon_zs7");
  assert.equal(withTables[1].name, "");
  const without = skillSlotsFor(skills);
  assert.equal(without[0].name, "技能7");
  assert.equal(without[0].iconName, "");
});
