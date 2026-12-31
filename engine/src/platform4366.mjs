// 平台福利 platform4366
// (sys32) 解码与状态折叠
// (离线, 不连服务器、不打开
// 任何渠道外链/下载/上报)
// 证据: 旧 app.FuLi4366Mgr
// (sysId=platform4366=32,
// 注册 27 个下行: 1/2/3/4/5/
// 15/16/17/18/19/20/24/25/
// 26/27/28/29/35 + 共用
// post_updatePlatformFuli 的
// 38/40/42/44/46/48/51/56/61;
// 发送 46 个 send_32_*,
// 见 codec PLATFORM4366_
// SEND_LAYOUTS) 与各渠道
// Info/Data 类。readByte=i8,
// readShort=i16, readInt=i32,
// readUnsignedInt=u32,
// readDouble=f64。
// 下行布局:
// - 32/1 4366礼包: isWxGift/
//   isPhoneGift/isCardGift:i8,
//   loginDayNum:i16, isLogin
//   Gift:u32 (位图, 第 day 位
//   1-based), isMicro:i8。
//   窗口 open 发 32/1 拉取;
//   进图 initPlatformFuli
//   PF4366 发 32/1+32/5
//   (window.loginWay)。
// - 32/2 QQ礼包: isActive
//   Gift/ifRegisterGift:i8,
//   isLevelGift:u32 位图。
//   QQGame 进图发 32/7 查询,
//   窗口 open 也发 32/7。
// - 32/3 360: Fuli360Info.
//   readFuliInfo dawanjia
//   Flag/fcm/fcmGiftFlag:i8。
//   (360 进图走 sys0 s_0_30,
//   领取发 32/11 大玩家/
//   32/14(1,1) 实名; 7game
//   微信礼也发 32/11。)
// - 32/4 7game: isWxGift:i8
//   (进图走 sys0 s_0_31)。
// - 32/5 鲁大师: FuliLuDaShi
//   Info 9×i8 (vipLevel/
//   plusLevel/bindPhone/fcm/
//   sVipGiftFlag/gameBoxGift
//   Flag/phoneBindGiftFlag/
//   weChatGiftFlag/fcmGift
//   Flag) + vipTitleFlag/
//   vipGiftFlag/memberTitle
//   Flag/memberGiftFlag:u32
//   位图 + memberDailyGift
//   Flag/gameBoxDailyGift
//   Flag:i8 + gameBoxLevel
//   GiftFlag:u32。怪癖:
//   PF4366 进图发 32/5
//   (loginWay) 与 PFLuDaShi
//   发 32/12(loginWay) 两条
//   查询都可能回 32/5, 无
//   post_32_12 注册, 照实。
// - 32/15 37: Fuli37Info
//   microGiftFlag:i8 + 丢弃
//   1 字节 (旧 readByte 不
//   存) + indulgeGiftFlag:i8
//   + levelGiftFlag:i32 +
//   dayGiftFlag:i32; bind
//   Phone/bindingGiftFlag
//   不在此包内 (构造默认 0,
//   binding 由 32/18 更新)。
//   查询 32/15(vipLevel,
//   loginWay, fcm 三 i32,
//   中间恒写 0 共四 i32)。
// - 32/16/17/18 37 微端/
//   防沉迷/绑定领取结果:
//   flag:i8, 仅 ==1 时置
//   micro/indulge/binding
//   GiftFlag=1 (旧 fuli37
//   Info 未建会抛错, 本层
//   建默认并标 orphan)。
// - 32/19/20 37 每日/等级:
//   flag:i8 + value:i32,
//   仅 flag==1 时覆盖 day/
//   levelGiftFlag 位图。
// - 32/24 搜狗: FuliSogou
//   Info loginDays/isWxGift/
//   microGiftFlag/noviceGift
//   Flag:i8 + loginGiftFlag/
//   levelGiftFlag:i32 +
//   phoneBindGiftFlag:i8。
//   查询 32/24(loginWay)
//   (进图与微信窗共用)。
// - 32/25/26/29 搜狗微端/
//   新手/绑手机结果 flag:i8
//   ==1 置对应 Flag=1;
//   32/27/28 登录/等级
//   flag:i8+value:i32 ==1
//   覆盖 login/level 位图。
// - 32/35 酷25: todayPayNum
//   :u32, boxDown/isCard/
//   everyDayLogin:i8, every
//   DayPay:u32, wxGift:i8。
//   查询 32/35(loginWay),
//   领取 32/36(type[,id])。
// - 共用 38/40/42/44/46/48/
//   51/56/61: post_update
//   PlatformFuli 转 bXKx.
//   initPlatformFuliInfo(e),
//   按当前 pfID 选 Info 类
//   readFuliInfo, 与 msg 无
//   关 (msg 只对应渠道的
//   查询/领取回包: 38 起点/
//   40 爱奇艺/42 妖豆/44
//   贪玩/46 Game2/48 2144/
//   51 快玩/56 顺网/61 迅玩;
//   飞火 Info 继承 CsKu 空
//   readFuliInfo 不读字节)。
//   pfID 不在 10 渠道内时
//   旧 _currPlatformFuliInfo
//   为 null, 整包不读。本层
//   pfId 经构造/setPlatform
//   注入 (渠道注入的 window.
//   userInfo/loginWay 等不
//   复刻), 布局见 PLATFORM_
//   INFO_LAYOUTS; msg 与
//   pfId 渠道不一致标
//   mismatch 照旧按 pfId 读。
// 发送语义 (调用点核):
// 1查4366/2登录礼(day)/
// 3绑手机礼/4实名礼/5查
// (loginWay)/6微端礼/7查QQ/
// 8QQ注册礼/9QQ等级礼(day)/
// 10QQ活跃礼/11 360大玩家
// 与7game微信礼共用/12查鲁
// 大师(loginWay)/13鲁大师
// 领取(giftType,type,id)/
// 14 360实名(1,1)/15查37/
// 16/17/18 37微端/防沉迷/
// 绑定/19/20 37每日/等级
// (id)/24查搜狗(loginWay)/
// 25/26/27/28/29搜狗微端/
// 新手/登录(id)/等级(id)/
// 绑手机/35查酷25(loginWay)/
// 36酷25领取(type[,id]:
// 1盒子/2实名/3每日登录/
// 4充值id/5微信)/37查起点
// (loginWay)/38起点领取
// (type, 绑手机=2)/39查爱
// 奇艺(loginWay)/40爱奇艺
// 领取(type:1微端/4QQ群)/
// 41查妖豆/42妖豆领取(空,
// 无调用点)/43查贪玩与
// Game2 (loginWay 旧由
// 微端标志/VbEA.loginWay
// 派生, 本层显式传参)/
// 44贪玩领取(type:2绑手机/
// 5实名/7三端)/45空(无调用
// 点, 死发送透出)/46 Game2
// 领取(type,绑手机=1)/47查
// 2144/48 2144领取(type:
// 1绑手机/2实名)/50查快玩/
// 51快玩领取(type,无调用
// 点)/55查顺网(loginWay)/
// 56顺网领取(type[,id]:
// 2绑手机/3实名/4盒子下载/
// 5盒子登录id/6盒子等级
// id)/60查迅玩/61迅玩领取
// (type,id:1称号/2特权/
// 3每日)。缺号 21-23/30-34/
// 49/52-54/57-59 无注册无
// 发送。initPlatformFuli
// 按 pfID 进图自动查对应
// 渠道 (YY/360/7game 走
// sys0/sys26, 不在本系统)。
// 安全审计 (渠道福利重灾
// 区, 只透出不复刻):
// - FuLi4366Mgr.getActorInfo
//   egret.HttpRequest GET
//   window.getActorInfoUrl
//   +"?user_name="+uid 查
//   绑手机/实名/微信状态
//   (actorValidationInfo);
//   无调用点 (死代码) 但
//   含 uid 外发, 不复刻。
// - 微端下载: 多个 Micro
//   Win/Data 调 window.
//   MicroDownFunction/Box
//   DownFunction/datingDown
//   Function 并 FzTZ.
//   reporting(MICROTERMS_
//   DOWNLOAD) 上报; 绑手机/
//   实名/身份证调 window.
//   BindPhoneFunction/
//   ActorInfoFunction/IdCard
//   Function/queryBindPhone
//   Function (起点 Info 构造
//   时把 post_updatePlatform
//   Fuli 作回调交给渠道 JS);
//   VIP 调 window.open37Vip/
//   openLDSVip/openSuperVip/
//   openDawanjia/openBlue
//   Function/openQQBlue
//   Diamond。全部渠道注入
//   函数, 本层不调用。
// - window.open 外链:
//   Fuli37Win 打开 webUrl+
//   "/select.php?...&user
//   name="+user_name (带
//   用户名跳转), 7game 客服/
//   妖豆客服打开 webUrl,
//   7game/爱奇艺 QQ 群打开
//   kfQQGroupUrl, 酷25 打开
//   webUrl+clientURL 下载。
//   只透出不打开。
// - 各渠道 Info/Data 读
//   window.userInfo.* 与
//   window.loginWay 派生
//   loginWay/fcm/vipLevel/
//   bindPhone 等 (渠道注入
//   身份字段), 本层显式
//   传参不读 window。
// 未定性: 32/5 与 32/12
// 查询对应关系、42/45/51
// 无调用点语义、共用回包
// 各渠道真实字节、login
// Way 各渠道取值、isLogin
// Gift 位图 day 上限。

