// 通用确认窗 CommonViewSkin 三宿主
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百零九步,
// tips/common 系统第二十八步):
// 旧 main.min.js 三个 gIRYTi 子类
// 共用 CommonViewSkin 426x301
// (dragDropUI=UIViewFrame
// ViewBgWin6Skin 背景框 +
// strLab 380x172 size21 左对齐 +
// btnCofim「确定」x70 +
// btnClose「取消」x260, 两钮
// bottom 约 19, 109x44,
// 内联 tips_btn 底图):
// - GoToMapTipsView 驻守任务提示
// - JumpTipsView 跳转提示
// - UseItemConfirmView 用物确认
// 三者注册层 yCIt.CtcxUT,
// setPostData OPENVIEW_CENTER。
// 核旧全类怪癖:
// - initUI 三者都 dragDropUI
//   .setParent(this)+setTitle
//   (language_System61「提示」);
//   Jump/UseItem 另 strLab
//   .textAlign="center" (皮肤默认
//   left, GoToMap 不改);
//   Jump 另 btnClose.label=
//   language_Common_216
//   「前往查看」——取消位按钮
//   实际是主行动钮 (见下)。
//   dragDropUI 缺失时 setParent
//   先抛, 后面的对齐/改名不达。
// - GoToMap open(e0): e0 真才赋值,
//   文案 language_Tips93 驻守模板
//   %s 填当前地图 Scenes[mapID]
//   .scencename (图缺失 a=undefined
//   照拼 "undefined") 与
//   getFormatBySecond(e0,
//   TIME_FORMAT_19)=floor(秒/60)
//   分钟数 (余秒丢弃); e0 假
//   (含 0) 文案残留。无开窗调用方
//   (全文件仅定义+注册, 疑似
//   死代码/服务端驱动未核清)。
//   点 btnCofim「确定」是空
//   case: 不关窗不发包纯 noop;
//   点 btnClose「取消」才关窗。
// - Jump open(e0,e1,e2): e0 真才
//   strLab.textFlow=e0, 假残留;
//   JumpApp=e1/JumpData=e2
//   无条件赋值 (传 undefined
//   也覆盖旧值)。点 btnClose
//   「前往查看」先 open(JumpApp,
//   JumpData) 再 close(this);
//   点 btnCofim「确定」只关窗。
//   调用方: 特权智能回收开启
//   (language_Common_217,
//   "app.SetUpView",[6]) 与
//   系统提示 case16 同目标。
// - UseItem open(e0): e0 真才
//   itemData=StdItems[e0],
//   itemData 真才文案
//   language_Common_232
//   「是否确认使用%s」填 name;
//   e0 假 itemData 与文案双残留
//   (重开无参点确定会用旧物),
//   StdItems 缺行 itemData=
//   undefined 文案残留但确定
//   不再用物。点 btnCofim:
//   itemData 真且背包
//   getItemById(itemData.id)
//   有件才 useItem(series,
//   wItemId), 无件静默; 无论
//   用没用都 close。btnClose
//   「取消」只关窗。调用方:
//   Boss 宝箱 btnUse, 开窗前
//   已查背包有件、无件走
//   language_War_Text20 提示
//   不开窗。
// - open 末尾三者都 vKruVZ 绑
//   btnClose/btnCofim onClick
//   (假对象只 console.error
//   不抛, 本层计数 bindErrors);
//   strLab 缺失且要赋文案时
//   先抛、绑钮不达。
// - close(...args) 三者同构:
//   super.close(args) 参数数组
//   整包传不展开 + $onClose +
//   dragDropUI.destroy() 并置
//   null + fEHj 解绑两钮
//   (守卫, 缺失静默)。二次
//   close 时 dragDropUI 已 null,
//   destroy 先抛、解绑不达
//   (super/$onClose 已执行)。
// 无第三方上报/外链/支付。
// 未核清: gIRYTi 基类 open/close
// 内部/UIViewFrame.setTitle
// 内部/GoToMap 开窗方/
// qYVI 富文本解析细节。
import { resolveSource }
  from "./exml.mjs";

export const COMMON_VIEW_SKIN = {
  name: "CommonViewSkin",
  width: 426, height: 301 };
export const COMMON_VIEW_TITLE = "提示";
export const COMMON_VIEW_COFIM_LABEL
  = "确定";
