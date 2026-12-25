// 交易行 (TradeLine) 消息解码
// 与状态折叠 (离线, 不连服务器)
// 证据: 旧客户端 app.TradeLineMgr
//   (sysId=TradeLine=27, 注册
//   post_27_1/2/3/4/6/7/8/9,
//   发送 send_27_1/2/3/4/6/7/8,
//   无 27/5) + app.TradeLineData
//   .parser (userItem 全字段 +
//   index/itemTime/itemPrice/
//   itemState) + 调用方
//   TradeLineWin (四页签买/卖/
//   在售/领取, 跨服 specialId
//   ==srvid 时关窗弹 Tips163,
//   本层无 srvid 上下文只透出
//   标注) / BuyView+BuyItemView
//   (27/1 拉列表, 27/3 购买) /
//   SellView (27/4 上架) /
//   IsSellingView+ItemView
//   (27/2 拉在售, 27/6 下架) /
//   ReceiveView+ItemView
//   (27/8 拉领取, 27/7 领取) /
//   TradeLineRuleIcon (27/9
//   红点 getReceiveRed)。
// 配置: TradeLineConfig (购买
//   分类页签) / taxconfig
//   (rule1/cost/tax/minSell
//   Price/maxSellPrice/
//   sellTitleDesc/sellTime) /
//   editionConf (Button 交易
//   额度开关) / StdItems.trade
//   (分类号) / BagRemainConfig
//   [3] (领取背包余量) 经
//   config_tables 注入, 未注入
//   派生透出 null 不编造。
//   本地真实 config 核 (只读,
//   本体不入仓): 242 表,
//   TradeLineConfig 7 行 id0-6
//   (0全部/1装备/2装备凭证/
//   3特殊道具/4成长材料/
//   5消耗品/6神装), taxconfig
//   扁平 13 键 (openlv1/cost
//   1000/tax3/duty3/dues3/
//   minSellPrice10/maxSell
//   Price999999/sellTime24/
//   Auctiondemand[3,3]),
//   editionConf 扁平 7 键
//   (Button0), StdItems 1379
//   行 trade 分布 1:638/6:108/
//   4:54/3:47/2:22/5:6/无
//   trade 504 行 (无 trade=0
//   行), BagRemainConfig 20
//   行 [3].bagremain=[1,11,11]。
// 消息布局 (逐 handler 核):
// - TradeLineData: userItem
//   全字段 (同 bag.mjs
//   decodeUserItem: series:f64
//   ... topLine/refining/
//   killName:string) +
//   index:readNumber(u64) +
//   itemTime:u32 (剩余秒, 旧
//   itemTime=1000*值+
//   egret.getTimer() 转截止
//   时刻; 本层存 itemTimeSec
//   原值 + itemTimeMs=now+
//   1000*值) + itemPrice:u32
//   + itemState:i8。itemScore
//   旧 equipScore(data, 自己
//   AP_JOB) 计算, 本引擎未
//   接入 equipScore, 存 null
//   不编造 (对比箭头派生随之
//   未知)。bagType==1 且
//   StdItems 行存在且 !dup 时
//   旧 setSourceStr 拼来源串
//   (inscriptLevel 1/2/3 分支
//   + Scenes/Monster 名 +
//   nDeadline), 本层透出
//   sourceKind=inscriptLevel
//   与原始字段, 不拼富文本。
// - 27/1 购买列表: unk:u32
//   (旧读后丢弃, 语义未定性
//   透出 discardedU32) +
//   count:i32 + count×
//   TradeLineData。折叠同旧:
//   itemInfo 先按 TradeLine
//   Config 键数建空桶 (真实
//   7 桶), 逐件 idx=到达序 n
//   (过滤前赋值, 被滤件留
//   idx 空洞), StdItems 行
//   存在且 trade 真值才入列:
//   push 桶[0] 后按价降序
//   sort, 再 push 桶[trade]
//   后 sort (同一对象两桶
//   共享)。无行/trade 假值
//   件被丢弃 (dropped 计数
//   透出); trade 超桶数旧
//   push undefined 抛错中断
//   整包, 本层不抛: 只入
//   桶[0] 并计 overflow
//   (防崩偏离标注)。配置
//   未注入时桶数按出现过的
//   trade 动态扩 (tabsMissing
//   标注), 物品无 itemView
//   时无法判 trade 全部
//   dropped (同旧无配置行)。
// - 27/2 我的在售: count:i32
//   + count×TradeLineData,
//   旧只 return 列表给视图
//   (Mgr 不存), 本层折叠存
//   selling。idx 旧不赋值
//   (恒 TradeLineData 初值
//   0, 行底纹 idx%2 恒偶,
//   怪癖照实)。
// - 27/3 购买结果 / 27/4
//   上架结果 / 27/6 下架
//   结果 / 27/7 领取结果:
//   result:i8, 0 成功弹
//   Tips34/36/38/40, 非 0
//   弹 Tips35/37/39/41
//   (文案未核只透出键名)。
// - 27/8 领取列表: count:i32
//   + count×TradeLineData,
//   getMoney 先清 0 再累加
//   itemState==3 件的
//   itemPrice (已售待领
//   元宝合计, 视图文案
//   language_Common_51+
//   getMoney); 列表旧只
//   return, 本层存 receive,
//   idx 同 27/2 恒 0。
//   itemState 状态图
//   imageArr=[trade_zt3,
//   trade_zt1,trade_zt2],
//   取 imageArr[state-1]
//   (state<1 空串, >3 旧
//   undefined 本层透出
//   null); state 1/2/3
//   语义除 3 计入 getMoney
//   外未定性只透出原值。
// - 27/9 领取红点: byte,
//   !=0 isRed=true 否则
//   false; getReceiveRed
//   返回 1/0。零区 fixture
//   有真实 27/9 一帧
//   (payload 0, 无红点)。
// 发送语义 (调用方前置):
// - 27/1 拉购买列表: 空载荷
//   (BuyView.open/sendInfo)。
// - 27/2 拉在售: 空载荷
//   (IsSellingView.open/
//   sendInfo)。
// - 27/3 购买: index:
//   writeNumber(u64) +
//   btCount:writeInt(i32) +
//   itemPrice:writeUnsigned
//   Int(u32) (BuyItemView
//   确认框后; 前置 edition
//   Conf.Button 真时非绑
//   元宝与交易额度均 >=
//   价格, 否则只查非绑
//   元宝, 不足弹 Tips26
//   (Button>0)/Tips104;
//   editionConf 缺失旧
//   无动作。余额/额度本
//   引擎未接线, canBuy
//   派生注入判定)。
// - 27/4 上架: series:f64
//   (ItemSeries.writeToBytes
//   只写 createTime, 非
//   registry 摘要漏记) +
//   price:u32 (SellView
//   上架按钮; 前置价格文本
//   非空否则 Tips33, 绑金
//   >=taxconfig.cost 否则
//   Tips27, 已选物品且
//   series 真值否则 Tips29,
//   cost 假值旧无动作;
//   价格失焦钳制 >maxSell
//   Price 取 max, <=min
//   SellPrice 取 min)。
// - 27/6 下架: type:writeByte
//   (i8) + index:writeNumber
//   (u64); type1 单件
//   (IsSellingItemView 传
//   data.index), type2
//   全部下架 (index 缺省
//   0)。27/7 领取同构:
//   type1 单件 (前置背包
//   余量 BagRemainConfig
//   [3]), type2 全部领取
//   (前置 getBagNumEnough,
//   不足 Tips4)。type
//   其余值旧无调用方,
//   会话只校验 i8 域。
// - 27/8 拉领取: 空载荷
//   (ReceiveView.open/
//   sendInfo)。
// 派生 (旧 TradeLineMgr/
//   BuyView):
// - getBuyTabList: TradeLine
//   Config 行按整数键升序
//   (JS 对象整数键序),
//   假值行跳过。
// - setInfoIndex: 浅拷贝
//   数组并逐件 idx 重编
//   0..n-1 (改的是共享
//   对象本身, 怪癖照实)。
// - 排序: 价格升/降、
//   itemTime 升/降同旧
//   比较器; 名称排序旧
//   sortStrMenu 读 e.itemID
//   (TradeLineData 无此
//   字段, 恒 undefined,
//   比较器恒返回 undefined,
//   sort 视作 0 顺序不变,
//   怪癖照实复刻)。
// - 购买页签切换/排序按钮
//   只重排当前桶 (原地
//   sort 共享对象)。
// 安全: TradeLineMgr/Data/
//   Config/Win/TabView/
//   BuyView/BuyItemView/
//   SellView/IsSellingView/
//   IsSellingItemView/
//   ReceiveView/Receive
//   ItemView/RuleIcon 类
//   grep http/report/
//   navigate/window.open/
//   ExternalInterface/
//   location/XMLHttpRequest
//   无命中, 无第三方上报/
//   跳转。
//
// 未定性: 27/1 首 u32
//   语义、itemState 1/2
//   语义、result 非 0 各值
//   区别与 Tips34-41 文案、
//   equipScore 公式 (item
//   Score/对比箭头未知)、
//   交易额度 getTradeQuota
//   来源、跨服 specialId
//   ==srvid 判定上下文、
//   sellTime/Auctiondemand
//   客户端无消费点只透出。

