// 背包面板纯逻辑测试: 合成 BagStore 形状 + 合成配置表
// (真实 config.json / 真实背包字节不入仓, 见 bag.mjs 说明)。
import { test } from "node:test";
import assert from "node:assert/strict";
import { BagStore } from "../src/bag.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import {
  bagPanelStateFor, bagCellDetailText, clampBagTab, BAG_TAB_LABELS,
} from "../src/bag_panel.mjs";

const tables = new ConfigTables({
  StdItems: {
    1: { id: 1, name: "木剑", icon: 10000, type: 1 },
    394: { id: 394, name: "1元代金券", icon: 13726, type: 135, showQuality: 5 },
  },
});
const item = (series, wItemId, bagType, extra = {}) => ({
  series, wItemId, bagType, btCount: 1, wStar: 0, btStrong: 0,
  topLine: "", ...extra,
});
function loadedBag() {
  const bag = new BagStore();
  bag.applyFull({
    gridNums: [42, 42, 42],
    items: [
      item(11, 394, 0, { btCount: 3 }),
      item(12, 1, 1, { wStar: 2, btStrong: 5, topLine: "极品" }),
      item(13, 99999, 2),
      item(14, 1, 9), // 异常 bagType -> overflow
    ],
  });
  bag.surplusUse.set(394, 7);
  return bag;
}

test("clampBagTab: 越界/非整数回 0", () => {
  assert.equal(clampBagTab(2), 2);
  assert.equal(clampBagTab(3), 0);
  assert.equal(clampBagTab(-1), 0);
  assert.equal(clampBagTab("x"), 0);
});

test("bagPanelStateFor: 三页签标签/占用/格子补齐/异常物品计数", () => {
  const st = bagPanelStateFor({ bag: loadedBag(), tables, tab: 0, open: true });
  assert.equal(st.open, true);
  assert.equal(st.loaded, true);
  assert.deepEqual(st.tabs.map((t) => t.label), BAG_TAB_LABELS);
  assert.deepEqual(st.tabs.map((t) => t.used), [1, 1, 1]);
  assert.equal(st.tabs[0].active, true);
  assert.equal(st.cells.length, 42);
  assert.equal(st.cells[0].name, "1元代金券");
  assert.equal(st.cells[0].countText, "3");
  assert.equal(st.cells[0].surplusUse, 7);
  assert.equal(st.cells[1].empty, true);
  assert.equal(st.overflowCount, 1);
  assert.match(st.summaryText, /道具 1\/42 格/);
  assert.match(st.summaryText, /异常页签物品 1/);
});

test("选中: series 命中给详情, 切页签/物品不存在自动失效", () => {
  const bag = loadedBag();
  const st = bagPanelStateFor({ bag, tables, tab: 1, selectedSeries: 12 });
  assert.equal(st.selected.name, "木剑");
  assert.equal(st.selected.starText, "+2");
  assert.equal(bagCellDetailText(st.selected),
    "木剑 · +2 · 强化+5 · 极品 · 图标资源 10000");
  const switched = bagPanelStateFor({ bag, tables, tab: 0, selectedSeries: 12 });
  assert.equal(switched.selected, null);
  const gone = bagPanelStateFor({ bag, tables, tab: 1, selectedSeries: 999 });
  assert.equal(gone.selected, null);
  assert.match(bagCellDetailText(null), /未选中/);
});

test("未知物品占位 + 未加载/无 bag 不崩", () => {
  const st = bagPanelStateFor({ bag: loadedBag(), tables, tab: 2 });
  assert.equal(st.cells[0].unknown, true);
  assert.match(bagCellDetailText(st.cells[0]), /配置表无此物品 id=99999/);
  const none = bagPanelStateFor({});
  assert.equal(none.loaded, false);
  assert.equal(none.cells.length, 0);
  assert.match(none.summaryText, /背包未加载/);
  const fresh = bagPanelStateFor({ bag: new BagStore(), tables: null, open: true });
  assert.equal(fresh.loaded, false);
  assert.deepEqual(fresh.tabs.map((t) => t.used), [0, 0, 0]);
});

test("signature: 状态不变稳定, 数量/选中变化必变 (防 DOM 无谓重绘)", () => {
  const bag = loadedBag();
  const a = bagPanelStateFor({ bag, tables, tab: 0, open: true });
  const b = bagPanelStateFor({ bag, tables, tab: 0, open: true });
  assert.equal(a.signature, b.signature);
  bag.tabs[0][0].btCount = 4;
  const c = bagPanelStateFor({ bag, tables, tab: 0, open: true });
  assert.notEqual(a.signature, c.signature);
  const d = bagPanelStateFor({ bag, tables, tab: 0, open: true, selectedSeries: 11 });
  assert.notEqual(c.signature, d.signature);
});
