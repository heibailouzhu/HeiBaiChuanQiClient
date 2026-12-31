// common 其余控件小皮肤组
// (七皮肤) 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写
// 第一百三十一步): CheckBox2/3、
// HSlider1Skin、SelectInputSkin、
// moneyPanelSkin、ActWleFareTabSkin、
// MonsterTalkSkin。此前各宿主窗
// 只引用皮肤名/部件, 无独立
// 赋值层 (YYPlatformFuLiWinSkin
// 是外部渠道窗, 楼主 2026-12-31
// 定全部不要, 不在本组)。
// 皮肤与宿主核旧 EXML +
// main.min.js (引用数=EXML
// skinName/itemRendererSkinName
// 精确引用, 不含皮肤自身 class):
// - CheckBox2 (37x36, EXML19
//   全 e:CheckBox: 设置/称号/
//   队伍/仓库/行会等, states
//   up/down/disabled, iconDisplay
//   com_gou_1/com_gou_2/
//   com_gou_2, 另有 50x50 空
//   Group 居中溢出皮肤照录;
//   无 labelDisplay 部件,
//   宿主 label="CheckBox" 等
//   只存值永不显)。
// - CheckBox3 (25x24, EXML5
//   全 e:CheckBox: 聊天3/锻造
//   精炼/鬼魂, iconDisplay
//   forge_gou1/forge_gou2/
//   forge_gou2, 同样无
//   labelDisplay; minWidth34/
//   minHeight36 大于皮肤
//   25x24 照录)。
// - HSlider1Skin (无基础宽高,
//   min 20x8, EXML5 全
//   e:HSlider 在 SetUpDrugsSkin
//   五条 name=hslider 宽309,
//   track com_latiao_bg 高15
//   scale9 9,6,9,3 宽100%,
//   thumb com_latiao_yuan;
//   无 states, JS skinName
//   赋值 0)。
// - SelectInputSkin (高1 无宽,
//   EXML3 全 app:SelectInput:
//   ChatSkin chanSelect/
//   MainBottom+phone pkSelect,
//   均 visible=false; group
//   bottom0 内 bg m_t_ms_bg1
//   scale9 11,11,10,10 全幅 +
//   list 四边距3; JS skinName
//   赋值 0, 皮肤全由 EXML 给)。
// - moneyPanelSkin (宽119 无高,
//   EXML9 全 app:moneyPanel:
//   Bag4/PrivateDeals4/
//   TradeLineBuy1, 另 JS
//   ShopView.showMoneyType
//   代码建 1 处 skinName 赋值
//   宽173高29; bg 9s_bg_2
//   scale9 3,3,24,24, icon
//   默认 icon_jinbi, count
//   默认 text="0" size20
//   right6 且 x=169 照录)。
// - ActWleFareTabSkin (90x32,
//   EXML1 ActivityWlelfareView
//   tabItem itemRendererSkinName,
//   states up/down: flqd_tab1
//   底 + labelDisplay 默认
//   "累积2天" size18 0xf0c896
//   两态同色 + flqd_tab2
//   visible.down=false 盖层 +
//   redPoint RedDotControl
//   visible=false 无 skinName)。
// - MonsterTalkSkin (325x76,
//   EXML0, JS skinName 赋值 1
//   app.MonsterTalkView 构造;
//   Group anchor 160,170 内
//   两张 liaotianpaopao
//   160x64 左右镜像 scaleX=-1
//   拼气泡 + txtDesc 默认
//   鼠标手势提示文案 311x48)。
// 宿主核旧 (赋值照录):
// - eui.CheckBox: selected 真
//   currentState=down 假=up,
//   enabled 假=disabled (disabled
//   图与 down 同为勾选图照录),
//   label 只存值 (无部件永不显)。
// - app.ComHSlider (包 e:HSlider):
//   构造 container 空不 init
//   (hSlider/hsLab 恒空, 后续
//   赋值抛错照录); init 按名
//   取 hslider/hsLab 挂 CHANGE/
//   CHANGE_END; HsValue setter
//   hsLab=floor(t)+"%" 且
//   hSlider.value=t (标签向下
//   取整、滑杆存原值不一致
//   照录); minimum/maximum/
//   scrollValue 直通 hSlider
//   (设置页 0/100, type 第5条
//   21 其余 s+1); onChange 只
//   改标签, onChangeEnd 才
//   scrollValue/HsValue 回写并
//   派 SET_HSLIDER {type,param};
//   destory 旧拼写, 摘监听回池
//   容器不清 hSlider/hsLab。
//   thumb 位置由 eui.HSlider
//   按 value 百分比落 (本层
//   透出 percent, 拖动交互层)。
// - app.SelectInput extends
//   BaseView, 构造不设 skinName;
//   dataProvider setter 包
//   ArrayCollection 直给 list
//   (null 照包); itemRenderer
//   (t, e="MainSelectItem")
//   同时设 list.itemRenderer/
//   itemRendererSkinName;
//   setClickFunction 只存值;
//   onClikcItem 旧拼写, 回调
//   非空才 call(item) 后恒
//   hideView; showView 先摘
//   stage tap 监听、挂一帧
//   ENTER_FRAME 后才补挂
//   (防同帧点击自关), visible
//   =true; hideView 摘监听
//   visible=false; direction
//   setter 2==t 宽松等 group
//   top0/bottom null, 否则
//   bottom0/top null; setBg
//   直写 bg.source/scale9Grid;
//   close 摘 ENTER_FRAME、
//   _clickFunction=null、
//   hideView、list 回池
//   (dataProvider 不清照录)。
// - app.moneyPanel extends
//   BaseView, iconArr 四图
//   jinbi/bangding/yinliang/
//   yuanbao; setData(e,i):
//   NumericalIcon[e] 行缺整段
//   跳过残留不清; 行在且
//   1<=e<5 icon=iconArr[n.id-1]
//   (按行 id 非 e 查, id 越界
//   undefined 照录), 否则
//   icon=n.icon+"" 强转串;
//   Introduction=n.description,
//   i 真才挂 MOUSE_OVER/OUT
//   (重复 setData 重复挂照录);
//   setCount(e) count.textFlow=
//   qYVI(e) 富文本解析 (本层
//   存原文透出); moneyMove
//   OUT 关 tips, OVER 有
//   Introduction 才在中心点
//   开 TIPS_MONEY; removeEvent
//   摘两监听不清 Introduction。
// - app.SignAwardTabItem
//   extends BaseItemRender
//   (tabItem.itemRenderer 代码
//   设): dataChanged signData=
//   data 后 labelDisplay.text=
//   data.tabName, data 空抛错
//   时 signData 已置空照录;
//   选中态 up/down 由 TabBar
//   落 currentState; redPoint
//   由宿主窗 setItemTabRedDot
//   State 全隐/setDefault 按
//   signData.signNum 点亮,
//   redPoint 本身无 skinName/
//   showMessages, visible 真
//   也无 img 子件照录。
// - app.MonsterTalkView extends
//   gIRYTi, 构造 skinName=
//   MonsterTalkSkin/name=
//   MonsterTalkView/touch 全关;
//   open(...e) visible=true、
//   txtDesc=e[0]、x=e[1]、
//   y=e[2] (缺参 undefined
//   照赋), 定时器未挂才挂
//   8000ms 一次 delayInterval
//   Show (重复 open 不重置
//   计时照录); close 走父类
//   +$onClose+摘定时器+
//   visible=false, txtDesc
//   残留不清。调用方地图
//   showTalkView 仅 e 真才开。
// 未核清: eui.CheckBox/HSlider/
// TabBar 内部状态落点细节/
// NumericalIcon 真实行/
// MainSelectItem 皮肤本体/
// RedDotControl 主题默认皮肤。
// 无第三方上报/外链/支付在
// 本组 (MonsterTalk 默认文案
// 提浏览器名只是旧提示串,
// open 赋值即覆盖), 拖动/
// 点击/悬停属交互层只透出。
import { resolveSource }
  from "./exml.mjs";

