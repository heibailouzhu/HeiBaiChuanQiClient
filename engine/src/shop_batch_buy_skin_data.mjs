// shop 目录剩余两皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百五十步):
// ShopBatchBuySkin + ShopTarBtnItemSkin
// (web/shop 目录剩余两皮肤, 本步后 shop
// 目录收官; 本体批量购买窗 + 商店页签
// 皮肤, 非外部渠道。ShopQQViewSkin 此前
// 已登记不复刻蓝钻跳转, 不在本步)。
// 盘点: EXML 共 615, 类名未在现有
// src/tools/slice/test/README 提及者
// 本步前 217 (含 allPlatformFuli 渠道 64
// 只登记不推进, 提及法高估剩余), 本步后
// 215 (shop 未提及 2 -> 0, 目录收官)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=\
// EXML skinName/itemRendererSkinName 精确
// 引用, 不含自身 class; JS 皮肤名精确词次):
// - ShopBatchBuySkin (478x346, 宿主
//   app.ShopBatchBuyView extends gIRYTi,
//   EXML 引用 0, JS 皮肤名 1/宿主类名 10):
//   dragDropUI UIViewFrame ViewBgWin5Skin、
//   itemData ItemBase ItemBaseSkin、itemName
//   空 23 粗体色0xe5ddcf、scroller 411x71
//   内 itemDesc 空 19 色0x3895fd、btnLessLess/
//   btnLess/btnAdd/btnAddadd Btn0Skin 图标
//   com_jianjian/com_jian/com_jia/com_jiajia
//   label 恒皮肤「Button」(宿主从不赋值)、
//   btnBuy「购  买」/btnCannel「取  消」
//   内联 Skin tips_btn、「总价:」「单价:」
//   静态文、lbCount/lbPrice 空、icon_item/
//   icon_Itemprite 默认 source 13123
//   scale0.7、lbNum EditableText 空
//   restrict 0-9。构造 itemID=0/currentNum=1
//   (两字段全类再未用)/shopId=0/maxNum=1/
//   shopType=0/shopSmallType=0/limitNum=0,
//   name=ShopBatchBuyView, OPENVIEW_CENTER,
//   reg yCIt.CtcxUT。
// - ShopTarBtnItemSkin (140x63, states
//   down,up): select 图 shop_yeqian_1
//   includeIn=up、selected 图 shop_yeqian_2
//   includeIn=down、labelDisplay 空 24
//   色0xf0c896。EXML 引用 0、JS 皮肤名 0,
//   无宿主类引用, 疑似孤儿皮肤照录:
//   本层只按 selected 标注 up/down 态,
//   labelDisplay 无宿主赋值恒皮肤空文
//   (显式传 label 才按 Button 皮肤约定
//   赋值并 pending orphanHost 显形,
//   不编造调用方)。
// ShopBatchBuyView 逻辑:
// - initUI: 父类 initUI + dragDropUI.
//   setCurrentState("default5") +
//   setParent(this)。
// - open(...args): args[0] 真才整段赋
//   shopId/shopType/shopSmallType/limitNum
//   =args[0..3] (无参/假值重开残留旧四
//   字段照录); MouseScroller.bind(scroller)、
//   lbNum CHANGE/FOCUS_OUT 两监听、六钮
//   vKruVZ onClick (每次 open 重绑照录),
//   末尾 initViewData()。
// - initViewData: e=findShopCnf(shopId,
//   shopType, shopSmallType) 即
//   ShopConfig[shopType][shopSmallType]
//   [shopId] (中间层缺失 findShopCnf 内
//   即抛); 紧接着 i=e.shop.id 在 if(e)
//   判空之前, 配置行缺失/e.shop 缺失
//   首行抛错, maxNum/lbNum/全部部件
//   不赋旧值残留照录 (if(e) 为死判空)。
//   maxNum=limitNum>-1?limitNum:
//   e.Maxbatchbuy (调用方限购剩余
//   numLb 空传 -1 走 Maxbatchbuy, 有值
//   传剩余数; 构造默认 limitNum=0 时
//   无参首开 maxNum=0 照录), lbNum="1"
//   (恒重置 1, 不看 maxNum)。
//   itemData.data=e.shop (ItemBase 派生
//   见下); icon_Itemprite/icon_item 同赋
//   convertItemIcon(e.price).icon+""
//   (price.type=0 查 StdItems[price.id],
//   其余 NumericalIcon[price.type] 忽略
//   id; 行/icon 缺失在此抛, itemData
//   已赋、lbPrice 起全不赋照录);
//   lbPrice=e.price.count+"", lbCount=
//   e.price.count*Number(lbNum)+"";
//   s=sztgR(e.shop.type, e.shop.id):
//   本人不存在 sztgR 返 ""、type0 查
//   StdItems 返 [name,icon,desc,
//   showQuality]、其余 NumericalIcon
//   返 [name,icon,description], 查无
//   返 undefined; itemName=s?s[0]:"",
//   itemDesc=s?s[2]:""。
//   末段 e.shop.type=0 且 id!=0 且
//   StdItems[id] 真才覆盖 textFlow:
//   itemName=qYVI("|C:"+GOODS_COLOR
//   [showQuality]+"&T:"+name+"|")
//   (showQuality 越界色 undefined 照拼),
//   itemDesc=qYVI(desc); type 非 0/
//   id=0/行缺失保留 sztgR 平文照录。
// - textChange/textFocusOut: 只
//   updateMoneyCount, 不钳制不校验:
//   lbCount=Number(lbPrice.text)*
//   Number(lbNum.text)+"" (手输超
//   maxNum/0/空串照算, 空串 Number=0)。
// - onClick: btnAdd add(1)/btnAddadd
//   add(10)/btnLess sub(1)/btnLessLess
//   sub(10)/btnBuy onBuy/btnCannel
//   mAYZL.close(this); 其它不动。
//   add: lbNum=min(Number(lbNum)+n,
//   maxNum) 后 updateMoneyCount (lbNum
//   已超 maxNum 时 add 反而降回
//   maxNum, maxNum=0 时变 "0" 照录);
//   sub: lbNum=max(Number(lbNum)-n,1)。
// - onBuy: sendBuyShop(shopType,
//   shopSmallType, shopId, ShopMgr.
//   npcCog, Number(lbNum.text)) 发包
//   只透出 (12/2, writeByte 三参+
//   writeNumber npc+writeInt 数量),
//   不关窗不校验数量/余额 (购买回包
//   i>0 时 ShopView/ActivityWar 等
//   调用方才 close 本窗)。
// - close: 父类 close + $onClose +
//   dragDropUI.destroy() 且置 null +
//   lbNum 两监听 remove + 六钮 fEHj
//   解绑 + MouseScroller.unbind, 只
//   透出; 不重置 shopId/maxNum/lbNum/
//   旧名旧价, 重开残留显形照录
//   (dragDropUI 置 null 后 initUI
//   再跑是否抛未核 pending)。
// - 内层 ItemBase.dataChanged (data=
//   e.shop {type,id,count}): 先隐
//   bestEquip/starLabel/imgNuBg+
//   removeEff; type=0 查 StdItems[id]
//   行真才 itemBg=quality_+showQuality
//   (缺省 0)/itemIcon=icon+""/itemCount=
//   count>1?overLength(count):""/
//   imgNuBg=iseffect?yan_+iseffect:""
//   且 visible=!!iseffect, itemEff 真
//   另播特效 pending; 行缺失全残留
//   皮肤默认; type 非 0 走 sztgR(type)
//   (id 省略默认 0): 真才 quality_0/
//   icon=s[1]/count 同上, 本人不存在
//   返 "" 假值全残留照录。
// 调用方: ShopItemView (batchbuy 真才
// open(shopId, shopType, shopSmallType,
// 剩余), 剩余 0 提示 language_Shop_
// Limit_Txt 不开窗, numLb 空传 -1)、
// 行会商店项 (type2,small1)、战令商店
// 项 (type6,small1) 同形; 购买回包
// 处理关窗见上。
// 现行真实配置 (config.xml 本地核对,
// 不入仓; check 注入真实表): ShopConfig
// 共 199 行 (type 1/2/3/4/6), batchbuy
// 真 143 行, Maxbatchbuy 分布 1 共 93/
// 99 共 21/999 共 29。check 样本取
// 真实 batchbuy 行 open (limitNum=-1)。
// 发包/绑定/开闭只透出, 不连服务器。
// 未核清: vKruVZ/fEHj/$onClose/
// MouseScroller 封装细节、qYVI 与
// ruleRichSegments 差异、dragDropUI
// destroy 后 initUI 重跑、ItemBaseSkin
// 展开细节、ShopTarBtnItemSkin 历史
// 宿主、overLength 大数格式。
import { resolveSource } from "./exml.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

