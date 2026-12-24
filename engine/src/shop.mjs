// 商店消息解码与状态折叠 (离线, 不连服务器)
// 证据: 旧客户端 app.ShopMgr (sysId=12, 注册
//   post_onReceiveshopList/BuyGoods/OpenShopView,
//   发送 sendShopList/sendBuyShop) + ShopView/
//   ShopItemView/ShopBatchBuyView/ShopConfData +
//   GuildInfoView/ActivityWarView 的行会/战令商店
//   复用。配置四表: ShopConfig[type][Tabshop][shopid]
//   {shopid,shoptype,Tabshop,shop{type,id,count},
//   price{type,id,count},batchbuy?,Maxbatchbuy?,
//   daylimit,levellimit,reincarnationlimit,buytype?,
//   guildLevel?,statictype?}; ShopnameConfig[type]
//   {shopname,costtype[{type,id}]}; ShoptagConfig
//   [type][Tabshop]{name,tabname,title?,sctype,
//   dealtype}; NumericalIcon[type]{id,name,icon}。
//   本地真实 config 核: ShopConfig 5 类 (1 商城
//   7 页签 168 行/2 行会 4/3 杂货 7/4 药品 7/
//   6 战令 13) 共 199 行, shopid 1-105 (不超
//   发送 writeByte 的 i8 上限 127); ShopnameConfig
//   6 类 (5 活跃商城无 ShopConfig/Shoptag 行,
//   死配置); ShoptagConfig 11 页签行, 无
//   openlimit/closelimit 字段; batchbuy 143 行
//   Maxbatchbuy 1-999; guildLevel 仅 2 行 (2/3)。
//   配置本体不入仓。
// 消息布局 (readByte i8 / readInt i32 /
//   readNumber u64):
// - 12/1 商店列表: shopType:i8, shopSmallType:i8,
//   count:i8 (注意 count 也是 i8, 单页上限 127),
//   条目 {shopId:i32, buyCountNum:i8,
//   buyLimitNum:i32, buySell:i8, isLimit:i8}[count]
//   整表替换 (只含当前 type/页签; 切页重拉覆盖,
//   条目 shopType/shopSmallType 回填表头值)。
//   发送 sendShopList(type,small) writeByte x2
//   (ShopView 打开/切页签、行会页签 sendShopList
//   (2,1)、战令页签 (6,1))。显示列表
//   getShopList: 配置行 guildLevel>自己行会等级
//   (PROP_GUILD_LEVEL) 的条目过滤掉, 其余按
//   shopId 升序 (比较器 t>e?1:-1, 同 id 返回 -1)。
// - 12/2 购买回包: shopId:i8, flag:i8,
//   buyLimitNum:i32, buyCountNum:i32。旧 Mgr 只
//   把四元组 return 给视图不折叠; ShopView/
//   ActivityWarView.updateBuyGoods 同款: flag
//   真且 buyLimitNum>0 时把列表中首个同 shopId
//   条目的 buyCountNum/buyLimitNum 更新为回包值
//   (本层折叠进 Store, 条目对象与旧视图共享
//   同一引用效果一致); ShopView 另在 shopId>0
//   时关批量购买窗 (透出 closeBatchBuy)。flag
//   语义旧代码无命名 (只作更新门), 不冒充
//   成功/错误码。发送 sendBuyShop(type,small,
//   shopId,npcCog,count=1) writeByte x3 +
//   writeNumber(npcCog) + writeInt(count): 商城/
//   杂货行 npcCog 取 12/3 下发值, 行会/战令/
//   礼包购买传 0; 批量窗 count 为输入数量。
// - 12/3 打开商店: shopType:i8, shopSmallType:i8,
//   npcCog:u64; 旧 Mgr 存 npcCog 后 open
//   ShopView(type,small,npcCog), 视图打开即
//   sendShopList(type, small==-1?首个页签:small)
//   并把标题/货币栏换成 ShopnameConfig 行。
//   本层透出 openShop, 会话自动补发 12/1、
//   切片打开面板 (small=-1 时旧视图取首个页签,
//   本层无页签表时按 -1 原样发, 标注差异:
//   会话层校验 small 1-127 会拦下 -1 不发,
//   切片拿到配置后切页签重拉)。
// 安全: 旧 Shop* 类 grep http/report/navigate
//   仅 ShopView.openBlueFun 调 window.
//   openBlueFunction (QQGame 平台蓝钻入口,
//   pfID==QQGame 才绑定), 属平台跳转不复刻;
//   其余无第三方上报。本层只发游戏包。
//
// 未定性/旧客户端怪癖 (原样复刻或透出, 不编造):
// - 12/1 count 负数循环不执行、列表已清空
//   (复刻: 先读表头/count 再清表, 同旧顺序)。
// - buyCountNum/buySell/isLimit 均为 i8: 已购
//   数超 127 会回绕为负 (配置 daylimit 最大 2,
//   实际不触发, 照实记录不钳制)。
// - shopId 列表 i32 但购买发送 writeByte:
//   shopId>127 发送截断 (真实配置最大 105,
//   会话层校验 1-127 拦截断, 偏离标注)。
// - getShopList 配置表缺失 (ShopConfig[type]
//   或 [small] 不存在) 旧代码抛错; 本层未注入
//   配置/查无行时不过滤全显 (偏离标注, 不崩)。
// - 热卖标记 (ShopItemView): buySell=0 隐藏;
//   否则显示值原地改 max(10,buySell) 后
//   %10==0 或 >=100 显示单数, 其余双数字拆
//   十位/个位。本层 shopHotState 纯派生不改
//   Store (差异标注, 显示结果一致)。
// - 限购文案 (ShopItemView): shopSmallType=6
//   (打宝页签) 显示套装名不显示限购; 否则
//   buyLimitNum=0 隐藏、=-1 显示空、其余显示
//   剩余 buyLimitNum-buyCountNum; 购买前
//   buyLimitNum>0 且剩余<=0 弹 language_Tips65
//   不发包 (面板 buyable 派生)。
// - 购买前价格校验 (ShopItemView.onClick):
//   按 price.type 查余额不足弹金币/银两不足
//   或开 TipsInsuffResourcesView (元宝)。本层
//   无货币余额接线, 不做客户端拦截只透出
//   price, 以服务端判定为准 (偏离标注)。
// - getShopTabList 页签过滤: key=6 且
//   specialId!=srvid 跳过 (打宝页签渠道服
//   限定)、openlimit/closelimit 开关检查;
//   真实配置无 open/close 字段且本层无
//   srvid/开服天数, 面板全显页签 (偏离标注)。

