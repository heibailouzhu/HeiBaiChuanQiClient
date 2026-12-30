// 通用对话框基类 CommonDialog
// (CommonDialogSkin) 1:1 界面
// 赋值层 (2026-12-31, 1:1 界面
// 重写第一百零六步, tips/common
// 系统第二十五步): 把旧
// app.CommonDialog (eui.Component
// 子类, 非窗口) 赋值规则喂
// CommonDialogSkin 426x301
// (dialogMask 900x900 alpha0.5
// common_json.dialog_mask +
// Group 内 bg bg_tipstc2_png +
// titleLabel「提示」156 居中 +
// dialogCloseBtn 60x60 内联皮肤
// btn_guanbi3/4)。皮肤无
// dialogReturnBtn, 该按钮由
// SetReturnButton 外部塞入。
// 选件理由: 上一步点名的
// common 未做面板。旧
// main.min.js 内 CommonDialog
// 无子类/无调用点 (只注册
// app.CommonDialog), mCallback/
// notClickMask/hideBtn/topBtn/
// SetReturnButton/OnAdded 均无
// 外部引用, 疑似死代码基类;
// 照录其全类规则, 不编造
// 调用方。无第三方上报/外链。
// 核旧全类怪癖:
// - title setter 存 m_Title 后
//   _UpdateTitle: titleLabel &&
//   m_Title && $stage 三者真才
//   赋 text (假标题/未上舞台
//   残留皮肤默认「提示」)。
// - hideBtn/topBtn setter 不看
//   赋值恒置 m_HideBtn/
//   m_TopBtn=true (赋 false
//   也真, 且无 getter, 置后
//   不可撤销)。
// - SetReturnButton(t): t 真
//   时旧 dialogReturnBtn 存
//   cacheReturnBtn 并隐藏
//   (再塞新按钮覆盖 cache,
//   被覆盖的旧 cache 保持
//   隐藏丢失), dialogReturnBtn
//   =t; t 假时 cache 真才
//   恢复 dialogReturnBtn=cache
//   并显形、cache=null, cache
//   假则什么都不动 (现按钮
//   残留)。
// - childrenCreated: super +
//   _UpdateTitle + dialogMask.
//   width/height=舞台宽高
//   (aTwWrO getWidth/Height,
//   dialogMask 无守卫缺失
//   抛错) + m_HideBtn 真才
//   dialogCloseBtn.visible=
//   false (无守卫, 且 hideBtn
//   在 childrenCreated 之后
//   赋值不补隐藏) + m_TopBtn
//   && parent 真才 50ms 定时
//   lEYZI.SetParent(
//   dialogReturnBtn,parent)
//   (returnBtn 可为 null)。
// - OnAdded(target): 先把静态
//   SHOW_DIALOG_LIST 里所有
//   !=this 的 dialogMask 隐藏
//   (不显形自己, 自己此前被
//   别人隐藏则保持隐藏), 再
//   push(this) (重复 OnAdded
//   重复入表), m_Target=target,
//   dialogCloseBtn/
//   dialogReturnBtn 有才绑
//   TOUCH_TAP, dialogMask 无
//   守卫绑 (缺失抛错, 此时
//   已入表/已绑前两者)。
// - OnRemoved: 从表尾逆序,
//   遇第一个非 null 且 !=this
//   的显形其 dialogMask 并
//   break, 其余 (this/null)
//   逐个 splice (this 不在
//   表尾时只显形表尾他人,
//   this 残留表中); 再解绑
//   returnBtn, 但 dialogCloseBtn
//   误写 addEventListener
//   (不解绑反重复绑, 泄漏
//   照录), 解绑 dialogMask
//   (无守卫), m_TempTimer 有
//   才 Stop。
// - _Close: mCallback 真只调
//   回调, 否则 m_Target 真才
//   mAYZL.ins().close(m_Target),
//   两者皆假什么都不做。
// - _OnClick: currentTarget 是
//   dialogReturnBtn 先 _Close
//   (不受 m_HideBtn 影响);
//   !m_HideBtn 时 switch:
//   dialogMask 且 notClickMask
//   真 break, 否则 fallthrough
//   与 dialogCloseBtn 一样
//   _Close (returnBtn 与
//   closeBtn/mask 同体时
//   可能二次 _Close)。
// 未接源显形 pending 不编造:
// 舞台宽高 (getWidth/Height)
// 由事件注入, 未给时 mask
// 保持皮肤 900x900 并记
// pendingSegments stageSize;
// SetParent/Timer/mAYZL.close
// 只记意图不复刻。未核清:
// aTwWrO/lEYZI/mAYZL 内部,
// dialog_mask 图集帧缺失
// (check 工具报 MISSING)。
import { resolveSource }
  from "./exml.mjs";

