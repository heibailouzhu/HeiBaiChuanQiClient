// caution 目录一皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百三十九步):
// CautionViewSkin (web/caution 目录全部皮肤,
// 此前无独立赋值层; 本体通用确认窗, 全 JS
// CautionView.show 调用点 50 处)。盘点:
// EXML 共 615, 类名未在现有 src/tools/slice/
// test/README 提及者 237 (含 allPlatformFuli
// 渠道只登记不推进, 提及法高估剩余); 本目录
// 一皮肤为剩余最小完整本体目录之一 (同为
// 一皮肤的 char/otherplayer 为空壳 JS 无引用,
// multiVersion 疑三端互通留后, 本步先做有
// 宿主且高频在用的确认窗)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName 精确引用, 不含自身 class):
// - CautionViewSkin (800x800, 宿主
//   app.CautionView extends gIRYTi, EXML 引用
//   0/JS skinName 1, reg 层 yCIt.CtcxUT,
//   构造 percentWidth/Height=100、cautionType
//   =0, skinName 只在 initUI 赋不在构造):
//   dialogMask Image 全幅 alpha0.5
//   source=dialog_mask scale9 1,1,2,2;
//   Group 426x301 top227 水平居中内 bg
//   (bg_tipstc2_png, y-2)、titleLabel
//   「提示」size28/0xd0c896、cautionLabel
//   (text 空串/size22/0xe0ae75/349x129 居中)、
//   checkLabel「不再提示！！！」size22、
//   checkBox app:SetUpCheckBoxEui
//   skinName=SetUpCheckBox x118y190、
//   confirmBtn「确 定」/cancelBtn「取 消」
//   109x44 内联底图 tips_btn、dialogCloseBtn
//   60x60 内联底图 btn_guanbi3/down+disabled
//   btn_guanbi4。皮肤无 states, 宿主
//   currentState="normal" 照设落点未核清。
//   initUI: super 后 skinName="CautionViewSkin"
//   (部件全不赋)。open(...args 全忽略, 不调
//   super.open): confirm/cancel/dialogClose
//   三钮 vKruVZ 挂 onTap + checkBox.
//   setCallback(this,onTap)。
//   静态 show(text,func,thisObj,func2,thisObj2,
//   state="normal",options=null,type=0):
//   type 真值时先查 XwoNAr.getCautionValue
//   (type) (内存 _cautionObj, 无持久化/不上
//   服务器), 已勾不再提示且 func 非空则
//   func.call(thisObj) 直达不开窗; 否则经
//   UserCaution.setCautionLabel 开窗赋值。
//   type 现行唯一非零值 XwoNAr.COMPOSE=1
//   (合成确认两调用点), 其余 48 处默认 0。
//   setCautionLabel(text,callBack,calback2,
//   state,options,type): cautionType=type,
//   checkLabel/checkBox.visible=type>0,
//   string 才 cautionLabel.textFlow=qYVI(text)
//   否则 textFlow=text 原样 (数组/空值照录),
//   callBack/calback2 存 (calback2 旧拼写),
//   currentState=state, options.btnName/title
//   真值才覆盖 confirmBtn.label/titleLabel
//   (省略则上次残留不清); cautionLabel.
//   visible 不恢复 (setCautionContent 隐过
//   后再走本路仍隐, 照录)。
//   静态 showContent 全 JS 无调用点 (定义 1):
//   setCautionContent(content,...): caution
//   Label.visible=false, 回调/state/options
//   同上, string 则 new eui.Component
//   skinName=content 否则 content 本体,
//   addChild 后 x=.5*(480-width)、
//   y=.5*(800-height) (宽按 480 非皮肤 800,
//   超宽为负照录); 旧 content 子件不移除
//   累积, check 可见/cautionType 不动残留。
//   onTap: confirm 先 callBack.func.call
//   (thisObj) 后 close(this) (回调抛错则
//   关窗不到达), cancel 先 calback2.func2
//   后 close, dialogClose 只 close 不回调,
//   checkBox 仅 cautionType 真值才
//   setCautionValue(type,selected) 只写
//   内存。close: 解绑三钮 (checkBox 回调
//   不解) + $onClose + callBack/calback2
//   置 null, 文案/标题/钮名/check 可见/
//   cautionType/content 子件全残留不清。
// qYVI 同 gonggao 步: 原文透出 + 纯文本
// 粗提取, 解析细节记 pending 不冒充。
// 回调/关窗/不再提示存储只透出不真执行。
// 未核清: qYVI 分段语法/currentState=
// "normal" 无 states 落点/SetUpCheckBoxEui
// selected 内部/showContent 实际触发方
// (JS 内无调用)。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

