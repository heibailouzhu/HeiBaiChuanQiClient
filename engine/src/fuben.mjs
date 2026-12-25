// 副本 (fuben) 消息解码与状态折叠
// (离线, 不连服务器)
// 证据: 旧客户端 app.FuBenMgr
//   (sysId=FUBEN=20, 注册 post_g20_4/
//   post_20_5, 发送 send_20_1/2/3 各
//   writeInt) + app.FuBenView (副本内
//   HUD: PActivity/Material 分支订阅
//   post_g20_4 updateFbTime +
//   post_20_5 updatefbData, 其余分支
//   走 sys25 活动排行/积分, 非 sys20)
//   + app.GameMapInfo (fubenID 来自
//   0/13 切图包 mapID 后 readShort,
//   setter 变化时清 currentActId +
//   FuBenMgr.timeRemaining=0, >0 开
//   FuBenView, =0 关; getAACamp 读
//   StaticFubens[fubenID].warType)
//   + app.Nzfh 切图尾部 (StaticFubens
//   [fubenID].onHook 开挂机 +
//   delayOnHook 赋值) + 发送调用点:
//   send_20_2 退出副本 (MainBottomView/
//   PhoneMainView suitBtn 仅 fubenID>0
//   可见, CautionView language_Tips48
//   确认后发; FightResultWin suitBtn/
//   自动倒计时到点亦发), send_20_3
//   仅 FightResultWin resultType==1
//   (issuccess=1 胜利, result_win 图)
//   时在 send_20_2 前发, 语义未命名
//   不冒充领奖; send_20_1 生产代码
//   无调用点, 仅 DebugView btn1 手填
//   输入发送, 语义未定性只透出编码。
//   FuBenRankView/FubenRankPagView/
//   FubenScoreView 等排行/奖励窗数据
//   走 sys25/sys26/sys0, 非 sys20,
//   不在本层 (活动/全局已接入)。
// 配置: StaticFubens[fbid]{fbname,
//   fbConfType, destoryTime(原文拼写),
//   reliveConfId, enterType?, scenes?,
//   defSceneID?, onHook?, delayOnHook?,
//   warType?, kickTime?, timeOut?,
//   consumeList?} + FubenType1/2/3Conf
//   [fbId]{fbRefresh?, fbEnterLimit?,
//   fbEnterPass?}。本地真实 config 核:
//   StaticFubens 26 行 fbid0-25 (0 主
//   场景 fbConfType0), fbConfType1 七
//   行 (1/14-19) 与 FubenType1Conf 键
//   全等, type2 八行 (2/6/20-25) 与
//   FubenType2Conf 键全等, type4 十行
//   (3/4/5/7-13) 无 FubenType4Conf
//   表, type3 无行但 FubenType3Conf
//   有孤行 fbId22 (其 StaticFubens
//   fbConfType=2); warType 仅 6/21 两
//   行 =1, onHook 16 行 =1 其中 9 行
//   带 delayOnHook=1。旧客户端实际
//   消费字段只有 warType/onHook/
//   delayOnHook, FubenType*Conf 与
//   fbname 等无客户端消费点 (疑服务
//   端投影), 本层只透出不编造语义。
//   配置本体不入仓。
// 消息布局 (字段序/宽度逐 handler 核):
// - 20/4 副本剩余时间: seconds:i32
//   (readInt)。折叠: timeRemaining =
//   1000*seconds + egret.getTimer()
//   (本层注入 now 时钟同域毫秒);
//   负数/0 照设过去时刻不钳制。
//   视图 updateFbTime: e =
//   timeRemaining-getTimer()>>0,
//   fubenID>0 && e>0 才显倒计时,
//   每秒 language_Common_65 +
//   getFormatBySecond(floor(e/1e3))
//   (文案/格式未核, 面板只给秒数)。
//   无拉取包, 服务端推送; FuBenView
//   打开不发 sys20 只订阅+刷一次。
// - 20/5 波次/剩余怪: curWave:i8,
//   allWave:i8, surplusMonNum:i8
//   (readByte 有符号)。折叠: handler
//   返回新对象, 视图 updatefbData
//   显 waveNum/monsterNum 两组
//   (language_Common_101/102 文案
//   未核只透出键名)。fubenID 变化
//   旧不清波次数据 (只清
//   timeRemaining/currentActId),
//   离开副本波次残留怪癖照实保留。
// 发送 (各 writeInt fubenID):
// - 20/1: 仅 DebugView, 语义未定性。
// - 20/2: 退出副本 (确认窗后发
//   GameMap.fubenID)。
// - 20/3: 胜利结算窗退出前先发
//   (resultType==1), 语义未命名;
//   失败 (resultType!=1) 只发 20/2。
// 红点: FuBenMgr 无红点逻辑。
// 安全: 旧 FuBenMgr/FuBenView/
//   FuBenRankView/Fuben*View/
//   StaticFubens/FubenType*Conf/
//   FightResultWin/DebugView/
//   GameMapInfo 类 grep http/report/
//   navigate/window.open/
//   ExternalInterface/location/
//   XMLHttpRequest 无命中, 无第三方
//   上报/跳转; 本层只发游戏包。
//
// 未定性/旧客户端怪癖 (原样复刻或透出):
// - 20/1 语义未定性 (仅调试窗发送);
//   20/3 语义未命名 (胜利退出前发)。
// - GameMap._fubenID 构造未初始化
//   (undefined), 首次切图 setter 必
//   触发清零; 本层 fubenID 初值
//   null 透出未知, setFubenID 变化
//   清 timeRemaining 不清波次。
// - timeRemaining 是 getTimer 域
//   截止时刻非剩余秒数, fubenID
//   变化被清 0 后 e 为负不显倒计时。
// - 波次三字段 i8 有符号, >127 怪
//   数溢出为负照实透出不钳制。
// - fbConfType4 无对应类型表,
//   FubenType3Conf fbId22 孤行;
//   destoryTime 拼写照配置原文。

