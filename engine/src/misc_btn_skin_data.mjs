// common 其余按钮小皮肤组
// (十一皮肤) 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写
// 第一百二十九步): Btn*/MainBtn*
// 两组之后 common 目录剩余的
// 按钮类皮肤, 此前各窗只引用
// 皮肤名/宿主, 无独立赋值层。
// 皮肤与宿主核旧 EXML +
// main.min.js (引用数=EXML
// 精确引号计数不含皮肤自身
// class + JS skinName 赋值):
// - ButtonCloseSkin (26x26,
//   EXML5: UIViewFrame/Frame2/
//   ForgeRefiningShowAttr/
//   State/VipPrivilege 的
//   e:Button btn_close; 本皮
//   无 states, 内嵌 e:Button
//   btn_close 带内联皮肤
//   up/down/disabled, 底图
//   btn_guanbi 三态同图 +
//   labelDisplay size35)。
//   宿主 eui.Button label/icon
//   先存值 partAdded 补落,
//   但本皮无 labelDisplay/
//   iconDisplay 部件 (内嵌
//   按钮的 labelDisplay 在
//   内层), 宿主 label 永不
//   落到内层照录。
// - CloseButtonSkin (26x26,
//   EXML6: BagBatchUse/
//   BagItemSplit/GaimItemWin/
//   Equip/Meridians/
//   VipGaimItemWin 的 e:Button
//   btn_close 等, 其中两处
//   label="Button"、一处
//   label="取  消" icon=
//   "btn_0"; states up/down/
//   disabled, 唯一无 id 图
//   btn_guanbi/down 态
//   btn_guanbi2)。无
//   labelDisplay/iconDisplay
//   部件, label/icon 只存
//   值永不显照录。
// - CommonBtnSkin (无宽高,
//   EXML1 role/equip/
//   ButtonRoleSkin 内嵌
//   e:Button + JS1
//   app.ButtonStateElement
//   extends eui.Button 构造
//   默认皮肤; states up/down,
//   bg/bg0 空 source 居中,
//   bg0 visible.up=false 即
//   只 down 态显, redDot
//   app.RedDotControl 20x20
//   x39.67 y1.99 默认隐)。
//   宿主逻辑见下。
// - ChatBtnMenuSkin (55x25,
//   EXML1 chat/ChatMenuSkin
//   gList itemRendererSkin
//   Name, 宿主 app.ChatMenu
//   Item extends BaseItem
//   Render, ChatMenuView
//   createChildren 设
//   itemRenderer + 数据
//   [chat_t_2_1,6_1,3_1,4_1,
//   5_1] 五串; 无 states,
//   底图 button_lt, btnIcon
//   默认 chat_json.chat_t_3_1
//   x6 y3)。dataChanged:
//   btnIcon.source=this.data
//   (数据即字符串, null 落
//   null 不抛), onClick 空。
// - ChatBtnBigMenuSkin
//   (93x41, EXML1 chat/
//   ChatWinMenuSkin gList
//   itemRendererSkinName,
//   宿主 app.ChatWinMenuItem
//   extends BaseItemRender,
//   数据 language_Chat_Menu_
//   List; 无 states, 底图
//   button_lt3, labelDisplay
//   默认 text="button"
//   size18 0xEBC592)。
//   dataChanged:
//   labelDisplay.text=data。
// - ShortcutKeyBtnSkin
//   (60x59, EXML 十二处全在
//   ShortcutKeySetViewSkin
//   注释内不生效 + JS1
//   app.ShortcutKeyView
//   extends BaseView 构造
//   默认皮肤, 实际由
//   ShortcutKeySetView 代码
//   建 btnArr 用; 无 states,
//   effect anjian_guang 默认
//   隐, 底图 anjian_bg, icon
//   anjian_sz 56x59,
//   labelDisplay size18
//   0xA05245 bold 默认空)。
//   宿主逻辑见下。
// - 疑死皮肤 (EXML/JS 均无
//   引用照录): ButtonAttr
//   Skin (34x71 states up/
//   down, 底图 btn_shuxing_bg
//   两态同图, img
//   btn_shuxing_1 x8 y9),
//   ButtonReturnSkin (60x60
//   states down,up 顺序照录,
//   内嵌 btn_return 内联皮
//   btn_fanhui 三态同图,
//   down 态宿主 scale0.95),
//   ButtonUISkin (69x68 无
//   states, 内嵌 btn_return
//   默认 visible=false +
//   btn_close, 两内联皮同
//   上), chatBtnSkin (46x20
//   states up/down, gp 内
//   yeqian_liaotian2 底 +
//   yeqian_liaotian1
//   visible.up=false 只
//   down 显 + tarText 空
//   source; app.ChatBtnItem
//   有同名 tarText 部件
//   dataChanged 按
//   data.selected 落
//   down/up 图, 但无
//   skinName/itemRenderer
//   证据链到本皮, 只登记
//   疑似宿主不推进),
//   RuleButton (32x32 states
//   up/down/disabled,
//   buttonIcon rule_btn
//   三态同图 down scale
//   0.95; 类名无 Skin 后缀
//   照录)。
// 宿主核旧 (赋值照录):
// - eui.Button 基类同 Btn 组:
//   label/icon 先存值,
//   partAdded 补落部件;
//   状态 enabled?touch
//   Captured?down:up:
//   disabled, 请求态不在
//   states 内落基础属性
//   (ButtonClose/ButtonUI/
//   ChatBtnMenu/BigMenu/
//   Shortcut 无 states,
//   CommonBtn/ButtonAttr/
//   chatBtn 无 disabled)。
// - ButtonStateElement:
//   applyFunc 构造 null,
//   setBackFunc(t,e,i) 只存
//   applyFunc/targetObj,
//   第三参 i 忽略照录。
//   childrenCreated:
//   redDot.visible=false,
//   挂 TOUCH_TAP onClickFunc,
//   再按 _btnId 且 targetObj
//   是 RoleView 时给 redDot
//   设 updateShowFunctions
//   (4 时尚/6·7 技能/14·16
//   强化/12 祝福/13 四象/
//   2 官职/18 鬼/8 经脉/
//   20 兵魂/22 字诀, 6 另设
//   param=职业, 7 param=null,
//   其余 btnId 不设);
//   redDot 部件缺失读
//   .visible 抛错。
//   setImagePath(t=null):
//   t 非 null 才 bg.source=t、
//   bg0.source=t+"2" (down
//   图靠后缀 2 约定), null
//   两图残留不清除照录。
//   onClickFunc: !isOpen 时
//   读 SystemOpen[btnId].name
//   弹提示返回 (配置缺失
//   抛错), 否则 applyFunc
//   非空才 call(targetObj,
//   currentTarget)。
//   refresh: redDot 在才
//   delayUpdateShow 守卫。
//   setCurState 直设
//   currentState (可设
//   states 外值照录)。
//   destroy: applyFunc 置
//   null, 摘 tap 监听,
//   targetObj 不清照录。
// - ShortcutKeyView:
//   iconArr 十三图 anjian_
//   1-6/q/w/e/r/t/y/sz。
//   childrenCreated:
//   effect.visible=false +
//   挂 touch onTouch (发
//   SHORTCUTKEY_SET
//   [id,skillId], 只透出)。
//   id setter: 两分支同形
//   ——icon.visible=true、
//   labelDisplay 隐且 text
//   清空, 仅 icon.source
//   取 iconArr[t] 或越界
//   回退 iconArr[12]
//   anjian_sz; 部件缺失
//   抛错。label setter
//   (覆盖 BaseView): label
//   Display.text=t 且显,
//   icon.source=null 且隐
//   ——与 id setter 互斥
//   切换照录。effectBg
//   直通 effect.visible。
//   skillId 只存值。
//   destory (旧拼写照录):
//   effect/icon source 置
//   null, iconArr 清空置
//   null, labelDisplay 不
//   清照录。
// - ChatBtnItem (疑似宿主):
//   dataChanged->loadData,
//   data null 读 .selected
//   抛错, selected 真落
//   data.down 否则 data.up。
// 未核清: 五疑死皮肤是否
// 有 EXML/JS 外动态引用
// (现证据无)/chatBtnSkin
// 与 ChatBtnItem 链接/
// ButtonRoleSkin 宿主窗
// 赋值/SystemOpen 配置
// 本体。无第三方上报/外链/
// 支付在本组。
import { resolveSource }
  from "./exml.mjs";

