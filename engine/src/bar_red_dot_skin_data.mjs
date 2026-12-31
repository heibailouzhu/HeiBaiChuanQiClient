// common 进度条/红点皮肤组
// (五皮肤) 1:1 界面赋值层
// (2026-12-31, 1:1 界面重写
// 第一百二十六步): 此前各窗
// 只引用皮肤名/宿主, 无独立
// 赋值层。皮肤与宿主核旧
// EXML + default.thm + main.
// min.js + eui.min.js:
// - bar1Skin (thumb bg_exp_0
//   left/right/top/bottom=0,
//   无 labelDisplay/无宽高):
//   EXML/JS 均无 skinName 引用,
//   仅皮肤注册表收录, 疑死皮肤
//   照录; 若挂 eui.ProgressBar
//   只裁 thumb、无标签。
// - bar2Skin (thumb guild_json.
//   guild_jingyantiao + label
//   Display size15 0xCBB79D
//   居中): 同样无任何引用,
//   疑死皮肤照录。
// - bar3Skin (thumb common_
//   slider_t + labelDisplay
//   size16 stroke2 0xe5ddcf
//   text=""): e:ProgressBar
//   三处 (ActivityWar pbTaskInt
//   无宽高 value50/pbTask
//   width324 value50, Personal
//   Boss slider 298x15
//   value50)。
// - bar4Skin (thumb tq_jdt +
//   labelDisplay size15 stroke1
//   0xfffcf9): e:ProgressBar
//   一处 (VipView bar 无宽高
//   value0)。
// - RedDotSkin (img common_
//   hongdian, 无宽高): 主题
//   default.thm 把 app.RedDot
//   Control 默认皮肤映射到此,
//   EXML 共 126 处 RedDotControl
//   (104 文件) 均不写 skinName
//   靠主题; showMessages 仅
//   3 处/updateShowFunctions
//   4 处写在 EXML, 其余靠 JS
//   赋值 (updateShowFunctions
//   36 处/showMessages 14 处/
//   setRedImg 31 处) 或宿主直
//   接拨 visible。
// 宿主核旧 (赋值照录):
// - eui.ProgressBar extends
//   eui.Range (maximum 默认
//   100/minimum 0/value 0/
//   snapInterval 1, direction
//   默认 LTR, slideDuration
//   500): thumb/labelDisplay
//   为皮肤部件, source 从不
//   改, 只在 updateSkinDisplay
//   List 按 animation 播放中
//   用 animationValue 否则
//   value 算 scrollRect:
//   s=round(e/maximum*thumb.
//   width), 0>s 或 s=Infinity
//   时 s=0 (maximum=0 且 e=0
//   时 s=NaN 不归零照录);
//   分母是 maximum 不是
//   maximum-minimum (minimum
//   非零口径怪癖); LTR rect
//   (0,0,s,h), RTL rect x=
//   w-s 且 thumb.x=x, TTB/
//   BTT 同理用高。labelDisplay
//   有才赋 text=valueToLabel
//   (e,maximum): labelFunction
//   非空用它, 否则 e+" / "+
//   maximum (带空格斜杠)。
//   value 赋值经 nearestValid
//   Value 按 snapInterval 取
//   近并夹 [minimum,maximum]
//   (commitProperties; maximum
//   <minimum 时按谁后改谁赢
//   修正), slideDuration>0 且
//   在舞台时走 500ms 动画
//   (animationValue 渐变, 本
//   层只透出不模拟帧)。
//   调用点 labelFunction 三
//   口径: pbTaskInt/pbTask/
//   Vip bar 为 t+"/"+e (无
//   空格), PersonalBoss
//   slider 为 t+"%" 且 maximum
//   恒 100、value 先夹 100;
//   pbTask.maximum=i&&i.data.
//   UpperLimit[0], i 假时赋
//   false 经 Range setter
//   +false||0 变 0 (怪癖);
//   其余 maximum/value 直赋
//   配置/分数, labelFunction
//   每次刷新重赋新闭包。
// - app.RedDotControl extends
//   BaseView: 构造 _show
//   Messages=""/_updateShow
//   Functions="", param 未
//   初始化 undefined。img 只
//   在 updateShow/setRedImg
//   赋 source: 结果 1=common_
//   hongdian+visible=true,
//   2=common_chengdian+
//   visible=true, 其余只
//   visible=false (source
//   残留); setRedImg 只换
//   source 不碰 visible, t
//   非 1/2 全残留 (调用方多
//   先拨 visible=true 再
//   setRedImg)。updateShow:
//   先摘定时器, img 缺失整段
//   跳过; updateShowFunction
//   为空时直接调用抛错照录
//   (delayUpdateShow 有守卫:
//   函数非空且未挂定时器才
//   500ms 后调 updateShow);
//   param 真传 param 否则无
//   参调用。updateShow
//   Functions setter: 先
//   removeAll+函数置空, 串
//   按 "." 拆只取前两段查
//   app.<类>.ins()[方法],
//   查不到函数保持 null,
//   原串照存, 再 delayUpdate
//   Show。showMessages
//   setter: removeAll 后存串,
//   parent 存在才 addMsg
//   Listener; addMsgListener:
//   先 removeObserve, 串与
//   函数都真才逐段 ";" 拆
//   再 "." 拆查 ins() 方法
//   挂监听 (查不到跳过) 并
//   delayUpdateShow; 上舞台
//   addMsgListener, 下舞台
//   removeAll+removeObserve。
//   EXML visible=false 的红点
//   靠 updateShow 拨回 true,
//   无函数者永不自显、只靠
//   宿主直拨 visible。
// 未核清: bar1/bar2 是否有
// EXML/JS 外动态引用 (现证据
// 无)/各 updateShowFunction
// 内部判定 (结果由调用方注
// 入)/KHNO 定时器与 rLmMYc
// 监听内部/ProgressBar 动画
// 帧曲线。无第三方上报/外链
// /支付在本组 (红点判定函数
// 本体在各 Mgr, 不在本层)。
import { resolveSource }
  from "./exml.mjs";

