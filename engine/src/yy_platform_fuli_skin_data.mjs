// YY 平台福利入口
// YYPlatformFuLiWinSkin 双宿主
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百一十二步,
// tips/common 系统第三十一步):
// 旧 main.min.js
// app.YYPlatformFuLiWin
// (eui.Component, 皮肤 72x72
// states up/down: iconDisplay
// source="" 居中 down 缩 .95 +
// redImage common_hongdian
// right0 top0 + iconGrp
// visible=false
// horizontalCenter1
// verticalCenter84 h90
// touchEnabled=false
// touchChildren=true, 内
// icon_ptfl_bg 两半镜像
// scale9Grid13,21,5,4 +
// arrGrp left/right10
// verticalCenter6
// HorizontalLayout gap4
// paddingLeft1) 与
// app.YYPlatformFuLiRuleIcon
// (RuleIconBase 子类)。
// 入口配置 PlayFunConfig[34]:
// iconCls=YYPlatformFuLiWin,
// iconSkin=YYPlatformFuLiWinSkin,
// icon=icon_ptfl, layer6 sort7,
// isShow/isOpenNeed level30。
// 子钮配置 YYPlayFunConfig
// 三条 (真实 config.xml):
// id1 icon_dttq
// view app.YYLobbyPrivilegesWin,
// id2 icon_yyhy app.YYMemberWin,
// id3 icon_wxhb app.YYWxGiftWin;
// YYMemberConfig/YYVIPConfig
// 前端均为空表 {}。
// 核旧全类怪癖:
// - createTar (RuleIcon 基类):
//   new iconCls 后 iconSkin/icon
//   (icon_ptfl 触发 icon setter
//   同步 iconDisplay.source,
//   _icon 先赋、部件缺失后抛),
//   ID=34; 本类覆写再 addBtnArr。
//   getTar 有 tar 直接返不重建。
// - addBtnArr: 先逐个解绑
//   arrGrp 旧子 TOUCH_TAP、
//   iconArr=[]、removeChildren,
//   再 for..in YYPlayFunConfig:
//   id1 先 yyDaTingBtn() 返 0
//   (松 ==) 则 continue 跳过,
//   id3 先 YYwxBtn() 返 0 跳过;
//   其余每条 new MainButton
//   (MainBtnSkin 72x72) 赋
//   icon/view/type=id, push
//   iconArr, 绑 TOUCH_TAP
//   onClick, arrGrp.addChild。
//   arrGrp 缺失首行 numChildren
//   先抛, 清空/建钮不达。
// - YYwxBtn: getActivityInfo
//   (10027) 真返 1; 假则
//   YYWxGiftWin 已开先关之
//   (只透出 closeTarget) 返 0。
// - yyDaTingBtn: 再遍历配置
//   找 id1 条: YYInfo 缺或
//   YYNoviceGift 假返 1; 否则
//   login/level/noble 三组
//   礼包逐位 getValueAtBit
//   (v>>bit-1&1, bit 从 1 起
//   每组重置) 查未领返 1,
//   全领则关已开的
//   YYLobbyPrivilegesWin 返 0。
//   配置无 id1 条时整函数
//   返回 undefined (0==undefined
//   为假, 但 addBtnArr 只在
//   当前条 id1 时调用、配置
//   必含 id1, 该路实际不可达)。
//   真实 YYMemberConfig={} 三组
//   字段 undefined, for..in
//   undefined 不抛不迭代, 故
//   YYInfo 在且 YYNoviceGift
//   真时必返 0 跳过 id1 钮。
// - updateBtnRed: 逐 iconArr
//   先 redImage.visible=false
//   (部件缺失先抛), type 真
//   才查: type1 查
//   updateYYRed(1,1..4),
//   type2 查 (2,1..3), type3
//   与其它 type 不查恒隐;
//   任一 >0 点亮该钮红点且
//   i=该值 (后覆盖先, 返回 i
//   为最后一个正值而非计数/
//   最大值; 真实 updateYYRed
//   只返 0/1, 故多钮红也只
//   返 1)。真实配置下 type1
//   仅 n1 可红 (pfID10001+
//   loginWay+YYInfo 在且
//   YYNoviceGift==0), n2-4
//   因 YYMemberConfig 空表
//   恒 0; type2 因
//   YYVIPConfig 空表恒 0。
// - 子钮 onClick: 先
//   TQkyOx.YYClick=true
//   (无条件), currentTarget
//   与其 view 真才 open(view)
//   (view 为字符串类名, YY
//   平台窗只透出 openView
//   不真打开、不外链)。
// - RuleIcon.onClick: 先排
//   Tween down 100ms 回 up
//   (异步, toggle 不等它),
//   YYClick 真则清 false 直接
//   返回不展开 (子钮冒泡防
//   误触, iconGrp 缺失也不抛);
//   否则 toggle iconGrp.visible
//   (缺失此时抛)。
// - checkShowIcon 恒 false:
//   updateShow 中 ZbzdY 初
//   false 与之相等直接返,
//   入口永不挂上主界面;
//   updateToggleRed 亦永不
//   登记 red/yellowArr。
// - checkShowRedPoint:
//   getTar() (首建已
//   addBtnArr 一次) 再
//   addBtnArr()+updateBtnRed
//   返回红点值; 上层
//   updateRule 连调两次
//   (红点+getEffName) 故
//   addBtnArr 跑两遍, 父钮
//   redImage.visible=n>0,
//   source=n==1?common_
//   hongdian:common_chengdian。
// - 监听 OGsurv=[post_26_28,
//   post_updateLevel],
//   eAvIy=[post_25_9,10,1..5]
//   (序 9,10 在前)。
// 无外链自动打开/第三方上报/
// 支付/二维码; YY 窗只透出。
// 未核清: RuleIconBase/
// mAYZL.open 字符串解析内部/
// eui.Button icon setter 内部/
// Tween 回调 this 绑定/
// YYInfo/YYMemberInfo 来源。
import { resolveSource }
  from "./exml.mjs";

