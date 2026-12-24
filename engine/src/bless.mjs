// 祝福消息解码与状态折叠 (离线, 不连服务器)
// 证据: 旧客户端 app.BlessMgr (sysId=18, 注册
//   post_18_1, 发送 send_18_1, isCanBless/
//   isCanBless2/getRedById/isCanAuto) +
//   app.BlessView (单次/自动按钮/进度/星级图标/
//   消耗显示) + app.OtherPlayerBlessView (他人
//   祝福只读) + RoleData/OtherPlayerData.
//   setBless/getStarLev (blessDatas 构建与星级
//   派生) + PropertySet.getBless (属性
//   AP_ZJ_VALUE=84) + 实体属性更新 AP_ZJ_VALUE
//   -> Nzfh.post_playerBlessChange (BlessView
//   监听刷新)。BlessLuck/BlessLucklevel 是 VO 类
//   (BlessLucklevel 即 blessDatas 条目 {level,
//   blessCur, blessNext, attrsCur, attrsNext},
//   BlessLuck 空类无引用), 不是配置表;
//   BlessAttrVo {desc1, desc2} 属性行文案对。
// 配置两表: BlessConfig[level]{level,
//   needBlessValue, blessdown, attrs[{type,
//   value}]}; BlesseConstConfig 扁平对象
//   {blessone, blessten, itemid, openlv} 不是行表。
//   本地真实 config 核: BlessConfig 21 行
//   level0-20 连续, needBlessValue 0-8888 单调
//   递增 (0/8/38/98/188/298/458/658/888/1288/
//   1588/1688/2188/2588/3088/3688/4599/5888/
//   6888/7888/8888), blessdown 0-1088 (level0-2
//   为 0), attrs 恒单条 {type:45, value=level};
//   BlesseConstConfig {blessone:1, blessten:10,
//   itemid:269, openlv:0}; StdItems[269]=祝福油
//   (icon13003)。星级上限 20 不超 i8, 发送 byte
//   旧恒 1。配置本体不入仓。
// 消息布局:
// - 18/1 回包: result:i32, 旧 post_18_1 只
//   readInt() 丢弃, 不存不派事件 (回包值无命名,
//   不冒充成功/失败语义, 本层透出原值并计数)。
//   祝福值权威来源是自己属性 AP_ZJ_VALUE=84,
//   服务端改值走实体属性更新触发
//   post_playerBlessChange, BlessView 据此刷新
//   星级/进度/属性行; 18/1 本身不携带新祝福值
//   的已证语义 (i32 是否为新值未定性, 待零区
//   实测对照属性84)。
// - 发送 send_18_1 writeByte(t): 旧全部调用点
//   恒传 1 (BlessView 单次按钮与自动定时器),
//   byte 语义 (次数/类型) 未定性; 常量
//   blessten=10 存在但旧客户端从不发 10, 不冒充
//   十连。单次按钮: 祝福油<1 时先 onGetProps
//   开获取途径窗, 但仍无条件 send_18_1(1)
//   (无 else, 怪癖); 自动按钮需 isCanAuto
//   (VIP>3 或转生 AP_ACTOR_CIRCLE>5), 开启后
//   立即发一次并每 150ms 定时发, 祝福油耗尽
//   停定时并开获取途径窗, 关窗 hideView 停
//   定时; 不满足 isCanAuto 点自动只弹提示
//   (文案 language_Common_178 填 VIP4 名, 原文
//   未核只透出条件)。
// 星级派生 (旧 setBless/getStarLev): blessDatas
//   由 BlessConfig 构建 (只构建一次, 非空不
//   重建), 条目 blessCur=本级 needBlessValue、
//   blessNext=下一级 needBlessValue (末级无
//   下一行 blessNext 为 undefined), attrsCur/
//   attrsNext 为属性文案 (首行 language_bless
//   [1]/[2] 标题 + AttributeData.
//   getItemAttStrByType 逐条, 规则未核本层只
//   透出 attrs {type,value}); getStarLev 找
//   blessCur<=祝福值<blessNext 的 level, 无命中
//   (满级祝福值>=8888 或祝福值<0) 落到最大
//   level——负祝福值也显示满星是旧怪癖, 照实
//   复刻并由面板标注。blessDatas 为空旧
//   blessDatas[0].level 抛 TypeError, 本层返回
//   null (偏离标注)。
// 进度派生 (旧 BlessView.refreshData): 当前星
//   h=BlessConfig[l]、下一星 p=[l+1], 都有时
//   进度 floor(100*(祝福值-h.need)/(p.need-
//   h.need)) 并显示 祝福值/p.need; 满星 (无 p)
//   进度 100 只显示祝福值; txt_desc 在
//   h.blessdown>0 时显示掉星提示 (h 缺失时
//   h.blessdown 解引用抛错, 真实配置 level
//   0-20 连续不触发, 本层容忍透出 null)。
//   星级图标: l>20 太阳/l>10 月亮/l>0 星星,
//   点亮数 l-阈值 (阈值 20/10/0), 图标槽数由
//   皮肤 group_star 决定未核, 本层只透出
//   图标种类与点亮数。
// 红点派生 (旧 isCanBless/isCanBless2/
//   getRedById): isCanBless 先按 BlessConfig
//   升序找当前等级 i (祝福值>=needBlessValue
//   的最高 level, 遇不满足 break; 祝福值<首行
//   need 时 i=0, 与 getStarLev 负值满星不同),
//   需祝福油数 e=(i>5?5:1) 硬编码 (不用
//   blessone/blessten 常量), 背包祝福油
//   (ZAJw.MPDpiB(qatEquipment=0, 269), 269
//   硬编码不用 const itemid) >=e 时红点 1。
//   updateCost 消耗显示却用 const itemid 与
//   blessone (真实值同为 269/1 故一致)。
//   isCanBless2 = isCanAuto ? isCanBless : 0
//   (自动按钮红点); getRedById(id) 仅 id=269
//   时返回 isCanBless 否则 0。配置/祝福值/油数/
//   VIP 未注入透出 null 不冒充 (旧无玩家时
//   isCanBless 跳过等级循环按 e=1 判, isCanAuto
//   解引用 propSet 抛错; 本层统一透出 null,
//   偏离标注)。
// 他人祝福 (OtherPlayerBlessView): 数据来自
//   otherPlayerEquips.propSet.getBless() (他人
//   装备查询下发的属性84) + 同一份 BlessConfig
//   blessDatas, 只读无按钮; 本层星级/进度派生
//   对任意祝福值可用, 面板以 otherValue 透出。
// 安全: 旧 Bless*/OtherPlayerBlessView 类 grep
//   http/report/navigate/window.open 仅
//   BlessAttrItemView.httpTxtParser (Egret 富
//   文本解析器, 非网络), 无第三方上报/跳转;
//   onGetProps 开内部 GaimItemWin 获取途径窗
//   (txt_get 默认隐藏), 不复刻只标注。本层只
//   发游戏包。
//
// 未定性/旧客户端怪癖 (原样复刻或透出, 不编造):
// - 18/1 发送 byte 语义与回包 i32 语义均未
//   定性 (旧恒发 1、回包丢弃), 待零区实测。
// - 祝福成功率/升降值规则不在旧客户端 (祝福油
//   说明文案: 有几率提升/无效或降低), 服务端
//   判定, 本层不推断。
// - attrs type45 文案走 AttributeData 规则未
//   核, 只透出 {type,value} (同经脉/兵魂)。
// - BlessView.refreshData 仅在祝福值变化或为
//   0 时重渲染 (curBlessNum 缓存), effBlessNum
//   升值播 eff_zfu 特效; 本层签名含祝福值
//   等价去重, 特效不复刻。

