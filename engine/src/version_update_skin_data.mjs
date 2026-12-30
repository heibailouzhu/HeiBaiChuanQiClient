// 版本更新窗 VersionUpdateSkin
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百一十步,
// tips/common 系统第二十九步):
// 旧 main.min.js app.VersionUpdateView
// (gIRYTi 子类) 独占 VersionUpdateSkin
// 473x346: 居中 Group 内
// chat_bg_tc1_2_png 背景图 +
// txt_name「提 示」size24 top17 居中
// (静态文案, 代码从不赋值) +
// strLab 394x180 size21 居中
// verticalCenter-12 lineSpacing7 +
// closeBtn「确 定」x181 y286 109x44
// (内联 tips_btn 底图, label 静态)。
// 核旧全类怪癖:
// - 构造 touchEnabled=false
//   (容器本身不吃触摸, 子钮仍可点);
//   无 initUI/initData 覆写,
//   无 dragDropUI 标题框。
// - 不走视图管理器: 静态 openView()
//   每次 new 一个新实例,
//   stage.addChildAt(e,100) 后
//   e.open() 无参; 重复触发叠多个
//   实例互不关闭。stage 缺失时
//   addChildAt 先抛, open 不达。
// - open(...args) 参数全忽略, 顺序:
//   stage 加 RESIZE 监听 ->
//   vKruVZ 绑 closeBtn (假对象只
//   console.error 不抛, 本层计数
//   bindErrors) -> strLab.text=
//   language_Common_241「游戏已更新,
//   建议重新登录,\n获得最佳体验！」
//   -> onResize() 把自身 width/height
//   设为舞台尺寸 (皮肤 473x346 只
//   是 Group 居中参照)。strLab 缺失
//   时监听与绑钮已生效、onResize
//   不达。重复 open: 监听重复加
//   (Egret 同监听去重未核清)、
//   绑钮计数累加、文案重赋。
// - 点 closeBtn「确 定」onClick
//   只有 location.reload(): 不关窗、
//   不解绑、不发包。本层只透出
//   action=reload 计数, 绝不真刷新
//   (切片/测试不执行); 未绑上时
//   点击不达 onClick。
// - close(...args): super.close(args)
//   参数数组整包传 + $onClose +
//   stage 移除 RESIZE 监听 +
//   fEHj 解绑 closeBtn (守卫) +
//   lEYZI.Naoc(this) 从父级摘除
//   (比 CommonView 三宿主多这一步)。
//   但正常路径点确定直接 reload,
//   全文件无 close 调用方, close
//   疑似死代码; 二次 close 不抛
//   (移除监听/解绑均守卫, Naoc
//   重复执行计数)。
// - 调用方: 系统提示分发 case21
//   调 VersionUpdateView.openView()
//   后缺 break, 穿透 default 再走
//   uMEZy.IrCm(n) 通用提示 (照录
//   fallthrough 标记)。
// 无外链/下载跳转/第三方上报/支付;
// reload 是本页刷新, 只透出不执行。
// 未核清: gIRYTi 基类 open/close
// 内部/lEYZI.Naoc 内部/Egret 重复
// addEventListener 去重/舞台尺寸
// 来源 aTwWrO.getWidth/Height 内部。
import { resolveSource }
  from "./exml.mjs";

export const VERSION_UPDATE_SKIN = {
  name: "VersionUpdateSkin",
  width: 473, height: 346 };
export const VERSION_UPDATE_CLASS
  = "VersionUpdateView";
export const VERSION_UPDATE_TITLE
  = "提 示";
export const VERSION_UPDATE_BTN_LABEL
  = "确 定";
export const VERSION_UPDATE_STAGE_INDEX
  = 100;
export const VERSION_UPDATE_COMMON241
  = "游戏已更新，建议重新登录，\n"
  + "获得最佳体验！";