export const YY_FULI_SKIN = {
  name: "YYPlatformFuLiWinSkin",
  width: 72, height: 72 };
export const YY_FULI_CLASS
  = "YYPlatformFuLiWin";
export const YY_FULI_RULE_CLASS
  = "YYPlatformFuLiRuleIcon";
export const YY_FULI_ENTRY = {
  id: 34, icon: "icon_ptfl",
  iconCls: "app.YYPlatformFuLiWin",
  iconSkin: "YYPlatformFuLiWinSkin",
  layer: 6, sort: 7 };
export const YY_PLAY_FUN_CONFIG = {
  1: { id: 1, icon: "icon_dttq",
    view: "app.YYLobbyPrivilegesWin" },
  2: { id: 2, icon: "icon_yyhy",
    view: "app.YYMemberWin" },
  3: { id: 3, icon: "icon_wxhb",
    view: "app.YYWxGiftWin" },
};
export const YY_FULI_LISTENERS = {
  show: ["post_26_28",
    "post_updateLevel"],
  red: ["post_25_9", "post_25_10",
    "post_25_1", "post_25_2",
    "post_25_3", "post_25_4",
    "post_25_5"],
};

// MathUtils.getValueAtBit:
// t >> e-1 & 1 (32 位)。
export function yyGetValueAtBit(v, bit) {
  return v >> bit - 1 & 1;
}

