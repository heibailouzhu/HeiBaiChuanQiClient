// 平台福利合并面板纯逻辑
// (离线, 不连服务器): 各
// 渠道礼包状态行汇总 +
// 红点派生; 渠道外链/下载/
// 绑手机/实名等 window.*
// 函数只透出不调用。旧
// FuLi4366Win open 发 32/1,
// 各渠道进图 initPlatform
// Fuli 自动查对应渠道;
// live 打开按 pfId 查对应
// 渠道 (未知 pf 查 32/1
// 同 4366 窗口)。行标签
// 为本层 gloss。

import { fuli4366Red, qqGiftRed }
  from "./platform4366.mjs";

// pfKey -> 进图/打开查询
// [msg, 参数个数] (参数
// loginWay 等由调用方给)
export const PLATFORM_QUERY_MSG = {
  pf4366: 1, qq: 7, ludashi: 12,
  hu37: 15, ku25: 35, sogou: 24,
  qidian: 37, iqiyi: 39, yaodou: 41,
  tanwan: 43, game2: 43,
  pf2144: 47, kuaiwan: 50,
  shunwang: 55, xunwan: 60,
};

const flagText = (v) =>
  v == null ? "?" : v ? "已领" : "未领";

export function platform4366PanelStateFor({
    store = null, open = false,
    isBingPhone = 0, isBingcard = 0,
    loginConfig = null,
    qqLevel = 0, qqLevelConfig = null,
  } = {}) {
  const rows = [];
  const g = store?.gift4366;
  const red4366 = fuli4366Red(g, {
    isBingPhone, isBingcard,
    loginConfig });
  if (g) rows.push({
    key: "pf4366",
    display: `4366 微信${flagText(g.isWxGift)}`
      + ` 绑手机${flagText(g.isPhoneGift)}`
      + ` 实名${flagText(g.isCardGift)}`
      + ` 登录${g.loginDayNum}天`
      + ` 登录礼位图${g.isLoginGift}`
      + ` 微端${flagText(g.isMicro)}`,
    red: red4366[1] || red4366[2]
      || red4366[3] ? 1 : 0,
  });
  const qq = store?.qqGift;
  const redQq = qqGiftRed(qq, {
    level: qqLevel,
    levelConfig: qqLevelConfig });
  if (qq) rows.push({
    key: "qq",
    display: `QQ 活跃${flagText(qq.isActiveGift)}`
      + ` 注册${flagText(qq.ifRegisterGift)}`
      + ` 等级礼位图${qq.isLevelGift}`,
    red: redQq[1] || redQq[2]
      || redQq[3] ? 1 : 0,
  });
  const f360 = store?.fuli360;
  if (f360) rows.push({
    key: "pf360",
    display: `360 大玩家${flagText(f360.dawanjiaFlag)}`
      + ` 实名态${f360.fcm}`
      + ` 实名礼${flagText(f360.fcmGiftFlag)}`,
    red: (0 == f360.dawanjiaFlag
      || (0 == f360.fcmGiftFlag
        && 0 != f360.fcm)) ? 1 : 0,
  });
  if (store?.fuli7game) rows.push({
    key: "pf7game",
    display: `7game 微信`
      + flagText(store.fuli7game.isWxGift),
    red: 0 == store.fuli7game.isWxGift
      ? 1 : 0,
  });
  const lds = store?.luDaShi;
  if (lds) rows.push({
    key: "ludashi",
    display: `鲁大师 VIP${lds.vipLevel}`
      + ` plus${lds.plusLevel}`
      + ` SVIP礼${flagText(lds.sVipGiftFlag)}`
      + ` 盒子礼${flagText(lds.gameBoxGiftFlag)}`
      + ` 绑手机${flagText(lds.phoneBindGiftFlag)}`
      + ` 微信${flagText(lds.weChatGiftFlag)}`
      + ` 实名${flagText(lds.fcmGiftFlag)}`,
    red: 0,
  });
  const f37 = store?.fuli37;
  if (f37) rows.push({
    key: "hu37",
    display: `37 微端${flagText(f37.microGiftFlag)}`
      + ` 防沉迷${flagText(f37.indulgeGiftFlag)}`
      + ` 绑定${flagText(f37.bindingGiftFlag)}`
      + ` 每日位图${f37.dayGiftFlag}`
      + ` 等级位图${f37.levelGiftFlag}`,
    red: (0 == f37.bindingGiftFlag
      || 0 == f37.indulgeGiftFlag
      || 0 == f37.microGiftFlag) ? 1 : 0,
  });
  const sg = store?.sogou;
  if (sg) rows.push({
    key: "sogou",
    display: `搜狗 登录${sg.loginDays}天`
      + ` 微信${flagText(sg.isWxGift)}`
      + ` 微端${flagText(sg.microGiftFlag)}`
      + ` 新手${flagText(sg.noviceGiftFlag)}`
      + ` 绑手机${flagText(sg.phoneBindGiftFlag)}`,
    red: (0 == sg.isWxGift
      || 0 == sg.noviceGiftFlag
      || 0 == sg.loginGiftFlag
      || 0 == sg.levelGiftFlag) ? 1 : 0,
  });
  const ku = store?.ku25;
  if (ku) rows.push({
    key: "ku25",
    display: `酷25 今日充值${ku.todayPayNum}`
      + ` 盒子${flagText(ku.boxDown)}`
      + ` 实名${flagText(ku.isCard)}`
      + ` 每日登录${flagText(ku.everyDayLogin)}`
      + ` 每日充值${ku.everyDayPay}`
      + ` 微信${flagText(ku.wxGift)}`,
    red: 0,
  });
  if (store?.platform) rows.push({
    key: store.platformKey,
    display: `${store.platformKey} `
      + Object.entries(store.platform)
        .map(([k, v]) => `${k}=${v}`)
        .join(" "),
    red: 0,
  });
  const pfKey = store?.pfKey ?? null;
  const queryMsg =
    PLATFORM_QUERY_MSG[pfKey] ?? 1;
  const summaryText = rows.length
    ? `平台福利 ${rows.length} 渠道`
      + (pfKey ? ` pf=${pfKey}` : "")
    : "平台福利未下发"
      + (pfKey ? ` pf=${pfKey}` : "");
  const signature = JSON.stringify([
    open, summaryText,
    rows.map((r) => [r.display, r.red]),
    queryMsg,
  ]);
  return { open, rows, pfKey, queryMsg,
           loaded: !!store?.loaded,
           red4366, redQq,
           summaryText, signature };
}