export const PLATFORM_IDS = {
  10004: "pf4366", 10006: "qq",
  10014: "pf360", 10016: "pf7game",
  10017: "ludashi", 10018: "iqiyi",
  10019: "qidian", 10020: "yaodou",
  10021: "hu37", 10022: "ku25",
  10023: "sogou", 10026: "feihuo",
  10027: "tanwan", 10028: "game2",
  10033: "pf2144", 10034: "kuaiwan",
  10036: "shunwang", 10037: "xunwan",
};

// pfKey -> 进图/打开查询 msg
// (原 platform4366_panel.mjs,
// 2026-12-31 渠道窗删除后
// 协议映射移入本层)
export const PLATFORM_QUERY_MSG = {
  pf4366: 1, qq: 7, ludashi: 12,
  hu37: 15, ku25: 35, sogou: 24,
  qidian: 37, iqiyi: 39, yaodou: 41,
  tanwan: 43, game2: 43,
  pf2144: 47, kuaiwan: 50,
  shunwang: 55, xunwan: 60,
};

export const platformKeyOf = (pfId) =>
  PLATFORM_IDS[pfId] ?? null;

// 共用下行 msg -> 对应渠道
// (查询/领取配对推断, 旧
// 读取只看 pfID)
export const SHARED_MSG_PLATFORM = {
  38: "qidian", 40: "iqiyi",
  42: "yaodou", 44: "tanwan",
  46: "game2", 48: "pf2144",
  51: "kuaiwan", 56: "shunwang",
  61: "xunwan",
};

