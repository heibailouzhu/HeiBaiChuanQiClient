// 转生/经脉消息解码与状态折叠 (离线, 不连服务器)
// 证据: 旧客户端 app.CircleMgr (sysId=11, 注册
//   post_11_1/2/3, 发送 send_11_1/2/3) +
//   app.MeridiansMgr (同 sys11, 注册 post_11_4,
//   发送 send_11_4, getDot/getRedById) +
//   RoleData.init/setExchangeData (兑换表构建) +
//   RoleExchangView/RoleExchangItemView (兑换行) +
//   RoleCircleView (转生条件/按钮) + MeridiansView
//   (经脉渲染/升级按钮) + MeridiansData (属性行) +
//   edHC.send_26_45/post_26_45/getZSRed (sys26
//   Global, 未接入)。配置四表: ExchangCircleConfig
//   [type]{type,value,useLimit,cost} (cost 是标量
//   不是 {type,id,count}); MeridiansConfig[level]
//   {level,circle,attrs[{type,value}],cost?[{type,
//   id,count}],levellimit,serveropenday,tips?};
//   MeridiansSetConfig 是扁平对象 {limit,
//   equipOpen{openDay},...} 不是行表; CircleLevel
//   [level]{level,levellimit,openday,costlevel,
//   item1/item2/item3 ({type,id,count} 或空数组 []),
//   attrs} (RoleCircleView 转生条件必需, 故一并
//   消费)。本地真实 config 核: ExchangCircleConfig
//   3 行 type1/2/3 (value 100/30/10, useLimit
//   50/5/1, cost 1/200000/30, type 不超 i8);
//   MeridiansConfig 101 行 level0-100 连续, circle
//   门槛 5-7, cost 100 行 (level0 无 cost) 恒单条
//   {type:0,id:1015 内功丹,count 2-300}, attrs 恒
//   5 条; MeridiansSetConfig.limit=100;
//   CircleLevel 19 行 level0-18, item1 恒
//   {type:2,id:2 绑定金币} (level0 为 []), item2/
//   item3 为 type0 物品或 []。配置本体不入仓。
// 消息布局 (readByte i8):
// - 11/1 兑换次数: count:i8, 条目 {type:i8,
//   used:i8}[count]; 每条 setExchangeData(type,
//   used): exchangeListData[type].useTimes =
//   useLimit - used (useTimes 名为已用实为剩余,
//   初始值 RoleData 构建时 = useLimit)。发送
//   send_11_1 空载荷 (RoleExchangView 打开时发)。
//   exchangeListData 由 RoleData 从
//   ExchangCircleConfig 构建: 键为配置键 (真实
//   配置键=type), 条目 {idx (构建序), type, cost,
//   value, useTimes=useLimit, useLimit, id (仅
//   type1 硬编码 259 转生丹)}; 且只构建一次
//   (非空不再重建, 配置热更不生效怪癖)。
// - 11/2 转生回包: result:i8; ==1 时旧 Mgr 自动
//   edHC.send_26_45() (sys26 Global 空载荷, 回包
//   post_26_45 是各转生等级人数 count:i8+
//   {level:i8,count:i32} 存 GlobalData.roleCircle;
//   RoleCircleView 打开时也 send_26_45 拉同一表)。
//   sys26 未接入: 本层只透出 autoRequestGlobal45,
//   不假装已发 26/45, 待 sys26 接入时补发。发送
//   send_11_2 空载荷 (RoleCircleView 转生按钮,
//   showGetPropsView 客户端校验通过后发: 下一转
//   配置缺失/开服天数<openday/等级<levellimit/
//   item2,item3,item1 余额不足均不发包)。
// - 11/3 兑换回包: 只读一个 i8 丢弃 (回包码无
//   命名, 不冒充语义, 透出原值 code)。但
//   RoleExchangView 监听 post_11_3 无条件把最近
//   点击行 (静态 TYPE_EXCHANGE/INDEX, 点击时
//   写入) useTimes -= 1 并钳制 >=0——不看回包码,
//   兑换失败也扣剩余次数 (怪癖复刻: 会话
//   exchangeCircle 先 noteExchangeSent(type),
//   本层收到 11/3 即折叠; 无 pending 时只透出
//   不折叠)。发送 send_11_3 writeByte(type)
//   (RoleExchangItemView 兑换按钮, 无次数/余额
//   客户端拦截, useTimes=0 也发)。
// - 11/4 经脉升级回包: result:i8 +
//   meridiansLevel:i8, 存 MeridiansMgr.result/
//   meridiansLevel 旧代码之后从不读 (死字段);
//   当前经脉等级权威来源是自己属性
//   propSet.getMeridians() = PROP_MERIDIANS_LEVEL
//   (105), MeridiansView 用它渲染 (level%10==9
//   按钮文案切突破、>=MeridiansSetConfig.limit
//   隐藏升级按钮, 下一级 MeridiansConfig[level+1]
//   .circle 转生门槛 + cost[0] 消耗)。发送
//   send_11_4 空载荷 (MeridiansView 升级按钮,
//   无客户端条件拦截直接发)。
// 红点派生 (旧 MeridiansMgr.getDot/getRedById +
//   edHC.getZSRed): getDot = SystemOpen[8] 页签
//   开放 && 经脉等级<limit && 转生
//   (AP_ACTOR_CIRCLE=79) >= 下一级 circle &&
//   cost[0] 余额 (ZAJw.MPDpiB(type,id)) >= count;
//   getRedById(id) = 任一经脉行 cost 含该 id 时
//   getDot 否则 0。getZSRed = 下一转配置存在 &&
//   等级>=levellimit && 开服天数>=openday &&
//   item1-3 余额全够 (另有 i<2 时弹
//   RoleCircleTipsView 的副作用, 不复刻只标注)。
//   配置/余额/开服天数/系统开放未注入时透出
//   null 不冒充 0/1。
// 安全: 旧 Circle*/Meridians*/RoleCircle*/
//   RoleExchang* 类 grep http/report/navigate/
//   window.open/openBlue/location. 仅
//   MeridiansView.httpTxtParser (Egret 富文本
//   解析器, 非网络), 无第三方上报/跳转。
//   本层只发游戏包。
//
// 未定性/旧客户端怪癖 (原样复刻或透出, 不编造):
// - 11/1 type 不在 exchangeListData (配置缺行/
//   配置未构建) 旧 setExchangeData 直接抛
//   TypeError 且后续条目不再处理; 本层容忍:
//   记 unknownTypes + 原始 used 待配置注入后
//   折叠, 不崩 (偏离标注)。
// - 11/1 count 负数循环不执行 (同商店 count
//   i8); used/useTimes 均 i8 域, used>useLimit
//   时 useTimes 为负照旧公式不钳制 (只有 11/3
//   本地扣减钳制 >=0)。
// - 兑换行渲染 (RoleExchangItemView): type1
//   消耗物品 id=259 (硬编码) 显示背包数量;
//   type2 消耗经验 cost (NumericalIcon[5]);
//   其余 type (真实配置 type3) 消耗回收积分
//   cost (NumericalIcon[9]); value 为兑换所得
//   转生修为 (文案 language_Omission_txt30/12,
//   原文未核只透出 value)。type2 行按钮文案
//   先设 txt11 又被无条件覆盖 txt10 (死赋值,
//   实际三行同文案)。
// - RoleCircleView.updateView item1-3 为 []
//   时 truthy 但 sztgR(undefined) 返回空跳过;
//   showGetPropsView 把 [] 推入校验列,
//   MPDpiB(undefined)=0 < undefined 为假不拦;
//   item1 缺失时 showGetPropsView 直接解引用
//   抛错 (真实配置 level>=1 恒有 item1)。
//   本层把 []/缺失统一视作无此项 (偏离标注,
//   显示/校验结果一致)。
// - 经脉属性文案走 AttributeData.
//   getItemAttStrByType (规则未核), 本层只透出
//   attrs {type,value} 不编造文案 (同兵魂/时装)。

