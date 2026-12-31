// eui_skins 根目录默认主题小皮肤组十皮肤
// 1:1 界面赋值层 (2027-01-01,
// 1:1 界面重写第一百三十三步):
// ButtonSkin/HScrollBarSkin/
// ProgressBarSkin/ProgressBarSkin1/
// RadioButtonSkin/ScrollerSkin/
// ScrollerSkin1/TextInputSkin/
// VScrollBarSkin/VScrollBarSkin1。
// 此前仅作主题默认/宿主部件被
// 引用, 无独立赋值层。盘点:
// EXML 共 615, 类名未在现有
// src/tools/slice/test 提及者
// 290 (含 allPlatformFuli 渠道
// 91 只登记不推进, 且主面板
// 多以路径引用故提及法高估
// 剩余); 本组是 eui_skins 根
// 目录全部十皮肤, 最小成组
// 本体小皮肤, 故先补。皮肤与
// 宿主核旧 EXML + default.thm
// 主题映射 + eui.min.js +
// main.min.js (引用数=EXML
// skinName 精确引用, 不含皮肤
// 自身 class):
// - 主题 generateEUI2.skins 把
//   eui.Button/HScrollBar/
//   TextInput/ProgressBar/
//   RadioButton/Scroller/
//   VScrollBar 七宿主默认皮肤
//   指到本组七文件; 主题另指
//   CheckBox/HSlider/Panel/
//   ToggleSwitch/VSlider/
//   ItemRenderer 六文件在
//   eui_skins 根目录不存在
//   (残留映射照录待核)。
//   ProgressBarSkin1/
//   ScrollerSkin1/
//   VScrollBarSkin1 非主题
//   默认, 是显式变体。
// - ButtonSkin (无基础宽高 min
//   100x50, states up/down/
//   disabled, EXML18 处/8 文件
//   其中 phone Main 10 处,
//   JS skinName 赋值 0
//   (main.min 两处 ButtonSkin
//   均为 PhoneMainButtonSkin
//   子串); 无底图, 只有
//   labelDisplay (inset8
//   size20 白字居中) 在前、
//   iconDisplay 居中在后,
//   icon 盖 label; 三态无任何
//   状态属性差异, down/
//   disabled 与 up 同样)。
// - HScrollBarSkin (class
//   skins.HScrollBarSkin,
//   13x7 但 minHeight8 大于
//   高7, EXML0 主题默认;
//   bag_18 轨 left/right3
//   scale9 7,1,3,1 + thumb
//   bag_17 scale9 6,3,1,1)。
// - ProgressBarSkin (min30x18
//   无基础宽高, EXML1
//   BlessSkin, 主题默认;
//   track_pb 底 100%x100% +
//   thumb thumb_pb left13
//   right13 高100% + label
//   size15 Tahoma 0x707070)。
// - ProgressBarSkin1 (宽30
//   min30x18, EXML0/JS0 疑死
//   变体; guild 经验条底 +
//   thumb guild_jingyantiao
//   left13 宽4 scale9
//   27,1,164,10, label
//   0xcbb79d; 宽30 时 thumb
//   固定宽4 与百分比宿主
//   改宽冲突照录)。
// - RadioButtonSkin (class
//   skins.RadioButtonSkin,
//   无基础宽高, states up/
//   down/disabled/
//   upAndSelected/
//   downAndSelected/
//   disabledAndSelected,
//   EXML2 SetUpDrugs 两钮,
//   主题默认; com_yuan_kong
//   空心圈 alpha down0.7/
//   disabled0.5 + com_yuan_
//   hong 红点 visible 在
//   up/down/disabled 隐、
//   三 selected 态默认显 +
//   labelDisplay x40 size20
//   0x707070, visible 只
//   upAndSelected 隐,
//   downAndSelected/
//   disabledAndSelected
//   标签仍显怪癖照录)。
// - ScrollerSkin (class
//   skins.ScrollerSkin,
//   min20x20, EXML2 Chat/
//   ChatWin, 主题默认;
//   horizontalScrollBar
//   宽100% bottom0 +
//   verticalScrollBar
//   高100% right-8 溢出
//   皮肤右界照录, 两条
//   autoVisibility 默认真)。
// - ScrollerSkin1 (class
//   skins.ScrollerSkin1,
//   min20x20, EXML2 Title
//   两版; verticalScrollBar
//   right0 显式 skinName=
//   skins.VScrollBarSkin1
//   且 autoVisibility=false,
//   宿主不自动隐藏恒显;
//   horizontalScrollBar
//   仍默认皮肤+自动显隐)。
// - TextInputSkin (min300x40,
//   states normal/disabled/
//   normalWithPrompt/
//   disabledWithPrompt,
//   EXML4 FriendAdd/
//   CreatGuild/GuildSet/
//   TeamAdd, 主题默认;
//   底 Image source="" 恒空
//   scale9 47,18,94,10,
//   Rect 底被注释掉;
//   textDisplay EditableText
//   left/right10 高24
//   size20 白字居中,
//   disabled 字色 0xe50000
//   红; promptDisplay
//   includeIn 两 Prompt 态,
//   0xa9a9a9 居中)。
// - VScrollBarSkin (class
//   skins.VScrollBarSkin,
//   16x14 但 minHeight20,
//   EXML0 主题默认;
//   m_lst_xian 轨
//   horizontalCenter0
//   top/bottom3 + thumb
//   m_lst_dian 高14
//   horizontalCenter2 偏右
//   2px 照录)。
// - VScrollBarSkin1 (class
//   skins.VScrollBarSkin1,
//   16x40, EXML1 仅
//   ScrollerSkin1 内引用;
//   shuxinghuadong_1 轨 +
//   thumb shuxinghuadong_2
//   top0 bottom0 满高,
//   宿主按比例改 thumb
//   尺寸/位置时与满高
//   约束冲突照录待核)。
// 宿主核旧 (赋值照录):
// - eui.Button/RadioButton:
//   label->labelDisplay text,
//   icon->iconDisplay source
//   (Radio 无 iconDisplay
//   只存值); Radio 状态由
//   selected+enabled+down
//   落六态。
// - eui.ProgressBar: value/
//   maximum/minimum, label
//   默认 value+" / "+maximum
//   (同 root 组核旧)。
// - eui.TextInput (eui.min
//   getCurrentState): prompt
//   空/聚焦中/已有 text 时
//   normal/disabled, 否则
//   enabled 取
//   normalWithPrompt、
//   disabled 取
//   disabledWithPrompt;
//   prompt setter 同步
//   promptDisplay.text,
//   缺部件只存 $TextInput。
// - eui.Scroller/ScrollBar:
//   autoVisibility 真时宿主
//   按内容溢出显隐条、停止
//   滚动后隐藏; false 时
//   不自动隐藏 (Scroller1
//   竖条恒显); thumb 尺寸
//   按 viewport/content
//   比例、位置按 scroll
//   比例 (本层记 fraction/
//   percent, 像素落点属
//   交互/布局层未核清)。
// 未核清: 主题六个缺失文件
// 映射实际落点/ProgressBar
// Skin1 与 VScrollBarSkin1
// thumb 约束冲突的 EUI
// 实际尺寸/ScrollerSkin
// right-8 是否被父级裁剪/
// eui 控件状态落点细节。
// 无第三方上报/外链/支付在本组,
// 点击/拖动/输入属交互层只透出。
import { resolveSource }
  from "./exml.mjs";