export const BLESS_ITEM_ID = 269; // 旧硬编码 (const itemid 同值)
export const BLESS_AUTO_INTERVAL_MS = 150; // 旧自动定时

// 星级 (旧 getStarLev): rows 为 BlessConfig 行
// (任意序, 本层按 level 升序; 旧 for..in 整数
// 键升序构建 blessDatas)。无行/值未知返回 null;
// 无区间命中 (满级或负值) 返回最大 level (旧
// 落底怪癖)。
export function blessStarLevel(rows, value) {
  if (!rows?.length || value == null) return null;
  const sorted = [...rows].sort((a, b) => a.level - b.level);
  for (let i = 0; i < sorted.length; i++) {
    const cur = sorted[i].needBlessValue;
    const next = sorted[i + 1]?.needBlessValue;
    if (value >= cur && value < next) return sorted[i].level;
  }
  return Math.max(...sorted.map((r) => r.level));
}

// 红点用当前等级 (旧 isCanBless 循环): 祝福值
// >=needBlessValue 的最高 level, 首行不满足为
// 0 (与星级负值满星不同)。无行时旧循环不执行
// i=0; 值未知返回 null。
export function blessLevelByNeed(rows, value) {
  if (value == null) return null;
  let level = 0;
  const sorted = [...(rows ?? [])]
    .sort((a, b) => a.level - b.level);
  for (const row of sorted) {
    if (!(value >= row.needBlessValue)) break;
    level = row.level;
  }
  return level;
}

