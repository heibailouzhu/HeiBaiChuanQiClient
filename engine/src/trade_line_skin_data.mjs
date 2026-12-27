// 交易行 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写
// 第四十四步, 系统面板): 把
// TradeLineStore (sys27 购买分桶/
// 在售/领取/getMoney/红点) +
// TradeLineConfig/taxconfig/
// editionConf/StdItems/
// NumericalIcon 配置按旧 view
// 赋值规则喂给 TradeLineWinSkin
// (909x645) 与当前页签子视图
// 绘制清单。候选四系统比较:
// forge 主窗 498B 但 23 张皮肤
// 多子视图、global 无单一皮肤、
// fuben 主皮肤 6994B 单窗但
// 活动分支多、trade_line 主窗
// 764B + 四子视图 (1845/1777/
// 1529/1783B) + 三项皮肤约
// 958-979B, 是最小完整窗。
// 子视图皮肤不在主 EXML 引用
// 闭包内 (旧 setOpenIndex 按
// 页签动态 new 子 view 加进
// pageGroup), 调用方按
// data.viewSkinClass 另建子
// 清单以 subList 传入合并进
// pageGroup (仿 setting/soldier-
// soul)。规则核旧 main.min.js
// 原文件 TradeLineWin (initUI/
// open/onTabTouch/setOpenIndex/
// checkIsOpen/close) / BuyView
// (open/sendInfo/updatePlayerInfo/
// updateList/onTouch 排序) /
// BuyItemView·IsSellingItemView·
// ReceiveItemView.dataChanged /
// SellView (open/updateItem/
// updateView/onFocusOut) /
// IsSellingView.updateList /
// ReceiveView (open/updateList) /
// TradeLineTabView.dataChanged /
// TradeLineMgr (post_27_1/2/8/9、
// setInfoIndex、getBuyTabList、
// getReceiveRed) / CommonTabBar-
// Win / ItemBase.dataChanged /
// moneyPanel.setData/setCount /
// DateUtils.format_1 / CrmPU
// 语言串:
// - initUI: tab 渲染器
//   CommonTabBarWin, 数据
//   ["jishou_tab_buy","jishou_tab_
//   sell","jishou_tab_isSell",
//   "jishou_tab_receive"], txtIcon1
//   =data+"1"/txtIcon2=data+"2"
//   (CommonTarBtnWinSkin2 up/down
//   两图与 role_tab3 选中底);
//   dragDropUI.setParent。
// - open: 跨服 specialId==srvid
//   关窗弹 Tips163 (本层无 srvid
//   上下文不判定); 参数嵌套数组
//   逐层剥, e[0] 真值才 idx=e[0]、
//   e[1] 真值才 idx2=e[1] (传 0
//   不复位旧 idx 怪癖: 本层
//   tabIndex/buyTabIndex 为入参
//   现值); ruleTips.ruleDesc=
//   taxconfig.rule1 (taxconfig
//   缺失旧解引用抛错中断 open
//   后续 setOpenIndex, 本层计数
//   taxMissing 不冒充);
//   setOpenIndex(idx) 切子视图
//   + dragDropUI 标题 System45
//   购买/46 出售/47 正在出售/48
//   领取物品。open 不设 tab.
//   selectedIndex (带参打开页签
//   选中态不跟随怪癖标注, 本层
//   按点击路径 selected=tabIndex
//   呈现); setOpenIndex 无 default
//   分支, idx 越界标题/子视图
//   不动 (本层 title/viewSkinClass
//   null 计数)。checkIsOpen 四页
//   恒 true (死代码照录)。
// - RedDotControl (皮肤无 id,
//   updateShowFunctions=TradeLine-
//   Mgr.getReceiveRed, showMessages
//   post_27_9): visible=isRed。
// - 购买页 open: moneyPanel.
//   setData(qatYuanbao=4,false)
//   (NumericalIcon[4] 行 id-1 取
//   iconArr 图, 缺行保持皮肤默认
//   计数, 同 private_deals 口径),
//   tabList 数据 getBuyTabList
//   (TradeLineConfig 整数键升序
//   真值行, TradeLineTabView
//   label.text=name, 选中 down
//   显 tab_01_1+字色 0xe5ddcf),
//   tabList.selectedIndex=idx2,
//   updatePlayerInfo: 有自己
//   propSet 才 moneyPanel.setCount
//   富文本「|C:<getMoneyColor>&T:
//   <zhuanhuan(非绑元宝)>|」
//   (本层 notBindYuanBao 入参
//   null 时不赋值计数); edition-
//   Conf 真值才 curQuota=Common_54
//   「交易额度：」+(Button 真值?
//   getTradeQuota:Common_53
//   「无限制」) (Button 真值且无
//   自己信息旧解引用抛错, 本层
//   tradeQuota null 不赋值计数;
//   真实 editionConf Button=0
//   恒「无限制」)。buyList 数据
//   只在 post_27_1/onChange/
//   排序后 updateList 赋值:
//   itemInfo[tabList.selectedIndex]
//   经 setInfoIndex 浅拷贝逐件
//   idx 重编 (共享对象 idx 被改
//   怪癖, 本层派生 idx 不回写
//   store); 桶缺失旧 setInfoIndex
//   解引用抛错, 本层空列表计数。
//   表头 itemName/time/price 皮肤
//   文案旧只挂排序点击不赋值。
// - 出售页 open: curITem.data=
//   null (空格赋值), textInput
//   text="" (本层 priceText 入参,
//   缺省 ""); taxconfig 真值时
//   cost 真值才 handlingMoney=
//   cost+"", tax 真值才 deal-
//   Successful 富文本 Common_49
//   「交易成功后将扣除售价的
//   |C:0x28ee01&T:%s%|交易税」
//   %s=tax, sellTitleDesc 真值才
//   titleDesc 富文本 (qYVI 解析
//   复用 ruleRichSegments);
//   缺字段不动皮肤默认 (handling-
//   Money 皮肤 "500" 等) 计数。
//   updateItem (拖入) curITem.
//   data=物品 (本层 sellItem
//   入参, null 即空格); post_27_4
//   updateView 清空格+价格。
//   handlingCharge 皮肤文案旧
//   不赋值。失焦价格钳 min/max
//   SellPrice 属交互层。
// - 在售页: sellList 只在
//   post_27_2 updateList(e) 且 e
//   真值时赋值, curSell 富文本
//   Common_52「正在出售物品：
//   |C:0x28ee01&T:%s|」%s=e.
//   length; curSell/allShelf 皮肤
//   visible=false 旧从不置显
//   (赋值了也看不见怪癖照录)。
// - 领取页 open: shouxufei=
//   Common_50「手续费：」+
//   (taxconfig&&tax? tax+"%":
//   "5%") 恒赋值 (真实 tax=3
//   显 3%, 缺表回退 5% 照录)。
//   post_27_8 updateList: notHave
//   先隐/receliveList 先显,
//   getMoney=Common_51「获得
//   元宝：」+Mgr.getMoney (state3
//   价格和, store 已折叠), 列表
//   空则 notHave 显+列表隐;
//   未到达时三者保持皮肤默认
//   (notHave 显/列表显/getMoney
//   空) 本层按 loaded 区分。
//   allReceive 皮肤 visible=false
//   locked 旧从不置显怪癖照录。
// - 三列表项 dataChanged 共通:
//   itemBg.source=idx%2==0?
//   bg_quyu_1:bg_quyu_2 (购买项
//   idx 经 setInfoIndex 重编
//   斑马交替; 在售/领取项 idx
//   旧从不赋值恒 0, 底纹恒
//   bg_quyu_1 怪癖照录, store
//   亦恒 0); curItem.data=物品
//   (ItemBase userItem 分支同
//   private_deals: 空/缺行处理、
//   quality/icon/count/best/star/
//   imgNuBg, itemEff 特效计数);
//   curMoney.text=itemPrice
//   (购买项不拼 "" 其余拼, 结果
//   同); StdItems 有行才 itemName
//   =name 且色 GOODS_COLOR
//   [showQuality] 缺档回退
//   15774976 (0xf0c896), 缺行
//   名/色不动皮肤默认计数。
//   购买/在售项 time: 剩余毫秒
//   >0 才显并每秒 format_1
//   (HH:MM:SS, 小时不封顶) 文案,
//   <=0 隐 (本层 nowMs 快照,
//   itemTimeMs/itemTimeSec 派生)。
//   领取项 itemState.source=
//   itemState-1>=0? imageArr
//   [itemState-1]:"" (imageArr=
//   [trade_zt3,trade_zt1,trade_
//   zt2], state 越界 undefined
//   照录计数)。对比箭头
//   setVisCompareImg 先假, 装备
//   (packageType1+职业合+可用
//   状态1) 且无已穿戴或评分
//   更高才真: getItemUseState/
//   itemScore/已穿戴本层未接入,
//   可能真时 compareUnknown 计数
//   不冒充 (职业不合/非装备恒假
//   可定)。buyBtn/shelfBtn/
//   receiveBtn 皮肤 label 静态
//   旧不赋值, 点击发包属交互层。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { resolveSource } from "./exml.mjs";
import { GOODS_COLOR } from "./drop.mjs";
import { mailCountText }
  from "./mail_skin_data.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";