// ClwSVR.GOODS_COLOR
export const SHOP_BATCH_GOODS_COLOR = [
  15064527, 2682369, 26367, 16718530, 16742144, 15007744,
];

// 合成样本配置 (结构仿真实表, 非真实
// 配置; 真实表只在 check 本地注入)
export const SHOP_BATCH_SAMPLE_CONFIG = {
  1: { 1: {
    11: { shop: { type: 0, id: 9001, count: 1 },
      price: { type: 4, id: 4, count: 88 },
      batchbuy: 1, Maxbatchbuy: 99 },
    12: { shop: { type: 2, id: 2, count: 5000 },
      price: { type: 3, id: 3, count: 50 },
      batchbuy: 1, Maxbatchbuy: 999 },
    13: { shop: { type: 0, id: 0, count: 1 },
      price: { type: 0, id: 9002, count: 2 },
      batchbuy: 1, Maxbatchbuy: 10 },
  } },
};
export const SHOP_BATCH_SAMPLE_STD_ITEMS = {
  9001: { name: "合成批量丹", icon: 12001,
    desc: "合成批量说明", showQuality: 2 },
  9002: { name: "合成价格物", icon: 12002,
    desc: "合成价格说明", showQuality: 1 },
};
export const SHOP_BATCH_SAMPLE_NUMERICAL_ICON = {
  2: { name: "合成绑金", icon: 13124,
    description: "合成绑金说明" },
  3: { name: "合成银两", icon: 13123,
    description: "合成银两说明" },
  4: { name: "合成元宝", icon: 13125,
    description: "合成元宝说明" },
};

