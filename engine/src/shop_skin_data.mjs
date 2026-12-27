// 商店面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第二十四步, 系统面板第八个, 仿
// warehouse/bag/guild_skin_data.mjs 范式): 把
// ShopStore (+ShopConfig/ShopnameConfig/
// ShoptagConfig/NumericalIcon/SuitConfig 配置/
// 自己货币/行会等级) 按旧 view 赋值规则喂给
// buildDrawList 的 listItemsFor (optTab 页签 +
// gList 商品), 并对页内子树做字段赋值;
// ShopHotView/ShopBuyBtnView/moneyPanel 旧为
// 代码创建子视图 (皮肤无此节点), 本层在 apply
// 时按旧位置/皮肤子节点合成绘制项。
// 规则核旧 main.min.js 原文件 ShopView/
// ShopItemView/ShopHotView/ShopBuyBtnView/
// TradeLineTabView/moneyPanel/ShopMgr.
// getShopList/getShopTabList/ShopConfData/
// CommonUtils.overLength/zhuanhuan/ClwSVR.
// getMoneyColor/WHITE_COLOR/ORANGE:
// - open: shopType 缺省 1, dafaultTabshop 缺省
//   -1 取页签表首个 Tabshop; dragDropUI.
//   setTitle(ShopnameConfig.shopname) (只赋
//   txt_name.text, ViewBgWin1Skin txt_name 默认
//   可见), showMoneyType(costtype) 建货币栏,
//   bindOptTabBar(getShopTabList) 页签渲染器
//   TradeLineTabView label.text=data.name
//   (Shoptag 行 name, 非 tabname; TradeLineTab
//   Skin 选中 down 态 draw list 未切换,
//   runtimeData.selected 显形), 选中项按
//   itemIndex+1==lastIndex 找 (假设 Tabshop=
//   下标+1), btnExchangeMoney.visible=
//   Boolean(选中行 sctype)、label=dealtype;
//   切页签 onBarItemTap 另 setTitle(行 title)
//   (type2/6 行无 title 时 setTitle(undefined),
//   本层 tabIndex 显式传入按切页签语义赋
//   title/空串并 titleUndefined 计数, 缺省
//   tabIndex 按 open 语义赋 shopname)。
//   getShopTabList 的 key=6 渠道服过滤
//   (specialId!=srvid 跳打宝页签) 与
//   openlimit/closelimit 检查未接线: 真实表
//   无 open/close 字段, 页签全显并
//   tabFilterUnknown 显形 (同 shop.mjs 偏离)。
// - setText: txt0=language_Shop_Txt0「当前
//   拥有：」、noListTipsLb=language_Shop_
//   NotShop_Txt「当前没有任何商品」, 两者皮肤
//   visible=false 且旧从不打开 (空列表也不显
//   提示, 旧怪癖), 本层只赋值保持隐。
//   RuleTipsButton 皮肤 ruleId=17 旧不碰。
// - updateBanner (非 QQ): 仅 shopType=1 且
//   lastIndex=66666 时 bannerGrp 显+倒计时
//   (真实页签无 66666, 恒隐), 其余
//   bannerGrp.visible=false、scroller.top=0;
//   timeLabel 倒计时属定时器交互层不赋值,
//   bannerVisible 显形。QQ 版 ShopQQViewSkin/
//   openBlue 蓝钻跳转不复刻。
// - 商品列表 updateShopList: shopType 2/6 时
//   旧不 replaceAll (行会/战令商店在各自视图
//   渲染, ShopView 打开这两类列表保持旧值/
//   空, 旧怪癖照旧: 本层 items=[] 并
//   listGuarded 显形); 其余 getShopList
//   guildLevel 过滤+shopId 升序 (ShopStore.
//   visibleList)。Store 未加载或 type/页签与
//   当前选中不一致时 items=[] 并 stale 显形,
//   不拿别页数据冒充 (同 shop_panel 口径)。
// - ShopItemView.dataChanged (ShopItemViewSkin
//   224x143): numTxt/numLb 先重置 WHITE_COLOR
//   0xe5ddcf; shopSmallType=6 打宝页签:
//   numTxt 显套装名 (SuitConfig 首个含该
//   物品的 name「套装」换「套」)、numLb 隐
//   空串、双色 ORANGE 0x6e8246; 否则
//   buyLimitNum=0 双隐 (numTxt 文本不赋),
//   其余 numTxt「剩余次数：」
//   (language_Common_62) 双显, numLb=
//   buyLimitNum=-1 ? "" : 剩余数。buyBtn
//   (代码创建 x101/y85, Btn14Skin):
//   labelDisplay=overLength(price.count)、
//   iconDisplay=convertItemIcon(price).icon
//   (price.type=0 走 StdItems[price.id], 其余
//   NumericalIcon[price.type] 忽略 id);
//   countLb=overLength(shop.count);
//   goodsItem/shopItemNameLb=findItemIcon
//   (shop 同 convert 规则) 的 icon/name,
//   查无行 name=language_Tips83「配置错误」
//   (富文本色 0xff7700, 本层纯文本+色),
//   goodsItem 保持皮肤 11027 不赋值计数
//   missingGoods。配置行本身缺失时旧代码在
//   batchbuy=e3.batchbuy 处抛错 (此前 numTxt/
//   numLb 已赋、buyBtn/countLb 赋 false、
//   hot 未赋保持默认显 odd 态): 本层
//   missingConf 计数, num 标签照赋 (打宝页签
//   套装查找先抛错故不赋), buyBtn/countLb/
//   goodsItem 不赋值, hot 按默认显 odd 态
//   合成显形, 不冒充正常商品。
// - 热卖 hot (代码创建 x0/y0, ShopHotViewSkin
//   62x64): buySell=0 隐; 否则显, 显示值
//   max(10,buySell) (旧原地改 itemData, 本层
//   不改 Store 显示一致); %10==0 或 >=100
//   odd 态: >100 时 hotIon0 显 (101=
//   shop_rexiao/102=shop_xianshi/其余保持
//   皮肤 shop_rexiao)、oddNum/oddText 隐,
//   <=100 时 oddNum=shop_zhekou_<值/10>
//   (100 得 zhekou_10) 显、hotIon0 隐; 其余
//   dual 态 dualNum_0/1=shop_zhekou_<十位/
//   个位>, hotIon1/dualText 皮肤默认不碰。
//   合成只建当前态子节点 (同 includeIn)。
// - 货币栏 moneyPanel (代码创建, 每 costtype
//   一栏 x=189*i+200/y=574/173x29, icon 强制
//   36x36): setData 图标 type 1..4 按
//   NumericalIcon 行 id-1 取 iconArr
//   [icon_jinbi/icon_bangding/icon_yinliang/
//   icon_yuanbao] (用行 id 非 type, 旧怪癖),
//   其余 type 取行 icon 串, 缺行保持皮肤
//   icon_jinbi 计数; changeMoney 计数文本
//   千分位 zhuanhuan: type3 银两 (bindYuanBao)
//   /type4 元宝 (notBindYuanBao) 色
//   getMoneyColor 六档, type2 绑金
//   (bindCoin)/type10 行会贡献 (guildDevote=
//   AP_GUILD_CON)/type12 活跃 (activity=
//   AP_VALUE) 色 0xe5ddcf, 其余 type 旧不
//   setCount 保持皮肤「0」计数 moneyUnassigned
//   (如战令 type20); 无 propSet (money=null)
//   时全栏「0」。textFlow 富文本本层纯文本+
//   首色 (同 bag/guild 口径)。
// 副作用不复刻 (交互层): 旧 open 拉 12/1、
// 切页签重拉、商品点击购买/价格余额校验/
// 批量购买窗 ShopBatchBuyView、兑换按钮
// BagGoldChangeView、hover tips、蓝钻跳转;
// batchbuy/Maxbatchbuy/daylimit/isLimit 只
// runtimeData 透出。覆盖层只读赋值, 不改
// Store 不发包。
// 未核/不赋值: optTab 选中 down 态、页签
// 渠道服/openlimit 过滤、banner 倒计时、
// Scroller 滚动偏移、批量窗与购买交互。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数显形。
import { resolveSource } from "./exml.mjs";
import { bagMoneyText, bagMoneyColor }
  from "./bag_skin_data.mjs";

