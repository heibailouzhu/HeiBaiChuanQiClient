// common Btn*Skin 组 (三十二
// 皮肤) 1:1 界面赋值层
// (2026-12-31, 1:1 界面重写
// 第一百二十七步): 此前各窗
// 只引用皮肤名/宿主, 无独立
// 赋值层。皮肤与宿主核旧
// EXML + main.min.js +
// eui.min.js (引用数=EXML
// skinName/itemRendererSkin
// Name 精确引号计数+JS
// skinName 赋值计数, 不含
// MainBtn* 子串污染):
// - eui.Button 宿主: Btn9Skin
//   (EXML142/JS5, 本体通用
//   按钮, labelDisplay "button"
//   无宽高, 另 RankRightMenu
//   Item 与一处 List item
//   Renderer 同皮)、Btn26Skin
//   (EXML41 其中渠道36/本体5,
//   iconDisplay 空 137x56)、
//   Btn32Skin (27, label)、
//   Btn30Skin (6, label 空,
//   bg btn_apay 本体转生/冲穴/
//   升级/兑换绑金)、Btn4Skin
//   (4, label "整  理" 无宽高)、
//   Btn22Skin (2, label+icon
//   shangjiantou2)、Btn10Skin
//   (1, label/iconDisplay 皮肤
//   默认 visible=false, Button
//   赋 label/icon 只改 text/
//   source 不拨 visible, 永不
//   显照录)、BtnResurrection
//   Skin (EXML3/JS1, current
//   State="down" 设计态,
//   JS 动态建 Button 赋 label)、
//   Btn2Skin (EXML1/JS1,
//   app.ChatMenuBtnItem extends
//   eui.Button 无覆写, icon
//   Display+ImageDisplay 后者
//   非部件永不赋)、Btn6Skin
//   (JS1, app.UnfoldBtnItem
//   extends eui.Button; 皮肤
//   class="btn6Skin" 小写 b
//   且无 states, JS 赋 skinName
//   ="Btn6Skin" 大写 B 大小写
//   不一致照录, labelDisplay
//   默认隐)、Btn17/18/19/20
//   Skin (各1, app.FashionBtn
//   ItemView extends eui.Button,
//   皮肤部件 id="icon" 非
//   iconDisplay; children
//   Created 赋 this.icon=""
//   只存 _icon、iconDisplay
//   为 null 不落皮肤, sz_btn
//   1-4 原图照显怪癖)、
//   Btn31Skin (EXML4 全在
//   allPlatformFuli 渠道窗,
//   本体无宿主, 渠道不要只
//   登记不推进渠道窗)。
// - eui.ToggleButton 宿主:
//   Btn13Skin (2, 无 label/
//   icon 部件, com_btn_xiala
//   1/2 状态图)、Btn24/25Skin
//   (各1, tq_tab1/2, 25 为
//   scaleX=-1 镜像, label 状态
//   色)。三者 states 均只有
//   up,down。
// - ItemRenderer/TabBar 宿主:
//   Btn3Skin (TabBar item
//   RendererSkinName 1, label
//   Display text="{data}" 绑定,
//   states up/down/disabled,
//   visible.up=false 的
//   bagbtn_2 选中层)、
//   BtnTabSkin2 (TabBar 2,
//   label "已装备" 无 {data}
//   绑定、redPoint 默认隐且
//   无代码赋值永不显)、
//   Btn14Skin (JS1, app.Shop
//   BuyBtnView extends eui.
//   ItemRenderer, iconDisplay
//   默认 itemIcon 13123/label
//   "140", width.down=93
//   height.down=41 仅 down 态
//   有设计尺寸)。
// - app.BtnItem (extends eui.
//   Component 非 Button) 宿主
//   Btn15Skin (EXML1/JS1, icon
//   btn_9/label "25级打宝"/
//   lock/select 默认隐; begin/
//   end="btn_9" 字段无读取
//   点疑死字段)。
// - 无引用疑死皮肤照录 (EXML/
//   JS 均 0): Btn1Skin (95x41
//   iconDisplay 空, up/down/
//   disabled)、Btn5Skin (55x25
//   label "label")、Btn7Skin
//   (高25.5 label "（点击
//   设置）" 无底图)、Btn8Skin
//   (141x52 icon t_sz_jc,
//   disabled 图)、Btn12Skin
//   (93x41 btn_0/1+icon 空)、
//   Btn16Skin (86x37 label
//   "强 化"+redDot 默认隐)、
//   Btn21Skin (161x57 label
//   "全  部", disabled 同 down
//   图)、BtnTabSkin (label
//   "{data}" 竖排页签)、
//   BtnTabSkin1 (86x30 label
//   "签到26次"+redPoint 隐)、
//   btn11Skin (class="Main.
//   Btn11Skin" 84x28 icon
//   t_b_quanti+red 红点默认
//   显; 与 web/Btn11Skin 非
//   common 同名皮肤不同文件,
//   EXML "Btn11Skin" 9 处
//   Button 指向后者不在本组)。
// 宿主核旧 (赋值照录):
// - eui.Button: _label=""/_icon
//   =null/touchChildren=false;
//   label/icon setter 先存值,
//   部件在才落 labelDisplay.
//   text/iconDisplay.source,
//   partAdded 时补落存值 (部件
//   缺失不丢值)。getCurrent
//   State: enabled?touch
//   Captured?"down":"up":
//   "disabled"; 多数皮肤无
//   disabled 态, 请求态不在
//   states 内时无状态覆盖、
//   落基础属性 (effective
//   记 base)。touchBegin 挂
//   舞台 cancel/end+touch
//   Captured=true; touchEnd
//   含目标才 buttonReleased
//   (Button 本体空实现, 点击
//   事件由宿主窗监听只透出),
//   随后 touchCaptured=false;
//   cancel 只清 captured。
// - eui.ToggleButton: selected
//   默认 false/autoSelected
//   true; getCurrentState 先
//   Button 态, selected 时
//   态+"AndSelected" 皮肤有
//   才用, 否则 disabled 保持
//   disabled、其余落 down
//   (本组皮肤均无 AndSelected,
//   选中=down 照录); button
//   Released 时 autoSelected
//   翻 selected+派 CHANGE。
// - eui.ItemRenderer: data
//   setter 存值+派 PROPERTY
//   CHANGE+dataChanged;
//   selected setter 只在变化
//   时 invalidateState; get
//   CurrentState: up 起, !
//   enabled 落 disabled, 但
//   touchCaptured 后覆写 down
//   (禁用仍可 down, 与 Button
//   口径不同怪癖), selected
//   同 Toggle 落 down/disabled
//   保持。Btn3/BtnTab label
//   "{data}" 绑定随 data 落
//   text; BtnTabSkin2 无绑定
//   label 不随 data 变。
// - ShopBuyBtnView/RankRight
//   MenuItem dataChanged:
//   visible=null!=data 后,
//   iconDisplay/labelDisplay
//   在且 data.source/text 真
//   才赋 (空串/假值残留旧值);
//   data=null 且部件在时读
//   data.source/text 抛错照录
//   (visible 已先落 false)。
// - BtnItem.setData(t): visible
//   =1==t.ZbzdY, lock.visible
//   =0==t.isOpen, labelDisplay
//   .textColor=0==isOpen?
//   8420211:15779990, label
//   Display.text=t.data.name,
//   select.visible=1==t.select
//   (t/data 缺失抛错照录);
//   destroy: lock.source=""/icon
//   .source=""/labelDisplay.
//   text="" + 池回收透出。
// - FashionBtnItemView.setData
//   只存 roleAction/callFunc/
//   targetObj, TOUCH_TAP 调
//   callFunc(targetObj,role
//   Action) 只透出不复刻。
// 未核清: 死皮肤是否有 EXML/
// JS 外动态引用 (现证据无)/
// Btn6 大小写 skinName 运行时
// 是否命中注册表/BtnItem
// begin/end 读取方/各 Button
// 点击处理 (宿主窗本体, 不在
// 本层)。无第三方上报/外链/
// 支付在本组 (Btn31 渠道窗
// 本体不推进)。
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

