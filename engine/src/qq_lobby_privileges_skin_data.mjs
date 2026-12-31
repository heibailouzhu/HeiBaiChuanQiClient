// QQ 大厅特权窗三宿主
// QQLobbyPrivilegesWinSkin
// + QQLobbyPrivilegesTabSkin
// + YYLobbyPrivilegesGiftItemSkin
// (行皮肤复用 YY 版)
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百一十七步,
// tips/common 系统第三十六步):
// 旧 main.min.js
// app.QQLobbyPrivilegesWinView
// (gIRYTi 子类, 构造
// _curIndex=-1, 皮肤 1027x690:
// dragDropUI apay_bg2_png +
// biaoti_qqdating 标题 + Group
// 内 banner_qqdating +
// 两 com_bg_kuang_6 scale9 +
// btnScroller 186x440/tabBar
// itemRendererSkinName
// =QQLobbyPrivilegesTabSkin
// VerticalLayout gap8 +
// infoGroup 内 otherScroller
// 668x450/otherList
// itemRendererSkinName
// =YYLobbyPrivilegesGiftItemSkin
// VerticalLayout + noviceGrp
// (qqdt_meir_erji_png +
// noviceTitleImg
// qqdt_xinshou_dabiaoti +
// receiveBtn 内联 fc_btn_2 +
// receiveImg apay_yilingqu
// visible=false + redPoint
// RedDotControl visible=false
// + noviceList ItemBaseSkin
// HorizontalLayout) +
// closeBtn 61x57 x931 y56 内联
// apay_x2);
// app.QQLobbyPrivilegesTabView
// (eui.ItemRenderer, 皮肤
// 185x59 states up/down:
// qq_bt1/down qq_bt2 +
// labelDisplay + redPoint
// qqdt_jiangli_sign
// visible=false);
// app.QQLobbyPrivilegesGiftItemView
// (BaseItemRender, 皮肤复用
// YYLobbyPrivilegesGiftItemSkin
// 657x115: apay_liebiao_bg +
// curDay + rewards ItemBase +
// receiveBtn 113x46「领取奖励」
// 内联 btn_apay (disabled
// btn_apay2) + receiveImg
// apay_yilingqu + redPoint)。
// 入口 PlayFunConfig id57
// icon_qqdating view 本窗、
// cls/phoneCls
// QQLobbyPrivilegesWinRuleIcon,
// layer6 sort7。
// 真实配置 (config.xml):
// PlatformQQConfig={} 与
// LoginQQConfig={} 均空表
// (reward1/reward2 全缺,
// noviceList 不赋值残留,
// 成长页 replaceAll([]) 清空);
// 样本注入合成配置/QQGiftInfo/
// level/isQQpf/loginWay。
// 核旧怪癖:
// - isQQpf() 在旧代码中恒
//   return false (写死): 故
//   RuleIcon checkShowIcon 恒
//   假入口永不挂主界面、
//   updateQQRed 恒 0 页签红点
//   永不亮、新手/每日
//   receiveBtn 恒 disabled 态
//   (但 enabled 未置 false,
//   点之弹 Tips127)、成长行
//   receiveBtn.enabled=false
//   (currentState 保持 "")。
//   样本以 env.isQQpf=true
//   合成注入才走得通领取支,
//   真实恒假照录为默认。
// - Win initUI: tabBar.
//   itemRenderer=
//   QQLobbyPrivilegesTabView、
//   otherList.itemRenderer=
//   QQLobbyPrivilegesGiftItemView
//   (皮肤名却写 YY 版
//   GiftItemSkin)、noviceList.
//   itemRenderer=ItemBase; 建
//   otherData ArrayCollection
//   赋 otherList.dataProvider。
// - Win open(...args 忽略):
//   _curIndex=0, MouseScroller
//   bind otherScroller, addChange/
//   addChanging(tabBar), 绑
//   closeBtn/receiveBtn onClick;
//   HFTK FuLi4366Mgr.post_32_2+
//   post_updateLevel 双绑
//   updateCurInfo; tabBar
//   dataProvider 三条
//   {type:1,index:1..3,txt:
//   Common_193 新手注册礼包/
//   194 游戏成长礼包/195 每日
//   活跃礼包}, selectedIndex=
//   _curIndex, setOpenIndex(0),
//   末尾 send_32_7 只透出。
// - updateCurInfo:
//   _curIndex!=-1 才
//   setOpenIndex(_curIndex)。
// - onTabTouch: 先
//   otherScroller.viewport.
//   scrollV=0+stopAnimation,
//   再 _curIndex=selectedIndex
//   setOpenIndex(同);
//   onTabTouching checkIsOpen
//   0/1/2 恒真、其余 undefined
//   → preventDefault。
// - setOpenIndex(i): 先全隐
//   noviceGrp/otherScroller/
//   receiveImg/receiveBtn/
//   redPoint; case0 新手:
//   noviceGrp 显、noviceTitleImg
//   =qqdt_xinshou_dabiaoti、
//   PlatformQQConfig.reward1 真
//   才赋 noviceList (缺则残留
//   上一页奖励不清), isQQpf&&
//   QQGiftInfo 时 ifRegisterGift
//   ==1 → receiveImg 显 (钮保持
//   隐), 否则 receiveBtn
//   currentState="up" 显且
//   window.loginWay==1 才
//   redPoint 显; 非 QQ 或 info
//   缺 → receiveBtn
//   currentState="disabled" 显
//   (enabled 不动)。
//   case1 成长: otherScroller
//   显, LoginQQConfig 真才逐条
//   push [{rewards:reward,
//   day:id,lv:level,type:1}]
//   (type=GrowPanel=1 与页签
//   type 同值), otherData.
//   replaceAll 在 if 外照样
//   执行 (配置缺/空表清空);
//   noviceGrp 保持隐。
//   case2 每日: 同 case0 但
//   标题 qqdt_meir_dabiaoti、
//   reward2、判 isActiveGift。
//   其余 i: 五件全隐、
//   otherData/noviceList 残留
//   不清、无 default 支;
//   PlatformQQConfig 本身
//   null/undefined 时 case0/2
//   读 .reward1/2 抛 (标题已
//   换、noviceGrp 已显),
//   case1 LoginQQConfig null
//   有 if 守卫不抛。
// - ifRegisterGift/isActiveGift
//   非 0 非 1 (如 2): 显示支
//   按未领 (==1 判已领) 钮显
//   红点亮, 点击支按已领
//   (==0 才发) 静默 noop,
//   updateQQRed 按已领
//   (==0 才红) 不红, 三处
//   口径不一致照录。
// - Win onClick: closeBtn→
//   mAYZL.close(this) 只透出;
//   receiveBtn: 非 QQ 弹
//   Tips127; QQ 但 info 缺弹
//   Tips127; info 在时 cur0
//   且 ifRegisterGift==0 →
//   send_32_8, cur2 且
//   isActiveGift==0 →
//   send_32_10, cur1/其余页
//   或已领静默 noop 无提示;
//   send_32_7/8/10 只透出。
// - Win close: super+$onClose
//   +MouseScroller unbind
//   +解绑两钮+tabBar
//   CHANGE/CHANGING (open
//   重绑; HFTK 两消息不显式解)。
// - 成长行 GiftItem
//   childrenCreated rewards.
//   itemRenderer=ItemBase+绑
//   receiveBtn, $onRemoveFromStage
//   解绑。dataChanged: data 真
//   才先重置 receiveBtn
//   enabled/visible=true、
//   currentState=""、receiveImg/
//   redPoint 隐, 再 rewards.
//   dataProvider=data[0].rewards
//   (data 真而 data[0] 缺在此
//   抛), type==1 才: curDay.
//   textFlow=Common_196 替 lv,
//   isQQpf 时 info 在且
//   level>=lv → isLevelGift 位
//   (按 day=id) 已领钮隐已领图
//   显, 未领钮显红点亮; info
//   缺或等级不足 → enabled=
//   false+currentState=
//   "disabled" (visible 保持
//   true); 非 QQ → 只
//   enabled=false (currentState
//   保持 "", 钮显灰字不灰底)。
//   type!=1 curDay 残留、钮
//   保持重置态可点。data 假
//   全残留不重置。
//   onTouch 无任何守卫:
//   send_32_9(data[0].day)
//   只透出 (已领/等级不足/
//   非 QQ 处理器本身照样发,
//   仅靠 enabled=false 挡点击;
//   data 缺读 data[0].day 抛)。
// - TabView: dataChanged data
//   且 txt 真才 labelDisplay=
//   txt+"" (txt 空串 label
//   残留); $onAddToStage 绑
//   post_32_2/post_updateLevel
//   两消息 delayUpdateShow
//   500ms 防抖, updateShow
//   redPoint.visible=
//   updateQQRed(type,index)>0
//   (真实 isQQpf 恒假恒隐)。
// - updateQQRed(1,n): 非 QQ
//   恒 0; n1 info 在且
//   ifRegisterGift==0 →1;
//   n2 扫 LoginQQConfig,
//   位计数 a 从 1 起逐条自增
//   (不看条目 id, 与成长行按
//   day=id 判位口径不一致,
//   id 非 1 起连续时红点位与
//   行已领位错位), level>=
//   条目 level 且 isLevelGift
//   第 a 位未领 →1, 配置或
//   info 缺 →0; n3 info 在且
//   isActiveGift==0 →1;
//   其余 e/n →0。
// - RuleIcon OGsurv=
//   [post_26_28,post_updateLevel],
//   eAvIy=[post_32_2,
//   post_updateLevel];
//   checkShowRedPoint 循环
//   i=1..3 updateQQRed(1,i)
//   任一 >0 返 1 (真实恒 0)。
// 安全: send_32_7/8/9/10 只
// 透出 pendingSegments 不真发;
// 无外链/第三方下载/支付/
// 二维码自动打开。
// 未核清: gIRYTi 基类调用序/
// RedDotControl 内部/ItemBase
// data setter/QQGiftInfo 来源
// (post_32_2 两 Byte+一
// UnsignedInt)/propSet.mBjV()
// 语义 (按等级用)/MouseScroller
// 内部/isQQpf 写死恒假是渠道
// 裁剪还是残留。
import { resolveSource }
  from "./exml.mjs";