// 各渠道 Info.readFuliInfo
// 字段序 [名, 宽度]; 字段名
// 去旧下划线前缀。feihuo
// 继承 CsKu 空实现。
const B = "i8";
export const PLATFORM_INFO_LAYOUTS = {
  iqiyi: [["microGiftFlag", B],
    ["weChatGiftFlag", B],
    ["svipGiftFlag", B],
    ["qqGroupGiftFlag", B]],
  qidian: [["phoneBindState", B],
    ["svipGiftFlag", B],
    ["phoneBindGiftFlag", B]],
  yaodou: [["svipGiftFlag", B]],
  feihuo: [],
  tanwan: [["indulgeState", B],
    ["phoneBindState", B],
    ["platformLoginFlag", B],
    ["svipGiftFlag", B],
    ["phoneBindGiftFlag", B],
    ["qqGroupGiftFlag", B],
    ["weChatGiftFlag", B],
    ["indulgeGiftFlag", B],
    ["downLoadBoxGiftFlag", B],
    ["platformLoginGiftFlag", B]],
  game2: [["phoneBindState", B],
    ["phoneBindGiftFlag", B]],
  pf2144: [["phoneBindGiftFlag", B],
    ["indulgeGiftFlag", B]],
  kuaiwan: [["svipGiftFlag", B],
    ["weChatGiftFlag", B]],
  shunwang: [["loginDays", "f64"],
    ["weChatGiftFlag", B],
    ["phoneBindGiftFlag", B],
    ["indulgeGiftFlag", B],
    ["boxDownGiftFlag", B],
    ["boxLoginGiftFlag", B],
    ["boxLevelGiftFlag", "f64"]],
  xunwan: [["memberTitleGiftFlag", "u32"],
    ["memberPrivilegeGiftFlag", "u32"],
    ["memberDailyGiftFlag", "u32"]],
};

// MathUtils.getValueAtBit:
// v >> (bit-1) & 1 (1-based)
export const valueAtBit = (v, bit) =>
  (v >> (bit - 1)) & 1;

