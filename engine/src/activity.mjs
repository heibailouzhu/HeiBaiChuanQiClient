// 活动消息解码与状态折叠 (离线, 不连服务器)
// 证据: main.min app.TQkyOx (Actvity 系统 sys25, 注册
//   1-12,15; 13/14 无注册无发送), ActvityData (空壳,
//   readData 动态赋字段), YYInfoData/YYMemberInfoData,
//   ISYR 活动类型枚举, Operate 操作枚举 (c* 客户端发 /
//   s* 服务端回)。活动配置: ActivitiesConf/PActivitiesConf/
//   ActivitiesShowConf 三表按序查 ActivityType, 详情表
//   Activity<type>Config[id] (buttoncolor/name 等)。
// 真实字节: 零区 fixture 含 sys25 共 5 帧 (25/3x3+25/1+
//   25/2), 注入真实配置表回放 254/254 全量条目恰好读完、
//   对齐错误 0 (act 18 条/p 12 条, 类型 3/22 无正文分支
//   只读头与旧 switch 一致); 其余消息为合成包验证,
//   待楼主批准零区实测核对。
//
// 未定性/旧客户端怪癖 (原样透出, 不编造):
// - readData 正文布局由配置 ActivityType 决定, 无配置
//   时旧客户端只读头 (id/[openTime]/endTime/redDot);
//   25/1,2 条目带长度前缀, 读偏时按长度 seek 到下一条
//   (旧弹"活动数据错误"提示), 本层同理并计 errors。
// - id=10274 硬编码特例: 头后先读 {sum:u32,state:u8},
//   若配置类型又命中 switch 分支 info 被覆盖。
// - send_25_1 参数分支条件恒真怪癖见 codec.mjs。
// - War 分支 warArr 排序比较器第二条件与第一等价
//   (恒不返回正数), 排序结果依引擎实现, 本层同比较器复刻。
// - 25/6 每包先清 crossServerActID; sKuaFu 成功时旧
//   客户端自动发 33/1 跨服申请, 本层只透出事件标记
//   needsCrossApply, 不自动发 (跨服须楼主批准)。
// - 25/8 旧客户端自动回 send_25_2(actId) 并开活动
//   提示窗/跨服视图; 本层透出 autoRequest, 会话层
//   回 25/2, 不开窗。
// - 25/12 EscapeRoleInfo 只增不清空、去重追加。
// - YY 礼包 (25/3,4-11 发送) 为 YY 渠道残留, 旧
//   客户端还会 window.openYYVip 跳第三方, 不复刻。
// - openTime/endTime 为 mini 时间: 基准 2010-01-01
//   (1262275200 秒) + (u32 & 0x7fffffff) 秒。

export const MINI_TIME_BASE_SEC = 1262275200;
export const miniTimeSec = (v) =>
  MINI_TIME_BASE_SEC + ((v >>> 0) & 0x7fffffff);

// ISYR 活动类型 (值即 ActivityType / 多数活动 id 同值)
export const ACTIVITY_TYPE = {
  PActivity: 1, Appraisal: 2, PActivity3: 3, Worship: 4,
  Inspire: 8, Tower: 9, NightVoma: 11, Material: 12,
  DefendTask: 13, War: 14, WarTask: 15, DonaTion: 16,
  CrossServerChaos: 17, CrossServerNightVoma: 18,
  CrossServerBoss: 19, CrossServerShabak: 21,
  CrossServerWorship: 23, WorldBoss: 25,
  EscapeFromTrial: 26, SecretLandTreasure: 28,
  CumulativeRecharge: 10001, Discount: 10002,
  firstCharge: 10003, sevenDay: 10004, sign: 10005,
  investment: 10006, sports: 10009,
  openServerTreasure: 10010, preferentialGift: 10015,
  exChangeAct: 10017, IndividualsSports: 10019,
  GlobalTreasure: 10020, secondCharge: 10021,
  onlineRewards: 10038, onlineRewardAid: 10408,
  bossFirstKillAid: 10148, equipFirstDropAid: 10149,
};
export const ACTIVITY_TYPE_NAMES = Object.fromEntries(
  Object.entries(ACTIVITY_TYPE).map(([k, v]) => [v, k]));
