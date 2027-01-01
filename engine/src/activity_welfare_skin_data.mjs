// activityWelfare 目录三皮肤 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百五十二步):
// ActivityWlelfareViewSkin +
// ActivityWlelfareCardItemView +
// SignItemViewSkin (web/activityWelfare
// 目录三皮肤, 本步后目录收官; 本体福利窗
// 签到/月卡/激活码/摇钱树, 非外部渠道,
// 拼写 Wlelfare 照旧)。盘点: EXML 共 615,
// 类名未在现有 src/tools/slice/test/README
// 提及者本步前 212 (含 allPlatformFuli
// 渠道 64 只登记不推进, 提及法高估剩余),
// 本步后 209 (activityWelfare 3->0)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName/itemRendererSkinName 精确
// 引用, 不含自身 class; JS 皮肤名精确词次):
// - ActivityWlelfareViewSkin (1027x690, 宿主
//   app.ActivityWlelfareView extends gIRYTi,
//   EXML 引用 0, JS 皮肤名 1/宿主类名 3):
//   dragDropUI apay_bg2_png、bgImg1
//   flqd_bg0 alpha0.7、bgImg2、btnClose
//   内联 apay_x2、imgTitle biaoti_fuli
//   (宿主从不赋值)、group_10005 签到组
//   (listCalenda SignItemViewSkin、
//   bmpLb_curM「10月」visible=false、
//   tabItem ActWleFareTabSkin 5 占位、
//   itemList ItemBaseSkin、btnSign「签到」
//   visible=false 恒不显、btnGetGift
//   「领取奖励」、imgYiGet apay_yilingqu、
//   redDotSign visible=false 恒不赋值、
//   btnHelp0 RuleTipsButton ruleId68、
//   bmpLb_signNum「本月已签到15天」)、
//   group_10007 月卡组 visible=false
//   (imgCardIcon source 空、
//   imgMonthCardTitle yk_biaoqian_1、
//   imgMonthCardDay wlelfare_json.yk_30tian2、
//   btnBuy「68元购买」内联 yk_btn、
//   lbDesc「购买月卡不计入首充」
//   visible=false 恒不赋值、lbDay
//   「剩余28天」、listCardDesc 8 占位、
//   btnHelp ruleId19)、group_10011
//   激活码组 visible=false (btnPaste
//   visible=false、btnGetAward、InputCode
//   prompt「<请输入激活码>」maxChars120)、
//   group_yqs 摇钱树组 visible=false
//   (btnHelp_yqs ruleId91、cash_imgTree、
//   cash_effGrp 空组、cash_txtCondition/
//   Award/Cost/Time 皮肤默认文、
//   cash_imgAward icon_bangding、
//   cast_imgCost icon_yuanbao、btnCash、
//   cash_redPoint visible=false)、
//   infoGrp visible 由宿主控、tabBarMenu
//   ActivityPayButtonSkin。构造
//   OPENVIEW_CENTER, _helpDic
//   {10005:68,10007:64,10008:66,10009:65,
//   10010:67}, cashCowTimes=-1,
//   cardBuytype=1, dayAwardInfo/
//   vipCardStateArr/vipStateArr=[]。
// - ActivityWlelfareCardItemView (宽400
//   无高, 宿主 app.ActivityWlelfareCardItem
//   extends BaseItemRender, EXML 引用 0
//   (listCardDesc 宿主 initUI 改 renderer
//   类), JS 皮肤名 1/宿主类名 3):
//   labelDisplay「每天免费领取30000」
//   20 色0x5084fa + wlelfare_json.yk_dian。
// - SignItemViewSkin (96x95, 宿主
//   app.SignItemView extends BaseItemRender,
//   EXML 引用 1 (主窗 listCalenda
//   itemRendererSkinName), JS 皮肤名 0
//   (宿主 initUI 改 renderer 类)/宿主类名 3):
//   bmpLb「16」visible=false 恒不赋值、
//   imgIcon「13398」、itemCount「20」、
//   curDay「12月8号」visible=false、
//   lastImg flqd_bg2、imgToday flqd_bg3、
//   imgYiqiandao flqd_qd1 旋转-45、
//   signLab flqd_djqd visible=false。
// ActivityWlelfareView 逻辑:
// - initUI: itemList/listCalenda/
//   listCardDesc renderer 类改 ItemBase/
//   SignItemView/ActivityWlelfareCardItem。
// - open(e): selectActivityId=e (单参),
//   infoGrp.visible=false, MouseScroller
//   bind CalendaScroller, vKruVZ 七按钮,
//   tabBarMenu/tabItem ITEM_TAP, HFTK
//   post_25_3/25_4 updateInfo、post_g_0_7
//   updateCardData 与 updateCashCow (同
//   消息双绑照录)、post_26_83/
//   post_8_1/8_3/8_4 updateCashCow(Red),
//   vipDataInit, bindOptTabBar,
//   bindAwardTabBar。e 真: setDefaultTab,
//   setGroup(e), setData(e), 再扫
//   ActivityWelfareConf 找 view 且
//   actId==e 且 isCheckOpen(openlimit)
//   的行: 命中 infoGrp.visible=true +
//   setView(view,e) + 红点; 无命中
//   mAYZL.close(this) (现行真实表只有
//   10005/10408/10149/10148/10011 五行,
//   10007-10010 月卡与 "yqs" 摇钱树直开
//   均先 setGroup/setData 赋值后关窗
//   照录)。e 假: send_25_2(10005),
//   tabBarMenu.selectedIndex=0,
//   setGroup(10005), setData(10005)。
//   末尾 send_26_68(), updateCashCow(),
//   cash_imgTree.visible=true,
//   cash_effGrp.visible=false,
//   touchEnabled=false (updateCashCow
//   播特效藏树后被 open 覆盖照录;
//   MoneytreeconstConfig 缺失在
//   updateCashCow 首行抛, 前面赋值保留)。
// - getTabList: ActivityWelfareConf 行
//   (isCheckOpen(openlimit), 无 openlimit
//   恒真; sectionOpenDay>7 且
//   vipStateArr[0]==1 时 10008 行剔除),
//   FunExhibitionConfig[26].isOpenNeed
//   开则尾加 {Id:len+1,name「摇钱树」,
//   actId:"yqs"} (26 行缺失在此抛)。
// - setGroup(t): 先按 tabList 逐 actId
//   藏 group_<actId> (不在 tabList 的组
//   不藏、残留旧 visible 照录),
//   btnHelp.ruleId=_helpDic[t] (10005/
//   10011/yqs 为 undefined 照录),
//   10008/10009/10010 映射 10007,
//   group_<t> 存在才显。
// - setSignData: 服务器时刻当月逐日建
//   ActivityWlelfareData (day/isPast
//   过去1未来2今天不设/today=1/state
//   未初始化), listCalenda 数据源,
//   bmpLb_curM.text=月+"月" (visible
//   恒 false 不显照录), updateInfo()。
// - updateInfo: actInfo=getActivityInfo
//   (10005); actInfo 与 signArrs 均真才
//   继续 (info 缺失在 parseInt
//   (info.signStates) 抛)。dayAwardInfo
//   =awardStates 位1..27; signArrs 每项
//   noCurDay 真跳过, 否则 signStates
//   二进制串反转后 s[day]=="1" 才
//   state=1 (state 从不重置 0, s 下标
//   按 day 直取与 dayAwardInfo[GiftNums]
//   读位 GiftNums+1 的错位照录); bmpLb_signNum=
//   「本月已签到」+signdays+「天」;
//   awawardIndex=首个未领 GiftNums,
//   全领且 awawardIndex 已有旧值时
//   残留旧值 (仅 null/undefined 才取
//   首项照录); setItemState,
//   setDefaultItemTab, bindItemList;
//   redDot 位1..7, h[0] 不查, 首个
//   h[n]==1 (n>=1) 点亮 o[n-1] 页签红点。
// - setItemState: imgYiGet/btnGetGift
//   按 dayAwardInfo[awawardIndex] 互斥
//   (close 后 dayAwardInfo=null 在此抛),
//   btnGetGift 先「未达标」enabled=false,
//   未领且 signdays>=awawardIndex 才
//   「领取奖励」enabled=true。
// - onShowItemTap: lastItemIndex=
//   item.index (字符串键), bindItemList
//   (signNum) 后 getAwardIndex(index)
//   读 Activity10005Config[10005][index]
//   .GiftNums (行缺失 bind 后抛)。
// - setData(e): 10005 setSignData;
//   10007-10010 updateCardData 后
//   Activity10007Config[e] 缺失 return,
//   否则 listCardDesc 数据源=name
//   (数组的数组, 卡项取 data[0]);
//   其余 actId (10011/yqs/子窗) 不动。
// - updateCardData: 行缺失整段不动;
//   imgMonthCardTitle=titleIcon、
//   imgCardIcon=bg、cardBuytype=type,
//   countdown==1 imgMonthCardDay=
//   "yk_30tian"+lbDay 显, 否则
//   "yk_30tian2"+lbDay 藏; 仅 10007/
//   10009 按月卡/大药计时器算 cardTimer
//   并覆盖 lbDay.visible, 10008/10010
//   cardTimer 残留 (首开 undefined ->
//   lbDay.text「剩余NaN天」照录);
//   lbDay.text=「剩余」+format_7
//   (floor(cardTimer/1000)) (<1天「N小时」
//   否则「N天」); setMonthState(buttontxt)
//   四 type 分支 (已购/已领取/领取奖励/
//   buttontxt 与 enabled 照录, type
//   其它值 btnBuy 不动)。
// - updateCashCow: cash_txtCondition=
//   ruledisplay; isCheckOpen(limit) 真:
//   cashCowData.times (数据缺失在此抛,
//   条件文已赋), 剩余次数文 + vip 等级
//   times 表 objectToArray (真值才入列,
//   0 值被吞照录) a[vip]>a[0] 追加会员
//   特权次数; cost2 真才赋消耗文/图标
//   (空数组 r[0].count 抛); 奖励取
//   Opendaylimit<=sectionOpenDay 最大者
//   (同值先行者胜, 后行不替换照录),
//   reward 中 type==2 才赋 (末个胜);
//   cashCowTimes>-1 且大于新 times 播
//   特效; 条件文藏、其余显、红点刷新。
//   假: 条件文显、其余全藏含红点。
// - onClick: btnSign send_25_1(10005,10);
//   btnGetGift BagRemainConfig[4] 真才
//   查背包容量 send_25_1(10005,12,
//   [awawardIndex]) 或提示 bagtips;
//   btnBuy 四 type 状态门 send_26_61
//   或 buyTips (send_26_62); btnClose
//   关窗; btnPaste 读剪贴板填 InputCode;
//   btnGetAward InputCode trim 空或
//   原长<5 直接 return, 否则
//   send_26_63(原文不 trim 照录);
//   btnCash limit 未开提示 ruledisplay,
//   times<=0 提示「次数不足」, 否则
//   send_26_69。发包只透出不连服务器。
// - updateCode: language_Wlelfare_Text4
//   [codeState] 真才提示该文, 空串项/
//   越界提示「未知错误」。
// - close: super/$onClose, curPanel
//   Naoc+close, cashCowMc destroy,
//   MouseScroller unbind, 七按钮 fEHj,
//   两页签解绑, signArrs removeAll 后
//   null, vip 两数组=[], dayAwardInfo
//   先=[] 后=null, actInfo=null,
//   tabList.removeAll() 后 null
//   (未 open 先 close 时 tabList
//   undefined 在此抛, 前面重置已生效;
//   selectActivityId/awawardIndex/
//   cardTimer/cashCowTimes 不重置照录)。
// 卡项 dataChanged: labelDisplay.textFlow
// =qYVI(data[0]) (data 空在此抛, data
// 为字符串取首字照录)。
// 签到项 dataChanged: data 真才赋值;
// SignPrizeConfig[day].prz[0] 真才赋
// itemCount=count, type0 查 StdItems
// icon, 否则 sztgR(type)[1] (行/结果
// 缺失 imgIcon 残留; prz 空数组
// prz[0].count 抛、其余全不赋照录);
// curDay.visible=过去或今天?false:true,
// imgIcon.alpha 过去0.6否则1, curDay.text
// =当月+"月"+day+"日", textColor 今天
// 0x28EE01 否则 0xE5DDCF, imgYiqiandao
// source state?"flqd_qd1":"flqd_qd2",
// imgYiqiandao/lastImg visible=过去或
// (今天且 state), imgToday.visible=today,
// signLab.visible=今天且未签。构造绑
// 自身点击, today 才 send_25_1(10005,10)。
// 现行真实配置 (config.xml 本地核对,
// 不入仓; check 注入真实表):
// ActivityWelfareConf 5 行 (10005 每日
// 签到/10408 在线豪礼 view/10149 装备
// 首爆 view/10148 BOSS首杀 view/10011
// 激活码, 均无 openlimit, 无 10007-
// 10010 行), Activity10005Config[10005]
// 5 档 GiftNums 2/5/10/18/26,
// Activity10007Config 4 行 (10007
// type2 countdown1/10008 type1
// countdown0/10009 type3 countdown1/
// 10010 type4 countdown0, name 各 3 行),
// SignPrizeConfig 31 行 prz 全 type0
// id826 count1, MoneytreeconstConfig
// limit zsLevel2 times [1,3,6,10,15,20,
// 25,25] cost2 type4 count10,
// MoneytreeRewardConfig 6 行
// Opendaylimit 1/1/7/7/30/30 (同值
// 先行胜), FunExhibitionConfig[26]
// isOpenNeed zsLevel2+level1 param yqs。
// 未核清: vKruVZ/fEHj/HFTK/Naoc/$onClose
// 封装、qYVI 与 ruleRichSegments 差异、
// MouseScroller/RedDotControl/
// RuleTipsButton 内层、getRedCashCow
// 判定、setView 子窗 (OnlineRewardsView/
// OpenServerSportsView 本体另组)、
// ItemBaseSkin 展开细节、overLength
// 大数格式、剪贴板权限路径。
import { resolveSource } from "./exml.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