export const BAR_RED_DOT_SKINS = {
  bar1Skin: { width: null,
    height: null,
    host: "eui.ProgressBar",
    refs: 0,
    parts: {
      thumb: { source: "bg_exp_0" } } },
  bar2Skin: { width: null,
    height: null,
    host: "eui.ProgressBar",
    refs: 0,
    parts: {
      thumb: { source:
        "guild_json.guild_jingyantiao" },
      labelDisplay: { text: null } } },
  bar3Skin: { width: null,
    height: null,
    host: "eui.ProgressBar",
    refs: 3,
    parts: {
      thumb: { source: "common_slider_t" },
      labelDisplay: { text: "" } } },
  bar4Skin: { width: null,
    height: null,
    host: "eui.ProgressBar",
    refs: 1,
    parts: {
      thumb: { source: "tq_jdt" },
      labelDisplay: { text: null } } },
  RedDotSkin: { width: null,
    height: null,
    host: "app.RedDotControl",
    refs: 126,
    parts: {
      img: { source: "common_hongdian" } } },
};

export const BAR_RED_DOT_HOSTS = [
  "eui.ProgressBar", "app.RedDotControl",
];

const WANT = {
  bar1Skin: ["thumb"],
  bar2Skin: ["thumb", "labelDisplay"],
  bar3Skin: ["thumb", "labelDisplay"],
  bar4Skin: ["thumb", "labelDisplay"],
  RedDotSkin: ["img"],
};

// eui.Range.nearestValidValue 照录
export function barNearestValidValue(
    t, e, minimum, maximum) {
  if (0 == e)
    return Math.max(minimum,
      Math.min(maximum, t));
  let n = maximum - minimum, r = 1;
  t -= minimum;
  if (e != Math.round(e)) {
    const o = (1 + e).toString().split(".");
    r = Math.pow(10, o[1].length);
    n *= r;
    t = Math.round(t * r);
    e = Math.round(e * r);
  }
  const s = Math.max(0, Math.floor(t / e) * e);
  const a = Math.min(n,
    Math.floor((t + e) / e) * e);
  const h = t - s >= (a - s) / 2 ? a : s;
  return h / r + minimum;
}

