// gonggao 目录两皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百三十七步):
// GongGaoWinSkin/ShengQuNoticeWinSkin
// (web/gonggao 目录全部皮肤, 此前无独立赋值层;
// main 目录 GongGaoView 公告页签窗不在本目录,
// 留待 main 组)。盘点: EXML 共 615, 类名未在
// 现有 src/tools/slice/test 提及者 275 (含
// allPlatformFuli 渠道 91 只登记不推进, 提及法
// 高估剩余); 本目录两皮肤合计约 7 节点为剩余
// 最小完整本体目录, 公告属本体先补。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName 精确引用, 不含自身 class):
// - GongGaoWinSkin (宽 418/无 height 属性,
//   宿主 app.GongGaoWin extends gIRYTi,
//   EXML 引用 0/JS skinName 1, reg 层
//   yCIt.CtcxUT): dragDropUI 是普通 Image
//   (非 UIViewFrame, left/right/top/bottom 全 0,
//   scale9Grid 210,141,13,20, source
//   bg_tipstc2_png), closeBtn 60x60
//   (right-39/top-8, 内联底图 btn_guanbi3/
//   down+disabled btn_guanbi4), 标题 Label
//   「公告」size24/0xffb746/粗体/top14 无 id,
//   str Label (text 空串/size23/0xe0c99f/
//   maxWidth364/minHeight174/top58/left27/
//   right27/bottom81), sureBtn「确 定」
//   109x44 (horizontalCenter-4.5/bottom18,
//   内联底图 tips_btn, down 缩放 0.95)。
//   initUI: super.initUI 后 vKruVZ 给 sureBtn/
//   closeBtn 挂 onClick (dragDropUI/str 不赋)。
//   open(...args): if(e) 中 e 是 arguments
//   数组恒真 (无参也进), str.textFlow=
//   hETx.qYVI(e[0]) (无参 e[0] undefined,
//   qYVI 假值回空解析), n=str.height+113,
//   x=(stageWidth-width)/2,
//   y=(stageHeight-n)/2-30 (不调 super.open)。
//   调用方核旧: 通知分发 type10 时
//   ZbzdY(GongGaoWin) 已开则不重开、否则
//   open(GongGaoWin, n) 传通知文本。
//   onClick: sureBtn/closeBtn 任一
//   mAYZL.close(this), 其余无事。
//   close: super.close 传 arguments 数组怪癖
//   + $onClose。
// - ShengQuNoticeWinSkin (426x300, 宿主
//   app.ShengQuNoticeWin extends gIRYTi,
//   EXML 引用 0/JS skinName 1, reg 同层):
//   dragDropUI UIViewFrame
//   skinName=ViewBgWin6Skin, noticeLab
//   (x27/y59/372x163/size22/0xe5ddcf/
//   居中+垂直居中) 默认文案为宵禁提示
//   「夜深了，已经到了宵禁时间…」。
//   initUI: super 后 dragDropUI.setParent(this)
//   +setTitle("公告")+noticeLab.text=""
//   (默认宵禁文案被清空, 此后无任何赋值:
//   open 空体只收 arguments 不用、onChange
//   空体, 全仓 JS 无 open(ShengQuNoticeWin)
//   调用点, 疑似死窗/待外部触发)。
//   close 同上 arguments 数组+$onClose。
// qYVI 核旧: 假值回空 HtmlTextParser 解析,
// 无 <u> 时先转义 </>, 按 | 分段
// getSingleTextFlow1 拼 HTML 再解析, 解析抛错
// console.log「错误的HTML输入」回空。本层
// textFlow 原文透出 + 纯文本粗提取, 解析细节
// 记 pending 不冒充。点击/关窗只透出。
// 未核清: vKruVZ 监听包装细节/qYVI 分段
// 语法细节/str.height 实测排版高/
// ShengQuNoticeWin 实际触发方 (JS 内无调用)。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

export const GONGGAO_CURFEW_TEXT =
  "夜深了，已经到了宵禁时间（22:00-次日8:00），"
  + "系统将强制离线，请在宵禁解除后登陆。"
  + "请合理安排游戏时间，注意休息。";