// 合成样本配置 (结构仿真实表, 非真实
// 配置; 真实表只在 check 本地注入)
export const ACTIVITY_WELFARE_SAMPLE_WELFARE_CONF = {
  1: { Id: 1, actId: 10005, name: "样本签到" },
  2: { Id: 2, actId: 10408, name: "样本在线",
    view: "app.OnlineRewardsView" },
  3: { Id: 3, actId: 10149, name: "样本首爆",
    view: "app.OpenServerSportsView" },
  4: { Id: 4, actId: 10148, name: "样本首杀",
    view: "app.OpenServerSportsView" },
  5: { Id: 5, actId: 10011, name: "样本激活码" },
};
export const ACTIVITY_WELFARE_SAMPLE_10005 = {
  10005: {
    1: { GiftNums: 2, GiftTable: [
      { type: 0, id: 9001, count: 1 },
      { type: 2, id: 2, count: 10000 }] },
    2: { GiftNums: 5, GiftTable: [
      { type: 0, id: 9001, count: 2 }] },
    3: { GiftNums: 10, GiftTable: [
      { type: 0, id: 9002, count: 1 }] },
  },
};
export const ACTIVITY_WELFARE_SAMPLE_10007 = {
  10007: { countdown: 1, type: 2,
    name: [["样本月卡行一"], ["样本月卡行二"]],
    titleIcon: "yk_biaoqian_2", bg: "yk_icon2",
    buttontxt: "样本购买" },
  10008: { countdown: 0, type: 1,
    name: [["样本特权行"]],
    titleIcon: "yk_biaoqian_1", bg: "yk_icon1",
    buttontxt: "样本特权购买" },
  10009: { countdown: 1, type: 3,
    name: [["样本大药行"]],
    titleIcon: "yk_biaoqian_3", bg: "yk_icon3",
    buttontxt: "样本大药购买" },
  10010: { countdown: 0, type: 4,
    name: [["样本贵族行"]],
    titleIcon: "yk_biaoqian_4", bg: "yk_icon4",
    buttontxt: "样本贵族购买" },
};
export const ACTIVITY_WELFARE_SAMPLE_SIGN_PRIZE =
  Object.fromEntries(Array.from({ length: 31 },
    (_, i) => [i + 1, { day: i + 1,
      prz: [{ type: 0, id: 9001, count: 1 }] }]));
