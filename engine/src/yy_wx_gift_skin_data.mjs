// YY 微信红包子窗
// YYWxGiftWinSkin 单宿主
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百一十三步,
// tips/common 系统第三十二步):
// 旧 main.min.js
// app.YYWxGiftWin (gIRYTi 子类,
// 皮肤 1027x690: dragDropUI
// apay_bg2_png + WX_bt 标题图
// horizontalCenter4.5 top61 +
// closeBtn 61x57 x931 y56
// 内联 apay_x2 + Group 868x545
// verticalCenter39.5 内
// wx_bg_png scale9Grid60,60,12,12
// + cdKeyText EditableText
// w399 prompt<请输入激活码>
// textAlign center +
// btnGetAward 137x56 内联
// fl_jhm_btn_1 + itemData
// ItemBase ItemBaseSkin
// x726 y419)。
// 入口 YYPlayFunConfig id3
// icon_wxhb view 本窗 (上一步
// YYPlatformFuLiWin 子钮);
// YYwxBtn 以 getActivityInfo
// (10027) 决定子钮去留。
// 真实配置 (config.xml):
// ActivitiesConf[10027]
// ActivityType10014 isClosed1
// Level1 Duration-1 TimeType5;
// Activity10014Config[10027]
// NormalRewards[{id492,type0,
// count1}] cdktype1015
// OpenDays1; 492 为微信礼包
// (icon13311, desc 述关注
// 公众号领激活码)。
// 核旧全类怪癖:
// - initUI: super 后只绑
//   closeBtn/btnGetAward 两钮
//   TOUCH_TAP onClick; 不绑
//   post_26_80, updateCode
//   无任何调用方 (死代码,
//   见下)。部件缺失绑钮抛。
// - open(...args): 参数全忽略;
//   先 cdKeyText.text=""
//   (部件缺失先抛, 配置不查),
//   再 getActivityConfigById
//   (10027): 配置真才
//   itemData.data=
//   NormalRewards[0]; 配置缺
//   itemData 残留旧奖励不清空;
//   NormalRewards 缺失时
//   [0] 对 undefined 抛,
//   空数组赋 undefined。
//   不查 isClosed (真实
//   isClosed=1 照样赋值),
//   不查活动 info/等级。
// - onClick closeBtn:
//   mAYZL.close(this) 只透出。
// - onClick btnGetAward:
//   cdKeyText.text.trim()=="" 
//   静默 return (无提示,
//   不像其它窗弹请输入码);
//   否则 send_26_63(原文)
//   发未 trim 的整串
//   (writeString), 无长度
//   下限 (同协议其它窗有
//   length<5 拦截, 本窗无),
//   不禁用钮/不防重复点击,
//   不清输入框。激活码兑换
//   只透出 send26_63 段,
//   不真发送。
// - updateCode 死代码:
//   initUI 未 HFTK post_26_80,
//   全类无调用; 且其读的
//   edHC.codeState 在旧代码
//   中只有读、无任何赋值点,
//   恒 undefined,
//   language_Wlelfare_Text4
//   [undefined] 为 undefined
//   必走「未知错误」支。
//   真正回包提示在协议层
//   post_26_80 自身: readByte
//   i, i==0 播 payResultMC
//   (2, 屏中心), 再按
//   Text4[i] 弹提示返 i;
//   Text4[7..10] 为空串
//   (假值) 同样落「未知错误」,
//   0 成功/1 已使用/2 不存在
//   /3 同类型/4 SQL错误
//   /5 未到时间/6 过期
//   /11 HTTP错误/12 非本平台
//   /13 同类型激活码。
// - close(...args): super
//   close + $onClose + 解绑
//   两钮; open 不重绑
//   (重绑靠 initUI, 基类
//   何时再调 initUI 未核清)。
// 无外链自动打开/第三方上报/
// 支付/二维码; 微信公众号
// 引导只在物品 desc 文案,
// 本窗不打开外链。
// 未核清: gIRYTi 基类
// initUI/open/close 调用序/
// ItemBase data setter 内部/
// EditableText prompt 渲染/
// payResultMC 内部。
import { resolveSource }
  from "./exml.mjs";

export const YY_WX_GIFT_SKIN = {
  name: "YYWxGiftWinSkin",
  width: 1027, height: 690 };
export const YY_WX_GIFT_CLASS
  = "YYWxGiftWin";
export const YY_WX_GIFT_ACTIVITY = {
  id: 10027, activityType: 10014,
  isClosed: 1, level: 1,
  duration: -1, timeType: 5,
  cdktype: 1015, openDays: 1,
  normalRewards: [
    { id: 492, type: 0, count: 1 }] };
// language_Wlelfare_Text4 原表
// (7..10 空串照录)
export const YY_WX_CODE_TEXTS = [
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
  "|C:0xff7700&T:已使用过同类型激活码|"];

// post_26_80/updateCode 共用
// 提示选择: Text4[i] 真取之,
// 否则「未知错误」(空串/
// 越界/undefined 均落此支)。
export function yyWxCodeTip(i) {
  return YY_WX_CODE_TEXTS[i]
    ? YY_WX_CODE_TEXTS[i]
    : "未知错误";
}