// [width,height,states,host,
//  exmlRefs,jsRefs,themeDefault,parts]
const S = (width, height, states,
    host, exmlRefs, jsRefs,
    themeDefault, parts) =>
  ({ width, height, states, host,
    refs: exmlRefs, exmlRefs, jsRefs,
    themeDefault, parts });
const P = (source = null, text = null,
    visible = null) =>
  ({ source, text, visible });

export const EUI_DEFAULT_SKINS = {
  ButtonSkin: S(null, null,
    ["up", "down", "disabled"],
    "eui.Button", 18, 0, true,
    { labelDisplay: P(null, ""),
      iconDisplay: P("") }),
  "skins.HScrollBarSkin": S(13, 7, [],
    "eui.HScrollBar", 0, 0, true,
    { thumb: P("bag_17") }),
  ProgressBarSkin: S(null, null, [],
    "eui.ProgressBar", 1, 0, true,
    { thumb: P("thumb_pb"),
      labelDisplay: P(null, "") }),
  ProgressBarSkin1: S(30, null, [],
    "eui.ProgressBar", 0, 0, false,
    { thumb: P(
        "guild_json.guild_jingyantiao"),
      labelDisplay: P(null, "") }),
  "skins.RadioButtonSkin": S(null, null,
    ["up", "down", "disabled",
      "upAndSelected",
      "downAndSelected",
      "disabledAndSelected"],
    "eui.RadioButton", 2, 0, true,
    { labelDisplay: P(null, "") }),
  "skins.ScrollerSkin": S(null, null, [],
    "eui.Scroller", 2, 0, true,
    { horizontalScrollBar: P(),
      verticalScrollBar: P() }),
  "skins.ScrollerSkin1": S(null, null, [],
    "eui.Scroller", 2, 0, false,
    { horizontalScrollBar: P(),
      verticalScrollBar: P() }),
  TextInputSkin: S(null, null,
    ["normal", "disabled",
      "normalWithPrompt",
      "disabledWithPrompt"],
    "eui.TextInput", 4, 0, true,
    { textDisplay: P(null, ""),
      promptDisplay: P(null, "", false) }),
  "skins.VScrollBarSkin": S(16, 14, [],
    "eui.VScrollBar", 0, 0, true,
    { thumb: P("m_lst_dian") }),
  "skins.VScrollBarSkin1": S(16, 40, [],
    "eui.VScrollBar", 1, 0, false,
    { thumb: P("shuxinghuadong_2") }),
};