import { dealsZhuanhuan, dealsMoneyColor,
  PRIVATE_DEALS_MONEY_ICONS }
  from "./private_deals_skin_data.mjs";

export const TRADE_LINE_TEXT = {
  titles: ["购买", "出售", "正在出售",
    "领取物品"], // language_System45-48
  tabs: ["jishou_tab_buy", "jishou_tab_sell",
    "jishou_tab_isSell",
    "jishou_tab_receive"],
  dealTax:
    "交易成功后将扣除售价的"
    + "|C:0x28ee01&T:%s%|交易税",
  // language_Common_49
  fee: "手续费：", // Common_50
  getMoney: "获得元宝：", // Common_51
  selling: "正在出售物品："
    + "|C:0x28ee01&T:%s|", // Common_52
  quotaUnlimited: "无限制", // Common_53
  quota: "交易额度：", // Common_54
};
export const TRADE_LINE_VIEW_SKINS = [
  "TradeLineBuyViewSkin",
  "TradeLineSellViewSkin",
  "TradeLineIsSellingViewSkin",
  "TradeLineReceiveViewSkin",
];
export const TRADE_LINE_VIEW_SKIN_RELS =
  TRADE_LINE_VIEW_SKINS.map((c) =>
    `resource/eui_skins/web/TradeLine/${c}.exml`);
