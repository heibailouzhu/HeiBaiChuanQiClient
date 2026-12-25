// 仓库面板纯逻辑 (离线, 不连服务器):
// WarehouseStore (7 页存储/5 页签格子/
// geziIdx 锁格) + WarehouseConfig
// (tables.warehouseConfig: VIP 格数/
// 随身特权/tips/viptips) + 自己 VIP
// 等级/等级 -> 五页签 (旧
// WarehouseWin: 页签图 cangku_tabtN_
// 文字未核只透出资源名) + 当前页签
// 42 格行 (物品名走 StdItems, 数量>1
// 显示/星数/极品/锁格同旧格子) +
// 选中详情 + 存取勾选状态透出。
// 切片页只负责 DOM 与点击发包
// (打开拉 23/1, 格子取出 23/3,
// 整理 23/6, 背包侧存入 23/2)。
// VIP/等级/配置未注入时可用格与
// 特权判定透出 null 不冒充; 锁格
// 不拦存取同旧 (只显锁+viptips)。

import { WAREHOUSE_TABS, WAREHOUSE_PAGE_SIZE,
         WAREHOUSE_TAB_IMGS, warehouseHaveGezi,
         warehouseCheckOpen }
  from "./warehouse.mjs";

export function warehousePanelStateFor({
    warehouse = null, tables = null,
    open = false, tab = 0, vipLv = null,
    level = null, saveSelect = false,
    selectedGeziIdx = null } = {}) {
  const store = warehouse;
  const conf = tables?.warehouseConfig?.()
    ?? store?.warehouseConfig?.() ?? null;
  const activeTab = Number.isInteger(tab)
    && tab >= 0 && tab < WAREHOUSE_TABS
    ? tab : 0;
  const haveGezi = vipLv != null && conf
    ? warehouseHaveGezi(vipLv, conf.warehouses)
    : null;
  const pageCounts = store?.pageCounts()
    ?? [0, 0, 0, 0, 0, 0, 0];
  const tabs = [];
  for (let t = 0; t < WAREHOUSE_TABS; t++) {
    tabs.push({
      tab: t, tabImg: WAREHOUSE_TAB_IMGS[t],
      used: pageCounts[t] ?? 0,
      size: WAREHOUSE_PAGE_SIZE,
      label: `页签${t + 1}`,
      display: `页签${t + 1}`
        + ` ${pageCounts[t] ?? 0}`
        + `/${WAREHOUSE_PAGE_SIZE}`,
    });
  }
  const rawCells = store?.itemInfo?.[activeTab]
    ?? null;
  const cells = [];
  for (let s = 0; s < WAREHOUSE_PAGE_SIZE; s++) {
    const cell = rawCells?.[s] ?? null;
    const geziIdx = cell?.geziIdx
      ?? activeTab * WAREHOUSE_PAGE_SIZE + s + 1;
    const empty = !cell || !!cell.empty
      || !cell.wItemId;
    const locked = haveGezi != null
      ? geziIdx > haveGezi : null;
    const view = !empty
      ? tables?.itemView(cell.wItemId) ?? null
      : null;
    const name = empty ? null
      : view?.name || `物品${cell.wItemId}`;
    cells.push({
      tab: activeTab, index: s, geziIdx,
      empty, locked,
      series: empty ? null : cell.series,
      wItemId: empty ? null : cell.wItemId,
      name,
      btCount: empty ? null : cell.btCount,
      btQuality: empty ? null : cell.btQuality,
      btStrong: empty ? null : cell.btStrong,
      wStar: empty ? null : cell.wStar,
      bagType: empty ? null : cell.bagType,
      topLine: empty ? null : cell.topLine,
      // 旧格子: 数量>1 才显, +星数,
      // topLine 非空极品标记, 锁格显锁
      display: empty
        ? `${geziIdx} 空`
          + `${locked ? " 锁" : ""}`
        : `${geziIdx} ${name}`
          + `${cell.btCount > 1
              ? ` x${cell.btCount}` : ""}`
          + `${cell.wStar > 0
              ? ` +${cell.wStar}星` : ""}`
          + `${cell.btStrong > 0
              ? ` 强化${cell.btStrong}` : ""}`
          + `${cell.topLine ? " 极品" : ""}`
          + `${locked ? " 锁" : ""}`,
    });
  }
  const filled = cells.filter((c) => !c.empty);
  const selected = selectedGeziIdx != null
    ? cells.find(
        (c) => c.geziIdx === selectedGeziIdx)
      ?? null
    : filled[0] ?? null;
  const detailText = !store?.loaded
    ? "仓库数据未加载(打开拉23/1)"
    : selected
      ? `${selected.display}`
        + `${selected.empty ? ""
            : ` 品质${selected.btQuality}`
              + ` bagType${selected.bagType}`}`
        + `${selected.locked
            ? " (锁格,取出不受限)" : ""}`
      : `页签${activeTab + 1} 无物品`;
  const canOpenWith = warehouseCheckOpen(
    conf?.openprivilegewith, { vipLv, level });
  const canOpenNpc = warehouseCheckOpen(
    conf?.openprivilege, { vipLv, level });
  const vipTip = vipLv != null
    ? conf?.viptips?.[vipLv] ?? null : null;
  const total = store?.totalCount() ?? 0;
  const overflow = store?.overflowCount() ?? 0;
  const loaded = !!store?.loaded;
  const summaryText = loaded
    ? `已存${total}件`
      + `${haveGezi != null
          ? ` 可用格${haveGezi}` : " 可用格未知"}`
      + `${vipLv != null ? ` VIP${vipLv}` : ""}`
      + `${saveSelect ? " 存取勾选开" : ""}`
      + `${overflow ? ` 超出${overflow}件不可见`
                      : ""}`
    : "仓库数据未加载(打开拉23/1)";
  const signature = JSON.stringify(
    [open, activeTab, tabs, cells, detailText,
     summaryText, haveGezi, canOpenWith,
     canOpenNpc, vipTip, saveSelect, loaded,
     store?.droppedFull ?? 0,
     store?.geziStale ?? false]);
  return { open, tabs, activeTab, cells,
           filledCount: filled.length,
           selected, detailText, haveGezi,
           vipLv, level, canOpenWith, canOpenNpc,
           vipTip, tips: conf?.tips ?? null,
           initial: conf?.initial ?? null,
           saveSelect, total, overflow,
           loaded, summaryText, signature,
           droppedFull: store?.droppedFull ?? 0,
           geziStale: store?.geziStale ?? false };
}
