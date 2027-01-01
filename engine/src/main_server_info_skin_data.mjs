// mainServerInfo 目录一皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百三十八步):
// MainServerInfoWinSkin (web/mainServerInfo
// 目录全部皮肤, 此前无独立赋值层)。盘点:
// EXML 共 615, 类名未在现有 src/tools/slice/
// test 提及者 239 (含 allPlatformFuli 渠道
// 只登记不推进, 提及法高估剩余); 本目录
// 一皮肤 660x677 为剩余最小完整本体目录
// 之一 (char/otherplayer 为空壳皮肤 JS 无
// 引用, 本步先做有宿主的区服信息窗)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName 精确引用, 不含自身 class):
// - MainServerInfoWinSkin (660x677, 宿主
//   app.MainServerInfoWin extends gIRYTi,
//   EXML 引用 0/JS skinName 1, name=
//   MainServerInfoWin, OPENVIEW_CENTER,
//   reg 层 yCIt.CtcxUT): 底图 rule_bg
//   scale9 6,6,36,36 全幅, 标题底
//   rule_biaotibg x137y9, dragDropUI
//   UIViewFrame skinName=UIViewFrameSkin
//   currentState=default7 全幅, title Label
//   (text 空串/y16/居中/size24/0xFFB746/
//   粗体), Scroller 620x593 x20y57 内
//   contentLabel (text 空串/size20/x7y7/
//   宽600/lineSpacing6/0xF0C896)。
//   initUI: super 后 dragDropUI.
//   setCurrentState("default7")+setParent
//   (this), title.text=language_Common_91
//   「区服信息」(contentLabel 不赋)。
//   open(...args 全忽略, 不调 super.open):
//   n="" 依次拼 -- GlobalData.serverID
//   真值才拼 language_Common_94「当前
//   服务器：」+"S"+serverID+"\n\n";
//   sectionOpenDay 真值才拼 Common_93
//   「开服天数：第」+"|C:0x28ee01&T:"+
//   天数+"|"+Time_Days「天」+"\n\n";
//   combineServerCount 真值且
//   sectionOpenDay>=8 才拼 Common_92
//   「当前合服次数：」+次数+"\n\n"。
//   随后 s="" 遍历 VlaoF.ServerInfoConfig
//   (for-in 枚举序, 整数键升序), 凡
//   sectionOpenDay>=row.openserverday
//   就 s=row.ServerInfo 覆盖 (后合格者
//   胜, 非取最大阈值; 行缺失/为 null 时
//   读 openserverday 抛错, ServerInfo
//   缺失拼出 "undefined" 照录); n+=s,
//   contentLabel.textFlow=qYVI(n)。
//   GlobalData 三字段默认均 0 (serverID/
//   sectionOpenDay 由 26/28 下发 i32/u16,
//   本引擎 global.mjs 已接; combineServer
//   Count 全 JS 只有默认 0 与本窗读取,
//   无赋值点, 合服行现行恒不显示)。
//   真实 config ServerInfoConfig 五行
//   键 50/8/25/1/85 (openserverday 同键,
//   枚举升序 1/8/25/50/85), ServerInfo
//   为版本说明富文本。config_tables 补
//   serverInfoConf 原表透出 (缺表 null
//   与空表区分, for-in undefined 旧不抛)。
//   close: super.close 传 arguments 数组
//   怪癖 + $onClose + dragDropUI.destroy()
//   后置 null (重开须重建, 本层计数)。
// - 入口 MainServerInfoRuleIcon extends
//   RuleIconBase: 只设 OGsurv=[post_g_0_7,
//   post_26_28] 刷新订阅, 无 checkShowIcon
//   覆写 (显隐走基类+RuleConf 配置)。
// qYVI 同 gonggao 步: 原文透出 + 纯文本
// 粗提取, 解析细节记 pending 不冒充。
// 未核清: qYVI 分段语法/UIViewFrame
// default7 帧细节 (viewframe 步已做通用层)/
// combineServerCount 外部注入方 (JS 内无)。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

