// 活动通用提示窗 ActivityCommonViewSkin
// 四宿主 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百一十一步,
// tips/common 系统第三十步):
// 旧 main.min.js 四个 gIRYTi 子类
// 共用 ActivityCommonViewSkin
// (皮肤只标 width=470 无 height,
// dragDropUI=UIViewFrame
// ViewBgWin5Skin 473x346 背景框
// 比皮肤宽 3 + strLab 394x180
// size21 居中 verticalCenter-12
// horizontalCenter-1 lineSpacing7 +
// closeBtn「知道了」x181 y286
// 109x44 内联 tips_btn 底图,
// label 静态代码从不赋值):
// - ActivityCommonView 活动说明
// - ActivityWarTipsView 战令未开
// - BagWareHouseTipsView 仓库特权
// - ActivityDefendTipsView 驻守任务
// 四者注册层 yCIt.CtcxUT,
// setPostData OPENVIEW_CENTER。
// 核旧全类怪癖:
// - initUI 四者同构: dragDropUI
//   .setParent(this)+setTitle
//   (language_System61「提示」);
//   dragDropUI 缺失时 setParent
//   先抛, 标题不达。
// - ActivityCommonView: _actID
//   初值 -1; open(e0) e0 真才
//   _actID=e0 (0/假不重置),
//   _actID!=-1 才查
//   getActivityConfigById,
//   配置真才 strLab.textFlow=
//   qYVI(description)。无参重开
//   残留 _actID 会重查重赋旧活动
//   说明; 配置缺行文案残留。
//   全文件无开窗调用方 (仅定义+
//   注册), 疑似死代码/服务端驱动
//   未核清。
// - ActivityWarTipsView:
//   open(openday) 真才文案
//   language_War_Text21「开服第
//   %s天才开启该任务，请耐心
//   等待。」填 openday; 0/假
//   文案残留。调用方战令条目
//   state0 有 buttonUI 且
//   sectionOpenDay<openday 时
//   开窗传 openday。
// - BagWareHouseTipsView:
//   open(tips) 真才 textFlow=
//   qYVI(tips) 原样; 假残留。
//   调用方背包仓库钮: 仓库
//   openprivilegewith 特权未开
//   且 WarehouseConfig.tips 真
//   才开窗传 tips, 特权已开
//   直接开 WarehouseWin。
// - ActivityDefendTipsView:
//   open(times) 真才文案
//   language_Tips93 驻守模板
//   %s 填当前地图 Scenes[mapID]
//   .scencename (图缺失照拼
//   "undefined") 与
//   getFormatBySecond(times,
//   TIME_FORMAT_19)=floor(秒/60)
//   分钟数 (余秒丢弃); 0/假
//   残留。与 CommonViewSkin 的
//   GoToMapTipsView 同模板同算法
//   异皮肤异宿主, 逻辑重复一份。
//   调用方驻守任务确认: 先发
//   TimerEvent、关自身与
//   ActivityCopiesWin, 再开本窗
//   传 e.times。
// - open 末尾四者都 vKruVZ 绑
//   closeBtn onClick (假对象只
//   console.error 不抛, 本层计数
//   bindErrors); 要赋文案且
//   strLab 缺失时先抛、绑钮不达,
//   不赋文案时缺失不抛照绑。
// - 点 closeBtn「知道了」四者
//   都 mAYZL.close(this) 只关窗
//   不发包不跳转; 未绑上点击
//   不达 onClick。
// - close(...args) 四者同构:
//   super.close(args) 参数数组
//   整包传不展开 + $onClose +
//   dragDropUI.destroy() 并置
//   null + fEHj 解绑 closeBtn
//   (守卫, 缺失静默)。二次
//   close 时 dragDropUI 已 null,
//   destroy 先抛、解绑不达
//   (super/$onClose 已执行)。
// 无外链/第三方上报/支付/二维码。
// 未核清: gIRYTi 基类 open/close
// 内部/UIViewFrame.setTitle 内部/
// ActivityCommonView 开窗方/
// getActivityConfigById 配置来源/
// qYVI 富文本解析细节。
import { resolveSource }
  from "./exml.mjs";