export const QQ_LOBBY_SKIN = {
  name: "QQLobbyPrivilegesWinSkin",
  width: 1027, height: 690 };
export const QQ_LOBBY_TAB_SKIN = {
  name: "QQLobbyPrivilegesTabSkin",
  width: 185, height: 59 };
export const QQ_LOBBY_GIFT_SKIN = {
  name: "YYLobbyPrivilegesGiftItemSkin",
  width: 657, height: 115 };
export const QQ_LOBBY_CLASS
  = "QQLobbyPrivilegesWinView";
export const QQ_LOBBY_ENTRY = {
  id: 57, icon: "icon_qqdating",
  view: "app.QQLobbyPrivilegesWinView",
  cls: "app.QQLobbyPrivilegesWinRuleIcon",
  layer: 6, sort: 7 };
// language_Common_193..196 /
// Tips127 原文照录
export const QQ_LOBBY_TEXTS = {
  tab193: "新手注册礼包",
  tab194: "游戏成长礼包",
  tab195: "每日活跃礼包",
  common196:
    "|C:0xDCB789&T:使用QQ游戏大厅，且游戏角色等级达到||C:0x1EC605&T:%s||C:0xDCB789&T:级可领取",
  tips127:
    "|C:0xff7700&T:使用QQ游戏大厅登录游戏才能领取|",
  receiveLabel: "领取奖励",
  noviceTitle: "qqdt_xinshou_dabiaoti",
  dayTitle: "qqdt_meir_dabiaoti",
};

