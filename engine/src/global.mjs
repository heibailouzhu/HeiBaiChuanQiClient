// 全局 (global) 消息解码与状态折叠 (离线, 不连服务器)
// 证据: 旧客户端 app.edHC (sysId=Global=26, 注册
//   post_26_7/8/28/40/44/45/46/65/66/78/79/80/81/82/
//   83/85/86/87/93/94/95 共 21 对, 其中 87 与 65 共用
//   post_26_65 排行榜 handler; 发送 send_26_4/6/7/8/40/
//   44(sendNearPlayerList)/45/46/61/62/63/64/65/66/67/
//   68/69/70/71/72/73/94 共 22 对) + app.GlobalData
//   (serverTimeBase/serverID/sectionOpenDay/roleCircle)
//   + app.OtherPlayerInfos (排行榜/沙城条目内嵌, 复用
//   equip.mjs decodeOtherPlayerInfos) + app.NWRFmB
//   dummy 假人列表 (93/94/95) + 各发送点视图
//   (WorshipWin/CrossServerWorshipWin 排行榜膜拜,
//   ShaChengStarcraftWin 沙城, FubenRankPagView 行会榜,
//   CumulativeOnlineView 累计在线, ActivityWlelfareView
//   福利卡/激活码/摇钱树, QQBlueDiamondView 蓝钻,
//   ChangeNameWin 改名, GuanZhiView 官职, ViolentStateWin
//   狂暴, WashRedNameView 洗红名计数, FriendView/TeamView
//   附近玩家, RoleCircleView/CircleMgr 各转人数)。
// 配置: SystemOpen/SystemOpenMain/LevelUpExp/
//   OfficeConfig/PopupConfig/GetItemRouteConfig/
//   MoneytreeconstConfig/OnlineTimeRewardConfig/
//   LevelBlueDiamondConfig/BlueDiamondDailyConfig。
//   本地真实 config 核 (242 表): SystemOpen 22 行
//   id1-22 (hierarchy1 六行 1/5/9/11/15/19, 其余
//   hierarchy2; SystemOpenEnum 只到 17, 配置多出
//   18-22 神魔/兵魂等), SystemOpenMain 6 行 id1-6
//   sub 合计 14 项, LevelUpExp 1000 行 level0-999,
//   OfficeConfig 28 行 officelevel1-28, PopupConfig
//   4 行 (ConditionType 全 2, levellimit 全 999,
//   opelimit 全 []), GetItemRouteConfig 62 行
//   (无一带 openParam, getItemRoute 传 undefined
//   给 isCheckOpen 恒 true 怪癖),
//   MoneytreeconstConfig 扁平 {limit{zsLevel2},
//   cost1 神魔结晶类物品1071x1, cost2 元宝x10,
//   times 8 档}, OnlineTimeRewardConfig type1 七行
//   id1-7 (600-10800 秒) + type2 一行 id10,
//   LevelBlueDiamond/BlueDiamondDaily 两表真实
//   config 均为空表 {}。配置本体不入仓。
// 消息布局 (字段序/宽度逐 handler 核, readByte=i8):
// - 26/7 QQ 蓝钻礼包拉取回包: handler 空实现不读
//   任何字段 (send_26_7 在 QQ 平台进图自动发 +
//   QQBlueDiamondView 打开再发; 真正数据走 26/82)。
//   透出 remaining 不假装读完。
// - 26/8 服务器时间: mini:u32, GlobalData.
//   serverTimeBase = formatMiniDateTime(mini) -
//   egret.getTimer(); formatMiniDateTime =
//   1262275200000 + 1000*(mini & 0x7fffffff)
//   (高位掩掉怪癖)。serverTime = base + 本地
//   计时。零区 fixture 真实帧 payload 8 字节,
//   handler 只读前 4, 尾随 4 字节旧不读透出。
//   发送 send_26_8(type:i8, sub:i8) 是 QQ 蓝钻
//   礼包领取 (1新手/2成长 day/3每日 giftType),
//   与回包 26/8 同号不同义 (请求/下发共用 msg)。
// - 26/28 区服信息: serverID:i32, sectionOpenDay:
//   u16 (开服天数, isCheckOpen/转生/活动门槛的
//   权威来源)。fixture 真实帧尾随 10 字节旧不读。
//   无发送点 (进图服务端主动下发)。
// - 26/40 改名回包: handler 空实现不读 (结果走
//   26/79)。发送 send_26_40(series:f64 改名卡
//   ItemSeries + name:string); 旧发送前有
//   window.prohibitText + 2021-06-29~07-01 时间窗
//   + 平台 (PF4366 指定服/YY) 拦截弹「该功能暂
//   不可用」, 日期已过为死代码, 本层只标注不复刻
//   拦截 (会话不拦, 同视图层先例)。
// - 26/44 附近玩家: count:u32, 条目 {roleId:u32,
//   nickName:string, profession:i8, level:u32,
//   turn:i8, icon:i8, sex:i8, guild:string,
//   superLv:u32} (SCFriendData, type=FriendState.
//   Near); 折叠时剔除已在自己队伍 (myTeamList)
//   的 roleId 后整表替换 nearPlayerList。发送
//   sendNearPlayerList 空载荷 (FriendView/TeamView
//   切附近页签发)。
// - 26/45 各转人数: count:i8, 条目 {level:i8,
//   count:i32} 逐条写 GlobalData.roleCircle[level]
//   ={level,count}; 不清旧表, 本次未下发的 level
//   旧值残留 (怪癖)。发送 send_26_45 空载荷
//   (RoleCircleView 打开拉 + CircleMgr 11/2
//   result=1 自动补发, 会话已接线)。
// - 26/46 膜拜回包: result:u32 原样返回 (视图
//   otherPlayerView 消费, 语义未命名不冒充)。
//   发送 send_26_46(type:i32, name:string)
//   (WorshipWin 膜拜 RankDetailType.rtMoBaiRankList
//   =4 + 榜首名; 跨服窗同发 4 非 9 怪癖照旧透出)。
// - 26/65 与 26/87 排行榜: type:i16, count:i8,
//   条目 {rank=序号+1, playerId:u32, level:u32,
//   name:string, circle:u32, 丢弃:u32, superPL=0
//   写死, sexjob:string, guildName:string,
//   hasOther:i8, >0 时 OtherPlayerInfos 全结构}。
//   87 注册到同一 handler (跨服榜回包同布局)。
//   发送 send_26_65(type:i16, count:i8) 膜拜榜
//   (4,100); send_26_73(type:i16, count:i8) 跨服
//   膜拜榜 (9,100), 回包走 87/65 同 handler。
// - 26/66 沙城信息: count:i8, 条目 {type:i8,
//   isHave:i8, ==1 时 OtherPlayerInfos}。发送
//   send_26_66 空载荷 (ShaChengStarcraftWin 打开
//   发, 同开 10/25 行会名)。
// - 26/78 洗红名今日次数: washRedNameCount:i8
//   (WashRedNameView 显示 count/limitday; 洗红名
//   本身走 NPC s_0_5_1 非 sys26)。fixture 真实帧
//   恰好读完。无发送点。
// - 26/79 改名结果: result:i8; ==6 弹「角色名中
//   含有特殊字符」; ChangeNameWin 监听 result==0
//   关窗。无发送点 (发送是 26/40)。
// - 26/80 激活码结果: result:i8; ==0 播 payResult
//   特效; 文案 language_Wlelfare_Text4[result]
//   (0成功/1已被使用/2不存在/3同类型/4 SQL/5未到
//   时间/6过期/11 HTTP接口错误/12非本平台/13同
//   类型, 7-10 空串); 文案为空/越界弹「未知错误」
//   (空串亦走未知错误怪癖)。edHC.codeState 视图
//   在读但 handler 从不赋值 (恒 undefined 死字段,
//   本层存 lastCodeResult 透出)。发送 send_26_63
//   (code:string) 激活码兑换。
// - 26/81 大地图活动开关: isLargeMapAct:i8
//   (默认 1; ==1 才允许自动任务找路等)。无发送。
// - 26/82 QQ 蓝钻礼包状态: isNoviceGift:i8,
//   isLevelGift:u32, isDayGift:u32, isGodGift:u32
//   (后三者位图, getValueAtBit(v,bit)=v>>(bit-1)&1)。
//   发送 send_26_7 拉取 / send_26_8 领取 /
//   send_26_6(blueType:i8, year:i8, level:i8) 进图
//   上报蓝钻身份 (QQ 平台 initPlatformFuli)。
// - 26/83 摇钱树次数: times:i8 -> cashCowData
//   {times}。发送 send_26_68 拉取 (进图自动发 +
//   福利窗打开再发) / send_26_69 摇一次 (视图先
//   查 isCheckOpen(limit) 与 times>0)。
// - 26/85 累计在线: time:u32, day:u32, received:
//   i32 位图, time2=本地计时 (红点按 time+流逝
//   秒推算)。发送 send_26_70 拉取 (窗打开发) /
//   send_26_71(type:i8, id:i32) 领取。
// - 26/86 行会榜: type:i16 读后丢弃, count:i8,
//   条目 {rank=序号+1, guildID:i32, level:i32,
//   name:string}。发送 send_26_72(type:i16,
//   count:i8) (跨服沙巴克 RankDetailType.
//   CrossServerShabak=10021, 50 条; i16 写 10021
//   在域内)。
// - 26/93 假人 rid 增: count:i8, rid:u32[count]
//   去重 push dummyRecogArray。26/95 假人 rid 删:
//   rid:u32, 移除并隐藏已建假人 (本层标 hidden)。
//   26/94 假人属性: id:u32, nameRaw:string
//   (反斜杠分段: 名\行会\职位, guildName 拼
//   <行会>(职位)), bodyId:u32, hp:u32, mp:u32,
//   maxHp:u32 (随后 hp 覆写为 maxHp), maxMp:u32
//   (mp 覆写为 maxMp), sex:i8, job:i8, level:u16,
//   circle:u32, weapon:u16, weaponDisplay:u16,
//   bodySuit:i32, faceId:i16, headTitle:u32,
//   soldierSoulAppearance:u16, fashionDisplay:u16,
//   weaponId:i16, vipPoint:u32, official:u32,
//   pickupPet:i32, customTitle:u32; 位置/方向旧
//   随机 (x 211-224, y 145-153, dir 0-7
//   limitInteger 四舍五入), race 先设 offlineDummy
//   后覆写 dummy; 同 id 已建假人时 addDummyProperty
//   Set 直接丢弃新数据 (怪癖, 本层透出 applied)。
//   发送 send_26_94(rid:u32) (进入假人区且未建
//   时逐个请求, 一次只发第一个缺失)。
// 其余发送: send_26_4 空载荷无任何调用点 (死
//   发送, 只编码透出); send_26_61(type:i8) 福利
//   卡购买 (VipView/福利窗 cardBuytype1-4);
//   send_26_62(type:i8) 卡已购/计时分支的续购
//   确认 (buyTips 先查背包容量); send_26_64 空
//   载荷狂暴开启 (ViolentStateWin 查余额后发);
//   send_26_67 空载荷官职晋升 (GuanZhiView 查
//   材料后发, 回包无注册 handler, 靠属性变化)。
// 派生判定 (旧 edHC/mAYZL 方法):
// - initSysOpenCfg: SystemOpen 按 hierarchy 分
//   dicMenu[1]/[2], 其余 hierarchy 丢弃。
// - getSysOpenCfgById: 线性找 id; 找不到返回
//   遍历残留的最后一行 (怪癖原样复刻), 空表
//   返回 null (旧 undefined)。
// - getSubIdsByMainId(main): 查 SystemOpenMain
//   [main+1].sub (+1 怪癖); 缺行旧抛错, 本层
//   返回 null 透出不崩。
// - getSysOpenById(id): 返回 [主序, 子序], 子序
//   计数跨主表不重置 (怪癖原样复刻); 找不到
//   返回 null (旧 undefined)。
// - isOpenSytemById (rTRv): SystemOpen[id] 直查
//   后按 openLevel/openCircle/openDay 与等级/
//   转生/开服天数比, 返回 1/0; 无玩家旧返回
//   undefined, 本层输入缺失返回 null。
// - isCheckOpen(cond): level/openDay/zsLevel/
//   vip/office/smLevel(神魔总等级)/ngLevel
//   (经脉) 任一不满足为 false, cond 缺失为
//   true (无玩家旧为 false; 本层所需 ctx 缺失
//   返回 null 不冒充)。注意 SystemOpen 行的
//   circle/day/openLevel 字段 isCheckOpen 不看,
//   只看 level/openDay (字段错位怪癖)。
// - getLevelUpExp: LevelUpExp[level].value, 无行
//   返回当前经验 (满级后恒当前经验怪癖)。
// - getOfficeRed: 下一官职行存在 && 转生/等级
//   达标 && consume 余额全够 (isRedDot)。
// - getRedCashCow: isCheckOpen(limit) &&
//   times>0 && (redCashCowOnce 首开 || cost1
//   物品>0)。cashCowData 未到旧直接解引用
//   times 抛错, 本层返回 null 透出。
// - getRedCumulativeOnline(ById): received 位图
//   未领 && (type2 行 day>=2 || type1 行在线秒
//   达 onlineTimes); 旧 ById 对 type1 遍历时取
//   的是 [e] 行而非遍历行 (等价), 配置行缺失
//   旧抛错本层透出 null。
// - updateQQRed(type, sub): 蓝钻礼包红点, 需
//   QQGiftInfo + 蓝钻身份 + 等级; 真实蓝钻配置
//   两表为空, type3/4 恒 0。
// - getPopViewData: PopupConfig 按 isCheckOpen
//   (opelimit) + ConditionType 分 time/level 两
//   桶; getItemRoute: GetItemRouteConfig[id].
//   openParam 开放判定 (真实表无 openParam,
//   isCheckOpen(undefined) 恒 true 怪癖)。getItemIDByCost/2: 消耗缺口首个
//   物品 (type2 货币缺口硬编码 932 怪癖)。
// 安全: 旧 edHC 内含三处第三方 HTTP 文本过滤/
//   举报, 自有引擎一律不复刻、只发游戏包:
//   ① qqHallTextFiltering GET window.textFiltering
//   带 openID/openkey/pf/聊天或名字原文/type;
//   ② yyHallTextFiltering GET checkUrl 带 msg
//   原文; ③ guildReport37 拼 game_key/sid/
//   guildid/content 查询串后因逗号运算符把串
//   丢弃, 实际只 GET window.guildCheckUrl 裸址
//   (内容未发出是旧 bug, 仍不复刻)。改名成功
//   后 ChangeNameWin 另有 roleInfoUrl GET 带
//   user_id/role_id/role_name 与 ReportingFunction
//   上报, QQBlueDiamondView 有 window.
//   openBlueFunction/openQQBlueDiamond 平台跳转,
//   均不复刻。send_26_40 改名在 QQ/YY 平台旧先
//   走上述过滤才发包, 本层直接发游戏包 (偏离
//   标注, 与聊天上报不复刻同口径)。
//
// 未定性/旧客户端怪癖 (原样复刻或透出):
// - 26/7/26/40 空 handler 不读尾随; 26/8/26/28
//   fixture 真实尾随字节旧不读; 26/31 旧 edHC
//   未注册 (注册表 sys26 无 31, fixture 一帧
//   4 零字节、2026-12-25 零区 live 亦出现),
//   本层计数+末帧字节原样透出不猜语义。
// - 26/45 roleCircle 不清旧表残留; 26/65
//   superPL 写死 0 + 一 u32 丢弃; 87 与 65 共用
//   handler; 26/86 type 丢弃; 26/80 空文案走
//   未知错误 + codeState 死字段; 26/94 hp/mp
//   覆写满值 + 随机落点 + 同 id 重复丢弃。
// - getSysOpenCfgById 找不到返回末行;
//   getSubIdsByMainId +1; getSysOpenById 子序
//   不重置; isCheckOpen 与 SystemOpen 字段错位。