export const ACTIVITY_COMMON_SKIN = {
  name: "ActivityCommonViewSkin",
  width: 470, height: null };
export const ACTIVITY_COMMON_TITLE
  = "提示";
export const ACTIVITY_COMMON_BTN_LABEL
  = "知道了";
export const ACTIVITY_COMMON_HOSTS = {
  actcommon: "ActivityCommonView",
  war: "ActivityWarTipsView",
  bagwh: "BagWareHouseTipsView",
  defend: "ActivityDefendTipsView",
};
export const ACTIVITY_COMMON_WAR21
  = "开服第%s天才开启该任务，"
  + "请耐心等待。";
export const ACTIVITY_COMMON_TIPS93
  = "本次任务：在|C:0xff7700&T:%s|驻守"
  + "|C:0x28ee01&T:%s|分钟\n"
  + "|C:0xe50000&T:注意：驻守期间"
  + "离开地图、离线、角色死亡则任务"
  + "失败。完成任务后自动回到安全区。|";

// zlkp.replace: 顺序逐个 %s 替换,
// undefined 照拼 "undefined"。
export function activityCommonReplace(
    tpl, ...args) {
  let out = tpl;
  for (const a of args)
    out = out.replace("%s", a + "");
  return out;
}

// DateUtils TIME_FORMAT_19:
// floor(毫秒/MS_PER_MINUTE),
// 入参为秒。
export function activityCommonMinutes(
    seconds) {
  return Math.floor(
    (seconds * 1000) / 60000) + "";
}

export function activityCommonPlain(raw) {
  return raw == null ? null
    : String(raw).replace(
      /\|C:[^&]*&T:([^|]*)\|/g, "$1");
}

