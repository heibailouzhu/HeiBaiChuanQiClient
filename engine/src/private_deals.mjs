// 私人交易 (PrivateDeals) 消息解码
// 与状态折叠 (离线, 不连服务器)
// 证据: 旧客户端 app.XZAqnu
//   (sysId=PrivateDeals=13, 注册
//   post_13_1..10, 发送 send_13_1..7)
//   + app.PrivateDealsWin (双方 5 格/
//   金币元宝输入/锁定/确认/关窗)
//   + app.IsAgreeTransView (邀请同意/
//   拒绝) + app.PrivateDealsRuleIcon
//   (邀请红点 checkShowIcon) +
//   app.BagView 拖入判定
//   (privateTradePos/isDeals/isLock/
//   topLine 分支 Jiaodemand/denyDeal)
//   + app.ChatShowFriendOrNearListView
//   (按名字发起 send_13_1(0,name)) +
//   app.ItemSeries (writeToBytes 只写
//   createTime:f64) + ZnGy 货币枚举
//   (qatMoney=1 金币/qatYuanbao=4 元宝)。
// 配置: taxconfig 扁平对象
//   {openlv,Jiaodemand:[转生,VIP],
//   tax,rule2 私人交易规则,...}
//   与 StdItems.denyDeal 经
//   config_tables 注入。本地真实
//   config 核: Jiaodemand=[3,3],
//   tax=3, rule2 明写蓝卡+3 转才可
//   出售/拖入、元宝金币各扣 3% 税
//   (最低 1); StdItems 1379 行
//   denyDeal 非零 558 行。配置本体
//   不入仓。
// 消息布局 (逐 handler 核):
// - 13/1 邀请: InitiateId:u32,
//   InitiateName:string。存
//   playerTradeList[id]={id,name,
//   time:now+30000}; 已有 >=3 条
//   直接丢弃不存 (同 id 覆盖也算
//   在内先查长度, 满表同 id 重邀
//   亦丢弃怪癖)。1s 定时
//   updateTime 只看第一条: 过期
//   删之并 post_deleteInfo 后
//   return, 未过期直接 return
//   不看其余 (首条未过期时后面
//   过期条目永不清怪癖); 表空
//   才停定时器。本层 pruneInvites
//   复刻单步语义, 定时由调用方。
// - 13/2 邀请结果/关同意窗:
//   name:string 只读丢弃 (字段
//   语义未命名); IsAgreeTransView
//   监听即关窗。发送 13/2:
//   id:u32 + agree:i8 (1 同意/
//   0 拒绝; 同意不本地开窗, 等
//   服务端 13/3)。
// - 13/3 开交易: playerInitiateID
//   :u32, playerName:string,
//   playerLevel:i32, playerZsLevel
//   :i8。旧先判跨服
//   Main.specialId==MiOx.srvid 时
//   只提示 language_Tips163 且
//   不读包; 本层无 srvid 接线,
//   crossServer 注入为真时透出
//   blocked 不读余下 (标注)。
//   正常: 关同意窗/开背包/开
//   交易窗 isDeals=true, 双方
//   5 格与货币清零 (PrivateDeals
//   Win.open)。已开窗时旧只
//   agreeTrade 更新对方名不重置
//   格子, 本层 opened 透出区分。
// - 13/4 自己格变化: ok:bool,
//   false 返回 null 不读余下;
//   true: type:i8, type1:
//   pos:i8+userItem 放格 (视图
//   仅 wItemId 真值才显示),
//   type2: pos:i8 清格; 其余
//   type 透出不折叠。pos 越界
//   旧视图 this["myItem"+pos]
//   为 undefined 抛错, 本层
//   透出 outOfRange 不崩 (偏离
//   标注)。发送 13/3 (同号上下
//   行不同): type:i8+pos:i8+
//   series:f64, type1 放物品
//   (BagView 拖入), type2 取下
//   (拖出格外, series=0)。
// - 13/5 对方格变化: type:i8 起
//   同 13/4 真分支, 无 bool 头。
//   发送 13/5 空载荷=锁定
//   (视图 isDeals 才发, 发后
//   本地隐藏锁定钮显交易钮,
//   不等 13/8; 未交易提示
//   language_Tips31)。
// - 13/6 自己货币: ok:bool,
//   true: type:i8+num:i32
//   (1 金币/4 元宝, 其余透出
//   不折叠); false null。
//   发送 13/4: moneyType:i8+
//   num:i32 (输入失焦发, 视图
//   先钳到余额 MPDpiB, 负数/
//   NaN 旧 +text 直发不拦)。
//   发送 13/6 空载荷=关窗取消
//   (PrivateDealsWin.close 无
//   条件发, 含 13/9/10 触发的
//   关窗也回发 13/6 怪癖)。
// - 13/7 对方货币: 同 13/6 下行。
//   发送 13/7 空载荷=确认交易
//   (视图 isDeals&&isLock 才发,
//   否则 Tips31/32)。
// - 13/8 锁定状态: isLock:bool,
//   isOtherLock:bool 存 Mgr;
//   changeLock 只置可见不复位
//   (false 到达旧锁定图标不熄
//   怪癖, 本层透出原值)。
// - 13/9/13/10: 空 handler,
//   视图都 closeView; 两者语义
//   区别 (成功/取消?) 旧代码
//   无命名, 只透出 msg 不编造。
//   close() 清 isLock/isDeals/
//   itemGlobalPos, 不清
//   isOtherLock (怪癖复刻);
//   格子/货币随下次 open 重置。
// 拖入判定 (BagView, 本层
// canPutItem 复刻): 未交易
// Tips31; 已锁定 Tips42;
// topLine 非空分支: 查
// taxconfig.Jiaodemand, 自己
// 转生>=demand[0] 或 VIP>=
// demand[1] 才可放, 否则
// Tips123; demand 缺失旧
// 静默不发; topLine 空分支:
// StdItems.denyDeal 真值
// Tips43。注 rule2 文案称
// 蓝卡且 3 转, 代码为或且
// 仅 topLine 分支查, 口径
// 差异照实标注。转生/VIP
// 未注入透出 null 不冒充。
// 安全: XZAqnu/PrivateDealsWin/
// IsAgreeTransView/PrivateDeals
// RuleIcon 类 grep http/report/
// navigate/window.open/
// ExternalInterface/location/
// XMLHttpRequest 无命中, 无
// 第三方上报/跳转; 本层只发
// 游戏包。
//
// 未定性/怪癖汇总见上: 13/2
// 字符串语义、13/9 vs 13/10
// 区别、跨服 Tips163 判定
// 接线、邀请过期只查首条、
// 满 3 条同 id 重邀丢弃、
// 关窗回发 13/6、isOtherLock
// 不清、货币负数旧不拦
// (会话层校验域防误发标注)。