// [width,height,states,host,
//  exmlRefs,jsRefs,parts]
// parts: id->[source,text,
// visible] (null=皮肤未写)
const S = (width, height, states,
    host, exmlRefs, jsRefs, parts) =>
  ({ width, height, states, host,
    refs: exmlRefs + jsRefs,
    exmlRefs, jsRefs, parts });
const P = (source = null, text = null,
    visible = null) =>
  ({ source, text, visible });

export const MISC_BTN_SKINS = {
  ButtonAttrSkin: S(34, 71,
    ["up", "down"], "eui.Button", 0, 0,
    { img: P("btn_shuxing_1") }),
  ButtonCloseSkin: S(26, 26, [],
    "eui.Button", 5, 0,
    { btn_close: P(null, "") }),
  ButtonReturnSkin: S(60, 60,
    ["down", "up"], "eui.Button", 0, 0,
    { btn_return: P(null, "") }),
  ButtonUISkin: S(69, 68, [],
    "eui.Button", 0, 0,
    { btn_return: P(null, "", false),
      btn_close: P(null, "") }),
  CloseButtonSkin: S(26, 26,
    ["up", "down", "disabled"],
    "eui.Button", 6, 0, {}),
  CommonBtnSkin: S(null, null,
    ["up", "down"],
    "app.ButtonStateElement", 1, 1,
    { bg: P(""), bg0: P(""),
      redDot: P(null, null, false) }),
  chatBtnSkin: S(46, 20,
    ["up", "down"],
    "app.ChatBtnItem?", 0, 0,
    { gp: P(null), tarText: P("") }),
  ChatBtnMenuSkin: S(55, 25, [],
    "app.ChatMenuItem", 1, 0,
    { btnIcon: P("chat_json.chat_t_3_1") }),
  ChatBtnBigMenuSkin: S(93, 41, [],
    "app.ChatWinMenuItem", 1, 0,
    { labelDisplay: P(null, "button") }),
  ShortcutKeyBtnSkin: S(60, 59, [],
    "app.ShortcutKeyView", 0, 1,
    { effect: P("anjian_guang", null,
        false),
      icon: P("anjian_sz"),
      labelDisplay: P(null, "") }),
  RuleButton: S(32, 32,
    ["up", "down", "disabled"],
    "eui.Button", 0, 0,
    { buttonIcon: P("rule_btn") }),
};
// ShortcutKeyBtnSkin EXML
// 十二处引用全在注释内,
// 有效引用 0 照录。
MISC_BTN_SKINS.ShortcutKeyBtnSkin
  .exmlCommentRefs = 12;