// 主状态机: events 喂
// openView/open/resize/click/close,
// hosts 覆盖部件存在性,
// prev 承接残留 (文案/绑定)。
export function versionUpdateSkinData({
  events = [], hosts = {}, prev = null,
} = {}) {
  const part = {
    stage: true, strLab: true,
    closeBtn: true, ...hosts };
  const st = prev ? { ...prev } : {
    skinName: VERSION_UPDATE_SKIN.name,
    className: VERSION_UPDATE_CLASS,
    branch: "empty",
    touchEnabled: false,
    title: VERSION_UPDATE_TITLE,
    titleAssigned: false,
    btnLabel: VERSION_UPDATE_BTN_LABEL,
    btnLabelAssigned: false,
    instanceCount: 0,
    stageIndex: null,
    fallthroughDefault: false,
    resizeListener: false,
    resizeListenerAdds: 0,
    resizeRemoved: 0,
    boundClose: false,
    bindCount: 0,
    bindErrors: 0,
    unbindCount: 0,
    text: null,
    textAssigned: false,
    width: VERSION_UPDATE_SKIN.width,
    height: VERSION_UPDATE_SKIN.height,
    opened: false,
    openCount: 0,
    action: "none",
    reloadCount: 0,
    closed: false,
    closeCount: 0,
    superCloseArgWasArray: false,
    naocCount: 0,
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
  const doOpen = (ev) => {
    st.openCount++;
    // 1. RESIZE 监听
    st.resizeListener = true;
    st.resizeListenerAdds++;
    // 2. 绑 closeBtn
    if (!part.closeBtn) {
      st.bindErrors++;
      pend("closeBtnBindError");
    } else {
      st.bindCount++;
      st.boundClose = true;
      mark("closeBtn");
    }
    // 3. 文案
    if (!part.strLab) {
      st.threw = true;
      st.throwStage = "strLab.text";
      st.branch = "open";
      return;
    }
    st.text = VERSION_UPDATE_COMMON241;
    st.textAssigned = true;
    mark("strLab");
    // 4. onResize 撑满舞台
    st.width = ev.stageWidth ?? st.width;
    st.height = ev.stageHeight ?? st.height;
    st.opened = true;
    st.closed = false;
    st.branch = "open";
  };

  for (const ev of events) {
    if (ev.type === "openView") {
      st.instanceCount++;
      if (ev.viaNoticeCase21)
        st.fallthroughDefault = true;
      if (!part.stage) {
        st.threw = true;
        st.throwStage = "stage.addChildAt";
        st.branch = "openView";
        continue;
      }
      st.stageIndex
        = VERSION_UPDATE_STAGE_INDEX;
      doOpen(ev);
    } else if (ev.type === "open") {
      // 参数全忽略
      doOpen(ev);
    } else if (ev.type === "resize") {
      if (st.resizeListener) {
        st.width = ev.stageWidth ?? st.width;
        st.height
          = ev.stageHeight ?? st.height;
        st.branch = "resize";
      } else {
        st.branch = "resizeNoListener";
      }
    } else if (ev.type === "click") {
      if (ev.target !== "closeBtn") {
        st.action = "none";
        st.branch = "clickOther";
      } else if (!st.boundClose) {
        st.action = "none";
        st.branch = "clickUnbound";
      } else {
        // location.reload 只透出不执行,
        // 不关窗不解绑
        st.action = "reload";
        st.reloadCount++;
        st.branch = "clickReload";
      }
    } else if (ev.type === "close") {
      st.action = "close";
      st.superCloseArgWasArray = true;
      st.closeCount++;
      st.closed = true;
      st.opened = false;
      st.resizeListener = false;
      st.resizeRemoved++;
      if (part.closeBtn) {
        st.unbindCount++;
        st.boundClose = false;
      }
      st.naocCount++;
      st.branch = "close";
    } else {
      pend("unknownEvent");
      st.branch = "unknownEvent";
    }
  }

  const want = ["strLab", "closeBtn"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function versionUpdateListItemsFor(
    data) {
  // 皮肤无 List/TabBar
  return () => null;
}

export function versionUpdateSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// txt_name 静态标题只记 runtimeData
// (titleAssigned 恒 false), strLab
// 赋 241 文案, closeBtn 记静态
// label/绑定/行动。静态图
// chat_bg_tc1_2_png/tips_btn 按
// resIndex 核 source 命中。
export function applyVersionUpdateSkinData(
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
  for (const id of ["txt_name",
      "strLab", "closeBtn"])
    if (!byId(id))
      stats.hostMissing.push(id);
  const titleLab = byId("txt_name");
  if (titleLab) titleLab.runtimeData = {
    ...(titleLab.runtimeData ?? {}),
    text: data.title,
    textAssigned: data.titleAssigned };
  const lab = byId("strLab");
  if (lab && data.textAssigned) {
    if (lab.label)
      lab.label = { ...lab.label,
        text: data.text };
    lab.runtimeData = {
      ...(lab.runtimeData ?? {}),
      text: data.text };
  }
  const btn = byId("closeBtn");
  if (btn) btn.runtimeData = {
    ...(btn.runtimeData ?? {}),
    label: data.btnLabel,
    labelAssigned: data.btnLabelAssigned,
    bound: data.boundClose,
    bindCount: data.bindCount,
    action: data.action,
    reloadCount: data.reloadCount };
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