export const ACTIVITY_WELFARE_SAMPLE_MONEYTREE = {
  ruledisplay: "|C:0xe50000&T:样本2转开启|",
  limit: { zsLevel: 2 },
  times: [1, 3, 6, 10],
  cost2: [{ id: 4, type: 4, count: 10 }],
};
export const ACTIVITY_WELFARE_SAMPLE_MONEYTREE_REWARD = {
  1: { id: 1, Opendaylimit: 1,
    reward: [{ id: 2, type: 2, count: 200000 }] },
  2: { id: 2, Opendaylimit: 7,
    reward: [{ id: 2, type: 2, count: 280000 }] },
  3: { id: 3, Opendaylimit: 7,
    reward: [{ id: 2, type: 2, count: 380000 }] },
};
export const ACTIVITY_WELFARE_SAMPLE_STD_ITEMS = {
  9001: { name: "合成签到物", icon: 12001,
    desc: "合成说明", showQuality: 2 },
  9002: { name: "合成奖励物", icon: 12002,
    desc: "合成说明", showQuality: 1 },
};
export const ACTIVITY_WELFARE_SAMPLE_NUMERICAL_ICON = {
  2: { name: "合成绑金", icon: 13124,
    description: "合成绑金说明" },
  4: { name: "合成元宝", icon: 13125,
    description: "合成元宝说明" },
};