import { decodeUserItem }
  from "./bag.mjs";

export const TRADE_RESULT_TIPS = {
  3: ["language_Tips34",
      "language_Tips35"],
  4: ["language_Tips36",
      "language_Tips37"],
  6: ["language_Tips38",
      "language_Tips39"],
  7: ["language_Tips40",
      "language_Tips41"],
};
export const TRADE_STATE_IMAGES = [
  "trade_zt3", "trade_zt1",
  "trade_zt2",
];

// TradeLineData.parser 一件:
// userItem + index/itemTime/
// itemPrice/itemState。
export function decodeTradeLineData(
    r, nowMs = Date.now()) {
  const item = decodeUserItem(r);
  item.index = r.u64();
  item.itemTimeSec = r.u32();
  item.itemTimeMs =
    nowMs + 1000 * item.itemTimeSec;
  item.itemPrice = r.u32();
  item.itemState = r.i8();
  item.idx = 0; // 旧初值, 27/1 才赋值
  item.itemScore = null; // equipScore 未接入
  item.itemRed = 0;
  item.needShowBatchPanel = 0;
  return item;
}

// 旧比较器 (原地 sort 用)
export const tradeSortPriceAsc =
  (a, b) => a.itemPrice < b.itemPrice
    ? -1 : a.itemPrice > b.itemPrice
      ? 1 : 0;