export const GONGGAO_SKINS = {
  GongGaoWinSkin: S(418, null,
    "app.GongGaoWin", 0, 1, {
      dragDropUI: P("bg_tipstc2_png"),
      closeBtn: P(),
      str: P(null, ""),
      sureBtn: P(null, "确 定"),
    }),
  ShengQuNoticeWinSkin: S(426, 300,
    "app.ShengQuNoticeWin", 0, 1, {
      dragDropUI: P(),
      noticeLab: P(null, GONGGAO_CURFEW_TEXT),
    }),
};

// qYVI 纯文本粗提取: 去 |C:..&T: 段头与
// HTML 标签, 细节记 pending
export function gonggaoPlainText(raw) {
  if (!raw) return "";
  return String(raw)
    .replace(/\|[^|]*?&T:/g, "")
    .replace(/\|/g, "")
    .replace(/<[^>]*>/g, "");
}

const WANT = {};
for (const [name, meta] of Object.entries(GONGGAO_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function gonggaoSkinData({
  skin = "GongGaoWinSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = GONGGAO_SKINS[skin]
    ?? GONGGAO_SKINS.GongGaoWinSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true, currentState: null,
    title: null, x: null, y: null,
    textFlow: null, closed: false,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        state: null, textFlow: null };
  }
  st.skinName = skin;
  st.host = host ?? meta.host;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s)) st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id)) st.assigned.push(id);
  };
  const eff = (s) => st.effects.push(s);
  const part = (id) =>
    (hosts[id] ?? true) && st.parts[id] ? st.parts[id] : null;
  const setPart = (id, patch) => {
    const p = part(id);
    if (p) { Object.assign(p, patch); mark(id); }
    return p;
  };
  const isShengQu = skin === "ShengQuNoticeWinSkin";

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    if (isShengQu) {
      st.branch = "ShengQuNoticeWin.initUI";
      st.title = "公告";
      setPart("dragDropUI", {});
      setPart("noticeLab", { text: "" });
      eff("dragDropUISetParent");
    } else {
      st.branch = "GongGaoWin.initUI";
      setPart("sureBtn", {});
      setPart("closeBtn", {});
      eff("sureCloseTapListen");
    }
  } else if (event === "open") {
    if (isShengQu) {
      // open 空体: 参数全忽略, noticeLab 残留
      st.branch = "ShengQuNoticeWin.open";
      eff("openNoop");
    } else {
      st.branch = "GongGaoWin.open";
      // if(arguments 数组) 恒真, 无参 e[0]=undefined
      const raw = params.text;
      st.textFlow = raw ?? null;
      if (!setPart("str", {
        text: gonggaoPlainText(raw),
        textFlow: raw ?? null,
      })) {
        st.threw = true;
        st.throwStage = "str.textFlow";
      } else {
        pend("qYVIParseDetail");
        const stageW = params.stageWidth ?? 1280;
        const stageH = params.stageHeight ?? 720;
        const winW = params.winWidth ?? meta.width;
        const strH = params.strHeight ?? 174;
        const n = strH + 113;
        st.x = (stageW - winW) / 2;
        st.y = (stageH - n) / 2 - 30;
      }
    }
  } else if (event === "click") {
    st.branch = isShengQu
      ? "ShengQuNoticeWin.onChange"
      : "GongGaoWin.onClick";
    if (!isShengQu
        && (params.target === "sureBtn"
          || params.target === "closeBtn")) {
      st.closed = true;
      eff("closeThis透出");
    } else {
      eff("clickNoop");
    }
  } else if (event === "close") {
    st.branch = isShengQu
      ? "ShengQuNoticeWin.close"
      : "GongGaoWin.close";
    st.closed = true;
    eff("closeArgsArray");
    eff("onClose");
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

export function gonggaoListItemsFor() {
  return () => null;
}

export function gonggaoSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

// 把数据赋值到绘制清单: Image 落 source,
// Label 落 text, 各部件落 visible。
export function applyGonggaoSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) => list.items.find((i) => i.id === id) ?? null;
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
        missing: resIndex ? p.source !== "" && !resolved : null,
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
      hostVisible: data.hostVisible,
      title: data.title, x: data.x, y: data.y,
      closed: data.closed };
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source ?? item.source;
      if (item.tag !== "Image" || !source) continue;
      if (resolveSource(resIndex, source)) stats.sourceHit++;
      else stats.sourceMissing++;
    }
  }
  const byPath = new Map(list.items.map((i) => [i.path, i]));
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
    const parent = parentPath ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true) && item.visible;
  }
  return stats;
}
