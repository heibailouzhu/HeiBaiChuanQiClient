// YY 大厅特权子窗三宿主
// YYLobbyPrivilegesWinSkin
// + YYLobbyPrivilegesTabSkin
// + YYLobbyPrivilegesGiftItemSkin
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百一十四步,
// tips/common 系统第三十三步):
// 旧 main.min.js
// app.YYLobbyPrivilegesWin
// (gIRYTi 子类, 构造
// _curIndex=-1, YYLv=[4,16,64],
// 皮肤 1027x690: dragDropUI
// apay_bg2_png + 两 apay_tab_bg
// scale9 + closeBtn 61x57
// x931 y56 内联 apay_x2 +
// infoGroup 679x555 x275.28
// y107.3 内 YY_bt1 标题 +
// bgImage YY_banner2 + downImg
// YY_t_ljxz right18 top101 +
// otherScroller 668x393 内
// otherList itemRendererSkinName
// =YYLobbyPrivilegesGiftItemSkin
// VerticalLayout paddingTop3
// paddingLeft5 + noviceGrp
// 668x393 内 YY_bg2_png +
// YY_t_xslb + receiveBtn 176x85
// 内联 YY_btn_ljlq (disabled
// YY_btn_ljlq2) + receiveImg
// apay_yilingqu + redPoint
// RedDotControl x385 y309
// visible=false + noviceList
// ItemBaseSkin HorizontalLayout
// + btnScroller 185x536 内
// tabBar 200x200
// itemRendererSkinName
// =YYLobbyPrivilegesTabSkin
// VerticalLayout gap8);
// app.YYLobbyPrivilegesTabView
// (eui.ItemRenderer, 皮肤
// 185x59 states up,down:
// YY_yq_1/down YY_yq_2 +
// labelDisplay size25 bold
// stroke2 + redPoint
// YY_yq_jiang visible=false);
// app.YYLobbyPrivilegesGiftItemView
// (BaseItemRender, 皮肤
// 657x115: apay_liebiao_bg_png
// + curDay Label 默认文
// 「使用YY游戏大厅，累计登陆
// 6天领取」size18 0xdcb789 +
// rewards List ItemBaseSkin
// HorizontalLayout +
// receiveBtn 113x46 label
// 「领取奖励」内联 btn_apay
// (disabled btn_apay2) +
// receiveImg apay_yilingqu +
// redPoint RedDotControl x614
// y32 visible=false)。
// 入口 YYPlayFunConfig id1
// icon_dttq view 本窗。
// 真实配置 (config.xml):
// YYMemberConfig={} 空表
// (freshman/login/level/noble
// 四组全缺), YYVIPConfig
// 同空; 空表时 noviceList
// 不赋值、otherData 空。
// 样本注入合成 YYMemberConfig/
// YYInfo 才能走通各支。
// 核旧三类怪癖:
// - Win initUI: tabBar/
//   otherList/noviceList 设
//   itemRenderer, otherData=
//   ArrayCollection 赋
//   otherList.dataProvider;
//   noviceList 无常驻
//   dataProvider (只 case0
//   有 freshmanGift 才赋)。
// - Win open(...args 忽略):
//   _curIndex=0; pfID==10001
//   && window.loginWay 时先
//   receiveImg.visible=false
//   (随即 setOpenIndex 又重置,
//   净效果只在抛错时可见);
//   MouseScroller.bind
//   (otherScroller); addChange/
//   addChanging(tabBar); 绑
//   closeBtn/receiveBtn/downImg
//   onClick; HFTK post_25_9 与
//   post_updateLevel→
//   updateCurInfo; tabBar.
//   dataProvider 四条
//   {type:1,index:1..4,txt:
//   language_Common_123..126};
//   tabBar.selectedIndex=0;
//   setOpenIndex(0)。
// - updateCurInfo: _curIndex
//   !=-1 才 setOpenIndex
//   (_curIndex) (构造 -1 时
//   回包 noop)。
// - onTabTouch: otherScroller
//   .viewport.scrollV=0 +
//   stopAnimation, _curIndex=
//   selectedIndex,
//   setOpenIndex(selectedIndex)。
// - onTabTouching:
//   checkIsOpen 恒真 (0-3 全
//   true, 其余 undefined→
//   preventDefault)。
// - setOpenIndex(e): 先
//   noviceGrp.visible=false、
//   otherScroller.visible=true、
//   receiveImg.visible=false、
//   receiveBtn.visible=true;
//   case0 noviceGrp.visible=
//   true、otherScroller.
//   visible=false、i=
//   YYMemberConfig.freshmanGift,
//   i 真才 noviceList.
//   dataProvider=new
//   ArrayCollection(i) (缺则
//   残留旧); pfID10001&&
//   YYInfo&&loginWay ?
//   YYNoviceGift==1 ?
//   receiveBtn.visible=false、
//   receiveImg.visible=true、
//   redPoint.visible=false :
//   receiveBtn.currentState=
//   "up"、redPoint.visible=
//   true : receiveBtn.
//   currentState="disabled"、
//   redPoint.visible=false
//   (currentState 只设
//   up/disabled, 切走再切回
//   不重置 enabled);
//   case1 loginGift for..in
//   逐条 push [{rewards:i[r],
//   day:s++,type:1}]
//   otherData.replaceAll(n);
//   case2 levelGift push
//   [{rewards:i[r].awards,
//   day:s++,type:2,lv:i[r].lvl}];
//   case3 nobleGift push
//   [{rewards:i[r],day:s,
//   yyLv:YYLv[s-1],type:3}]
//   (s>3 时 yyLv undefined,
//   文案替 undefined);
//   配置组缺失时 n=[] 照样
//   replaceAll 清空 otherData;
//   default 无支 (四组全不
//   执行, 只剩开头四赋值,
//   otherData 残留)。
// - Win onClick: closeBtn→
//   mAYZL.close(this) 只透出;
//   downImg→window.
//   downYYGameHallFun() +
//   FzTZ.reporting
//   (MICROTERMS_DOWNLOAD)
//   第三方下载/上报, 只透出
//   pendingSegments 绝不真
//   执行/不打开外链;
//   receiveBtn→pfID10001&&
//   loginWay ? YYInfo ?
//   YYNoviceGift==0 才
//   send_25_3() (只透出,
//   已领静默 noop) : tip
//   language_Tips94 :
//   tip Tips94。
// - Win close: super+$onClose
//   +MouseScroller.unbind+
//   解绑三钮+tabBar
//   removeEventListener
//   CHANGE/CHANGING (open
//   重绑)。
// - TabView $onAddToStage→
//   addMsgListener: 先
//   removeAll(this),
//   _showMessages="TQkyOx.
//   post_25_9;TQkyOx.post_25_10;
//   TQkyOx.post_25_11;
//   FuLi4366Mgr.post_32_35;"
//   逐条 getDefinitionByName
//   解析绑 delayUpdateShow,
//   末 delayUpdateShow();
//   delayUpdateShow 防抖
//   500ms (RTXtZF 已排则不
//   重排); updateShow: remove
//   定时、e=updateYYRed
//   (data.type,data.index)、
//   redPoint.visible=e>0
//   (data 缺则抛);
//   dataChanged: data&&data.txt
//   才 labelDisplay.text=
//   data.txt+"" (txt 空串不赋
//   残留); $onRemoveFromStage
//   removeAll。
// - GiftItemView
//   childrenCreated: rewards.
//   itemRenderer=ItemBase、绑
//   receiveBtn onTouch;
//   $onRemoveFromStage 解绑。
//   onTouch 按 data[0].type:
//   1→send_25_4(day)、
//   2→send_25_5(day)、
//   3→send_25_6(day)、
//   4→vip>=lv?send_25_10(day)
//   :tip language_Tips95
//   (全只透出不真发; type
//   其它无支 noop; data 缺
//   data[0] 抛)。dataChanged:
//   data 真才: 先 receiveBtn.
//   enabled=true/visible=true/
//   currentState=""、
//   receiveImg.visible=false、
//   redPoint.visible=false;
//   rewards.dataProvider=new
//   ArrayCollection
//   (data[0].rewards);
//   type1 curDay=Common_127
//   替 day, pfID10001&&
//   loginWay ? YYInfo&&
//   YYLoginDay>=day ?
//   getValueAtBit(YYLoginGift,
//   day) 真→receiveBtn.
//   visible=false、receiveImg.
//   visible=true : 可领态
//   (receiveImg.visible=false、
//   enabled=true、visible=true、
//   redPoint.visible=true、
//   currentState="") :
//   enabled=false、
//   currentState="disabled" :
//   enabled=false (非 YY 支
//   不设 currentState, 残留
//   ""); type2 Common_128 替
//   lv、判 level(mBjV())>=lv、
//   位 YYLevelGift; type3
//   Common_129 替 yyLv、判
//   YYIdentity>=day (比 day
//   不是 yyLv)、位
//   YYNobleGift; type4
//   Common_130 替 lv、不查
//   pfID/loginWay,
//   YYchaowanInfo&&vip>=lv ?
//   位 vipGift 真→已领态 :
//   可领态 : 只 currentState=
//   "disabled" (enabled 保持
//   true 怪癖, 钮可点进
//   onTouch 再判 vip 弹
//   Tips95)。data 假整段不
//   执行残留。getValueAtBit
//   (v,day)=v>>(day-1)&1。
// 安全: downImg 第三方下载
// 函数+reporting 只透出;
// send_25_3/4/5/6/10 只透出
// pendingSegments 不真发;
// 无支付/二维码自动打开。
// 未核清: gIRYTi 基类调用序/
// updateYYRed 内部计数/
// MouseScroller/RedDotControl
// 内部/ItemBase data setter/
// YYInfo 来源与字段全集。
import { resolveSource }
  from "./exml.mjs";