MISC_BTN_SKINS.chatBtnSkin
  .suspectedHost = true;

export const MISC_BTN_HOSTS = [
  "eui.Button",
  "app.ButtonStateElement",
  "app.ChatMenuItem",
  "app.ChatWinMenuItem",
  "app.ShortcutKeyView",
  "app.ChatBtnItem?",
];

// ButtonStateElement
// childrenCreated btnId ->
// redDot.updateShowFunctions
export const COMMON_BTN_RED_FUNCS = {
  2: "edHC.getOfficeRed",
  4: "rTRv.isSatisFashionAct",
  6: "NGcJ.getJobSkillredDot",
  7: "NGcJ.getJobSkillredDot",
  8: "MeridiansMgr.getDot",
  12: "BlessMgr.isCanBless",
  13: "StrengthenMgr.fourImageRed",
  14: "StrengthenMgr.isEnoughStrengthened",
  16: "StrengthenMgr.isSatisStrengthened",
  18: "GhostMgr.getRed",
  20: "SoldierSoulMgr.getWeaponRed",
  22: "WordFormulaManager.getViewRed",
};

export const SHORTCUT_ICONS = [
  "anjian_1", "anjian_2", "anjian_3",
  "anjian_4", "anjian_5", "anjian_6",
  "anjian_q", "anjian_w", "anjian_e",
  "anjian_r", "anjian_t", "anjian_y",
  "anjian_sz",
];