// 祝福状态: 18/1 回包最近值/计数 + 配置注入后
// 的星级/进度/红点派生。祝福值本身不存 (权威
// 是属性84, 由调用方传入)。
export class BlessStore {
  constructor() {
    this.lastResult = null; // 18/1 i32 原值 (无命名)
    this.resultCount = 0; // 收到 18/1 次数
    this._conf = null; // 配置查询注入, 见 setConfProviders
  }
  // 注入配置查询: blessRows() -> BlessConfig 行
  // 数组; blessConst() -> {blessone,blessten,
  // itemid,openlv} 或 null。
  setConfProviders(conf) { this._conf = conf; }
  rows() { return this._conf?.blessRows?.() ?? null; }
  constConfig() { return this._conf?.blessConst?.() ?? null; }
  clear() {
    this.lastResult = null;
    this.resultCount = 0;
  }
  starLevel(value) { return blessStarLevel(this.rows(), value); }
  levelByNeed(value) {
    return blessLevelByNeed(this.rows(), value);
  }
  // 进度 (旧 refreshData): {level, cur, next,
  // progressPct, isMax}; 配置/值缺失字段透出
  // null 不冒充。cur/next 为配置行原样透出。
  progress(value) {
    const rows = this.rows();
    const level = blessStarLevel(rows, value);
    if (level == null)
      return { level: null, cur: null, next: null,
               progressPct: null, isMax: null };
    const byLevel = new Map(rows.map((r) => [r.level, r]));
    const cur = byLevel.get(level) ?? null;
    const next = byLevel.get(level + 1) ?? null;
    // 旧 h&&p 才算百分比, 否则进度 100 (满星);
    // cur 缺失旧抛错, 本层 progressPct 透出 null
    const progressPct = cur && next
      ? Math.floor(100 * (value - cur.needBlessValue)
          / (next.needBlessValue - cur.needBlessValue))
      : cur ? 100 : null;
    return { level, cur, next, progressPct,
             isMax: cur ? !next : null };
  }
  // 星级图标 (旧 refreshData): l>20 太阳/l>10
  // 月亮/l>0 星星, 点亮数 l-阈值; l=0 无点亮
  // (全为星星底图)。槽数皮肤决定未核不透出。
  starIcons(level) {
    if (level == null) return null;
    if (level > 20) return { kind: "sun", lit: level - 20 };
    if (level > 10) return { kind: "moon", lit: level - 10 };
    return { kind: "star", lit: Math.max(level, 0) };
  }
  // 红点 (旧 isCanBless): 需油数等级>5 时 5
  // 否则 1 (硬编码); 油数/祝福值未知返回 null。
  canBless({ blessValue = null, itemCount = null } = {}) {
    if (blessValue == null || itemCount == null) return null;
    const level = this.levelByNeed(blessValue);
    const need = level > 5 ? 5 : 1;
    return itemCount >= need ? 1 : 0;
  }
  needItemCount(blessValue) {
    if (blessValue == null) return null;
    return this.levelByNeed(blessValue) > 5 ? 5 : 1;
  }
  // 自动资格 (旧 isCanAuto): VIP>3 或转生>5;
  // 一项已满足即 true, 两项都已知不满足 false,
  // 其余未知透出 null (旧无玩家抛错)。
  canAuto({ vipLevel = null, circle = null } = {}) {
    if ((vipLevel != null && vipLevel > 3)
        || (circle != null && circle > 5)) return true;
    if (vipLevel != null && circle != null) return false;
    return null;
  }
  // 自动按钮红点 (旧 isCanBless2)。
  canBless2(ctx = {}) {
    const auto = this.canAuto(ctx);
    if (auto == null) return null;
    return auto ? this.canBless(ctx) : 0;
  }
  // 旧 getRedById: 仅祝福油 269 有红点。
  redById(itemId, ctx = {}) {
    return itemId === BLESS_ITEM_ID ? this.canBless(ctx) : 0;
  }
  // 派发 sys18; 未知 msg 返回 null。
  apply(sys, msg, r) {
    if (sys !== 18) return null;
    if (msg === 1) {
      const result = r.i32(); // 旧只读丢弃, 无命名不冒充
      this.lastResult = result;
      this.resultCount++;
      return { type: "bless-result", result,
               resultCount: this.resultCount,
               remaining: r.remaining };
    }
    return null;
  }
}