export function activityTypeName(type) {
  return ACTIVITY_TYPE_NAMES[type] ?? `类型${type}`;
}
// Operate: c* 客户端操作 (25/1 第二字段), s* 服务端
// 回包子类型 (25/6 第二字段)。注意两组数值重叠。
export const OPERATE_C = {
  cEnterFuBen: 1, cGetPhaseAward: 2, cWorship: 3,
  cAppraisal: 4, cPersonBox: 5, cTreasure: 6,
  cGetBonusNum: 7, cInspire: 8, cSign: 10, cReceive: 11,
  cBuy: 12, cBuyInvestment: 13, cReceiveInvestment: 14,
  cSportsReveive: 15, cMaterialMopUp: 16,
  cOpenServerTreasure: 17, cWarBuy: 18, cWarBuyLv: 19,
  cWarTask: 20, cWarOneKeyGetAward: 21, cWarGetAward: 22,
  cWarGetTaskScore: 23, cDonateRank: 24, cExchange: 25,
  cWarShop: 26, cKuaFu: 28,
};
export const OPERATE_S = {
  sPostRankData: 1, sPostMyRankData: 2, sPostFubenResult: 4,
  sWorship: 5, sAppraisal: 6, sNextAwardIndex: 7,
  sjingjiTime: 10, sSendBonusNum: 11, sinspire: 12,
  sSendMonsterNum: 13, szhenyingTime: 14,
  sOpenServerTreasure: 16, sDefendTask: 17,
  sWorldBossTime: 18, sDuoBaoTime: 19, sWarUpdate: 21,
  sShaBakRank: 23, sShaBakMyRank: 24,
  sShaBakNextReward: 25, sKuaFu: 28,
};
const S = OPERATE_S, T = ACTIVITY_TYPE;

// ActvityData 一条: id:u32, [openTime:u32 mini] (仅
// 25/2,4 的 act 列表), endTime:u32 mini, redDot:u8,
// 正文按配置 ActivityType (confFor(id)?.ActivityType)。
// nowMs 供 investment/onlineRewards 相对时间换算。
export function decodeActivityData(r, { withOpenTime = false,
    confFor = null, nowMs = 0 } = {}) {
  const id = r.u32();
  const openTimeRaw = withOpenTime ? r.u32() : null;
  const endTimeRaw = r.u32();
  const redDot = r.i8();
  const conf = confFor?.(id) ?? null;
  const type = conf?.ActivityType ?? null;
  const data = {
    id, activityType: type,
    openTime: openTimeRaw == null ? null : miniTimeSec(openTimeRaw),
    openTimeRaw,
    endTime: miniTimeSec(endTimeRaw), endTimeRaw,
    redDot, info: null, unknown: type == null,
  };
  if (id === 10274) { // 硬编码特例, 可能被下面 switch 覆盖
    data.info = { sum: r.u32(), state: r.i8() };
    data.unknown = false;
  }
  if (type == null) return data;
  switch (type) {
    case T.PActivity: case T.Worship: case T.CrossServerWorship:
    case T.Material:
      data.info = { times: r.i32() }; break;
    case T.Appraisal: {
      const n = r.i32(), item = [];
      for (let i = 0; i < n; i++)
        item.push({ itemID: r.i8(), useNum: r.i32(), allNum: r.i32() });
      data.info = { item }; break;
    }
    case T.Inspire: case T.CrossServerBoss: case T.WorldBoss: {
      const n = r.i8(), item = [];
      for (let i = 0; i < n; i++)
        item.push({ type: r.i8(), value: r.i32(), times: r.i32() });
      data.info = { item }; break;
    }
    case T.CumulativeRecharge: {
      const value = r.u32(), n = r.i8(), info = [];
      for (let i = 0; i < n; i++)
        info.push({ value, id: r.i8(), type: r.i8() });
      data.info = info; break;
    }
    case T.Discount: case T.preferentialGift: {
      const n = r.i8(), info = [];
      for (let i = 0; i < n; i++)
        info.push({ id: r.i8(), times: r.i16() });
      data.info = info; break;
    }
    case T.firstCharge: case T.secondCharge:
      data.info = { sum: r.u32(), state: r.i8() }; break;
    case T.sign:
      data.info = { signStates: r.u32(), awardStates: r.u32(),
                    signdays: r.i8() }; break;
    case T.sevenDay:
      data.info = { dayInfo: r.u32(), loginDay: r.i8() }; break;
    case T.investment: {
      const IsBuy = r.i8(), DayInfo = r.u32(), LoginDay = r.i8();
      const buyTimeRaw = r.u32();
      data.info = { IsBuy, DayInfo, LoginDay, buyTimeRaw,
                    BuyTime: buyTimeRaw * 1000 + nowMs };
      break;
    }
    case T.sports: case T.IndividualsSports: {
      const n = r.i32(), info = [];
      for (let i = 0; i < n; i++)
        info.push({ state: r.i8(), index: r.i32(), value: r.i32() });
      data.info = info; break;
    }
    case T.openServerTreasure: case T.GlobalTreasure:
      data.info = { extractCount: r.u16() }; break;
    case T.War: {
      const warActId = r.i32(), warNum = r.i8(), score = r.i32();
      const tokenLv = r.i32(), goldState = r.i8(), extrState = r.i8();
      const n = r.i8(), warArr = [];
      for (let i = 0; i < n; i++)
        warArr.push({ lv: r.i8(), state: r.i8(), state1: r.i8() });
      // 旧比较器恒不返回正数 (第二条件与第一等价, 复刻)
      warArr.sort((a, b) => (a.lv < b.lv ? -1 : b.lv > a.lv ? 1 : 0));
      data.info = { extrState, goldState, warNum, tokenLv, score,
                    warArr, warActId };
      break;
    }
    case T.WarTask: {
      const warNum = r.i8(), n = r.i8(), taskArr = [];
      for (let i = 0; i < n; i++)
        taskArr.push({ actId: id, index: r.i8(), rate: r.i32(),
                       state: r.i8() });
      data.info = { taskArr, warNum }; break;
    }
    case T.DefendTask:
      data.info = { state: r.i8(), times: r.i32() }; break;
    case T.DonaTion: {
      const myDonaTion = r.i32(), myRanking = r.u16(), n = r.i8();
      const item = [];
      for (let i = 0; i < n; i++)
        item.push({ actorid: r.u32(), value: r.u32(),
                    name: r.string(), playerReg: r.u64(), idx: i + 1 });
      data.info = { myDonaTion, myRanking, item }; break;
    }
    case T.exChangeAct: {
      const n = r.i32(), info = {};
      for (let i = 0; i < n; i++) {
        const eid = r.i8();
        info[eid] = { id: eid, limitCount: r.i32() };
      }
      data.info = info; break;
    }
    case T.onlineRewards: {
      const timeRaw = r.u32(), index = r.i8();
      data.info = { time: timeRaw - Math.floor(nowMs / 1000),
                    timeRaw, index };
      break;
    }
    default:
      // 有配置但类型无正文分支 (如 Tower/PActivity3 等):
      // 旧 switch 无 default, 只读头。
      data.unknown = id !== 10274;
  }
  return data;
}