export const YY_LOBBY_SKIN = {
  name: "YYLobbyPrivilegesWinSkin",
  width: 1027, height: 690 };
export const YY_LOBBY_TAB_SKIN = {
  name: "YYLobbyPrivilegesTabSkin",
  width: 185, height: 59 };
export const YY_LOBBY_GIFT_SKIN = {
  name:
    "YYLobbyPrivilegesGiftItemSkin",
  width: 657, height: 115 };
export const YY_LOBBY_CLASS
  = "YYLobbyPrivilegesWin";
export const YY_LOBBY_YYLV
  = [4, 16, 64];
// language_Common_123..130 /
// Tips94/95 原文照录
export const YY_LOBBY_TEXTS = {
  tab123: "新手礼包",
  tab124: "登录礼包",
  tab125: "等级礼包",
  tab126: "YY贵族礼包",
  common127:
    "|C:0xDCB789&T:使用YY游戏大厅，累计登录||C:0x1EC605&T:%s||C:0xDCB789&T:天领取",
  common128:
    "|C:0xDCB789&T:使用YY游戏大厅，且游戏角色等级达到||C:0x1EC605&T:%s||C:0xDCB789&T:级可领取",
  common129:
    "|C:0xDCB789&T:YY等级达到||C:0x1EC605&T:%s||C:0xDCB789&T:级，可领取",
  common130:
    "|C:0xDCB789&T:成为超级会员||C:0x1EC605&T:VIP%s||C:0xDCB789&T:即可领取",
  tips94:
    "|C:0xff7700&T:使用YY游戏大厅登录游戏才能领取|",
  tips95:
    "|C:0xff7700&T:您的超玩会员等级不足，请升级|",
};
export const YY_LOBBY_TAB_MESSAGES =
  "TQkyOx.post_25_9;TQkyOx.post_25_10;"
  + "TQkyOx.post_25_11;"
  + "FuLi4366Mgr.post_32_35;";

