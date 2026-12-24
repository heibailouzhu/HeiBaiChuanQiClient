// 成就/勋章消息解码与状态折叠 (离线, 不连服务器)
// 证据: 旧客户端 app.AchievementMgr (sysId=28, 注册
//   post_AchievemnetInfo/Result/RedPot +
//   post_AchieveGetMedalData/MedalUpLevel, 发送
//   sendAchievementList/GetGift/sendRedDot/
//   sendMedalGetData/sendMedalUpLevel) +
//   AchievementData/GiftData + AchievementView/
//   AchievementItemView/AchieveOptTarBtnItemView。
//   配置三表: AchievePageConfig[id]{id,page 页名};
//   AchieveConfig[page][id]{id,page,name,achievement,
//   parameter1,preachievement?,type1{type,value[]},
//   award[{type,id,count}]}; MedalConfig[level]
//   {level,medal,nextmedal,nextlevel?,openday?,circle?,
//   popularity?,needitem[],achievementid[]}。
//   本地真实 config 核: 5 页 (页1-5) 共 268 成就
//   (24/43/86/109/6), 勋章 level 0-7 (7 为满级
//   nextmedal=0 无 needitem; 配置本体不入仓)。
// 消息布局 (readByte i8 / readInt i32):
// - 28/1 成就列表: pageIndex:i8, count:i32, 条目
//   {id:i32, condition1:i32, complete1:i32,
//   condition2:i32, complete2:i32, nSate:i8}[count]
//   整表替换 (只含当前页; 切页重拉覆盖)。nSate:
//   0 未达成 / 1 可领取 / 其余已领取 (ItemView)。
//   发送 sendAchievementList(page) writeByte(page),
//   AchievementView 打开/切页发 (页 id 取
//   AchievePageConfig 行 id)。
// - 28/2 领奖回包: id:i32, errorCode:i8; errorCode=0
//   时旧 Mgr 立即 sendRedDot() (28/3), 本层透出
//   autoRequestRedDot 由会话补发; errorCode=1 视图弹
//   language_Achievement_GetGiftFail 且不刷新列表,
//   其余码视图照常重拉当前页列表 (本层透出
//   refreshList, 切片/会话不自动重拉, 标注差异:
//   旧视图 optTab.selectedItem 决定页, 本层不知
//   UI 选中页)。发送 sendAchievementGetGift(id)
//   writeInt(id), 仅 nSate=1 行按钮发。
// - 28/3 页红点: count:i8, pageId:i8[count] 整表
//   替换 pageReds; findPageIndex(page) 在表内返回
//   1 否则 0 (页签红点)。发送 sendRedDot 空载荷。
//   真实字节: 零区 fixture 进图洪峰服务端主动下发
//   28/3 共 181 条 (payload 只有 [1]/[1,2]/[1,2,3]/
//   [1,2,3,4] 四种), 全部恰好读完回归。
// - 28/11 勋章数据: curMedalLevel:i32, count:i8,
//   条目 {id:i32, state:i32}[count] 整表替换
//   achievesState, 每条 type 硬编码 3, content=
//   language_Achieve_Medal_CostFinishAch_text+
//   AchieveConfig 查得的成就名 (跨页查 getAchieveConf,
//   查不到 content 为假值); 本层经 setConfProviders
//   注入 achieveNameFor 存 name, content 由面板拼
//   「完成成就：<name>」, 未注入/查不到 name=null
//   不冒充。发送 sendMedalGetData 空载荷
//   (AchievementView 切勋章页签发)。
// - 28/12 勋章升级回包: curMedalLevel:i32,
//   medalUpResult:i8。发送 sendMedalUpLevel 空载荷。
// 安全: 旧 Achievement*/Achieve*/Medal* 类文件 grep
//   http/report/navigate 均 0 命中, 无第三方上报/
//   跳转, 本层只发游戏包。
//
// 未定性/旧客户端怪癖 (原样复刻或透出, 不编造):
// - 28/1 count 为 i32 但条目 nSate i8; count 负数
//   循环不执行、列表已清空 (复刻: 先读 pageIndex/
//   count 再清表, 同旧顺序)。
// - 列表排序 getAchievementList 原地 sort: nSate=1
//   在前, 其次 nSate=0, 其余最后, 同组 id 升序;
//   比较器同 id 返回 undefined (JS 当 0)。本层
//   sortedList 返回排序副本不改原表 (差异标注,
//   顺序结果一致)。
// - 28/2 成功不改本地条目 nSate (Mgr 无折叠;
//   ItemView.updateAchieveState 置 2 无任何调用方
//   为死代码), 靠视图重拉 28/1 刷新 (复刻透出)。
// - 28/12 medalUpResult 旧代码只存不用 (视图绑
//   post_AchieveMedalUpLevel 重跑 initMadel, 用新
//   curMedalLevel + 旧 achievesState 拼条件行,
//   不重拉 28/11); 本层透出 result 与
//   achievesStateStale:true 标注。
// - 进度文案 (ItemView.dataChanged): condition1 与
//   condition2 都非 0 时任一达成显示 1/1 否则 0/1;
//   只有 condition1 显示 complete1/condition1
//   (达成钳到 condition1, 旧代码原地改 complete1,
//   本层只派生显示不改 Store); condition1=0 走
//   complete2/condition2 (两者都 0 显示 0/0 且判
//   达成, 复刻)。achievementProgress 派生。

