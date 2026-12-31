// YY 超玩窗双宿主
// YYChaoWanWinSkin
// + YYChaoWanDailyItemSkin
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百一十六步,
// tips/common 系统第三十五步):
// 旧 main.min.js
// app.YYChaoWanWin (gIRYTi 子类,
// 构造 _curIndex=-1、
// maxLvArr=[5,8,10], 皮肤
// 1027x690: dragDropUI
// apay_bg2_png + CW_bt 标题 +
// closeBtn 61x57 x931 y56 内联
// apay_x2 + infoGrp 878x556 内
// CW_banner + 两 apay_tab_bg
// scale9 + CW_bg + CW_t1 +
// exchangeChaoWan CW_t2 +
// moreGift CW_t3 + YYmemberGrp
// (「您的超玩会员等级为:」+
// chaowanLv 初始「9」) +
// otherScroller/otherList
// itemRendererSkinName
// =YYLobbyPrivilegesGiftItemSkin
// VerticalLayout +
// dailyScroller (scrollPolicyV
// off)/dailyList
// itemRendererSkinName
// =YYChaoWanDailyItemSkin
// HorizontalLayout gap12 +
// btnScroller 185x388 内 tabBar
// itemRendererSkinName
// =YYLobbyPrivilegesTabSkin
// VerticalLayout gap8);
// app.YYChaoWanDailyItem
// (BaseItemRender, 皮肤
// 206x365: YY_bg3_png + title
// Label + YY_bg4 scale9 +
// count Label + receiveBtn
// 113x46「立即领取」内联
// btn_apay (disabled
// btn_apay2) + rewards
// ItemBaseSkin TileLayout
// 2 列 + redPoint
// RedDotControl visible=false)。
// 入口 PlayFunConfig id35
// icon_chaowan view 本窗、
// cls/phoneCls
// YYChaoWanRuleIcon;
// YYPlayFunConfig 无本窗条目。
// 真实配置 (config.xml):
// GameVIPConfig={} 空表
// (vipGiftDisplay/
// dailyGiftDisplay 两组全缺),
// 空表 setOpenIndex 两页均
// replaceAll([]) 清空不抛;
// 样本注入合成
// GameVIPConfig/YYchaowanInfo/
// vip (getVip())。
// 核旧三类怪癖:
// - RuleIcon checkShowIcon
//   恒 false 入口永不挂主界面;
//   checkShowRedPoint 循环
//   for(i=1;3>i;i++) 只查
//   updateYYRed(3,1) 特权页,
//   每日页 index2 永不查
//   (页签自身红点两页都查)。
// - Win initUI: tabBar.
//   itemRenderer=
//   YYLobbyPrivilegesTabView、
//   otherList.itemRenderer=
//   YYLobbyPrivilegesGiftItemView
//   (与大厅特权共用两宿主,
//   data.type=3 页签/type=4 行)、
//   dailyList.itemRenderer=
//   YYChaoWanDailyItem; 建
//   otherData/dailyData 两
//   ArrayCollection 并赋
//   dataProvider。
// - Win open(...args 忽略):
//   _curIndex=0, addChange/
//   addChanging(tabBar), 绑
//   closeBtn/exchangeChaoWan/
//   moreGift/chaowanLv onClick
//   (等级数字本身可点);
//   HFTK post_25_11+
//   postPlayerChange 双绑
//   updateCurInfo; tabBar
//   dataProvider 两条
//   {type:3,index:1,txt:
//   Common_133 超玩会员特权}/
//   {type:3,index:2,txt:
//   Common_134 超玩每日礼包},
//   selectedIndex=_curIndex;
//   chaowanLv.textFlow=
//   "<u>"+vip+"</u>" (payer/
//   propSet 缺 vip=0);
//   setOpenIndex(0)。
// - updateCurInfo:
//   _curIndex!=-1 才
//   setOpenIndex(_curIndex)
//   (不重赋 chaowanLv,
//   postPlayerChange 后等级
//   数字残留旧值)。
// - onTabTouch: _curIndex=
//   tabBar.selectedIndex 后
//   setOpenIndex(同);
//   onTabTouching checkIsOpen
//   0/1 恒真、其余 undefined
//   → preventDefault。
// - setOpenIndex(e): 先
//   otherScroller.visible=true、
//   dailyScroller.visible=true;
//   e==0: dailyScroller=false,
//   GameVIPConfig.
//   vipGiftDisplay 真才逐条
//   push [{rewards,day:index,
//   type:4,lv:viplvl}] (单元素
//   数组包装), otherData.
//   replaceAll+refresh (组缺
//   照样 replaceAll([]) 清空);
//   e==1: otherScroller=false,
//   dailyGiftDisplay 逐条
//   [{rewards,day:index,
//   lv:viplvl,maxLv:
//   maxLvArr[index-1]}]
//   (index>=4 maxLv undefined),
//   dailyData.replaceAll+
//   refresh; 其余 e 两
//   Scroller 全显、两表残留
//   不清; GameVIPConfig 本身
//   null/undefined 时读
//   .vipGiftDisplay 抛。
// - updateYYRed(3,n): info
//   (YYchaowanInfo) 真时 n==1
//   扫 vipGiftDisplay 判
//   vip>=viplvl 且 vipGift 位
//   未领→1, n==2 扫
//   dailyGiftDisplay 判
//   dailyGift 位, 其余 0;
//   不查 pfID/loginWay;
//   配置组缺 for..in
//   undefined 不抛。
// - Win onClick: closeBtn→
//   mAYZL.close(this) 只透出;
//   exchangeChaoWan/moreGift/
//   chaowanLv 三处全
//   window.openChaoWanVip()
//   第三方开通页只透出
//   pendingSegments 绝不
//   真执行/不打开外链。
// - Win close: super+$onClose
//   +解绑四钮+tabBar
//   CHANGE/CHANGING
//   (open 重绑; HFTK 两消息
//   不显式解)。
// - 特权行 (GiftItem type4,
//   赋值层复用大厅特权
//   yyLobbyGiftItemState):
//   curDay=Common_130 替 lv,
//   info&&vip>=lv ? vipGift
//   位已领→钮隐已领图显 :
//   可领态红点 : 只
//   currentState="disabled"
//   且 enabled 保持 true
//   (钮可点); onTouch
//   vip>=lv→send_25_10(day)
//   只透出 (不查已领位,
//   已领再点照样发), 不足
//   弹 Tips95。
// - DailyItem childrenCreated
//   rewards.itemRenderer=
//   ItemBase+绑 receiveBtn,
//   $onRemoveFromStage 解绑。
//   dataChanged: 先
//   redPoint.visible=false
//   (data 假也执行), data&&
//   data[0] 真才: rewards.
//   dataProvider=rewards,
//   title.textFlow=
//   "|C:"+色+"&T:V"+lv+"-V"
//   +maxLv+Common_131 专属
//   +"|" (day1 色 0x24D8FF/
//   day2 0xFC00FF/其余
//   0xFFE624, maxLv undefined
//   拼 "Vundefined专属");
//   info&&vip>=lv 时
//   count.visible=true,
//   dailyGift 位已领 count=
//   Common_132 今日剩余次数
//   +0/1、未领 +1/1 且
//   redPoint.visible=true;
//   否则 count.visible=false
//   (count 文案残留);
//   receiveBtn 全程不改
//   (已领/等级不足钮照常
//   「立即领取」可点)。
//   data/data[0] 假 title/
//   count/rewards 全残留。
// - DailyItem onTouch:
//   info&&vip>=data[0].lv
//   时 dailyGift 位已领→弹
//   Tips100 礼包已被领取,
//   未领→send_25_11(day)
//   只透出; 否则弹 Tips101
//   等级不足 (info 缺短路
//   不触 data 不抛, info 真
//   且 data 缺读 data[0].lv
//   抛)。
// 安全: openChaoWanVip
// 第三方开通页只透出;
// send_25_10/11 只透出
// pendingSegments 不真发;
// 无支付/二维码自动打开。
// 未核清: gIRYTi 基类调用序/
// RedDotControl 内部/ItemBase
// data setter/YYchaowanInfo
// 来源 (post_25_11 两
// UnsignedInt vipGift/
// dailyGift)/openChaoWanVip
// 页内行为/getVip 档位语义。
import { resolveSource }
  from "./exml.mjs";
