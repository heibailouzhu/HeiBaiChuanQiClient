// YY 会员窗三宿主
// YYMemberWinSkin
// + YYMemberGiftItemSkin
// + YYMemberNewServerItemSkin
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百一十五步,
// tips/common 系统第三十四步):
// 旧 main.min.js
// app.YYMemberWin (gIRYTi 子类,
// 构造 _curIndex=-1, 皮肤
// 1027x690: dragDropUI
// apay_bg2_png + YY_bt 标题 +
// closeBtn 61x57 x931 y56 内联
// apay_x2 + tab TabBar
// itemRendererSkinName
// =CrossServerTabSkin
// VerticalLayout + redPoint
// RedDotControl left32 top87
// visible=false + infoGrp
// 878x556 内 YY_banner +
// 两 apay_tab_bg scale9 +
// YY_bg_png + YYmemberGrp
// visible=false (YY_t_hydj +
// YYLvImg YY_t_hy1) +
// openYyGrp visible=false
// (YY_t_wkt + openYYBtn
// Btn0Skin icon YY_btn_ljkt) +
// btnScroller 185x388 内
// tabBar itemRendererSkinName
// =YYLobbyPrivilegesTabSkin
// VerticalLayout gap8 +
// giftGrp 643x382 内
// giftItem0/1
// YYMemberGiftItemSkin
// HorizontalLayout gap35 +
// fuliGrp 643x382 内
// fuliItem0/1/2
// YYMemberNewServerItemSkin
// HorizontalLayout gap5);
// app.YYMemberGiftItem
// (BaseItemRender, 皮肤
// 259x365: YY_bg6_png +
// itemData ItemBaseSkin +
// titleImg ch_show_008
// scale1.3 + YY_bg4 scale9 +
// itemDesc/YYDesc Label +
// buyBtn 113x46「购 买」内联
// btn_apay (disabled
// btn_apay2) + receiveImg
// apay_yilingqu + redPoint
// RedDotControl visible=false);
// app.YYMemberNewServerItem
// (BaseItemRender, 皮肤
// 207x365: YY_bg3_png + title
// Label + YY_bg4/YY_bg5 +
// itemData ItemBaseSkin +
// itemDesc/originalPrice/
// curPrice/YYDesc Label +
// icon_yuanbao x2 +
// YY_hongxian + buyBtn
// 113x46「购 买」+ receiveImg
// apay_yilingqu, 无 redPoint)。
// 入口 YYPlayFunConfig id2
// icon_yyhy view 本窗。
// 命名错位怪癖: giftGrp 的
// YYMemberGiftItem 实际喂
// newServerGiftDisplay (新服
// 礼, send_25_7), fuliGrp 的
// YYMemberNewServerItem 实际
// 喂 daily/weeklyGiftDisplay
// (每日/每周礼, send_25_8/9)。
// 真实配置 (config.xml):
// YYVIPConfig={} 空表
// (newServer/daily/weekly
// 三组全缺), YYMemberConfig
// 同空; 空表 updatePag
// for..in undefined 不抛、
// 五个固定宿主全不赋值残留。
// 样本注入合成 YYVIPConfig/
// YYMemberInfo/StdItems。
// 核旧三类怪癖:
// - Win initUI: tab.
//   itemRenderer=
//   SoldierSoulTabBarWin,
//   tabBar.itemRenderer=
//   YYLobbyPrivilegesTabView
//   (与大厅特权共用 Tab 宿主,
//   data.type=2)。
// - Win open(...args 忽略):
//   _curIndex=0,
//   YYmemberGrp.visible=false、
//   openYyGrp.visible=true;
//   YYMemberInfo 真时 isYYVip
//   ? openYyGrp=false、
//   YYmemberGrp=true、
//   YYLvImg.source=
//   "YY_t_hy"+YYVipLv :
//   YYmemberGrp=false、
//   openYyGrp=true (info 缺
//   YYLvImg source 残留);
//   addChange/addChanging(tab)、
//   tabBar CHANGE→updatePag、
//   绑 closeBtn/openYYBtn
//   onClick; HFTK post_25_10
//   双绑 updatePag+updateRed;
//   tab.dataProvider 两条
//   {icon:kf_fanye_xfhl}/
//   {icon:kf_fanye_rcfl};
//   tab.selectedIndex=0;
//   setOpenIndex(0); updateRed()。
// - updateRed: redPoint.
//   visible=false 后 i=1..3
//   updateYYRed(2,i)>0 任一
//   亮 (type2 只查新服三档,
//   每日/每周 index4/5 永不
//   亮红点, TabView 同理)。
// - updateYYRed(2,n): n 1-3
//   且 YYMemberInfo.isYYVip
//   时扫 YYVIPConfig.
//   newServerGiftDisplay[n-1]
//   逐条 YYVipLv>=viplvl 且
//   newServerGift 位未领 →1,
//   其余 0 (配置组缺 for..in
//   undefined 不抛)。
// - onTabTouch: _curIndex=
//   tab.selectedIndex,
//   setOpenIndex(同)。
// - onTabTouching:
//   checkIsOpen 0/1 恒真,
//   其余 undefined→
//   preventDefault。
// - setOpenIndex(e): 先
//   giftGrp.visible=true、
//   fuliGrp.visible=true、
//   tabBar.selectedIndex=0
//   (先于 dataProvider 赋值);
//   e==0: fuliGrp=false、
//   tabBar 三条 {type:2,
//   index:1..3,txt:Common_
//   113..115}; e==1: tabBar
//   两条 {type:2,index:4/5,
//   txt:Common_116/117}、
//   giftGrp=false; 其余 e
//   两组全显、tabBar
//   dataProvider 残留只重置
//   selectedIndex; 末
//   updatePag()。
// - updatePag: e=tabBar.
//   selectedIndex, i=
//   YYVIPConfig; tab==0 时
//   i 真才 for n in
//   newServerGiftDisplay,
//   e==+n 才逐条
//   giftItem[s++].data=条目
//   (只有 giftItem0/1, 第3条
//   起 giftItem2 undefined
//   赋 .data 抛; 条目不足
//   余宿主 data 残留不清);
//   tab==1 时无 i 守卫:
//   e==0 逐条 fuliItem[r++]
//   .data=dailyGiftDisplay[o],
//   e==1 同 weekly (第4条起
//   fuliItem3 抛; i 为
//   null/undefined 时
//   i.dailyGiftDisplay 抛,
//   i={} 时 for..in undefined
//   不抛全残留); tab 其余
//   无支; e 其余 (tab1 时
//   e>=2) 无支全残留。
// - Win onClick: closeBtn→
//   mAYZL.close(this) 只透出;
//   openYYBtn→window.
//   openYYVip() 第三方开通
//   页只透出 pendingSegments
//   绝不真执行/不打开外链。
// - Win close: super+$onClose
//   +解绑两钮+tabBar CHANGE
//   +tab CHANGE/CHANGING
//   (open 重绑; HFTK
//   post_25_10 不显式解)。
// - GiftItem childrenCreated
//   绑 buyBtn onTouch,
//   $onRemoveFromStage 解绑。
//   onTouch: YYMemberInfo 缺
//   或 !isYYVip → openYYVip
//   只透出 (不触 data, data
//   缺也不抛); isYYVip 时
//   newServerGift 位
//   getValueAtBit(index) 已领
//   静默 noop, 未领
//   YYVipLv>=viplvl →
//   send_25_7(index) 只透出,
//   不足 → openYYVip 透出。
//   dataChanged: data 假整段
//   不执行残留; data 真先
//   itemData/titleImg/buyBtn
//   visible=true、redPoint.
//   visible=false、receiveImg.
//   visible=false; info
//   isYYVip: 已领 buyBtn.
//   visible=false+receiveImg.
//   visible=true (label 不设
//   残留「购 买」/旧值、
//   redPoint 保持 false),
//   未领且等级够 label=
//   Common_120「领 取」+
//   redPoint.visible=true,
//   不足 label=Common_121
//   「升级并领取」; 非会员/
//   info 缺 label=Common_122
//   「开通并领取」; 末
//   data.YYdesc 真才 YYDesc.
//   textFlow、itemDesc 真才
//   itemDesc.textFlow (缺则
//   残留旧文案), titleImg
//   真才 itemData.visible=
//   false+titleImg.source=
//   titleImg+"", item 真才
//   titleImg.visible=false+
//   itemData.data=item (两者
//   同真则 itemData 与
//   titleImg 双双不可见)。
// - NewServerItem 同绑 buyBtn。
//   onTouch: info 缺/非会员
//   →openYYVip 透出; 会员
//   type1 位 everyDayGift、
//   type2 位 everyWeekGift,
//   其余 type 位恒 0; 已领
//   noop; 未领等级够 type1
//   send_25_8(index)/type2
//   send_25_9(index) 只透出,
//   其余 type 等级够也无支
//   noop; 不足 openYYVip。
//   dataChanged: data 假残留;
//   真先 buyBtn.visible=true、
//   receiveImg.visible=false
//   (无 redPoint 部件);
//   会员已领 buyBtn=false+
//   receiveImg=true (label
//   残留), 未领够 label=
//   Pay_Text5「购 买」(不亮
//   红点), 不足 Common_118
//   「升级并购买」; 非会员/
//   缺 Common_119「开通并
//   购买」; item 真才
//   itemData.data=item 且
//   item.id 真才查 StdItems
//   [id].name 赋 title.
//   textFlow (查不到 title
//   残留); itemDesc 真才赋;
//   yyDesc (小写 yy, 与
//   GiftItem 的 YYdesc 大小写
//   不同) 真才 YYDesc 赋;
//   originalprice 真才
//   originalPrice.text=
//   「原价：      」+值
//   (0 不赋残留), yb 真才
//   curPrice.text=「现价：
//   」+值。
// 安全: openYYVip 第三方
// 开通页只透出; send_25_7/
// 8/9 只透出 pendingSegments
// 不真发; 无支付/二维码
// 自动打开。
// 未核清: gIRYTi 基类调用序/
// SoldierSoulTabBarWin 内部/
// RedDotControl 内部/ItemBase
// data setter/YYMemberInfo
// 来源与字段全集/openYYVip
// 页内行为。
import { resolveSource }
  from "./exml.mjs";