export class FubenStore {
  constructor({ now = () => Date.now() } = {}) {
    this._now = now;
    this._conf = null;
    this.clear();
  }
  // 注入配置查询: staticFubenRow(fbid)/
  // staticFubenRows()/fubenView(fbid),
  // 见 config_tables。
  setConfProviders(conf) { this._conf = conf; }
  staticFubenRow(fbid) {
    return this._conf?.staticFubenRow?.(fbid)
      ?? null;
  }
  staticFubenRows() {
    return this._conf?.staticFubenRows?.()
      ?? null;
  }
  fubenView(fbid) {
    return this._conf?.fubenView?.(fbid)
      ?? null;
  }
  clear() {
    this.fubenID = null; // 旧 undefined
    this.timeRemaining = 0; // 截止时刻 ms
    this.wave = null; // {curWave,allWave,
                      //  surplusMonNum}
    this.timeLoaded = false; // 收到过 20/4
    this.waveLoaded = false; // 收到过 20/5
  }
  get inFuben() {
    return this.fubenID != null
      && this.fubenID > 0;
  }
  // 旧 GameMapInfo.fubenID setter 子集:
  // 变化清 timeRemaining (currentActId
  // 清理由会话层做), 波次不清。返回
  // 是否变化。
  setFubenID(fubenID) {
    if (this.fubenID === fubenID) return false;
    this.fubenID = fubenID;
    this.timeRemaining = 0;
    return true;
  }
  // 旧 updateFbTime 的 e: >>0 截断
  // int32; 未收到 20/4 时
  // timeRemaining=0, e 为负。
  remainingMs(nowMs = this._now()) {
    return (this.timeRemaining - nowMs) >> 0;
  }
  // 旧倒计时可见条件 fubenID>0 && e>0;
  // 秒数 floor(e/1e3) 同 updateTime。
  countdown(nowMs = this._now()) {
    const e = this.remainingMs(nowMs);
    const visible = this.inFuben && e > 0;
    return { visible, remainingMs: e,
             remainingSec: visible
               ? Math.floor(e / 1000) : null };
  }
  // 旧 getAACamp: 配置未注入透出 null;
  // 注入后无行 false, warType==1 true。
  aaCamp() {
    if (!this._conf?.staticFubenRow)
      return null;
    const row = this.staticFubenRow(
      this.fubenID);
    return row ? row.warType === 1 : false;
  }
  // 旧 Nzfh 切图: row 存在才赋值
  // delayOnHook (缺字段赋 undefined
  // 怪癖, 本层透出 null 并标
  // hasRow); onHook 真值开挂机。
  onHookInfo() {
    if (!this._conf?.staticFubenRow)
      return null;
    const row = this.staticFubenRow(
      this.fubenID);
    if (!row) return { hasRow: false,
                       onHook: false,
                       delayOnHook: null };
    return { hasRow: true,
             onHook: !!row.onHook,
             delayOnHook:
               row.delayOnHook ?? null };
  }
  // 派发 sys20; 未注册 msg 返回 null。
  apply(sys, msg, r) {
    if (sys !== 20) return null;
    if (msg === 4) {
      const seconds = r.i32();
      this.timeRemaining =
        1000 * seconds + this._now();
      this.timeLoaded = true;
      return { type: "fuben-time", seconds,
               timeRemaining:
                 this.timeRemaining,
               fubenID: this.fubenID,
               remaining: r.remaining };
    }
    if (msg === 5) {
      const curWave = r.i8();
      const allWave = r.i8();
      const surplusMonNum = r.i8();
      this.wave = { curWave, allWave,
                    surplusMonNum };
      this.waveLoaded = true;
      return { type: "fuben-wave",
               ...this.wave,
               fubenID: this.fubenID,
               remaining: r.remaining };
    }
    return null;
  }
}
