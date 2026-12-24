// 商店面板纯逻辑 (离线, 不连服务器):
// ShopStore 当前 type/页签列表 + 配置四表
// (ShopnameConfig 商店名/ShopConfig 商品价格/
// ShoptagConfig 页签/NumericalIcon 货币名) ->
// 类型行 + 页签行 + 商品行 (排序/行会等级过滤
// 同旧 getShopList, 热卖/限购文案同旧
// ShopItemView, 打宝页签 shopSmallType=6 显示
// 套装名) + 选中详情。切片页只负责 DOM 与
// 点击发包。列表只含最近拉取的 type/页签:
// 选中与 Store 不一致时行空并透出 stale,
// 不拿别页数据冒充 (同成就面板)。价格余额
// 校验旧 ItemView 做、本层无货币接线不拦
// (buyable 只含限购拦截, 见 shop.mjs)。
import { shopHotState, shopRemaining, shopBuyable }
  from "./shop.mjs";

export function shopPanelStateFor({ shop = null,
                                    tables = null,
                                    open = false,
                                    shopType = null,
                                    shopSmallType = null,
                                    selectedId = null,
                                    guildLevel = 0 } = {}) {
  const store = shop;
  const types = (tables?.shopTypes?.() ?? []).map((type) => ({
    type,
    name: tables.shopNameRow(type)?.shopname ?? `商店${type}`,
  }));
  const activeType = shopType ?? store?.shopType
    ?? types[0]?.type ?? 1;
  const tabs = (tables?.shopTagRows(activeType) ?? []).map((row) => ({
    tab: row.Tabshop, name: row.tabname ?? row.name
      ?? `页签${row.Tabshop}`,
    title: row.title ?? null, sctype: row.sctype ?? 0,
    dealtype: row.dealtype ?? "",
  }));
  const activeTab = shopSmallType
    ?? (store?.shopType === activeType
        ? store.shopSmallType : null)
    ?? tabs[0]?.tab ?? 1;
  const stale = !!(store?.loaded
    && (store.shopType !== activeType
        || store.shopSmallType !== activeTab));
  const entries = store?.loaded && !stale
    ? store.visibleList(guildLevel) : [];
  const rowFor = (entry) => {
    const view = tables?.shopView(
      activeType, activeTab, entry.shopId) ?? null;
    const name = view?.name ?? `商品${entry.shopId}`;
    const hot = shopHotState(entry);
    const remaining = shopRemaining(entry);
    // 打宝页签显示套装名替限购文案 (旧 ItemView)
    const suitName = activeTab === 6 && view
      ? tables.suitNameForItem(view.goodsId) : "";
    const limitText = activeTab === 6 ? suitName
      : remaining == null ? ""
      : remaining === "" ? "限购"
      : `剩余${remaining}`;
    const priceText = view?.priceCount != null
      ? `${view.priceCount}${view.priceName ?? ""}` : "";
    const buyable = shopBuyable(entry);
    return {
      shopId: entry.shopId, shopType: activeType,
      shopSmallType: activeTab, name, unknown: !view,
      goodsCount: view?.goodsCount ?? null,
      priceCount: view?.priceCount ?? null,
      priceName: view?.priceName ?? null, priceText,
      buyCountNum: entry.buyCountNum,
      buyLimitNum: entry.buyLimitNum,
      buySell: entry.buySell, isLimit: entry.isLimit,
      hot, remaining, limitText, suitName,
      batchbuy: !!view?.batchbuy,
      maxBatchBuy: view?.maxBatchBuy ?? null,
      buyable,
      display: `${name}`
        + `${view?.goodsCount > 1 ? `x${view.goodsCount}` : ""}`
        + `${priceText ? ` ${priceText}` : ""}`
        + `${limitText ? ` ${limitText}` : ""}`
        + `${hot.visible ? ` 热卖${hot.value}` : ""}`
        + `${buyable ? "" : " 已达上限"}`,
    };
  };
  const rows = entries.map(rowFor);
  const selEntry = selectedId != null
    ? entries.find((e) => e.shopId === selectedId) ?? null : null;
  const selView = selectedId != null
    ? tables?.shopView(activeType, activeTab, selectedId) ?? null
    : null;
  const selected = selectedId != null && (selEntry || selView) ? {
    shopId: selectedId,
    name: selView?.name ?? `商品${selectedId}`,
    goodsCount: selView?.goodsCount ?? null,
    priceCount: selView?.priceCount ?? null,
    priceName: selView?.priceName ?? null,
    batchbuy: !!selView?.batchbuy,
    maxBatchBuy: selView?.maxBatchBuy ?? null,
    daylimit: selView?.daylimit ?? null,
    guildLevel: selView?.guildLevel ?? null,
    buyCountNum: selEntry?.buyCountNum ?? null,
    buyLimitNum: selEntry?.buyLimitNum ?? null,
    buyable: selEntry ? shopBuyable(selEntry) : null,
  } : null;
  const loaded = !!store?.loaded;
  const shopName = tables?.shopNameRow(activeType)?.shopname
    ?? `商店${activeType}`;
  const summaryText = loaded && !stale
    ? `${shopName} 页签${activeTab} ${rows.length} 件`
    : loaded ? `${shopName} 该页未拉取` : "商店未加载";
  const signature = JSON.stringify(
    [open, activeType, activeTab, types, tabs, rows,
     selected, store?.lastBuy ?? null,
     String(store?.npcCog ?? 0n)]);
  return { open, loaded, stale, types, tabs,
           activeType, activeTab, shopName, rows,
           selected, lastBuy: store?.lastBuy ?? null,
           npcCog: store?.npcCog ?? 0n,
           summaryText, signature };
}
