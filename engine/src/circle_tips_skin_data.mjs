// 转生提示窗 RoleCircleTipsView
// (CircleTipsWinSkin) 1:1 界面
// 赋值层 (2026-12-31, 1:1 界面
// 重写第一百零八步, tips/common
// 系统第二十七步): 旧
// main.min.js app.RoleCircleTipsView
// (gIRYTi 子类, 注册层 yCIt.CtcxUT,
// setPostData OPENVIEW_CENTER)
// 喂 CircleTipsWinSkin 432x272:
// 皮肤只有两个空 Group, 无
// Image/Label/Button:
// - circleEffGrp 水平/垂直居中
//   (无宽高), 运行时塞特效
// - closeGrp bottom=30 居中
//   134x51 空组, 不可见热区
//   (视觉按钮在特效动画里)
// 核旧全类怪癖:
// - initUI 只调 super, 不赋值。
// - open(...args) 参数全忽略
//   (调用方传当前转生等级 i,
//   窗内不读, 0/1 转同画面)。
//   effMc 假才 ObjectPool.pop
//   ("app.MovieClip")+scaleX/Y=1+
//   touchEnabled=false+
//   circleEffGrp.addChild (无守卫,
//   组缺失抛错且 effMc 已创建
//   残留、后续 play/绑点击不达);
//   effMc 已在 (未 close 重 open)
//   不重建不重加不重置 scale/
//   touch。每次 open 都
//   playFileEff(RES_DIR_EFF+
//   "eff_zstjdc", 1, 空回调,
//   false) 重播一遍 (remove=
//   false 播完不自动移除) +
//   vKruVZ(closeGrp,onClick)
//   绑 TOUCH_TAP (addEvent 对
//   假对象只 console.error
//   「不存在绑定对象」不抛;
//   重复 open 重复 addEventListener
//   同监听, Egret 同参去重
//   口径未核清, 本层只计数)。
// - onClick 只认 currentTarget
//   ==closeGrp: 先 close(this),
//   再 RoleView 未开 (ZbzdY 假)
//   才 open(RoleView,[2,0])
//   (转生页签); 已开不重开、
//   不切页签。其它 target noop。
// - close(...args): super.close(i)
//   把参数数组整包当单个参数传
//   (不展开, 照录) + $onClose +
//   effMc 有才 destroy 并置 null
//   + fEHj(closeGrp,onClick)
//   解绑 (t&& 守卫, 组缺失
//   静默) + 无条件写
//   edHC.circleTipsInfoCD=
//   getTimer()+12e4 (2 分钟
//   冷却, 任何 close 路径都写,
//   含点热区关窗那次)。
// - 唯一开窗方 edHC.getZSRed
//   (红点判定带开窗副作用,
//   调用方为角色红点汇总与
//   PlayFun 红点函数名
//   "edHC.getZSRed"): 无玩家/
//   propSet 返 0; 下一转
//   CircleLevel[i+1] 缺行返 0;
//   等级<levellimit 或开服天数
//   <openday 返 0; item1..3
//   有行且持有 (ZAJw.MPDpiB
//   (type,id)) <count 返 0;
//   全过返 1, 且仅 i<2 且
//   getTimer()>circleTipsInfoCD
//   时顺带开窗 (已开 ZbzdY 真
//   短路不重开, 传参 i 被窗
//   忽略); 红点=1 与是否弹窗
//   无关。函数内一句
//   "|C:0xF4D1A4&T:"+language_
//   Omission_txt1+"|" 拼完丢弃
//   死表达式照录。RoleCircleView
//   升级成功 onTouchAp 只关
//   本窗 (已开才 close, 同样
//   写冷却) 不开窗。
// 特效资源 res/eff/eff_zstjdc
// .json/.png 本地实存 (10 帧
// frameRate22), 只本地核对
// 不入仓。无第三方上报/外链/
// 支付。未核清: RES_DIR_EFF
// 前缀值/Egret 重复绑去重/
// gIRYTi 基类 open/close 内部/
// MzYki/mBjV 属性口径。

export const CIRCLE_TIPS_SKIN = {
  name: "CircleTipsWinSkin",
  width: 432, height: 272 };
export const CIRCLE_TIPS_EFF
  = "eff_zstjdc";
export const CIRCLE_TIPS_CD_MS
  = 120000;
export const CIRCLE_TIPS_ROLE_ARGS
  = [2, 0];

// getZSRed 红点+弹窗判定:
// next 为 CircleLevel[i+1] 行
// (或 null), itemsHave 为
// item1..3 的 MPDpiB 持有数
// (缺位 undefined 照旧比较:
// undefined<count 为假, 放行)。
export function circleTipsGetZSRed({
  hasPlayer = false,
  hasPropSet = false,
  circle = 0, level = 0,
  openDay = 0, next = null,
  itemsHave = [],
  timer = 0, cd = 0,
  alreadyOpen = false,
} = {}) {
  const out = { red: 0,
    tipsAction: "none",
    openArg: null,
    deadOmissionString: false,
    pendingSegments: [] };
  if (!hasPlayer || !hasPropSet)
    return out;
  if (!next) return out;
  // 死表达式: 拼串后丢弃
  out.deadOmissionString = true;
  if (level < next.levellimit)
    return out;
  if (openDay < next.openday)
    return out;
  for (let o = 1; o < 4; o++) {
    const item = next["item" + o]
      ?? (next.items
        ? next.items[o - 1] : null);
    if (item) {
      const have = itemsHave[o - 1];
      if (have === undefined)
        out.pendingSegments
          .push("itemHave" + o);
      if (have < item.count)
        return out;
    }
  }
  out.red = 1;
  if (2 > circle && timer > cd) {
    out.tipsAction = alreadyOpen
      ? "alreadyOpen" : "open";
    out.openArg = circle;
  }
  return out;
}