export const tradeSortPriceDesc =
  (a, b) => a.itemPrice < b.itemPrice
    ? 1 : a.itemPrice > b.itemPrice
      ? -1 : 0;
export const tradeSortTimeAsc =
  (a, b) => a.itemTimeMs < b.itemTimeMs
    ? -1 : a.itemTimeMs > b.itemTimeMs
      ? 1 : 0;
export const tradeSortTimeDesc =
  (a, b) => a.itemTimeMs < b.itemTimeMs
    ? 1 : a.itemTimeMs > b.itemTimeMs
      ? -1 : 0;
// 名称排序怪癖: 旧读 itemID
// (无此字段) 恒 undefined。
export function tradeSortNameAsc(
    itemView) {
  return (a, b) => {
    const na = itemView?.(a.itemID);
    const nb = itemView?.(b.itemID);
    return na && nb
      ? na.name.localeCompare(nb.name)
      : undefined;
  };
}
export function tradeSortNameDesc(
    itemView) {
  return (a, b) => {
    const na = itemView?.(a.itemID);
    const nb = itemView?.(b.itemID);
    return na && nb
      ? nb.name.localeCompare(na.name)
      : undefined;
  };
}

// 领取状态图 (旧 ReceiveItemView)
export function tradeStateImage(state) {
  if (state - 1 < 0) return "";
  return TRADE_STATE_IMAGES[state - 1]
    ?? null;
}

// 上架价格失焦钳制 (旧 SellView
// onFocusOut: >max 取 max,
// <=min 取 min; 配置缺失不钳)。
export function clampSellPrice(
    price, tax) {
  let v = price;
  if (tax?.maxSellPrice
      && v > tax.maxSellPrice)
    v = tax.maxSellPrice;
  if (tax?.minSellPrice
      && v <= tax.minSellPrice)
    v = tax.minSellPrice;
  return v;
}