// 热卖标记派生 (旧 ShopItemView.dataChanged, 见文件头)。
export function shopHotState(entry) {
  const raw = entry?.buySell ?? 0;
  if (!raw) return { visible: false, value: 0, dual: null };
  const value = raw < 10 ? 10 : raw;
  if (value % 10 === 0 || value >= 100)
    return { visible: true, value, dual: null };
  const s = String(value);
  return { visible: true, value, dual: [s[0], s[1]] };
}

// 限购剩余派生: null=隐藏 (limit 0), ""=无上限
// 标记 (limit -1), 其余剩余数 (可为负, 照旧公式)。
export function shopRemaining(entry) {
  if (!entry || entry.buyLimitNum === 0) return null;
  if (entry.buyLimitNum === -1) return "";
  return entry.buyLimitNum - entry.buyCountNum;
}
// 旧购买前拦截: limit>0 且剩余<=0 不发包。
export function shopBuyable(entry) {
  return !(entry.buyLimitNum > 0
    && entry.buyLimitNum - entry.buyCountNum <= 0);
}

// 商店状态: 当前 type/页签列表 + npcCog (旧 Mgr 字段)。
export class ShopStore {
  constructor() {
    this.shopType = null;
    this.shopSmallType = null;
    this.shopList = [];
    this.loaded = false;
    this.npcCog = 0n;
    this.lastBuy = null; // {shopId, flag, buyLimitNum, buyCountNum}
    this._shopRowFor = null; // (type, small, id) -> row|null
  }
  // 注入配置查询后 visibleList 才做 guildLevel 过滤。
  setConfProviders({ shopRowFor = null } = {}) {
    this._shopRowFor = shopRowFor;
  }
  // 显示列表 (旧 getShopList): guildLevel 过滤 +
  // shopId 升序; 返回排序副本不改原表 (顺序一致)。
  visibleList(guildLevel = 0) {
    const rows = this.shopList.filter((e) => {
      const row = this._shopRowFor?.(
        this.shopType, this.shopSmallType, e.shopId);
      return !(row?.guildLevel && row.guildLevel > guildLevel);
    });
    return rows.sort((a, b) => (a.shopId > b.shopId ? 1 : -1));
  }
  getById(shopId) {
    return this.shopList.find((e) => e.shopId === shopId) ?? null;
  }
  clear() {
    this.shopType = null;
    this.shopSmallType = null;
    this.shopList = [];
    this.loaded = false;
    this.npcCog = 0n;
    this.lastBuy = null;
  }
  // 派发 sys12; 未知 msg 返回 null。
  apply(sys, msg, r) {
    if (sys !== 12) return null;
    if (msg === 1) {
      this.shopType = r.i8();
      this.shopSmallType = r.i8();
      const count = r.i8();
      this.shopList = []; // 旧读完表头/count 才清表
      for (let i = 0; i < count; i++) {
        this.shopList.push({
          shopType: this.shopType,
          shopSmallType: this.shopSmallType,
          shopId: r.i32(), buyCountNum: r.i8(),
          buyLimitNum: r.i32(), buySell: r.i8(),
          isLimit: r.i8(),
        });
      }
      this.loaded = true;
      return { type: "shop-list", shopType: this.shopType,
               shopSmallType: this.shopSmallType, count,
               total: this.shopList.length,
               items: this.visibleList() };
    }
    if (msg === 2) {
      const shopId = r.i8(), flag = r.i8();
      const buyLimitNum = r.i32(), buyCountNum = r.i32();
      this.lastBuy = { shopId, flag, buyLimitNum, buyCountNum };
      let updated = false;
      // 旧视图 updateBuyGoods 折叠 (见文件头)
      if (flag && buyLimitNum > 0) {
        const entry = this.getById(shopId);
        if (entry) {
          entry.buyCountNum = buyCountNum;
          entry.buyLimitNum = buyLimitNum;
          updated = true;
        }
      }
      return { type: "shop-buy", shopId, flag,
               buyLimitNum, buyCountNum, updated,
               closeBatchBuy: shopId > 0 };
    }
    if (msg === 3) {
      const shopType = r.i8(), shopSmallType = r.i8();
      this.npcCog = r.u64();
      return { type: "shop-open", shopType, shopSmallType,
               npcCog: this.npcCog, openShop: true };
    }
    return null;
  }
}