// 4366 红点 getRedPoint
// (1 绑手机/2 实名/3 登录
// 礼; loginConfig 为
// Login4366Config 行数组,
// 每行 {day})
export function fuli4366Red(gift, {
    isBingPhone = 0, isBingcard = 0,
    phoneSelect = false,
    cardSelect = false,
    loginConfig = null } = {}) {
  if (!gift) return { 1: 0, 2: 0, 3: 0 };
  const red = {
    1: (0 == gift.isPhoneGift
        && 1 == isBingPhone)
      || (0 == gift.isPhoneGift
        && !phoneSelect) ? 1 : 0,
    2: (0 == gift.isCardGift
        && 1 == isBingcard)
      || (0 == gift.isCardGift
        && !cardSelect) ? 1 : 0,
    3: 0,
  };
  if (1 == gift.isPhoneGift
      && 1 == gift.isCardGift
      && loginConfig) {
    for (const row of loginConfig) {
      if (gift.loginDayNum >= row.day
          && !valueAtBit(
            gift.isLoginGift, row.day)) {
        red[3] = 1; break;
      }
    }
  }
  return red;
}

// QQ 红点 updateQQRed(1, n)
// (1 注册/2 等级, 需
// LoginQQConfig 行 {level}
// 与角色等级/3 活跃;
// isQQpf 门由调用方守)
export function qqGiftRed(qq, {
    level = 0, levelConfig = null } = {}) {
  if (!qq) return { 1: 0, 2: 0, 3: 0 };
  let lv = 0;
  if (levelConfig) {
    let bit = 1;
    for (const row of levelConfig) {
      if (level >= row.level
          && !valueAtBit(qq.isLevelGift, bit)) {
        lv = 1; break;
      }
      bit++;
    }
  }
  return {
    1: 0 == qq.ifRegisterGift ? 1 : 0,
    2: lv,
    3: 0 == qq.isActiveGift ? 1 : 0,
  };
}

const default37 = () => ({
  bindPhone: 0, dayGiftFlag: 0,
  levelGiftFlag: 0, bindingGiftFlag: 0,
  indulgeGiftFlag: 0, microGiftFlag: 0,
  unknownByte: null,
});
const defaultSogou = () => ({
  loginDays: 0, isWxGift: 0,
  noviceGiftFlag: 0, loginGiftFlag: 0,
  levelGiftFlag: 0, microGiftFlag: 0,
  phoneBindGiftFlag: 0,
});