import { decodeOtherPlayerInfos }
  from "./equip.mjs";
import { readRawRemaining }
  from "./entity.mjs";

export const GLOBAL_SYS = 26;
export const MINI_DATE_TIME_BASE = 1262275200000;
export const SYSTEM_OPEN_ENUM = {
  Role: 1, Equip: 2, MagicFashion: 3,
  LatestFashion: 4, Skill: 5, Vocation: 6,
  Currency: 7, Meridians: 8, Circle: 9,
  CircleSub: 10, Treasure: 11, Bless: 12,
  FourImage: 13, Special: 14, Strengthen: 15,
  StrengthenSub: 16, Designation: 17,
};
export const RANK_DETAIL_TYPE = {
  rtAllLevel: 0, rtWarriorLevel: 1,
  rtMagicianLevel: 2, rtWizardLevel: 3,
  rtMoBaiRankList: 4, rtPhyAtkMaxRankList: 5,
  rtMagicAtkMAxRankList: 6,
  rtWizardAtkMaxRankList: 7,
  CrossServerAllLevel: 8,
  CrossServerMoBaiRankList: 9, rtScore: 1001,
  wboss: 1002, NightVoma: 1003,
  CrossServerChaosRank: 1005,
  CrossServerBoss: 1006,
  CrossServerNightVoma: 1007,
  CrossServerEscapeFromTrial: 1008,
  CrossServerShabak: 10021,
};
// language_Wlelfare_Text4 原文 (26/80 结果文案)
export const CODE_RESULT_TEXTS = [
  "该激活码兑换成功，请邮件查收！",
  "|C:0xff7700&T:该激活码已被使用，请邮件查看|",
  "|C:0xff7700&T:激活码不存在|",
  "|C:0xff7700&T:已使用过同类型|",
  "|C:0xff7700&T:SQL查询错误|",
  "|C:0xff7700&T:未到使用时间|",
  "|C:0xff7700&T:礼包码过期了|",
  "", "", "", "",
  "|C:0xff7700&T:HTTP接口错误|",
  "|C:0xff7700&T:非本平台礼包码|",
  "|C:0xff7700&T:已使用过同类型激活码|",
];
export const CHANGE_NAME_SPECIAL_TEXT =
  "角色名中含有特殊字符，无法使用";

