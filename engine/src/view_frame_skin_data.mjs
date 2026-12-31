// common 窗框小皮肤组
// (十一皮肤) 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写
// 第一百三十步): ViewBgWin*/
// UIViewBgWin/UIViewFrame*
// 是各系统窗 dragDropUI
// 窗框, 此前各窗只引用皮肤
// 名/宿主, 无独立赋值层。
// 皮肤与宿主核旧 EXML +
// main.min.js (引用数=EXML
// 精确引号出现次数不含皮肤
// 自身 class, JS skinName
// 赋值本组全 0):
// - ViewBgWinSkin (912x646,
//   EXML0/JS0 疑死皮肤照录,
//   states default..default7
//   七态合一版: 底图 default
//   com_bg_kuang_3/default2
//   bag_bg/default3 bg_newNpc/
//   default4 task_k1/default5
//   chat_bg_tc1_2/default6
//   bg_tipstc2/default7
//   com_bg_kuang_5, txt_name
//   visible.default2/3=false,
//   btn_close 内联皮
//   btn_guanbi3/down+disabled
//   btn_guanbi4; 无
//   width/height.default7,
//   default2-6 尺寸各异)。
//   实际各窗用的是下面拆分
//   的 ViewBgWin1-7 单态版,
//   合一版无引用照录。
// - ViewBgWin1Skin (912x646,
//   EXML17 Boss/ChatWin/Forge/
//   Ghost/Shop/Task 等窗
//   dragDropUI, 底图
//   com_bg_kuang_3 scale9
//   74,80,634,486, txt_name
//   size24 top17 居中
//   0xE5DDCF, btn_close
//   right-50 top-9 scale1.2
//   内联皮同上)。
// - ViewBgWin2Skin (536x570,
//   EXML1 BagViewSkin; Group
//   高 529 与皮肤高 570 不一
//   致照录, 底图 bag_bg,
//   txt_name visible=false
//   ——背包标题赋了永不显)。
// - ViewBgWin3Skin (641x326,
//   EXML1 NpcSkin, 底图
//   bg_newNpc scale9
//   20,19,601,290, txt_name
//   visible=false 同上)。
// - ViewBgWin4Skin (431x478,
//   EXML7, 底图 task_k1
//   scale9 167,80,98,339,
//   txt_name 显)。
// - ViewBgWin5Skin (473x346,
//   EXML12, 底图
//   chat_bg_tc1_2, txt_name
//   显)。
// - ViewBgWin6Skin (426x300,
//   EXML6, Group 高 301 与
//   皮肤高 300 不一致照录,
//   底图 bg_tipstc2,
//   txt_name 显)。
// - ViewBgWin7Skin (912x646,
//   EXML10, 底图
//   com_bg_kuang_5 无
//   scale9, txt_name 显,
//   btn_close right-49)。
// - UIViewBgWinSkin (428x641,
//   EXML1 RoleViewSkin, 底图
//   role_k, txt_name text=""
//   top39, btn_close
//   x=-41.34 y=62.97 在左上
//   外侧照录)。
// - UIViewFrameSkin (无基础
//   宽高, EXML11 其中 1 处
//   在注释内有效 10,
//   states default..default14
//   十四态; 宿主用法
//   currentState default5/
//   13/12/9/7/6/10, 底图
//   随态换 kbg_1/com_bg_
//   beibao/kbg_2/bg_tipstc/
//   com_bg_kuang_2/kbg_3/
//   kbg_4/bg_npc/kbg_trade/
//   chat_bg_tc1/bg_tipstc3,
//   default13 另有
//   activity12_json.act_
//   clfbbg; bg get_bg
//   includeIn 仅 default14,
//   btn_bg bg_jianbian2
//   includeIn 仅 default,
//   txt_name includeIn 除
//   default3 外十三态且
//   visible.default9=false,
//   btn_close skinName=
//   ButtonCloseSkin 且
//   visible.default=false
//   ——default 态无关闭钮)。
// - UIViewFrameSkin2
//   (374x379.6, EXML2
//   GetPropsViewSkin
//   currentState=default 与
//   ShortcutKeySetViewSkin
//   default4, states 顺序
//   default1,default2,
//   default3,default,
//   default4,default5 照录
//   (首态 default1 非
//   default), 底图 kbg_3/
//   default4 skillbg2, bg
//   get_bg 与 txt_name
//   visible.default4=false
//   ——快捷键窗标题赋了
//   永不显, btn_close
//   ButtonCloseSkin)。
// 宿主核旧 (赋值照录):
// - app.UIViewFrame extends
//   eui.Component, 构造只设
//   touchEnabled=true, 无
//   childrenCreated/默认
//   skinName (皮肤全由 EXML
//   dragDropUI skinName 给)。
//   partAdded: 部件是
//   btn_close 才挂 TOUCH_TAP
//   +TOUCH_BEGIN 两监听
//   onClickHandler, 其余
//   部件只走 super。
//   onClickHandler: BEGIN
//   只 stopPropagation (防
//   拖拽穿透); TAP 播
//   OSzbc.VIEW 音效、
//   _func 非空才 call()、
//   再关窗: _parent 非空且
//   (!_parent.parent 或
//   _parent.parent 是
//   VbTul 层) 关 _parent,
//   否则关 _parent.parent;
//   _parent 为空不关照录。
//   setCurrentState(t=
//   "default") 直设
//   currentState (null 不
//   触发默认参、states 外
//   值照设); setParent/
//   setFunc 只存值, 其中
//   setFunc 在 main.min.js
//   调用点 0 (只有定义与
//   onClickHandler 读取,
//   _func 实际恒空照录);
//   setTitle 守卫 txt_name
//   在才赋 text, 缺失静默
//   跳过不抛。宿主窗用法:
//   dragDropUI.setCurrent
//   State/setParent(this)/
//   setTitle(语言串) 三连
//   (setTitle 调用 76 处、
//   setParent 72 处、
//   setCurrentState 宿主
//   调用 13 处), 另有一窗
//   给 dragDropUI.btn_close
//   额外挂/摘 onClose 监听
//   只登记。destroy: 摘
//   btn_close 两监听、
//   _parent=null、回池
//   Naoc(this), _func 不清
//   照录。bg/btn_bg 两部件
//   JS 无任何赋值 (恒皮肤
//   默认图+状态显隐)。
// 未核清: ViewBgWinSkin
// 合一版是否有 EXML/JS 外
// 动态引用 (现证据无)/
// currentState 设 states 外
// 值时 EUI 实际落点/VbTul
// 层类本体/各宿主窗标题串
// 本体。无第三方上报/外链/
// 支付在本组, 关窗与音效
// 属交互层只透出。
import { resolveSource }
  from "./exml.mjs";