export const TRADE_LINE_STATE_IMAGES = [
  "trade_zt3", "trade_zt1", "trade_zt2",
]; // ReceiveItemView.imageArr

// DateUtils.format_1 (秒 -> HH:MM:SS,
// 小时不封顶, 各段 formatTimeNum 补零)
export function tradeLineTimeText(sec) {
  const pad = (n) => String(n).padStart(2, "0");
  let t = sec * 1000;
  const h = Math.floor(t / 3600000);
  if (h) t -= h * 3600000;
  const m = Math.floor(t / 60000);
  if (m) t -= m * 60000;
  const s = Math.floor(t / 1000);
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

// 单格赋值派生 (旧 ItemBase.dataChanged
// userItem 分支, 同 private_deals 口径)
function slotFor(item, tables) {
  const empty = {
    empty: true, wItemId: null, btCount: null,
    bgSource: "quality_0", iconSource: "",
    countText: "", bestVisible: false,
    starVisible: false, starText: null,
    imgNuSource: null, imgNuVisible: false,
    missingConf: false, itemEff: false,
  };
  if (!item?.wItemId)
    return { ...empty,
      wItemId: item?.wItemId ?? null,
      btCount: item?.btCount ?? null };
  const conf = tables?.itemView(item.wItemId)
    ?? null;
  const base = {
    empty: false, wItemId: item.wItemId,
    btCount: item.btCount ?? 0,
    bestVisible: item.topLine != ""
      && item.topLine != null,
    starVisible: (item.wStar ?? 0) > 0,
    starText: `+${item.wStar ?? 0}`,
    missingConf: !conf,
    itemEff: !!conf?.itemEff,
  };
  if (!conf)
    return { ...base, bgSource: null,
      iconSource: null, countText: null,
      imgNuSource: null, imgNuVisible: false };
  return { ...base,
    bgSource: `quality_${conf.quality ?? 0}`,
    iconSource: conf.icon != null
      ? String(conf.icon) : "",
    countText: (item.btCount ?? 0) > 1
      ? mailCountText(item.btCount) : "",
    imgNuSource: conf.iseffect
      ? `yan_${conf.iseffect}` : "",
    imgNuVisible: !!conf.iseffect };
}

// 列表项派生 (三 ItemView.dataChanged 共通
// + 各自 time/itemState)。idx 由调用方按
// 旧口径给 (购买重编/在售领取恒 0)。
function rowFor(kind, item, idx, ctx) {
  const conf = item?.wItemId
    ? ctx.tables?.itemView(item.wItemId) ?? null
    : null;
  const remainMs = item?.itemTimeMs != null
    ? item.itemTimeMs - ctx.nowMs
    : item?.itemTimeSec != null
      ? item.itemTimeSec * 1000 : null;
  const timeVisible = remainMs != null
    && remainMs > 0;
  // 对比箭头: 非装备/职业不合恒假可定,
  // 其余需 useState/itemScore/已穿戴未接入
  let compareVisible = false;
  let compareUnknown = false;
  if (conf?.packageType === 1) {
    const sugg = conf.suggVocation;
    if (!sugg || ctx.job == null
        || sugg === ctx.job)
      compareUnknown = true;
  }
  return {
    kind, idx,
    index: item?.index ?? null,
    itemPrice: item?.itemPrice ?? null,
    itemState: item?.itemState ?? null,
    zebraSource: idx % 2 === 0
      ? "bg_quyu_1" : "bg_quyu_2",
    curMoneyText: item?.itemPrice != null
      ? `${item.itemPrice}` : null,
    itemName: conf ? conf.name : null,
    itemNameColor: conf
      ? GOODS_COLOR[conf.quality] ?? 15774976
      : null,
    missingConf: !conf,
    timeVisible,
    timeText: timeVisible
      ? tradeLineTimeText(
          Math.floor(remainMs / 1000))
      : null,
    stateSource: kind === "tradeReceive"
      ? (item?.itemState - 1 >= 0
          ? TRADE_LINE_STATE_IMAGES[
              item.itemState - 1] ?? null
          : "")
      : null,
    compareVisible, compareUnknown,
    slot: slotFor(item, ctx.tables),
  };
}

// store: TradeLineStore 形; tables:
// ConfigTables 形 (tradeLineTabs/taxConfig/
// editionConfig/itemView/numericalIcon)。
// tabIndex 页签 (旧 idx, 缺省 0),
// buyTabIndex 购买分类 (旧 idx2, 缺省 0);
// notBindYuanBao/tradeQuota/job 自己信息
// (null 未喂不赋值计数); sellItem 出售页
// 已拖入物品 (null 空格), priceText 价格
// 输入 (缺省 ""); nowMs 时间快照。
export function tradeLineSkinData({
  store = null, tables = null,
  tabIndex = 0, buyTabIndex = 0,
  notBindYuanBao = null, tradeQuota = null,
  job = null, sellItem = null, priceText = "",
  nowMs = Date.now(),
} = {}) {
  const tax = tables?.taxConfig?.() ?? null;
  const edition = tables?.editionConfig?.()
    ?? null;
  const validTab = tabIndex >= 0 && tabIndex < 4;
  const ctx = { tables, job, nowMs };

  // 购买页
  const buyTabRows = (tables?.tradeLineTabs?.()
    ?? []).map((r, i) => ({
      kind: "tradeBuyTab", index: i,
      id: r.id, name: r.name,
      selected: i === buyTabIndex }));
  const bucket = store?.itemInfo?.[buyTabIndex]
    ?? null;
  const buyRows = store?.buyLoaded && bucket
    ? bucket.map((it, i) =>
        rowFor("tradeBuy", it, i, ctx))
    : [];
  const buyBucketMissing =
    store?.buyLoaded && !bucket ? 1 : 0;
  const moneyRow = tables?.numericalIcon?.(4)
    ?? null;
  const money = {
    iconSource: moneyRow
      ? PRIVATE_DEALS_MONEY_ICONS[
          moneyRow.id - 1] ?? null
      : null,
    missingConf: !moneyRow,
    countText: notBindYuanBao != null
      ? dealsZhuanhuan(notBindYuanBao) : null,
    countColor: notBindYuanBao != null
      ? dealsMoneyColor(notBindYuanBao) : null,
  };
  money.richText = money.countText != null
    ? `|C:${money.countColor}&T:`
      + `${money.countText}|` : null;
  const curQuotaText = !edition ? null
    : edition.Button
      ? tradeQuota != null
        ? TRADE_LINE_TEXT.quota + tradeQuota
        : null
      : TRADE_LINE_TEXT.quota
        + TRADE_LINE_TEXT.quotaUnlimited;

  // 出售页
  const dealRaw = tax?.tax
    ? TRADE_LINE_TEXT.dealTax.replace(
        "%s", `${tax.tax}`) : null;
  const dealRich = dealRaw
    ? ruleRichSegments(dealRaw) : null;
  const titleRich = tax?.sellTitleDesc
    ? ruleRichSegments(tax.sellTitleDesc)
    : null;
  const sell = {
    slot: slotFor(sellItem, tables),
    priceText,
    handlingMoneyText: tax?.cost
      ? `${tax.cost}` : null,
    dealText: dealRich?.text ?? null,
    dealSegments: dealRich?.segments ?? null,
    titleDescText: titleRich?.text ?? null,
    titleDescSegments:
      titleRich?.segments ?? null,
  };

  // 在售/领取页 (idx 恒 0 照录)
  const sellingRows = store?.sellingLoaded
    ? (store.selling ?? []).map((it) =>
        rowFor("tradeSelling", it, 0, ctx))
    : [];
  const curSellRaw = store?.sellingLoaded
    ? TRADE_LINE_TEXT.selling.replace(
        "%s", `${sellingRows.length}`) : null;
  const curSellRich = curSellRaw
    ? ruleRichSegments(curSellRaw) : null;
  const receiveRows = store?.receiveLoaded
    ? (store.receive ?? []).map((it) =>
        rowFor("tradeReceive", it, 0, ctx))
    : [];
  const receive = {
    rows: receiveRows,
    loaded: !!store?.receiveLoaded,
    getMoneyText: store?.receiveLoaded
      ? TRADE_LINE_TEXT.getMoney
        + (store.getMoney ?? 0) : null,
    shouxufeiText: TRADE_LINE_TEXT.fee
      + (tax?.tax ? `${tax.tax}%` : "5%"),
    notHaveVisible: store?.receiveLoaded
      ? receiveRows.length === 0 : true,
    listVisible: store?.receiveLoaded
      ? receiveRows.length > 0 : true,
  };

  const allRows = [...buyRows, ...sellingRows,
    ...receiveRows];
  const itemMissing = allRows.filter(
    (r) => r.missingConf).length
    + (sell.slot.missingConf ? 1 : 0);
  const compareUnknown = allRows.filter(
    (r) => r.compareUnknown).length;
  const itemEffCount = allRows.filter(
    (r) => r.slot.itemEff).length
    + (sell.slot.itemEff ? 1 : 0);
  const stateUnknown = receiveRows.filter(
    (r) => r.stateSource == null).length;
  const unassigned =
    (validTab ? 0 : 1)
    + (tax ? 0 : 1) // ruleDesc 未赋值
    + buyBucketMissing
    + (money.countText == null ? 1 : 0)
    + (money.missingConf ? 1 : 0)
    + (curQuotaText == null ? 1 : 0)
    + (sell.handlingMoneyText == null ? 1 : 0)
    + (sell.dealText == null ? 1 : 0)
    + (sell.titleDescText == null ? 1 : 0)
    + (store?.sellingLoaded ? 0 : 1)
    + (store?.receiveLoaded ? 0 : 2)
    + itemMissing + compareUnknown
    + itemEffCount + stateUnknown;
  return {
    loaded: !!store?.loaded,
    tabIndex,
    title: validTab
      ? TRADE_LINE_TEXT.titles[tabIndex] : null,
    viewSkinClass: validTab
      ? TRADE_LINE_VIEW_SKINS[tabIndex] : null,
    tabs: TRADE_LINE_TEXT.tabs.map((key, i) => ({
      kind: "tradeTab", index: i, key,
      icon1: `${key}1`, icon2: `${key}2`,
      selected: i === tabIndex })),
    receiveRed: store?.receiveRed?.()
      ?? (store?.isRed ? 1 : 0),
    ruleDesc: tax ? tax.rule1 ?? "" : null,
    taxMissing: tax ? 0 : 1,
    buy: { tabRows: buyTabRows, buyTabIndex,
      rows: buyRows, loaded: !!store?.buyLoaded,
      bucketMissing: buyBucketMissing,
      money, curQuotaText },
    sell,
    selling: { rows: sellingRows,
      loaded: !!store?.sellingLoaded,
      curSellText: curSellRich?.text ?? null,
      curSellSegments:
        curSellRich?.segments ?? null },
    receive,
    itemMissing, compareUnknown, itemEffCount,
    stateUnknown, unassigned,
  };
}

// tab (主窗) + tabList/buyList/sellList/
// receliveList (子视图) 展开; 项皮肤
// EXML itemRendererSkinName 内定,
// 显式给防渲染器类无 skinName。
export function tradeLineListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag === "TabBar" && id === "tab")
      return (data?.tabs ?? []).map((d) => ({
        data: d,
        skinName: "CommonTarBtnWinSkin2" }));
    if (info.tag !== "List") return null;
    if (id === "tabList")
      return (data?.buy.tabRows ?? []).map(
        (d) => ({ data: d,
          skinName: "TradeLineTabSkin" }));
    if (id === "buyList")
      return (data?.buy.rows ?? []).map(
        (d) => ({ data: d,
          skinName:
            "TradeLineBuyItemViewSkin" }));
    if (id === "sellList")
      return (data?.selling.rows ?? []).map(
        (d) => ({ data: d,
          skinName:
            "TradeLineIsSellingItemViewSkin" }));
    if (id === "receliveList")
      return (data?.receive.rows ?? []).map(
        (d) => ({ data: d,
          skinName:
            "TradeLineReceiveItemViewSkin" }));
    return null;
  };
}

