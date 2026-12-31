// common MainBtn*Skin 组 (八
// 皮肤) 1:1 界面赋值层
// (2026-12-31, 1:1 界面重写
// 第一百二十八步): 此前主界面
// 只引用皮肤名/宿主, 无独立
// 赋值层 (MainBottom 按钮图标
// 表在 main_button_icons.mjs,
// 本层补皮肤部件与宿主逻辑)。
// 皮肤与宿主核旧 EXML +
// main.min.js + eui.min.js
// (引用数=EXML skinName 精确
// 引号计数不含皮肤自身 class
// +JS skinName 赋值计数):
// - app.MainButton3 (extends
//   eui.Button) 为 EXML 宿主:
//   MainBtnSkin (72x72, EXML1
//   MainBottom CrossServerButton
//   configid65 + JS1 app.Main
//   Button 构造默认皮肤, 见下;
//   iconDisplay 空/redImage
//   common_hongdian 默认显未写
//   visible/txtCount 空/ingGrp
//   默认隐含 timeLab 进行中)、
//   MainBtn2Skin (78x78, EXML2
//   phone MainCity role/bag;
//   icon 空 alpha.disabled=0.5,
//   redImage 只有 source.up=
//   common_hongdian 且默认隐,
//   down/disabled 态无 source
//   覆盖照录)、MainBtn3Skin
//   (47x47, EXML6 MainBottom
//   guild/role/bag/skill/setup/
//   compose; icon m_icon_juese/
//   imageLabel icont_juese 默认
//   图, redImage 默认隐)、
//   MainBtn4Skin (42x42, EXML2
//   MainBottom+phone shopButton;
//   icon m_icon_shangcheng,
//   redImage right=-9 top=-7
//   越界照录默认隐)、
//   MainBtn5Skin (49x22, EXML7
//   MainBottom friends/mail/
//   team/fly/privateDeals/
//   tradeLine/rank; 无 id 底图
//   m_btn_main1, icon 默认
//   m_btn_map, redImage 12x12
//   默认隐)、MainBtn6Skin
//   (49x22, EXML1 settingBtn;
//   底图 m_btn_main2, icon
//   m_btn_map, redImage 20x20
//   默认隐)、MainBtn7Skin
//   (72x72, EXML12 MainBottom4
//   +phone8; 无 id 空底图,
//   icon icon_haoyou, redImage
//   默认隐; phone 八处宿主写
//   label="Button" 但皮肤无
//   labelDisplay, label 只存
//   值永不显照录)。八皮肤
//   states 均为 up,down,
//   disabled, iconDisplay 均
//   down 态 y=1 scale 0.95。
// - MainBtn8Skin (51x51, EXML0
//   JS0 无引用疑死皮肤照录;
//   icon 空/redImage 默认显/
//   txtCount 空, 与 MainBtnSkin
//   同部件集少 ingGrp)。
// - app.MainButton (extends eui.
//   Button, skinName=MainBtnSkin,
//   updateShow 空实现): 本体用
//   法为 RuleIconBase.createTar
//   默认 tar (PlayFunConfig
//   iconCls/iconSkin 可换类/皮,
//   icon 真值才赋 this.icon);
//   另 YY 渠道窗 new MainButton
//   赋 icon/view/type, 渠道不
//   要只登记不推进渠道窗。
//   RuleIcon 红点走 tar.redDot
//   守卫, 本组皮肤部件叫
//   redImage 非 redDot, 该路径
//   永不落红点照录; txtCount
//   仅外部守卫赋值 (FlyShoes
//   RuleIcon 分支), MainButton3
//   本体从不碰 txtCount/ingGrp/
//   timeLab, 后两者由 MainBottom
//   View 跨服逻辑外部赋
//   CrossServerButton。
// 宿主核旧 (赋值照录):
// - eui.Button 基类同 Btn 组:
//   label/icon 先存值 partAdded
//   补落, 状态 enabled?
//   touchCaptured?down:up:
//   disabled (本组三态齐全,
//   effective 恒等于请求态)。
// - MainButton3.configid 默认
//   0, setter 只存值。setButton
//   Info(e,i=null,n=null,s):
//   先 iconDisplay.source=e 直
//   写部件 (不更新 Button._icon
//   存值, 部件缺失抛错; 之后
//   partAdded 补落存值会覆写
//   怪癖), imageLabel 在时 i
//   真值赋 source+visible=true
//   否则只 visible=false (旧
//   source 残留); 再查 PlayFun
//   Config[configid], 行在才挂
//   TOUCH_TAP tapExecute, 行
//   str 真值才挂 MOUSE_OUT/
//   OVER mouseMove (图标赋值
//   与配置行无关); n 非空且 s
//   在且 getDefinitionByName
//   (s[0]) 与 s[1] 均真值时
//   逐个 addListener delay
//   Update, getRed=s, 立即
//   delayUpdate (KHNO 1000ms
//   一次 updateRed)。
// - updateRed: t=0, isCheckOpen
//   () 真才 t=updateClase.ins()
//   [updateFun](); 1 红点
//   common_hongdian 显, 2 橙点
//   common_chengdian 显, 其余
//   只隐 (source 残留); 配置行
//   缺失 isCheckOpen 读 e.isOpen
//   Need 抛错, 未设 updateClase
//   且 open 时抛错, redImage
//   部件缺失三分支均抛错照录。
// - removeButton: updateClase/
//   updateFun 置 null, 监听与
//   定时器全清, 摘 mouse/tap
//   监听; getRed 不清照录。
// - tapExecute(t): removeTweens
//   后 1==t 且 currentState 真
//   (快捷键 tapExecute(1) 路径)
//   走 Tween down 200ms 后 up
//   +onClick, 否则 (真实触摸
//   事件对象) 直接 onClick。
// - onClick 只透出分支不复刻
//   开窗: 配置缺失读 display
//   Type/view 抛错; ihUJ 且
//   !displayType 弹 Tips139
//   返回; configid3 隐藏技能
//   提示后继续, 8 发行会信息
//   返回, 40 隐藏图标后继续,
//   44 禁区弹 Tips120 返回,
//   66 reLogin (KFView+延迟
//   重登) 返回; 其余 e.view 在
//   且 openSystemTips 过才
//   toggle 视图。ZbzdY/isCheck
//   Open 读 isShowNeed/isOpen
//   Need, 配置缺失抛错。
// - mouseMove: OUT 关提示,
//   OVER 且配置 str 真值在按钮
//   中心弹 TIPS_BUFF (只透出)。
// 未核清: MainBtn8 是否有
// EXML/JS 外动态引用 (iconSkin
// 配置驱动现证据无)/PlayFun
// Config 各行 iconSkin 实际
// 取值/txtCount 外部赋值是否
// 落到本组皮肤/KHNO 定时器
// 内部。无第三方上报/外链/
// 支付在本组 (YY 用法只登记)。
import { resolveSource }
  from "./exml.mjs";