// zlkp.replace 口径: %s 替值
// (undefined 拼 "undefined")
export function yyLobbyReplace(
    text, value) {
  return String(text).replace(
    "%s", String(value));
}
// MathUtils.getValueAtBit
export function yyLobbyBit(value, day) {
  return (value >> (day - 1)) & 1;
}

const isYY = (E) =>
  E.pfID === 10001 && !!E.loginWay;

// GiftItem dataChanged 单项
// 状态: data 为 [{...}] 数组
// (旧 data[0]); data 假残留
// prev; env 注入 pfID/
// loginWay/yyInfo/level/vip/
// yyChaowanInfo。
export function yyLobbyGiftItemState(
    data, env = {}, prev = null) {
  const E = {
    pfID: null, loginWay: false,
    yyInfo: null, level: 0, vip: 0,
    yyChaowanInfo: null, ...env };
  const st = prev ? { ...prev } : {
    curDay: "使用YY游戏大厅，累计登陆6天领取",
    rewards: null,
    btnEnabled: true,
    btnVisible: true,
    btnState: "",
    receiveImgVisible: true,
    redPointVisible: false,
    assigned: false };
  if (!data) return st;
  const d = data[0];
  st.btnEnabled = true;
  st.btnVisible = true;
  st.btnState = "";
  st.receiveImgVisible = false;
  st.redPointVisible = false;
  st.rewards = d.rewards ?? null;
  st.assigned = true;
  const claimed = () => {
    st.btnVisible = false;
    st.receiveImgVisible = true;
  };
  const claimable = () => {
    st.receiveImgVisible = false;
    st.btnEnabled = true;
    st.btnVisible = true;
    st.btnState = "";
    st.redPointVisible = true;
  };
  const gated = (ok, bits) => {
    if (isYY(E)) {
      if (ok) {
        if (yyLobbyBit(bits, d.day))
          claimed();
        else claimable();
      } else {
        st.btnEnabled = false;
        st.btnState = "disabled";
      }
    } else {
      // 非 YY 支不设 currentState
      st.btnEnabled = false;
    }
  };
  const e = E.yyInfo;
  if (d.type === 1) {
    st.curDay = yyLobbyReplace(
      YY_LOBBY_TEXTS.common127, d.day);
    gated(!!e && e.YYLoginDay >= d.day,
      e?.YYLoginGift);
  } else if (d.type === 2) {
    st.curDay = yyLobbyReplace(
      YY_LOBBY_TEXTS.common128, d.lv);
    gated(!!e && E.level >= d.lv,
      e?.YYLevelGift);
  } else if (d.type === 3) {
    st.curDay = yyLobbyReplace(
      YY_LOBBY_TEXTS.common129, d.yyLv);
    // 判 YYIdentity>=day 不是 yyLv
    gated(!!e && e.YYIdentity >= d.day,
      e?.YYNobleGift);
  } else if (d.type === 4) {
    st.curDay = yyLobbyReplace(
      YY_LOBBY_TEXTS.common130, d.lv);
    const r = E.yyChaowanInfo;
    if (r && E.vip >= d.lv) {
      if (yyLobbyBit(r.vipGift, d.day))
        claimed();
      else claimable();
    } else {
      // 只设 disabled, enabled
      // 保持 true
      st.btnState = "disabled";
    }
  }
  return st;
}