export class Platform4366Store {
  constructor({ pfId = null } = {}) {
    this.pfId = pfId;
    this.clear();
  }
  clear() {
    this.loaded = false;
    this.gift4366 = null;
    this.qqGift = null;
    this.fuli360 = null;
    this.fuli7game = null;
    this.luDaShi = null;
    this.fuli37 = null;
    this.sogou = null;
    this.ku25 = null;
    this.platform = null;
    this.platformKey = null;
    this.counts = {};
  }
  setPlatform(pfId) {
    this.pfId = pfId;
    return platformKeyOf(pfId);
  }
  get pfKey() {
    return platformKeyOf(this.pfId);
  }
  _ev(msg, kind, extra, r) {
    this.loaded = true;
    this.counts[msg] =
      (this.counts[msg] ?? 0) + 1;
    return { type: "platform4366",
             sys: 32, msg, kind,
             ...extra,
             remaining: r.remaining };
  }
  // 派发 sys32; 未注册 msg
  // 返回 null。
  apply(sys, msg, r) {
    if (sys !== 32) return null;
    switch (msg) {
    case 1: {
      this.gift4366 = {
        isWxGift: r.i8(),
        isPhoneGift: r.i8(),
        isCardGift: r.i8(),
        loginDayNum: r.i16(),
        isLoginGift: r.u32(),
        isMicro: r.i8(),
      };
      return this._ev(msg, "gift4366",
        { gift: this.gift4366 }, r);
    }
    case 2: {
      this.qqGift = {
        isActiveGift: r.i8(),
        ifRegisterGift: r.i8(),
        isLevelGift: r.u32(),
      };
      return this._ev(msg, "qq-gift",
        { gift: this.qqGift }, r);
    }
    case 3: {
      this.fuli360 = {
        dawanjiaFlag: r.i8(),
        fcm: r.i8(),
        fcmGiftFlag: r.i8(),
      };
      return this._ev(msg, "fuli360",
        { info: this.fuli360,
          redDawanjia:
            0 == this.fuli360.dawanjiaFlag,
          redAttestation:
            0 == this.fuli360.fcmGiftFlag
            && 0 != this.fuli360.fcm }, r);
    }
    case 4: {
      this.fuli7game =
        { isWxGift: r.i8() };
      return this._ev(msg, "fuli7game",
        { info: this.fuli7game }, r);
    }
    case 5: {
      this.luDaShi = {
        vipLevel: r.i8(),
        plusLevel: r.i8(),
        bindPhone: r.i8(),
        fcm: r.i8(),
        sVipGiftFlag: r.i8(),
        gameBoxGiftFlag: r.i8(),
        phoneBindGiftFlag: r.i8(),
        weChatGiftFlag: r.i8(),
        fcmGiftFlag: r.i8(),
        vipTitleFlag: r.u32(),
        vipGiftFlag: r.u32(),
        memberTitleFlag: r.u32(),
        memberGiftFlag: r.u32(),
        memberDailyGiftFlag: r.i8(),
        gameBoxDailyGiftFlag: r.i8(),
        gameBoxLevelGiftFlag: r.u32(),
      };
      return this._ev(msg, "ludashi",
        { info: this.luDaShi }, r);
    }
    case 15: {
      const prev = this.fuli37
        ?? default37();
      this.fuli37 = {
        ...prev,
        microGiftFlag: r.i8(),
        unknownByte: r.i8(),
        indulgeGiftFlag: r.i8(),
        levelGiftFlag: r.i32(),
        dayGiftFlag: r.i32(),
      };
      return this._ev(msg, "fuli37",
        { info: this.fuli37 }, r);
    }
    case 16: case 17: case 18: {
      const flag = r.i8();
      const orphan = !this.fuli37;
      this.fuli37 ??= default37();
      const field = { 16: "microGiftFlag",
        17: "indulgeGiftFlag",
        18: "bindingGiftFlag" }[msg];
      if (1 == flag) this.fuli37[field] = 1;
      return this._ev(msg, "fuli37-update",
        { flag, field, orphan,
          applied: 1 == flag,
          info: this.fuli37 }, r);
    }
    case 19: case 20: {
      const flag = r.i8();
      const value = r.i32();
      const orphan = !this.fuli37;
      this.fuli37 ??= default37();
      const field = msg === 19
        ? "dayGiftFlag" : "levelGiftFlag";
      if (1 == flag) this.fuli37[field] = value;
      return this._ev(msg, "fuli37-update",
        { flag, value, field, orphan,
          applied: 1 == flag,
          info: this.fuli37 }, r);
    }
    case 24: {
      this.sogou = {
        loginDays: r.i8(),
        isWxGift: r.i8(),
        microGiftFlag: r.i8(),
        noviceGiftFlag: r.i8(),
        loginGiftFlag: r.i32(),
        levelGiftFlag: r.i32(),
        phoneBindGiftFlag: r.i8(),
      };
      return this._ev(msg, "sogou",
        { info: this.sogou }, r);
    }
    case 25: case 26: case 29: {
      const flag = r.i8();
      const orphan = !this.sogou;
      this.sogou ??= defaultSogou();
      const field = { 25: "microGiftFlag",
        26: "noviceGiftFlag",
        29: "phoneBindGiftFlag" }[msg];
      if (1 == flag) this.sogou[field] = 1;
      return this._ev(msg, "sogou-update",
        { flag, field, orphan,
          applied: 1 == flag,
          info: this.sogou }, r);
    }
    case 27: case 28: {
      const flag = r.i8();
      const value = r.i32();
      const orphan = !this.sogou;
      this.sogou ??= defaultSogou();
      const field = msg === 27
        ? "loginGiftFlag" : "levelGiftFlag";
      if (1 == flag) this.sogou[field] = value;
      return this._ev(msg, "sogou-update",
        { flag, value, field, orphan,
          applied: 1 == flag,
          info: this.sogou }, r);
    }
    case 35: {
      this.ku25 = {
        todayPayNum: r.u32(),
        boxDown: r.i8(),
        isCard: r.i8(),
        everyDayLogin: r.i8(),
        everyDayPay: r.u32(),
        wxGift: r.i8(),
      };
      return this._ev(msg, "ku25",
        { info: this.ku25 }, r);
    }
    case 38: case 40: case 42: case 44:
    case 46: case 48: case 51: case 56:
    case 61: {
      const expected =
        SHARED_MSG_PLATFORM[msg];
      const key = this.pfKey;
      const layout =
        PLATFORM_INFO_LAYOUTS[key];
      if (!layout) {
        // 旧 pfID 不在 10 渠道:
        // Info 为 null 整包不读
        return this._ev(msg,
          "platform-update",
          { platform: null,
            expectedPlatform: expected,
            pfKey: key, unread: true }, r);
      }
      const info = {};
      for (const [name, kind] of layout)
        info[name] = r[kind]();
      this.platform = info;
      this.platformKey = key;
      return this._ev(msg,
        "platform-update",
        { platform: key,
          expectedPlatform: expected,
          mismatch: key !== expected,
          info }, r);
    }
    default:
      return null;
    }
  }
}