export function barRedDotSkinData({
  skin = "bar3Skin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = BAR_RED_DOT_SKINS[skin]
    ?? BAR_RED_DOT_SKINS.bar3Skin;
  const hostName = host ?? meta.host;
  const hostHas = {};
  for (const id of Object.keys(meta.parts))
    hostHas[id] = hosts[id] ?? true;
  const st = prev ? structuredClone(prev)
    : {
      skinName: skin, host: hostName,
      parts: {}, assigned: [],
      branch: "empty", threw: false,
      throwStage: null, effects: [],
      pendingSegments: [],
      hostVisible: true,
      value: 0, maximum: 100, minimum: 0,
      snapInterval: 1, direction: "LTR",
      labelKind: null, thumbRect: null,
      thumbX: 0, thumbY: 0,
      showMessages: "",
      updateShowFunctions: "",
      updateShowFunction: null,
      param: undefined, timerOn: false,
      listeners: [] };
  if (!prev) {
    for (const [id, d] of Object.entries(
        meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true };
  }
  st.skinName = skin;
  st.host = hostName;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id))
      st.assigned.push(id);
  };
  const fail = (stage) => {
    st.threw = true;
    st.throwStage = stage;
    st.branch = event ?? hostName;
  };
  const eff = (s) => st.effects.push(s);

  // eui.ProgressBar.updateSkinDisplayList
  const updateSkinDisplayList = () => {
    const e = params.animationPlaying
      ? (params.animationValue ?? st.value)
      : st.value;
    const i = st.maximum;
    if (hostHas.thumb && st.parts.thumb) {
      const r = params.hostWidth ?? 0;
      const o = params.hostHeight ?? 0;
      let s = Math.round(e / i * r);
      if (0 > s || s === 1 / 0) s = 0;
      let a = Math.round(e / i * o);
      if (0 > a || a === 1 / 0) a = 0;
      const rect = { x: 0, y: 0,
        width: r, height: o };
      switch (st.direction) {
        case "RTL":
          rect.width = s;
          rect.x = r - s;
          st.thumbX = rect.x;
          break;
        case "TTB":
          rect.height = a;
          st.thumbY = 0;
          break;
        case "BTT":
          rect.height = a;
          rect.y = o - a;
          st.thumbY = rect.y;
          break;
        default: // LTR
          rect.width = s;
          st.thumbX = 0;
      }
      st.thumbRect = rect;
      mark("thumb");
    }
    if (hostHas.labelDisplay
        && st.parts.labelDisplay) {
      st.parts.labelDisplay.text =
        st.labelKind === "slash"
          ? e + "/" + i
          : st.labelKind === "percent"
            ? e + "%"
            : e + " / " + i;
      mark("labelDisplay");
    }
  };

  const delayUpdateShow = () => {
    if (!st.timerOn && st.updateShowFunction) {
      eff("delayUpdateShow:500");
      st.timerOn = true;
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (hostName === "eui.ProgressBar"
      && event === "progress") {
    st.branch = "ProgressBar.progress";
    // 调用点顺序: labelFunction ->
    // maximum -> value, 后 commit
    if (params.labelKind !== undefined)
      st.labelKind = params.labelKind;
    if (params.direction !== undefined)
      st.direction = params.direction;
    if (params.snapInterval !== undefined)
      st.snapInterval = +params.snapInterval || 0;
    let maxChanged = false;
    let minChanged = false;
    if (params.maximum !== undefined) {
      const t = +params.maximum || 0;
      if (t !== st.maximum) {
        st.maximum = t;
        maxChanged = true;
      }
    }
    if (params.minimum !== undefined) {
      const t = +params.minimum || 0;
      if (t !== st.minimum) {
        st.minimum = t;
        minChanged = true;
      }
    }
    // Range.commitProperties 修正
    if (st.minimum > st.maximum) {
      if (maxChanged) st.maximum = st.minimum;
      else if (minChanged)
        st.minimum = st.maximum;
    }
    if (params.value !== undefined) {
      const raw = +params.value || 0;
      st.value = barNearestValidValue(
        raw, st.snapInterval,
        st.minimum, st.maximum);
      if ((params.slideDuration ?? 500) > 0
          && params.onStage)
        eff("slideAnimation:500");
    } else {
      st.value = barNearestValidValue(
        st.value, st.snapInterval,
        st.minimum, st.maximum);
    }
    updateSkinDisplayList();
  } else if (hostName === "eui.ProgressBar"
      && event === "updateSkinDisplayList") {
    st.branch =
      "ProgressBar.updateSkinDisplayList";
    updateSkinDisplayList();
  } else if (hostName === "app.RedDotControl"
      && event === "updateShow") {
    st.branch = "RedDotControl.updateShow";
    eff("removeTimer");
    st.timerOn = false;
    if (!hostHas.img || !st.parts.img) {
      eff("imgMissingSkip");
    } else if (!st.updateShowFunction
        && params.result === undefined) {
      fail("updateShowFunction");
    } else {
      if (params.result === undefined)
        pend("updateShowFunctionResult");
      const e = params.result;
      if (1 == e) {
        st.parts.img.source = "common_hongdian";
        st.hostVisible = true;
        mark("img");
      } else if (2 == e) {
        st.parts.img.source = "common_chengdian";
        st.hostVisible = true;
        mark("img");
      } else {
        st.hostVisible = false;
      }
      eff(st.param
        ? "callWithParam" : "callNoParam");
    }
  } else if (hostName === "app.RedDotControl"
      && event === "setRedImg") {
    st.branch = "RedDotControl.setRedImg";
    if (!hostHas.img || !st.parts.img)
      fail("img");
    else if (1 == params.t) {
      st.parts.img.source = "common_hongdian";
      mark("img");
    } else if (2 == params.t) {
      st.parts.img.source = "common_chengdian";
      mark("img");
    }
    // 其余 t: source/visible 全残留
  } else if (hostName === "app.RedDotControl"
      && event === "setUpdateShowFunctions") {
    st.branch =
      "RedDotControl.updateShowFunctions";
    eff("removeAll");
    st.timerOn = false;
    st.updateShowFunction = null;
    const e = params.value ?? "";
    if (e) {
      const seg = String(e).split(".");
      if (params.resolved)
        st.updateShowFunction =
          seg[0] + "." + seg[1];
      else pend("updateShowFunctionLookup");
    }
    st.updateShowFunctions = e;
    delayUpdateShow();
  } else if (hostName === "app.RedDotControl"
      && event === "setShowMessages") {
    st.branch = "RedDotControl.showMessages";
    eff("removeAll");
    st.timerOn = false;
    st.showMessages = params.value ?? "";
    if (params.hasParent)
      addMsgListener();
  } else if (hostName === "app.RedDotControl"
      && event === "addMsgListener") {
    st.branch = "RedDotControl.addMsgListener";
    addMsgListener();
  } else if (hostName === "app.RedDotControl"
      && event === "setParam") {
    st.branch = "RedDotControl.param";
    st.param = params.value;
    delayUpdateShow();
  } else if (hostName === "app.RedDotControl"
      && event === "removeFromStage") {
    st.branch = "RedDotControl.removeFromStage";
    eff("removeAll");
    eff("removeObserve");
    st.timerOn = false;
    st.listeners = [];
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  function addMsgListener() {
    eff("removeObserve");
    st.listeners = [];
    if (st.showMessages
        && st.updateShowFunction) {
      const resolved = params.resolvedMessages
        ?? null;
      for (const seg of String(st.showMessages)
          .split(";")) {
        if (resolved == null) {
          pend("showMessageLookup");
          st.listeners.push(seg);
        } else if (resolved.includes(seg))
          st.listeners.push(seg);
      }
      delayUpdateShow();
    }
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id))
    .length;
  st.redDots = skin === "RedDotSkin"
    && st.hostVisible ? 1 : 0;
  return st;
}

export function barRedDotListItemsFor(data) {
  // 进度条/红点本身无 List
  return () => null;
}

export function barRedDotSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v)
    : "none";
}