export const COMMON_DIALOG_TITLE
  = "提示";
export const COMMON_DIALOG_MASK_W
  = 900;
export const COMMON_DIALOG_MASK_H
  = 900;
export const COMMON_DIALOG_TOP_MS
  = 50;

// _OnClick/_Close 意图:
// which 为 currentTarget 身份,
// sameAs 为 returnBtn 与
// closeBtn/mask 同体标记。
export function commonDialogClickIntent({
  which, hideBtn = false,
  notClickMask = false,
  hasReturnBtn = false,
  hasCallback = false,
  hasTarget = false,
  sameAs = null,
} = {}) {
  let closes = 0;
  const isReturn = hasReturnBtn
    && which === "dialogReturnBtn";
  if (isReturn) closes++;
  if (!hideBtn) {
    const eff = isReturn && sameAs
      ? sameAs : which;
    if (eff === "dialogMask") {
      if (!notClickMask) closes++;
    } else if (eff
        === "dialogCloseBtn") {
      closes++;
    }
  }
  return {
    closes,
    kind: closes === 0 ? "none"
      : hasCallback ? "callback"
      : hasTarget ? "closeTarget"
      : "noop",
    reproduced: false };
}

// SetReturnButton 纯规则:
// btn 为按钮标识或假值。
export function commonDialogSetReturn(
    state, btn) {
  const out = { ...state,
    hiddenBtn: null, shownBtn: null };
  if (btn) {
    if (out.dialogReturnBtn) {
      out.cacheReturnBtn
        = out.dialogReturnBtn;
      out.hiddenBtn
        = out.dialogReturnBtn;
    }
    out.dialogReturnBtn = btn;
  } else if (out.cacheReturnBtn) {
    out.dialogReturnBtn
      = out.cacheReturnBtn;
    out.shownBtn = out.cacheReturnBtn;
    out.cacheReturnBtn = null;
  }
  return out;
}

// OnAdded 对静态表的规则:
// list 为 [{id,maskVisible}],
// 他人 mask 隐藏, 自己原样
// 入表 (可重复)。
export function commonDialogOnAdded(
    list, selfId,
    selfMaskVisible = true) {
  const next = list.map((e) => e
    && e.id !== selfId
    ? { ...e, maskVisible: false }
    : e);
  // 自己 mask 不显形: 此前被
  // 别人隐藏则保持隐藏入表
  next.push({ id: selfId,
    maskVisible: selfMaskVisible });
  return next;
}

// OnRemoved 对静态表的规则:
// 逆序 splice this/null,
// 遇他人显形其 mask 并停。
export function commonDialogOnRemoved(
    list, selfId) {
  const next = [...list];
  let restoredId = null;
  const removed = [];
  for (let t = next.length - 1;
      t >= 0; --t) {
    const e = next[t];
    if (e != null && e.id !== selfId) {
      next[t] = { ...e,
        maskVisible: true };
      restoredId = e.id;
      break;
    }
    removed.push(e ? e.id : null);
    next.splice(t, 1);
  }
  return { list: next, restoredId,
    removed };
}