export const BTN_SKINS = {
  Btn1Skin: S(95, 41,
    ["up", "down", "disabled"],
    "eui.Button", 0, 0,
    { iconDisplay: P("") }),
  Btn2Skin: S(74, 26, ["up", "down"],
    "app.ChatMenuBtnItem", 1, 1,
    { iconDisplay: P("m_chat_t_jiantou"),
      ImageDisplay: P("m_chat_t_fujin") }),
  Btn3Skin: S(null, null,
    ["up", "down", "disabled"],
    "eui.ItemRenderer", 1, 0,
    { labelDisplay: P(null, "{data}") }),
  Btn4Skin: S(null, null, ["up", "down"],
    "eui.Button", 4, 0,
    { labelDisplay: P(null, "整  理") }),
  Btn5Skin: S(55, 25, ["up", "down"],
    "eui.Button", 0, 0,
    { labelDisplay: P(null, "label") }),
  Btn6Skin: S(46, 20, [],
    "app.UnfoldBtnItem", 0, 1,
    { labelDisplay: P(null, "Label", false),
      iconDisplay: P("chat_t_7") }),
  Btn7Skin: S(null, 25.5, ["up", "down"],
    "eui.Button", 0, 0,
    { labelDisplay: P(null, "（点击设置）") }),
  Btn8Skin: S(141, 52,
    ["up", "down", "disabled"],
    "eui.Button", 0, 0,
    { iconDisplay: P("t_sz_jc") }),
  Btn9Skin: S(null, null, ["up", "down"],
    "eui.Button", 142, 5,
    { labelDisplay: P(null, "button") }),
  Btn10Skin: S(74, 26, ["up", "down"],
    "eui.Button", 1, 0,
    { iconDisplay:
        P("chat_json.shangjiantou", null, false),
      labelDisplay: P(null, "附近", false) }),
  Btn12Skin: S(93, 41, ["up", "down"],
    "eui.Button", 0, 0,
    { iconDisplay: P("") }),
  Btn13Skin: S(null, null, ["up", "down"],
    "eui.ToggleButton", 2, 0, {}),
  Btn14Skin: S(null, null, ["up", "down"],
    "app.ShopBuyBtnView", 0, 1,
    { labelDisplay: P(null, "140"),
      iconDisplay: P("itemIcon_json.13123") }),
  Btn15Skin: S(null, null, ["up", "down"],
    "app.BtnItem", 1, 1,
    { icon: P("btn_9"),
      labelDisplay: P(null, "25级打宝"),
      lock: P("common_lock", null, false),
      select: P("t_b_xuanfu", null, false) }),
  Btn16Skin: S(86, 37, ["up", "down"],
    "eui.Button", 0, 0,
    { labelDisplay: P(null, "强 化"),
      redDot: P(null, null, false) }),
  Btn17Skin: S(50, 52, ["up", "down"],
    "app.FashionBtnItemView", 1, 0,
    { icon: P("sz_btn_1") }),
  Btn18Skin: S(50, 52, ["up", "down"],
    "app.FashionBtnItemView", 1, 0,
    { icon: P("sz_btn_2") }),
  Btn19Skin: S(50, 52, ["up", "down"],
    "app.FashionBtnItemView", 1, 0,
    { icon: P("sz_btn_3") }),
  Btn20Skin: S(50, 52, ["up", "down"],
    "app.FashionBtnItemView", 1, 0,
    { icon: P("sz_btn_4") }),
  Btn21Skin: S(161, 57,
    ["up", "down", "disabled"],
    "eui.Button", 0, 0,
    { labelDisplay: P(null, "全  部") }),
  Btn22Skin: S(93, 41, ["up", "down"],
    "eui.Button", 2, 0,
    { labelDisplay: P(null, "button"),
      iconDisplay: P("shangjiantou2") }),
  Btn24Skin: S(122, 40, ["up", "down"],
    "eui.ToggleButton", 1, 0,
    { labelDisplay: P(null, "button") }),
  Btn25Skin: S(122, 40, ["up", "down"],
    "eui.ToggleButton", 1, 0,
    { labelDisplay: P(null, "button") }),
  Btn26Skin: S(137, 56, ["up", "down"],
    "eui.Button", 41, 0,
    { iconDisplay: P("") }),
  Btn30Skin: S(113, 46, ["up", "down"],
    "eui.Button", 6, 0,
    { labelDisplay: P(null, "") }),
  Btn31Skin: S(144, 67, ["up", "down"],
    "eui.Button", 4, 0,
    { iconDisplay: P("") }),
  Btn32Skin: S(139, 51, ["up", "down"],
    "eui.Button", 27, 0,
    { labelDisplay: P(null, "button") }),
  BtnResurrectionSkin: S(95, 34,
    ["up", "down"], "eui.Button", 3, 1,
    { labelDisplay: P(null, "回城复活") }),
  BtnTabSkin: S(null, null, ["up", "down"],
    "eui.ItemRenderer", 0, 0,
    { labelDisplay: P(null, "{data}") }),
  BtnTabSkin1: S(86, 30, ["up", "down"],
    "eui.ItemRenderer", 0, 0,
    { labelDisplay: P(null, "签到26次"),
      redPoint: P(null, null, false) }),
  BtnTabSkin2: S(112, 47, ["up", "down"],
    "eui.ItemRenderer", 2, 0,
    { labelDisplay: P(null, "已装备"),
      redPoint: P(null, null, false) }),
  btn11Skin: S(84, 28,
    ["up", "down", "disabled"],
    "eui.Button", 0, 0,
    { iconDisplay: P("t_b_quanti"),
      red: P() }),
};
// Btn26 渠道引用 36/本体 5;
// Btn31 四引用全渠道窗。
BTN_SKINS.Btn26Skin.channelRefs = 36;
BTN_SKINS.Btn31Skin.channelRefs = 4;

