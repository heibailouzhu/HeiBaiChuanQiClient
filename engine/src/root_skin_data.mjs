// web 根目录小皮肤组十二皮肤
// 1:1 界面赋值层 (2027-01-01,
// 1:1 界面重写第一百三十二步):
// Btn0Skin/Btn11Skin/Btn23Skin/
// GameFightSceneSkin/UIView2Skin/
// bloodBarSkin/bloodBarSkin2-6/
// bloodyelskin。此前仅作其他
// 宿主测试夹具引用, 无独立
// 赋值层。皮肤与宿主核旧
// EXML + main.min.js (引用数=
// EXML skinName 精确引用,
// 不含皮肤自身 class):
// - Btn0Skin (无基础宽高 min
//   25x25, states up/down/
//   disabled, EXML77 处/45 文件
//   其中外部渠道窗 26 处只登记
//   不推进、本体 51 处, JS
//   skinName 赋值 0; 只有
//   iconDisplay 一部件 source=""
//   居中, down 缩 0.98, disabled
//   alpha0.5; 无 labelDisplay,
//   宿主 e:Button label 只存值
//   永不显)。
// - Btn11Skin (130x50, states
//   up/down/disabled, EXML9:
//   UIView2Skin 内 btn3-6 四个
//   + fuben/debugViewSkin 五个
//   105x30, JS 赋值 0; Rect 底
//   三态色 + 无 id Image source=""
//   scale9 4,4,8,8 down/disabled
//   隐 + labelDisplay 默认"按钮"
//   size22 down/disabled 20;
//   无 iconDisplay, 宿主 icon
//   只存值永不显, 底图恒空串)。
// - Btn23Skin (73x100, states
//   up/down/disabled/selected,
//   EXML10: CreateRole2 与
//   ZhuanZhi 各 job1-3+boy/girl,
//   JS 赋值 0; iconDisplay 默认
//   login_nv_1 scale0.6 down
//   0.55, source.selected=
//   login_zs_2; selected 部件
//   includeIn=selected source="";
//   labelDisplay 默认"战士";
//   login_xuanzhong 框 up/down/
//   disabled 隐、selected 显;
//   disabled 透明 Rect 盖层。
//   宿主是 e:Button 非
//   ToggleButton, selected 态
//   全靠宿主窗手动设
//   currentState)。
// - GameFightSceneSkin (580x930,
//   EXML0, JS 赋值 1:
//   app.GameSceneView 构造
//   percent 100x100+updateScale
//   后 skinName; 只有 Group 内
//   _mapgBgImge 旧拼写部件
//   mapmini_png 100%x100%;
//   initUI touchEnabled=false
//   并挂 map 子件; 地图滚动时
//   mapgBgImge visible/x/y 按
//   边界钳制赋值, source 从不
//   改)。
// - UIView2Skin (212x251,
//   EXML0/JS0 疑死: btn3-6
//   攻击/大招/施法/受击
//   Btn11Skin 全 visible=false,
//   btn5 x302/btn6 x445 溢出
//   皮肤宽 212 照录, kuaijielan1
//   210x210 scale9 13,25,3,6)。
// - bloodBarSkin (40x5, EXML0,
//   JS 赋值 1: app.CharNameLabel
//   构造 new eui.ProgressBar
//   skinName 后立刻
//   labelDisplay.size=14;
//   boolBg 底 + thumb boolRed +
//   labelDisplay size14
//   verticalCenter-9; 构造只
//   addChild 名字标签, _hpBar
//   未见挂树照录待核)。
// - bloodBarSkin2 (238x23,
//   EXML6: MainBottom/MainLock/
//   phone MainCity hpBar +
//   MagicBossInfoShow2/3
//   boss/playerHpBar; 无
//   labelDisplay, m_m_sd_xt_k
//   底 + thumb m_m_sd_xt_bg)。
// - bloodBarSkin3 (355x22,
//   EXML2: MagicBossItem hpBar/
//   DimensionBoss hpBar;
//   boss_xuetiao_bg/1, label
//   size18 visible=false 赋了
//   不显)。
// - bloodBarSkin4 (196x16,
//   EXML1 MagicBossInfoShow
//   playerHpBar; 底 Image
//   source="" 恒空, thumb
//   boss_hp_2 高22 溢出皮肤
//   高16, label visible=false)。
// - bloodBarSkin5 (424x24,
//   EXML1 MagicBossInfoShow
//   bossHpBar; 底 source=""
//   visible=false, thumb
//   boss_hp_1 高22, label
//   size20 0x28ee01 默认
//   "58/199" 残留文案照录)。
// - bloodBarSkin6 (424x17,
//   EXML1 MagicBossInfoShow2
//   bossHpBar; 底 source=""
//   visible=false, thumb
//   kf_cyboss_hp2 scale9
//   10,0,5,17, label size18
//   默认 "58/199")。
// - bloodyelskin (60x4,
//   EXML0/JS0 疑死: boolBg 底
//   + thumb boolyel 黄条 +
//   label size12 黑体
//   verticalCenter-14)。
// 宿主核旧 (赋值照录):
// - eui.Button: icon->iconDisplay
//   source, label->labelDisplay
//   text, 缺部件只存值; 状态
//   up/down/disabled 由触摸与
//   enabled 落, Btn23 selected
//   由 CreateRoleView2.
//   updateRole 手动设: 先 job1-3
//   全 up, gameMode1 时 job1/3
//   隐、job2 selected 且 label
//   借 job1、selected.source=
//   login_zs_1, 否则选中职业
//   selected; boy/girl 按性别
//   selected/up 互斥。
// - eui.ProgressBar: value/
//   maximum/minimum, thumb 宽
//   按 (value-min)/(max-min)
//   百分比 (slideDuration 宿主
//   全设 0 直落), labelDisplay
//   文案默认 labelFunction
//   value+" / "+maximum
//   (eui.min 核), 无 labelDisplay
//   或 visible=false 时赋了
//   不显照录。
// - app.CharNameLabel extends
//   eui.Group: updateMaxHp 只设
//   maximum 不刷新 value;
//   updateHp value=min(t,
//   maximum) 且 visible=true
//   (不设下限钳制); setCharName
//   富文本原文透出;
//   setNameTxtColor 空回白。
// - app.GameSceneView: open/
//   close/destroy 走父类透出,
//   destoryView 旧拼写空函数。
// 未核清: CharNameLabel _hpBar
// 是否别处挂树/UIView2 与
// bloodyelskin 是否有动态引用/
// eui.Button 状态落点细节。
// 无第三方上报/外链/支付在本组
// (Btn0 渠道窗宿主只登记计数,
// 不推进渠道窗), 点击/拖动属
// 交互层只透出。
import { resolveSource }
  from "./exml.mjs";