export const SHOP_TEXT = {
  txt0: "当前拥有：", // language_Shop_Txt0
  noListTips: "当前没有任何商品", // Shop_NotShop_Txt
  remaining: "剩余次数：", // language_Common_62
  configError: "配置错误", // language_Tips83
};
const WHITE = "0xe5ddcf"; // ClwSVR.WHITE_COLOR
const ORANGE = "0x6e8246"; // ClwSVR.ORANGE
const MONEY_ICONS = ["icon_jinbi", "icon_bangding",
  "icon_yinliang", "icon_yuanbao"];

// CommonUtils.overLength: <10万取整 / 折万 / 折亿
// (mail_skin_data mailCountText 同公式已核)
export function shopCountText(count) {
  const n = count ?? 0;
  if (n < 1e5) return `${Math.floor(n)}`;
  if (n > 1e8) return `${Math.floor((n / 1e8) * 10) / 10}亿`;
  return `${Math.floor((n / 1e4) * 10) / 10}万`;
}

// 热卖标记派生 (旧 ShopItemView.dataChanged +
// ShopHotView.setState/setOddNum/setDualNum)
export function shopHotViewState(buySell) {
  if (!buySell) return { visible: false, value: 0,
    state: "odd", iconVisible: false, iconSource: null,
    oddNumSource: null, oddNumVisible: false,
    dualSources: null };
  const value = buySell < 10 ? 10 : buySell;
  if (value % 10 === 0 || value >= 100) {
    if (value > 100) return { visible: true, value,
      state: "odd", iconVisible: true,
      iconSource: value === 102 ? "shop_xianshi"
        : "shop_rexiao", // 101 与其余保持皮肤图
      oddNumSource: null, oddNumVisible: false,
      dualSources: null };
    return { visible: true, value, state: "odd",
      iconVisible: false, iconSource: null,
      oddNumSource: `shop_zhekou_${value / 10}`,
      oddNumVisible: true, dualSources: null };
  }
  const s = String(value);
  return { visible: true, value, state: "dual",
    iconVisible: false, iconSource: null,
    oddNumSource: null, oddNumVisible: false,
    dualSources: [`shop_zhekou_${s[0]}`,
      `shop_zhekou_${s[1]}`] };
}