// 把数据赋值到绘制清单: thumb
// 只落 scrollRect 口径 runtime
// Data (source 不改), label
// Display 落 text, img 落
// source + 宿主 visible。
export function applyBarRedDotSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    pendingSegments:
      data.pendingSegments ?? [],
  };
  const byId = (id) => list.items
    .find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  for (const [id, p] of Object.entries(
      data.parts)) {
    const item = byId(id);
    if (!item) continue;
    if (p.source != null
        && item.tag === "Image") {
      const resolved = resIndex
        ? resolveSource(resIndex, p.source)
        : null;
      item.image = { source: p.source,
        resolved,
        missing: resIndex
          ? p.source !== "" && !resolved
          : null,
        sourceEmpty: p.source === "" };
      item.source = p.source;
    }
    if (p.text != null && item.label)
      item.label = { ...item.label,
        text: p.text };
    item.visible = id === "img"
      ? data.hostVisible : p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source, text: p.text,
      visible: item.visible,
      hostVisible: data.hostVisible,
      value: data.value,
      maximum: data.maximum,
      thumbRect: id === "thumb"
        ? data.thumbRect : undefined };
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source
        ?? item.source;
      if (item.tag !== "Image"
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
        const host = p.slice(0, at);
        if (byPath.has(host)) return host;
        p = host;
      }
    }
    return null;
  };
  for (const item of list.items) {
    const parentPath = parentPathOf(item.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent
        ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