// MathUtils.getValueAtBit
export function qqLobbyBit(value, day) {
  return (value >> (day - 1)) & 1;
}

// FuLi4366Mgr.updateQQRed(e,n)
// 复刻: 真实 isQQpf 恒假恒 0,
// env.isQQpf 合成注入才查;
// n2 位计数逐条自增不看 id。
export function qqLobbyRedCount(
    e, n, env = {}) {
  if (!env.isQQpf) return 0;
  if (e !== 1) return 0;
  const info = env.qqGiftInfo ?? null;
  if (n === 1) {
    return info
      && info.ifRegisterGift == 0 ? 1 : 0;
  }
  if (n === 2) {
    const cfg = env.loginQQConfig;
    let a = 1;
    if (cfg && info) {
      for (const p in cfg) {
        if ((env.level ?? 0) >= cfg[p].level
            && !qqLobbyBit(
              info.isLevelGift, a))
          return 1;
        a++;
      }
    }
    return 0;
  }
  if (n === 3) {
    return info
      && info.isActiveGift == 0 ? 1 : 0;
  }
  return 0;
}

// QQLobbyPrivilegesWinRuleIcon:
// checkShowIcon 真实恒假
// (isQQpf 写死 false);
// 红点循环 i=1..3。
export function qqLobbyRuleIcon(env = {}) {
  let red = 0;
  for (let i = 1; i <= 3; i++) {
    if (qqLobbyRedCount(1, i, env) > 0) {
      red = 1;
      break;
    }
  }
  return { showIcon: false, redPoint: red };
}