// 单商品赋值派生 (旧 ShopItemView.dataChanged)
function itemFor(entry, ctx) {
  const { tables, shopType, tab } = ctx;
  const view = tables?.shopView(
    shopType, tab, entry.shopId) ?? null;
  const base = {
    kind: "shopItem", shopId: entry.shopId,
    shopType, shopSmallType: tab,
    buyCountNum: entry.buyCountNum,
    buyLimitNum: entry.buyLimitNum,
    buySell: entry.buySell, isLimit: entry.isLimit,
    missingConf: !view, missingGoods: false,
    missingPriceIcon: false,
    name: SHOP_TEXT.configError,
    nameColor: "0xff7700",
    goodsIconSource: null, // null=保持皮肤 11027
    countText: null, // null=不赋值 (缺行抛错前)
    priceText: null, priceIconSource: null,
    batchbuy: !!view?.batchbuy,
    maxBatchBuy: view?.maxBatchBuy ?? null,
    daylimit: view?.daylimit ?? null,
    numTxtText: null, numTxtVisible: true,
    numLbText: "", numLbVisible: true,
    numColor: WHITE,
    hot: null,
  };
  // numTxt/numLb (打宝页签缺行时旧先抛错不赋)
  if (tab === 6) {
    if (view) {
      base.numTxtText = tables.suitNameForItem(
        view.goodsId);
      base.numTxtVisible = true;
      base.numLbVisible = false;
      base.numColor = ORANGE;
    } else {
      base.numTxtVisible = true; // 皮肤默认, 未赋值
      base.numLbVisible = true;
    }
  } else if (entry.buyLimitNum === 0) {
    base.numTxtVisible = false;
    base.numLbVisible = false;
  } else {
    base.numTxtText = SHOP_TEXT.remaining;
    base.numLbText = entry.buyLimitNum === -1 ? ""
      : `${entry.buyLimitNum - entry.buyCountNum}`;
  }
  if (!view) {
    // 旧抛错前 hot 未赋: 默认显 odd 态皮肤图
    base.hot = { visible: true, value: null,
      state: "odd", iconVisible: false,
      iconSource: null,
      oddNumSource: "shop_zhekou_1",
      oddNumVisible: true, dualSources: null,
      unassigned: true };
    return base;
  }
  base.priceText = shopCountText(view.priceCount);
  if (view.priceIcon != null) {
    base.priceIconSource = String(view.priceIcon);
  } else base.missingPriceIcon = true;
  base.countText = shopCountText(view.goodsCount);
  if (view.name != null && view.icon != null) {
    base.name = view.name;
    base.nameColor = null;
    base.goodsIconSource = String(view.icon);
  } else base.missingGoods = true;
  base.hot = shopHotViewState(entry.buySell);
  return base;
}