// [width,height,states,host,
//  exmlRefs,jsRefs,parts]
// parts: id->[source,text,visible]
const S = (width, height, states,
    host, exmlRefs, jsRefs, parts) =>
  ({ width, height, states, host,
    refs: exmlRefs, exmlRefs, jsRefs,
    parts });
const P = (source = null, text = null,
    visible = null) =>
  ({ source, text, visible });

export const COMMON_CONTROL_SKINS = {
  CheckBox2: S(37, 36,
    ["up", "down", "disabled"],
    "eui.CheckBox", 19, 0,
    { iconDisplay: P("com_gou_1") }),
  CheckBox3: S(25, 24,
    ["up", "down", "disabled"],
    "eui.CheckBox", 5, 0,
    { iconDisplay: P("forge_gou1") }),
  HSlider1Skin: S(null, null, [],
    "eui.HSlider", 5, 0,
    { track: P("com_latiao_bg"),
      thumb: P("com_latiao_yuan") }),
  SelectInputSkin: S(null, 1, [],
    "app.SelectInput", 3, 0,
    { group: P(), bg: P("m_t_ms_bg1"),
      list: P() }),
  moneyPanelSkin: S(119, null, [],
    "app.moneyPanel", 9, 1,
    { icon: P("icon_jinbi"),
      count: P(null, "0") }),
  ActWleFareTabSkin: S(90, 32,
    ["up", "down"],
    "app.SignAwardTabItem", 1, 0,
    { labelDisplay: P(null, "累积2天"),
      redPoint: P(null, null, false) }),
  MonsterTalkSkin: S(325, 76, [],
    "app.MonsterTalkView", 0, 1,
    { txtDesc: P(null,
      "鼠标左键走一格、右键跑两格，"
      + "360/搜狗/QQ浏览器请关闭"
      + "“鼠标手势”功能") }),
};