// [width,height,states,host,
//  exmlRefs,jsRefs,parts]
const S = (width, height, states,
    host, exmlRefs, jsRefs, parts) =>
  ({ width, height, states, host,
    refs: exmlRefs, exmlRefs, jsRefs,
    parts });
const P = (source = null, text = null,
    visible = null) =>
  ({ source, text, visible });

export const ROOT_SKINS = {
  Btn0Skin: S(null, null,
    ["up", "down", "disabled"],
    "eui.Button", 77, 0,
    { iconDisplay: P("") }),
  Btn11Skin: S(130, 50,
    ["up", "down", "disabled"],
    "eui.Button", 9, 0,
    { labelDisplay: P(null, "按钮") }),
  Btn23Skin: S(73, 100,
    ["up", "down", "disabled",
      "selected"],
    "eui.Button", 10, 0,
    { iconDisplay: P("login_nv_1"),
      selected: P(""),
      labelDisplay: P(null, "战士") }),
  GameFightSceneSkin: S(580, 930, [],
    "app.GameSceneView", 0, 1,
    { _mapgBgImge: P("mapmini_png") }),
  UIView2Skin: S(212, 251, [],
    null, 0, 0,
    { btn3: P(null, "攻击", false),
      btn4: P(null, "大招", false),
      btn5: P(null, "施法", false),
      btn6: P(null, "受击", false) }),
  bloodBarSkin: S(40, 5, [],
    "app.CharNameLabel", 0, 1,
    { thumb: P("boolRed"),
      labelDisplay: P(null, "") }),
  bloodBarSkin2: S(238, 23, [],
    "eui.ProgressBar", 6, 0,
    { thumb: P("m_m_sd_xt_bg") }),
  bloodBarSkin3: S(355, 22, [],
    "eui.ProgressBar", 2, 0,
    { thumb: P("boss_json.boss_xuetiao_1"),
      labelDisplay: P(null, "", false) }),
  bloodBarSkin4: S(196, 16, [],
    "eui.ProgressBar", 1, 0,
    { thumb: P("boss_json.boss_hp_2"),
      labelDisplay: P(null, "", false) }),
  bloodBarSkin5: S(424, 24, [],
    "eui.ProgressBar", 1, 0,
    { thumb: P("boss_json.boss_hp_1"),
      labelDisplay: P(null, "58/199") }),
  bloodBarSkin6: S(424, 17, [],
    "eui.ProgressBar", 1, 0,
    { thumb: P("kf_cyboss_hp2"),
      labelDisplay: P(null, "58/199") }),
  bloodyelskin: S(60, 4, [],
    null, 0, 0,
    { thumb: P("boolyel"),
      labelDisplay: P(null, "") }),
};