// [width,height,host,exmlRefs,
//  jsRefs,parts]
// parts: id->[source,text,
// visible] (null=皮肤未写)
const S = (width, height, host,
    exmlRefs, jsRefs, parts) =>
  ({ width, height,
    states: ["up", "down", "disabled"],
    host, refs: exmlRefs + jsRefs,
    exmlRefs, jsRefs, parts });
const P = (source = null, text = null,
    visible = null) =>
  ({ source, text, visible });

export const MAINBTN_SKINS = {
  MainBtnSkin: S(72, 72,
    "app.MainButton3", 1, 1,
    { iconDisplay: P(""),
      redImage: P("common_hongdian"),
      txtCount: P(null, ""),
      ingGrp: P(null, null, false),
      timeLab: P(null, "进行中") }),
  MainBtn2Skin: S(78, 78,
    "app.MainButton3", 2, 0,
    { iconDisplay: P(""),
      redImage:
        P("common_hongdian", null, false) }),
  MainBtn3Skin: S(47, 47,
    "app.MainButton3", 6, 0,
    { iconDisplay: P("m_icon_juese"),
      imageLabel: P("icont_juese"),
      redImage:
        P("common_hongdian", null, false) }),
  MainBtn4Skin: S(42, 42,
    "app.MainButton3", 2, 0,
    { iconDisplay: P("m_icon_shangcheng"),
      redImage:
        P("common_hongdian", null, false) }),
  MainBtn5Skin: S(49, 22,
    "app.MainButton3", 7, 0,
    { iconDisplay: P("m_btn_map"),
      redImage:
        P("common_hongdian", null, false) }),
  MainBtn6Skin: S(49, 22,
    "app.MainButton3", 1, 0,
    { iconDisplay: P("m_btn_map"),
      redImage:
        P("common_hongdian", null, false) }),
  MainBtn7Skin: S(72, 72,
    "app.MainButton3", 12, 0,
    { iconDisplay: P("icon_haoyou"),
      redImage:
        P("common_hongdian", null, false) }),
  MainBtn8Skin: S(51, 51,
    "app.MainButton3", 0, 0,
    { iconDisplay: P(""),
      redImage: P("common_hongdian"),
      txtCount: P(null, "") }),
};
// MainBtnSkin JS 引用为
// app.MainButton 默认皮肤
// (本体 RuleIcon tar + YY
// 渠道登记), 非 MainButton3。
MAINBTN_SKINS.MainBtnSkin.jsHost =
  "app.MainButton";