import {
  yyLobbyGiftItemState,
  yyLobbyTabState,
} from "./yy_lobby_privileges_skin_data.mjs";

export const YY_CHAOWAN_SKIN = {
  name: "YYChaoWanWinSkin",
  width: 1027, height: 690 };
export const YY_CHAOWAN_DAILY_SKIN = {
  name: "YYChaoWanDailyItemSkin",
  width: 206, height: 365 };
export const YY_CHAOWAN_CLASS
  = "YYChaoWanWin";
export const YY_CHAOWAN_MAX_LV
  = [5, 8, 10];
// language_Common_130..134 /
// Tips95/100/101 原文照录
export const YY_CHAOWAN_TEXTS = {
  common130:
    "|C:0xDCB789&T:成为超级会员||C:0x1EC605&T:VIP%s||C:0xDCB789&T:即可领取",
  common131: "专属",
  common132: "今日剩余次数:",
  tab133: "超玩会员特权",
  tab134: "超玩每日礼包",
  tips95:
    "|C:0xff7700&T:您的超玩会员等级不足，请升级|",
  tips100:
    "|C:0xff7700&T:礼包已被领取|",
  tips101:
    "|C:0xff7700&T:您的超玩会员等级不足，请升级|",
  lvPrefix: "您的超玩会员等级为:",
  receiveLabel: "立即领取",
};