// TabView 单项状态: dataChanged
// txt 真才赋 label; updateShow
// redCount>0 亮 redPoint
// (data 缺抛, 调用方标 threw)。
export function yyLobbyTabState(
    data, redCount, prev = null) {
  const st = prev ? { ...prev } : {
    label: "", redPointVisible: false,
    assigned: false };
  if (data && data.txt) {
    st.label = data.txt + "";
    st.assigned = true;
  }
  if (redCount !== undefined)
    st.redPointVisible = redCount > 0;
  return st;
}

// 主状态机: events 喂 initUI/
// open/tabTouch/tabChanging/
// updateCurInfo/clickClose/
// clickDown/clickReceive/
// clickGift/tabRed/close,
// env 注入 pfID/loginWay/
// yyInfo/yyMemberConfig(真实
// 空表)/level/vip/
// yyChaowanInfo/redCounts
// (updateYYRed 结果表,
// 键 type_index), hosts 覆盖
// 部件存在性, prev 承接残留。
export function yyLobbyPrivilegesSkinData({
  events = [], hosts = {},
  prev = null, env = {},
} = {}) {
  const part = {
    tabBar: true, otherList: true,
    noviceList: true, closeBtn: true,
    receiveBtn: true, downImg: true,
    noviceGrp: true,
    otherScroller: true,
    receiveImg: true, redPoint: true,
    ...hosts };
  const E = {
    pfID: null, loginWay: false,
    yyInfo: null, yyMemberConfig: {},
    level: 0, vip: 0,
    yyChaowanInfo: null,
    redCounts: {}, ...env };
  const st = prev ? { ...prev } : {
    skinName: YY_LOBBY_SKIN.name,
    className: YY_LOBBY_CLASS,
    branch: "empty",
    curIndex: -1,
    selectedIndex: null,
    tabData: [],
    tabStates: [],
    otherData: [],
    giftStates: [],
    noviceListData: null,
    noviceGrpVisible: true,
    otherScrollerVisible: true,
    receiveImgVisible: true,
    receiveBtnVisible: true,
    receiveBtnState: "",
    redPointVisible: false,
    boundClose: false,
    boundReceive: false,
    boundDown: false,
    boundTab: false,
    mouseScrollerBound: false,
    scrollV: null,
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
  st.tabStates = [...(prev?.tabStates ?? [])];
  st.otherData = [...(prev?.otherData ?? [])];
  st.giftStates
    = [...(prev?.giftStates ?? [])];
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
  const refreshGiftStates = () => {
    st.giftStates = st.otherData.map(
      (entry) =>
        yyLobbyGiftItemState(entry, E));
  };
  const refreshTabStates = () => {
    st.tabStates = st.tabData.map((d) =>
      yyLobbyTabState(d,
        E.redCounts[`${d.type}_${d.index}`]
          ?? 0));
  };

  const setOpenIndex = (idx) => {
    st.noviceGrpVisible = false;
    st.otherScrollerVisible = true;
    st.receiveImgVisible = false;
    st.receiveBtnVisible = true;
    mark("noviceGrp");
    mark("otherScroller");
    mark("receiveImg");
    mark("receiveBtn");
    const cfg = E.yyMemberConfig ?? {};
    const a = E.yyInfo;
    if (idx === 0) {
      st.noviceGrpVisible = true;
      st.otherScrollerVisible = false;
      const i = cfg.freshmanGift;
      if (i) {
        st.noviceListData = i;
        mark("noviceList");
      }
      if (isYY(E) && a) {
        if (a.YYNoviceGift === 1) {
          st.receiveBtnVisible = false;
          st.receiveImgVisible = true;
          st.redPointVisible = false;
        } else {
          st.receiveBtnState = "up";
          st.redPointVisible = true;
        }
      } else {
        st.receiveBtnState = "disabled";
        st.redPointVisible = false;
      }
      mark("redPoint");
    } else if (idx === 1 || idx === 2
        || idx === 3) {
      const n = [];
      let s = 1;
      if (idx === 1) {
        const i = cfg.loginGift;
        if (i) for (const r in i) {
          n.push([{ rewards: i[r],
            day: s, type: 1 }]);
          s += 1;
        }
      } else if (idx === 2) {
        const i = cfg.levelGift;
        if (i) for (const r in i) {
          n.push([{
            rewards: i[r].awards,
            day: s, type: 2,
            lv: i[r].lvl }]);
          s += 1;
        }
      } else {
        const i = cfg.nobleGift;
        if (i) for (const r in i) {
          n.push([{ rewards: i[r],
            day: s,
            yyLv: YY_LOBBY_YYLV[s - 1],
            type: 3 }]);
          s += 1;
        }
      }
      st.otherData = n;
      refreshGiftStates();
    }
    // default 无支: otherData 残留
  };

  for (const ev of events) {
    if (ev.type === "initUI") {
      for (const id of ["tabBar",
          "otherList", "noviceList"]) {
        if (!part[id]) {
          throwAt(`${id}.itemRenderer`);
          st.branch = "initUIThrow";
          break;
        }
        if (id !== "noviceList") mark(id);
      }
      if (st.branch !== "initUIThrow")
        st.branch = "initUI";
    } else if (ev.type === "open") {
      st.curIndex = 0;
      if (isYY(E)) {
        if (!part.receiveImg) {
          throwAt("receiveImg.visible");
          st.branch = "openThrow";
          continue;
        }
        st.receiveImgVisible = false;
        mark("receiveImg");
      }
      st.mouseScrollerBound = true;
      st.boundTab = true;
      let bad = null;
      for (const [id, key] of [
          ["closeBtn", "boundClose"],
          ["receiveBtn", "boundReceive"],
          ["downImg", "boundDown"]]) {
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
        { type: 1, index: 1,
          txt: YY_LOBBY_TEXTS.tab123 },
        { type: 1, index: 2,
          txt: YY_LOBBY_TEXTS.tab124 },
        { type: 1, index: 3,
          txt: YY_LOBBY_TEXTS.tab125 },
        { type: 1, index: 4,
          txt: YY_LOBBY_TEXTS.tab126 }];
      refreshTabStates();
      mark("tabBar");
      st.selectedIndex = st.curIndex;
      setOpenIndex(st.curIndex);
      st.branch = "open";
    } else if (ev.type === "tabTouch") {
      st.scrollV = 0;
      st.curIndex = ev.index;
      st.selectedIndex = ev.index;
      setOpenIndex(ev.index);
      st.branch = "tabTouch";
    } else if (ev.type === "tabChanging") {
      st.prevented
        = !(ev.index >= 0 && ev.index <= 3);
      st.branch = "tabChanging";
    } else if (ev.type === "updateCurInfo") {
      if (st.curIndex !== -1)
        setOpenIndex(st.curIndex);
      st.branch = "updateCurInfo";
    } else if (ev.type === "tabRed") {
      // TabView updateShow 防抖后
      refreshTabStates();
      st.branch = "tabRed";
    } else if (ev.type === "clickClose") {
      if (!st.boundClose) {
        st.action = "none";
        st.branch = "clickCloseUnbound";
        continue;
      }
      st.action = "closeSelf";
      pend("closeView:self");
      st.branch = "clickClose";
    } else if (ev.type === "clickDown") {
      if (!st.boundDown) {
        st.action = "none";
        st.branch = "clickDownUnbound";
        continue;
      }
      // 第三方下载+上报只透出
      st.action = "downYY";
      pend("downYYGameHallFun");
      pend("reporting:MICROTERMS_DOWNLOAD");
      st.branch = "clickDown";
    } else if (ev.type === "clickReceive") {
      if (!st.boundReceive) {
        st.action = "none";
        st.branch = "clickReceiveUnbound";
        continue;
      }
      const i = E.yyInfo;
      if (isYY(E) && i) {
        if (i.YYNoviceGift === 0) {
          st.sendCount++;
          st.lastSend = "send_25_3";
          st.action = "send25_3";
          pend("send25_3");
        } else {
          st.action = "noopClaimed";
        }
      } else {
        st.tip = YY_LOBBY_TEXTS.tips94;
        st.action = "tip";
        pend("tip");
      }
      st.branch = "clickReceive";
    } else if (ev.type === "clickGift") {
      const entry
        = st.otherData[ev.index ?? 0];
      if (!entry) {
        throwAt("data[0].type");
        st.branch = "clickGiftThrow";
        continue;
      }
      const d = entry[0];
      const send = (name) => {
        st.sendCount++;
        st.lastSend = name;
        st.action = name;
        pend(name.replace("_", ""));
      };
      if (d.type === 1)
        send("send_25_4");
      else if (d.type === 2)
        send("send_25_5");
      else if (d.type === 3)
        send("send_25_6");
      else if (d.type === 4) {
        if (E.vip >= d.lv)
          send("send_25_10");
        else {
          st.tip = YY_LOBBY_TEXTS.tips95;
          st.action = "tip";
          pend("tip");
        }
      } else {
        st.action = "noopType";
      }
      st.branch = "clickGift";
    } else if (ev.type === "close") {
      st.mouseScrollerBound = false;
      st.boundClose = false;
      st.boundDown = false;
      st.boundReceive = false;
      st.boundTab = false;
      st.action = "close";
      st.branch = "close";
    } else {
      pend("unknownEvent");
      st.branch = "unknownEvent";
    }
  }

  const want = ["tabBar", "otherList",
    "noviceList", "closeBtn",
    "receiveBtn", "downImg",
    "noviceGrp", "otherScroller",
    "receiveImg", "redPoint"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function yyLobbyPrivilegesListItemsFor(
    data) {
  return (info) => {
    if (!data) return null;
    if (info.id === "tabBar")
      return (data.tabData ?? [])
        .map((d) => ({ data: d }));
    if (info.id === "otherList")
      return (data.otherData ?? [])
        .map((d) => ({ data: d }));
    if (info.id === "noviceList")
      return data.noviceListData
        ? data.noviceListData
            .map((d) => ({ data: d }))
        : null;
    if (info.id === "rewards") {
      // 嵌套在 GiftItem 内, 按
      // path 末个 item[N] 取宿主行
      const m = [...String(info.path ?? "")
        .matchAll(/item\[(\d+)\]/g)];
      const idx = m.length
        ? Number(m[m.length - 1][1]) : 0;
      const entry = data.otherData?.[idx];
      const rewards = entry?.[0]?.rewards;
      return Array.isArray(rewards)
        ? rewards.map((d) => ({ data: d }))
        : null;
    }
    return null;
  };
}

export function yyLobbyPrivilegesSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: 主窗
// 部件 (path 不含 item[) 记
// 显隐/状态/绑钮, Tab 项记
// label/红点, Gift 项记
// curDay/钮态/已领图/红点;
// 静态图按 resIndex 核 source
// 命中 (含三皮肤闭包图)。
export function applyYyLobbyPrivilegesSkinData(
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
      "otherList", "noviceList",
      "closeBtn", "receiveBtn",
      "downImg", "noviceGrp",
      "otherScroller", "receiveImg",
      "redPoint"])
    if (!win(id))
      stats.hostMissing.push(id);
  const set = (item, patch) => {
    if (!item) return;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      ...patch };
  };
  set(win("tabBar"), {
    items: data.tabData?.length ?? 0,
    selectedIndex: data.selectedIndex,
    bound: data.boundTab });
  set(win("otherList"), {
    items: data.otherData?.length ?? 0,
    curIndex: data.curIndex });
  set(win("noviceList"), {
    items: data.noviceListData?.length
      ?? null });
  set(win("noviceGrp"), {
    visible: data.noviceGrpVisible });
  if (win("noviceGrp"))
    win("noviceGrp").visible
      = data.noviceGrpVisible;
  set(win("otherScroller"), {
    visible: data.otherScrollerVisible,
    mouseScrollerBound:
      data.mouseScrollerBound,
    scrollV: data.scrollV });
  if (win("otherScroller"))
    win("otherScroller").visible
      = data.otherScrollerVisible;
  set(win("closeBtn"), {
    bound: data.boundClose,
    action: data.action });
  set(win("downImg"), {
    bound: data.boundDown });
  set(win("receiveBtn"), {
    bound: data.boundReceive,
    visible: data.receiveBtnVisible,
    currentState: data.receiveBtnState,
    tip: data.tip,
    lastSend: data.lastSend });
  if (win("receiveBtn"))
    win("receiveBtn").visible
      = data.receiveBtnVisible;
  set(win("receiveImg"), {
    visible: data.receiveImgVisible });
  if (win("receiveImg"))
    win("receiveImg").visible
      = data.receiveImgVisible;
  set(win("redPoint"), {
    visible: data.redPointVisible });
  if (win("redPoint"))
    win("redPoint").visible
      = data.redPointVisible;
  // Tab 项 / Gift 项: 按 path
  // item[N] 对位状态数组
  for (const item of list.items) {
    const m = [...item.path
      .matchAll(/item\[(\d+)\]/g)];
    if (!m.length) continue;
    const idx = Number(m[0][1]);
    const inTab = item.path
      .includes("tabBar/item[");
    const inOther = item.path
      .includes("otherList/item[");
    if (inTab && item.id === "labelDisplay") {
      const s = data.tabStates?.[idx];
      if (s) {
        item.runtimeData = {
          ...(item.runtimeData ?? {}),
          text: s.label };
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
        item.visible
          = s.receiveImgVisible;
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