// 成长行单项状态: data 为
// [{...}] 数组 (旧 data[0]);
// data 假全残留 prev;
// env 注入 isQQpf/qqGiftInfo/level。
export function qqLobbyGiftItemState(
    data, env = {}, prev = null) {
  const st = prev ? { ...prev } : {
    curDay: "",
    rewards: null,
    btnVisible: true,
    btnEnabled: true,
    btnState: "",
    receiveImgVisible: false,
    redPointVisible: false,
    assigned: false,
    threw: false,
    throwStage: null };
  if (!data) return st;
  // 先重置, 再读 data[0].rewards
  st.btnEnabled = true;
  st.btnVisible = true;
  st.btnState = "";
  st.receiveImgVisible = false;
  st.redPointVisible = false;
  if (!data[0]) {
    st.threw = true;
    st.throwStage = "data[0].rewards";
    return st;
  }
  const d = data[0];
  st.rewards = d.rewards ?? null;
  st.assigned = true;
  if (d.type === 1) {
    st.curDay = QQ_LOBBY_TEXTS.common196
      .replace("%s", d.lv);
    if (env.isQQpf) {
      const info = env.qqGiftInfo ?? null;
      if (info && (env.level ?? 0) >= d.lv) {
        if (qqLobbyBit(info.isLevelGift,
            d.day)) {
          st.btnVisible = false;
          st.receiveImgVisible = true;
        } else {
          st.receiveImgVisible = false;
          st.btnEnabled = true;
          st.btnVisible = true;
          st.redPointVisible = true;
          st.btnState = "";
        }
      } else {
        st.btnEnabled = false;
        st.btnState = "disabled";
        // visible 保持 true
      }
    } else {
      // 非 QQ 只 enabled=false,
      // currentState 保持 ""
      st.btnEnabled = false;
    }
  }
  // type!=1: curDay 残留
  return st;
}

// 页签单项状态: txt 真才赋
// label, 红点查 updateQQRed。
export function qqLobbyTabState(
    data, env = {}, prev = null) {
  const st = prev ? { ...prev } : {
    label: "", redPointVisible: false };
  if (data && data.txt)
    st.label = data.txt + "";
  st.redPointVisible = data
    ? qqLobbyRedCount(
        data.type, data.index, env) > 0
    : false;
  return st;
}