export const COMMON_VIEW_CLOSE_LABEL
  = "取消";
export const COMMON_VIEW_JUMP_LABEL
  = "前往查看";
export const COMMON_VIEW_HOSTS = {
  gotomap: "GoToMapTipsView",
  jump: "JumpTipsView",
  useitem: "UseItemConfirmView",
};
export const COMMON_VIEW_TIPS93
  = "本次任务：在|C:0xff7700&T:%s|驻守"
  + "|C:0x28ee01&T:%s|分钟\n"
  + "|C:0xe50000&T:注意：驻守期间"
  + "离开地图、离线、角色死亡则任务"
  + "失败。完成任务后自动回到安全区。|";
export const COMMON_VIEW_COMMON217
  = "|C:0xe5ddcf&T:已开启特权：智能回收\n"
  + "装备包裹满时可以自动一键回收\n"
  + "在【设置-回收】中可以设定|";
export const COMMON_VIEW_COMMON232
  = "是否确认使用%s";

// zlkp.replace: 顺序逐个 %s 替换,
// undefined 照拼 "undefined"。
export function commonViewReplace(
    tpl, ...args) {
  let out = tpl;
  for (const a of args)
    out = out.replace("%s", a + "");
  return out;
}

// DateUtils TIME_FORMAT_19:
// floor(毫秒/MS_PER_MINUTE),
// 入参为秒。
export function commonViewMinutes(
    seconds) {
  return Math.floor(
    (seconds * 1000) / 60000) + "";
}

export function commonViewPlain(raw) {
  return raw == null ? null
    : String(raw).replace(
      /\|C:[^&]*&T:([^|]*)\|/g, "$1");
}