export const YY_MEMBER_SKIN = {
  name: "YYMemberWinSkin",
  width: 1027, height: 690 };
export const YY_MEMBER_GIFT_SKIN = {
  name: "YYMemberGiftItemSkin",
  width: 259, height: 365 };
export const YY_MEMBER_NEW_SKIN = {
  name: "YYMemberNewServerItemSkin",
  width: 207, height: 365 };
export const YY_MEMBER_CLASS
  = "YYMemberWin";
// language_Common_113..122 /
// Pay_Text5 / Omission 125/126
// 原文照录
export const YY_MEMBER_TEXTS = {
  tab113: "YY会员1~3级",
  tab114: "YY会员4~6级",
  tab115: "YY会员7~8级",
  tab116: "每日礼包",
  tab117: "每周礼包",
  common118: "升级并购买",
  common119: "开通并购买",
  common120: "领 取",
  common121: "升级并领取",
  common122: "开通并领取",
  payText5: "购 买",
  omission125: "原价",
  omission126: "现价",
};

// MathUtils.getValueAtBit
export function yyMemberBit(value, index) {
  return (value >> (index - 1)) & 1;
}

// updateYYRed(2,n) 复刻:
// n 1-3 且会员时扫新服组
// n-1 档, 任一可领未领 →1。
export function yyMemberRedCount(
    n, env = {}) {
  const info = env.yyMemberInfo ?? null;
  if ((n === 1 || n === 2 || n === 3)
      && info && info.isYYVip) {
    const u = (env.yyVipConfig ?? {})
      .newServerGiftDisplay;
    for (const p in u) {
      if (n - 1 === +p) {
        for (const c in u[p]) {
          if (info.YYVipLv >= u[p][c].viplvl
              && !yyMemberBit(
                info.newServerGift,
                u[p][c].index))
            return 1;
        }
      }
    }
  }
  return 0;
}