export const ACTIVITY_WELFARE_SKINS = {
  ActivityWlelfareViewSkin: S(1027, 690,
    "app.ActivityWlelfareView", 0, 1, {
      dragDropUI: P("apay_bg2_png"),
      bgImg1: P("flqd_bg0"),
      bgImg2: P("com_bg_kuang_6_png"),
      btnClose: P(null, ""),
      imgTitle: P("biaoti_fuli"),
      group_10005: P(),
      CalendaScroller: P(),
      listCalenda: P(),
      bmpLb_curM: P(null, "10月", false),
      tabItem: P(),
      itemList: P(),
      btnSign: P(null, "签到", false),
      btnGetGift: P(null, "领取奖励"),
      imgYiGet: P("apay_yilingqu"),
      redDotSign: P(null, null, false),
      btnHelp0: P(null, "Button"),
      bmpLb_signNum: P(null, "本月已签到15天"),
      group_10007: P(null, null, false),
      imgCardIcon: P(""),
      imgMonthCardTitle: P("yk_biaoqian_1"),
      imgMonthCardDay: P("wlelfare_json.yk_30tian2"),
      btnBuy: P(null, "68元购买"),
      lbDesc: P(null, "购买月卡不计入首充", false),
      lbDay: P(null, "剩余28天"),
      listCardDesc: P(),
      btnHelp: P(null, "Button"),
      group_10011: P(null, null, false),
      btnPaste: P(null, "", false),
      btnGetAward: P(null, ""),
      InputCode: P(null, ""),
      group_yqs: P(null, null, false),
      btnHelp_yqs: P(null, "Button"),
      cash_imgTree: P("btnbg_png"),
      cash_effGrp: P(),
      cash_txtCondition:
        P(null, "官职达到六品开启摇钱树功能"),
      cash_txtAward:
        P(null, "可获得：       3300000(有10%的几率暴击)"),
      cash_txtCost:
        P(null, "消耗：      300(优先消耗摇钱树叶)"),
      cash_imgAward: P("icon_bangding"),
      cast_imgCost: P("icon_yuanbao"),
      cash_txtTime: P(null, "剩余次数：10"),
      btnCash: P(null, ""),
      cash_redPoint: P(null, null, false),
      infoGrp: P(),
      tabScroller: P(),
      tabBarMenu: P(),
    }),
  ActivityWlelfareCardItemView: S(400, null,
    "app.ActivityWlelfareCardItem", 0, 1, {
      labelDisplay: P(null, "每天免费领取30000"),
    }),
  SignItemViewSkin: S(96, 95,
    "app.SignItemView", 1, 0, {
      bmpLb: P(null, "16", false),
      imgIcon: P("13398"),
      itemCount: P(null, "20"),
      curDay: P(null, "12月8号", false),
      lastImg: P("flqd_bg2"),
      imgToday: P("flqd_bg3"),
      imgYiqiandao: P("flqd_qd1"),
      signLab: P(null, null, false),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(ACTIVITY_WELFARE_SKINS))
  WANT[name] = Object.keys(meta.parts);

const HELP_DIC = { 10005: 68, 10007: 64,
  10008: 66, 10009: 65, 10010: 67 };
const CODE_TEXTS = [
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

const ctxOf = (params) => ({
  welfareConf: params.welfareConf === undefined
    ? ACTIVITY_WELFARE_SAMPLE_WELFARE_CONF
    : params.welfareConf,
  activity10005: params.activity10005 === undefined
    ? ACTIVITY_WELFARE_SAMPLE_10005
    : params.activity10005,
  activity10007: params.activity10007 === undefined
    ? ACTIVITY_WELFARE_SAMPLE_10007
    : params.activity10007,
  signPrize: params.signPrize === undefined
    ? ACTIVITY_WELFARE_SAMPLE_SIGN_PRIZE
    : params.signPrize,
  moneytree: params.moneytree === undefined
    ? ACTIVITY_WELFARE_SAMPLE_MONEYTREE
    : params.moneytree,
  moneytreeReward:
    params.moneytreeReward === undefined
      ? ACTIVITY_WELFARE_SAMPLE_MONEYTREE_REWARD
      : params.moneytreeReward,
  funExhibition26:
    params.funExhibition26 === undefined
      ? { isOpenNeed: { zsLevel: 2, level: 1 } }
      : params.funExhibition26,
  bagRemain4: params.bagRemain4 === undefined
    ? { bagremain: [0, 16, 16], bagtips: "样本背包不足" }
    : params.bagRemain4,
  stdItems: params.stdItems === undefined
    ? ACTIVITY_WELFARE_SAMPLE_STD_ITEMS
    : params.stdItems,
  numericalIcon: params.numericalIcon === undefined
    ? ACTIVITY_WELFARE_SAMPLE_NUMERICAL_ICON
    : params.numericalIcon,
  hasPayer: params.hasPayer !== false,
});

const bit = (v, n) => (v >> (n - 1)) & 1;
const replaceS = (tpl, v) =>
  tpl.replace("%s", `${v}`);
function overLength(count) {
  const n = count ?? 0;
  if (n < 1e5) return `${Math.floor(n)}`;
  if (n > 1e8) return `${Math.floor((n / 1e8) * 10) / 10}亿`;
  return `${Math.floor((n / 1e4) * 10) / 10}万`;
}
function sztgR(type, id, ctx) {
  if (!ctx.hasPayer) return "";
  if (0 == type) {
    const s = ctx.stdItems?.[id];
    if (s) return [s.name, s.icon, s.desc, s.showQuality];
  } else {
    const a = ctx.numericalIcon?.[type];
    if (a) return [a.name, a.icon, a.description];
  }
  return undefined;
}
const MONEY_ICON = { 1: "icon_jinbi",
  2: "icon_bangding", 3: "icon_yinliang",
  4: "icon_yuanbao", 20: "main_zlb" };
const formatMini = (t) =>
  12622752e5 + 1000 * (2147483647 & t);
function format7(sec) {
  const ms = 1000 * sec;
  return ms < 86400000
    ? `${Math.floor(ms / 3600000)}小时`
    : `${Math.floor(ms / 86400000)}天`;
}
function itemBaseView(entry, ctx, pend) {
  const v = {
    kind: "activityWelfareItemBase",
    entry: entry ?? null,
    itemBgSource: "quality_1",
    itemIconSource: "11000",
    itemCountText: "30",
    imgNuBgSource: "yan_1",
    imgNuBgVisible: false,
    bestEquipVisible: false,
    starLabelVisible: false,
    stdMissing: false, pending: null,
  };
  if (entry && typeof entry === "object") {
    if (0 == entry.type) {
      const row = ctx.stdItems?.[entry.id] ?? null;
      if (!row) v.stdMissing = true;
      else {
        v.itemBgSource = "quality_" + (row.showQuality ?? 0);
        v.itemIconSource = `${row.icon}`;
        v.itemCountText = entry.count > 1
          ? overLength(entry.count) : "";
        v.imgNuBgSource = row.iseffect
          ? `yan_${row.iseffect}` : "";
        v.imgNuBgVisible = !!row.iseffect;
        if (row.itemEff) {
          v.pending = "itemEff";
          pend("itemEff");
        }
      }
    } else {
      const s = sztgR(entry.type, 0, ctx);
      if (s) {
        v.itemBgSource = "quality_0";
        v.itemIconSource = `${s[1]}`;
        v.itemCountText = entry.count > 1
          ? overLength(entry.count) : "";
      }
    }
  }
  return v;
}

export function activityWelfareSkinData({
  skin = "ActivityWlelfareViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = ACTIVITY_WELFARE_SKINS[skin]
    ?? ACTIVITY_WELFARE_SKINS.ActivityWlelfareViewSkin;
  const isCard = skin === "ActivityWlelfareCardItemView";
  const isSign = skin === "SignItemViewSkin";
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true, closed: false,
    selectActivityId: null,
    tabList: null, tabSelectedIndex: null,
    awardTabList: null, awardTabSelectedIndex: null,
    awardTabRedDots: null, tabRedDots: null,
    signArrs: null, signViews: null,
    dayAwardInfo: [], vipStateArr: [],
    vipCardStateArr: [], actInfo: null,
    awawardIndex: null, lastItemIndex: null,
    itemListData: null, cardDescData: null,
    cardBuytype: 1, cardTimer: null,
    monthCardTimer: null, bigDrugMonthCardTimer: null,
    cashCowTimes: -1, helpRuleId: null,
    curPanel: null, bindCount: 0,
    signItemData: null, cardItemData: null,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        textFlow: null, enabled: true };
  }
  st.skinName = skin;
  st.host = host ?? meta.host;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id)) st.assigned.push(id);
  };
  const eff = (s) => st.effects.push(s);
  const part = (id) =>
    (hosts[id] ?? true) && st.parts[id]
      ? st.parts[id] : null;
  const setPart = (id, patch) => {
    const p = part(id);
    if (p) { Object.assign(p, patch); mark(id); }
    return p;
  };
  const ctx = ctxOf(params);
  const throwAt = (stage) => {
    st.threw = true;
    st.throwStage = stage;
  };
  const serverTimeMs = params.serverTimeMs
    ?? new Date(2027, 0, 15).getTime();
  const payer = params.payer ?? {};
  const sectionOpenDay = params.sectionOpenDay ?? 30;
  const vipLv = params.vipLv ?? 0;

  const isCheckOpen = (limit) => {
    if (!ctx.hasPayer) return false;
    if (!limit) return true;
    if (limit.level && (payer.level ?? 1) < limit.level)
      return false;
    if (limit.openDay && sectionOpenDay < limit.openDay)
      return false;
    if (limit.zsLevel
        && (payer.zsLevel ?? 2) < limit.zsLevel)
      return false;
    if (limit.vip && vipLv < limit.vip) return false;
    if (limit.office
        && (payer.office ?? 0) < limit.office)
      return false;
    if (limit.smLevel
        && (payer.smLevel ?? 0) < limit.smLevel)
      return false;
    if (limit.ngLevel
        && (payer.ngLevel ?? 0) < limit.ngLevel)
      return false;
    return true;
  };
  const vipDataInit = () => {
    const e = params.vipState ?? 0;
    st.vipStateArr = [bit(e, 1), bit(e, 2)];
    const n = params.vipCardState ?? 0;
    st.vipCardStateArr =
      [bit(n, 1), bit(n, 2), bit(n, 3), bit(n, 4)];
  };
  const getTabList = () => {
    let e = true;
    const i = ctx.welfareConf;
    if (sectionOpenDay > 7
        && 1 == st.vipStateArr[0]) e = false;
    const n = [];
    for (const s in i) if (i[Number(s)]) {
      if (10008 == i[s].actId && !e) continue;
      if (!isCheckOpen(i[s].openlimit)) continue;
      n.push(i[s]);
    }
    const a = ctx.funExhibition26;
    if (!a) {
      throwAt("getTabList:FunExhibitionConfig[26].isOpenNeed");
      return null;
    }
    if (isCheckOpen(a.isOpenNeed)) n.push({
      Id: n.length + 1, name: "摇钱树", actId: "yqs" });
    return n;
  };
  const awardRows = () =>
    ctx.activity10005?.[10005];
  const getAwardSignArr = () => {
    const e = awardRows();
    const i = [];
    for (const n in e)
      if (e[Number(n)]) i.push(e[n].GiftNums);
    return i;
  };
  const getAwawrdList = (giftNums) => {
    const e = awardRows();
    let n = [];
    for (const s in e)
      if (e[Number(s)] && giftNums == e[s].GiftNums)
        n = e[Number(s)].GiftTable;
    return n;
  };
  const bindItemList = (giftNums) => {
    st.itemListData = (getAwawrdList(giftNums) ?? [])
      .map((en) => itemBaseView(en, ctx, pend));
    setPart("itemList", {});
  };
  const setGroup = (t) => {
    for (const row of st.tabList ?? []) {
      const id = `group_${row.actId}`;
      if (st.parts[id]) setPart(id, { visible: false });
    }
    st.helpRuleId = HELP_DIC[t];
    setPart("btnHelp", { ruleId: st.helpRuleId ?? null });
    let g = t;
    if (10008 == g || 10009 == g || 10010 == g) g = 10007;
    const id = `group_${g}`;
    if (st.parts[id]) setPart(id, { visible: true });
  };
  const signViewOf = (item) => {
    const v = {
      kind: "activityWelfareSignItem",
      day: item.day, state: item.state ?? null,
      isPast: item.isPast ?? 0,
      today: item.today ?? null,
      imgIconSource: "13398", imgIconAlpha: 1,
      itemCountText: "20",
      curDayText: "12月8号", curDayVisible: false,
      curDayColor: 15064527,
      lastImgVisible: true, imgTodayVisible: true,
      imgYiqiandaoSource: "flqd_qd1",
      imgYiqiandaoVisible: true,
      signLabVisible: false, threw: false,
    };
    const e = ctx.signPrize?.[item.day];
    if (e && e.prz) {
      const i = e.prz[0];
      if (!i) { v.threw = true; return v; }
      v.itemCountText = `${i.count}`;
      if (0 == i.type) {
        const n = ctx.stdItems?.[i.id];
        if (n) v.imgIconSource = `${n.icon}`;
      } else {
        const s = sztgR(i.type, i.id, ctx);
        if (s) v.imgIconSource = `${s[1]}`;
      }
    }
    const past = !!(item.isPast && 1 == item.isPast);
    v.curDayVisible = past || item.today ? false : true;
    v.imgIconAlpha = past ? 0.6 : 1;
    const month = new Date(serverTimeMs).getMonth() + 1;
    v.curDayText = `${month}月${item.day}日`;
    v.curDayColor = item.today ? 2682369 : 15064527;
    v.imgYiqiandaoSource =
      item.state ? "flqd_qd1" : "flqd_qd2";
    v.imgYiqiandaoVisible =
      !!(past || (item.today && item.state));
    v.lastImgVisible = v.imgYiqiandaoVisible;
    v.imgTodayVisible = !!item.today;
    v.signLabVisible = !!(item.today && !item.state);
    return v;
  };
  const refreshSignViews = () => {
    st.signViews = (st.signArrs ?? [])
      .map((item) => signViewOf(item));
  };
  const setItemState = () => {
    if (!st.dayAwardInfo) {
      throwAt("setItemState:dayAwardInfo[awawardIndex]");
      return false;
    }
    const got = st.dayAwardInfo[st.awawardIndex];
    setPart("imgYiGet", { visible: Boolean(got) });
    setPart("btnGetGift", {
      visible: !Boolean(got),
      text: "未达标", enabled: false });
    if (!got
        && (st.actInfo && st.actInfo.info.signdays)
          >= st.awawardIndex)
      setPart("btnGetGift",
        { text: "领取奖励", enabled: true });
    return true;
  };
  const setObtTabRedDotState = () => {
    st.tabRedDots = (st.tabList ?? []).map((row) => {
      const n = row.actId;
      if (n == 10005 || 10408 == n
          || 10148 == n || 10149 == n) {
        if (row.view) {
          const info = params.actInfos?.[n]
            ?? (n == 10005 ? st.actInfo : null);
          return !!(info && 0 != info.redDot);
        }
        pend("redDotControlInner");
        return false;
      }
      if ("yqs" == n) {
        pend("redDotControlInner");
        return (params.redCashCow ?? 0) > 0;
      }
      return false;
    });
  };
  const updateInfo = () => {
    st.actInfo = params.actInfo === undefined
      ? null : params.actInfo;
    if (!(st.actInfo && st.signArrs)) return;
    if (!st.actInfo.info) {
      throwAt("updateInfo:actInfo.info.signStates");
      return;
    }
    const e = parseInt(st.actInfo.info.signStates)
      .toString(2);
    st.dayAwardInfo = [];
    for (let n = 1; 27 >= n; n++)
      st.dayAwardInfo.push(
        bit(st.actInfo.info.awardStates, n));
    const s = e.split("").reverse();
    for (const r of st.signArrs)
      if (!r.noCurDay && "1" == s[r.day]) r.state = 1;
    refreshSignViews();
    setPart("listCalenda", {});
    setPart("bmpLb_signNum", {
      text: `本月已签到${st.actInfo.info.signdays}天` });
    const o = getAwardSignArr();
    for (let n = 0; n < o.length; n++)
      if (0 == st.dayAwardInfo[o[n]]) {
        st.awawardIndex = o[n];
        break;
      }
    if (null == st.awawardIndex)
      st.awawardIndex = o[0];
    if (!setItemState()) return;
    st.awardTabSelectedIndex = null;
    (st.awardTabList ?? []).forEach((row, idx) => {
      if (row.signNum == st.awawardIndex)
        st.awardTabSelectedIndex = idx;
    });
    bindItemList(st.awawardIndex);
    const h = [];
    for (let n = 1; 7 >= n; n++)
      h.push(bit(st.actInfo.redDot, n));
    setObtTabRedDotState();
    st.awardTabRedDots =
      (st.awardTabList ?? []).map(() => false);
    for (let n = 1; n < h.length; n++)
      if (1 == h[n]) {
        const target = o[n - 1];
        st.awardTabRedDots =
          (st.awardTabList ?? [])
            .map((row) => row.signNum == target);
        break;
      }
  };
  const setSignData = () => {
    const now = new Date(serverTimeMs);
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const days = new Date(year, month, 0).getDate();
    const list = [];
    for (let h = 1; days >= h; h++) {
      const p = { day: h, isPast: 0 };
      if (now.getDate() > h) p.isPast = 1;
      else if (now.getDate() < h) p.isPast = 2;
      if (now.getDate() === h) p.today = 1;
      list.push(p);
    }
    st.signArrs = list;
    refreshSignViews();
    setPart("listCalenda", {});
    setPart("bmpLb_curM", { text: `${month}月` });
    updateInfo();
  };
  const setMonthState = (buttontxt) => {
    const t = st.cardBuytype;
    if (1 == t) {
      if (0 == st.vipStateArr[0])
        setPart("btnBuy",
          { text: buttontxt, enabled: true });
      else setPart("btnBuy",
        { text: "已购买", enabled: false });
    } else if (2 == t) {
      if (0 == st.vipCardStateArr[1])
        setPart("btnBuy", {
          text: st.cardTimer > 0
            ? "领取奖励" : buttontxt,
          enabled: true });
      else setPart("btnBuy",
        { text: "已领取", enabled: false });
    } else if (3 == t) {
      if (0 == st.vipCardStateArr[2])
        setPart("btnBuy", {
          text: st.cardTimer > 0
            ? "领取奖励" : buttontxt,
          enabled: true });
      else setPart("btnBuy",
        { text: "已领取", enabled: false });
    } else if (4 == t) {
      if (1 == st.vipStateArr[1]) {
        if (st.vipCardStateArr[3] > 0)
          setPart("btnBuy",
            { text: "已领取", enabled: false });
        else setPart("btnBuy",
          { text: "领取奖励", enabled: true });
      } else setPart("btnBuy",
        { text: buttontxt, enabled: true });
    }
  };
  const updateCardData = () => {
    const e = ctx.activity10007?.[st.selectActivityId];
    if (!e) return;
    vipDataInit();
    setPart("imgMonthCardTitle",
      { source: e.titleIcon });
    setPart("imgCardIcon", { source: e.bg });
    st.cardBuytype = e.type;
    if (1 == e.countdown) {
      setPart("imgMonthCardDay", { source: "yk_30tian" });
      setPart("lbDay", { visible: true });
    } else {
      setPart("imgMonthCardDay",
        { source: "yk_30tian2" });
      setPart("lbDay", { visible: false });
    }
    st.monthCardTimer = params.monthCardTimer ?? 0;
    st.bigDrugMonthCardTimer =
      params.bigDrugMonthCardTimer ?? 0;
    if (10007 == st.selectActivityId) {
      st.cardTimer = formatMini(st.monthCardTimer)
        - serverTimeMs;
      setPart("lbDay",
        { visible: st.cardTimer > 0 });
    } else if (10009 == st.selectActivityId) {
      st.cardTimer =
        formatMini(st.bigDrugMonthCardTimer)
        - serverTimeMs;
      setPart("lbDay",
        { visible: st.cardTimer > 0 });
    }
    setPart("lbDay", {
      text: `剩余${format7(
        Math.floor((st.cardTimer ?? NaN) / 1000))}` });
    setMonthState(e.buttontxt);
  };
  const setData = (e) => {
    if (e == 10005) setSignData();
    else if (10007 == e || 10008 == e
        || 10009 == e || 10010 == e) {
      updateCardData();
      const i = ctx.activity10007?.[st.selectActivityId];
      if (!i) return;
      st.cardDescData = (i.name ?? []).map((row) => ({
        kind: "activityWelfareCard",
        raw: row,
        text: ruleRichSegments(
          Array.isArray(row) ? row[0] : row?.[0]).text,
        textFlow: Array.isArray(row) ? row[0] : row?.[0],
      }));
      setPart("listCardDesc", {});
    }
  };
  const updateCashCowRed = () => {
    pend("getRedCashCow");
    setPart("cash_redPoint",
      { visible: (params.redCashCow ?? 0) > 0 });
  };
  const playCashEffect = () => {
    setPart("cash_imgTree", { visible: false });
    setPart("cash_effGrp", { visible: true });
    eff("cashCowMc.playFileEff(eff_fcs,2)透出");
  };
  const updateCashCow = () => {
    const e = ctx.moneytree;
    if (!e) {
      throwAt("updateCashCow:MoneytreeconstConfig.ruledisplay");
      return;
    }
    setPart("cash_txtCondition", {
      text: ruleRichSegments(e.ruledisplay).text,
      textFlow: e.ruledisplay });
    if (isCheckOpen(e.limit)) {
      const data = params.cashCowData === undefined
        ? { times: 1 } : params.cashCowData;
      if (!data) {
        throwAt("updateCashCow:cashCowData.times");
        return;
      }
      const i = data.times;
      let n = replaceS("剩余次数:|C:0x1EC605&T:%s|", i);
      const a = [];
      for (const k of Object.keys(e.times ?? {}))
        if (e.times[k]) a.push(e.times[k]);
      if (a[vipLv] > a[0])
        n += replaceS(
          "|C:0x1EC605&T:(会员特权次数+%s)|",
          a[vipLv] - a[0]);
      setPart("cash_txtTime", {
        text: ruleRichSegments(n).text, textFlow: n });
      const r = e.cost2;
      if (r) {
        if (!r[0]) {
          throwAt("updateCashCow:cost2[0].count");
          return;
        }
        const raw = replaceS(
          "消耗：      |C:0x1EC605&T:%s(优先消耗摇钱树叶)|",
          r[0].count);
        setPart("cash_txtCost", {
          text: ruleRichSegments(raw).text,
          textFlow: raw });
        setPart("cast_imgCost",
          { source: `${MONEY_ICON[r[0].type] ?? ""}` });
      }
      const l = ctx.moneytreeReward ?? {};
      let h;
      for (const p in l)
        if (sectionOpenDay >= l[p].Opendaylimit
            && (!h || h.Opendaylimit < l[p].Opendaylimit))
          h = l[p];
      if (h) for (const p in h.reward)
        if (2 == h.reward[p].type) {
          const raw = replaceS(
            "可获得：      |C:0x1EC605&T:%s(有10%几率暴击)|",
            h.reward[p].count);
          setPart("cash_txtAward", {
            text: ruleRichSegments(raw).text,
            textFlow: raw });
          setPart("cash_imgAward", {
            source: `${MONEY_ICON[h.reward[p].type] ?? ""}` });
        }
      if (st.cashCowTimes > -1 && st.cashCowTimes > i)
        playCashEffect();
      st.cashCowTimes = i;
      setPart("cash_txtCondition", { visible: false });
      setPart("cash_txtAward", { visible: true });
      setPart("cash_txtCost", { visible: true });
      setPart("cash_txtTime", { visible: true });
      setPart("cast_imgCost", { visible: true });
      setPart("cash_imgAward", { visible: true });
      setPart("btnCash", { visible: true });
      updateCashCowRed();
    } else {
      setPart("cash_txtCondition", { visible: true });
      setPart("cash_txtAward", { visible: false });
      setPart("cash_txtCost", { visible: false });
      setPart("cash_txtTime", { visible: false });
      setPart("cast_imgCost", { visible: false });
      setPart("cash_imgAward", { visible: false });
      setPart("btnCash", { visible: false });
      setPart("cash_redPoint", { visible: false });
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (isCard) {
    if (event === "dataChanged") {
      st.branch = "ActivityWlelfareCardItem.dataChanged";
      const data = params.data ?? null;
      st.cardItemData = data;
      if (data == null) {
        throwAt("ActivityWlelfareCardItem.dataChanged:data[0]");
      } else {
        const raw = data[0];
        setPart("labelDisplay", {
          text: ruleRichSegments(raw).text,
          textFlow: raw });
      }
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (isSign) {
    if (event === "dataChanged") {
      st.branch = "SignItemView.dataChanged";
      const data = params.data ?? null;
      st.signItemData = data;
      if (data) {
        const v = signViewOf(data);
        if (v.threw) {
          throwAt("SignItemView.dataChanged:prz[0].count");
        } else {
          setPart("itemCount",
            { text: v.itemCountText });
          setPart("imgIcon", {
            source: v.imgIconSource,
            alpha: v.imgIconAlpha });
          setPart("curDay", {
            text: v.curDayText,
            visible: v.curDayVisible,
            textColor: v.curDayColor });
          setPart("imgYiqiandao", {
            source: v.imgYiqiandaoSource,
            visible: v.imgYiqiandaoVisible });
          setPart("lastImg",
            { visible: v.lastImgVisible });
          setPart("imgToday",
            { visible: v.imgTodayVisible });
          setPart("signLab",
            { visible: v.signLabVisible });
        }
      }
    } else if (event === "onClick") {
      st.branch = "SignItemView.onClick";
      if (st.signItemData?.today)
        eff("send_25_1(10005,10)透出");
    } else if (event === "$onRemoveFromStage") {
      st.branch = "SignItemView.$onRemoveFromStage";
      eff("fEHj(this,onClick)透出");
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (event === "open") {
    st.branch = "ActivityWlelfareView.open";
    st.closed = false;
    const e = params.args
      ? params.args[0] : params.selectActivityId;
    st.selectActivityId = e ?? null;
    setPart("infoGrp", { visible: false });
    st.bindCount++;
    eff("MouseScroller.bind(CalendaScroller)透出");
    eff("bind:btnSign,btnClose,btnGetGift,btnBuy,"
      + "btnPaste,btnGetAward,btnCash透出");
    eff("tabBarMenu/tabItem ITEM_TAP透出");
    eff("HFTK post_25_3/25_4 updateInfo透出");
    eff("HFTK post_g_0_7 updateCardData+updateCashCow透出");
    eff("HFTK post_26_83 updateCashCow透出");
    eff("HFTK post_8_1/8_3/8_4 updateCashCowRed透出");
    vipDataInit();
    const tabs = getTabList();
    if (tabs === null) return finish(st, skin);
    st.tabList = tabs;
    setPart("tabBarMenu", {});
    const e5 = awardRows();
    st.awardTabList = [];
    for (const n in e5) if (e5[Number(n)])
      st.awardTabList.push({
        tabName: `签到${e5[n].GiftNums}次`,
        signNum: e5[n].GiftNums, index: n });
    setPart("tabItem", {});
    if (st.selectActivityId) {
      st.tabSelectedIndex = null;
      st.tabList.forEach((row, idx) => {
        if (row.actId == st.selectActivityId)
          st.tabSelectedIndex = idx;
      });
      setGroup(st.selectActivityId);
      setData(st.selectActivityId);
      if (st.threw) return finish(st, skin);
      let q = false;
      const conf = ctx.welfareConf ?? {};
      for (const s in conf) {
        if (!conf[Number(s)]) continue;
        if (!conf[s].view
            || st.selectActivityId != conf[s].actId)
          continue;
        if (!isCheckOpen(conf[s].openlimit)) continue;
        setPart("infoGrp", { visible: true });
        st.curPanel = conf[s].view;
        pend("setViewSubPanel");
        eff(`setView(${conf[s].view},`
          + `${st.selectActivityId})透出`);
        setObtTabRedDotState();
        q = true;
        break;
      }
      if (!q) {
        eff("mAYZL.close(this)透出");
        st.closed = true;
      }
    } else {
      eff("send_25_2(10005)透出");
      st.tabSelectedIndex = 0;
      setGroup(10005);
      setData(10005);
      if (st.threw) return finish(st, skin);
    }
    eff("send_26_68()透出");
    updateCashCow();
    if (st.threw) return finish(st, skin);
    setPart("cash_imgTree", { visible: true });
    setPart("cash_effGrp",
      { visible: false, touchEnabled: false });
  } else if (event === "onBarItemTap") {
    st.branch = "ActivityWlelfareView.onBarItemTap";
    const item = params.item ?? {};
    if (st.selectActivityId != item.actId) {
      setPart("infoGrp", { visible: false });
      if (st.curPanel) {
        eff("Naoc(curPanel)+curPanel.close()透出");
        st.curPanel = null;
      }
      st.selectActivityId = item.actId;
      setGroup(st.selectActivityId);
      setData(st.selectActivityId);
      setPart("bgImg2", { visible: true });
      setPart("bgImg1", { visible: true });
      if (item.view) {
        setPart("bgImg2", { visible: false });
        setPart("bgImg1", { visible: false });
        setPart("infoGrp", { visible: true });
        st.curPanel = item.view;
        pend("setViewSubPanel");
        eff(`setView(${item.view},${item.actId})透出`);
      }
      setObtTabRedDotState();
      if ("yqs" == st.selectActivityId) {
        setPart("bgImg2", { visible: false });
        setPart("bgImg1", { visible: false });
        eff("redCashCowOnce=false透出");
        updateCashCowRed();
      }
    }
  } else if (event === "onShowItemTap") {
    st.branch = "ActivityWlelfareView.onShowItemTap";
    const item = params.item ?? {};
    st.lastItemIndex = item.index;
    bindItemList(item.signNum);
    const row = awardRows()?.[st.lastItemIndex];
    if (!row) {
      throwAt("onShowItemTap:Activity10005Config[10005][index].GiftNums");
    } else {
      st.awawardIndex = row.GiftNums;
      setItemState();
    }
  } else if (event === "updateInfo") {
    st.branch = "ActivityWlelfareView.updateInfo";
    updateInfo();
  } else if (event === "updateCardData") {
    st.branch = "ActivityWlelfareView.updateCardData";
    updateCardData();
  } else if (event === "updateCashCow") {
    st.branch = "ActivityWlelfareView.updateCashCow";
    updateCashCow();
  } else if (event === "updateCode") {
    st.branch = "ActivityWlelfareView.updateCode";
    const codeState = params.codeState ?? 0;
    const text = CODE_TEXTS[codeState];
    eff(`tip:${text ? ruleRichSegments(text).text
      : "未知错误"}透出`);
  } else if (event === "onClick") {
    st.branch = "ActivityWlelfareView.onClick";
    const which = params.which;
    if (which === "btnSign") {
      eff("send_25_1(10005,10)透出");
    } else if (which === "btnGetGift") {
      const i = ctx.bagRemain4;
      if (i) {
        if (params.bagCapacity !== false)
          eff(`send_25_1(10005,12,[${st.awawardIndex}])透出`);
        else eff(`tip:${ruleRichSegments(i.bagtips).text}透出`);
      }
    } else if (which === "btnBuy") {
      const t = st.cardBuytype;
      if (1 == t) {
        if (0 == st.vipStateArr[0])
          eff("send_26_61(1)透出");
      } else if (2 == t) {
        if (0 == st.vipCardStateArr[1])
          eff(st.cardTimer > 0
            ? "buyTips(2):send_26_62透出"
            : "send_26_61(2)透出");
      } else if (3 == t) {
        if (0 == st.vipCardStateArr[2])
          eff(st.cardTimer > 0
            ? "buyTips(3):send_26_62透出"
            : "send_26_61(3)透出");
      } else if (4 == t) {
        if (0 == st.vipStateArr[1])
          eff("send_26_61(4)透出");
        else if (0 == st.vipCardStateArr[3])
          eff("buyTips(4):send_26_62透出");
      }
    } else if (which === "btnClose") {
      eff("mAYZL.close(this)透出");
      st.closed = true;
    } else if (which === "btnPaste") {
      if (params.clipboardText != null)
        setPart("InputCode",
          { text: params.clipboardText });
      else pend("clipboard");
      eff("parsteCode透出");
    } else if (which === "btnGetAward") {
      const text = params.inputCode
        ?? st.parts.InputCode?.text ?? "";
      if ("" == text.trim() || text.length < 5) {
        eff("btnGetAward return透出");
      } else {
        eff(`send_26_63(${text})透出`);
      }
    } else if (which === "btnCash") {
      const s = ctx.moneytree;
      if (!s) {
        throwAt("onClick:MoneytreeconstConfig.limit");
      } else if (!isCheckOpen(s.limit)) {
        eff(`tip:${ruleRichSegments(s.ruledisplay).text}透出`);
      } else if ((params.cashCowData?.times ?? 1) <= 0) {
        eff("tip:次数不足透出");
      } else {
        eff("send_26_69()透出");
      }
    } else {
      eff(`onClick其它:${which ?? "无"}不动透出`);
    }
  } else if (event === "close") {
    st.branch = "ActivityWlelfareView.close";
    eff("superClose透出");
    eff("$onClose透出");
    if (st.curPanel) {
      eff("Naoc(curPanel)+curPanel.close()透出");
      st.curPanel = null;
    }
    eff("cashCowMc.destroy透出");
    eff("MouseScroller.unbind(CalendaScroller)透出");
    eff("unbind:七按钮+两页签透出");
    if (st.signArrs) eff("signArrs.removeAll()透出");
    st.signArrs = null;
    st.signViews = null;
    st.vipCardStateArr = [];
    st.vipStateArr = [];
    st.dayAwardInfo = null;
    st.actInfo = null;
    if (!st.tabList) {
      throwAt("close:tabList.removeAll");
    } else {
      eff("tabList.removeAll()透出");
      st.tabList = null;
    }
    st.closed = true;
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  return finish(st, skin);

  function finish(s, skinName) {
    const want = WANT[skinName] ?? [];
    s.unassigned = want.filter(
      (id) => !s.assigned.includes(id)).length;
    s.redDots =
      (s.tabRedDots ?? []).filter(Boolean).length
      + (s.awardTabRedDots ?? []).filter(Boolean).length
      + (s.parts.cash_redPoint?.visible ? 1 : 0);
    return s;
  }
}

export function activityWelfareListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List" && info.tag !== "TabBar")
      return null;
    if (!data || data.skinName
        !== "ActivityWlelfareViewSkin")
      return null;
    const name = info.itemRendererSkinName;
    if (name === "SignItemViewSkin"
        && data.signViews)
      return data.signViews.map((view) => ({ data: view }));
    if (name === "ActivityPayButtonSkin"
        && data.tabList)
      return data.tabList.map((row, idx) => ({
        data: { kind: "activityWelfareTab",
          name: row.name, actId: row.actId,
          redDot: !!(data.tabRedDots?.[idx]),
          selected: data.tabSelectedIndex === idx } }));
    if (name === "ActWleFareTabSkin"
        && data.awardTabList)
      return data.awardTabList.map((row, idx) => ({
        data: { kind: "activityWelfareAwardTab",
          tabName: row.tabName, signNum: row.signNum,
          redPoint: !!(data.awardTabRedDots?.[idx]),
          selected:
            data.awardTabSelectedIndex === idx } }));
    if (name === "ItemBaseSkin" && data.itemListData)
      return data.itemListData.map(
        (view) => ({ data: view }));
    if (info.id === "listCardDesc"
        && data.cardDescData)
      return data.cardDescData.map(
        (view) => ({ data: view }));
    return null;
  };
}

export function activityWelfareSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyActivityWelfareSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [], signItems: 0, tabItems: 0,
    awardTabItems: 0, cardItems: 0,
    itemBaseItems: 0, redDots: data.redDots ?? 0,
    unassigned: data.unassigned ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  const childOf = (hostItem, id) => hostItem
    ? list.items.find(
      (i) => i.id === id
        && (i.path.startsWith(`${hostItem.path}@`)
          || i.path.startsWith(`${hostItem.path}/`)))
      ?? null
    : null;
  const setImage = (item, source) => {
    if (!item || source == null) return;
    const resolved = resIndex
      ? resolveSource(resIndex, source) : null;
    item.image = { source, resolved,
      missing: resIndex
        ? source !== "" && !resolved : null,
      sourceEmpty: source === "" };
    item.source = source;
  };
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text, ...extra };
    item.runtimeData = {
      ...(item.runtimeData ?? {}), text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
  };

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "activityWelfareSignItem") {
      stats.signItems++;
      setVisible(r, true,
        { day: d.day, state: d.state });
      setImage(childOf(r, "imgIcon"), d.imgIconSource);
      setLabel(childOf(r, "itemCount"),
        d.itemCountText);
      setLabel(childOf(r, "curDay"), d.curDayText,
        { textColor: d.curDayColor });
      setVisible(childOf(r, "curDay"), d.curDayVisible);
      setImage(childOf(r, "imgYiqiandao"),
        d.imgYiqiandaoSource);
      setVisible(childOf(r, "imgYiqiandao"),
        d.imgYiqiandaoVisible);
      setVisible(childOf(r, "lastImg"), d.lastImgVisible);
      setVisible(childOf(r, "imgToday"),
        d.imgTodayVisible);
      setVisible(childOf(r, "signLab"), d.signLabVisible);
    } else if (d.kind === "activityWelfareTab") {
      stats.tabItems++;
      setVisible(r, true,
        { actId: d.actId, selected: d.selected });
      setLabel(childOf(r, "labelDisplay"), d.name);
      setVisible(childOf(r, "redDot"), d.redDot);
    } else if (d.kind === "activityWelfareAwardTab") {
      stats.awardTabItems++;
      setVisible(r, true,
        { signNum: d.signNum, selected: d.selected });
      setLabel(childOf(r, "labelDisplay"), d.tabName);
      setVisible(childOf(r, "redPoint"), d.redPoint);
    } else if (d.kind === "activityWelfareCard") {
      stats.cardItems++;
      setVisible(r, true, { textFlow: d.textFlow });
      setLabel(childOf(r, "labelDisplay"), d.text);
    } else if (d.kind === "activityWelfareItemBase") {
      stats.itemBaseItems++;
      setVisible(r, true,
        { entry: d.entry, pending: d.pending });
      setImage(childOf(r, "itemBg"), d.itemBgSource);
      setImage(childOf(r, "itemIcon"), d.itemIconSource);
      setLabel(childOf(r, "itemCount"), d.itemCountText);
      setImage(childOf(r, "imgNuBg"), d.imgNuBgSource);
      setVisible(childOf(r, "imgNuBg"), d.imgNuBgVisible);
      setVisible(childOf(r, "bestEquip"), false);
      setVisible(childOf(r, "starLabel"), false);
    }
  }

  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image")
      setImage(item, p.source);
    if (p.text != null && item.label)
      item.label = { ...item.label, text: p.text };
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      textFlow: p.textFlow ?? null,
      visible: item.visible,
      enabled: p.enabled ?? null,
      branch: data.branch,
      selectActivityId: data.selectActivityId,
      awawardIndex: data.awawardIndex,
      cardTimer: data.cardTimer,
      cashCowTimes: data.cashCowTimes,
      closed: data.closed };
    if (item.tag === "Button" && p.text != null)
      setLabel(childOf(item, "labelDisplay"), p.text);
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source ?? item.source;
      if (item.tag !== "Image" || !source) continue;
      if (resolveSource(resIndex, source))
        stats.sourceHit++;
      else stats.sourceMissing++;
    }
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentPathOf = (path) => {
    let p = path;
    while (p.includes("/")) {
      p = p.slice(0, p.lastIndexOf("/"));
      if (byPath.has(p)) return p;
      const at = p.lastIndexOf("@");
      if (at > p.lastIndexOf("/")) {
        const hostPath = p.slice(0, at);
        if (byPath.has(hostPath)) return hostPath;
        p = hostPath;
      }
    }
    return null;
  };
  for (const item of list.items) {
    const parentPath = parentPathOf(item.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