export const MAINBTN_HOSTS = [
  "app.MainButton3",
  "app.MainButton",
];

const WANT = {};
for (const [name, meta]
    of Object.entries(MAINBTN_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function mainBtnSkinData({
  skin = "MainBtn3Skin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = MAINBTN_SKINS[skin]
    ?? MAINBTN_SKINS.MainBtn3Skin;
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
      configid: 0,
      enabled: true, touchCaptured: false,
      requestedState: null,
      effectiveState: null,
      tapListener: false,
      mouseListeners: false,
      redListeners: [],
      getRed: null,
      updateClase: null, updateFun: null,
      redValue: null };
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

  const syncState = () => {
    st.requestedState = st.enabled
      ? (st.touchCaptured ? "down" : "up")
      : "disabled";
    st.effectiveState =
      meta.states.includes(st.requestedState)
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
  // onClick 分支判定, 只透出
  const onClick = () => {
    const e = params.config ?? null;
    if (params.ihUJ && e == null)
      return fail("config.displayType");
    if (params.ihUJ && !e.displayType) {
      eff("tip:language_Tips139");
      return;
    }
    if (e == null)
      return fail("config.view");
    if (st.configid === 3)
      eff("sendEvent:HIDE_SKILL_TIPS");
    if (st.configid === 8) {
      eff("sendGuildInfo:true");
      return;
    }
    if (st.configid === 40)
      eff("sendEvent:HIDE_ICON");
    if (st.configid === 44
        && params.forbiddenArea) {
      eff("tip:language_Tips120");
      return;
    }
    if (st.configid === 66) {
      eff("reLogin");
      return;
    }
    if (e.view && params.openTipsOk !== false)
      eff(params.viewOpen
        ? "closeView" : "openView");
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "setConfigid") {
    st.branch = hostName + ".configid";
    st.configid = params.value ?? 0;
  } else if (event === "setLabel") {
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
      // 补落存值, 可覆写
      // setButtonInfo 直写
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
  } else if (event === "updateShow"
      && hostName === "app.MainButton") {
    st.branch = "MainButton.updateShow";
    eff("emptyUpdateShow");
  } else if (event === "setButtonInfo"
      && hostName === "app.MainButton3") {
    st.branch = "MainButton3.setButtonInfo";
    if (params.configid !== undefined)
      st.configid = params.configid;
    if (!hostHas.iconDisplay
        || !st.parts.iconDisplay) {
      fail("iconDisplay.source");
    } else {
      // 直写部件, 不更新 _icon 存值
      st.parts.iconDisplay.source =
        params.icon ?? null;
      mark("iconDisplay");
      if (hostHas.imageLabel
          && st.parts.imageLabel) {
        if (params.lab) {
          st.parts.imageLabel.source =
            params.lab;
          st.parts.imageLabel.visible = true;
        } else {
          st.parts.imageLabel.visible = false;
        }
        mark("imageLabel");
      }
      const a = params.config ?? null;
      if (a) {
        st.tapListener = true;
        eff("addTapListener");
        if (a.str) {
          st.mouseListeners = true;
          eff("addMouseListeners");
        }
      }
      const n = params.listeners ?? null;
      const s = params.getRed ?? null;
      if (n && n.length && s
          && params.updateClaseExists !== false
          && s[1]) {
        st.updateClase = s[0];
        st.updateFun = s[1];
        st.redListeners = [...n];
        st.getRed = s;
        eff("addRedListeners");
        eff("delayUpdate:1000");
      }
    }
  } else if (event === "updateRed"
      && hostName === "app.MainButton3") {
    st.branch = "MainButton3.updateRed";
    if (params.config === null) {
      fail("config.isOpenNeed");
    } else {
      let t = 0;
      if (params.checkOpen) {
        if (!st.updateClase || !st.updateFun)
          fail("updateClase.ins");
        else t = params.redValue ?? 0;
      }
      if (!st.threw) {
        st.redValue = t;
        if (!hostHas.redImage
            || !st.parts.redImage) {
          fail("redImage.visible");
        } else if (t === 1 || t === 2) {
          st.parts.redImage.source = t === 1
            ? "common_hongdian"
            : "common_chengdian";
          st.parts.redImage.visible = true;
          mark("redImage");
        } else {
          st.parts.redImage.visible = false;
          mark("redImage");
        }
      }
    }
  } else if (event === "removeButton"
      && hostName === "app.MainButton3") {
    st.branch = "MainButton3.removeButton";
    st.updateClase = null;
    st.updateFun = null;
    st.redListeners = [];
    st.tapListener = false;
    st.mouseListeners = false;
    eff("removeAllListeners");
    // getRed 不清照录
  } else if (event === "tapExecute"
      && hostName === "app.MainButton3") {
    st.branch = "MainButton3.tapExecute";
    if (params.configid !== undefined)
      st.configid = params.configid;
    eff("removeTweens");
    if (params.arg === 1
        && (params.currentState ?? "up")) {
      eff("tweenDown200Up");
    }
    onClick();
  } else if (event === "onClick"
      && hostName === "app.MainButton3") {
    st.branch = "MainButton3.onClick";
    if (params.configid !== undefined)
      st.configid = params.configid;
    onClick();
  } else if (event === "mouseMove"
      && hostName === "app.MainButton3") {
    st.branch = "MainButton3.mouseMove";
    if (params.type === "out") {
      eff("closeTips");
    } else if (params.config?.str) {
      eff("showTips:TIPS_BUFF");
    }
  } else if (event === "checkOpen") {
    st.branch = hostName + ".isCheckOpen";
    if (params.config === null)
      fail("config.isOpenNeed");
    else eff(params.checkOpen
      ? "checkOpen:true" : "checkOpen:false");
  } else if (event === "setIngGrp") {
    // MainBottomView 外部赋
    // CrossServerButton
    st.branch = "external.ingGrp";
    if (params.icon !== undefined)
      setIcon(params.icon);
    if (st.parts.ingGrp
        && params.visible !== undefined) {
      st.parts.ingGrp.visible =
        !!params.visible;
      mark("ingGrp");
    }
    if (st.parts.timeLab
        && params.timeText !== undefined) {
      st.parts.timeLab.text = params.timeText;
      mark("timeLab");
    }
  } else if (event === "setTxtCount") {
    // 外部守卫赋值, 部件在才落
    st.branch = "external.txtCount";
    if (st.parts.txtCount) {
      st.parts.txtCount.text =
        params.value ?? "";
      mark("txtCount");
    } else eff("txtCountNoPart");
  } else if (event === "ruleRedDot") {
    // RuleIcon updateRule 走
    // tar.redDot 守卫, 本组无此
    // 部件永不落
    st.branch = "external.ruleRedDot";
    eff(st.parts.redDot
      ? "redDotAssigned" : "redDotNoPart");
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  syncState();
  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id))
    .length;
  st.redDots = st.parts.redImage?.visible
    ? 1 : 0;
  return st;
}

export function mainBtnListItemsFor(data) {
  // 主按钮皮肤本身无 List
  return () => null;
}

export function mainBtnSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v)
    : "none";
}

// 把数据赋值到绘制清单:
// iconDisplay/imageLabel/
// redImage 落 source+visible,
// txtCount/timeLab 落 text,
// ingGrp 落 visible; 状态只
// 透出 runtimeData。
export function applyMainBtnSkinData(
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
      configid: data.configid,
      redValue: data.redValue,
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