export const MAIN_SERVER_INFO_TITLE = "区服信息";

export const MAIN_SERVER_INFO_SKINS = {
  MainServerInfoWinSkin: S(660, 677,
    "app.MainServerInfoWin", 0, 1, {
      dragDropUI: P(),
      title: P(null, ""),
      contentLabel: P(null, ""),
    }),
};

export function mainServerInfoPlainText(raw) {
  if (!raw) return "";
  return String(raw)
    .replace(/\|[^|]*?&T:/g, "")
    .replace(/\|/g, "")
    .replace(/<[^>]*>/g, "");
}

// open 拼文纯函数: 入参即 GlobalData 三字段
// + ServerInfoConfig 原表 (可 null)。
export function composeMainServerInfo({
  serverID = 0, sectionOpenDay = 0,
  combineServerCount = 0,
  serverInfoConfig = null,
} = {}) {
  let n = "";
  if (serverID)
    n += "当前服务器：" + "S" + serverID + "\n\n";
  if (sectionOpenDay)
    n += "开服天数：第" + "|C:0x28ee01&T:"
      + sectionOpenDay + "|" + "天" + "\n\n";
  if (combineServerCount && sectionOpenDay >= 8)
    n += "" + "当前合服次数："
      + combineServerCount + "\n\n";
  let s = "", pickedKey = null;
  for (const a in serverInfoConfig) {
    const r = serverInfoConfig[a];
    if (sectionOpenDay >= r.openserverday) {
      s = r.ServerInfo;
      pickedKey = a;
    }
  }
  n += s;
  return { text: n, pickedKey,
    configMissing: serverInfoConfig == null };
}

const WANT = {};
for (const [name, meta]
    of Object.entries(MAIN_SERVER_INFO_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function mainServerInfoSkinData({
  skin = "MainServerInfoWinSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = MAIN_SERVER_INFO_SKINS[skin]
    ?? MAIN_SERVER_INFO_SKINS.MainServerInfoWinSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true, currentState: null,
    title: null, textFlow: null, pickedKey: null,
    configMissing: false, closed: false,
    dragDestroyed: false,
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

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    st.branch = "MainServerInfoWin.initUI";
    st.currentState = "default7";
    st.title = MAIN_SERVER_INFO_TITLE;
    setPart("dragDropUI", { state: "default7" });
    setPart("title", { text: MAIN_SERVER_INFO_TITLE });
    eff("dragDropUISetParent");
  } else if (event === "open") {
    st.branch = "MainServerInfoWin.open";
    try {
      const composed = composeMainServerInfo(params);
      st.textFlow = composed.text;
      st.pickedKey = composed.pickedKey;
      st.configMissing = composed.configMissing;
      if (composed.configMissing)
        pend("serverInfoConfigMissing");
      if (!setPart("contentLabel", {
        text: mainServerInfoPlainText(composed.text),
        textFlow: composed.text,
      })) {
        st.threw = true;
        st.throwStage = "contentLabel.textFlow";
      } else {
        pend("qYVIParseDetail");
      }
    } catch {
      // 行 null 读 openserverday 抛错照录,
      // contentLabel 保持旧值
      st.threw = true;
      st.throwStage = "ServerInfoConfigRow";
    }
  } else if (event === "close") {
    st.branch = "MainServerInfoWin.close";
    st.closed = true;
    st.dragDestroyed = true;
    eff("closeArgsArray");
    eff("onClose");
    eff("dragDropUIDestroy");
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

export function mainServerInfoListItemsFor() {
  return () => null;
}

export function mainServerInfoSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyMainServerInfoSkinData(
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
      hostVisible: data.hostVisible,
      title: data.title,
      pickedKey: data.pickedKey,
      configMissing: data.configMissing,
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