// [width,height,states,
//  exmlRefs,parts]
// parts: id->[source,text,
// visible] (null=皮肤未写;
// visible 为基础态值, 状态
// 显隐在 syncState 按态算)
const S = (width, height, states,
    exmlRefs, parts) =>
  ({ width, height, states,
    host: "app.UIViewFrame",
    refs: exmlRefs, exmlRefs,
    jsRefs: 0, parts });
const P = (source = null, text = null,
    visible = null) =>
  ({ source, text, visible });

export const VIEW_FRAME_SKINS = {
  ViewBgWinSkin: S(912, 646,
    ["default", "default2", "default3",
     "default4", "default5", "default6",
     "default7"], 0,
    { txt_name: P(null, null),
      btn_close: P(null, "") }),
  ViewBgWin1Skin: S(912, 646, [], 17,
    { txt_name: P(null, null),
      btn_close: P(null, "") }),
  ViewBgWin2Skin: S(536, 570, [], 1,
    { txt_name: P(null, null, false),
      btn_close: P(null, "") }),
  ViewBgWin3Skin: S(641, 326, [], 1,
    { txt_name: P(null, null, false),
      btn_close: P(null, "") }),
  ViewBgWin4Skin: S(431, 478, [], 7,
    { txt_name: P(null, null),
      btn_close: P(null, "") }),
  ViewBgWin5Skin: S(473, 346, [], 12,
    { txt_name: P(null, null),
      btn_close: P(null, "") }),
  ViewBgWin6Skin: S(426, 300, [], 6,
    { txt_name: P(null, null),
      btn_close: P(null, "") }),
  ViewBgWin7Skin: S(912, 646, [], 10,
    { txt_name: P(null, null),
      btn_close: P(null, "") }),
  UIViewBgWinSkin: S(428, 641, [], 1,
    { txt_name: P(null, ""),
      btn_close: P(null, "") }),
  UIViewFrameSkin: S(null, null,
    ["default", "default2", "default3",
     "default4", "default5", "default6",
     "default7", "default8", "default9",
     "default10", "default11",
     "default12", "default13",
     "default14"], 11,
    { bg: P("get_bg"),
      btn_bg: P("bg_jianbian2"),
      txt_name: P(null, null),
      btn_close: P(null, "") }),
  UIViewFrameSkin2: S(374, 379.6,
    ["default1", "default2", "default3",
     "default", "default4", "default5"],
    2,
    { bg: P("get_bg"),
      txt_name: P(null, ""),
      btn_close: P(null, "") }),
};
// UIViewFrameSkin 十一处引用
// 一处在注释内, 有效十处照录。
VIEW_FRAME_SKINS.UIViewFrameSkin
  .exmlCommentRefs = 1;