export class TradeLineStore {
  constructor({ now = () => Date.now() }
              = {}) {
    this._now = now;
    this._conf = null;
    this.clear();
  }
  // 注入配置查询 (config_tables
  // tradeLine*/taxConfig/
  // editionConfig + itemView),
  // 见 session.setTradeLineTables。
  setConfProviders(conf) {
    this._conf = conf;
  }
  _p(name, ...args) {
    return this._conf?.[name]?.(...args)
      ?? null;
  }
  itemView(id) {
    return this._p("itemView", id);
  }
  clear() {
    this.itemInfo = []; // 购买分桶
    this.buyLoaded = false;
    this.selling = [];
    this.sellingLoaded = false;
    this.receive = [];
    this.receiveLoaded = false;
    this.getMoney = 0;
    this.isRed = false;
    this.lastResults = {}; // msg->{result,tipKey}
    this.loaded = false; // 收到过 sys27
  }
  // 旧 getReceiveRed
  receiveRed() {
    return this.isRed ? 1 : 0;
  }
  // 旧 getBuyTabList; 配置未
  // 注入返回 null。
  buyTabList() {
    return this._p("tradeLineTabs");
  }
  // 旧 setInfoIndex (浅拷贝+
  // 共享对象 idx 重编)
  setInfoIndex(list) {
    const out = [...(list ?? [])];
    out.forEach((it, i) => {
      it.idx = i;
    });
    return out;
  }
  // 购买前置判定 (旧 BuyItem
  // View): 余额/额度/edition
  // Button 注入, 任一未知
  // 返回 ok=null 不编造。
  canBuy(item, { notBindYuanBao = null,
                 tradeQuota = null,
                 editionButton = null }
               = {}) {
    if (!item || editionButton == null
        || notBindYuanBao == null)
      return { ok: null, tipKey: null };
    if (editionButton) {
      if (tradeQuota == null)
        return { ok: null, tipKey: null };
      const ok = notBindYuanBao
          >= item.itemPrice
        && tradeQuota >= item.itemPrice;
      return { ok, tipKey: ok ? null
        : "language_Tips26" };
    }
    const ok = notBindYuanBao
      >= item.itemPrice;
    return { ok, tipKey: ok ? null
      : "language_Tips104" };
  }
  // 上架前置判定 (旧 SellView):
  // cost 假值旧无动作 (ok=null
  // + silent), 其余按旧顺序
  // 价格空/绑金不足/未选物品。
  canSell({ priceText = "",
            bindCoin = null,
            cost = null,
            hasItem = false } = {}) {
    if (!cost)
      return { ok: null, silent: true,
               tipKey: null };
    if (priceText === "")
      return { ok: false,
               tipKey: "language_Tips33" };
    if (bindCoin == null)
      return { ok: null, tipKey: null };
    if (bindCoin < cost)
      return { ok: false,
               tipKey: "language_Tips27" };
    if (!hasItem)
      return { ok: false,
               tipKey: "language_Tips29" };
    return { ok: true, tipKey: null };
  }

  // 派发 sys27; 未注册 msg
  // (含 5) 返回 null。
  apply(sys, msg, r) {
    if (sys !== 27) return null;
    const nowMs = this._now();
    if (msg === 1) {
      const discardedU32 = r.u32();
      const count = r.i32();
      const tabs = this.buyTabList();
      const tabsMissing = !tabs;
      this.itemInfo = tabs
        ? tabs.map(() => [])
        : [[]];
      let dropped = 0, overflow = 0,
        listed = 0;
      for (let n = 0; n < count; n++) {
        const item = decodeTradeLineData(
          r, nowMs);
        item.idx = n;
        const view = this.itemView(
          item.wItemId);
        const trade = view?.trade;
        if (!view || !trade) {
          dropped++;
          continue;
        }
        if (tabsMissing)
          while (this.itemInfo.length
                 <= trade)
            this.itemInfo.push([]);
        this.itemInfo[0].push(item);
        this.itemInfo[0].sort(
          tradeSortPriceDesc);
        if (this.itemInfo[trade]) {
          this.itemInfo[trade].push(item);
          this.itemInfo[trade].sort(
            tradeSortPriceDesc);
        } else overflow++;
        listed++;
      }
      this.loaded = true;
      this.buyLoaded = true;
      return { type: "trade-buy-list",
               msg, discardedU32, count,
               listed, dropped, overflow,
               tabsMissing,
               bucketCounts: this.itemInfo
                 .map((b) => b.length),
               remaining: r.remaining };
    }
    if (msg === 2 || msg === 8) {
      const count = r.i32();
      const items = [];
      if (msg === 8) this.getMoney = 0;
      for (let n = 0; n < count; n++) {
        const item = decodeTradeLineData(
          r, nowMs);
        if (msg === 8
            && item.itemState === 3)
          this.getMoney += item.itemPrice;
        items.push(item);
      }
      this.loaded = true;
      if (msg === 2) {
        this.selling = items;
        this.sellingLoaded = true;
        return { type: "trade-selling-list",
                 msg, count, items,
                 remaining: r.remaining };
      }
      this.receive = items;
      this.receiveLoaded = true;
      return { type: "trade-receive-list",
               msg, count, items,
               getMoney: this.getMoney,
               remaining: r.remaining };
    }
    if (TRADE_RESULT_TIPS[msg]) {
      const result = r.i8();
      const tipKey = TRADE_RESULT_TIPS[msg]
        [result === 0 ? 0 : 1];
      this.lastResults[msg] =
        { result, tipKey };
      this.loaded = true;
      return { type: "trade-result", msg,
               result, ok: result === 0,
               tipKey,
               remaining: r.remaining };
    }
    if (msg === 9) {
      const value = r.i8();
      this.isRed = value !== 0;
      this.loaded = true;
      return { type: "trade-receive-red",
               msg, value,
               isRed: this.isRed,
               receiveRed: this.receiveRed(),
               remaining: r.remaining };
    }
    return null;
  }
}