export const COMMON_CONTROL_HOSTS = [
  "eui.CheckBox", "eui.HSlider",
  "app.ComHSlider", "app.SelectInput",
  "app.moneyPanel",
  "app.SignAwardTabItem",
  "app.MonsterTalkView",
];

const ICON_ARR = ["icon_jinbi",
  "icon_bangding", "icon_yinliang",
  "icon_yuanbao"];
const CHECK_ICON = {
  CheckBox2: { up: "com_gou_1",
    down: "com_gou_2",
    disabled: "com_gou_2" },
  CheckBox3: { up: "forge_gou1",
    down: "forge_gou2",
    disabled: "forge_gou2" },
};

const WANT = {};
for (const [name, meta]
    of Object.entries(COMMON_CONTROL_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function commonControlSkinData({
  skin = "CheckBox2",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = COMMON_CONTROL_SKINS[skin]
    ?? COMMON_CONTROL_SKINS.CheckBox2;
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
      selected: false, enabled: true,
      label: null,
      value: 0, minimum: 0, maximum: 100,
      percent: 0, hsLabel: null,
      sliderType: null, container: true,
      dataProvider: null,
      itemRenderer: null,
      itemRendererSkinName: null,
      clickFunction: false,
      direction: null, groupTop: null,
      groupBottom: 0,
      introduction: null, countFlow: null,
      hoverListeners: 0,
      signData: null, redPointVisible: false,
      x: null, y: null, timerArmed: false,
      touchEnabled: skin !== "MonsterTalkSkin",
    };
  if (!prev) {
    for (const [id, d] of Object.entries(
        meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        textColor: null };
    if (skin === "SelectInputSkin")
      st.hostVisible = false;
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
  const syncCheck = () => {
    st.currentState = !st.enabled
      ? "disabled"
      : st.selected ? "down" : "up";
    const p = part("iconDisplay");
    if (p) {
      p.source =
        CHECK_ICON[skin][st.currentState];
      mark("iconDisplay");
    }
  };
  const syncPercent = () => {
    st.percent = st.maximum === st.minimum
      ? NaN
      : (st.value - st.minimum)
        / (st.maximum - st.minimum);
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "setSelected") {
    st.branch = "CheckBox.selected";
    st.selected = !!params.value;
    if (params.label !== undefined)
      st.label = params.label;
    syncCheck();
    eff("labelStoredNoPart");
  } else if (event === "setEnabled") {
    st.branch = "CheckBox.enabled";
    st.enabled = !!params.value;
    syncCheck();
  } else if (event === "HsValue") {
    st.branch = "ComHSlider.HsValue";
    if (!st.container) {
      st.threw = true;
      st.throwStage = "hsLabMissing";
      eff("throw:hsLabMissing");
    } else {
      st.hsLabel =
        Math.floor(params.value) + "%";
      st.value = params.value;
      syncPercent();
      mark("thumb");
    }
  } else if (event === "setRange") {
    st.branch = "ComHSlider.range";
    st.minimum = params.minimum;
    st.maximum = params.maximum;
    if (params.type !== undefined)
      st.sliderType = params.type;
    syncPercent();
  } else if (event === "onChange") {
    st.branch = "ComHSlider.onChange";
    st.value = params.value;
    st.hsLabel = params.value + "%";
    syncPercent();
    mark("thumb");
  } else if (event === "onChangeEnd") {
    st.branch = "ComHSlider.onChangeEnd";
    st.value = params.value;
    st.hsLabel =
      Math.floor(params.value) + "%";
    syncPercent();
    mark("thumb");
    eff(`dispatch:SET_HSLIDER`
      + `:${st.sliderType}:${params.value}`);
  } else if (event === "destory") {
    st.branch = "ComHSlider.destory";
    eff("removeChangeListeners");
    eff("poolReturnContainer");
    // hSlider/hsLab 不清照录
  } else if (event === "dataProvider") {
    st.branch = "SelectInput.dataProvider";
    st.dataProvider = params.value ?? null;
    mark("list");
  } else if (event === "itemRenderer") {
    st.branch = "SelectInput.itemRenderer";
    st.itemRenderer = params.value ?? null;
    st.itemRendererSkinName =
      params.skinName === undefined
        ? "MainSelectItem" : params.skinName;
    mark("list");
  } else if (event === "setClickFunction") {
    st.branch = "SelectInput.setClickFunction";
    st.clickFunction = !!params.value;
  } else if (event === "onClikcItem") {
    st.branch = "SelectInput.onClikcItem";
    if (st.clickFunction)
      eff("clickFunction(item)");
    st.hostVisible = false;
    eff("hideView");
  } else if (event === "showView") {
    st.branch = "SelectInput.showView";
    st.hostVisible = true;
    eff("enterFrameThenStageTap");
  } else if (event === "hideView") {
    st.branch = "SelectInput.hideView";
    st.hostVisible = false;
    eff("removeStageTap");
  } else if (event === "direction") {
    st.branch = "SelectInput.direction";
    st.direction = params.value ?? null;
    // 2==t 宽松等照录
    if (2 == params.value) {
      st.groupBottom = null;
      st.groupTop = 0;
    } else {
      st.groupTop = null;
      st.groupBottom = 0;
    }
    mark("group");
  } else if (event === "setBg") {
    st.branch = "SelectInput.setBg";
    const p = part("bg");
    if (p) {
      p.source = params.value ?? null;
      mark("bg");
    } else {
      st.threw = true;
      st.throwStage = "bgMissing";
    }
    eff(`scale9Grid:${params.scale9Grid}`);
  } else if (event === "closeSelect") {
    st.branch = "SelectInput.close";
    st.clickFunction = false;
    st.hostVisible = false;
    eff("poolReturnList");
    // dataProvider 不清照录
  } else if (event === "setData") {
    st.branch = "moneyPanel.setData";
    const e = params.value;
    const n = params.row ?? null;
    if (!n) {
      eff("rowMissingSkipResidual");
    } else {
      const p = part("icon");
      if (p) {
        p.source = e >= 1 && 5 > e
          ? (ICON_ARR[n.id - 1] ?? null)
          : n.icon + "";
        mark("icon");
      }
      st.introduction = n.description ?? null;
      if (params.hover) {
        st.hoverListeners++;
        eff("addHoverListeners");
      }
    }
  } else if (event === "setCount") {
    st.branch = "moneyPanel.setCount";
    st.countFlow = params.value ?? null;
    const p = part("count");
    if (p) {
      p.text = st.countFlow;
      mark("count");
    }
  } else if (event === "moneyMove") {
    st.branch = "moneyPanel.moneyMove";
    if (params.type === "out")
      eff("closeTips");
    else if (st.introduction)
      eff("openTips:TIPS_MONEY");
    else eff("noIntroductionSkip");
  } else if (event === "removeEvent") {
    st.branch = "moneyPanel.removeEvent";
    st.hoverListeners = 0;
    eff("removeHoverListeners");
  } else if (event === "dataChanged") {
    st.branch = "SignAwardTabItem.dataChanged";
    st.signData = params.data ?? null;
    if (st.signData == null) {
      st.threw = true;
      st.throwStage = "dataTabName";
      eff("throw:dataTabName");
    } else {
      const p = part("labelDisplay");
      if (p) {
        p.text = st.signData.tabName ?? null;
        mark("labelDisplay");
      }
    }
  } else if (event === "setRedPoint") {
    st.branch = "ActivityWlelfare.redPoint";
    st.redPointVisible = !!params.value;
    const p = part("redPoint");
    if (p) {
      p.visible = st.redPointVisible;
      mark("redPoint");
    }
    eff("redPointNoImgPart");
  } else if (event === "setTabState") {
    st.branch = "TabBar.selectedState";
    st.currentState = params.value;
    st.selected = params.value === "down";
  } else if (event === "openTalk") {
    st.branch = "MonsterTalkView.open";
    st.hostVisible = true;
    const p = part("txtDesc");
    if (p) {
      p.text = params.text;
      mark("txtDesc");
    }
    st.x = params.x;
    st.y = params.y;
    if (!st.timerArmed) {
      st.timerArmed = true;
      eff("timer:8000x1");
    } else eff("timerNotReset");
  } else if (event === "closeTalk") {
    st.branch = "MonsterTalkView.close";
    st.hostVisible = false;
    st.timerArmed = false;
    eff("removeTimer");
    // txtDesc 残留不清照录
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
  st.redDots = st.redPointVisible ? 1 : 0;
  return st;
}

export function commonControlListItemsFor(data) {
  // SelectInput list 项由
  // dataProvider 喂, 其余无 List
  return (node) => {
    if (data?.skinName !== "SelectInputSkin"
        || node?.attrs?.id !== "list"
        || !Array.isArray(data.dataProvider))
      return null;
    return data.dataProvider.map((d) => ({
      data: d,
      label: typeof d === "string"
        ? d : d?.label ?? d?.name ?? "",
    }));
  };
}

export function commonControlSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v)
    : "none";
}

// 把数据赋值到绘制清单:
// iconDisplay/track/thumb/bg/icon
// 落 source, count/labelDisplay/
// txtDesc 落 text, redPoint 落
// visible; ActTab flqd_tab2 盖层
// down 态隐; 其余状态只透出。
export function applyCommonControlSkinData(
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
      value: data.value,
      percent: data.percent,
      hsLabel: data.hsLabel };
  }
  if (data.skinName === "ActWleFareTabSkin") {
    for (const item of list.items) {
      const source = item.image?.source
        ?? item.source;
      if (source === "flqd_tab2")
        item.visible =
          data.currentState !== "down";
    }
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