export const ROOT_HOSTS = [
  "eui.Button", "eui.ProgressBar",
  "app.GameSceneView",
  "app.CharNameLabel",
  "app.CreateRoleView2",
];

const WANT = {};
for (const [name, meta]
    of Object.entries(ROOT_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function rootSkinData({
  skin = "Btn0Skin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = ROOT_SKINS[skin]
    ?? ROOT_SKINS.Btn0Skin;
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
      value: 0, minimum: 0, maximum: 100,
      percent: 0, labelText: null,
      nameText: null, nameColor: null,
      hpBarOnTree: false,
      x: null, y: null,
      touchEnabled: true,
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
  const syncBar = () => {
    st.percent = st.maximum === st.minimum
      ? NaN
      : (st.value - st.minimum)
        / (st.maximum - st.minimum);
    // eui 默认 labelFunction 照录
    st.labelText =
      st.value + " / " + st.maximum;
    const p = part("labelDisplay");
    if (p) {
      p.text = st.labelText;
      mark("labelDisplay");
    }
    if (part("thumb")) mark("thumb");
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "setIcon") {
    st.branch = "Button.icon";
    st.icon = params.value ?? null;
    const p = part("iconDisplay");
    if (p) {
      // Btn23 selected 态图标由
      // EXML source.selected 覆盖,
      // 宿主 icon 只落基础 source
      p.source = st.icon;
      mark("iconDisplay");
    } else eff("iconStoredNoPart");
  } else if (event === "setLabel") {
    st.branch = "Button.label";
    st.label = params.value ?? null;
    const p = part("labelDisplay");
    if (p) {
      p.text = st.label;
      mark("labelDisplay");
    } else eff("labelStoredNoPart");
  } else if (event === "setState") {
    st.branch = "Button.currentState";
    st.currentState = params.value;
    if (skin === "Btn23Skin") {
      const p = part("selected");
      if (p) {
        p.visible =
          st.currentState === "selected";
        mark("selected");
      }
      const ic = part("iconDisplay");
      if (ic && st.currentState
          === "selected")
        eff("iconSelectedSource:"
          + "login_zs_2");
    }
  } else if (event === "selectJob") {
    // CreateRoleView2.updateRole
    st.branch = "CreateRole.updateRole";
    st.currentState = "selected";
    if (params.gameMode === 1) {
      eff("job1job3Hidden");
      st.label = params.borrowLabel
        ?? st.label;
      const lp = part("labelDisplay");
      if (lp) {
        lp.text = st.label;
        mark("labelDisplay");
      }
      const p = part("selected");
      if (p) {
        p.source = "login_zs_1";
        p.visible = true;
        mark("selected");
      }
    } else {
      const p = part("selected");
      if (p) {
        p.visible = true;
        mark("selected");
      }
    }
    eff("playRoleMc");
  } else if (event === "setValue") {
    st.branch = "ProgressBar.value";
    if (params.maximum !== undefined)
      st.maximum = params.maximum;
    if (params.minimum !== undefined)
      st.minimum = params.minimum;
    st.value = params.value;
    syncBar();
  } else if (event === "updateMaxHp") {
    st.branch = "CharNameLabel.updateMaxHp";
    st.maximum = params.value;
    // 只设 maximum 不刷新 value 照录
  } else if (event === "updateHp") {
    st.branch = "CharNameLabel.updateHp";
    st.value = Math.min(params.value,
      st.maximum);
    st.hostVisible = true;
    syncBar();
  } else if (event === "setCharName") {
    st.branch = "CharNameLabel.setCharName";
    st.nameText = params.value ?? null;
    eff("nameTextFlowRaw");
  } else if (event === "setNameTxtColor") {
    st.branch =
      "CharNameLabel.setNameTxtColor";
    st.nameColor = params.value
      ? params.value : 16777215;
  } else if (event === "mapBg") {
    st.branch = "GameScene.mapgBgImge";
    const p = part("_mapgBgImge");
    if (p) {
      p.visible = !!params.visible;
      mark("_mapgBgImge");
    }
    st.x = params.x ?? null;
    st.y = params.y ?? null;
  } else if (event === "initUI") {
    st.branch = "GameSceneView.initUI";
    st.touchEnabled = false;
    eff("addMapChild");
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

export function rootListItemsFor(data) {
  // 本组无 List 部件
  return () => null;
}

export function rootSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v)
    : "none";
}

// 把数据赋值到绘制清单:
// iconDisplay/thumb/_mapgBgImge/
// selected 落 source, labelDisplay
// 落 text, btn3-6/selected 落
// visible; Btn11 无 id 底图与
// bloodBar 底图恒默认不赋值。
export function applyRootSkinData(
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
      value: data.value,
      percent: data.percent,
      labelText: data.labelText };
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
