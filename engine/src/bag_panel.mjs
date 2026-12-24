// 背包面板纯逻辑 (离线, 不连服务器): BagStore + ConfigTables ->
// 面板渲染状态 (三页签/格子/选中详情), 切片页只负责 DOM。
// 页签语义核 bag.mjs: bagType 0=道具 1=装备 2=材料。
// 图标资源名只透出 (iconName/qualityBg), 图片解析走
// icon_atlas.mjs (itemIcon 图集); 本层不猜路径。
// 格子排版列数是切片选择, 非旧客户端实测值。
import { BAG_TABS } from "./bag.mjs";
import { bagCellsFor } from "./config_tables.mjs";

export const BAG_TAB_LABELS = ["道具", "装备", "材料"];
export const BAG_PANEL_COLUMNS = 7;

export function clampBagTab(tab) {
  const n = Number(tab);
  return Number.isInteger(n) && n >= 0 && n < BAG_TABS.length ? n : 0;
}

// bag 可为 null (未进图/回放无 sys8): 面板仍可打开, 显示未加载,
// 不崩。selectedSeries 选中物品被删/切页签后自动失效 (selected=null)。
export function bagPanelStateFor({
  bag = null, tables = null, tab = 0, open = false, selectedSeries = null,
} = {}) {
  const activeTab = clampBagTab(tab);
  const summary = bag?.tabSummary?.()
    ?? BAG_TABS.map((name, i) => ({ tab: i, name, used: 0, gridNum: 0, totalCount: 0 }));
  const tabs = summary.map((s, i) => ({
    ...s, label: BAG_TAB_LABELS[i], active: i === activeTab,
  }));
  const cells = bagCellsFor(bag, tables, activeTab).map((cell) => {
    if (cell.empty) return { ...cell, selected: false, surplusUse: null };
    const surplusUse = bag?.surplusUse?.get(cell.wItemId) ?? null;
    return {
      ...cell,
      surplusUse,
      selected: selectedSeries != null && cell.series === selectedSeries,
    };
  });
  const selected = cells.find((c) => c.selected) ?? null;
  const loaded = !!bag?.loaded;
  const overflowCount = bag?.overflow?.length ?? 0;
  const active = tabs[activeTab];
  // 渲染签名: 切片页据此决定是否重绘 DOM, 避免定时刷新打断点击/双击。
  const signature = JSON.stringify([
    open, loaded, activeTab, selected?.series ?? null, overflowCount,
    tabs.map((t) => [t.used, t.gridNum, t.totalCount]),
    cells.map((c) => c.empty ? 0
      : [c.series, c.wItemId, c.count, c.name, c.starText, c.strong,
         c.bestEquip, c.surplusUse]),
  ]);
  return {
    open: !!open,
    loaded,
    activeTab,
    tabs,
    cells,
    columns: BAG_PANEL_COLUMNS,
    selected,
    overflowCount,
    summaryText: loaded
      ? `${active.label} ${active.used}/${active.gridNum} 格`
        + (overflowCount ? ` · 异常页签物品 ${overflowCount}` : "")
      : "背包未加载 (进图后自动请求 8/2)",
    signature,
  };
}

// 选中物品详情一行文本 (切片页底部详情栏; 字段均来自格子视图)。
export function bagCellDetailText(cell) {
  if (!cell || cell.empty) return "未选中物品 (单击格子查看, live 双击使用)";
  const parts = [cell.name];
  if (cell.starText) parts.push(cell.starText);
  if (cell.strong) parts.push(`强化+${cell.strong}`);
  if (cell.count > 1) parts.push(`x${cell.count}`);
  if (cell.bestEquip) parts.push("极品");
  if (cell.surplusUse != null) parts.push(`剩余使用 ${cell.surplusUse} 次`);
  if (cell.unknown) parts.push(`(配置表无此物品 id=${cell.wItemId})`);
  else if (cell.iconName) parts.push(`图标资源 ${cell.iconName}`);
  return parts.join(" · ");
}