export const VIEW_FRAME_HOSTS = [
  "app.UIViewFrame",
];

const WANT = {};
for (const [name, meta]
    of Object.entries(VIEW_FRAME_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function viewFrameSkinData({
  skin = "ViewBgWin1Skin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = VIEW_FRAME_SKINS[skin]
    ?? VIEW_FRAME_SKINS.ViewBgWin1Skin;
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
      touchEnabled: true,
      currentState: meta.states[0] ?? null,
      effectiveState: null,
      parent: null, func: null,
      btnCloseListeners: false,
      title: null };
  if (!prev) {
    for (const [id, d] of Object.entries(
        meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        textColor: null };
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
  const eff = (s) => st.effects.push(s);
  const part = (id) =>
    hostHas[id] && st.parts[id]
      ? st.parts[id] : null;

  const syncState = () => {
    const cs = st.currentState;
    st.effectiveState =
      meta.states.includes(cs)
        ? cs : "base";
    // 状态显隐照 EXML:
    // includeIn/visible.态
    if (skin === "ViewBgWinSkin"
        && st.parts.txt_name)
      st.parts.txt_name.visible =
        cs !== "default2"
        && cs !== "default3";
    if (skin === "UIViewFrameSkin") {
      if (st.parts.bg)
        st.parts.bg.visible =
          cs === "default14";
      if (st.parts.btn_bg)
        st.parts.btn_bg.visible =
          cs === "default";
      if (st.parts.txt_name)
        st.parts.txt_name.visible =
          cs !== "default3"
          && cs !== "default9";
      if (st.parts.btn_close)
        st.parts.btn_close.visible =
          cs !== "default";
    }
    if (skin === "UIViewFrameSkin2") {
      if (st.parts.bg)
        st.parts.bg.visible =
          cs !== "default4";
      if (st.parts.txt_name)
        st.parts.txt_name.visible =
          cs !== "default4";
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "partAdded") {
    st.branch = "UIViewFrame.partAdded";
    if (params.part === "btn_close") {
      if (hostHas.btn_close) {
        st.btnCloseListeners = true;
        mark("btn_close");
        eff("btnCloseTapBeginListeners");
      } else eff("partAddedMissingBtnClose");
    } else eff("partAddedSuperOnly");
  } else if (event === "setTitle") {
    st.branch = "UIViewFrame.setTitle";
    st.title = params.value ?? null;
    const p = part("txt_name");
    if (p) {
      p.text = st.title;
      mark("txt_name");
    } else eff("titleGuardSkip");
  } else if (event === "setParent") {
    st.branch = "UIViewFrame.setParent";
    st.parent = params.value ?? null;
  } else if (event === "setFunc") {
    st.branch = "UIViewFrame.setFunc";
    st.func = params.value ?? null;
  } else if (event === "setCurrentState") {
    st.branch =
      "UIViewFrame.setCurrentState";
    // 默认参只认 undefined,
    // null 照设照录
    st.currentState =
      params.value === undefined
        ? "default" : params.value;
  } else if (event === "onClickHandler") {
    st.branch =
      "UIViewFrame.onClickHandler";
    if (params.type === "begin") {
      eff("stopPropagation");
    } else {
      eff("sound:VIEW");
      if (st.func != null)
        eff("func.call()");
      if (st.parent != null) {
        eff(!params.parentHasParent
            || params.parentParentIsLayer
          ? "close:parent"
          : "close:parent.parent");
      } else eff("closeSkipNoParent");
    }
  } else if (event === "destroy") {
    st.branch = "UIViewFrame.destroy";
    if (hostHas.btn_close
        && st.btnCloseListeners)
      eff("removeBtnCloseListeners");
    st.btnCloseListeners = false;
    st.parent = null;
    eff("poolReturn");
    // _func 不清照录
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  syncState();
  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id))
    .length;
  st.redDots = 0;
  return st;
}

export function viewFrameListItemsFor(data) {
  // 本组皮肤本身无 List
  // (窗框内嵌各系统窗内容)
  return () => null;
}

export function viewFrameSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v)
    : "none";
}

// 把数据赋值到绘制清单:
// bg/btn_bg 落 source+
// visible, txt_name/btn_close
// 落 text+visible; 状态/标题/
// 父窗只透出 runtimeData。
export function applyViewFrameSkinData(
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
    item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source, text: p.text,
      visible: item.visible,
      hostVisible: data.hostVisible,
      title: data.title,
      currentState: data.currentState,
      effectiveState: data.effectiveState };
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