// GiftItem (新服礼) 单宿主
// 状态: data 假残留 prev;
// env 注入 yyMemberInfo。
export function yyMemberGiftItemState(
    data, env = {}, prev = null) {
  const info = env.yyMemberInfo ?? null;
  const st = prev ? { ...prev } : {
    itemDataVisible: true,
    titleImgVisible: true,
    titleImgSource: "ch_show_008",
    itemData: null,
    buyVisible: true,
    buyLabel: "购 买",
    receiveImgVisible: true,
    redPointVisible: false,
    itemDesc: "",
    yyDesc: "",
    assigned: false };
  if (!data) return st;
  st.itemDataVisible = true;
  st.titleImgVisible = true;
  st.buyVisible = true;
  st.redPointVisible = false;
  st.receiveImgVisible = false;
  st.assigned = true;
  if (info && info.isYYVip) {
    if (yyMemberBit(info.newServerGift,
        data.index)) {
      st.buyVisible = false;
      st.receiveImgVisible = true;
      // label 不设残留
    } else if (info.YYVipLv >= data.viplvl) {
      st.buyLabel = YY_MEMBER_TEXTS.common120;
      st.redPointVisible = true;
    } else {
      st.buyLabel = YY_MEMBER_TEXTS.common121;
    }
  } else {
    st.buyLabel = YY_MEMBER_TEXTS.common122;
  }
  if (data.YYdesc) st.yyDesc = data.YYdesc;
  if (data.itemDesc)
    st.itemDesc = data.itemDesc;
  if (data.titleImg) {
    st.itemDataVisible = false;
    st.titleImgSource = data.titleImg + "";
  }
  if (data.item) {
    st.titleImgVisible = false;
    st.itemData = data.item;
  }
  return st;
}