// 主状态机: events 顺序照录
// 旧调用时序; 无 events 为
// 未赋值空态 (皮肤默认)。
// 事件: setTitle{value,stage}
// /setHideBtn{value}
// /setTopBtn{value}
// /setReturnButton{btn}
// /childrenCreated{stageWidth,
// stageHeight,parentPresent,
// stage} /onAdded{target}
// /onRemoved /click{which}。
// hosts 覆盖皮肤部件存在性
// (缺省按 CommonDialogSkin:
// 无 dialogReturnBtn)。
export function commonDialogSkinData({
  events = [],
  hosts = {},
  selfId = "self",
  seedList = [],
  prev = null,
} = {}) {
  const host = {
    titleLabel: true,
    dialogMask: true,
    dialogCloseBtn: true,
    dialogReturnBtn: false,
    ...hosts };
  const st = prev ? { ...prev } : {
    mTitle: null,
    titleText: COMMON_DIALOG_TITLE,
    titleAssigned: false,
    mHideBtn: false,
    mTopBtn: false,
    maskWidth: COMMON_DIALOG_MASK_W,
    maskHeight: COMMON_DIALOG_MASK_H,
    maskSizeAssigned: false,
    maskVisible: true,
    closeVisible: true,
    dialogReturnBtn: null,
    cacheReturnBtn: null,
    returnVisible: true,
    topTimerScheduled: false,
    topTimerStopped: false,
    boundClose: false,
    closeBindCount: 0,
    boundReturn: false,
    boundMask: false,
    target: null,
    dialogList: [...seedList],
    branch: "empty",
    threw: false,
    throwStage: null,
    lastClick: null,
    pendingSegments: [] };
  if (prev) {
    st.dialogList = [...prev.dialogList];
    st.pendingSegments
      = [...prev.pendingSegments];
  }
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const updateTitle = (stage) => {
    if (host.titleLabel && st.mTitle
        && stage) {
      st.titleText = st.mTitle;
      st.titleAssigned = true;
    }
  };

  for (const ev of events) {
    if (st.threw) break;
    switch (ev.type) {
    case "setTitle":
      st.mTitle = ev.value;
      updateTitle(ev.stage);
      st.branch = "setTitle";
      break;
    case "setHideBtn":
      // setter 不看赋值恒真
      st.mHideBtn = true;
      st.branch = "setHideBtn";
      break;
    case "setTopBtn":
      st.mTopBtn = true;
      st.branch = "setTopBtn";
      break;
    case "setReturnButton": {
      const r = commonDialogSetReturn(
        st, ev.btn);
      st.dialogReturnBtn
        = r.dialogReturnBtn;
      st.cacheReturnBtn
        = r.cacheReturnBtn;
      if (r.hiddenBtn)
        st.returnVisible = false;
      if (r.shownBtn)
        st.returnVisible = true;
      if (ev.btn) st.returnVisible = true;
      host.dialogReturnBtn
        = !!st.dialogReturnBtn;
      st.branch = "setReturnButton";
      break; }
    case "childrenCreated": {
      updateTitle(ev.stage);
      if (!host.dialogMask) {
        st.threw = true;
        st.throwStage
          = "childrenCreatedMask";
        break;
      }
      if (ev.stageWidth != null
          && ev.stageHeight != null) {
        st.maskWidth = ev.stageWidth;
        st.maskHeight = ev.stageHeight;
        st.maskSizeAssigned = true;
      } else pend("stageSize");
      if (st.mHideBtn) {
        if (!host.dialogCloseBtn) {
          st.threw = true;
          st.throwStage
            = "childrenCreatedCloseBtn";
          break;
        }
        st.closeVisible = false;
      }
      if (st.mTopBtn && ev.parentPresent) {
        st.topTimerScheduled = true;
        pend("setParentTimer");
      }
      st.branch = "childrenCreated";
      break; }
    case "onAdded": {
      st.dialogList
        = commonDialogOnAdded(
          st.dialogList, selfId,
          st.maskVisible);
      st.target = ev.target ?? null;
      if (host.dialogCloseBtn) {
        st.boundClose = true;
        st.closeBindCount++;
      }
      if (host.dialogReturnBtn)
        st.boundReturn = true;
      if (!host.dialogMask) {
        st.threw = true;
        st.throwStage = "onAddedMask";
        break;
      }
      st.boundMask = true;
      st.branch = "onAdded";
      break; }
    case "onRemoved": {
      const r = commonDialogOnRemoved(
        st.dialogList, selfId);
      st.dialogList = r.list;
      st.restoredId = r.restoredId;
      st.removedIds = r.removed;
      const selfEntry = st.dialogList
        .find((e) => e && e.id === selfId);
      if (selfEntry)
        st.maskVisible
          = selfEntry.maskVisible;
      if (host.dialogReturnBtn)
        st.boundReturn = false;
      if (host.dialogCloseBtn) {
        // 旧误写 addEventListener:
        // 不解绑反重复绑
        st.boundClose = true;
        st.closeBindCount++;
      }
      if (!host.dialogMask) {
        st.threw = true;
        st.throwStage = "onRemovedMask";
        break;
      }
      st.boundMask = false;
      if (st.topTimerScheduled)
        st.topTimerStopped = true;
      st.branch = "onRemoved";
      break; }
    case "click":
      st.lastClick
        = commonDialogClickIntent({
          which: ev.which,
          hideBtn: st.mHideBtn,
          notClickMask:
            !!ev.notClickMask,
          hasReturnBtn:
            !!st.dialogReturnBtn,
          hasCallback:
            !!ev.hasCallback,
          hasTarget: !!st.target,
          sameAs: ev.sameAs ?? null });
      st.branch = "click";
      break;
    default:
      pend("unknownEvent");
    }
  }
  // 自己在表中的 mask 可见性
  const mine = [...st.dialogList]
    .reverse()
    .find((e) => e && e.id === selfId);
  if (mine) st.maskVisible
    = mine.maskVisible;
  st.skinName = "CommonDialogSkin";
  st.unassigned
    = (st.titleAssigned ? 0 : 1)
    + (st.maskSizeAssigned ? 0 : 1);
  st.redDots = 0;
  return st;
}

