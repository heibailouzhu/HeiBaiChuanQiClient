// ghost 目录剩余一皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百四十三步):
// GhostAutoViewSkin (web/ghost 目录五皮肤
// 之一, GhostSkin/RoleGhostSkin/ResonateItem
// 两皮肤此前已覆盖, 本皮肤此前无独立赋值
// 层; 本体神魔自动修炼目标等级选择小窗)。
// 盘点: EXML 共 615, 类名未在现有 src/tools/
// slice/test/README 提及者本步前 233 (含
// allPlatformFuli 渠道只登记不推进, 提及法
// 高估剩余; 上步头注 234 为其动手前数),
// 本步后 232。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName 精确引用, 不含自身 class):
// - GhostAutoViewSkin (宽 470/无 height,
//   窗框 dragDropUI UIViewFrame
//   ViewBgWin5Skin 473x346, 宿主
//   app.GhostAutoView extends gIRYTi,
//   EXML 引用 0/JS skinName 1, reg 层
//   yCIt.CtcxUT, 构造 OPENVIEW_CENTER):
//   strLab 皮肤旧文「消耗神魔结晶自动修炼
//   神魔字体」(字体为皮肤笔误, open 覆写),
//   typeLab「技能升到」, lbCount「100」
//   绿字, addBtn/jianBtn Btn0Skin 图标
//   get_jj2/get_jj1 上下小钮, 静态「级停止」,
//   sureBtn/cancelBtn 内联 tips_btn 皮肤
//   label 皮肤旧文同为「确 定」(cancelBtn
//   靠 initUI 改「取 消」照录)。
//   initUI: super 后 dragDropUI.setParent
//   + setTitle(language_Ghost_TITLE「神魔」),
//   sureBtn=language_Common_59「确 定」,
//   cancelBtn=language_Common_60「取 消」,
//   四钮挂 onClick。
//   open(id, name, lvMin, lvMax): 参数数组
//   恒真值 (无参时四字段 undefined 照录),
//   curNum=lvMin, lbCount=curNum+""; 取
//   GhostView 实例: 不存在则消耗名 s="";
//   存在且 checkYes (元宝代替勾选) 选中
//   s=绿 language_System25[3]「元宝」;
//   未选中查 demonsbodyConfig[id][lvMin]
//   行 (id 不在表旧解引用抛错, 行缺失
//   s=""), getItemIDByCost(cost).itemId2
//   = 首个 type!=2 的 cost id (与持有量
//   无关, 全 type2/空 cost 时为 0 查
//   StdItems[0] 旧大概率抛错), s=绿该
//   物品名; strLab.textFlow=qYVI(replace
//   (language_Ghost_DESC14「消耗%s自动
//   修炼神魔之体」, s)), typeLab=name+
//   language_Common_263「升到」。
//   onClick: addBtn curNum+1 超 lvMax
//   钳 lvMax, jianBtn curNum-1 低于
//   lvMin 钳 lvMin, 均回写 lbCount
//   (未 open 先点 curNum undefined 运算
//   得 NaN 且钳制比较恒假照录);
//   sureBtn GhostView 存在才
//   upPost2(id, curNum) 只透出, 无论
//   存在与否关窗; cancelBtn 只关窗。
//   close: super.close(arguments 数组)+
//   $onClose+解绑四钮, 其余全残留。
// 调用方 ResonateItemRender.clickFunction2
// (自动修炼钮): GhostView.isAuto 时任意
// 行点击都 stopAutoUp (不查 id 照录);
// 否则 nLv>=demonsconstConfig.maxlevel
// 弹 language_Tips85 满级提示; 否则本窗
// 未开才 open(+id, name, nLv+1, 10)
// (lvMax 硬编码 10 非读 maxlevel, 真实
// 配置两者同为 10)。
// 确定后 GhostView.upPost2 只透出不真发:
// 摘旧定时器/isAuto=true/autoId/autoLevel
// 记目标/行钮改「取消自动」/立即
// autoUpPost + 150ms 重复定时; 达标
// (updateView 中 nLv>=autoLevel) 或材料
// 不足 (getCostObj 按 GhostView.cfgCur
// 而非 autoId 行查消耗怪癖, 弹
// GaimItemWin) 停; 每拍 send_31_2
// (autoId, +checkYes) 只透出, checkYes
// 且元宝<price 时先停自动仍照发一拍
// (逗号表达式怪癖照录于头注, 本层不
// 模拟定时器)。
// 真实配置 (config.xml, ghost 步已核):
// demonsbodyConfig 5 pos (1嗜血/2穿杨/
// 3怒斩/4激斗/5强身) x lv0-10, cost 恒
// [{type0,id970 神魔结晶,count1},
// {type2,id2 绑定金币,count100}] 故
// itemId2 恒 970「神魔结晶」;
// demonsconstConfig.maxlevel=10;
// DemonsReplaceConfig 末行 price=50
// (元宝代替价, 本窗只显「元宝」不显价)。
// qYVI 同 gonggao 步: 原文透出 + 纯文本
// 粗提取, 解析细节记 pending 不冒充。
// 发包/关窗/定时器只透出不真执行。
// 未核清: qYVI 分段语法/StdItems[0]
// 是否存在/language_Tips85 全文。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