export function tradeLineSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改
// label/image/visible 并加 runtimeData
// 标注), subList 合并进 pageGroup,
// 最后按父链重算 effectiveVisible。
export function applyTradeLineSkinData(
    list, data, { resIndex = null,
    subList = null } = {}) {
  const stats = {
    tabItems: 0, buyTabItems: 0,
    buyItems: 0, sellingItems: 0,
    receiveItems: 0, subNodes: 0,
    tabIndex: data.tabIndex,
    title: data.title,
    viewSkinClass: data.viewSkinClass,
    loaded: data.loaded,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    taxMissing: data.taxMissing ?? 0,
    itemMissing: data.itemMissing ?? 0,
    compareUnknown:
      data.compareUnknown ?? 0,
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => !host ? null
    : list.items.find(
        (i) => i.id === id
          && (i.path.startsWith(`${host.path}@`)
            || i.path.startsWith(
              `${host.path}/`))) ?? null;
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text,
        ...(extra.textColor != null
          ? { textColor: extra.textColor }
          : {}) };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible,
                      extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved =
        resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "")
        stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source, resolved: null,
        missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}), source };
  };
  // ItemBase 子件赋值 (同 private_deals)
  const applySlot = (host, slot) => {
    if (!host || !slot) return;
    setImage(childOf(host, "itemBg"),
      slot.bgSource);
    setImage(childOf(host, "itemIcon"),
      slot.iconSource);
    setLabel(childOf(host, "itemCount"),
      slot.countText);
    setImage(childOf(host, "imgNuBg"),
      slot.imgNuSource);
    setVisible(childOf(host, "imgNuBg"),
      slot.imgNuVisible);
    setVisible(childOf(host, "bestEquip"),
      slot.bestVisible);
    setVisible(childOf(host, "starLabel"),
      slot.starVisible,
      { text: slot.starText });
    const star = childOf(host, "starLabel");
    if (star && slot.starText != null)
      setLabel(star, slot.starText);
    setVisible(childOf(host, "compareImg"),
      false);
    host.runtimeData = {
      ...(host.runtimeData ?? {}),
      wItemId: slot.wItemId,
      missingConf: slot.missingConf };
  };

  // 子视图清单合并进 pageGroup (旧子
  // view addChild, 坐标即子皮肤坐标)
  const pageGroup = byId("pageGroup");
  if (!pageGroup) stats.hostMissing.push(
    "pageGroup");
  else if (subList) {
    const at = list.items.indexOf(pageGroup) + 1;
    const merged = subList.items.map((item) => ({
      ...item,
      path: `${pageGroup.path}/page`
        + (item.path ? `/${item.path}` : ""),
      depth: (item.depth ?? 0)
        + pageGroup.depth + 1,
      rect: { ...item.rect,
        x: item.rect.x + pageGroup.rect.x,
        y: item.rect.y + pageGroup.rect.y },
      clip: item.clip ?? pageGroup.clip ?? null,
      runtimeData: { ...(item.runtimeData ?? {}),
        subView: data.viewSkinClass },
    }));
    stats.subNodes = merged.length;
    list.items.splice(at, 0, ...merged);
    pageGroup.runtimeData = {
      ...(pageGroup.runtimeData ?? {}),
      viewSkinClass: data.viewSkinClass,
      tabIndex: data.tabIndex };
  } else if (data.viewSkinClass)
    stats.hostMissing.push("page(subList)");

  // 标题 dragDropUI.setTitle + ruleTips
  const frame = byId("dragDropUI");
  if (!frame) stats.hostMissing.push(
    "dragDropUI");
  else {
    frame.runtimeData = {
      ...(frame.runtimeData ?? {}),
      title: data.title };
    const txtName = childOf(frame, "txt_name");
    if (!txtName) stats.hostMissing.push(
      "dragDropUI/txt_name");
    else setLabel(txtName, data.title);
  }
  const rule = byId("ruleTips");
  if (!rule) stats.hostMissing.push("ruleTips");
  else rule.runtimeData = {
    ...(rule.runtimeData ?? {}),
    ruleDesc: data.ruleDesc };
  const redDot = list.items.find(
    (i) => i.tag === "RedDotControl") ?? null;
  if (!redDot) stats.hostMissing.push(
    "RedDotControl");
  else setVisible(redDot, data.receiveRed > 0,
    { receiveRed: data.receiveRed });

  // 子视图页内赋值 (按当前页签)
  if (data.tabIndex === 0) {
    setLabel(byId("curQuota"),
      data.buy.curQuotaText);
    const panel = byId("moneyPanel");
    if (!panel) stats.hostMissing.push(
      "moneyPanel");
    else {
      setImage(childOf(panel, "icon"),
        data.buy.money.iconSource);
      setLabel(childOf(panel, "count"),
        data.buy.money.countText,
        { richText: data.buy.money.richText,
          color: data.buy.money.countColor });
    }
  } else if (data.tabIndex === 1) {
    applySlot(byId("curITem"), data.sell.slot);
    setLabel(byId("textInput"),
      data.sell.priceText);
    setLabel(byId("handlingMoney"),
      data.sell.handlingMoneyText);
    setLabel(byId("dealSuccessful"),
      data.sell.dealText,
      { segments: data.sell.dealSegments });
    setLabel(byId("titleDesc"),
      data.sell.titleDescText,
      { segments: data.sell.titleDescSegments });
  } else if (data.tabIndex === 2) {
    // curSell 赋值但皮肤隐藏旧不置显
    setLabel(byId("curSell"),
      data.selling.curSellText,
      { segments: data.selling.curSellSegments,
        unassignedVisible: true });
    setVisible(byId("curSell"), false);
    setVisible(byId("allShelf"), false,
      { unassignedVisible: true });
  } else if (data.tabIndex === 3) {
    setLabel(byId("getMoney"),
      data.receive.getMoneyText);
    setLabel(byId("shouxufei"),
      data.receive.shouxufeiText);
    setVisible(byId("notHave"),
      data.receive.notHaveVisible);
    const recList = byId("receliveList");
    if (recList) setVisible(recList,
      data.receive.listVisible);
    setVisible(byId("allReceive"), false,
      { unassignedVisible: true });
  }

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "tradeTab") {
      stats.tabItems++;
      setVisible(r, true,
        { selected: d.selected, key: d.key });
      setImage(childOf(r, "txtIcon1"), d.icon1);
      setImage(childOf(r, "txtIcon2"), d.icon2);
      // down 态: txtIcon1/role_tab3 显,
      // txtIcon2 隐; up 态反之
      setVisible(childOf(r, "txtIcon1"),
        d.selected);
      setVisible(childOf(r, "txtIcon2"),
        !d.selected);
      const selBg = list.items.find(
        (i) => i.path.startsWith(`${r.path}@`)
          && i.image?.source === "role_tab3")
        ?? null;
      if (selBg) setVisible(selBg, d.selected);
    } else if (d.kind === "tradeBuyTab") {
      stats.buyTabItems++;
      setVisible(r, true,
        { selected: d.selected, id: d.id });
      setLabel(childOf(r, "label"), d.name,
        { textColor: d.selected
            ? 0xe5ddcf : 0xf0c896 });
      const selBg = list.items.find(
        (i) => i.path.startsWith(`${r.path}@`)
          && i.image?.source === "tab_01_1")
        ?? null;
      if (selBg) setVisible(selBg, d.selected);
    } else if (d.kind === "tradeBuy"
        || d.kind === "tradeSelling"
        || d.kind === "tradeReceive") {
      if (d.kind === "tradeBuy") stats.buyItems++;
      else if (d.kind === "tradeSelling")
        stats.sellingItems++;
      else stats.receiveItems++;
      setVisible(r, true,
        { idx: d.idx, index: d.index,
          compareUnknown: d.compareUnknown });
      setImage(childOf(r, "itemBg"),
        d.zebraSource);
      applySlot(childOf(r, "curItem"), d.slot);
      setLabel(childOf(r, "itemName"),
        d.itemName,
        { textColor: d.itemNameColor });
      setLabel(childOf(r, "curMoney"),
        d.curMoneyText);
      if (d.kind === "tradeReceive")
        setImage(childOf(r, "itemState"),
          d.stateSource);
      else {
        setVisible(childOf(r, "time"),
          d.timeVisible);
        setLabel(childOf(r, "time"), d.timeText);
      }
    }
  }

  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentOf = (item) => {
    let p = item.path;
    while (true) {
      const idx = Math.max(p.lastIndexOf("/"),
        p.lastIndexOf("@"));
      if (idx <= 0) return null;
      p = p.slice(0, idx);
      const parent = byPath.get(p);
      if (parent && parent !== item)
        return parent;
    }
  };
  for (const item of list.items) {
    const parent = parentOf(item);
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