// 主状态机: host 选宿主类,
// events 喂 init/open/click/close,
// hosts 覆盖部件存在性,
// prev 承接残留 (文案/itemData)。
export function commonViewSkinData({
  host = "jump", events = [],
  hosts = {}, prev = null,
} = {}) {
  const part = {
    dragDropUI: true, strLab: true,
    btnClose: true, btnCofim: true,
    ...hosts };
  const st = prev ? { ...prev } : {
    skinName: COMMON_VIEW_SKIN.name,
    host,
    className:
      COMMON_VIEW_HOSTS[host] ?? null,
    branch: "empty",
    title: null,
    titleAssigned: false,
    strAlign: "left",
    btnCofimLabel:
      COMMON_VIEW_COFIM_LABEL,
    btnCloseLabel:
      COMMON_VIEW_CLOSE_LABEL,
    closeLabelAssigned: false,
    raw: null,
    text: null,
    textAssigned: false,
    opened: false,
    openCount: 0,
    boundClose: false,
    boundCofim: false,
    bindCloseCount: 0,
    bindCofimCount: 0,
    bindErrors: 0,
    unbindCloseCount: 0,
    unbindCofimCount: 0,
    closed: false,
    closeCount: 0,
    superCloseArgWasArray: false,
    dragDestroyed: 0,
    dragNull: false,
    jumpApp: null,
    jumpData: null,
    itemId: null,
    itemName: null,
    itemDataPresent: false,
    action: "none",
    jumpTarget: null,
    jumpArgs: null,
    usedSeries: null,
    usedWItemId: null,
    assigned: [],
    threw: false,
    throwStage: null,
    pendingSegments: [] };
  st.host = host;
  st.className
    = COMMON_VIEW_HOSTS[host] ?? null;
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
    st.text = commonViewPlain(raw);
    st.textAssigned = true;
    mark("strLab");
    return true;
  };
  const bindBoth = () => {
    if (!part.btnClose) {
      st.bindErrors++;
      pend("btnCloseBindError");
    } else {
      st.bindCloseCount++;
      st.boundClose = true;
      mark("btnClose");
    }
    if (!part.btnCofim) {
      st.bindErrors++;
      pend("btnCofimBindError");
    } else {
      st.bindCofimCount++;
      st.boundCofim = true;
      mark("btnCofim");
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
    if (part.btnClose) {
      st.unbindCloseCount++;
      st.boundClose = false;
    }
    if (part.btnCofim) {
      st.unbindCofimCount++;
      st.boundCofim = false;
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
      st.title = COMMON_VIEW_TITLE;
      st.titleAssigned = true;
      mark("dragDropUI");
      if (host === "jump"
          || host === "useitem")
        st.strAlign = "center";
      if (host === "jump") {
        st.btnCloseLabel
          = COMMON_VIEW_JUMP_LABEL;
        st.closeLabelAssigned = true;
      }
      st.branch = "init";
    } else if (ev.type === "open") {
      st.openCount++;
      let ok = true;
      if (host === "gotomap") {
        if (ev.arg) {
          const raw = commonViewReplace(
            COMMON_VIEW_TIPS93,
            ev.sceneName,
            commonViewMinutes(ev.arg));
          ok = setText(raw);
        }
      } else if (host === "useitem") {
        if (ev.arg) {
          const item = ev.item ?? null;
          st.itemDataPresent = !!item;
          st.itemId = item?.id ?? null;
          st.itemName = item?.name ?? null;
          if (item) ok = setText(
            commonViewReplace(
              COMMON_VIEW_COMMON232,
              item.name));
        }
        // arg 假: itemData/文案残留
      } else {
        // jump (默认宿主)
        if (ev.arg) ok = setText(ev.arg);
        st.jumpApp = ev.arg2 ?? null;
        st.jumpData = ev.arg3 ?? null;
      }
      if (!ok) {
        st.branch = "open";
        continue;
      }
      bindBoth();
      st.opened = true;
      st.closed = false;
      st.branch = "open";
    } else if (ev.type === "click") {
      const target = ev.target;
      if (target !== "btnClose"
          && target !== "btnCofim") {
        st.action = "none";
        st.branch = "clickOther";
        continue;
      }
      if (host === "gotomap") {
        if (target === "btnCofim") {
          // 空 case: 确定键纯 noop
          st.action = "noop";
          st.branch = "clickCofimNoop";
          continue;
        }
        st.action = "close";
        doClose();
        st.branch = "clickClose";
      } else if (host === "useitem") {
        if (target === "btnCofim") {
          if (st.itemDataPresent
              && ev.bagItem) {
            st.action = "useItem";
            st.usedSeries
              = ev.bagItem.series ?? null;
            st.usedWItemId
              = ev.bagItem.wItemId ?? null;
          } else {
            st.action = st.itemDataPresent
              ? "useItemMissing"
              : "close";
          }
        } else {
          st.action = "close";
        }
        doClose();
        st.branch = target === "btnCofim"
          ? "clickCofim" : "clickClose";
      } else {
        if (target === "btnClose") {
          // 前往查看: 先开目标窗再关
          st.action = "jump";
          st.jumpTarget = st.jumpApp;
          st.jumpArgs = st.jumpData;
        } else {
          st.action = "close";
        }
        doClose();
        st.branch = target === "btnClose"
          ? "clickJump" : "clickCofim";
      }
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
    "btnClose", "btnCofim"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function commonViewListItemsFor(
    data) {
  // 皮肤无 List/TabBar
  return () => null;
}

export function commonViewSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// dragDropUI 框内 txt_name 赋标题
// (展开后才有), strLab 赋纯文本
// (富文本原文记 runtimeData),
// 两钮记 label/绑定/行动。
// 静态图 bg_tipstc2_png/
// btn_guanbi3/4/tips_btn 按
// resIndex 核 source 命中。
export function applyCommonViewSkinData(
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
      "strLab", "btnClose", "btnCofim"])
    if (!byId(id))
      stats.hostMissing.push(id);
  const drag = byId("dragDropUI");
  if (drag) drag.runtimeData = {
    ...(drag.runtimeData ?? {}),
    title: data.title,
    titleAssigned: data.titleAssigned,
    dragNull: data.dragNull };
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
      textAlign: data.strAlign,
      host: data.host };
  }
  const close = byId("btnClose");
  if (close) close.runtimeData = {
    ...(close.runtimeData ?? {}),
    label: data.btnCloseLabel,
    labelAssigned:
      data.closeLabelAssigned,
    bound: data.boundClose,
    bindCount: data.bindCloseCount,
    action: data.action };
  const cofim = byId("btnCofim");
  if (cofim) cofim.runtimeData = {
    ...(cofim.runtimeData ?? {}),
    label: data.btnCofimLabel,
    labelAssigned: false,
    bound: data.boundCofim,
    bindCount: data.bindCofimCount,
    action: data.action,
    usedSeries: data.usedSeries };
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