// 货币栏派生 (旧 showMoneyType + moneyPanel.
// setData + changeMoney)
function moneyPanelFor(cost, index, ctx) {
  const type = cost?.type ?? null;
  const row = type != null
    ? ctx.tables?.numericalIcon(type) ?? null : null;
  let iconSource = null; // null=保持皮肤 icon_jinbi
  if (row) {
    iconSource = type >= 1 && type < 5
      ? MONEY_ICONS[(row.id ?? 1) - 1] ?? null
      : row.icon != null ? String(row.icon) : null;
  }
  const money = ctx.money;
  let countText = "0", countColor = null,
    assigned = false;
  if (money) {
    const byType = {
      2: [money.bindCoin, WHITE],
      3: [money.bindYuanBao,
        bagMoneyColor(money.bindYuanBao)],
      4: [money.notBindYuanBao,
        bagMoneyColor(money.notBindYuanBao)],
      10: [money.guildDevote, WHITE],
      12: [money.activity, WHITE],
    }[type];
    if (byType && byType[0] != null) {
      countText = bagMoneyText(byType[0]);
      countColor = byType[1];
      assigned = true;
    }
  }
  return {
    kind: "moneyPanel", index, type,
    x: 189 * index + 200, y: 574, width: 173, height: 29,
    iconSource, missingConf: !row,
    countText, countColor, assigned,
  };
}

// store: ShopStore 形; tables: ConfigTables 形
// (shopNameRow/shopTagRows/shopView/
// numericalIcon/suitNameForItem); shopType 缺省
// Store 当前/1; tabIndex 缺省 null=open 首个
// 页签 (标题 shopname), 显式传入=切页签语义
// (标题行 title); money: {bindCoin,bindYuanBao,
// notBindYuanBao,guildDevote,activity} 或 null
// (无 propSet 分支); guildLevel 自己行会等级
// (getShopList 过滤, 缺省 0)。
export function shopSkinData({
  store = null, tables = null, shopType = null,
  tabIndex = null, money = null, guildLevel = 0,
} = {}) {
  const type = shopType ?? store?.shopType ?? 1;
  const nameRow = tables?.shopNameRow(type) ?? null;
  const tagRows = tables?.shopTagRows(type) ?? [];
  const tabIdx = tabIndex != null
    && Number.isInteger(tabIndex)
    && tabIndex >= 0 && tabIndex < tagRows.length
    ? tabIndex : 0;
  const tabRow = tagRows[tabIdx] ?? null;
  const tab = tabRow?.Tabshop ?? null;
  const titleFromTab = tabIndex != null;
  const title = titleFromTab
    ? tabRow?.title ?? "" : nameRow?.shopname ?? "";
  const tabs = tagRows.map((row, i) => ({
    kind: "shopTab", index: i, Tabshop: row.Tabshop,
    name: row.name ?? "", selected: i === tabIdx,
  }));
  const loaded = !!store?.loaded;
  const stale = loaded && (store.shopType !== type
    || store.shopSmallType !== tab);
  const listGuarded = type === 2 || type === 6;
  const entries = loaded && !stale && !listGuarded
    ? store.visibleList(guildLevel) : [];
  const ctx = { tables, shopType: type, tab };
  const items = entries.map((e) => itemFor(e, ctx));
  const moneyPanels = (nameRow?.costtype ?? []).map(
    (cost, i) => moneyPanelFor(cost, i, { tables, money }));
  return {
    title, titleFromTab,
    titleUndefined: titleFromTab && tabRow != null
      && tabRow.title == null,
    shopType: type, shopName: nameRow?.shopname ?? null,
    tabIndex: tabIdx, tab, tabRow: tabRow ? {
      Tabshop: tabRow.Tabshop, name: tabRow.name ?? null,
      title: tabRow.title ?? null,
      sctype: tabRow.sctype ?? 0,
      dealtype: tabRow.dealtype ?? "",
    } : null,
    tabs, tabFilterUnknown: tagRows.length > 0,
    exchangeVisible: tabRow ? !!tabRow.sctype : null,
    exchangeLabel: tabRow ? tabRow.dealtype ?? "" : null,
    bannerVisible: type === 1 && tab === 66666,
    loaded, stale, listGuarded,
    items, itemCount: items.length,
    moneyPanels, moneyAssigned: !!money,
    missingConf: items.filter((i) => i.missingConf).length,
    missingGoods: items.filter(
      (i) => i.missingGoods).length,
    missingPriceIcon: items.filter(
      (i) => i.missingPriceIcon).length,
    hotVisible: items.filter((i) => i.hot.visible).length,
    moneyUnassigned: moneyPanels.filter(
      (p) => !p.assigned).length,
    moneyMissingConf: moneyPanels.filter(
      (p) => p.missingConf).length,
    ruleId: 17,
  };
}

