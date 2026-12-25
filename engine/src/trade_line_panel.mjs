// 交易行面板纯逻辑 (离线,
// 不连服务器): TradeLineStore
// (购买分桶/在售/领取/
// getMoney/红点) + 交易行
// 配置 -> 分类页签行/购买
// 行/在售行/领取行/上架
// 候选行/选中详情。切片页
// 只负责 DOM 与点击发包
// (购买行发 27/3、上架
// 候选行发 27/4、下架
// 27/6、领取 27/7、拉
// 列表 27/1/2/8); 旧
// TradeLineWin 打开默认
// 购买页签拉 27/1, 切
// 在售/领取页签各拉
// 27/2/27/8, 卖页不拉包,
// live 打开同旧拉 27/1。
// 行标签为本层 gloss, 非
// 旧语言包文案; 配置未
// 注入时页签/税费透出
// 未加载, itemScore 未
// 接入不显示。

import { tradeStateImage }
  from "./trade_line.mjs";

export function tradeLinePanelStateFor({
    tradeLine = null, tables = null,
    open = false, selectedTab = 0,
    bagItems = null, nowMs = null,
  } = {}) {
  const store = tradeLine;
  if (tables && store && !store._conf)
    store.setConfProviders({
      itemView: (id) =>
        tables.itemView(id),
      tradeLineTabs: () =>
        tables.tradeLineTabs(),
      taxConfig: () =>
        tables.taxConfig(),
      editionConfig: () =>
        tables.editionConfig(),
    });
  const tabs = tables?.tradeLineTabs()
    ?? store?.buyTabList() ?? null;
  const tax = tables?.taxConfig()
    ?? null;
  const edition = tables
    ?.editionConfig() ?? null;
  const nameOf = (it) => tables
    ?.itemView(it.wItemId)?.name
    ?? `物品${it.wItemId}`;
  const remainText = (it) => {
    if (nowMs == null
        || it.itemTimeMs == null)
      return `剩余${it.itemTimeSec}s`;
    const sec = Math.max(0, Math.floor(
      (it.itemTimeMs - nowMs) / 1000));
    return `剩余${sec}s`;
  };
  const tabRows = (tabs ?? []).map(
    (t, i) => ({
      id: t.id, name: t.name,
      index: i,
      count: store?.itemInfo?.[i]
        ?.length ?? null,
      selected: i === selectedTab,
      display: `${t.name}`
        + `${store?.buyLoaded
            ? `(${store.itemInfo[i]
                ?.length ?? 0})`
            : ""}`,
    }));
  const bucket = store?.itemInfo
    ?.[selectedTab] ?? [];
  const buyRows = (store
      ? store.setInfoIndex(bucket)
      : []).map((it) => ({
    idx: it.idx, index: it.index,
    wItemId: it.wItemId,
    name: nameOf(it),
    btCount: it.btCount,
    itemPrice: it.itemPrice,
    itemState: it.itemState,
    display: `${nameOf(it)}`
      + `${it.btCount > 1
          ? ` x${it.btCount}` : ""}`
      + `${it.wStar
          ? ` ${it.wStar}星` : ""}`
      + ` ${it.itemPrice}元宝`
      + ` ${remainText(it)}`,
  }));
  const sellingRows = (store?.selling
      ?? []).map((it) => ({
    index: it.index,
    wItemId: it.wItemId,
    name: nameOf(it),
    btCount: it.btCount,
    itemPrice: it.itemPrice,
    display: `在售 ${nameOf(it)}`
      + `${it.btCount > 1
          ? ` x${it.btCount}` : ""}`
      + ` ${it.itemPrice}元宝`
      + ` ${remainText(it)}`,
  }));
  const receiveRows = (store?.receive
      ?? []).map((it) => ({
    index: it.index,
    wItemId: it.wItemId,
    name: nameOf(it),
    btCount: it.btCount,
    itemPrice: it.itemPrice,
    itemState: it.itemState,
    stateImage: tradeStateImage(
      it.itemState),
    display: `领取 ${nameOf(it)}`
      + `${it.btCount > 1
          ? ` x${it.btCount}` : ""}`
      + ` ${it.itemPrice}元宝`
      + ` 状态${it.itemState}`,
  }));
  // 上架候选: 背包物品中
  // StdItems.trade 真值件
  // (旧拖入/点选无分类
  // 过滤, 服务端判定; 本层
  // 只列可交易分类件标注)。
  const sellRows = (bagItems ?? [])
    .filter((it) => tables
      ? tables.itemView(it.wItemId)
          ?.trade
      : true)
    .slice(0, 30)
    .map((it) => ({
      series: it.series,
      wItemId: it.wItemId,
      name: nameOf(it),
      btCount: it.btCount,
      display: `可上架 ${nameOf(it)}`
        + `${it.btCount > 1
            ? ` x${it.btCount}` : ""}`,
    }));
  const summaryText = !store?.loaded
    ? "交易行未下发(27/1购买/"
      + "27/2在售/27/8领取)"
    : `购买${store.itemInfo[0]
          ?.length ?? 0}件`
      + ` 在售${store.selling.length}件`
      + ` 领取${store.receive.length}件`
      + ` 待领${store.getMoney}元宝`
      + `${store.isRed ? " [领取红点]"
          : ""}`;
  const detailText = !tables
    ? "交易行配置未加载"
    : tax
      ? `手续费${tax.cost}绑金`
        + ` 交易税${tax.tax}%`
        + ` 价格${tax.minSellPrice}`
        + `-${tax.maxSellPrice}`
        + ` 上架${tax.sellTime}小时`
        + `${edition
            ? ` 交易额度${edition
                .Button ? "开" : "关"}`
            : " editionConf缺失"}`
        + `${tabs
            ? ` 分类${tabs.length}页签`
            : " TradeLineConfig缺失"}`
      : "taxconfig 缺失";
  const signature = JSON.stringify([
    open, summaryText, detailText,
    selectedTab,
    tabRows.map((r) => r.display),
    buyRows.map((r) => r.display),
    sellingRows.map((r) => r.display),
    receiveRows.map((r) => r.display),
    sellRows.map((r) => r.display),
  ]);
  return { open, tabRows, buyRows,
           sellingRows, receiveRows,
           sellRows,
           selectedTab,
           getMoney: store?.getMoney ?? 0,
           isRed: !!store?.isRed,
           receiveRed: store
             ?.receiveRed() ?? 0,
           tax, edition,
           summaryText, detailText,
           loaded: !!store?.loaded,
           buyLoaded: !!store?.buyLoaded,
           signature };
}