const WANT = {};
for (const [name, meta]
    of Object.entries(MISC_BTN_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function miscBtnSkinData({
  skin = "CommonBtnSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = MISC_BTN_SKINS[skin]
    ?? MISC_BTN_SKINS.CommonBtnSkin;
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
      label: "", icon: null,
      enabled: true, touchCaptured: false,
      requestedState: null,
      effectiveState: null,
      currentState: null,
      btnId: null, isOpen: null,
      applyFunc: null, targetObj: null,
      redFunc: null, redParam: undefined,
      tapListener: false,
      id: null, skillId: null,
      iconArr: [...SHORTCUT_ICONS],
      data: undefined };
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
  const fail = (stage) => {
    st.threw = true;
    st.throwStage = stage;
    st.branch = event ?? hostName;
  };
  const eff = (s) => st.effects.push(s);
  const part = (id) =>
    hostHas[id] && st.parts[id]
      ? st.parts[id] : null;

  const syncState = () => {
    st.requestedState = st.enabled
      ? (st.touchCaptured ? "down" : "up")
      : "disabled";
    st.effectiveState =
      meta.states.includes(st.requestedState)
        ? st.requestedState : "base";
    // CommonBtn bg0 visible.up=
    // false, 只 down 态显
    if (skin === "CommonBtnSkin"
        && st.parts.bg0)
      st.parts.bg0.visible =
        st.requestedState === "down";
  };
  const setLabel = (value) => {
    st.label = value;
    const p = part("labelDisplay");
    if (p) {
      p.text = value;
      mark("labelDisplay");
    } else eff("labelStoredNoPart");
  };
  const setIcon = (value) => {
    st.icon = value;
    const p = part("iconDisplay");
    if (p) {
      p.source = value;
      mark("iconDisplay");
    } else eff("iconStoredNoPart");
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "setLabel"
      && hostName !== "app.ShortcutKeyView") {
    st.branch = hostName + ".label";
    setLabel(params.value ?? "");
  } else if (event === "setIcon") {
    st.branch = hostName + ".icon";
    setIcon(params.value ?? null);
  } else if (event === "partAdded") {
    st.branch = hostName + ".partAdded";
    if (params.part === "labelDisplay"
        && st.parts.labelDisplay) {
      st.parts.labelDisplay.text = st.label;
      mark("labelDisplay");
    } else if (params.part === "iconDisplay"
        && st.parts.iconDisplay) {
      st.parts.iconDisplay.source = st.icon;
      mark("iconDisplay");
    }
  } else if (event === "touchBegin") {
    st.branch = hostName + ".onTouchBegin";
    st.touchCaptured = true;
    eff("stageListeners");
  } else if (event === "touchEnd") {
    st.branch = hostName + ".onStageTouchEnd";
    if (params.inside) eff("buttonReleased");
    st.touchCaptured = false;
  } else if (event === "touchCancel") {
    st.branch = hostName + ".onTouchCancle";
    st.touchCaptured = false;
  } else if (event === "setEnabled") {
    st.branch = hostName + ".enabled";
    st.enabled = !!params.value;
  } else if (event === "childrenCreated"
      && hostName === "app.ButtonStateElement") {
    st.branch = "ButtonStateElement.childrenCreated";
    if (params.btnId !== undefined)
      st.btnId = params.btnId;
    const rd = part("redDot");
    if (!rd) {
      fail("redDot.visible");
    } else {
      rd.visible = false;
      mark("redDot");
      st.tapListener = true;
      eff("addTapListener");
      const fn = COMMON_BTN_RED_FUNCS[st.btnId];
      if (fn && params.targetIsRoleView) {
        st.redFunc = fn;
        if (st.btnId === 6)
          st.redParam = params.job ?? null;
        else if (st.btnId === 7)
          st.redParam = null;
        eff("redDot.updateShowFunctions=" + fn);
      }
    }
  } else if (event === "setBackFunc"
      && hostName === "app.ButtonStateElement") {
    st.branch = "ButtonStateElement.setBackFunc";
    st.applyFunc = params.func ?? null;
    st.targetObj = params.target ?? null;
    // 第三参忽略照录
  } else if (event === "setImagePath"
      && hostName === "app.ButtonStateElement") {
    st.branch = "ButtonStateElement.setImagePath";
    const t = params.value ?? null;
    if (t != null) {
      const bg = part("bg");
      if (!bg) fail("bg.source");
      else {
        bg.source = t;
        mark("bg");
        const bg0 = part("bg0");
        if (!bg0) fail("bg0.source");
        else {
          bg0.source = t + "2";
          mark("bg0");
        }
      }
    } else eff("imagePathNullNoop");
  } else if (event === "onClickFunc"
      && hostName === "app.ButtonStateElement") {
    st.branch = "ButtonStateElement.onClickFunc";
    if (params.btnId !== undefined)
      st.btnId = params.btnId;
    if (params.isOpen !== undefined)
      st.isOpen = params.isOpen;
    if (!st.isOpen) {
      if (params.systemOpenName == null)
        fail("SystemOpen[btnId].name");
      else eff("tip:" + params.systemOpenName);
    } else if (st.applyFunc != null) {
      eff("applyFunc.call(targetObj,btn)");
    }
  } else if (event === "refresh"
      && hostName === "app.ButtonStateElement") {
    st.branch = "ButtonStateElement.refresh";
    if (part("redDot"))
      eff("redDot.delayUpdateShow");
    else eff("redDotGuardSkip");
  } else if (event === "setCurState"
      && hostName === "app.ButtonStateElement") {
    st.branch = "ButtonStateElement.setCurState";
    st.currentState = params.value ?? null;
  } else if (event === "destroy"
      && hostName === "app.ButtonStateElement") {
    st.branch = "ButtonStateElement.destroy";
    st.applyFunc = null;
    st.tapListener = false;
    eff("removeTapListener");
    // targetObj 不清照录
  } else if (event === "childrenCreated"
      && hostName === "app.ShortcutKeyView") {
    st.branch = "ShortcutKeyView.childrenCreated";
    const ef = part("effect");
    if (!ef) fail("effect.visible");
    else {
      ef.visible = false;
      mark("effect");
      st.tapListener = true;
      eff("addTouchListener");
    }
  } else if (event === "setId"
      && hostName === "app.ShortcutKeyView") {
    st.branch = "ShortcutKeyView.id";
    st.id = params.value ?? null;
    const icon = part("icon");
    const lab = part("labelDisplay");
    if (!icon) fail("icon.visible");
    else if (!lab) fail("labelDisplay.visible");
    else {
      icon.visible = true;
      icon.source = st.iconArr?.[st.id]
        ?? SHORTCUT_ICONS[12];
      mark("icon");
      lab.visible = false;
      lab.text = "";
      mark("labelDisplay");
    }
  } else if (event === "setLabel"
      && hostName === "app.ShortcutKeyView") {
    st.branch = "ShortcutKeyView.label";
    st.label = params.value ?? "";
    const lab = part("labelDisplay");
    const icon = part("icon");
    if (!lab) fail("labelDisplay.text");
    else if (!icon) fail("icon.source");
    else {
      lab.text = st.label;
      lab.visible = true;
      mark("labelDisplay");
      icon.source = null;
      icon.visible = false;
      mark("icon");
    }
  } else if (event === "setEffectBg"
      && hostName === "app.ShortcutKeyView") {
    st.branch = "ShortcutKeyView.effectBg";
    const ef = part("effect");
    if (!ef) fail("effect.visible");
    else {
      ef.visible = !!params.value;
      mark("effect");
    }
  } else if (event === "setSkillId"
      && hostName === "app.ShortcutKeyView") {
    st.branch = "ShortcutKeyView.skillId";
    st.skillId = params.value ?? null;
  } else if (event === "onTouch"
      && hostName === "app.ShortcutKeyView") {
    st.branch = "ShortcutKeyView.onTouch";
    eff(`sendEvent:SHORTCUTKEY_SET[${st.id},${st.skillId}]`);
  } else if (event === "destory"
      && hostName === "app.ShortcutKeyView") {
    st.branch = "ShortcutKeyView.destory";
    const ef = part("effect");
    const icon = part("icon");
    if (!ef) fail("effect.source");
    else if (!icon) fail("icon.source");
    else {
      ef.source = null;
      mark("effect");
      icon.source = null;
      mark("icon");
      st.iconArr = null;
      eff("removeTouchListener");
      // labelDisplay 不清照录
    }
  } else if (event === "dataChanged"
      && hostName === "app.ChatMenuItem") {
    st.branch = "ChatMenuItem.dataChanged";
    st.data = params.data ?? null;
    const p = part("btnIcon");
    if (!p) fail("btnIcon.source");
    else {
      p.source = st.data;
      mark("btnIcon");
    }
  } else if (event === "dataChanged"
      && hostName === "app.ChatWinMenuItem") {
    st.branch = "ChatWinMenuItem.dataChanged";
    st.data = params.data ?? null;
    const p = part("labelDisplay");
    if (!p) fail("labelDisplay.text");
    else {
      p.text = st.data;
      mark("labelDisplay");
    }
  } else if (event === "dataChanged"
      && hostName === "app.ChatBtnItem?") {
    st.branch = "ChatBtnItem.loadData";
    st.data = params.data ?? null;
    if (st.data == null) {
      fail("data.selected");
    } else {
      const p = part("tarText");
      if (!p) fail("tarText.source");
      else {
        p.source = st.data.selected
          ? st.data.down : st.data.up;
        mark("tarText");
      }
    }
  } else if (event === "onClick") {
    st.branch = hostName + ".onClick";
    eff("emptyOnClick");
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  syncState();
  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id))
    .length;
  st.redDots = st.parts.redDot?.visible
    ? 1 : 0;
  return st;
}

export function miscBtnListItemsFor(data) {
  // 本组皮肤本身无 List
  // (ChatBtnMenu/BigMenu 是
  // List 的 itemRenderer 皮肤)
  return () => null;
}

export function miscBtnSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v)
    : "none";
}

// 把数据赋值到绘制清单:
// bg/bg0/btnIcon/tarText/
// effect/icon/img/buttonIcon
// 落 source+visible,
// labelDisplay/btn_close/
// btn_return 落 text,
// redDot/gp 落 visible;
// 状态只透出 runtimeData。
export function applyMiscBtnSkinData(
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
      label: data.label, icon: data.icon,
      btnId: data.btnId,
      requestedState: data.requestedState,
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