// 转生/经脉状态: 兑换表 + 三回包最近值。
export class CircleStore {
  constructor() {
    this.exchangeListData = new Map(); // type -> entry
    this.exchangeLoaded = false; // 收到过 11/1
    this._pendingUsed = new Map(); // type -> used (无配置行时暂存)
    this.pendingExchangeType = null; // 旧静态 TYPE_EXCHANGE
    this.lastCircleResult = null; // 11/2 result
    this.lastExchangeCode = null; // 11/3 原始 i8 (无命名)
    this.meridiansResult = null; // 11/4 result (旧死字段)
    this.meridiansLevel = null; // 11/4 下发值 (权威是属性105)
    this._conf = null; // 配置查询注入, 见 setConfProviders
  }
  // 注入配置查询: exchangeRows() -> 配置行数组
  // (键序即 idx 构建序); meridiansRow(level)/
  // meridiansRows()/meridiansLimit()/
  // circleLevelRow(level)。注入后若兑换表为空
  // 即按旧 RoleData 构建并折叠暂存 used。
  setConfProviders(conf) {
    this._conf = conf;
    this._buildExchange();
  }
  _buildExchange() {
    if (this.exchangeListData.size || !this._conf?.exchangeRows)
      return; // 旧只构建一次 (非空不重建)
    const rows = this._conf.exchangeRows() ?? [];
    rows.forEach((row, idx) => {
      const entry = {
        idx, type: row.type, cost: row.cost,
        value: row.value, useLimit: row.useLimit,
        useTimes: row.useLimit, // 初始剩余=上限
        id: row.type === 1 ? 259 : 0, // type1 硬编码物品
      };
      const used = this._pendingUsed.get(row.type);
      if (used != null) {
        entry.useTimes = entry.useLimit - used;
        this._pendingUsed.delete(row.type);
      }
      this.exchangeListData.set(row.type, entry);
    });
  }
  // 兑换行 (idx 构建序同旧 dataAry 迭代序)。
  exchangeEntries() {
    return [...this.exchangeListData.values()]
      .sort((a, b) => a.idx - b.idx);
  }
  exchangeEntry(type) {
    return this.exchangeListData.get(type) ?? null;
  }
  // 配置无行但服务端下发过的 type (旧会抛错)。
  unknownExchangeTypes() {
    return [...this._pendingUsed.keys()].sort((a, b) => a - b);
  }
  // 点击兑换时记录 (旧静态 TYPE_EXCHANGE/INDEX
  // 在 send_11_3 前写入, 11/3 回包据此扣次数)。
  noteExchangeSent(type) { this.pendingExchangeType = type; }
  clear() {
    this.exchangeListData.clear();
    this.exchangeLoaded = false;
    this._pendingUsed.clear();
    this.pendingExchangeType = null;
    this.lastCircleResult = null;
    this.lastExchangeCode = null;
    this.meridiansResult = null;
    this.meridiansLevel = null;
    this._buildExchange(); // 重连后剩余次数复位为上限
  }
  // 经脉红点 (旧 getDot): ctx {level 经脉等级(属性
  // 105), circle 转生(属性79), balanceFor(type,id),
  // systemOpen SystemOpen[8] 是否开放}。配置/输入
  // 缺失返回 null 不冒充。
  meridiansDot({ level = null, circle = null,
                 balanceFor = null, systemOpen = null } = {}) {
    if (systemOpen == null) return null;
    if (!systemOpen) return 0;
    const limit = this._conf?.meridiansLimit?.();
    if (limit == null || level == null) return null;
    if (level >= limit) return 0;
    const next = this._conf?.meridiansRow?.(level + 1);
    if (!next) return 0; // 旧 l 为空落到 return 0
    if (circle == null) return null;
    if (circle < next.circle) return 0;
    const cost = next.cost?.[0];
    if (!cost) return null; // 旧直接解引用抛错, 本层透出
    const balance = balanceFor?.(cost.type, cost.id);
    if (balance == null) return null;
    return balance < cost.count ? 0 : 1;
  }
  // 旧 getRedById: 任一经脉行 cost 含该物品 id
  // 时返回 getDot, 否则 0; 配置未注入返回 null。
  meridiansRedById(itemId, ctx = {}) {
    const rows = this._conf?.meridiansRows?.();
    if (!rows) return null;
    const hit = rows.some((row) =>
      row.cost?.some((c) => c.id === itemId));
    return hit ? this.meridiansDot(ctx) : 0;
  }
  // 转生红点 (旧 getZSRed, 去弹提示副作用):
  // ctx {circle, level, sectionOpenDay, balanceFor}。
  circleDot({ circle = null, level = null,
              sectionOpenDay = null, balanceFor = null } = {}) {
    if (circle == null) return null;
    const next = this._conf?.circleLevelRow?.(circle + 1);
    if (next === undefined) return null; // 配置未注入
    if (!next) return 0; // 已满转
    if (level == null || sectionOpenDay == null) return null;
    if (level < next.levellimit) return 0;
    if (sectionOpenDay < next.openday) return 0;
    for (const slot of ["item1", "item2", "item3"]) {
      const item = next[slot];
      if (!item || Array.isArray(item) || item.id == null)
        continue; // [] 空项旧校验恒不拦 (见文件头)
      const balance = balanceFor?.(item.type, item.id);
      if (balance == null) return null;
      if (balance < item.count) return 0;
    }
    return 1;
  }
  // 派发 sys11; 未知 msg 返回 null。
  apply(sys, msg, r) {
    if (sys !== 11) return null;
    if (msg === 1) {
      const count = r.i8();
      const items = [], unknownTypes = [];
      for (let i = 0; i < count; i++) {
        const type = r.i8(), used = r.i8();
        const entry = this.exchangeListData.get(type);
        if (entry) {
          entry.useTimes = entry.useLimit - used;
          items.push({ type, used, useTimes: entry.useTimes,
                       useLimit: entry.useLimit });
        } else {
          // 旧此处抛 TypeError 中断整包; 本层暂存透出
          this._pendingUsed.set(type, used);
          unknownTypes.push(type);
          items.push({ type, used, useTimes: null,
                       useLimit: null });
        }
      }
      this.exchangeLoaded = true;
      return { type: "circle-exchange-list", count,
               items, unknownTypes,
               entries: this.exchangeEntries() };
    }
    if (msg === 2) {
      const result = r.i8();
      this.lastCircleResult = result;
      // result==1 旧自动 send_26_45 (sys26 未接入,
      // 只透出不假装已发, 待 sys26 接入补发)
      return { type: "circle-up-result", result,
               autoRequestGlobal45: result === 1 };
    }
    if (msg === 3) {
      const code = r.i8(); // 旧只读丢弃, 无命名不冒充
      this.lastExchangeCode = code;
      const type = this.pendingExchangeType;
      const entry = type != null
        ? this.exchangeListData.get(type) : null;
      let decremented = false;
      if (entry) {
        // 旧 RoleExchangView 无条件扣 1 钳制 >=0,
        // 不看回包码 (失败也扣, 怪癖复刻)
        entry.useTimes -= 1;
        if (entry.useTimes < 0) entry.useTimes = 0;
        decremented = true;
      }
      return { type: "circle-exchange-result", code,
               exchangeType: type, decremented,
               useTimes: entry?.useTimes ?? null };
    }
    if (msg === 4) {
      const result = r.i8(), meridiansLevel = r.i8();
      this.meridiansResult = result;
      this.meridiansLevel = meridiansLevel;
      return { type: "meridians-up-result", result,
               meridiansLevel };
    }
    return null;
  }
}