export const SHOP_BATCH_BUY_SKINS = {
  ShopBatchBuySkin: S(478, 346,
    "app.ShopBatchBuyView", 0, 1, {
      dragDropUI: P(),
      itemData: P(),
      itemName: P(null, ""),
      scroller: P(),
      itemDesc: P(null, ""),
      btnLessLess: P(null, "Button"),
      btnLess: P(null, "Button"),
      btnAdd: P(null, "Button"),
      btnAddadd: P(null, "Button"),
      btnBuy: P(null, "购  买"),
      btnCannel: P(null, "取  消"),
      lbCount: P(null, ""),
      lbPrice: P(null, ""),
      icon_item: P("13123"),
      icon_Itemprite: P("13123"),
      lbNum: P(null, ""),
    }),
  ShopTarBtnItemSkin: S(140, 63,
    null, 0, 0, {
      select: P("shop_yeqian_1"),
      selected: P("shop_yeqian_2"),
      labelDisplay: P(null, ""),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(SHOP_BATCH_BUY_SKINS))
  WANT[name] = Object.keys(meta.parts);

const ctxOf = (params) => ({
  shopConfig: params.shopConfig === undefined
    ? SHOP_BATCH_SAMPLE_CONFIG : params.shopConfig,
  stdItems: params.stdItems === undefined
    ? SHOP_BATCH_SAMPLE_STD_ITEMS : params.stdItems,
  numericalIcon: params.numericalIcon === undefined
    ? SHOP_BATCH_SAMPLE_NUMERICAL_ICON
    : params.numericalIcon,
  hasPayer: params.hasPayer !== false,
});

// CommonUtils.overLength 同 shop_skin_data 口径
function overLength(count) {
  const n = count ?? 0;
  if (n < 1e5) return `${Math.floor(n)}`;
  if (n > 1e8) return `${Math.floor((n / 1e8) * 10) / 10}亿`;
  return `${Math.floor((n / 1e4) * 10) / 10}万`;
}

// ShopConfData.convertItemIcon
function convertItemIcon(entry, ctx) {
  if (0 == entry.type) return ctx.stdItems?.[entry.id];
  return ctx.numericalIcon?.[entry.type];
}

// ZAJw.sztgR(type, id=0)
function sztgR(type, id, ctx) {
  if (!ctx.hasPayer) return "";
  if (0 == type) {
    const s = ctx.stdItems?.[id];
    if (s) return [s.name, s.icon, s.desc, s.showQuality];
  } else {
    const a = ctx.numericalIcon?.[type];
    if (a) return [a.name, a.icon, a.description];
  }
  return undefined;
}

// ItemBase 单格派生 (残留为皮肤默认)
function itemBaseView(entry, ctx, pend) {
  const v = {
    kind: "shopBatchItemBase", entry: entry ?? null,
    itemBgSource: "quality_1",
    itemIconSource: "11000",
    itemCountText: "30",
    imgNuBgSource: "yan_1",
    imgNuBgVisible: false,
    bestEquipVisible: false,
    starLabelVisible: false,
    stdMissing: false, pending: null,
  };
  if (!entry || typeof entry !== "object") return v;
  if (0 == entry.type) {
    const row = ctx.stdItems?.[entry.id] ?? null;
    if (!row) { v.stdMissing = true; return v; }
    v.itemBgSource = "quality_" + (row.showQuality ?? 0);
    v.itemIconSource = `${row.icon}`;
    v.itemCountText = entry.count > 1
      ? overLength(entry.count) : "";
    v.imgNuBgSource = row.iseffect
      ? `yan_${row.iseffect}` : "";
    v.imgNuBgVisible = !!row.iseffect;
    if (row.itemEff) {
      v.pending = "itemEff";
      pend("itemEff");
    }
  } else {
    const s = sztgR(entry.type, 0, ctx);
    if (s) {
      v.itemBgSource = "quality_0";
      v.itemIconSource = `${s[1]}`;
      v.itemCountText = entry.count > 1
        ? overLength(entry.count) : "";
    }
  }
  return v;
}

export function shopBatchBuySkinData({
  skin = "ShopBatchBuySkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = SHOP_BATCH_BUY_SKINS[skin]
    ?? SHOP_BATCH_BUY_SKINS.ShopBatchBuySkin;
  const isTar = skin === "ShopTarBtnItemSkin";
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true, drawState: isTar ? "up" : null,
    closed: false,
    itemID: 0, currentNum: 1,
    shopId: 0, maxNum: 1, shopType: 0,
    shopSmallType: 0, limitNum: 0,
    itemView: null, bindCount: 0,
    dragDropDestroyed: false,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        textFlow: null };
  }
  st.skinName = skin;
  st.host = host ?? meta.host;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id)) st.assigned.push(id);
  };
  const eff = (s) => st.effects.push(s);
  const part = (id) =>
    (hosts[id] ?? true) && st.parts[id]
      ? st.parts[id] : null;
  const setPart = (id, patch) => {
    const p = part(id);
    if (p) { Object.assign(p, patch); mark(id); }
    return p;
  };
  const ctx = ctxOf(params);
  const throwAt = (stage) => {
    st.threw = true;
    st.throwStage = stage;
  };

  const updateMoneyCount = () => {
    const price = Number(st.parts.lbPrice?.text);
    const num = Number(st.parts.lbNum?.text);
    setPart("lbCount", { text: `${price * num}` });
  };

  const initViewData = () => {
    // findShopCnf: ShopConfig[shopType]
    // [shopSmallType][shopId]
    const byType = ctx.shopConfig?.[st.shopType];
    if (byType == null) {
      throwAt("findShopCnf:ShopConfig[shopType]");
      return;
    }
    const bySmall = byType[st.shopSmallType];
    const e = bySmall && bySmall[st.shopId];
    if (!e || !e.shop) {
      // i=e.shop.id 在 if(e) 之前抛
      throwAt("initViewData:e.shop.id");
      return;
    }
    const i = e.shop.id;
    st.maxNum = st.limitNum > -1
      ? st.limitNum : e.Maxbatchbuy;
    setPart("lbNum", { text: "1" });
    st.itemView = itemBaseView(e.shop, ctx, pend);
    setPart("itemData", {});
    const priceIcon = e.price
      ? convertItemIcon(e.price, ctx) : undefined;
    if (!priceIcon || priceIcon.icon == null) {
      throwAt("convertItemIcon(price).icon");
      return;
    }
    setPart("icon_Itemprite",
      { source: `${priceIcon.icon}` });
    setPart("icon_item",
      { source: `${priceIcon.icon}` });
    setPart("lbPrice", { text: `${e.price.count}` });
    setPart("lbCount", {
      text: `${e.price.count
        * Number(st.parts.lbNum?.text)}` });
    const s = sztgR(e.shop.type, e.shop.id, ctx);
    setPart("itemName",
      { text: s ? s[0] : "", textFlow: null });
    setPart("itemDesc",
      { text: s ? s[2] : "", textFlow: null });
    if (e.shop && 0 == e.shop.type && 0 != i) {
      const row = ctx.stdItems?.[i];
      if (row) {
        const color =
          SHOP_BATCH_GOODS_COLOR[row.showQuality];
        const nameFlow =
          `|C:${color}&T:${row.name}|`;
        setPart("itemName", {
          text: ruleRichSegments(nameFlow).text,
          textFlow: nameFlow });
        setPart("itemDesc", {
          text: ruleRichSegments(row.desc).text,
          textFlow: row.desc ?? null });
      }
    }
  };

  const add = (n) => {
    const v = Math.min(
      Number(st.parts.lbNum?.text) + n, st.maxNum);
    setPart("lbNum", { text: `${v}` });
    updateMoneyCount();
  };
  const sub = (n) => {
    const v = Math.max(
      Number(st.parts.lbNum?.text) - n, 1);
    setPart("lbNum", { text: `${v}` });
    updateMoneyCount();
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
    if (isTar) pend("orphanHost");
  } else if (isTar) {
    // 孤儿皮肤: 只标态, 不编造宿主赋值
    st.branch = "ShopTarBtnItemSkin.orphan";
    pend("orphanHost");
    if (params.selected != null)
      st.drawState = params.selected ? "down" : "up";
    if (params.label != null)
      setPart("labelDisplay", { text: `${params.label}` });
    setPart("select",
      { visible: st.drawState === "up" });
    setPart("selected",
      { visible: st.drawState === "down" });
  } else if (event === "initUI") {
    st.branch = "ShopBatchBuyView.initUI";
    if (st.dragDropDestroyed) pend("dragDropUIReinit");
    setPart("dragDropUI", {});
    eff("dragDropUI.setCurrentState(default5)透出");
    eff("dragDropUI.setParent(this)透出");
  } else if (event === "open") {
    st.branch = "ShopBatchBuyView.open";
    st.closed = false;
    const args = params.args
      ?? [params.shopId, params.shopType,
        params.shopSmallType, params.limitNum];
    if (args[0]) {
      st.shopId = args[0];
      st.shopType = args[1];
      st.shopSmallType = args[2];
      st.limitNum = args[3];
    }
    st.bindCount++;
    eff("MouseScroller.bind(scroller)透出");
    eff("bind:lbNum CHANGE/FOCUS_OUT透出");
    eff("bind:btnAdd,btnAddadd,btnBuy,btnCannel,btnLess,btnLessLess透出");
    initViewData();
  } else if (event === "onClick") {
    st.branch = "ShopBatchBuyView.onClick";
    switch (params.which) {
      case "btnAdd": add(1); break;
      case "btnAddadd": add(10); break;
      case "btnLess": sub(1); break;
      case "btnLessLess": sub(10); break;
      case "btnBuy":
        eff(`sendBuyShop(${st.shopType},`
          + `${st.shopSmallType},${st.shopId},`
          + `${params.npcCog ?? 0},`
          + `${Number(st.parts.lbNum?.text)})透出`);
        break;
      case "btnCannel":
        eff("close(this):btnCannel透出");
        st.closed = true;
        break;
      default:
        eff(`onClick其它:${params.which ?? "无"}不动透出`);
    }
  } else if (event === "textChange"
      || event === "textFocusOut") {
    st.branch = `ShopBatchBuyView.${event}`;
    if (params.text != null)
      setPart("lbNum", { text: `${params.text}` });
    updateMoneyCount();
  } else if (event === "close") {
    st.branch = "ShopBatchBuyView.close";
    eff("superClose透出");
    eff("$onClose透出");
    eff("dragDropUI.destroy()+null透出");
    st.dragDropDestroyed = true;
    eff("unbind:lbNum,六钮透出");
    eff("MouseScroller.unbind(scroller)透出");
    st.closed = true;
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  st.redDots = 0;
  return st;
}