// GlobalFunc.formatMiniDateTime: 高位掩掉。
export function formatMiniDateTime(mini) {
  return MINI_DATE_TIME_BASE
    + 1000 * (2147483647 & mini);
}
// MathUtils.getValueAtBit(v, bit): bit 从 1 起。
export function getValueAtBit(value, bit) {
  return (value >> (bit - 1)) & 1;
}
// MathUtils.limitInteger: round(min+rand*(max-min))
export function limitInteger(min, max, random) {
  return Math.round(min + random() * (max - min));
}

export class GlobalStore {
  constructor({ now = () => Date.now(),
                random = Math.random } = {}) {
    this._now = now;
    this._random = random;
    this._conf = null;
    this._ctx = null;
    this.clear();
  }
  // 注入配置查询 (见 config_tables):
  // systemOpenRows/systemOpenMainRows/
  // levelUpExpRow/officeRow/popupRows/
  // getItemRouteRow/moneytreeConfig/
  // onlineTimeRow/onlineTimeRows/
  // blueDiamondLevelRows/blueDiamondDailyRows。
  setConfProviders(conf) { this._conf = conf; }
  // 注入上下文: teamRoleIds() -> 可迭代 roleId
  // (26/44 剔除队友, 旧 Qskf.myTeamList)。
  setContextProviders(ctx) { this._ctx = ctx; }
  clear() {
    this.serverID = 0; // GlobalData 默认
    this.sectionOpenDay = 0;
    this.serverTimeBase = 0;
    this.serverTimeMini = null; // 26/8 原始值
    this.roleCircle = {}; // level -> {level,count}
    this.nearPlayerList = [];
    this.washRedNameCount = null; // 26/78 前未下发
    this.isLargeMapAct = 1; // 旧默认
    this.qqGiftInfo = null;
    this.cashCowData = {}; // 旧 {} 无 times
    this.redCashCowOnce = true;
    this.cumulativeOnlineData = null;
    this.rankList = null; // 26/65/87 {type,list}
    this.shabakList = null; // 26/66
    this.guildRankList = null; // 26/86
    this.lastWorshipResult = null; // 26/46
    this.lastChangeNameResult = null; // 26/79
    this.lastCodeResult = null; // 26/80 (codeState 死字段)
    this.dummyRecogArray = [];
    this.dummyChars = {}; // rid -> 属性对象
    this.dummyHidden = {}; // rid -> true (95 隐藏)
    this.loaded = {}; // msg -> true 收到过
    // 未注册下行 26/31 折叠 (旧丢弃, 本层透出)
    this.unknown31 = { count: 0, lastBytes: null };
  }
  // GlobalData.serverTime: base + 本地流逝。
  serverTimeMs(nowMs = this._now()) {
    return this.serverTimeBase + nowMs;
  }
  // ---- 配置派生 (旧 edHC/mAYZL/rTRv) ----
  systemOpenRows() {
    return this._conf?.systemOpenRows?.() ?? null;
  }
  // initSysOpenCfg: hierarchy 1/2 分桶。
  dicMenu() {
    const rows = this.systemOpenRows();
    if (!rows) return null;
    const menu = { 1: [], 2: [] };
    for (const row of rows) {
      if (row.hierarchy === 1) menu[1].push(row);
      else if (row.hierarchy === 2)
        menu[2].push(row);
    }
    return menu;
  }
  // getSysOpenCfgById: 找不到返回末行 (怪癖)。
  sysOpenCfgById(id) {
    const rows = this.systemOpenRows();
    if (!rows) return null;
    let found = null;
    for (const row of rows) {
      found = row;
      if (row.id === id) return row;
    }
    return found;
  }
  // getSubIdsByMainId: 查 main+1 的 sub (+1 怪癖)。
  subIdsByMainId(mainId) {
    const mains = this._conf
      ?.systemOpenMainRows?.() ?? null;
    if (!mains) return null;
    const row = mains.find(
      (m) => m.id === mainId + 1);
    return row?.sub ?? null; // 旧缺行抛错
  }
  // getSysOpenById: [主序, 子序], 子序不重置。
  sysOpenById(id) {
    const mains = this._conf
      ?.systemOpenMainRows?.() ?? null;
    if (!mains) return null;
    let n = 0, s = 0;
    for (const main of mains) {
      for (const sub of main.sub ?? []) {
        if (sub.id === id) return [n, s];
        s++;
      }
      n++;
    }
    return null;
  }
  // isOpenSytemById/getState: openLevel/
  // openCircle/openDay 三门槛, 返回 1/0/null。
  isOpenSystemById(id, { level = null,
      circle = null,
      sectionOpenDay = this.sectionOpenDay }
      = {}) {
    const rows = this.systemOpenRows();
    if (!rows) return null;
    const row = rows.find((r) => r.id === id);
    if (!row) return null; // 旧直查抛错
    const cfg = this.sysOpenCfgById(row.id);
    if (level == null || circle == null
        || sectionOpenDay == null) return null;
    return level < cfg.openLevel
      || circle < cfg.openCircle
      || sectionOpenDay < cfg.openDay ? 0 : 1;
  }
  // isCheckOpen(cond, ctx): 见文件头字段表。
  checkOpen(cond, { level = null,
      sectionOpenDay = this.sectionOpenDay,
      zsLevel = null, vipLv = null,
      office = null, ghostTotalLevel = null,
      meridiansLevel = null } = {}) {
    if (!cond) return true;
    const need = (value, ctxValue) => {
      if (!value) return true;
      if (ctxValue == null) return null;
      return ctxValue >= value;
    };
    for (const [value, ctxValue] of [
      [cond.level, level],
      [cond.openDay, sectionOpenDay],
      [cond.zsLevel, zsLevel],
      [cond.vip, vipLv],
      [cond.office, office],
      [cond.smLevel, ghostTotalLevel],
      [cond.ngLevel, meridiansLevel],
    ]) {
      const ok = need(value, ctxValue);
      if (ok === null) return null;
      if (!ok) return false;
    }
    return true;
  }
  // getLevelUpExp: 无行返回当前经验。
  levelUpExp(level, currentExp = null) {
    const row = this._conf
      ?.levelUpExpRow?.(level) ?? null;
    return row ? row.value : currentExp;
  }
  // getOfficeRed: 下一官职行 + 消耗余额。
  officeRed({ office = null, circle = null,
              level = null, balanceFor = null }
              = {}) {
    if (office == null) return null;
    const next = this._conf
      ?.officeRow?.(office + 1) ?? null;
    if (next === undefined) return null;
    if (!next) return false;
    if (next.circle > 0) {
      if (circle == null) return null;
      if (circle < next.circle) return false;
    }
    if (level == null) return null;
    if (level < next.levellimit) return false;
    for (const cost of next.consume ?? []) {
      const balance = balanceFor?.(cost.type,
                                   cost.id);
      if (balance == null) return null;
      if (balance < cost.count) return false;
    }
    return true;
  }
  // getRedCashCow: 摇钱树红点。
  redCashCow({ balanceFor = null, ...ctx } = {}) {
    const conf = this._conf
      ?.moneytreeConfig?.() ?? null;
    if (!conf) return null;
    if (this.cashCowData.times == null)
      return null; // 旧抛错 (26/83 未到)
    const open = this.checkOpen(conf.limit, ctx);
    if (open == null) return null;
    if (!open || !(this.cashCowData.times > 0))
      return 0;
    if (this.redCashCowOnce) return 1;
    const cost = conf.cost1?.[0];
    if (!cost) return null; // 旧抛错
    const balance = balanceFor?.(cost.type,
                                 cost.id);
    if (balance == null) return null;
    return balance > 0 ? 1 : 0;
  }
  // getRedCumulativeOnlineById / 总红点。
  redCumulativeOnlineById(id,
      nowMs = this._now()) {
    const data = this.cumulativeOnlineData;
    if (!data) return 0;
    if (getValueAtBit(data.received, id))
      return 0;
    const row2 = this._conf
      ?.onlineTimeRow?.(2, id) ?? null;
    if (row2) return data.day >= 2 ? 1 : 0;
    const row1 = this._conf
      ?.onlineTimeRow?.(1, id) ?? null;
    if (!row1) return null; // 旧抛错
    const online = data.time
      + Math.floor((nowMs - data.time2) / 1000);
    return online >= row1.onlineTimes ? 1 : 0;
  }
  redCumulativeOnline(nowMs = this._now()) {
    for (const type of [1, 2]) {
      const rows = this._conf
        ?.onlineTimeRows?.(type) ?? null;
      if (!rows) return null;
      for (const row of rows) {
        const red = this
          .redCumulativeOnlineById(row.id, nowMs);
        if (red == null) return null;
        if (red > 0) return 1;
      }
    }
    return 0;
  }
  // getQQBlueInfo(平台信息): [type, year, level]
  static qqBlueInfo(info) {
    let type = 0, year = 0, level = 0;
    if (info) {
      if (info.is_blue_vip) type = 1;
      if (info.is_super_blue_vip) type = 2;
      if (info.is_blue_year_vip) year = 1;
      level = info.blue_vip_level ?? 0;
    }
    return [type, year, level];
  }
  // updateQQRed(type, sub): 蓝钻礼包红点。
  qqRed(type, sub, { blueInfo = null,
                     level = null } = {}) {
    const gift = this.qqGiftInfo;
    if (type !== 1 || !gift || !blueInfo
        || !(blueInfo[0] > 0)) return 0;
    if (sub === 2) {
      return gift.isNoviceGift === 0 ? 1 : 0;
    }
    if (sub === 3) {
      const rows = this._conf
        ?.blueDiamondLevelRows?.() ?? null;
      if (!rows || level == null) return null;
      let bit = 1;
      for (const row of rows) {
        if (level >= row.level
            && !getValueAtBit(gift.isLevelGift,
                              bit)) return 1;
        bit++;
      }
      return 0;
    }
    if (sub === 4) {
      const rows = this._conf
        ?.blueDiamondDailyRows?.() ?? null;
      if (!rows) return null;
      for (const row of rows) {
        if (blueInfo[2] >= row.level) {
          if (!getValueAtBit(gift.isDayGift, 1))
            return 1;
          if (blueInfo[0] === 2
              && !getValueAtBit(gift.isDayGift, 2))
            return 1;
          if (blueInfo[1] === 1
              && !getValueAtBit(gift.isDayGift, 3))
            return 1;
        }
      }
      return 0;
    }
    return 0;
  }
  // getPopViewData: PopupConfig 分 time/level 桶。
  popViewData(ctx = {}) {
    const rows = this._conf?.popupRows?.()
      ?? null;
    if (!rows) return null;
    const timeData = {}, levelData = {};
    for (const row of rows) {
      const open = this.checkOpen(row.opelimit,
                                  ctx);
      if (open == null) return null;
      if (!open) continue;
      if (row.ConditionType === 1) {
        timeData[row.id] = {
          timeLim: row.timelimit, isPop: 0,
          id: row.id, view: row.PopupType };
      } else if (row.ConditionType === 2) {
        levelData[row.id] = {
          lvLim: row.levellimit, isPop: 0,
          id: row.id, view: row.PopupType };
      }
    }
    return { timeData, levelData };
  }
  // getItemRoute: openParam 开放判定。
  itemRoute(itemId, ctx = {}) {
    const row = this._conf
      ?.getItemRouteRow?.(itemId) ?? null;
    if (!row) return false;
    return this.checkOpen(row.openParam, ctx)
      ?? null;
  }
  // getItemIDByCost: 首个缺口 (type2 硬编码 932)。
  itemIdByCost(costs, balanceFor) {
    let itemId = 0, itemId2 = 0, needNum = 0;
    for (const cost of costs ?? []) {
      const balance = balanceFor?.(cost.type,
                                   cost.id);
      if (balance == null) return null;
      if (cost.type === 2) {
        if (balance < cost.count) {
          itemId = 932;
          break;
        }
      } else {
        if (itemId2 === 0) itemId2 = cost.id;
        if (balance < cost.count) {
          itemId = cost.id;
          needNum = cost.count - balance;
          break;
        }
      }
    }
    return { itemId, itemId2, needNum };
  }
  // getItemIDByCost2: 跳过 excludeIds 的物品行
  // (type2 货币行不跳过怪癖)。
  itemIdByCost2(costs, excludeIds, balanceFor) {
    let itemId = 0, itemId2 = 0, needNum = 0;
    for (const cost of costs ?? []) {
      const balance = balanceFor?.(cost.type,
                                   cost.id);
      if (balance == null) return null;
      if (balance < cost.count) {
        if (cost.type === 2) {
          itemId = 932;
          break;
        }
        if (excludeIds?.includes(cost.id))
          continue;
        itemId = cost.id;
        if (itemId2 === 0) itemId2 = cost.id;
        needNum = cost.count - balance;
        break;
      }
    }
    return { itemId, itemId2, needNum };
  }
  // 各转人数行 (level 升序透出)。
  roleCircleRows() {
    return Object.values(this.roleCircle)
      .sort((a, b) => a.level - b.level);
  }
  // 派发 sys26; 未注册 msg 返回 null。
  apply(sys, msg, r) {
    if (sys !== GLOBAL_SYS) return null;
    const done = (ev) => {
      this.loaded[msg] = true;
      return { ...ev, remaining: r.remaining };
    };
    if (msg === 31) {
      // 未注册下行: 原样透出不猜语义
      const bytes = readRawRemaining(r);
      this.unknown31.count++;
      this.unknown31.lastBytes = bytes;
      return done({ type: "global-unknown-downlink",
        sys, msg, bytes,
        count: this.unknown31.count,
        unregistered: true });
    }
    if (msg === 7) {
      // 空 handler: 不读, 尾随透出
      return done({ type: "global-qq-gift-ack" });
    }
    if (msg === 8) {
      const mini = r.u32();
      this.serverTimeMini = mini;
      this.serverTimeBase =
        formatMiniDateTime(mini) - this._now();
      return done({ type: "global-server-time",
        mini,
        serverTimeMs: formatMiniDateTime(mini) });
    }
    if (msg === 28) {
      this.serverID = r.i32();
      this.sectionOpenDay = r.u16();
      return done({ type: "global-section",
        serverID: this.serverID,
        sectionOpenDay: this.sectionOpenDay });
    }
    if (msg === 40) {
      return done({ type: "global-change-name-ack" });
    }
    if (msg === 44) {
      const count = r.u32();
      const teamIds = new Set(
        this._ctx?.teamRoleIds?.() ?? []);
      const list = [], filtered = [];
      for (let i = 0; i < count; i++) {
        const entry = {
          roleId: r.u32(), nickName: r.string(),
          profession: r.i8(), level: r.u32(),
          turn: r.i8(), icon: r.i8(), sex: r.i8(),
          guild: r.string(), superLv: r.u32(),
          type: "near",
        };
        if (teamIds.has(entry.roleId))
          filtered.push(entry.roleId);
        else list.push(entry);
      }
      this.nearPlayerList = list;
      return done({ type: "global-near-players",
        count, list, filteredTeamIds: filtered });
    }
    if (msg === 45) {
      const count = r.i8();
      const rows = [];
      for (let i = 0; i < count; i++) {
        const level = r.i8(), num = r.i32();
        this.roleCircle[level] =
          { level, count: num };
        rows.push(this.roleCircle[level]);
      }
      return done({ type: "global-role-circle",
        count, rows,
        all: this.roleCircleRows() });
    }
    if (msg === 46) {
      this.lastWorshipResult = r.u32();
      return done({ type: "global-worship-result",
        result: this.lastWorshipResult });
    }
    if (msg === 65 || msg === 87) {
      const type = r.i16(), count = r.i8();
      const list = [];
      for (let i = 0; i < count; i++) {
        const entry = {
          isSelected: 0, rank: i + 1,
          playerId: r.u32(), level: r.u32(),
          name: r.string(), circle: r.u32(),
          discarded: r.u32(), superPL: 0,
          sexjob: r.string(),
          guildName: r.string(),
        };
        const hasOther = r.i8();
        entry.hasOther = hasOther;
        if (hasOther > 0)
          entry.otherInfo =
            decodeOtherPlayerInfos(r);
        list.push(entry);
      }
      this.rankList = { type, list };
      return done({ type: "global-rank-list",
        source: msg, rankType: type, list });
    }
    if (msg === 66) {
      const count = r.i8(), list = [];
      for (let i = 0; i < count; i++) {
        const entry = { type: r.i8(),
                        isHave: r.i8() };
        if (entry.isHave === 1)
          entry.otherInfo =
            decodeOtherPlayerInfos(r);
        list.push(entry);
      }
      this.shabakList = list;
      return done({ type: "global-shabak",
        count, list });
    }
    if (msg === 78) {
      this.washRedNameCount = r.i8();
      return done({ type: "global-wash-red-count",
        count: this.washRedNameCount });
    }
    if (msg === 79) {
      this.lastChangeNameResult = r.i8();
      return done({
        type: "global-change-name-result",
        result: this.lastChangeNameResult,
        tip: this.lastChangeNameResult === 6
          ? CHANGE_NAME_SPECIAL_TEXT : null });
    }
    if (msg === 80) {
      this.lastCodeResult = r.i8();
      const text = CODE_RESULT_TEXTS[
        this.lastCodeResult];
      return done({ type: "global-code-result",
        result: this.lastCodeResult,
        // 空串/越界旧弹未知错误
        tip: text ? text : "未知错误",
        payEffect: this.lastCodeResult === 0 });
    }
    if (msg === 81) {
      this.isLargeMapAct = r.i8();
      return done({ type: "global-large-map-act",
        value: this.isLargeMapAct });
    }
    if (msg === 82) {
      this.qqGiftInfo = {
        isNoviceGift: r.i8(),
        isLevelGift: r.u32(),
        isDayGift: r.u32(),
        isGodGift: r.u32(),
      };
      return done({ type: "global-qq-gift",
        gift: this.qqGiftInfo });
    }
    if (msg === 83) {
      this.cashCowData = { times: r.i8() };
      return done({ type: "global-cash-cow",
        times: this.cashCowData.times });
    }
    if (msg === 85) {
      this.cumulativeOnlineData = {
        time: r.u32(), day: r.u32(),
        received: r.i32(), time2: this._now(),
      };
      return done({
        type: "global-cumulative-online",
        data: this.cumulativeOnlineData });
    }
    if (msg === 86) {
      const type = r.i16(), count = r.i8();
      const list = [];
      for (let i = 0; i < count; i++) {
        list.push({ rank: i + 1,
          guildID: r.i32(), level: r.i32(),
          name: r.string() });
      }
      this.guildRankList = list;
      return done({ type: "global-guild-rank",
        rankType: type, list });
    }
    if (msg === 93) {
      const count = r.i8(), added = [];
      for (let i = 0; i < count; i++) {
        const rid = r.u32();
        if (!this.dummyRecogArray.includes(rid)) {
          this.dummyRecogArray.push(rid);
          added.push(rid);
        }
      }
      return done({ type: "global-dummy-add",
        count, added,
        dummyRecogArray:
          [...this.dummyRecogArray] });
    }
    if (msg === 94) {
      const id = r.u32(), nameRaw = r.string();
      const parts = nameRaw.split("\\");
      let guildName = "";
      if (parts.length > 1 && parts[1] !== "") {
        guildName = parts[2]
          ? `<${parts[1]}>(${parts[2]})`
          : `<${parts[1]}>`;
      }
      const dummy = {
        id, name: parts[0], nameRaw, guildName,
        bodyId: r.u32(),
        hpRaw: r.u32(), mpRaw: r.u32(),
        maxHp: r.u32(), maxMp: r.u32(),
        sex: r.i8(), job: r.i8(), level: r.u16(),
        circle: r.u32(), weapon: r.u16(),
        weaponDisplay: r.u16(), bodySuit: r.i32(),
        faceId: r.i16(), headTitle: r.u32(),
        soldierSoulAppearance: r.u16(),
        fashionDisplay: r.u16(), weaponId: r.i16(),
        vipPoint: r.u32(), official: r.u32(),
        pickupPet: r.i32(), customTitle: r.u32(),
      };
      // 旧 hp/mp 覆写为满值
      dummy.hp = dummy.maxHp;
      dummy.mp = dummy.maxMp;
      dummy.x = limitInteger(211, 224,
                             this._random);
      dummy.y = limitInteger(145, 153,
                             this._random);
      dummy.dir = limitInteger(0, 7,
                               this._random);
      dummy.race = "dummy";
      // 同 id 已建旧直接丢弃
      const applied = !this.dummyChars[id];
      if (applied) {
        this.dummyChars[id] = dummy;
        delete this.dummyHidden[id];
      }
      return done({ type: "global-dummy-info",
        dummy, applied });
    }
    if (msg === 95) {
      const rid = r.u32();
      const idx = this.dummyRecogArray
        .indexOf(rid);
      if (idx !== -1) {
        this.dummyRecogArray.splice(idx, 1);
        if (this.dummyChars[rid])
          this.dummyHidden[rid] = true;
      }
      return done({ type: "global-dummy-del",
        rid, removed: idx !== -1 });
    }
    return null;
  }
}