export const BTN_HOSTS = [
  "eui.Button", "eui.ToggleButton",
  "eui.ItemRenderer",
  "app.ChatMenuBtnItem",
  "app.UnfoldBtnItem",
  "app.FashionBtnItemView",
  "app.ShopBuyBtnView",
  "app.RankRightMenuItem",
  "app.BtnItem",
];

const WANT = {};
for (const [name, meta]
    of Object.entries(BTN_SKINS))
  WANT[name] = Object.keys(meta.parts)
    .filter((id) => id !== "gp");

const isItemRenderer = (host) =>
  host === "eui.ItemRenderer"
  || host === "app.ShopBuyBtnView"
  || host === "app.RankRightMenuItem";
const isToggle = (host) =>
  host === "eui.ToggleButton";
const isButtonLike = (host) =>
  !isItemRenderer(host)
  && host !== "app.BtnItem";

export function btnSkinData({
  skin = "Btn9Skin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = BTN_SKINS[skin]
    ?? BTN_SKINS.Btn9Skin;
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
      selected: false, autoSelected: true,
      data: null, roleAction: undefined,
      requestedState: null,
      effectiveState: null };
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

  const currentState = () => {
    let t;
    if (isItemRenderer(hostName)) {
      t = "up";
      if (!st.enabled) t = "disabled";
      if (st.touchCaptured) t = "down";
    } else if (isButtonLike(hostName)) {
      t = st.enabled
        ? (st.touchCaptured ? "down" : "up")
        : "disabled";
    } else {
      // BtnItem extends Component:
      // 无 getCurrentState 覆写,
      // currentState 不随触摸变
      return st.requestedState;
    }
    if ((isToggle(hostName)
        || isItemRenderer(hostName))
        && st.selected) {
      const i = t + "AndSelected";
      return meta.states.includes(i)
        ? i
        : t === "disabled" ? "disabled" : "down";
    }
    return t;
  };
  const syncState = () => {
    st.requestedState = currentState();
    st.effectiveState = st.requestedState
        && meta.states.includes(
          st.requestedState)
      ? st.requestedState : "base";
  };

  const setLabel = (value) => {
    st.label = value;
    if (hostHas.labelDisplay
        && st.parts.labelDisplay) {
      st.parts.labelDisplay.text = value;
      mark("labelDisplay");
    } else eff("labelStoredNoPart");
  };
  const setIcon = (value) => {
    st.icon = value;
    if (hostHas.iconDisplay
        && st.parts.iconDisplay) {
      st.parts.iconDisplay.source = value;
      mark("iconDisplay");
    } else eff("iconStoredNoPart");
  };
  const buttonReleased = () => {
    eff("buttonReleased");
    if (isToggle(hostName)
        && st.autoSelected) {
      st.selected = !st.selected;
      eff("changeEvent");
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "setLabel"
      && isButtonLike(hostName)) {
    st.branch = hostName + ".label";
    setLabel(params.value ?? "");
  } else if (event === "setIcon"
      && isButtonLike(hostName)) {
    st.branch = hostName + ".icon";
    setIcon(params.value ?? null);
  } else if (event === "partAdded"
      && isButtonLike(hostName)) {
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
  } else if (event === "childrenCreated"
      && hostName === "app.FashionBtnItemView") {
    st.branch = "FashionBtnItemView.childrenCreated";
    // this.icon="" : iconDisplay
    // 部件不存在 (皮肤 id=icon)
    setIcon("");
  } else if (event === "setData"
      && hostName === "app.FashionBtnItemView") {
    st.branch = "FashionBtnItemView.setData";
    st.roleAction = params.roleAction;
    eff("callFuncStored");
  } else if (event === "touchTap"
      && hostName === "app.FashionBtnItemView") {
    st.branch = "FashionBtnItemView.onTouchAp";
    eff("callFunc:roleAction");
  } else if (event === "touchBegin"
      && hostName !== "app.BtnItem") {
    st.branch = hostName + ".onTouchBegin";
    st.touchCaptured = true;
    eff("stageListeners");
  } else if (event === "touchEnd"
      && hostName !== "app.BtnItem") {
    st.branch = hostName + ".onStageTouchEnd";
    if (params.inside && isButtonLike(hostName))
      buttonReleased();
    st.touchCaptured = false;
  } else if (event === "touchCancel"
      && hostName !== "app.BtnItem") {
    st.branch = hostName + ".onTouchCancle";
    st.touchCaptured = false;
  } else if (event === "setEnabled") {
    st.branch = hostName + ".enabled";
    st.enabled = !!params.value;
  } else if (event === "setSelected"
      && (isToggle(hostName)
        || isItemRenderer(hostName))) {
    st.branch = hostName + ".selected";
    const v = isToggle(hostName)
      ? !!params.value : params.value;
    if (v !== st.selected) {
      st.selected = v;
      if (isToggle(hostName))
        eff("propertyChange:selected");
    }
  } else if (event === "release"
      && isToggle(hostName)) {
    st.branch = "ToggleButton.buttonReleased";
    if (params.autoSelected !== undefined)
      st.autoSelected = !!params.autoSelected;
    buttonReleased();
  } else if (event === "dataChanged"
      && isItemRenderer(hostName)) {
    st.branch = hostName + ".dataChanged";
    st.data = params.data ?? null;
    eff("propertyChange:data");
    if (hostName === "app.ShopBuyBtnView"
        || hostName === "app.RankRightMenuItem") {
      st.hostVisible = st.data != null;
      if (hostName === "app.ShopBuyBtnView") {
        if (hostHas.iconDisplay
            && st.parts.iconDisplay) {
          if (st.data == null)
            fail("data.source");
          else if (st.data.source) {
            st.parts.iconDisplay.source =
              st.data.source;
            mark("iconDisplay");
          }
        }
        if (!st.threw && hostHas.labelDisplay
            && st.parts.labelDisplay) {
          if (st.data == null)
            fail("data.text");
          else if (st.data.text) {
            st.parts.labelDisplay.text =
              st.data.text;
            mark("labelDisplay");
          }
        }
      } else if (hostHas.labelDisplay
          && st.parts.labelDisplay) {
        if (st.data == null) fail("data.text");
        else if (st.data.text) {
          st.parts.labelDisplay.text =
            st.data.text;
          mark("labelDisplay");
        }
      }
    } else if (st.parts.labelDisplay?.text
        === "{data}"
        || prev?.parts?.labelDisplay?.bound) {
      // {data} 绑定
      if (st.parts.labelDisplay) {
        st.parts.labelDisplay.text = st.data;
        st.parts.labelDisplay.bound = true;
        mark("labelDisplay");
      }
    } else {
      pend("tabLabelBinding");
    }
  } else if (event === "setData"
      && hostName === "app.BtnItem") {
    st.branch = "BtnItem.setData";
    const t = params.data ?? null;
    if (t == null) fail("t.ZbzdY");
    else {
      st.hostVisible = 1 == t.ZbzdY;
      if (st.parts.lock) {
        st.parts.lock.visible = 0 == t.isOpen;
        mark("lock");
      }
      if (st.parts.labelDisplay) {
        st.parts.labelDisplay.textColor =
          0 == t.isOpen ? 8420211 : 15779990;
        if (t.data == null) fail("t.data.name");
        else {
          st.parts.labelDisplay.text =
            t.data.name;
          mark("labelDisplay");
        }
      }
      if (!st.threw && st.parts.select) {
        st.parts.select.visible =
          1 == t.select;
        mark("select");
      }
    }
  } else if (event === "destroy"
      && hostName === "app.BtnItem") {
    st.branch = "BtnItem.destroy";
    if (st.parts.lock) {
      st.parts.lock.source = "";
      mark("lock");
    }
    if (st.parts.icon) {
      st.parts.icon.source = "";
      mark("icon");
    }
    if (st.parts.labelDisplay) {
      st.parts.labelDisplay.text = "";
      mark("labelDisplay");
    }
    eff("poolRecycle");
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  syncState();
  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id))
    .length;
  st.redDots = ["redDot", "redPoint", "red"]
    .filter((id) => st.parts[id]?.visible)
    .length;
  return st;
}

export function btnListItemsFor(data) {
  // 按钮皮肤本身无 List
  return () => null;
}

export function btnSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v)
    : "none";
}

// 把数据赋值到绘制清单:
// labelDisplay 落 text,
// iconDisplay/icon/lock/select
// 落 source+visible, 红点部件
// 落 visible; 状态只透出
// runtimeData (绘制清单状态
// 由 buildDrawList 的 state
// 参数决定, 本层不改几何)。
export function applyBtnSkinData(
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
      textColor: p.textColor,
      visible: item.visible,
      hostVisible: data.hostVisible,
      label: data.label, icon: data.icon,
      selected: data.selected,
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