import { decodeUserItem } from "./bag.mjs";

export const TRADE_SLOTS = 5;
export const TRADE_INVITE_MAX = 3;
export const TRADE_INVITE_TTL_MS = 30000;
export const TRADE_MONEY_GOLD = 1; // ZnGy.qatMoney
export const TRADE_MONEY_YUANBAO = 4; // ZnGy.qatYuanbao

const emptySlots = () =>
  Array.from({ length: TRADE_SLOTS },
             () => null);
const emptyMoney = () => ({
  [TRADE_MONEY_GOLD]: 0,
  [TRADE_MONEY_YUANBAO]: 0,
});

export class PrivateDealsStore {
  constructor({ now = () => Date.now() } = {}) {
    this._now = now;
    this._conf = null;
    this.clear();
  }
  // 注入配置查询: taxConfig(),
  // itemView(id), 见 config_tables。
  setConfProviders(conf) { this._conf = conf; }
  taxConfig() {
    return this._conf?.taxConfig?.() ?? null;
  }
  itemView(id) {
    return this._conf?.itemView?.(id) ?? null;
  }
  clear() {
    this.invites = new Map(); // id->{InitiateId,InitiateName,time}
    this.isDeals = false;
    this.isLock = false;
    this.isOtherLock = false;
    this.otherInfo = null;
    this.myItems = emptySlots();
    this.otherItems = emptySlots();
    this.myMoney = emptyMoney();
    this.otherMoney = emptyMoney();
    this.lastInviteResultName = null;
    this.closedCount = 0;
    this.loaded = false; // 收到过 sys13
  }
  // 旧 checkShowIcon: 有邀请即显。
  get hasInvite() {
    for (const v of this.invites.values())
      if (v) return true;
    return false;
  }
  // 旧 IsAgreeTransView.open: 取
  // 第一条邀请并删之 (同意/拒绝
  // 都以此 id 发 13/2)。
  takeFirstInvite() {
    for (const [id, v] of this.invites) {
      if (!v) continue;
      this.invites.delete(id);
      return v;
    }
    return null;
  }
  // 旧 updateTime 单步: 只看第一
  // 条, 过期删并返回之, 未过期
  // 返回 null 不看其余; 表空
  // 返回 {empty:true} (旧停定时)。
  pruneInvites(nowMs = this._now()) {
    for (const [id, v] of this.invites) {
      if (v.time < nowMs) {
        this.invites.delete(id);
        return { expired: v, empty: false };
      }
      return { expired: null, empty: false };
    }
    return { expired: null, empty: true };
  }
  // BagView 拖入判定。item 为
  // userItem, circle/vip 为自己
  // 转生/VIP 等级 (未注入 null)。
  // 返回 {ok, tip} tip 为旧语言
  // 键后缀不冒充文案。
  canPutItem(item, { circle = null,
                     vip = null } = {}) {
    if (!item) return { ok: false, tip: null };
    if (!this.isDeals)
      return { ok: false, tip: "Tips31" };
    if (this.isLock)
      return { ok: false, tip: "Tips42" };
    if (item.topLine) {
      const demand =
        this.taxConfig()?.Jiaodemand ?? null;
      if (!demand)
        return { ok: false, tip: null,
                 demandMissing: true };
      if (circle == null && vip == null)
        return { ok: null, tip: null,
                 demand };
      const ok = (circle != null
                    && circle >= demand[0])
        || (vip != null && vip >= demand[1]);
      return { ok,
               tip: ok ? null : "Tips123",
               demand };
    }
    const view = this.itemView(item.wItemId);
    if (!view)
      return { ok: null, tip: null,
               unknownItem: true };
    if (view.denyDeal)
      return { ok: false, tip: "Tips43" };
    return { ok: true, tip: null };
  }
  // 旧 PrivateDealsWin.close 折叠:
  // 清 isLock/isDeals, 不清
  // isOtherLock; 格子货币保留
  // 到下次 open 重置。
  _closeFold() {
    this.isLock = false;
    this.isDeals = false;
    this.closedCount++;
  }
  _applySlot(slots, r, withOk) {
    let ok = true;
    if (withOk) {
      ok = r.bool();
      if (!ok)
        return { ok, type: null, pos: null,
                 item: null,
                 remaining: r.remaining };
    }
    const type = r.i8();
    let pos = null, item = null;
    let outOfRange = false;
    if (type === 1) {
      pos = r.i8();
      item = decodeUserItem(r);
      if (pos >= 0 && pos < TRADE_SLOTS)
        slots[pos] = item;
      else outOfRange = true;
    } else if (type === 2) {
      pos = r.i8();
      if (pos >= 0 && pos < TRADE_SLOTS)
        slots[pos] = null;
      else outOfRange = true;
    }
    return { ok, type, pos, item,
             outOfRange,
             remaining: r.remaining };
  }
  _applyMoney(money, r) {
    const ok = r.bool();
    if (!ok)
      return { ok, moneyType: null,
               num: null,
               remaining: r.remaining };
    const moneyType = r.i8();
    const num = r.i32();
    if (moneyType === TRADE_MONEY_GOLD
        || moneyType === TRADE_MONEY_YUANBAO)
      money[moneyType] = num;
    return { ok, moneyType, num,
             remaining: r.remaining };
  }
  // 派发 sys13; 未注册 msg 返回
  // null。crossServer 注入真时
  // 13/3 透出 blocked 不读包
  // (旧 Tips163 分支)。
  apply(sys, msg, r,
        { crossServer = false } = {}) {
    if (sys !== 13) return null;
    this.loaded = true;
    if (msg === 1) {
      const InitiateId = r.u32();
      const InitiateName = r.string();
      const dropped =
        this.invites.size >= TRADE_INVITE_MAX;
      let invite = null;
      if (!dropped) {
        invite = { InitiateId, InitiateName,
          time: this._now()
            + TRADE_INVITE_TTL_MS };
        this.invites.set(InitiateId, invite);
      }
      return { type: "trade-invite",
               invite, dropped,
               inviteCount: this.invites.size,
               remaining: r.remaining };
    }
    if (msg === 2) {
      const name = r.string();
      this.lastInviteResultName = name;
      return { type: "trade-invite-result",
               name, closeAgreeView: true,
               remaining: r.remaining };
    }
    if (msg === 3) {
      if (crossServer)
        return { type: "trade-open-blocked",
                 tip: "Tips163",
                 remaining: r.remaining };
      const otherInfo = {
        playerInitiateID: r.u32(),
        playerName: r.string(),
        playerLevel: r.i32(),
        playerZsLevel: r.i8(),
      };
      const opened = !this.isDeals;
      this.otherInfo = otherInfo;
      this.isDeals = true;
      if (opened) {
        // 旧 open 重置双方格/货币/
        // 锁定图标; isLock/isOtherLock
        // Mgr 字段旧 open 不清, 照实。
        this.myItems = emptySlots();
        this.otherItems = emptySlots();
        this.myMoney = emptyMoney();
        this.otherMoney = emptyMoney();
      }
      return { type: "trade-open",
               otherInfo, opened,
               remaining: r.remaining };
    }
    if (msg === 4) {
      const res = this._applySlot(
        this.myItems, r, true);
      return { type: "trade-my-item",
               ...res };
    }
    if (msg === 5) {
      const res = this._applySlot(
        this.otherItems, r, false);
      return { type: "trade-other-item",
               ...res };
    }
    if (msg === 6) {
      const res = this._applyMoney(
        this.myMoney, r);
      return { type: "trade-my-money",
               ...res };
    }
    if (msg === 7) {
      const res = this._applyMoney(
        this.otherMoney, r);
      return { type: "trade-other-money",
               ...res };
    }
    if (msg === 8) {
      this.isLock = r.bool();
      this.isOtherLock = r.bool();
      return { type: "trade-lock",
               isLock: this.isLock,
               isOtherLock: this.isOtherLock,
               remaining: r.remaining };
    }
    if (msg === 9 || msg === 10) {
      const wasDeals = this.isDeals;
      this._closeFold();
      return { type: "trade-closed",
               msg, wasDeals,
               // 旧 close() 无条件回发
               // send_13_6, 会话层据此
               // 补发 (标注怪癖)
               autoCancel: true,
               remaining: r.remaining };
    }
    return null;
  }
}