// TQkyOx.updateYYRed(e,n) type1/2
// 两支 (本窗只查这两型);
// env 注入 pfID/loginWay/YYInfo/
// YYMemberInfo/配置表/等级。
export function yyUpdateYYRed(env, e, n) {
  if (e == 1) {
    const s = env.yyInfo;
    const lvl = env.level ?? 0;
    if (n == 1) {
      if (env.pfID == 10001
          && env.loginWay && s
          && s.YYNoviceGift == 0)
        return 1;
    } else if (n == 2) {
      const o = env.memberConfig
        ?.loginGift;
      if (env.pfID == 10001
          && env.loginWay && o && s) {
        let a = 1;
        for (const p in o) {
          if (s.YYLoginDay >= a
              && !yyGetValueAtBit(
                s.YYLoginGift, a))
            return 1;
          a++;
        }
      }
    } else if (n == 3) {
      const o = env.memberConfig
        ?.levelGift;
      if (env.pfID == 10001
          && env.loginWay && o && s) {
        let a = 1;
        for (const p in o) {
          if (lvl >= o[p].lvl
              && !yyGetValueAtBit(
                s.YYLevelGift, a))
            return 1;
          a++;
        }
      }
    } else if (n == 4
        && env.pfID == 10001
        && env.loginWay) {
      const o = env.memberConfig
        ?.nobleGift;
      if (o && s) {
        let a = 1;
        for (const p in o) {
          if (s.YYIdentity >= a
              && !yyGetValueAtBit(
                s.YYNobleGift, a))
            return 1;
          a++;
        }
      }
    }
  } else if (e == 2) {
    const s = env.yyMemberInfo;
    if ((n == 1 || n == 2 || n == 3)
        && s && s.isYYVip) {
      const u = env.vipConfig
        ?.newServerGiftDisplay;
      for (const p in u)
        if (n - 1 == +p)
          for (const c in u[p])
            if (s.YYVipLv
                >= u[p][c].viplvl
                && !yyGetValueAtBit(
                  s.newServerGift,
                  u[p][c].index))
              return 1;
    }
  }
  return 0;
}

// yyDaTingBtn 纯核: 返回
// {value, closeLobby}; 配置无
// id1 条 value=undefined。
export function yyDaTingBtn(env, config) {
  const e = env.yyInfo;
  for (const i in config)
    if (config[i].id == 1) {
      if (!e) return { value: 1 };
      if (!e.YYNoviceGift)
        return { value: 1 };
      const groups = [
        ["loginGift", e.YYLoginGift],
        ["levelGift", e.YYLevelGift],
        ["nobleGift", e.YYNobleGift]];
      for (const [key, bits] of groups) {
        let n = 1;
        for (const a in env.memberConfig
            ?.[key]) {
          const s = yyGetValueAtBit(
            bits, n);
          n++;
          if (!s) return { value: 1 };
        }
      }
      return { value: 0,
        closeLobby: true };
    }
  return { value: undefined };
}

export function yyWxBtn(env) {
  return env.activity10027
    ? { value: 1 }
    : { value: 0, closeWx: true };
}