// NewServerItem (每日/每周礼)
// 单宿主状态: data 假残留;
// env 注入 yyMemberInfo/
// stdItems (id→{name})。
export function yyMemberNewItemState(
    data, env = {}, prev = null) {
  const info = env.yyMemberInfo ?? null;
  const st = prev ? { ...prev } : {
    title: "",
    itemData: null,
    buyVisible: true,
    buyLabel: "购 买",
    receiveImgVisible: true,
    itemDesc: "",
    yyDesc: "",
    originalPrice: "",
    curPrice: "",
    assigned: false };
  if (!data) return st;
  st.buyVisible = true;
  st.receiveImgVisible = false;
  st.assigned = true;
  const bit = data.type === 1
    ? yyMemberBit(info?.everyDayGift,
        data.index)
    : data.type === 2
      ? yyMemberBit(info?.everyWeekGift,
          data.index)
      : 0;
  if (info && info.isYYVip) {
    if (bit) {
      st.buyVisible = false;
      st.receiveImgVisible = true;
      // label 不设残留
    } else if (info.YYVipLv >= data.viplvl) {
      st.buyLabel = YY_MEMBER_TEXTS.payText5;
    } else {
      st.buyLabel = YY_MEMBER_TEXTS.common118;
    }
  } else {
    st.buyLabel = YY_MEMBER_TEXTS.common119;
  }
  if (data.item) {
    st.itemData = data.item;
    if (data.item.id) {
      const n = (env.stdItems ?? {})
        [data.item.id];
      if (n) st.title = n.name;
    }
  }
  if (data.itemDesc)
    st.itemDesc = data.itemDesc;
  // 小写 yyDesc (与 GiftItem
  // 的 YYdesc 大小写不同)
  if (data.yyDesc) st.yyDesc = data.yyDesc;
  if (data.originalprice)
    st.originalPrice
      = YY_MEMBER_TEXTS.omission125
        + "：      " + data.originalprice;
  if (data.yb)
    st.curPrice
      = YY_MEMBER_TEXTS.omission126
        + "：      " + data.yb;
  return st;
}