// 主状态机: events 喂 initUI/
// open/input/clickClose/
// clickGet/updateCode/
// post2680/close, env 注入
// activityConfig/codeState,
// hosts 覆盖部件存在性,
// prev 承接残留 (输入文本/
// itemData 旧奖励/绑钮态)。
export function yyWxGiftSkinData({
  events = [], hosts = {},
  prev = null, env = {},
} = {}) {
  const part = {
    closeBtn: true,
    btnGetAward: true,
    cdKeyText: true,
    itemData: true, ...hosts };
  const E = {
    activityConfig: {
      Id: YY_WX_GIFT_ACTIVITY.id,
      NormalRewards:
        YY_WX_GIFT_ACTIVITY
          .normalRewards,
      cdktype:
        YY_WX_GIFT_ACTIVITY.cdktype,
      OpenDays:
        YY_WX_GIFT_ACTIVITY.openDays },
    codeState: undefined,
    ...env };
  const st = prev ? { ...prev } : {
    skinName: YY_WX_GIFT_SKIN.name,
    className: YY_WX_GIFT_CLASS,
    branch: "empty",
    boundClose: false,
    boundGet: false,
    cdKeyText: "",
    itemData: null,
    itemAssigned: false,
    sendCount: 0,
    lastSent: null,
    tip: null,
    payResult: false,
    action: "none",
    assigned: [],
    threw: false,
    throwStage: null,
    pendingSegments: [] };
  st.assigned = [...(prev?.assigned ?? [])];
  st.pendingSegments
    = [...(prev?.pendingSegments ?? [])];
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

  for (const ev of events) {
    if (ev.type === "initUI") {
      if (!part.closeBtn) {
        throwAt("closeBtn.bind");
        st.branch = "initUIThrow";
        continue;
      }
      st.boundClose = true;
      mark("closeBtn");
      if (!part.btnGetAward) {
        throwAt("btnGetAward.bind");
        st.branch = "initUIThrow";
        continue;
      }
      st.boundGet = true;
      mark("btnGetAward");
      st.branch = "initUI";
    } else if (ev.type === "open") {
      if (!part.cdKeyText) {
        throwAt("cdKeyText.text");
        st.branch = "openThrow";
        continue;
      }
      st.cdKeyText = "";
      mark("cdKeyText");
      const n = E.activityConfig;
      if (n) {
        if (n.NormalRewards == null) {
          throwAt("NormalRewards[0]");
          st.branch = "openThrow";
          continue;
        }
        if (!part.itemData) {
          throwAt("itemData.data");
          st.branch = "openThrow";
          continue;
        }
        st.itemData
          = n.NormalRewards[0] ?? null;
        st.itemAssigned = true;
        mark("itemData");
      }
      st.branch = "open";
    } else if (ev.type === "input") {
      st.cdKeyText = ev.value ?? "";
      st.branch = "input";
    } else if (ev.type === "clickClose") {
      if (!st.boundClose) {
        st.action = "none";
        st.branch = "clickCloseUnbound";
        continue;
      }
      st.action = "closeSelf";
      pend("closeView:self");
      st.branch = "clickClose";
    } else if (ev.type === "clickGet") {
      if (!st.boundGet) {
        st.action = "none";
        st.branch = "clickGetUnbound";
        continue;
      }
      if (!part.cdKeyText) {
        throwAt("cdKeyText.text.trim");
        st.branch = "clickGetThrow";
        continue;
      }
      if ("" == st.cdKeyText.trim()) {
        st.action = "silentReturn";
        st.branch = "clickGetEmpty";
        continue;
      }
      st.sendCount++;
      st.lastSent = st.cdKeyText;
      st.action = "send26_63";
      pend("send26_63");
      st.branch = "clickGet";
    } else if (ev.type === "updateCode") {
      // 死代码路: codeState 恒
      // undefined (env 可注入
      // 假设值核分支)
      st.tip = yyWxCodeTip(E.codeState);
      pend("tip");
      st.action = "tip";
      st.branch = "updateCode";
    } else if (ev.type === "post2680") {
      const i = ev.code;
      st.payResult = !i;
      if (!i) pend("payResultMC:2");
      st.tip = yyWxCodeTip(i);
      pend("tip");
      st.action = "tip";
      st.branch = "post2680";
    } else if (ev.type === "close") {
      st.boundClose = false;
      st.boundGet = false;
      st.action = "close";
      st.branch = "close";
    } else {
      pend("unknownEvent");
      st.branch = "unknownEvent";
    }
  }

  const want = ["closeBtn",
    "btnGetAward", "cdKeyText",
    "itemData"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function yyWxGiftListItemsFor(
    data) {
  // 皮肤无 List/TabBar
  return () => null;
}

export function yyWxGiftSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// cdKeyText 记文本/prompt,
// itemData 记奖励 data,
// 两钮记绑钮态; 静态图按
// resIndex 核 source 命中
// (含 ItemBaseSkin 闭包图)。
export function applyYyWxGiftSkinData(
    list, data,
    { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    pendingSegments:
      data.pendingSegments ?? [],
  };
  const byId = (id) => list.items
    .find((i) => i.id === id) ?? null;
  for (const id of ["closeBtn",
      "btnGetAward", "cdKeyText",
      "itemData"])
    if (!byId(id))
      stats.hostMissing.push(id);
  const txt = byId("cdKeyText");
  if (txt) txt.runtimeData = {
    ...(txt.runtimeData ?? {}),
    text: data.cdKeyText,
    prompt: "<请输入激活码>" };
  const item = byId("itemData");
  if (item) item.runtimeData = {
    ...(item.runtimeData ?? {}),
    data: data.itemData,
    assigned: data.itemAssigned };
  const close = byId("closeBtn");
  if (close) close.runtimeData = {
    ...(close.runtimeData ?? {}),
    bound: data.boundClose };
  const get = byId("btnGetAward");
  if (get) get.runtimeData = {
    ...(get.runtimeData ?? {}),
    bound: data.boundGet,
    sendCount: data.sendCount,
    lastSent: data.lastSent,
    tip: data.tip,
    action: data.action };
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