// MathUtils.getValueAtBit
export function yyChaoWanBit(value, day) {
  return (value >> (day - 1)) & 1;
}

// updateYYRed(3,n) 复刻:
// n1 查 vipGift 位、n2 查
// dailyGift 位, 任一可领
// 未领 →1, 其余 0。
export function yyChaoWanRedCount(
    n, env = {}) {
  const info = env.yyChaowanInfo ?? null;
  if (!info) return 0;
  const vip = env.vip ?? 0;
  const cfg = env.gameVipConfig ?? {};
  const group = n === 1
    ? cfg.vipGiftDisplay
    : n === 2
      ? cfg.dailyGiftDisplay
      : null;
  const bits = n === 1
    ? info.vipGift
    : info.dailyGift;
  for (const p in group) {
    if (vip >= group[p].viplvl
        && !yyChaoWanBit(
          bits, group[p].index))
      return 1;
  }
  return 0;
}

// YYChaoWanRuleIcon 红点:
// 循环只跑 i=1, 只查特权页;
// checkShowIcon 恒 false。
export function yyChaoWanRuleIcon(env = {}) {
  return {
    showIcon: false,
    redPoint:
      yyChaoWanRedCount(1, env),
  };
}

// DailyItem 单项状态: data
// 为 [{...}] 数组 (旧
// data[0]); data 假只重置
// redPoint 其余残留 prev;
// env 注入 yyChaowanInfo/vip。
export function yyChaoWanDailyItemState(
    data, env = {}, prev = null) {
  const info = env.yyChaowanInfo ?? null;
  const vip = env.vip ?? 0;
  const st = prev ? { ...prev } : {
    title: "",
    titleColor: null,
    rewards: null,
    count: "",
    countVisible: true,
    receiveLabel:
      YY_CHAOWAN_TEXTS.receiveLabel,
    redPointVisible: false,
    assigned: false };
  st.redPointVisible = false;
  if (!data || !data[0]) return st;
  const d = data[0];
  st.rewards = d.rewards ?? null;
  const color = d.day === 1
    ? "0x24D8FF"
    : d.day === 2
      ? "0xFC00FF" : "0xFFE624";
  st.titleColor = color;
  st.title = "|C:" + color + "&T:V" + d.lv
    + "-V" + d.maxLv
    + YY_CHAOWAN_TEXTS.common131 + "|";
  st.assigned = true;
  if (info && vip >= d.lv) {
    st.countVisible = true;
    if (yyChaoWanBit(info.dailyGift,
        d.day)) {
      st.count
        = YY_CHAOWAN_TEXTS.common132
          + "0/1";
    } else {
      st.count
        = YY_CHAOWAN_TEXTS.common132
          + "1/1";
      st.redPointVisible = true;
    }
  } else {
    st.countVisible = false;
    // count 文案残留
  }
  // receiveBtn 全程不改
  return st;
}