// 给 buildDrawList 的 listItemsFor: TabBar#optTab
// 喂页签行, List#gList 喂商品项。
export function shopListItemsFor(data) {
  return (info) => {
    if (info.tag === "TabBar"
        && (info.attrs?.id === "optTab"
          || info.itemRendererSkinName
            === "TradeLineTabSkin")) {
      return (data?.tabs ?? []).map((d) => ({ data: d }));
    }
    if (info.tag === "List"
        && (info.attrs?.id === "gList"
          || info.itemRendererSkinName
            === "ShopItemViewSkin")) {
      return (data?.items ?? []).map((d) => ({ data: d }));
    }
    return null;
  };
}

// 把数据赋值到绘制清单 (原地改 label/image/
// visible 并加 runtimeData 标注, hot/buyBtn/
// moneyPanel 合成项追加), 最后按父链重算
// effectiveVisible。重复 apply 同一清单会重复
// 合成, 调用方每轮 buildDrawList 后只 apply
// 一次 (同既有层口径)。
export function applyShopSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    tabItems: 0, shopItems: 0, hotItems: 0,
    buyBtnItems: 0, moneyPanels: 0, synthImages: 0,
    missingConf: data.missingConf ?? 0,
    missingGoods: data.missingGoods ?? 0,
    missingPriceIcon: data.missingPriceIcon ?? 0,
    hotVisible: data.hotVisible ?? 0,
    moneyUnassigned: data.moneyUnassigned ?? 0,
    moneyMissingConf: data.moneyMissingConf ?? 0,
    sourceHit: 0, sourceMissing: 0, hostMissing: [],
    titleAssigned: false, title: data.title,
    exchangeVisible: data.exchangeVisible,
    bannerVisible: data.bannerVisible,
    stale: data.stale, listGuarded: data.listGuarded,
  };
  const byId = (id) => list.items.find((i) => i.id === id) ?? null;
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id && (i.path.startsWith(`${host.path}@`)
      || i.path.startsWith(`${host.path}/`))) ?? null;
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label) item.label = { ...item.label, text };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = { ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const imageOf = (source) => {
    if (resIndex) {
      const resolved = resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "") stats.sourceMissing++;
      return { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    }
    return { source, resolved: null, missing: null,
      sourceEmpty: source === "" };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    item.image = imageOf(source);
    item.runtimeData = { ...(item.runtimeData ?? {}), source };
  };

  // 标题 dragDropUI.setTitle (txt_name 默认可见)
  const frame = byId("dragDropUI");
  if (!frame) stats.hostMissing.push("dragDropUI");
  else {
    frame.runtimeData = { ...(frame.runtimeData ?? {}),
      title: data.title, shopType: data.shopType,
      tab: data.tab, stale: data.stale,
      listGuarded: data.listGuarded };
    const txtName = childOf(frame, "txt_name");
    if (!txtName) stats.hostMissing.push("dragDropUI/txt_name");
    else {
      setLabel(txtName, data.title);
      stats.titleAssigned = true;
    }
  }
  // setText 两处 (皮肤隐, 旧从不打开)
  const txt0 = byId("txt0");
  if (!txt0) stats.hostMissing.push("txt0");
  else { setLabel(txt0, SHOP_TEXT.txt0);
    setVisible(txt0, false); }
  const noTips = byId("noListTipsLb");
  if (!noTips) stats.hostMissing.push("noListTipsLb");
  else { setLabel(noTips, SHOP_TEXT.noListTips);
    setVisible(noTips, false); }
  // banner (恒隐, 66666 页签才显+倒计时未赋值)
  const banner = byId("bannerGrp");
  if (!banner) stats.hostMissing.push("bannerGrp");
  else setVisible(banner, data.bannerVisible,
    { bannerVisible: data.bannerVisible });
  const rule = list.items.find(
    (i) => i.tag === "RuleTipsButton") ?? null;
  if (rule) rule.runtimeData = { ...(rule.runtimeData ?? {}),
    ruleId: data.ruleId };
  // 兑换按钮 (sctype/dealtype)
  const exchange = byId("btnExchangeMoney");
  if (!exchange) stats.hostMissing.push("btnExchangeMoney");
  else if (data.exchangeVisible != null) {
    setVisible(exchange, data.exchangeVisible,
      { sctype: data.tabRow?.sctype ?? null });
    exchange.button = { ...(exchange.button ?? {}),
      label: data.exchangeLabel };
    const display = childOf(exchange, "labelDisplay");
    if (display) setLabel(display, data.exchangeLabel);
  }

  const synth = [];
  const mkImage = (parentPath, host, field, source,
      visible, x, y, w, h, extra = {}) => {
    stats.synthImages++;
    return {
      path: `${parentPath}/${field}`, id: field,
      ns: host.ns, tag: "Image", depth: host.depth + 1,
      rect: { x, y, width: w, height: h },
      visible, effectiveVisible: visible,
      sizeKnown: false, layoutPlaced: false, measured: null,
      renderable: true, attrs: {}, stateAttrs: {},
      bindings: [], clip: host.clip ?? null,
      transform: { scaleX: null, scaleY: null,
        rotation: null, alpha: null },
      image: imageOf(source),
      runtimeData: { source, ...extra },
    };
  };
  const mkLabel = (parentPath, host, field, text,
      visible, x, y, w, h, size, color, extra = {}) => ({
    path: `${parentPath}/${field}`, id: field,
    ns: host.ns, tag: "Label", depth: host.depth + 1,
    rect: { x, y, width: w, height: h },
    visible, effectiveVisible: visible,
    sizeKnown: false, layoutPlaced: false, measured: null,
    renderable: true, attrs: {}, stateAttrs: {},
    bindings: [], clip: host.clip ?? null,
    transform: { scaleX: null, scaleY: null,
      rotation: null, alpha: null },
    label: { text, size, textColor: color, stroke: 2,
      strokeColor: "0x000000",
      fontFamily: "Microsoft YaHei", textAlign: "left",
      verticalAlign: null, bold: false, italic: false,
      lineSpacing: 0, wordWrap: false, measured: null },
    runtimeData: { text, ...extra },
  });
  const mkGroup = (parentPath, host, field, visible,
      x, y, w, h, extra = {}) => ({
    path: `${parentPath}/${field}`, id: field,
    ns: host.ns, tag: "Group", depth: host.depth + 1,
    rect: { x, y, width: w, height: h },
    visible, effectiveVisible: visible,
    sizeKnown: false, layoutPlaced: false, measured: null,
    renderable: false, attrs: {}, stateAttrs: {},
    bindings: [], clip: host.clip ?? null,
    transform: { scaleX: null, scaleY: null,
      rotation: null, alpha: null },
    runtimeData: { ...extra },
  });

  // 展开项: 页签 label=data.name / 商品赋值
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "shopTab") {
      stats.tabItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        selected: d.selected, Tabshop: d.Tabshop };
      const label = childOf(r, "label");
      if (!label) stats.hostMissing.push("tab/label");
      else setLabel(label, d.name);
      continue;
    }
    if (d.kind !== "shopItem") continue;
    stats.shopItems++;
    r.runtimeData = { ...(r.runtimeData ?? {}),
      shopId: d.shopId, batchbuy: d.batchbuy,
      maxBatchBuy: d.maxBatchBuy, daylimit: d.daylimit,
      isLimit: d.isLimit, missingConf: d.missingConf };
    const nameLb = childOf(r, "shopItemNameLb");
    if (!nameLb) stats.hostMissing.push("item/shopItemNameLb");
    else {
      setLabel(nameLb, d.name,
        d.nameColor ? { textColor: d.nameColor } : {});
      if (nameLb.label && d.nameColor) {
        nameLb.label = { ...nameLb.label,
          textColor: d.nameColor };
      }
    }
    for (const [id, text, visible] of [
      ["numTxt", d.numTxtText, d.numTxtVisible],
      ["numLb", d.numLbText, d.numLbVisible],
    ]) {
      const node = childOf(r, id);
      if (!node) { stats.hostMissing.push(`item/${id}`);
        continue; }
      if (text != null) setLabel(node, text,
        { textColor: d.numColor });
      if (node.label) node.label = { ...node.label,
        textColor: d.numColor };
      setVisible(node, visible);
    }
    if (d.goodsIconSource != null) {
      const goods = childOf(r, "goodsItem");
      if (!goods) stats.hostMissing.push("item/goodsItem");
      else setImage(goods, d.goodsIconSource);
    }
    if (d.countText != null) {
      const count = childOf(r, "countLb");
      if (!count) stats.hostMissing.push("item/countLb");
      else setLabel(count, d.countText);
    }
    // hot 合成 (ShopHotViewSkin 当前态子节点)
    stats.hotItems++;
    const hot = d.hot;
    const hotPath = `${r.path}/ShopHotView`;
    synth.push(mkGroup(r.path, r, "ShopHotView",
      hot.visible, r.rect.x, r.rect.y, 62, 64,
      { synthetic: "ShopHotView", shopId: d.shopId,
        state: hot.state, value: hot.value,
        unassigned: !!hot.unassigned }));
    const hx = r.rect.x, hy = r.rect.y;
    const hotExtra = { synthetic: "ShopHotView",
      shopId: d.shopId };
    synth.push(mkImage(hotPath, r, "shop_jiaobiao",
      "shop_jiaobiao", true, hx, hy, 62, 64, hotExtra));
    if (hot.state === "odd") {
      synth.push(mkImage(hotPath, r, "hotIon0",
        hot.iconSource ?? "shop_rexiao", hot.iconVisible,
        hx + 1, hy, 40, 40, hotExtra));
      synth.push(mkImage(hotPath, r, "oddNum",
        hot.oddNumSource ?? "shop_zhekou_1",
        hot.oddNumVisible, hx + 1, hy - 1, 30, 30,
        hotExtra));
      synth.push(mkImage(hotPath, r, "oddText",
        "shop_zhekou_bg", hot.oddNumVisible,
        hx + 3, hy - 2, 30, 30, hotExtra));
    } else {
      synth.push(mkImage(hotPath, r, "hotIon1",
        "shop_rexiao", false, hx + 1, hy, 40, 40,
        hotExtra));
      synth.push(mkImage(hotPath, r, "dualNum_0",
        hot.dualSources[0], true, hx - 2, hy + 2,
        30, 30, hotExtra));
      synth.push(mkImage(hotPath, r, "dualNum_1",
        hot.dualSources[1], true, hx + 5, hy - 5,
        30, 30, hotExtra));
      synth.push(mkImage(hotPath, r, "dualText",
        "shop_zhekou_bg", true, hx + 5, hy - 5,
        30, 30, hotExtra));
    }
    // buyBtn 合成 (Btn14Skin: 底图/label/icon)
    stats.buyBtnItems++;
    const btnPath = `${r.path}/ShopBuyBtnView`;
    const bx = r.rect.x + 101, by = r.rect.y + 85;
    synth.push(mkGroup(r.path, r, "ShopBuyBtnView",
      true, bx, by, 93, 41,
      { synthetic: "ShopBuyBtnView", shopId: d.shopId }));
    synth.push(mkImage(btnPath, r, "btnBg",
      "common_json.btn_0", true, bx, by, 93, 41,
      { synthetic: "ShopBuyBtnView", shopId: d.shopId }));
    if (d.priceText != null) {
      synth.push(mkLabel(btnPath, r, "labelDisplay",
        d.priceText, true, bx + 32, by + 10, 58, 20,
        20, "0xf0c896",
        { synthetic: "ShopBuyBtnView", shopId: d.shopId }));
    }
    synth.push(mkImage(btnPath, r, "iconDisplay",
      d.priceIconSource ?? "itemIcon_json.13123", true,
      bx + 5.32, by + 2.99, 36, 36,
      { synthetic: "ShopBuyBtnView", shopId: d.shopId,
        scale: 0.5 }));
  }

  // 货币栏合成 (moneyPanelSkin 子节点, win 子级)
  const win = byId("win") ?? frame;
  if (win && data.moneyPanels.length) {
    for (const p of data.moneyPanels) {
      stats.moneyPanels++;
      const path = `${win.path}/moneyPanel[${p.index}]`;
      synth.push(mkGroup(win.path, win,
        `moneyPanel[${p.index}]`, true,
        p.x, p.y, p.width, p.height,
        { synthetic: "moneyPanel", type: p.type,
          assigned: p.assigned }));
      synth.push(mkImage(path, win, "moneyBg", "9s_bg_2",
        true, p.x, p.y, p.width, p.height,
        { synthetic: "moneyPanel", type: p.type,
          scale9Grid: "3,3,24,24" }));
      synth.push(mkImage(path, win, "icon",
        p.iconSource ?? "icon_jinbi", true,
        p.x, p.y - 3.5, 36, 36,
        { synthetic: "moneyPanel", type: p.type }));
      synth.push(mkLabel(path, win, "count", p.countText,
        true, p.x + p.width - 86, p.y + 4.5, 80, 20,
        20, p.countColor ?? "0xe5ddcf",
        { synthetic: "moneyPanel", type: p.type,
          textColor: p.countColor }));
    }
  } else if (data.moneyPanels.length) {
    stats.hostMissing.push("win");
  }
  list.items.push(...synth);

  // 按父链重算 effectiveVisible (清单为 DFS 序;
  // 合成项 path 父链到项/win)
  const byPath = new Map(list.items.map((i) => [i.path, i]));
  const parentPathOf = (path) => {
    let p = path;
    while (p.includes("/")) {
      p = p.slice(0, p.lastIndexOf("/"));
      if (byPath.has(p)) return p;
      const at = p.lastIndexOf("@");
      if (at > p.lastIndexOf("/")) {
        const host = p.slice(0, at);
        if (byPath.has(host)) return host;
        p = host;
      }
    }
    return null;
  };
  for (const item of list.items) {
    const parentPath = parentPathOf(item.path);
    const parent = parentPath ? byPath.get(parentPath) : null;
    item.effectiveVisible = (parent
      ? parent.effectiveVisible : true) && item.visible;
  }
  return stats;
}

// 覆盖层重建签名: 只含影响绘制的数据面。
export function shopSkinSignature(data) {
  if (!data) return "none";
  return JSON.stringify({
    title: data.title, shopType: data.shopType,
    tabIndex: data.tabIndex, tab: data.tab,
    tabs: data.tabs.map((t) => [t.Tabshop, t.name,
      t.selected]),
    exchangeVisible: data.exchangeVisible,
    exchangeLabel: data.exchangeLabel,
    bannerVisible: data.bannerVisible,
    loaded: data.loaded, stale: data.stale,
    listGuarded: data.listGuarded,
    items: data.items.map((i) => [i.shopId,
      i.buyCountNum, i.buyLimitNum, i.buySell,
      i.name, i.goodsIconSource, i.countText,
      i.priceText, i.priceIconSource, i.numTxtText,
      i.numTxtVisible, i.numLbText, i.numLbVisible,
      i.numColor, i.hot.visible, i.hot.state,
      i.hot.value]),
    moneyPanels: data.moneyPanels.map((p) => [p.type,
      p.iconSource, p.countText, p.countColor]),
  });
}