// 主状态机: host 选宿主类,
// events 喂 init/open/click/close,
// hosts 覆盖部件存在性,
// prev 承接残留 (文案/_actID)。
export function activityCommonSkinData({
  host = "actcommon", events = [],
  hosts = {}, prev = null,
} = {}) {
  const part = {
    dragDropUI: true, strLab: true,
    closeBtn: true, ...hosts };
  const st = prev ? { ...prev } : {
    skinName: ACTIVITY_COMMON_SKIN.name,
    host,
    className:
      ACTIVITY_COMMON_HOSTS[host] ?? null,
    branch: "empty",
    title: null,
    titleAssigned: false,
    btnLabel: ACTIVITY_COMMON_BTN_LABEL,
    btnLabelAssigned: false,
    raw: null,
    text: null,
    textAssigned: false,
    actID: -1,
    configLookups: 0,
    configFound: false,
    opened: false,
    openCount: 0,
    boundClose: false,
    bindCount: 0,
    bindErrors: 0,
    unbindCount: 0,
    closed: false,
    closeCount: 0,
    superCloseArgWasArray: false,
    dragDestroyed: 0,
    dragNull: false,
    action: "none",
    assigned: [],
    threw: false,
    throwStage: null,
    pendingSegments: [] };
  st.host = host;
  st.className
    = ACTIVITY_COMMON_HOSTS[host] ?? null;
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
  const setText = (raw) => {
    if (!part.strLab) {
      st.threw = true;
      st.throwStage = "strLab.textFlow";
      return false;
    }
    st.raw = raw;
    st.text = activityCommonPlain(raw);
    st.textAssigned = true;
    mark("strLab");
    return true;
  };
  const bindClose = () => {
    if (!part.closeBtn) {
      st.bindErrors++;
      pend("closeBtnBindError");
    } else {
      st.bindCount++;
      st.boundClose = true;
      mark("closeBtn");
    }
  };
  const doClose = () => {
    st.superCloseArgWasArray = true;
    st.closeCount++;
    st.closed = true;
    st.opened = false;
    if (st.dragNull) {
      // 二次 close: dragDropUI 已
      // null, destroy 抛, 解绑不达
      st.threw = true;
      st.throwStage
        = "dragDropUI.destroy";
      return;
    }
    st.dragDestroyed++;
    st.dragNull = true;
    if (part.closeBtn) {
      st.unbindCount++;
      st.boundClose = false;
    }
  };

  for (const ev of events) {
    if (ev.type === "init") {
      if (!part.dragDropUI) {
        st.threw = true;
        st.throwStage
          = "dragDropUI.setParent";
        st.branch = "init";
        continue;
      }
      st.title = ACTIVITY_COMMON_TITLE;
      st.titleAssigned = true;
      mark("dragDropUI");
      st.branch = "init";
    } else if (ev.type === "open") {
      st.openCount++;
      let ok = true;
      if (host === "actcommon") {
        if (ev.arg) st.actID = ev.arg;
        if (st.actID !== -1) {
          st.configLookups++;
          const cfg = ev.config ?? null;
          st.configFound = !!cfg;
          if (cfg) ok = setText(
            cfg.description);
        }
        // arg 假且 _actID=-1: 不查
        // 不赋; 残留 _actID 重查
      } else if (host === "war") {
        if (ev.arg) ok = setText(
          activityCommonReplace(
            ACTIVITY_COMMON_WAR21,
            ev.arg));
      } else if (host === "bagwh") {
        if (ev.arg) ok = setText(ev.arg);
      } else if (host === "defend") {
        if (ev.arg) ok = setText(
          activityCommonReplace(
            ACTIVITY_COMMON_TIPS93,
            ev.sceneName,
            activityCommonMinutes(
              ev.arg)));
      }
      if (!ok) {
        st.branch = "open";
        continue;
      }
      bindClose();
      st.opened = true;
      st.closed = false;
      st.branch = "open";
    } else if (ev.type === "click") {
      if (ev.target !== "closeBtn") {
        st.action = "none";
        st.branch = "clickOther";
        continue;
      }
      if (!st.boundClose) {
        st.action = "none";
        st.branch = "clickUnbound";
        continue;
      }
      st.action = "close";
      doClose();
      st.branch = "clickClose";
    } else if (ev.type === "close") {
      st.action = "close";
      doClose();
      st.branch = "close";
    } else {
      pend("unknownEvent");
      st.branch = "unknownEvent";
    }
  }

  const want = ["dragDropUI", "strLab",
    "closeBtn"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function activityCommonListItemsFor(
    data) {
  // 皮肤无 List/TabBar
  return () => null;
}

export function activityCommonSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// dragDropUI 框内 txt_name 赋标题
// (展开后才有), strLab 赋纯文本
// (富文本原文记 runtimeData),
// closeBtn 记静态 label/绑定/行动。
// 静态图 chat_bg_tc1_2_png/
// btn_guanbi3/4/tips_btn 按
// resIndex 核 source 命中。
export function applyActivityCommonSkinData(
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
  for (const id of ["dragDropUI",
      "strLab", "closeBtn"])
    if (!byId(id))
      stats.hostMissing.push(id);
  const drag = byId("dragDropUI");
  if (drag) drag.runtimeData = {
    ...(drag.runtimeData ?? {}),
    title: data.title,
    titleAssigned: data.titleAssigned,
    dragNull: data.dragNull,
    host: data.host };
  const titleLab = byId("txt_name");
  if (titleLab && data.titleAssigned) {
    if (titleLab.label)
      titleLab.label = { ...titleLab.label,
        text: data.title };
    titleLab.runtimeData = {
      ...(titleLab.runtimeData ?? {}),
      text: data.title };
  }
  const lab = byId("strLab");
  if (lab && data.textAssigned) {
    if (lab.label)
      lab.label = { ...lab.label,
        text: data.text };
    lab.runtimeData = {
      ...(lab.runtimeData ?? {}),
      text: data.text,
      raw: data.raw,
      host: data.host,
      actID: data.actID };
  }
  const btn = byId("closeBtn");
  if (btn) btn.runtimeData = {
    ...(btn.runtimeData ?? {}),
    label: data.btnLabel,
    labelAssigned: data.btnLabelAssigned,
    bound: data.boundClose,
    bindCount: data.bindCount,
    action: data.action };
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source
        ?? item.source;
      if (item.tag !== "Image"
          || !source) continue;
      const resolved = resolveSource(
        resIndex, source);
      if (resolved) stats.sourceHit++;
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
  for (const item of list.items) {
    const parentPath
      = parentPathOf(item.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent
        ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