// 主状态机: events 喂 initUI/
// open/tabTouch/tabChanging/
// updateCurInfo/post25_11/
// playerChange/clickClose/
// clickExchange/clickMoreGift/
// clickChaowanLv/clickGift/
// clickDaily/close, env 注入
// gameVipConfig (真实空表)/
// yyChaowanInfo/vip, hosts
// 覆盖部件存在性, prev 承接
// 残留。
export function yyChaoWanSkinData({
  events = [], hosts = {},
  prev = null, env = {},
} = {}) {
  const part = {
    tabBar: true, otherList: true,
    dailyList: true, closeBtn: true,
    exchangeChaoWan: true,
    moreGift: true, chaowanLv: true,
    otherScroller: true,
    dailyScroller: true,
    ...hosts };
  const E = {
    gameVipConfig: {},
    yyChaowanInfo: null,
    vip: 0, ...env };
  const st = prev ? { ...prev } : {
    skinName: YY_CHAOWAN_SKIN.name,
    className: YY_CHAOWAN_CLASS,
    branch: "empty",
    curIndex: -1,
    selectedIndex: null,
    tabData: [],
    tabStates: [],
    tabBarReds: [],
    otherData: [],
    giftStates: [],
    dailyData: [],
    dailyStates: [],
    chaowanLvText: "9",
    otherScrollerVisible: true,
    dailyScrollerVisible: true,
    boundClose: false,
    boundExchange: false,
    boundMoreGift: false,
    boundChaowanLv: false,
    boundTab: false,
    prevented: false,
    sendCount: 0,
    lastSend: null,
    tip: null,
    action: "none",
    assigned: [],
    threw: false,
    throwStage: null,
    pendingSegments: [] };
  st.assigned = [...(prev?.assigned ?? [])];
  st.pendingSegments
    = [...(prev?.pendingSegments ?? [])];
  st.tabData = [...(prev?.tabData ?? [])];
  st.otherData
    = [...(prev?.otherData ?? [])];
  st.dailyData
    = [...(prev?.dailyData ?? [])];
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
    st.giftStates = st.otherData.map(
      (entry) =>
        yyLobbyGiftItemState(entry, E));
    st.dailyStates = st.dailyData.map(
      (entry) =>
        yyChaoWanDailyItemState(entry, E));
    st.tabBarReds = st.tabData.map(
      (d) => yyChaoWanRedCount(
        d.index, E));
    st.tabStates = st.tabData.map(
      (d, i) => yyLobbyTabState(
        d, st.tabBarReds[i]));
  };
  const setOpenIndex = (idx) => {
    st.otherScrollerVisible = true;
    st.dailyScrollerVisible = true;
    mark("otherScroller");
    mark("dailyScroller");
    const cfg = E.gameVipConfig;
    if (idx === 0) {
      st.dailyScrollerVisible = false;
      if (cfg == null) {
        throwAt(
          "gameVipConfig.vipGiftDisplay");
        return;
      }
      const n = [];
      const group = cfg.vipGiftDisplay;
      if (group) {
        for (const s in group) {
          n.push([{
            rewards: group[s].rewards,
            day: group[s].index,
            type: 4,
            lv: group[s].viplvl }]);
        }
      }
      // 组缺照样 replaceAll([])
      st.otherData = n;
      mark("otherList");
    } else if (idx === 1) {
      st.otherScrollerVisible = false;
      if (cfg == null) {
        throwAt(
          "gameVipConfig.dailyGiftDisplay");
        return;
      }
      const n = [];
      const group = cfg.dailyGiftDisplay;
      if (group) {
        for (const s in group) {
          n.push([{
            rewards: group[s].rewards,
            day: group[s].index,
            lv: group[s].viplvl,
            maxLv: YY_CHAOWAN_MAX_LV[
              group[s].index - 1] }]);
        }
      }
      st.dailyData = n;
      mark("dailyList");
    }
    // 其余 idx: 两 Scroller
    // 全显、两表残留不清
    refreshStates();
  };
  const openChaoWanVip = () => {
    // 第三方开通页只透出
    st.action = "openChaoWanVip";
    pend("openChaoWanVip");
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
      for (const id of ["tabBar",
          "otherList", "dailyList"]) {
        if (!part[id]) { bad = id; break; }
        mark(id);
      }
      if (bad) {
        throwAt(`${bad}.itemRenderer`);
        st.branch = "initUIThrow";
      } else st.branch = "initUI";
    } else if (ev.type === "open") {
      st.curIndex = 0;
      st.boundTab = true;
      let bad = null;
      for (const [id, key] of [
          ["closeBtn", "boundClose"],
          ["exchangeChaoWan",
            "boundExchange"],
          ["moreGift", "boundMoreGift"],
          ["chaowanLv",
            "boundChaowanLv"]]) {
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
        { type: 3, index: 1,
          txt: YY_CHAOWAN_TEXTS.tab133 },
        { type: 3, index: 2,
          txt: YY_CHAOWAN_TEXTS.tab134 }];
      mark("tabBar");
      st.selectedIndex = st.curIndex;
      // payer/propSet 缺 vip=0
      const n = E.vip ?? 0;
      st.chaowanLvText = "<u>" + n + "</u>";
      mark("chaowanLv");
      setOpenIndex(st.curIndex);
      st.branch = st.threw
        ? "openThrow" : "open";
    } else if (ev.type === "tabTouch") {
      st.curIndex = ev.index;
      st.selectedIndex = ev.index;
      setOpenIndex(ev.index);
      st.branch = "tabTouch";
    } else if (ev.type === "tabChanging") {
      st.prevented
        = !(ev.index === 0
          || ev.index === 1);
      st.branch = "tabChanging";
    } else if (ev.type === "updateCurInfo"
        || ev.type === "post25_11"
        || ev.type === "playerChange") {
      if (st.curIndex !== -1)
        setOpenIndex(st.curIndex);
      st.branch = ev.type;
    } else if (ev.type === "clickClose") {
      if (!st.boundClose) {
        st.action = "none";
        st.branch = "clickCloseUnbound";
        continue;
      }
      st.action = "closeSelf";
      pend("closeView:self");
      st.branch = "clickClose";
    } else if (ev.type === "clickExchange"
        || ev.type === "clickMoreGift"
        || ev.type === "clickChaowanLv") {
      const bound = ev.type
          === "clickExchange"
        ? st.boundExchange
        : ev.type === "clickMoreGift"
          ? st.boundMoreGift
          : st.boundChaowanLv;
      if (!bound) {
        st.action = "none";
        st.branch = ev.type + "Unbound";
        continue;
      }
      openChaoWanVip();
      st.branch = ev.type;
    } else if (ev.type === "clickGift") {
      const entry
        = st.otherData[ev.index ?? 0];
      if (!entry || !entry[0]) {
        throwAt("data[0].type");
        st.branch = "clickGiftThrow";
        continue;
      }
      const d = entry[0];
      // type4 不查已领位,
      // 已领再点照样发
      if ((E.vip ?? 0) >= d.lv)
        send("send_25_10");
      else {
        st.tip = YY_CHAOWAN_TEXTS.tips95;
        st.action = "tip";
        pend("tip");
      }
      st.branch = "clickGift";
    } else if (ev.type === "clickDaily") {
      const entry
        = st.dailyData[ev.index ?? 0];
      const info = E.yyChaowanInfo;
      if (info) {
        if (!entry || !entry[0]) {
          throwAt("data[0].lv");
          st.branch = "clickDailyThrow";
          continue;
        }
        const d = entry[0];
        if ((E.vip ?? 0) >= d.lv) {
          if (yyChaoWanBit(
              info.dailyGift, d.day)) {
            st.tip
              = YY_CHAOWAN_TEXTS.tips100;
            st.action = "tip";
            pend("tip");
          } else send("send_25_11");
        } else {
          st.tip
            = YY_CHAOWAN_TEXTS.tips101;
          st.action = "tip";
          pend("tip");
        }
      } else {
        // info 缺短路不触 data
        st.tip = YY_CHAOWAN_TEXTS.tips101;
        st.action = "tip";
        pend("tip");
      }
      st.branch = "clickDaily";
    } else if (ev.type === "close") {
      st.boundClose = false;
      st.boundExchange = false;
      st.boundMoreGift = false;
      st.boundChaowanLv = false;
      st.boundTab = false;
      st.action = "close";
      st.branch = "close";
    } else {
      pend("unknownEvent");
      st.branch = "unknownEvent";
    }
  }
  refreshStates();

  const want = ["tabBar", "otherList",
    "dailyList", "closeBtn",
    "exchangeChaoWan", "moreGift",
    "chaowanLv", "otherScroller",
    "dailyScroller"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function yyChaoWanListItemsFor(data) {
  return (info) => {
    if (!data) return null;
    if (info.id === "tabBar")
      return (data.tabData ?? [])
        .map((d) => ({ data: d }));
    if (info.id === "otherList")
      return (data.otherData ?? [])
        .map((d) => ({ data: d }));
    if (info.id === "dailyList")
      return (data.dailyData ?? [])
        .map((d) => ({ data: d }));
    if (info.id === "rewards") {
      // 嵌套 rewards: 按 path
      // 区分 otherList/dailyList
      // 宿主行 (末个 item[N])
      const path = String(info.path ?? "");
      const m = [...path
        .matchAll(/item\[(\d+)\]/g)];
      const idx = m.length
        ? Number(m[m.length - 1][1]) : 0;
      const entry = path
          .includes("dailyList/item[")
        ? data.dailyData?.[idx]
        : data.otherData?.[idx];
      const rewards = entry?.[0]?.rewards;
      return Array.isArray(rewards)
        ? rewards.map((d) => ({ data: d }))
        : null;
    }
    return null;
  };
}

export function yyChaoWanSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: 主窗
// 部件记显隐/绑钮/等级,
// Tab 项记 label/红点, 特权
// 行记 curDay/钮态/已领图/
// 红点, 每日项记 title/
// count/钮/红点; 静态图按
// resIndex 核 source 命中
// (含四皮肤闭包图)。
export function applyYyChaoWanSkinData(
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
  for (const id of ["tabBar",
      "otherList", "dailyList",
      "closeBtn", "exchangeChaoWan",
      "moreGift", "chaowanLv",
      "otherScroller", "dailyScroller"])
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
  set(win("tabBar"), {
    items: data.tabData?.length ?? 0,
    selectedIndex: data.selectedIndex,
    bound: data.boundTab,
    reds: data.tabBarReds });
  set(win("otherList"), {
    items: data.otherData?.length ?? 0,
    curIndex: data.curIndex });
  set(win("dailyList"), {
    items: data.dailyData?.length ?? 0,
    curIndex: data.curIndex });
  vis("otherScroller",
    data.otherScrollerVisible);
  vis("dailyScroller",
    data.dailyScrollerVisible);
  set(win("closeBtn"), {
    bound: data.boundClose,
    action: data.action });
  set(win("exchangeChaoWan"), {
    bound: data.boundExchange });
  set(win("moreGift"), {
    bound: data.boundMoreGift });
  set(win("chaowanLv"), {
    bound: data.boundChaowanLv,
    textFlow: data.chaowanLvText });
  if (win("chaowanLv"))
    win("chaowanLv").text
      = data.chaowanLvText;
  for (const item of list.items) {
    const m = [...item.path
      .matchAll(/item\[(\d+)\]/g)];
    if (!m.length) continue;
    const idx = Number(m[0][1]);
    const inTab = item.path
      .includes("tabBar/item[");
    const inOther = item.path
      .includes("otherList/item[");
    const inDaily = item.path
      .includes("dailyList/item[");
    if (inTab && item.id === "labelDisplay") {
      const s = data.tabStates?.[idx];
      if (s) {
        set(item, { text: s.label });
        if (s.label) item.text = s.label;
      }
    } else if (inTab
        && item.id === "redPoint") {
      const s = data.tabStates?.[idx];
      if (s) {
        item.visible = s.redPointVisible;
        set(item, {
          visible: s.redPointVisible });
      }
    } else if (inOther
        && m.length === 1) {
      const s = data.giftStates?.[idx];
      if (!s) continue;
      if (item.id === "curDay") {
        item.text = s.curDay;
        set(item, { textFlow: s.curDay });
      } else if (item.id === "receiveBtn") {
        item.visible = s.btnVisible;
        set(item, {
          enabled: s.btnEnabled,
          visible: s.btnVisible,
          currentState: s.btnState });
      } else if (item.id === "receiveImg") {
        item.visible = s.receiveImgVisible;
        set(item, {
          visible: s.receiveImgVisible });
      } else if (item.id === "redPoint") {
        item.visible = s.redPointVisible;
        set(item, {
          visible: s.redPointVisible });
      } else if (item.id === "rewards") {
        set(item, {
          items: Array.isArray(s.rewards)
            ? s.rewards.length : null });
      }
    } else if (inDaily
        && m.length === 1) {
      const s = data.dailyStates?.[idx];
      if (!s) continue;
      if (item.id === "title") {
        item.text = s.title;
        set(item, {
          textFlow: s.title,
          titleColor: s.titleColor });
      } else if (item.id === "count") {
        item.visible = s.countVisible;
        if (s.count) item.text = s.count;
        set(item, {
          visible: s.countVisible,
          text: s.count });
      } else if (item.id === "receiveBtn") {
        // 旧 dataChanged 不改钮
        set(item, {
          label: s.receiveLabel });
      } else if (item.id === "redPoint") {
        item.visible = s.redPointVisible;
        set(item, {
          visible: s.redPointVisible });
      } else if (item.id === "rewards") {
        set(item, {
          items: Array.isArray(s.rewards)
            ? s.rewards.length : null });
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