const decodeRankData = (r) => {
  const n = r.i8(), list = [];
  for (let i = 0; i < n; i++)
    list.push({ playerId: r.u32(), score: r.u32(),
                name: r.string(), playerReg: r.u64() });
  return list;
};
const decodeRewards = (r) => {
  const n = r.i8(), list = [];
  for (let i = 0; i < n; i++)
    list.push({ type: r.u32(), id: r.u32(), count: r.u32() });
  return list;
};

// 活动状态: p 列表 (25/1,3) / act 列表 (25/2,4) / 红点 /
// 排行与结果 / YY 礼包 / 秘境分数等。confFor/buttonColorFor
// 由配置表注入 (config_tables), 缺省无配置只读头。
export class ActivityStore {
  constructor({ confFor = null, buttonColorFor = null,
                now = () => Date.now() } = {}) {
    this.confFor = confFor;
    this.buttonColorFor = buttonColorFor;
    this._now = now;
    this.pActivities = new Map();  // pActvityDatas
    this.activities = new Map();   // actvityDatas
    this.pActRed = {};             // id -> buttoncolor
    this.actRed = {};
    this.pLoaded = false;          // 收到过 25/1
    this.actLoaded = false;        // 收到过 25/2
    this.errors = 0;               // 长度前缀对不齐条数
    this.nextAward = 1;
    this.warActId = 0;
    this.warCurrency = 0;
    this.crossServerActID = 0;
    this.currentActId = 0;
    // 副本 HUD (FuBenView) 消费的最近排行/我的排名:
    // 旧 post_RankData/post_MyRankData 返回值经事件
    // 喂视图, 本层存最近一份供赋值层快照 (含沙巴克
    // post_shaBakRank/MyRank 同形); 未到达 null。
    this.rankRows = null;      // [{playerId,score,name,playerReg}]
    this.myRankParam = null;   // [myScore, myRank]
    this.shabakBoxScore = null; // sShaBakNextReward 的 u32
    this.towerLoaded = false;  // 收到过 sSendMonsterNum
    this.towerMonsterNum = 0;
    this.towerBonusNum = 0;
    this.jingjiDeadlineMs = null;   // 竞技时间 (相对秒换算)
    this.worldBossDeadlineMs = null;
    this.zhenyingDeadlineMs = null;
    this.resultInfo = null;         // 25/7 (旧 resuleInfo)
    this.escapeRoleNum = 0;
    this.escapeRoleInfo = [];       // 只增不清空 (怪癖)
    this.secretBoxScore = 0;
    this.wordsBoxScore = 0;
    this.materialsBoxScore = 0;
    this.yyInfo = null;             // 25/9
    this.yyMemberInfo = null;       // 25/10
    this.yyChaowanInfo = null;      // 25/11
    this.lastOperate = null;        // 25/6 最近子结果
    this.lastTipActId = null;       // 25/8
  }
  setConfProviders({ confFor, buttonColorFor } = {}) {
    if (confFor) this.confFor = confFor;
    if (buttonColorFor) this.buttonColorFor = buttonColorFor;
  }
  // 旧 getActivityInfo: act 优先于 p
  getActivityInfo(id) {
    return this.activities.get(id) ?? this.pActivities.get(id) ?? null;
  }
  get redCount() {
    return Object.values(this.actRed).filter(Boolean).length
      + Object.values(this.pActRed).filter(Boolean).length;
  }
  clear() {
    const keep = { confFor: this.confFor,
                   buttonColorFor: this.buttonColorFor, now: this._now };
    Object.assign(this, new ActivityStore(keep));
  }
  _redFor(data, exclude) {
    if (!data.redDot || exclude.includes(data.id)) return null;
    return this.buttonColorFor?.(data.id) ?? null;
  }
  _put(map, redMap, data, exclude) {
    map.set(data.id, data);
    if (data.activityType === T.War && data.info?.warActId != null)
      this.warActId = data.info.warActId;
    const color = this._redFor(data, exclude);
    if (color) redMap[data.id] = color;
    else if (!data.redDot && redMap[data.id]) redMap[data.id] = 0;
  }
  // 25/1,2 全量: count:i16, 每条 len:u16 (含长度字段
  // 本身) + ActvityData; 读偏 seek 到条尾 (旧怪癖)。
  _applyList(r, withOpenTime, map, redMap, exclude) {
    const count = r.i16();
    let truncated = false;
    for (let i = 0; i < count; i++) {
      const entryStart = r.pos;
      const len = r.u16();
      const end = entryStart + len;
      if (end > r.buf.length) { truncated = true; this.errors++; break; }
      try {
        const data = decodeActivityData(r, { withOpenTime,
          confFor: this.confFor, nowMs: this._now() });
        this._put(map, redMap, data, exclude);
        if (r.pos !== end) { this.errors++; r.pos = end; }
      } catch {
        this.errors++;
        r.pos = end;
      }
    }
    return { count, truncated, loaded: map.size };
  }
  // 派发 sys25; 未知 msg 返回 null (调用方计数)。
  apply(sys, msg, r) {
    if (sys !== 25) return null;
    switch (msg) {
      case 1: { // p 全量 (无 openTime), 红点排除 13/36
        this.pActivities.clear(); this.pActRed = {};
        const res = this._applyList(r, false, this.pActivities,
                                    this.pActRed, [13, 36]);
        this.pLoaded = true;
        return { type: "activity-p-list", ...res };
      }
      case 2: { // act 全量 (带 openTime), 红点排除 13/28-32
        this.activities.clear(); this.actRed = {};
        const res = this._applyList(r, true, this.activities,
                                    this.actRed, [13, 28, 29, 30, 31, 32]);
        this.actLoaded = true;
        return { type: "activity-list", ...res };
      }
      case 3: case 4: { // 单条更新 p / act
        const isAct = msg === 4;
        const data = decodeActivityData(r, { withOpenTime: isAct,
          confFor: this.confFor, nowMs: this._now() });
        this._put(isAct ? this.activities : this.pActivities,
                  isAct ? this.actRed : this.pActRed, data,
                  isAct ? [13, 28, 29, 30, 31, 32] : [13, 36]);
        return { type: isAct ? "activity-update" : "activity-p-update",
                 id: data.id, data, remaining: r.remaining };
      }
      case 5: { // 删除活动 id:u32 (两表+红点)
        const id = r.u32();
        this.activities.delete(id); this.pActivities.delete(id);
        delete this.actRed[id]; delete this.pActRed[id];
        return { type: "activity-delete", id };
      }
      case 6: return this._applyOperate(r);
      case 7: return this._applyResult(r);
      case 8: { // 活动提示: actId:u32 (旧自动回 25/2+开窗)
        this.lastTipActId = r.u32();
        return { type: "activity-tip", id: this.lastTipActId,
                 autoRequest: true };
      }
      case 9: { // YYInfoData
        this.yyInfo = { YYIdentity: r.i8(), YYNoviceGift: r.i8(),
          YYLoginDay: r.i16(), YYLoginGift: r.u32(),
          YYLevelGift: r.u32(), YYNobleGift: r.u32() };
        return { type: "activity-yy-info", ...this.yyInfo };
      }
      case 10: { // YYMemberInfoData (到期时间为 u64)
        this.yyMemberInfo = { isYYVip: r.i8(), YYVipLv: r.i8(),
          YYExpiredTime: r.u64(), newServerGift: r.u32(),
          everyDayGift: r.u32(), everyWeekGift: r.u32() };
        return { type: "activity-yy-member", ...this.yyMemberInfo };
      }
      case 11: {
        this.yyChaowanInfo = { vipGift: r.u32(), dailyGift: r.u32() };
        return { type: "activity-yy-chaowan", ...this.yyChaowanInfo };
      }
      case 12: { // 逃杀存活名单: count:u16, roleId:u32[count]
                 // (只增不清空、去重, 旧怪癖)
        this.escapeRoleNum = r.u16();
        for (let i = 0; i < this.escapeRoleNum; i++) {
          const roleId = r.u32();
          if (!this.escapeRoleInfo.includes(roleId))
            this.escapeRoleInfo.push(roleId);
        }
        return { type: "activity-escape-roles",
                 count: this.escapeRoleNum,
                 roleIds: [...this.escapeRoleInfo] };
      }
      case 15: { // 秘境三分数
        this.secretBoxScore = r.u32();
        this.wordsBoxScore = r.u32();
        this.materialsBoxScore = r.u32();
        return { type: "activity-secret-scores",
                 secretBoxScore: this.secretBoxScore,
                 wordsBoxScore: this.wordsBoxScore,
                 materialsBoxScore: this.materialsBoxScore };
      }
      default: return null;
    }
  }
  // 25/6: actId:u32, sub:u8 (Operate s*), 正文先按配置
  // 类型分支 (排行类), 再按 sub 独立分支 (旧结构)。
  _applyOperate(r) {
    this.crossServerActID = 0; // 每包先清 (怪癖)
    const actId = r.u32(), sub = r.i8();
    const type = this.confFor?.(actId)?.ActivityType ?? null;
    const ev = { type: "activity-operate", actId, sub,
                 activityType: type, result: null };
    if (type != null) {
      const rankTypes = [T.PActivity3, T.NightVoma,
        T.CrossServerChaos, T.CrossServerNightVoma,
        T.EscapeFromTrial];
      const bossTypes = [T.Inspire, T.CrossServerBoss, T.WorldBoss];
      if (rankTypes.includes(type) || bossTypes.includes(type)) {
        if (sub === S.sPostRankData) {
          this.rankRows = decodeRankData(r);
          ev.result = { rank: this.rankRows };
        } else if (sub === S.sPostMyRankData) {
          this.myRankParam = [r.u32(), r.i16()];
          ev.result = { myScore: this.myRankParam[0],
                        myRank: this.myRankParam[1] };
        } else if (sub === S.sNextAwardIndex && rankTypes.includes(type)) {
          this.nextAward = r.i8();
          ev.result = { nextAward: this.nextAward };
        }
      } else if (type === T.CrossServerShabak) {
        if (sub === S.sShaBakRank) {
          this.rankRows = decodeRankData(r);
          ev.result = { rank: this.rankRows };
        } else if (sub === S.sShaBakMyRank) {
          this.myRankParam = [r.u32(), r.i16()];
          ev.result = { myScore: this.myRankParam[0],
                        myRank: this.myRankParam[1] };
        } else if (sub === S.sShaBakNextReward) {
          this.shabakBoxScore = r.u32();
          ev.result = { nextReward: this.shabakBoxScore,
                        nextState: r.i8() };
        }
      }
    }
    if (ev.result == null) {
      switch (sub) {
        case S.sPostFubenResult:
          this.currentActId = actId;
          ev.result = { currentActId: actId }; break;
        case S.sAppraisal:
          ev.result = { appid: r.i32(), issure: r.i8() }; break;
        case S.sWorship:
          ev.result = { idx: r.i8(), issure: r.i8() }; break;
        case S.sjingjiTime:
          r.i8(); // 未命名跳过字节
          this.jingjiDeadlineMs = r.u32() * 1000 + this._now();
          ev.result = { jingjiDeadlineMs: this.jingjiDeadlineMs }; break;
        case S.sSendMonsterNum:
          this.towerMonsterNum = r.i8();
          this.towerLoaded = true;
          ev.result = { towerMonsterNum: this.towerMonsterNum }; break;
        case S.szhenyingTime:
          r.i8();
          this.zhenyingDeadlineMs = r.u32() * 1000 + this._now();
          ev.result = { zhenyingDeadlineMs: this.zhenyingDeadlineMs }; break;
        case S.sSendBonusNum:
          this.towerBonusNum = r.i8();
          ev.result = { towerBonusNum: this.towerBonusNum }; break;
        case S.sinspire: {
          const h = r.i8();
          ev.result = h === 0
            ? { inspireType: r.i8(), value: r.i32(), times: r.i32() }
            : { inspireError: h }; // 1-5 旧提示码, 文案未核
          break;
        }
        case S.sOpenServerTreasure:
          ev.result = { rewards: decodeRewards(r) }; break;
        case S.sDefendTask:
          ev.result = { defendResult: r.i8(), times: r.u32() }; break;
        case S.sWorldBossTime: // 无跳过字节 (与竞技/阵营不同)
          this.worldBossDeadlineMs = r.u32() * 1000 + this._now();
          ev.result = { worldBossDeadlineMs: this.worldBossDeadlineMs };
          break;
        case S.sDuoBaoTime:
          ev.result = { duoBaoTime: miniTimeSec(r.i32() >>> 0) }; break;
        case S.sWarUpdate:
          this.warCurrency = r.i32();
          ev.result = { warCurrency: this.warCurrency }; break;
        case S.sKuaFu: {
          const g = r.i8();
          if (g) ev.result = { kuaFuError: g };
          else {
            this.crossServerActID = actId;
            ev.result = { crossServerActID: actId };
            ev.needsCrossApply = true; // 旧自动发 33/1, 本层不发
          }
          break;
        }
        default:
          ev.unknown = true; // 无配置/未知子类型, 不猜布局
      }
    }
    ev.remaining = r.remaining;
    this.lastOperate = ev;
    return ev;
  }
  // 25/7 副本结算: actid:i32, issuccess:u8, 正文按类型
  _applyResult(r) {
    const actid = r.i32(), issuccess = r.i8();
    const type = this.confFor?.(actid)?.ActivityType ?? null;
    const info = { actid, issuccess, activityType: type };
    if (type === T.PActivity3 || type === T.NightVoma ||
        type === T.CrossServerNightVoma || type === T.CrossServerChaos) {
      info.source = r.u32(); info.rank = r.i16();
    } else if (type === T.Inspire || type === T.CrossServerBoss ||
               type === T.WorldBoss) {
      info.first = r.string(); info.second = r.string();
      info.third = r.string(); info.skill = r.string();
      info.islast = r.u16(); info.rank = r.u16();
    } else if (type === T.EscapeFromTrial) {
      info.rank = r.u32();
      info.first = r.string(); info.second = r.string();
      info.third = r.string();
      info.list = decodeRewards(r);
    } else if (type === T.SecretLandTreasure) {
      info.secretBoxScore = r.u32();
      info.wordsBoxScore = r.u32();
      info.materialsBoxScore = r.u32();
      this.secretBoxScore = info.secretBoxScore;
      this.wordsBoxScore = info.wordsBoxScore;
      this.materialsBoxScore = info.materialsBoxScore;
    } else info.unknown = true;
    this.resultInfo = info;
    return { type: "activity-result", ...info, remaining: r.remaining };
  }
}