export function commonDialogListItemsFor(
    data) {
  // 皮肤无 List/TabBar
  return () => null;
}

export function commonDialogSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// titleLabel 文本/dialogMask
// 尺寸与可见/dialogCloseBtn
// 可见; 未赋只标注残留。
export function applyCommonDialogSkinData(
    list, data,
    { resIndex = null } = {}) {
  const stats = {
    titleAssigned: data.titleAssigned,
    maskSizeAssigned:
      data.maskSizeAssigned,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    pendingSegments:
      data.pendingSegments ?? [],
  };
  const byId = (id) => list.items
    .find((i) => i.id === id) ?? null;
  for (const id of ["dialogMask",
      "bg", "titleLabel",
      "dialogCloseBtn"]) {
    if (!byId(id))
      stats.hostMissing.push(id);
  }
  const title = byId("titleLabel");
  if (title && data.titleAssigned) {
    if (title.label)
      title.label = { ...title.label,
        text: data.titleText };
    title.runtimeData = {
      ...(title.runtimeData ?? {}),
      text: data.titleText };
  }
  const mask = byId("dialogMask");
  if (mask) {
    mask.visible = data.maskVisible;
    if (data.maskSizeAssigned) {
      mask.width = data.maskWidth;
      mask.height = data.maskHeight;
      if (mask.rect) {
        // horizontalCenter/
        // verticalCenter 锚定:
        // 改尺寸反向平移半差
        const dw = data.maskWidth
          - mask.rect.width;
        const dh = data.maskHeight
          - mask.rect.height;
        mask.rect = { ...mask.rect,
          x: mask.rect.x - dw / 2,
          y: mask.rect.y - dh / 2,
          width: data.maskWidth,
          height: data.maskHeight };
      }
    }
    mask.runtimeData = {
      ...(mask.runtimeData ?? {}),
      width: data.maskWidth,
      height: data.maskHeight,
      visible: data.maskVisible,
      sizeAssigned:
        data.maskSizeAssigned };
  }
  const close = byId("dialogCloseBtn");
  if (close) {
    close.visible = data.closeVisible;
    close.runtimeData = {
      ...(close.runtimeData ?? {}),
      visible: data.closeVisible,
      bound: data.boundClose,
      bindCount: data.closeBindCount };
  }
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
        const host = p.slice(0, at);
        if (byPath.has(host)) return host;
        p = host;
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