// 主状态机: events 喂 initUI/
// open/tabTouch/tabChanging/
// updateCurInfo/post32_2/
// updateLevel/clickClose/
// clickReceive/clickGift/close,
// env 注入 platformQQConfig/
// loginQQConfig (真实空表)/
// qqGiftInfo/level/isQQpf
// (真实恒假)/loginWay,
// hosts 覆盖部件存在性,
// prev 承接残留。
export function qqLobbyPrivilegesSkinData({
  events = [], hosts = {},
  prev = null, env = {},
} = {}) {
  const part = {
    tabBar: true, otherList: true,
    noviceList: true, closeBtn: true,
    receiveBtn: true, noviceGrp: true,
    otherScroller: true,
    receiveImg: true, redPoint: true,
    noviceTitleImg: true,
    ...hosts };
  const E = {
    platformQQConfig: {},
    loginQQConfig: {},
    qqGiftInfo: null,
    level: 0,
    isQQpf: false,
    loginWay: 0, ...env };
  const st = prev ? { ...prev } : {
    skinName: QQ_LOBBY_SKIN.name,
    className: QQ_LOBBY_CLASS,
    branch: "empty",
    curIndex: -1,
    selectedIndex: null,
    tabData: [],
    tabStates: [],
    tabBarReds: [],
    otherData: [],
    giftStates: [],
    noviceData: null,
    noviceTitleSource:
      QQ_LOBBY_TEXTS.noviceTitle,
    noviceGrpVisible: true,
    otherScrollerVisible: true,
    receiveBtnVisible: true,
    receiveBtnState: "",
    receiveImgVisible: false,
    redPointVisible: false,
    scrollV: null,
    boundClose: false,
    boundReceive: false,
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
        qqLobbyGiftItemState(entry, E));
    st.tabBarReds = st.tabData.map(
      (d) => qqLobbyRedCount(
        d.type, d.index, E));
    st.tabStates = st.tabData.map(
      (d) => qqLobbyTabState(d, E));
  };
  const novicePage = (title, rewardKey,
      giftKey) => {
    st.noviceGrpVisible = true;
    mark("noviceGrp");
    st.noviceTitleSource = title;
    mark("noviceTitleImg");
    const cfg = E.platformQQConfig;
    if (cfg == null) {
      throwAt(
        `platformQQConfig.${rewardKey}`);
      return;
    }
    const n = cfg[rewardKey];
    if (n) {
      st.noviceData = n;
      mark("noviceList");
    }
    // reward 缺 noviceList 残留
    const info = E.qqGiftInfo;
    if (E.isQQpf && info) {
      if (info[giftKey] == 1) {
        st.receiveImgVisible = true;
        mark("receiveImg");
        // receiveBtn 保持隐
      } else {
        st.receiveBtnState = "up";
        st.receiveBtnVisible = true;
        mark("receiveBtn");
        if (E.loginWay == 1) {
          st.redPointVisible = true;
          mark("redPoint");
        }
      }
    } else {
      st.receiveBtnState = "disabled";
      st.receiveBtnVisible = true;
      mark("receiveBtn");
    }
  };
  const setOpenIndex = (idx) => {
    st.noviceGrpVisible = false;
    st.otherScrollerVisible = false;
    st.receiveImgVisible = false;
    st.receiveBtnVisible = false;
    st.redPointVisible = false;
    mark("noviceGrp");
    mark("otherScroller");
    mark("receiveImg");
    mark("receiveBtn");
    mark("redPoint");
    if (idx === 0) {
      novicePage(QQ_LOBBY_TEXTS.noviceTitle,
        "reward1", "ifRegisterGift");
    } else if (idx === 1) {
      st.otherScrollerVisible = true;
      const s = [];
      const cfg = E.loginQQConfig;
      if (cfg) {
        for (const r in cfg) {
          s.push([{
            rewards: cfg[r].reward,
            day: cfg[r].id,
            lv: cfg[r].level,
            type: 1 }]);
        }
      }
      // replaceAll 在 if 外照样执行
      st.otherData = s;
      mark("otherList");
    } else if (idx === 2) {
      novicePage(QQ_LOBBY_TEXTS.dayTitle,
        "reward2", "isActiveGift");
    }
    // 其余 idx: 五件全隐残留
    refreshStates();
  };
  const send = (name) => {
    st.sendCount++;
    st.lastSend = name;
    st.action = name;
    pend(name.replace("_", ""));
  };
  const tip127 = () => {
    st.tip = QQ_LOBBY_TEXTS.tips127;
    st.action = "tip";
    pend("tip");
  };

  for (const ev of events) {
    if (ev.type === "initUI") {
      let bad = null;
      for (const id of ["tabBar",
          "otherList", "noviceList"]) {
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
          ["receiveBtn", "boundReceive"]]) {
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
          txt: QQ_LOBBY_TEXTS.tab193 },
        { type: 1, index: 2,
          txt: QQ_LOBBY_TEXTS.tab194 },
        { type: 1, index: 3,
          txt: QQ_LOBBY_TEXTS.tab195 }];
      mark("tabBar");
      st.selectedIndex = st.curIndex;
      setOpenIndex(st.curIndex);
      send("send_32_7");
      st.branch = st.threw
        ? "openThrow" : "open";
    } else if (ev.type === "tabTouch") {
      st.scrollV = 0;
      st.curIndex = ev.index;
      st.selectedIndex = ev.index;
      setOpenIndex(ev.index);
      st.branch = "tabTouch";
    } else if (ev.type === "tabChanging") {
      st.prevented = !(ev.index === 0
        || ev.index === 1
        || ev.index === 2);
      st.branch = "tabChanging";
    } else if (ev.type === "updateCurInfo"
        || ev.type === "post32_2"
        || ev.type === "updateLevel") {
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
    } else if (ev.type === "clickReceive") {
      if (!st.boundReceive) {
        st.action = "none";
        st.branch = "clickReceiveUnbound";
        continue;
      }
      if (!E.isQQpf) {
        tip127();
      } else if (!E.qqGiftInfo) {
        tip127();
      } else if (st.curIndex === 0) {
        if (E.qqGiftInfo.ifRegisterGift == 0)
          send("send_32_8");
        else st.action = "none";
      } else if (st.curIndex === 2) {
        if (E.qqGiftInfo.isActiveGift == 0)
          send("send_32_10");
        else st.action = "none";
      } else {
        // 成长/其余页静默 noop
        st.action = "none";
      }
      st.branch = "clickReceive";
    } else if (ev.type === "clickGift") {
      const entry
        = st.otherData[ev.index ?? 0];
      if (!entry || !entry[0]) {
        throwAt("data[0].day");
        st.branch = "clickGiftThrow";
        continue;
      }
      // onTouch 无守卫照样发
      send("send_32_9");
      st.branch = "clickGift";
    } else if (ev.type === "close") {
      st.boundClose = false;
      st.boundReceive = false;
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
    "noviceList", "closeBtn",
    "receiveBtn", "noviceGrp",
    "otherScroller", "receiveImg",
    "redPoint", "noviceTitleImg"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function qqLobbyListItemsFor(data) {
  return (info) => {
    if (!data) return null;
    if (info.id === "tabBar")
      return (data.tabData ?? [])
        .map((d) => ({ data: d }));
    if (info.id === "otherList")
      return (data.otherData ?? [])
        .map((d) => ({ data: d }));
    if (info.id === "noviceList")
      return Array.isArray(data.noviceData)
        ? data.noviceData
            .map((d) => ({ data: d }))
        : null;
    if (info.id === "rewards") {
      const path = String(info.path ?? "");
      const m = [...path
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

export function qqLobbySkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: 主窗
// 部件记显隐/绑钮/标题源,
// Tab 项记 label/红点, 成长
// 行记 curDay/钮态/已领图/
// 红点; 静态图按 resIndex
// 核 source 命中 (含三皮肤
// 闭包图)。
export function applyQqLobbySkinData(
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
      "noviceGrp", "otherScroller",
      "receiveImg", "redPoint",
      "noviceTitleImg"])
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
  set(win("noviceList"), {
    items: Array.isArray(data.noviceData)
      ? data.noviceData.length : null,
    curIndex: data.curIndex });
  vis("noviceGrp", data.noviceGrpVisible);
  vis("otherScroller",
    data.otherScrollerVisible);
  vis("receiveBtn", data.receiveBtnVisible,
    { currentState: data.receiveBtnState,
      bound: data.boundReceive });
  vis("receiveImg", data.receiveImgVisible);
  vis("redPoint", data.redPointVisible);
  set(win("noviceTitleImg"), {
    source: data.noviceTitleSource });
  if (win("noviceTitleImg"))
    win("noviceTitleImg").source
      = data.noviceTitleSource;
  set(win("closeBtn"), {
    bound: data.boundClose,
    action: data.action });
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