export function shopBatchBuyListItemsFor(data) {
  // 两皮肤均无 List/TabBar
  return () => null;
}

export function shopBatchBuySkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyShopBatchBuySkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [], rewardItems: 0,
    redDots: 0,
    unassigned: data.unassigned ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  const childOf = (hostItem, id) => hostItem
    ? list.items.find(
      (i) => i.id === id
        && (i.path.startsWith(`${hostItem.path}@`)
          || i.path.startsWith(`${hostItem.path}/`)))
      ?? null
    : null;
  const setImage = (item, source) => {
    if (!item || source == null) return;
    const resolved = resIndex
      ? resolveSource(resIndex, source) : null;
    item.image = { source, resolved,
      missing: resIndex
        ? source !== "" && !resolved : null,
      sourceEmpty: source === "" };
    item.source = source;
  };
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text, ...extra };
    item.runtimeData = {
      ...(item.runtimeData ?? {}), text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
  };

  // itemData ItemBase 子节点
  const host = byId("itemData");
  const v = data.itemView;
  if (host && v) {
    stats.rewardItems++;
    setImage(childOf(host, "itemBg"), v.itemBgSource);
    setImage(childOf(host, "itemIcon"), v.itemIconSource);
    setLabel(childOf(host, "itemCount"), v.itemCountText);
    setImage(childOf(host, "imgNuBg"), v.imgNuBgSource);
    setVisible(childOf(host, "imgNuBg"), v.imgNuBgVisible);
    setVisible(childOf(host, "bestEquip"), false);
    setVisible(childOf(host, "starLabel"), false);
    host.runtimeData = {
      ...(host.runtimeData ?? {}),
      entry: v.entry, pending: v.pending };
  }

  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image")
      setImage(item, p.source);
    if (p.text != null && item.label)
      item.label = { ...item.label, text: p.text };
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      textFlow: p.textFlow ?? null,
      visible: item.visible,
      branch: data.branch,
      shopId: data.shopId, maxNum: data.maxNum,
      drawState: data.drawState,
      closed: data.closed };
    if (item.tag === "Button" && p.text != null)
      setLabel(childOf(item, "labelDisplay"), p.text);
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source ?? item.source;
      if (item.tag !== "Image" || !source) continue;
      if (resolveSource(resIndex, source))
        stats.sourceHit++;
      else stats.sourceMissing++;
    }
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentPathOf = (path) => {
    let p = path;
    while (p.includes("/")) {
      p = p.slice(0, p.lastIndexOf("/"));
      if (byPath.has(p)) return p;
      const at = p.lastIndexOf("@");
      if (at > p.lastIndexOf("/")) {
        const hostPath = p.slice(0, at);
        if (byPath.has(hostPath)) return hostPath;
        p = hostPath;
      }
    }
    return null;
  };
  for (const item of list.items) {
    const parentPath = parentPathOf(item.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