export const CAUTION_COMPOSE_TYPE = 1;

export const CAUTION_SKINS = {
  CautionViewSkin: S(800, 800,
    "app.CautionView", 0, 1, {
      dialogMask: P("dialog_mask"),
      bg: P("bg_tipstc2_png"),
      titleLabel: P(null, "提示"),
      cautionLabel: P(null, ""),
      checkLabel: P(null, "不再提示！！！"),
      checkBox: P(),
      confirmBtn: P(null, "确 定"),
      cancelBtn: P(null, "取 消"),
      dialogCloseBtn: P(null, ""),
    }),
};

export function cautionPlainText(raw) {
  if (!raw) return "";
  if (Array.isArray(raw))
    return raw.map((seg) =>
      typeof seg === "string" ? seg
        : (seg?.text ?? "")).join("");
  return String(raw)
    .replace(/\|[^|]*?&T:/g, "")
    .replace(/\|/g, "")
    .replace(/<[^>]*>/g, "");
}

const WANT = {};
for (const [name, meta]
    of Object.entries(CAUTION_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function cautionSkinData({
  skin = "CautionViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = CAUTION_SKINS[skin]
    ?? CAUTION_SKINS.CautionViewSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true, currentState: null,
    cautionType: 0, textFlow: null,
    callback: null, callback2: null,
    contentChildren: [], bypassed: false,
    storedCaution: null, closed: false,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        state: null, textFlow: null,
        selected: id === "checkBox" ? false : null };
  }
  st.skinName = skin;
  st.host = host ?? meta.host;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id)) st.assigned.push(id);
  };
  const eff = (s) => st.effects.push(s);
  const part = (id) =>
    (hosts[id] ?? true) && st.parts[id]
      ? st.parts[id] : null;
  const setPart = (id, patch) => {
    const p = part(id);
    if (p) { Object.assign(p, patch); mark(id); }
    return p;
  };
  // options.btnName/title 真值才覆盖, 省略残留
  const applyOptions = () => {
    const o = params.options ?? null;
    if (o?.btnName)
      setPart("confirmBtn", { text: o.btnName });
    if (o?.title)
      setPart("titleLabel", { text: o.title });
  };
  const doSetCautionLabel = () => {
    st.cautionType = params.cautionType ?? 0;
    const showCheck = st.cautionType > 0;
    setPart("checkLabel", { visible: showCheck });
    setPart("checkBox", { visible: showCheck });
    const raw = params.text ?? null;
    st.textFlow = raw;
    // cautionLabel.visible 不恢复照录
    if (!setPart("cautionLabel", {
      text: cautionPlainText(raw),
      textFlow: raw,
    })) {
      st.threw = true;
      st.throwStage = "cautionLabel.textFlow";
    } else if (typeof raw === "string") {
      pend("qYVIParseDetail");
    }
    st.callback = params.callback ?? null;
    st.callback2 = params.callback2 ?? null;
    st.currentState = params.state ?? "normal";
    applyOptions();
  };
  const doSetCautionContent = () => {
    setPart("cautionLabel", { visible: false });
    st.callback = params.callback ?? null;
    st.callback2 = params.callback2 ?? null;
    st.currentState = params.state ?? "normal";
    applyOptions();
    const w = params.contentWidth ?? 0;
    const h = params.contentHeight ?? 0;
    // 旧 content 不移除累积, x 按 480 非 800
    st.contentChildren.push({
      skinName: params.contentSkin ?? null,
      width: w, height: h,
      x: 0.5 * (480 - w), y: 0.5 * (800 - h) });
    eff("addContentChild");
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    st.branch = "CautionView.initUI";
    eff("skinNameSetInInitUI");
  } else if (event === "open") {
    st.branch = "CautionView.open";
    setPart("confirmBtn", {});
    setPart("cancelBtn", {});
    setPart("dialogCloseBtn", {});
    setPart("checkBox", {});
    eff("tapListen");
    eff("checkBoxCallback");
  } else if (event === "show") {
    const type = params.cautionType ?? 0;
    if (type && params.cautionValue
        && params.callback != null) {
      // 已勾不再提示: 回调直达不开窗
      st.branch = "CautionView.show.bypass";
      st.bypassed = true;
      eff("confirmCallbackDirect透出");
    } else {
      st.branch = "CautionView.show";
      st.bypassed = false;
      doSetCautionLabel();
    }
  } else if (event === "setCautionLabel") {
    st.branch = "CautionView.setCautionLabel";
    doSetCautionLabel();
  } else if (event === "showContent"
      || event === "setCautionContent") {
    st.branch = event === "showContent"
      ? "CautionView.showContent"
      : "CautionView.setCautionContent";
    doSetCautionContent();
  } else if (event === "tap") {
    st.branch = "CautionView.onTap";
    const target = params.target;
    if (target === "confirmBtn") {
      if (st.callback != null) {
        eff("confirmCallback透出");
        if (params.callbackThrows) {
          // 回调先行抛错, close 不到达照录
          st.threw = true;
          st.throwStage = "confirmCallback";
        } else {
          st.closed = true;
          eff("closeThis透出");
        }
      } else {
        st.closed = true;
        eff("closeThis透出");
      }
    } else if (target === "cancelBtn") {
      if (st.callback2 != null)
        eff("cancelCallback透出");
      if (params.callbackThrows
          && st.callback2 != null) {
        st.threw = true;
        st.throwStage = "cancelCallback";
      } else {
        st.closed = true;
        eff("closeThis透出");
      }
    } else if (target === "dialogCloseBtn") {
      st.closed = true;
      eff("closeThis透出");
    } else if (target === "checkBox") {
      const selected = params.selected ?? false;
      setPart("checkBox", { selected });
      if (st.cautionType) {
        st.storedCaution = {
          type: st.cautionType, value: selected };
        eff("setCautionValue透出");
      }
    } else {
      eff("tapNoop");
    }
  } else if (event === "close") {
    st.branch = "CautionView.close";
    st.closed = true;
    st.callback = null;
    st.callback2 = null;
    eff("unbindThreeBtns");
    eff("onClose");
    // 文案/标题/钮名/check/cautionType/
    // content 子件残留不清, checkBox 回调不解
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  st.redDots = 0;
  return st;
}

export function cautionListItemsFor() {
  return () => null;
}

export function cautionSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyCautionSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image") {
      const resolved = resIndex
        ? resolveSource(resIndex, p.source) : null;
      item.image = { source: p.source, resolved,
        missing: resIndex
          ? p.source !== "" && !resolved : null,
        sourceEmpty: p.source === "" };
      item.source = p.source;
    }
    if (p.text != null && item.label)
      item.label = { ...item.label, text: p.text };
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      visible: item.visible, state: p.state ?? null,
      textFlow: p.textFlow ?? null,
      selected: p.selected ?? null,
      hostVisible: data.hostVisible,
      cautionType: data.cautionType,
      currentState: data.currentState,
      bypassed: data.bypassed,
      contentChildren: data.contentChildren,
      storedCaution: data.storedCaution,
      closed: data.closed };
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source ?? item.source;
      if (item.tag !== "Image" || !source) continue;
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
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