// 主状态机: events 喂 initUI/
// open/tabTouch/tabChanging/
// tabBarChange/post25_10/
// updateRed/clickClose/
// clickOpenYY/clickGift/
// clickFuli/close, env 注入
// yyMemberInfo/yyVipConfig
// (真实空表)/stdItems, hosts
// 覆盖部件存在性, prev 承接
// 残留。
export function yyMemberSkinData({
  events = [], hosts = {},
  prev = null, env = {},
} = {}) {
  const part = {
    tab: true, tabBar: true,
    closeBtn: true, openYYBtn: true,
    YYmemberGrp: true,
    openYyGrp: true, YYLvImg: true,
    giftGrp: true, fuliGrp: true,
    redPoint: true,
    ...hosts };
  const E = {
    yyMemberInfo: null,
    yyVipConfig: {},
    stdItems: {}, ...env };
  const st = prev ? { ...prev } : {
    skinName: YY_MEMBER_SKIN.name,
    className: YY_MEMBER_CLASS,
    branch: "empty",
    curIndex: -1,
    tabSelected: null,
    tabData: [],
    tabBarSelected: null,
    tabBarData: [],
    tabBarReds: [],
    yyMemberGrpVisible: false,
    openYyGrpVisible: false,
    yyLvSource: "YY_t_hy1",
    giftGrpVisible: true,
    fuliGrpVisible: true,
    redPointVisible: false,
    giftData: [null, null],
    giftStates: [null, null],
    fuliData: [null, null, null],
    fuliStates: [null, null, null],
    boundClose: false,
    boundOpenYY: false,
    boundTab: false,
    boundTabBar: false,
    prevented: false,
    sendCount: 0,
    lastSend: null,
    action: "none",
    assigned: [],
    threw: false,
    throwStage: null,
    pendingSegments: [] };
  st.assigned = [...(prev?.assigned ?? [])];
  st.pendingSegments
    = [...(prev?.pendingSegments ?? [])];
  st.tabData = [...(prev?.tabData ?? [])];
  st.tabBarData
    = [...(prev?.tabBarData ?? [])];
  st.giftData = [...(prev?.giftData
    ?? [null, null])];
  st.fuliData = [...(prev?.fuliData
    ?? [null, null, null])];
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id))
      st.assigned.push(id);
  };
  const throwAt = (stage) => {
    st.threw = true;
    st.throwStage = stage;
  };
  const refreshStates = () => {
    st.giftStates = st.giftData.map(
      (d, i) => yyMemberGiftItemState(
        d, E, st.giftStates?.[i] ?? null));
    st.fuliStates = st.fuliData.map(
      (d, i) => yyMemberNewItemState(
        d, E, st.fuliStates?.[i] ?? null));
    st.tabBarReds = st.tabBarData.map(
      (d) => yyMemberRedCount(d.index, E));
  };
  const updateRed = () => {
    st.redPointVisible = false;
    for (let i = 1; i <= 3; i++)
      if (yyMemberRedCount(i, E) > 0)
        st.redPointVisible = true;
    mark("redPoint");
  };
  const updatePag = () => {
    const e = st.tabBarSelected;
    const cfg = E.yyVipConfig;
    if (st.tabSelected === 0) {
      if (cfg) {
        const disp = cfg.newServerGiftDisplay;
        for (const n in disp) {
          if (e === +n) {
            let s = 0;
            for (const a in disp[n]) {
              if (s >= 2) {
                throwAt(`giftItem${s}.data`);
                return;
              }
              st.giftData[s] = disp[n][a];
              mark(`giftItem${s}`);
              s++;
            }
          }
        }
      }
    } else if (st.tabSelected === 1) {
      if (cfg == null) {
        // 无 i 守卫: i.dailyGiftDisplay 抛
        throwAt("yyVipConfig.dailyGiftDisplay");
        return;
      }
      const disp = e === 0
        ? cfg.dailyGiftDisplay
        : e === 1
          ? cfg.weeklyGiftDisplay
          : null;
      if (disp) {
        let r = 0;
        for (const o in disp) {
          if (r >= 3) {
            throwAt(`fuliItem${r}.data`);
            return;
          }
          st.fuliData[r] = disp[o];
          mark(`fuliItem${r}`);
          r++;
        }
      }
    }
    refreshStates();
  };
  const setOpenIndex = (idx) => {
    st.giftGrpVisible = true;
    st.fuliGrpVisible = true;
    st.tabBarSelected = 0;
    mark("giftGrp");
    mark("fuliGrp");
    mark("tabBar");
    if (idx === 0) {
      st.fuliGrpVisible = false;
      st.tabBarData = [
        { type: 2, index: 1,
          txt: YY_MEMBER_TEXTS.tab113 },
        { type: 2, index: 2,
          txt: YY_MEMBER_TEXTS.tab114 },
        { type: 2, index: 3,
          txt: YY_MEMBER_TEXTS.tab115 }];
    } else if (idx === 1) {
      st.tabBarData = [
        { type: 2, index: 4,
          txt: YY_MEMBER_TEXTS.tab116 },
        { type: 2, index: 5,
          txt: YY_MEMBER_TEXTS.tab117 }];
      st.giftGrpVisible = false;
    }
    // 其余 idx: 两组全显、
    // tabBarData 残留
    updatePag();
  };
  const openYYVip = () => {
    // 第三方开通页只透出
    st.action = "openYYVip";
    pend("openYYVip");
  };
  const send = (name) => {
    st.sendCount++;
    st.lastSend = name;
    st.action = name;
    pend(name.replace("_", ""));
  };

  for (const ev of events) {
    if (ev.type === "initUI") {
      let bad = null;
      for (const id of ["tab", "tabBar"]) {
        if (!part[id]) { bad = id; break; }
        mark(id);
      }
      if (bad) {
        throwAt(`${bad}.itemRenderer`);
        st.branch = "initUIThrow";
      } else st.branch = "initUI";
    } else if (ev.type === "open") {
      st.curIndex = 0;
      let bad = null;
      for (const id of ["YYmemberGrp",
          "openYyGrp"]) {
        if (!part[id]) { bad = id; break; }
      }
      if (bad) {
        throwAt(`${bad}.visible`);
        st.branch = "openThrow";
        continue;
      }
      st.yyMemberGrpVisible = false;
      st.openYyGrpVisible = true;
      mark("YYmemberGrp");
      mark("openYyGrp");
      const info = E.yyMemberInfo;
      if (info) {
        if (info.isYYVip) {
          st.openYyGrpVisible = false;
          st.yyMemberGrpVisible = true;
          if (!part.YYLvImg) {
            throwAt("YYLvImg.source");
            st.branch = "openThrow";
            continue;
          }
          st.yyLvSource
            = "YY_t_hy" + info.YYVipLv;
          mark("YYLvImg");
        } else {
          st.yyMemberGrpVisible = false;
          st.openYyGrpVisible = true;
        }
      }
      st.boundTab = true;
      st.boundTabBar = true;
      for (const [id, key] of [
          ["closeBtn", "boundClose"],
          ["openYYBtn", "boundOpenYY"]]) {
        if (!part[id]) { bad = id; break; }
        st[key] = true;
        mark(id);
      }
      if (bad) {
        throwAt(`${bad}.bind`);
        st.branch = "openThrow";
        continue;
      }
      st.tabData = [
        { icon: "kf_fanye_xfhl" },
        { icon: "kf_fanye_rcfl" }];
      mark("tab");
      st.tabSelected = st.curIndex;
      setOpenIndex(st.curIndex);
      updateRed();
      refreshStates();
      st.branch = "open";
    } else if (ev.type === "tabTouch") {
      st.curIndex = ev.index;
      st.tabSelected = ev.index;
      setOpenIndex(ev.index);
      st.branch = "tabTouch";
    } else if (ev.type === "tabChanging") {
      st.prevented
        = !(ev.index === 0 || ev.index === 1);
      st.branch = "tabChanging";
    } else if (ev.type === "tabBarChange") {
      st.tabBarSelected = ev.index;
      updatePag();
      st.branch = "tabBarChange";
    } else if (ev.type === "post25_10") {
      // HFTK 双绑 updatePag+updateRed
      updatePag();
      updateRed();
      refreshStates();
      st.branch = "post25_10";
    } else if (ev.type === "updateRed") {
      updateRed();
      st.branch = "updateRed";
    } else if (ev.type === "clickClose") {
      if (!st.boundClose) {
        st.action = "none";
        st.branch = "clickCloseUnbound";
        continue;
      }
      st.action = "closeSelf";
      pend("closeView:self");
      st.branch = "clickClose";
    } else if (ev.type === "clickOpenYY") {
      if (!st.boundOpenYY) {
        st.action = "none";
        st.branch = "clickOpenYYUnbound";
        continue;
      }
      openYYVip();
      st.branch = "clickOpenYY";
    } else if (ev.type === "clickGift") {
      const data = st.giftData[ev.index ?? 0];
      const info = E.yyMemberInfo;
      if (info && info.isYYVip) {
        if (!data) {
          throwAt("data.index");
          st.branch = "clickGiftThrow";
          continue;
        }
        if (yyMemberBit(info.newServerGift,
            data.index)) {
          st.action = "noopClaimed";
        } else if (info.YYVipLv
            >= data.viplvl) {
          send("send_25_7");
        } else openYYVip();
      } else openYYVip();
      st.branch = "clickGift";
    } else if (ev.type === "clickFuli") {
      const data = st.fuliData[ev.index ?? 0];
      const info = E.yyMemberInfo;
      if (info && info.isYYVip) {
        if (!data) {
          throwAt("data.type");
          st.branch = "clickFuliThrow";
          continue;
        }
        const bit = data.type === 1
          ? yyMemberBit(info.everyDayGift,
              data.index)
          : data.type === 2
            ? yyMemberBit(info.everyWeekGift,
                data.index)
            : 0;
        if (bit) {
          st.action = "noopClaimed";
        } else if (info.YYVipLv
            >= data.viplvl) {
          if (data.type === 1)
            send("send_25_8");
          else if (data.type === 2)
            send("send_25_9");
          else st.action = "noopType";
        } else openYYVip();
      } else openYYVip();
      st.branch = "clickFuli";
    } else if (ev.type === "close") {
      st.boundClose = false;
      st.boundOpenYY = false;
      st.boundTab = false;
      st.boundTabBar = false;
      st.action = "close";
      st.branch = "close";
    } else {
      pend("unknownEvent");
      st.branch = "unknownEvent";
    }
  }
  refreshStates();

  const want = ["tab", "tabBar",
    "closeBtn", "openYYBtn",
    "YYmemberGrp", "openYyGrp",
    "YYLvImg", "giftGrp", "fuliGrp",
    "redPoint"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function yyMemberListItemsFor(data) {
  return (info) => {
    if (!data) return null;
    if (info.id === "tab")
      return (data.tabData ?? [])
        .map((d) => ({ data: d }));
    if (info.id === "tabBar")
      return (data.tabBarData ?? [])
        .map((d) => ({ data: d }));
    return null;
  };
}

export function yyMemberSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: 主窗
// 部件记显隐/绑钮/红点/等级
// 图, tab/tabBar 项记
// icon/label/红点, gift/fuli
// 固定宿主按 id 对位状态记
// label/文案/价格/显隐;
// 静态图按 resIndex 核 source
// 命中 (含三皮肤闭包图)。
export function applyYyMemberSkinData(
    list, data,
    { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    pendingSegments:
      data.pendingSegments ?? [],
  };
  const win = (id) => list.items
    .find((i) => i.id === id
      && !i.path.includes("item["))
    ?? null;
  for (const id of ["tab", "tabBar",
      "closeBtn", "openYYBtn",
      "YYmemberGrp", "openYyGrp",
      "YYLvImg", "giftGrp", "fuliGrp",
      "redPoint", "giftItem0",
      "giftItem1", "fuliItem0",
      "fuliItem1", "fuliItem2"])
    if (!win(id))
      stats.hostMissing.push(id);
  const set = (item, patch) => {
    if (!item) return;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      ...patch };
  };
  const vis = (id, v, patch = {}) => {
    const item = win(id);
    if (item) item.visible = v;
    set(item, { visible: v, ...patch });
  };
  set(win("tab"), {
    items: data.tabData?.length ?? 0,
    selectedIndex: data.tabSelected,
    bound: data.boundTab });
  set(win("tabBar"), {
    items: data.tabBarData?.length ?? 0,
    selectedIndex: data.tabBarSelected,
    bound: data.boundTabBar,
    reds: data.tabBarReds });
  set(win("closeBtn"), {
    bound: data.boundClose,
    action: data.action });
  set(win("openYYBtn"), {
    bound: data.boundOpenYY });
  vis("YYmemberGrp",
    data.yyMemberGrpVisible);
  vis("openYyGrp",
    data.openYyGrpVisible);
  set(win("YYLvImg"), {
    source: data.yyLvSource });
  if (win("YYLvImg"))
    win("YYLvImg").source
      = data.yyLvSource;
  vis("giftGrp", data.giftGrpVisible);
  vis("fuliGrp", data.fuliGrpVisible);
  vis("redPoint", data.redPointVisible);
  // tab 项 icon / tabBar 项
  // label+红点: 按 path item[N]
  for (const item of list.items) {
    const m = [...item.path
      .matchAll(/item\[(\d+)\]/g)];
    if (!m.length) continue;
    const idx = Number(m[0][1]);
    if (item.path.includes("tab/item[")
        && item.id === "iconDisplay") {
      const d = data.tabData?.[idx];
      if (d?.icon) {
        item.source = d.icon;
        set(item, { source: d.icon });
      }
    } else if (item.path
        .includes("tabBar/item[")) {
      const d = data.tabBarData?.[idx];
      if (item.id === "labelDisplay"
          && d?.txt) {
        item.text = d.txt;
        set(item, { text: d.txt });
      } else if (item.id === "redPoint") {
        const v = (data.tabBarReds?.[idx]
          ?? 0) > 0;
        item.visible = v;
        set(item, { visible: v });
      }
    }
  }
  // gift/fuli 固定宿主子部件:
  // path 含 giftItemN/fuliItemN
  for (const item of list.items) {
    const gm = item.path
      .match(/giftItem(\d)[\/@]/);
    const fm = item.path
      .match(/fuliItem(\d)[\/@]/);
    if (gm) {
      const s = data.giftStates
        ?.[Number(gm[1])];
      if (!s) continue;
      if (item.id === "buyBtn") {
        item.visible = s.buyVisible;
        set(item, {
          visible: s.buyVisible,
          label: s.buyLabel });
      } else if (item.id === "receiveImg") {
        item.visible = s.receiveImgVisible;
        set(item, {
          visible: s.receiveImgVisible });
      } else if (item.id === "redPoint") {
        item.visible = s.redPointVisible;
        set(item, {
          visible: s.redPointVisible });
      } else if (item.id === "itemData") {
        item.visible = s.itemDataVisible;
        set(item, {
          visible: s.itemDataVisible,
          data: s.itemData });
      } else if (item.id === "titleImg") {
        item.visible = s.titleImgVisible;
        item.source = s.titleImgSource;
        set(item, {
          visible: s.titleImgVisible,
          source: s.titleImgSource });
      } else if (item.id === "itemDesc") {
        if (s.itemDesc) item.text = s.itemDesc;
        set(item, { textFlow: s.itemDesc });
      } else if (item.id === "YYDesc") {
        if (s.yyDesc) item.text = s.yyDesc;
        set(item, { textFlow: s.yyDesc });
      }
    } else if (fm) {
      const s = data.fuliStates
        ?.[Number(fm[1])];
      if (!s) continue;
      if (item.id === "buyBtn") {
        item.visible = s.buyVisible;
        set(item, {
          visible: s.buyVisible,
          label: s.buyLabel });
      } else if (item.id === "receiveImg") {
        item.visible = s.receiveImgVisible;
        set(item, {
          visible: s.receiveImgVisible });
      } else if (item.id === "title") {
        if (s.title) item.text = s.title;
        set(item, { textFlow: s.title });
      } else if (item.id === "itemData") {
        set(item, { data: s.itemData });
      } else if (item.id === "itemDesc") {
        if (s.itemDesc) item.text = s.itemDesc;
        set(item, { textFlow: s.itemDesc });
      } else if (item.id === "YYDesc") {
        if (s.yyDesc) item.text = s.yyDesc;
        set(item, { textFlow: s.yyDesc });
      } else if (item.id === "originalPrice") {
        if (s.originalPrice)
          item.text = s.originalPrice;
        set(item, { text: s.originalPrice });
      } else if (item.id === "curPrice") {
        if (s.curPrice)
          item.text = s.curPrice;
        set(item, { text: s.curPrice });
      }
    }
  }
  if (resIndex) {
    for (const item2 of list.items) {
      const source = item2.image?.source
        ?? item2.source;
      if (item2.tag !== "Image"
          || !source) continue;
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
        if (byPath.has(hostPath))
          return hostPath;
        p = hostPath;
      }
    }
    return null;
  };
  for (const item3 of list.items) {
    const parentPath
      = parentPathOf(item3.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item3.effectiveVisible =
      (parent
        ? parent.effectiveVisible : true)
      && item3.visible;
  }
  return stats;
}