export const EUI_DEFAULT_HOSTS = [
  "eui.Button", "eui.HScrollBar",
  "eui.ProgressBar",
  "eui.RadioButton", "eui.Scroller",
  "eui.TextInput", "eui.VScrollBar",
];

const WANT = {};
for (const [name, meta]
    of Object.entries(EUI_DEFAULT_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function euiDefaultSkinData({
  skin = "ButtonSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = EUI_DEFAULT_SKINS[skin]
    ?? EUI_DEFAULT_SKINS.ButtonSkin;
  const st = prev ? structuredClone(prev)
    : {
      skinName: skin,
      host: host ?? meta.host,
      parts: {}, assigned: [],
      branch: "empty", threw: false,
      throwStage: null, effects: [],
      pendingSegments: [],
      hostVisible: true,
      currentState: meta.states[0] ?? null,
      effectiveState: null,
      icon: null, label: null,
      selected: false, enabled: true,
      dotVisible: false,
      value: 0, minimum: 0, maximum: 100,
      percent: 0, labelText: null,
      text: "", prompt: null,
      focused: false, textColor: null,
      thumbFraction: null,
      thumbPercent: null,
      hBarVisible: null, vBarVisible: null,
    };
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
  st.host = host ?? meta.host;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id))
      st.assigned.push(id);
  };
  const eff = (s) => st.effects.push(s);
  const hostHas = (id) => hosts[id] ?? true;
  const part = (id) =>
    hostHas(id) && st.parts[id]
      ? st.parts[id] : null;
  const setLabel = (value) => {
    st.label = value ?? null;
    const p = part("labelDisplay");
    if (p) {
      p.text = st.label;
      mark("labelDisplay");
    } else eff("labelStoredNoPart");
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "setIcon") {
    st.branch = "Button.icon";
    st.icon = params.value ?? null;
    const p = part("iconDisplay");
    if (p) {
      p.source = st.icon;
      mark("iconDisplay");
    } else eff("iconStoredNoPart");
  } else if (event === "setLabel") {
    st.branch = "Button.label";
    setLabel(params.value);
  } else if (event === "setState") {
    st.branch = "Button.currentState";
    st.currentState = params.value;
    // ButtonSkin 三态无状态属性差异
    if (skin === "ButtonSkin")
      eff("stateNoVisualDiff");
  } else if (event === "setSelected") {
    // eui.RadioButton 六态落点
    st.branch = "RadioButton.selected";
    st.selected = !!params.selected;
    st.enabled = params.enabled ?? true;
    const down = !!params.down;
    st.currentState = !st.enabled
      ? (st.selected
        ? "disabledAndSelected" : "disabled")
      : down
      ? (st.selected
        ? "downAndSelected" : "down")
      : (st.selected
        ? "upAndSelected" : "up");
    st.dotVisible = st.selected;
    if (params.label !== undefined)
      setLabel(params.label);
    const p = part("labelDisplay");
    if (p) {
      // visible 只 upAndSelected 隐,
      // 其余 selected 态标签仍显
      p.visible =
        st.currentState !== "upAndSelected";
      mark("labelDisplay");
    }
  } else if (event === "setValue") {
    st.branch = "ProgressBar.value";
    if (params.maximum !== undefined)
      st.maximum = params.maximum;
    if (params.minimum !== undefined)
      st.minimum = params.minimum;
    st.value = params.value;
    st.percent = st.maximum === st.minimum
      ? NaN
      : (st.value - st.minimum)
        / (st.maximum - st.minimum);
    st.labelText =
      st.value + " / " + st.maximum;
    const p = part("labelDisplay");
    if (p) {
      p.text = st.labelText;
      mark("labelDisplay");
    }
    if (part("thumb")) mark("thumb");
  } else if (event === "setText") {
    // eui.TextInput getCurrentState 照录
    st.branch = "TextInput.state";
    if (params.text !== undefined)
      st.text = params.text;
    if (params.prompt !== undefined)
      st.prompt = params.prompt;
    if (params.enabled !== undefined)
      st.enabled = params.enabled;
    if (params.focused !== undefined)
      st.focused = params.focused;
    st.currentState =
      !st.prompt || st.focused || st.text
        ? (st.enabled ? "normal" : "disabled")
        : st.enabled
        ? "normalWithPrompt"
        : "disabledWithPrompt";
    st.textColor = st.enabled
      ? 0xffffff : 0xe50000;
    const td = part("textDisplay");
    if (td) {
      td.text = st.text;
      td.textColor = st.textColor;
      mark("textDisplay");
    }
    const pd = part("promptDisplay");
    if (pd) {
      pd.text = st.prompt ?? "";
      pd.visible =
        st.currentState === "normalWithPrompt"
        || st.currentState
          === "disabledWithPrompt";
      mark("promptDisplay");
    } else eff("promptStoredNoPart");
  } else if (event === "scroll") {
    st.branch = "Scroller.scroll";
    const vw = params.viewportW ?? 0;
    const vh = params.viewportH ?? 0;
    const cw = params.contentW ?? 0;
    const ch = params.contentH ?? 0;
    // autoVisibility 真按溢出显隐;
    // ScrollerSkin1 竖条 false 恒显
    st.hBarVisible = cw > vw;
    st.vBarVisible =
      skin === "skins.ScrollerSkin1"
        ? true : ch > vh;
    const hp = part("horizontalScrollBar");
    if (hp) {
      hp.visible = st.hBarVisible;
      mark("horizontalScrollBar");
    }
    const vp = part("verticalScrollBar");
    if (vp) {
      vp.visible = st.vBarVisible;
      mark("verticalScrollBar");
    }
    if (skin === "skins.ScrollerSkin")
      eff("vBarRightMinus8");
  } else if (event === "thumb") {
    st.branch = "ScrollBar.thumb";
    const viewport = params.viewport ?? 0;
    const content = params.content ?? 0;
    const scroll = params.scroll ?? 0;
    st.thumbFraction = content > 0
      ? Math.min(1, viewport / content)
      : null;
    st.thumbPercent = content > viewport
      ? scroll / (content - viewport)
      : 0;
    if (part("thumb")) mark("thumb");
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  st.effectiveState =
    meta.states.includes(st.currentState)
      ? st.currentState : "base";
  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id))
    .length;
  st.redDots = 0;
  return st;
}

export function euiDefaultListItemsFor(data) {
  // 本组无 List 部件
  return () => null;
}

export function euiDefaultSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v)
    : "none";
}

// 把数据赋值到绘制清单:
// iconDisplay/thumb 落 source,
// labelDisplay/textDisplay/
// promptDisplay 落 text, 各部件
// 落 visible; 轨/底图无 id 恒
// 默认不赋值。
export function applyEuiDefaultSkinData(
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
      currentState: data.currentState,
      selected: data.selected,
      dotVisible: data.dotVisible,
      value: data.value,
      percent: data.percent,
      labelText: data.labelText,
      thumbFraction: data.thumbFraction,
      thumbPercent: data.thumbPercent,
      hBarVisible: data.hBarVisible,
      vBarVisible: data.vBarVisible };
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