export const ACHIEVE_STATE = { 0: "incomplete", 1: "claimable" };

// 进度派生 (旧 AchievementItemView.dataChanged, 见文件头)。
export function achievementProgress(entry) {
  const { condition1: c1, complete1: d1,
          condition2: c2, complete2: d2 } = entry;
  if (c1 && c2) {
    const reached = c1 <= d1 || c2 <= d2;
    return { text: reached ? "1/1" : "0/1", reached };
  }
  if (c1) {
    const reached = c1 <= d1;
    return { text: `${reached ? c1 : d1}/${c1}`, reached };
  }
  const reached = c2 <= d2;
  return { text: `${reached ? c2 : d2}/${c2}`, reached };
}

// 成就状态: 当前页列表 + 页红点 + 勋章 (旧 Mgr 字段)。
export class AchievementStore {
  constructor() {
    this.pageIndex = null;
    this.list = [];
    this.loaded = false;
    this.pageReds = [];
    this.redsLoaded = false;
    this.giftData = null; // {id, errorCode}
    this.curMedalLevel = null;
    this.achievesState = []; // {id, state, type:3, name}
    this.medalUpResult = null;
    this.medalLoaded = false;
    this._achieveNameFor = null; // (id) -> name|null
  }
  // 注入配置查询后 28/11 条目才带成就名 (见文件头)。
  setConfProviders({ achieveNameFor = null } = {}) {
    this._achieveNameFor = achieveNameFor;
  }
  // 排序副本: 可领取 > 未达成 > 已领取, 同组 id 升序
  // (旧 getAchievementList 原地 sort, 顺序一致)。
  sortedList() {
    const rank = (e) => (e.nSate === 1 ? 0 : e.nSate === 0 ? 1 : 2);
    return [...this.list].sort(
      (a, b) => rank(a) - rank(b) || a.id - b.id);
  }
  // 旧 findAchievementListIsGet: 当前页有可领取。
  hasClaimable() { return this.list.some((e) => e.nSate === 1); }
  // 旧 findPageIndex: 页在红点表内返回 1 否则 0。
  pageRed(page) { return this.pageReds.includes(page) ? 1 : 0; }
  getById(id) { return this.list.find((e) => e.id === id) ?? null; }
  clear() {
    this.pageIndex = null;
    this.list = [];
    this.loaded = false;
    this.pageReds = [];
    this.redsLoaded = false;
    this.giftData = null;
    this.curMedalLevel = null;
    this.achievesState = [];
    this.medalUpResult = null;
    this.medalLoaded = false;
  }
  // 派发 sys28; 未知 msg 返回 null。
  apply(sys, msg, r) {
    if (sys !== 28) return null;
    if (msg === 1) {
      this.pageIndex = r.i8();
      const count = r.i32();
      this.list = []; // 旧读完 pageIndex/count 才清表
      for (let i = 0; i < count; i++) {
        this.list.push({
          id: r.i32(), condition1: r.i32(), complete1: r.i32(),
          condition2: r.i32(), complete2: r.i32(), nSate: r.i8(),
        });
      }
      this.loaded = true;
      return { type: "achievement-list", pageIndex: this.pageIndex,
               count, total: this.list.length,
               claimable: this.list.filter((e) => e.nSate === 1).length,
               achievements: this.sortedList() };
    }
    if (msg === 2) {
      const id = r.i32(), errorCode = r.i8();
      this.giftData = { id, errorCode };
      return { type: "achievement-gift", id, errorCode,
               ok: errorCode === 0,
               tip: errorCode === 1
                 ? "language_Achievement_GetGiftFail" : null,
               autoRequestRedDot: errorCode === 0,
               refreshList: errorCode !== 1 };
    }
    if (msg === 3) {
      const count = r.i8();
      this.pageReds = [];
      for (let i = 0; i < count; i++) this.pageReds.push(r.i8());
      this.redsLoaded = true;
      return { type: "achievement-red-dots", count,
               pageReds: [...this.pageReds] };
    }
    if (msg === 11) {
      this.curMedalLevel = r.i32();
      const count = r.i8();
      this.achievesState = [];
      for (let i = 0; i < count; i++) {
        const id = r.i32(), state = r.i32();
        this.achievesState.push({
          id, state, type: 3,
          name: this._achieveNameFor?.(id) ?? null,
        });
      }
      this.medalLoaded = true;
      return { type: "medal-data",
               curMedalLevel: this.curMedalLevel, count,
               achievesState: [...this.achievesState] };
    }
    if (msg === 12) {
      this.curMedalLevel = r.i32();
      this.medalUpResult = r.i8();
      return { type: "medal-up-level",
               curMedalLevel: this.curMedalLevel,
               result: this.medalUpResult,
               achievesStateStale: true };
    }
    return null;
  }
}
