// 排行榜消息解码与状态折叠 (离线,
// 不连服务器)。证据: main.min
// app.RankData (dicName/dicRank/type,
// tabBarTxt=["等级榜"], RANK_TYPE=5
// 只注册 RANK_LEVE 一类按钮) +
// Nzfh.send_0_23/post_s_0_71 +
// RankView/RankBtnListView/
// RankListView/RankListItemView
// (赋值层见 rank_skin_data.mjs)。
// 注意与膜拜榜 26/65 区分: RankView
// 数据走 sys0: 发送 0/23 type:i16 +
// count:i8 (默认 100), 回包 0/71
// type:i16, count:i8, 条目
// {rank=序号+1, playerId:u32,
// level:u32, name:string,
// circle:u32, superPL:u32,
// sexjob:string, guildName:string,
// vipLv:string}, 尾随 myValue:u32 +
// myRank:i16 -> dicRank[type]=
// {list, myData:{rank:myRank,
// value:myValue}}, 并置
// rankModel.type=type。
// 怪癖照录:
// - superPL 非 QQGame(10006)/YY
//   (10000) 平台读后清零 (logo
//   恒隐); pfID 未注入 (null) 时
//   本层保留原值并在事件标
//   superPLKept, 不冒充已清零。
// - send_0_23 有 600000ms 缓存节流:
//   同 type 记录未过期只发
//   RANK_SHOW_LIST 事件用缓存
//   dicRank 重绘、不发包; 首次
//   (无记录) 先调回调 n() 再发包,
//   已过期只更新记录不调回调
//   (回调里 setRankListData 用旧
//   dicRank 先绘一帧怪癖)。本层
//   rankRequestDecision 复刻判定,
//   发包由会话层执行。
// - dicRank 按 type 整表替换,
//   旧 type 残留不清 (切回按钮
//   先绘旧榜)。
// 安全: 旧排行榜代码无第三方上报/
// 外链 (右键菜单私聊/查看/好友/
// 组队/交易均为游戏内动作, 见
// rank_skin_data 交互层清单),
// 本层只发游戏包。

export const RANK_PF_YY = 10000;
export const RANK_PF_QQGAME = 10006;
export const RANK_CACHE_MS = 600000;

// RankDetailType (本窗可达 0-3 与
// 单职业 5; 4 膜拜/8/9 跨服/1001+
// 活动榜为他窗)
export const RANK_TYPE = {
  rtAllLevel: 0, rtWarriorLevel: 1,
  rtMagicianLevel: 2, rtWizardLevel: 3,
  rtMoBaiRankList: 4,
  rtPhyAtkMaxRankList: 5,
  rtMagicAtkMAxRankList: 6,
  rtWizardAtkMaxRankList: 7,
  CrossServerAllLevel: 8,
  CrossServerMoBaiRankList: 9,
};

// 旧 RankView.callfunc 按钮下标 ->
// RankDetailType: 单职业 btn2
// (物攻榜) 先改 4 再 e>=4 时 +1
// 得 5; 普通按钮 0-3 直达
// rtAllLevel..rtWizardLevel,
// 攻击榜 5/6/7 普通模式不可达
// (valueStr 物攻/魔法/道术分支
// 普通模式为死代码, 单职业仅
// 物攻可达)。
export function rankTypeForBtn(
    btnIndex, gameMode = null) {
  let e = btnIndex;
  if (gameMode === 1 && e === 2) e = 4;
  if (e >= 4) e += 1;
  return e;
}

export class RankStore {
  constructor({ pfID = null } = {}) {
    this.pfID = pfID;
    this.dicRank = {}; // type -> {list,myData}
    this.type = RANK_TYPE.rtAllLevel;
    this.recordObj = {}; // type -> 上次请求时刻
  }
  setPfID(pfID) { this.pfID = pfID; }
  entry(type) {
    return this.dicRank[type] ?? null;
  }
  clear() {
    this.dicRank = {};
    this.type = RANK_TYPE.rtAllLevel;
    this.recordObj = {};
  }
  // 旧 send_0_23 节流判定: 返回
  // {send, callbackFirst, cached}
  // send=真发包, callbackFirst=
  // 首次先调回调再发包,
  // cached=只发 RANK_SHOW_LIST
  // 用缓存重绘。now 由调用方注入
  // (旧 egret.getTimer)。
  requestDecision(type, now,
      { cacheMs = RANK_CACHE_MS } = {}) {
    if (this.recordObj[type]) {
      if (!(now - this.recordObj[type]
            > cacheMs))
        return { send: false,
          callbackFirst: false,
          cached: true };
      this.recordObj[type] = now;
      return { send: true,
        callbackFirst: false,
        cached: false };
    }
    this.recordObj[type] = now;
    return { send: true,
      callbackFirst: true, cached: false };
  }
  // 派发 sys0; 只认 71, 其余 null。
  apply(sys, msg, r) {
    if (sys !== 0 || msg !== 71)
      return null;
    const type = r.i16(), count = r.i8();
    const list = [];
    let superPLKept = 0;
    for (let i = 0; i < count; i++) {
      const entry = {
        isSelected: 0, rank: i + 1,
        playerId: r.u32(), level: r.u32(),
        name: r.string(), circle: r.u32(),
        superPL: r.u32(),
        sexjob: r.string(),
        guildName: r.string(),
        vipLv: r.string(),
      };
      if (this.pfID == null) {
        if (entry.superPL) superPLKept++;
      } else if (this.pfID !== RANK_PF_QQGAME
          && this.pfID !== RANK_PF_YY) {
        entry.superPL = 0;
      }
      list.push(entry);
    }
    const value = r.u32(), rank = r.i16();
    const data = { list,
      myData: { rank, value } };
    this.dicRank[type] = data;
    this.type = type;
    return { type: "rank-list",
      rankType: type, count, list,
      myData: data.myData, superPLKept };
  }
}