// 主状态机: events 喂 createTar/
// icon/addBtnArr/updateRed/
// clickChild/clickRule/checkRed/
// updateRule, env 注入 YY 数据,
// hosts 覆盖部件存在性,
// prev 承接残留 (YYClick/
// iconGrp 显隐/子钮/openWins)。
export function yyPlatformFuliSkinData({
  events = [], hosts = {},
  prev = null,
  config = YY_PLAY_FUN_CONFIG,
  env = {},
} = {}) {
  const part = {
    iconDisplay: true, redImage: true,
    iconGrp: true, arrGrp: true,
    childRedImage: true, ...hosts };
  const E = {
    yyInfo: null, yyMemberInfo: null,
    memberConfig: {}, vipConfig: {},
    pfID: null, loginWay: null,
    level: 0, activity10027: null,
    ...env };
  const st = prev ? { ...prev } : {
    skinName: YY_FULI_SKIN.name,
    className: YY_FULI_CLASS,
    ruleClassName: YY_FULI_RULE_CLASS,
    branch: "empty",
    icon: null,
    iconAssigned: false,
    entryId: null,
    tarCreated: false,
    createTarCount: 0,
    addBtnArrCount: 0,
    unbindCount: 0,
    buttons: [],
    skipped: [],
    redReturn: null,
    redChecks: [],
    parentRedVisible: null,
    parentRedSource: null,
    iconGrpVisible: false,
    yyClick: false,
    showIcon: false,
    isShow: false,
    tweenCount: 0,
    currentState: "up",
    openWins: {
      YYWxGiftWin: false,
      YYLobbyPrivilegesWin: false },
    action: "none",
    assigned: [],
    threw: false,
    throwStage: null,
    pendingSegments: [] };
  st.assigned = [...(prev?.assigned ?? [])];
  st.pendingSegments
    = [...(prev?.pendingSegments ?? [])];
  st.buttons = (prev?.buttons ?? [])
    .map((b) => ({ ...b }));
  st.skipped = [...(prev?.skipped ?? [])];
  st.redChecks = [...(prev?.redChecks ?? [])];
  st.openWins = { ...st.openWins,
    ...(env.openWins ?? {}) };
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id))
      st.assigned.push(id);
  };
  const setIcon = (v) => {
    st.icon = v;
    if (!part.iconDisplay) {
      st.threw = true;
      st.throwStage = "iconDisplay.source";
      return false;
    }
    st.iconAssigned = true;
    mark("iconDisplay");
    return true;
  };
  const closeWin = (name) => {
    if (st.openWins[name]) {
      st.openWins[name] = false;
      pend("closeView:app." + name);
    }
  };
  const addBtnArr = () => {
    if (!part.arrGrp) {
      st.threw = true;
      st.throwStage = "arrGrp.numChildren";
      return false;
    }
    st.addBtnArrCount++;
    st.unbindCount += st.buttons.length;
    st.buttons = [];
    st.skipped = [];
    for (const i in config) {
      const row = config[i];
      if (row.id == 1) {
        const r = yyDaTingBtn(E, config);
        if (r.closeLobby)
          closeWin("YYLobbyPrivilegesWin");
        if (r.value == 0) {
          st.skipped.push(row.id);
          continue;
        }
      }
      if (row.id == 3) {
        const r = yyWxBtn(E);
        if (r.closeWx)
          closeWin("YYWxGiftWin");
        if (r.value == 0) {
          st.skipped.push(row.id);
          continue;
        }
      }
      st.buttons.push({
        icon: row.icon, view: row.view,
        type: row.id, redVisible: false,
        bound: true });
    }
    mark("arrGrp");
    return true;
  };
  const updateBtnRed = () => {
    let ret = 0;
    st.redChecks = [];
    for (const b of st.buttons) {
      if (!part.childRedImage) {
        st.threw = true;
        st.throwStage
          = "child.redImage.visible";
        return null;
      }
      b.redVisible = false;
      if (!b.type) continue;
      const ns = b.type == 1
        ? [1, 2, 3, 4]
        : b.type == 2 ? [1, 2, 3] : [];
      for (const n of ns) {
        const v = yyUpdateYYRed(
          E, b.type, n);
        st.redChecks.push(
          `${b.type}/${n}=${v}`);
        if (v > 0) {
          b.redVisible = true;
          ret = v;
        }
      }
    }
    st.redReturn = ret;
    return ret;
  };
  const createTar = () => {
    st.createTarCount++;
    st.tarCreated = true;
    st.entryId = YY_FULI_ENTRY.id;
    if (!setIcon(YY_FULI_ENTRY.icon))
      return false;
    return addBtnArr();
  };
  const checkRed = () => {
    if (!st.tarCreated) {
      if (!createTar()) return null;
    }
    if (!addBtnArr()) return null;
    return updateBtnRed();
  };

  for (const ev of events) {
    if (ev.type === "createTar") {
      st.branch = createTar()
        ? "createTar" : "createTarThrow";
    } else if (ev.type === "icon") {
      st.branch = setIcon(ev.value)
        ? "icon" : "iconThrow";
    } else if (ev.type === "addBtnArr") {
      st.branch = addBtnArr()
        ? "addBtnArr" : "addBtnArrThrow";
    } else if (ev.type === "updateRed") {
      const r = updateBtnRed();
      st.branch = r == null
        ? "updateRedThrow" : "updateRed";
    } else if (ev.type === "clickChild") {
      const b = st.buttons.find(
        (x) => x.type === ev.childType)
        ?? st.buttons[ev.index ?? -1];
      if (!b || !b.bound) {
        st.action = "none";
        st.branch = "clickChildUnbound";
        continue;
      }
      st.yyClick = true;
      pend("YYClick");
      if (b.view) {
        st.action = "openView";
        pend("openView:" + b.view);
      } else st.action = "none";
      st.branch = "clickChild";
    } else if (ev.type === "clickRule") {
      st.tweenCount++;
      st.currentState = "up";
      if (st.yyClick) {
        st.yyClick = false;
        st.action = "swallowYYClick";
        st.branch = "clickRuleSwallow";
        continue;
      }
      if (!part.iconGrp) {
        st.threw = true;
        st.throwStage = "iconGrp.visible";
        st.branch = "clickRuleThrow";
        continue;
      }
      st.iconGrpVisible
        = !st.iconGrpVisible;
      mark("iconGrp");
      st.action = st.iconGrpVisible
        ? "expand" : "collapse";
      st.branch = "clickRuleToggle";
    } else if (ev.type === "checkRed") {
      const r = checkRed();
      st.branch = r == null
        ? "checkRedThrow" : "checkRed";
    } else if (ev.type === "updateRule") {
      // 上层连调两次 checkShowRedPoint
      let n = checkRed();
      if (n != null) n = checkRed();
      if (n == null || !part.redImage) {
        if (n != null && !part.redImage)
          pend("parentRedImageMissing");
        st.branch = "updateRuleSkip";
        continue;
      }
      st.parentRedVisible = n > 0;
      st.parentRedSource = n == 1
        ? "common_hongdian"
        : "common_chengdian";
      mark("redImage");
      st.branch = "updateRule";
    } else if (ev.type === "checkShowIcon") {
      st.showIcon = false;
      st.isShow = false;
      st.branch = "checkShowIcon";
    } else {
      pend("unknownEvent");
      st.branch = "unknownEvent";
    }
  }

  const want = ["iconDisplay", "redImage",
    "iconGrp", "arrGrp"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function yyPlatformFuliListItemsFor(
    data) {
  // 皮肤无 List/TabBar, 子钮为
  // addBtnArr 动态 MainButton
  return () => null;
}

export function yyPlatformFuliSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// iconDisplay 赋 icon 源,
// redImage 赋父钮红点显隐/源,
// iconGrp 赋展开显隐, arrGrp
// 记子钮 icon/type/view/red
// 清单; 静态图与子钮 icon 按
// resIndex 核 source 命中。
export function applyYyPlatformFuliSkinData(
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
  for (const id of ["iconDisplay",
      "redImage", "iconGrp", "arrGrp"])
    if (!byId(id))
      stats.hostMissing.push(id);
  const icon = byId("iconDisplay");
  if (icon) {
    if (data.iconAssigned) {
      icon.runtimeData = {
        ...(icon.runtimeData ?? {}),
        source: data.icon,
        icon: data.icon,
        entryId: data.entryId };
      if (icon.image)
        icon.image = { ...icon.image,
          source: data.icon };
      if ("source" in icon)
        icon.source = data.icon;
    }
  }
  const red = byId("redImage");
  if (red) {
    if (data.parentRedVisible != null) {
      red.visible = data.parentRedVisible;
      red.runtimeData = {
        ...(red.runtimeData ?? {}),
        visible: data.parentRedVisible,
        source: data.parentRedSource,
        redReturn: data.redReturn };
      if (red.image)
        red.image = { ...red.image,
          source: data.parentRedSource };
      if ("source" in red)
        red.source = data.parentRedSource;
    }
  }
  const grp = byId("iconGrp");
  if (grp) {
    if (data.assigned?.includes("iconGrp")
        || data.iconGrpVisible)
      grp.visible = data.iconGrpVisible;
    grp.runtimeData = {
      ...(grp.runtimeData ?? {}),
      visible: data.iconGrpVisible,
      yyClick: data.yyClick,
      action: data.action,
      showIcon: data.showIcon };
  }
  const arr = byId("arrGrp");
  if (arr) arr.runtimeData = {
    ...(arr.runtimeData ?? {}),
    buttons: data.buttons,
    skipped: data.skipped,
    addBtnArrCount: data.addBtnArrCount,
    unbindCount: data.unbindCount };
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
    // 子钮 icon 不在皮肤树内,
    // 单独核命中计入
    for (const b of data.buttons ?? []) {
      if (!b.icon) continue;
      if (resolveSource(resIndex, b.icon))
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
