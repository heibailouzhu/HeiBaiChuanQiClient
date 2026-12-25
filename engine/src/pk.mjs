// PK 模式 (sys24) 状态折叠
// (离线, 不连服务器)
// 证据: 旧 app.PkMgr
// (sysId=PK=24) 全部内容:
// 无字段、无下行注册
// (YrTisc 一次未调), 只有
// 发送 s_24_3(mode):
// writeByte(mode)。调用点:
// - 桌面 MainBottomView:
//   pkArr 六项 (index1-6,
//   img m_t_ms_heping/
//   zudui/hanghui/didui/
//   quanti/zhenying),
//   patternButton 点开下拉
//   只给 slice(0,len-1)
//   即 1-5 可选, 6 阵营
//   仅作当前模式图标展示
//   不可选; _pkClickFunction
//   e.index 真值才发
//   s_24_3(e.index) (index0
//   不发)。Alt+H 循环切换:
//   在 pkArr[0..4] 找当前
//   AP_PK_MODE 位置 a,
//   s=a+1, s==5 置 0,
//   s%=6, 发 pkArr[s].index
//   (当前 6/0/未知找不到
//   s=0 发 1; 当前 5 发 1,
//   永不循环到 6)。
// - 手机 PhoneAtkModelView/
//   PhoneMainView: pkArr
//   同六项 (img m_heping
//   等), 只绑 pkImage1-5
//   点击直发 1-5 后关组;
//   当前模式图标加后缀
//   1 高亮+pkbg, model
//   Button 图标加后缀 2,
//   均 6>d 才设 pkImage,
//   模式 6 只换 modelButton
//   图标。
// - 当前模式回读走属性
//   AP_PK_MODE=45
//   (PropertySet.getPKtype),
//   属性变化 Nzfh 发
//   PLAYER_PK_MODE 事件
//   (MagicBossInfoShowView
//   监听: 变 5 且 snatch
//   Player 时抢 Boss)。
//   本层由调用方注入属性
//   值派生, 不自存模式。
// - 模式 1 和平: 点人/
//   自动 PK/挂机锁人时旧
//   弹「当前为和平攻击
//   模式」拦截 (eGgn/
//   GeneralAckRuleIcon/
//   PhoneMainView); 模式 5
//   全体: 自己宠物可被
//   选为目标 (isMyPet 且
//   5!=mode 才跳过);
//   模式 3 行会: 自动战斗
//   跳过同行会玩家
//   (qTVCL)。其余模式
//   语义服务端判定, 本层
//   只透出 gloss (和平为
//   旧文案实证, 组队/行会/
//   敌对/全体/阵营由图标
//   拼音名 gloss)。
// 下行怪癖: 零区 fixture
// 有真实 S 24/3 两帧
// (进图洪峰 payload i8
// 0 后 1), 旧 PkMgr 未
// 注册 handler, 旧客户端
// 按未注册消息丢弃;
// 语义未命名不猜, 本层
// 原样折叠计数+末值透出
// (恰好读完 1 字节)。
// 安全: PkMgr/MainBottom
// View/PhoneAtkModelView/
// PhoneMainView grep http/
// report/navigate/window
// .open/ExternalInterface/
// location/XMLHttpRequest
// 无命中 (PhoneMainView
// 仅 SkillLocationConf 含
// location 子串), 无第三
// 方上报/跳转; 本层只发
// 游戏包。
// 未定性: 下行 24/3 语义
// (0/1)、模式 6 阵营如何
// 进入 (服务端/活动设)、
// 模式 2/4 判定细节。

export const PK_MODES = [
  { index: 1, label: "和平",
    img: "m_t_ms_heping",
    phoneImg: "m_heping",
    selectable: true },
  { index: 2, label: "组队",
    img: "m_t_ms_zudui",
    phoneImg: "m_zudui",
    selectable: true },
  { index: 3, label: "行会",
    img: "m_t_ms_hanghui",
    phoneImg: "m_hanghui",
    selectable: true },
  { index: 4, label: "敌对",
    img: "m_t_ms_didui",
    phoneImg: "m_didui",
    selectable: true },
  { index: 5, label: "全体",
    img: "m_t_ms_quanti",
    phoneImg: "m_quanti",
    selectable: true },
  { index: 6, label: "阵营",
    img: "m_t_ms_zhenying",
    phoneImg: "m_zhenying",
    selectable: false },
];
export const PK_PEACE_TIP =
  "当前为和平攻击模式";
export const pkModeOf = (index) =>
  PK_MODES.find((m) => m.index === index)
  ?? null;
export const pkModeLabel = (index) =>
  pkModeOf(index)?.label ?? null;

// 旧 Alt+H 循环 (照实):
// 只在前 5 项找当前, 下一
// 项下标 s=a+1, 5->0,
// %=6; 找不到 (6/0/未知)
// s=0 发 1。
export function nextPkModeCycle(current) {
  let s = 0;
  for (let a = 0;
       a < PK_MODES.length - 1; a++)
    if (PK_MODES[a].index === current) {
      s = a + 1; break;
    }
  if (s === 5) s = 0;
  s %= PK_MODES.length;
  return PK_MODES[s].index;
}

// 当前模式派生 (旧 pattern
// Button/modelButton 图标:
// 命中才换, 未知图标不变
// 本层 icon=null 透出)。
export function pkModeState(propPkMode) {
  const mode = pkModeOf(propPkMode);
  return {
    mode: propPkMode ?? null,
    known: !!mode,
    label: mode?.label ?? null,
    icon: mode?.img ?? null,
    phoneIcon: mode
      ? mode.phoneImg + "2" : null,
    selectable: mode?.selectable ?? false,
    // 模式 1 点人/自动 PK
    // 旧拦截弹和平提示
    peaceBlock: propPkMode === 1,
    peaceTip: propPkMode === 1
      ? PK_PEACE_TIP : null,
  };
}

export class PkStore {
  constructor() { this.clear(); }
  clear() {
    this.loaded = false;
    // 未注册下行 24/3 折叠
    // (旧丢弃, 本层透出)
    this.downlinkCount = 0;
    this.downlinkValue = null;
  }
  // 派发 sys24; 只有未注册
  // 下行 24/3 (payload i8
  // 原样透出不猜语义),
  // 其余返回 null。
  apply(sys, msg, r) {
    if (sys !== 24 || msg !== 3)
      return null;
    this.loaded = true;
    const value = r.remaining > 0
      ? r.i8() : null;
    this.downlinkCount++;
    this.downlinkValue = value;
    return { type: "pk-downlink",
             sys, msg, value,
             count: this.downlinkCount,
             unregistered: true,
             remaining: r.remaining };
  }
}