export const GHOST_AUTO_TITLE = "神魔";
export const GHOST_AUTO_DESC_TPL =
  "消耗%s自动修炼神魔之体";
export const GHOST_AUTO_COST_FALLBACK =
  { itemId: 970, name: "神魔结晶" };
export const GHOST_AUTO_YUANBAO = "元宝";

export const GHOST_AUTO_SKINS = {
  GhostAutoViewSkin: S(470, null,
    "app.GhostAutoView", 0, 1, {
      dragDropUI: P(),
      strLab: P(null, "消耗神魔结晶自动修炼神魔字体"),
      typeLab: P(null, "技能升到"),
      lbCount: P(null, "100"),
      addBtn: P(null, "Button"),
      jianBtn: P(null, "Button"),
      sureBtn: P(null, "确 定"),
      cancelBtn: P(null, "确 定"),
    }),
};

export function ghostAutoPlainText(raw) {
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

// 旧 getItemIDByCost 的 itemId2 口径:
// 首个 type!=2 的 cost id, 无则 0
export function ghostAutoCostItemId(cost) {
  for (const c of cost ?? [])
    if (c && c.type !== 2) return c.id;
  return 0;
}

const WANT = {};
for (const [name, meta]
    of Object.entries(GHOST_AUTO_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function ghostAutoSkinData({
  skin = "GhostAutoViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = GHOST_AUTO_SKINS[skin]
    ?? GHOST_AUTO_SKINS.GhostAutoViewSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true,
    title: null, closed: false,
    id: null, name: null,
    lvMin: null, lvMax: null, curNum: null,
    checkYes: null, ghostViewPresent: null,
    costItemId: null, costName: null,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        textFlow: null };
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
  const setFlow = (id, flow) => {
    setPart(id, {
      text: ghostAutoPlainText(flow),
      textFlow: flow });
    pend("qYVIParseDetail");
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    st.branch = "GhostAutoView.initUI";
    st.title = GHOST_AUTO_TITLE;
    setPart("dragDropUI", { text: GHOST_AUTO_TITLE });
    setPart("sureBtn", { text: "确 定" });
    setPart("cancelBtn", { text: "取 消" });
    eff("tapListen");
  } else if (event === "open") {
    st.branch = "GhostAutoView.open";
    st.id = params.id;
    st.name = params.name ?? "";
    st.lvMin = params.lvMin;
    st.lvMax = params.lvMax;
    st.curNum = st.lvMin;
    st.checkYes = !!params.checkYes;
    st.ghostViewPresent =
      params.ghostViewPresent ?? true;
    st.closed = false;
    setPart("lbCount", { text: st.curNum + "" });
    let s = "";
    st.costItemId = null;
    st.costName = null;
    if (st.ghostViewPresent) {
      if (st.checkYes) {
        st.costName = GHOST_AUTO_YUANBAO;
        s = "|C:0x28ee01&T:"
          + GHOST_AUTO_YUANBAO + "|";
      } else {
        const tables = params.tables ?? null;
        const posKnown = tables?.ghostPosList
          ? tables.ghostPosList().includes(st.id)
          : params.demonsBodyMissing !== true;
        if (!posKnown) {
          // demonsbodyConfig[id] undefined
          // 再取 [lvMin] 旧抛错, strLab/
          // typeLab 未赋值中断照录
          st.threw = true;
          st.throwStage =
            "demonsbodyConfig[id][lvMin]";
        } else {
          const row = params.bodyRow !== undefined
            ? params.bodyRow
            : tables?.ghostBodyRow
              ? tables.ghostBodyRow(st.id, st.lvMin)
              : { cost: [
                  { type: 0, id: 970, count: 1 },
                  { type: 2, id: 2, count: 100 }] };
          if (row) {
            st.costItemId =
              ghostAutoCostItemId(row.cost);
            if (!st.costItemId) {
              // StdItems[0] 未核, 旧大概率
              // 解引用 name 抛错, 显形不编造
              st.threw = true;
              st.throwStage = "StdItems[0].name";
              pend("stdItems0Unknown");
            } else {
              st.costName = params.costName
                ?? tables?.items?.get(st.costItemId)
                  ?.name
                ?? (st.costItemId
                    === GHOST_AUTO_COST_FALLBACK.itemId
                  ? GHOST_AUTO_COST_FALLBACK.name
                  : null);
              if (st.costName == null)
                pend("costItemNameUnknown");
              else
                s = "|C:0x28ee01&T:"
                  + st.costName + "|";
            }
          }
        }
      }
    }
    if (!st.threw) {
      setFlow("strLab", GHOST_AUTO_DESC_TPL
        .replace("%s", s));
      setPart("typeLab",
        { text: st.name + "升到" });
    }
  } else if (event === "tap") {
    st.branch = "GhostAutoView.onClick";
    const target = params.target;
    if (target === "addBtn"
        || target === "jianBtn") {
      // 未 open 时 curNum 为 null, 旧
      // undefined 运算得 NaN 照录
      let cur = st.curNum == null
        ? NaN : st.curNum;
      cur += target === "addBtn" ? 1 : -1;
      if (target === "addBtn"
          && cur > st.lvMax) cur = st.lvMax;
      if (target === "jianBtn"
          && cur < st.lvMin) cur = st.lvMin;
      st.curNum = cur;
      setPart("lbCount", { text: cur + "" });
    } else if (target === "sureBtn") {
      const present = params.ghostViewPresent
        ?? st.ghostViewPresent ?? true;
      if (present) {
        eff(`upPost2:${st.id},${st.curNum}透出`);
        eff("autoTimer150ms透出");
        eff("send_31_2透出");
      }
      eff("closeThis透出");
      st.closed = true;
    } else if (target === "cancelBtn") {
      eff("closeThis透出");
      st.closed = true;
    } else {
      eff("tapNoop");
    }
  } else if (event === "close") {
    st.branch = "GhostAutoView.close";
    st.closed = true;
    eff("unbindBtns");
    // 其余全残留不清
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

export function ghostAutoListItemsFor(data) {
  // 本皮肤无 List/TabBar
  return () => null;
}

export function ghostAutoSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyGhostAutoSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    redDots: 0,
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
      visible: item.visible,
      textFlow: p.textFlow ?? null,
      id: data.id, curNum: data.curNum,
      lvMin: data.lvMin, lvMax: data.lvMax,
      checkYes: data.checkYes,
      costName: data.costName,
      title: data.title,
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
