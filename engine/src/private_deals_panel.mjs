// 私人交易面板纯逻辑 (离线, 不连
// 服务器): PrivateDealsStore
// (邀请表/双方 5 格/货币/锁定) +
// taxconfig/StdItems 配置 ->
// 邀请行/双方格行/货币锁定汇总/
// 选中详情。切片页只负责 DOM 与
// 点击发包 (发起/同意/拒绝/锁定/
// 确认/取消/货币输入); 旧
// PrivateDealsWin 打开不拉包
// (13/3 服务端推送开窗), live
// 打开同样不发包。配置未注入时
// 物品名/规则透出未加载。

import { TRADE_MONEY_GOLD,
         TRADE_MONEY_YUANBAO }
  from "./private_deals.mjs";

export function privateDealsPanelStateFor({
    deals = null, tables = null,
    open = false, selected = null,
    nowMs = Date.now() } = {}) {
  const store = deals;
  if (tables && store && !store._conf)
    store.setConfProviders({
      taxConfig: () => tables.taxConfig(),
      itemView: (id) => tables.itemView(id),
    });
  const tax = store?.taxConfig() ?? null;
  const invites = store
    ? [...store.invites.values()].map((v) => ({
        id: v.InitiateId,
        name: v.InitiateName,
        remainMs: Math.max(0, v.time - nowMs),
        display: `${v.InitiateName}`
          + ` 邀请交易 剩余`
          + `${Math.ceil(
              Math.max(0, v.time - nowMs)
              / 1000)}秒`,
      }))
    : [];
  const slotRows = (slots, side) =>
    (slots ?? []).map((item, pos) => {
      const view = item
        ? store?.itemView(item.wItemId)
        : null;
      const name = !item ? "空"
        : view?.name
          || `物品${item.wItemId}(配置未加载)`;
      return {
        side, pos, item,
        name,
        count: item?.btCount ?? 0,
        display: `${side === "my"
            ? "我" : "对方"}格${pos}: ${name}`
          + `${item && item.btCount > 1
              ? ` x${item.btCount}` : ""}`
          + `${item?.topLine ? " [极]" : ""}`,
      };
    });
  const myRows = slotRows(store?.myItems, "my");
  const otherRows =
    slotRows(store?.otherItems, "other");
  const moneyText = (m) => m
    ? `金币${m[TRADE_MONEY_GOLD]}`
      + ` 元宝${m[TRADE_MONEY_YUANBAO]}`
    : "金币0 元宝0";
  const summaryText = store?.isDeals
    ? `与${store.otherInfo?.playerName ?? "?"}`
      + ` ${store.otherInfo?.playerZsLevel ?? 0}转`
      + `Lv.${store.otherInfo?.playerLevel ?? "?"}`
      + ` 交易中 我:${moneyText(store.myMoney)}`
      + `${store.isLock ? " 已锁定" : ""}`
      + ` 对方:${moneyText(store.otherMoney)}`
      + `${store.isOtherLock ? " 已锁定" : ""}`
    : invites.length
      ? `收到${invites.length}个交易邀请`
      : "未在交易";
  const allRows = [...myRows, ...otherRows];
  const selectedRow = selected
    ? allRows.find((r) => r.side === selected.side
        && r.pos === selected.pos) ?? null
    : allRows.find((r) => r.item) ?? null;
  const detailText = selectedRow?.item
    ? `${selectedRow.display}`
      + ` series${selectedRow.item.series}`
      + ` 品质${selectedRow.item.btQuality}`
      + ` 强化${selectedRow.item.btStrong}`
    : !store?.loaded
      ? "交易未下发(13/1邀请/13/3开窗)"
      : tax?.rule2
        ? `规则: ${String(tax.rule2)
            .split("\n")[0]}`
        : "无选中物品";
  const signature = JSON.stringify(
    [open, invites, myRows.map((r) => r.display),
     otherRows.map((r) => r.display),
     summaryText, detailText,
     store?.isDeals ?? false,
     store?.isLock ?? false,
     store?.isOtherLock ?? false,
     selectedRow?.side ?? null,
     selectedRow?.pos ?? null]);
  return { open, invites, myRows, otherRows,
           summaryText, detailText,
           selected: selectedRow,
           isDeals: !!store?.isDeals,
           isLock: !!store?.isLock,
           isOtherLock: !!store?.isOtherLock,
           loaded: !!store?.loaded,
           signature };
}