// 主状态机: events 序列喂
// open/click/close/getZSRed,
// hosts 覆盖部件存在性,
// prev 承接残留。
export function circleTipsSkinData({
  events = [], hosts = {},
  prev = null,
} = {}) {
  const host = {
    circleEffGrp: true,
    closeGrp: true, ...hosts };
  const st = prev ? { ...prev } : {
    skinName: CIRCLE_TIPS_SKIN.name,
    branch: "empty",
    opened: false,
    openCount: 0,
    openArg: null,
    openArgIgnored: false,
    effMcPresent: false,
    effInGrp: false,
    effScale: null,
    effTouchEnabled: null,
    effFile: null,
    effPlayCount: 0,
    effPlayTimes: null,
    effRemoveFlag: null,
    effDestroyed: 0,
    closeBindCount: 0,
    closeBound: false,
    closeBindErrors: 0,
    closeUnbindCount: 0,
    closeCount: 0,
    superCloseArgWasArray: false,
    cdUntil: null,
    roleViewAction: "none",
    roleViewArgs: null,
    lastRed: null,
    tipsAction: "none",
    deadOmissionString: false,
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
  const doClose = (timer) => {
    st.superCloseArgWasArray = true;
    if (st.effMcPresent) {
      st.effDestroyed++;
      st.effMcPresent = false;
      st.effInGrp = false;
    }
    if (host.closeGrp) {
      st.closeUnbindCount++;
      st.closeBound = false;
    }
    st.cdUntil = (timer ?? 0)
      + CIRCLE_TIPS_CD_MS;
    st.closeCount++;
    st.opened = false;
  };

  for (const ev of events) {
    if (ev.type === "getZSRed") {
      const r = circleTipsGetZSRed(ev);
      st.lastRed = r.red;
      st.tipsAction = r.tipsAction;
      st.deadOmissionString
        = r.deadOmissionString
          || st.deadOmissionString;
      for (const p of r.pendingSegments)
        pend(p);
      st.branch = "getZSRed";
    } else if (ev.type === "open") {
      st.openCount++;
      st.openArg = ev.arg ?? null;
      st.openArgIgnored = true;
      if (!st.effMcPresent) {
        st.effMcPresent = true;
        st.effScale = 1;
        st.effTouchEnabled = false;
        if (!host.circleEffGrp) {
          st.threw = true;
          st.throwStage
            = "circleEffGrp.addChild";
          st.branch = "open";
          continue;
        }
        st.effInGrp = true;
        mark("circleEffGrp");
      }
      st.effFile = CIRCLE_TIPS_EFF;
      st.effPlayCount++;
      st.effPlayTimes = 1;
      st.effRemoveFlag = false;
      mark("effMc");
      if (!host.closeGrp) {
        st.closeBindErrors++;
        pend("closeGrpBindError");
      } else {
        st.closeBindCount++;
        st.closeBound = true;
        mark("closeGrp");
      }
      st.opened = true;
      st.branch = "open";
    } else if (ev.type === "click") {
      if (ev.target !== "closeGrp") {
        st.branch = "clickOther";
        continue;
      }
      doClose(ev.timer);
      st.roleViewAction = ev.roleViewOpen
        ? "alreadyOpen" : "open";
      st.roleViewArgs = ev.roleViewOpen
        ? null : [...CIRCLE_TIPS_ROLE_ARGS];
      st.branch = "clickCloseGrp";
    } else if (ev.type === "close") {
      doClose(ev.timer);
      st.branch = "close";
    } else {
      pend("unknownEvent");
      st.branch = "unknownEvent";
    }
  }

  const want = ["circleEffGrp",
    "closeGrp"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function circleTipsListItemsFor(
    data) {
  // 皮肤无 List/TabBar
  return () => null;
}

export function circleTipsSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: 两空组
// 只标运行时状态 (特效在组内/
// 热区绑定), 皮肤无 Image 故
// source 命中恒 0/0。未赋只
// 标注残留。
export function applyCircleTipsSkinData(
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
  for (const id of ["circleEffGrp",
      "closeGrp"])
    if (!byId(id)) stats.hostMissing.push(id);
  const grp = byId("circleEffGrp");
  if (grp) grp.runtimeData = {
    ...(grp.runtimeData ?? {}),
    effMcPresent: data.effMcPresent,
    effInGrp: data.effInGrp,
    effFile: data.effFile,
    effPlayCount: data.effPlayCount,
    effScale: data.effScale,
    effTouchEnabled:
      data.effTouchEnabled };
  const close = byId("closeGrp");
  if (close) close.runtimeData = {
    ...(close.runtimeData ?? {}),
    hotZone: true,
    bound: data.closeBound,
    bindCount: data.closeBindCount,
    roleViewAction: data.roleViewAction,
    cdUntil: data.cdUntil };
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
