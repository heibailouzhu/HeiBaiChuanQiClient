// setup 目录下拉四皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百四十四步):
// SetDropDownSkin/SetDropDownItemSkin +
// SetAIDropDownSkin/SetAIDropDownItemSkin
// (web/setup 目录此前未覆盖的全部四皮肤,
// 其余 setup 皮肤 setting 步已覆盖; 本体
// 设置-保护技能下拉 + 设置-AI 技能下拉)。
// 盘点: EXML 共 615, 类名未在现有 src/tools/
// slice/test/README 提及者本步前 233 (含
// allPlatformFuli 渠道只登记不推进, 提及法
// 高估剩余), 本步后 229 (四皮肤全覆盖)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName 精确引用, 不含自身 class):
// - SetDropDownSkin (无宽高, 内 Group 宽
//   201, states up/down, 宿主
//   app.SetDropDownView extends BaseView,
//   EXML 引用 1 SetUpProtectSkin hp1Drop/
//   hp2Drop 两实例 skinName, JS 类名 5):
//   com_bg_kuang_xian2 框, icon 40x40
//   source 皮肤空串, value 皮肤旧文
//   「回城卷轴随」, list y46 includeIn
//   down itemRendererSkinName=
//   SetDropDownItemSkin (touchEnabled
//   up 假/down 真), btn ToggleButton
//   Btn13Skin label「按钮」visible=false
//   touchEnabled=false (恒隐照录)。
// - SetDropDownItemSkin (195x46, states
//   up/down, 宿主 app.SetDropDownItemView
//   extends BaseItemRender, EXML 引用 1
//   上 list, JS 类名 5): icon 40x40 +
//   nameLbl 空文。
// - SetAIDropDownSkin (无宽高, 内 Group
//   宽 166, states up/down, 宿主
//   app.SetAIDropDownView, EXML 引用 1
//   SetUpAISkin isAutoReleaseArr2
//   visible=false, JS 类名 5): 同框,
//   无 icon, value 同旧文「回城卷轴随」
//   (down 态蓝字 0x0066ff/up 米色),
//   list 同上 itemRendererSkinName=
//   SetAIDropDownItemSkin, btn 可见
//   (x129) touchEnabled=false。
// - SetAIDropDownItemSkin (166x46, 宿主
//   app.SetAIDropDownItemView, EXML
//   引用 1, JS 类名 5): 只有 nameLbl。
// 两宿主同构 (构造 dropIndex=-1):
// childrenCreated->init: touchEnabled=
// true, currentState=up, btn.currentState
// =up, list 挂 ITEM_TAP listSelect, 本体
// 挂 tap onTap, 挂 REMOVED_FROM_STAGE
// removeStage, dataPro=空 ArrayCollection,
// list.itemRenderer=对应 ItemView,
// list.dataProvider=dataPro。
// onTap: currentState 与 btn.currentState
// 各自独立翻转 up/down (两者失同步时
// 照录不纠正), stopPropagation, stage
// 存在时 down 挂 stage tap/up 解挂
// (点外部关下拉靠 stage 同一 onTap)。
// listSelect(e): i=SkillConf[e.item],
// n=SkillsLevelConf[e.item][1] (e.item
// 不在 SkillsLevelConf 时旧解引用 [1]
// 抛错, 在表无 1 级行 n=undefined 静默);
// i&&i.name&&n&&n.skillName 才赋值:
// AI 版只 value.text=i.name (不发包
// 不记选择照录); 保护版 value+
// icon.source=n.skillName + ywzle(
// SetUp_Protection=4, dropIndex, e.item)
// + send_17_5(4, dropIndex, e.item)
// 只透出。listSelect 本身不关下拉
// (关靠 tap 冒泡到本体 onTap 翻转,
// 本层分开建模)。
// setData(t)=dataPro.replaceAll(t),
// setLabel/setIcon(仅保护版)/getLabel,
// setDropIndex, getEnabled=list.
// touchEnabled (名 enabled 实为状态
// 决定: up 假/down 真怪癖照录)。
// destructor: 解 list ITEM_TAP/本体 tap/
// REMOVED_FROM_STAGE + removeStage()
// (stage 存在才解 stage tap), 其余残留。
// 两 ItemView dataChanged: data 真值才
// 查 SkillConf[data] 与
// SkillsLevelConf[data][1] (AI 版取 [1]
// 后丢弃不用, 缺表仍旧抛错照录);
// e&&e.name 才 nameLbl.text=e.name,
// 保护版另 i&&i.skillName 才
// icon.source; 守卫不中旧文残留不重置。
// 调用方核旧 (死下拉怪癖):
// - SetUpProtect hp1Drop/hp2Drop 在
//   EXML touchEnabled=false +
//   touchChildren=false; 全 JS 无
//   setData/setDropIndex 调用 (两法仅
//   定义处出现), 故 list 恒空、
//   dropIndex 恒 -1、点不开; 显示恒由
//   updateCheckBox 写死: hp1=SkillConf
//   [55] 名 + SkillsLevelConf[55][1]
//   图标, hp2=[58]; 存量值 n/s 只用于
//   纠正发包 (hp1: n<=0||n==58 发
//   send_17_5(4,SetUp_Hp1Item,55);
//   hp2: s<=0||s==55 发 58, 只透出),
//   显示不随存量变照录。close 调两
//   destructor。
// - SetUpAI isAutoReleaseArr2 EXML
//   visible=false 且 JS 零引用, AI
//   下拉整件死代码照录不恢复功能。
// 真实配置 (config.xml 本地核): SkillConf
// 99 行, 55「回城」SkillsLevelConf[55][1]
// .skillName=skillicon_ty2, 58「随机」
// [58][1]=skillicon_ty5; BRMgl.
// SetUp_Protection=4。配置本体不入仓,
// 样本经 tables.skills/skillLevelRow
// 读真实行, 缺表用上真实值兜底。
// 发包/监听只透出不真执行。drawState
// 透传绘制清单 state (down 才展开
// list, 本步样本用; 其余皮肤无此字段
// 不受影响)。
// 未核清: ITEM_TAP 后 tap 冒泡关下拉
// 的 Egret 事件序实测/Btn13Skin 展开/
// BaseView vKruVZ/fEHj 监听封装细节。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

export const SETUP_DROPDOWN_PROTECTION = 4;
export const SETUP_DROPDOWN_FALLBACK = {
  55: { name: "回城", skillName: "skillicon_ty2" },
  58: { name: "随机", skillName: "skillicon_ty5" },
};

export const SETUP_DROPDOWN_SKINS = {
  SetDropDownSkin: S(null, null,
    "app.SetDropDownView", 1, 5, {
      icon: P(""),
      value: P(null, "回城卷轴随"),
      list: P(),
      btn: P(null, "按钮", false),
    }),
  SetDropDownItemSkin: S(195, 46,
    "app.SetDropDownItemView", 1, 5, {
      icon: P(),
      nameLbl: P(null, ""),
    }),
  SetAIDropDownSkin: S(null, null,
    "app.SetAIDropDownView", 1, 5, {
      value: P(null, "回城卷轴随"),
      list: P(),
      btn: P(null, "按钮"),
    }),
  SetAIDropDownItemSkin: S(166, 46,
    "app.SetAIDropDownItemView", 1, 5, {
      nameLbl: P(null, ""),
    }),
};

const isAI = (skin) => skin.includes("AI");
const isItem = (skin) => skin.includes("Item");

const WANT = {};
for (const [name, meta]
    of Object.entries(SETUP_DROPDOWN_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function setupDropdownSkinData({
  skin = "SetDropDownSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = SETUP_DROPDOWN_SKINS[skin]
    ?? SETUP_DROPDOWN_SKINS.SetDropDownSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true,
    currentState: null, btnState: null,
    drawState: null,
    dropIndex: -1, data: null, items: [],
    label: null, stageTap: false,
    touchEnabled: null, destructed: false,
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
  // 旧 SkillConf/SkillsLevelConf 直读口径:
  // tables 在则读真实行; 缺行分两种:
  // 技能不在 SkillsLevelConf 旧抛错,
  // 在表无 1 级行静默。params 可注入
  // skillRow/levelRow/missingLevelTable
  // 供测试与样本。
  const lookup = (id) => {
    const tables = params.tables ?? null;
    let name = params.skillName;
    let skillName = params.iconName;
    let levelTableMissing =
      params.missingLevelTable === true;
    if (tables) {
      name = tables.skills?.get(id)?.name;
      const levels = tables.skillLevels?.get(id);
      levelTableMissing = !levels;
      skillName = tables.skillLevelRow
        ? tables.skillLevelRow(id, 1)?.skillName
        : undefined;
    } else if (name === undefined
        && SETUP_DROPDOWN_FALLBACK[id]) {
      name = SETUP_DROPDOWN_FALLBACK[id].name;
      skillName ??=
        SETUP_DROPDOWN_FALLBACK[id].skillName;
    }
    return { name, skillName, levelTableMissing };
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "init") {
    st.branch = `${meta.host}.init`;
    st.touchEnabled = true;
    st.currentState = "up";
    st.btnState = "up";
    st.drawState = "up";
    st.items = [];
    eff("listItemTapListen");
    eff("tapListen");
    eff("removedFromStageListen");
    eff(`itemRenderer:${isAI(skin)
      ? "SetAIDropDownItemView"
      : "SetDropDownItemView"}`);
  } else if (event === "tap") {
    st.branch = `${meta.host}.onTap`;
    st.currentState =
      st.currentState === "up" ? "down" : "up";
    st.btnState =
      st.btnState === "up" ? "down" : "up";
    st.drawState = st.currentState;
    eff("stopPropagation");
    if (params.stage !== false) {
      st.stageTap = st.currentState === "down";
      eff(st.stageTap
        ? "stageTapListen" : "stageTapUnlisten");
    }
  } else if (event === "setData") {
    st.branch = `${meta.host}.setData`;
    st.items = [...(params.items ?? [])];
    setPart("list", {});
    eff(`replaceAll:${st.items.length}`);
  } else if (event === "setLabel") {
    st.branch = `${meta.host}.setLabel`;
    st.label = params.label;
    setPart("value", { text: params.label });
  } else if (event === "setIcon") {
    st.branch = `${meta.host}.setIcon`;
    if (isAI(skin)) pend("aiHasNoSetIcon");
    else setPart("icon", { source: params.icon });
  } else if (event === "setDropIndex") {
    st.branch = `${meta.host}.setDropIndex`;
    st.dropIndex = params.dropIndex;
  } else if (event === "listSelect"
      || event === "itemDataChanged") {
    const id = event === "listSelect"
      ? params.item : params.data;
    st.branch = event === "listSelect"
      ? `${meta.host}.listSelect`
      : `${meta.host}.dataChanged`;
    if (event === "itemDataChanged" && !id) {
      // data 假值整段跳过, 旧文残留
    } else {
      const { name, skillName, levelTableMissing }
        = lookup(id);
      if (levelTableMissing) {
        // SkillsLevelConf[id][1] 旧抛错,
        // 赋值未发生中断照录
        st.threw = true;
        st.throwStage = "SkillsLevelConf[id][1]";
      } else if (event === "itemDataChanged") {
        st.data = id;
        if (name)
          setPart("nameLbl", { text: name });
        if (!isAI(skin) && skillName)
          setPart("icon", { source: skillName });
      } else if (name && skillName) {
        st.label = name;
        setPart("value", { text: name });
        if (!isAI(skin)) {
          setPart("icon", { source: skillName });
          eff(`ywzle:${SETUP_DROPDOWN_PROTECTION},`
            + `${st.dropIndex},${id}透出`);
          eff(`send_17_5:${SETUP_DROPDOWN_PROTECTION},`
            + `${st.dropIndex},${id}透出`);
        }
      }
    }
  } else if (event === "protectDefaults") {
    // SetUpProtect.updateCheckBox 下拉段:
    // 显示写死 55/58, 存量只纠正发包
    st.branch = "SetUpProtect.updateCheckBox";
    const fixedId = params.which === "hp2" ? 58 : 55;
    const { name, skillName } = lookup(fixedId);
    if (name) {
      st.label = name;
      setPart("value", { text: name });
    }
    if (skillName)
      setPart("icon", { source: skillName });
    const stored = params.stored;
    const wrong = params.which === "hp2"
      ? stored <= 0 || stored === 55
      : stored <= 0 || stored === 58;
    if (wrong) {
      const key = params.which === "hp2"
        ? "SetUp_Hp2Item" : "SetUp_Hp1Item";
      eff(`ywzle:${SETUP_DROPDOWN_PROTECTION},`
        + `${key},${fixedId}透出`);
      eff(`send_17_5:${SETUP_DROPDOWN_PROTECTION},`
        + `${key},${fixedId}透出`);
    }
  } else if (event === "destructor") {
    st.branch = `${meta.host}.destructor`;
    st.destructed = true;
    eff("unbindListItemTap");
    eff("unbindTap");
    eff("unbindRemovedFromStage");
    if (params.stage !== false && st.stageTap) {
      st.stageTap = false;
      eff("stageTapUnlisten");
    }
    // 其余全残留不清
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  // getLabel/getEnabled 旧口径显形
  st.getLabel = st.parts.value?.text ?? null;
  st.getEnabled = st.currentState === "down";
  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  st.redDots = 0;
  return st;
}

export function setupDropdownListItemsFor(data) {
  return (info) => {
    if (info.tag === "List"
        && (info.itemRendererSkinName
            === "SetDropDownItemSkin"
          || info.itemRendererSkinName
            === "SetAIDropDownItemSkin")) {
      return (data?.items ?? [])
        .map((id) => ({ data: id }));
    }
    return null;
  };
}

export function setupDropdownSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applySetupDropdownSkinData(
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
  // list 展开项按 data 技能 id 赋值
  // (ItemView.dataChanged 口径)
  for (const item of list.items) {
    const m = item.path.match(/\/item\[(\d+)\][@/]/);
    const rid = m
      ? (data.items ?? [])[Number(m[1])] : null;
    if (rid != null
        && (item.id === "nameLbl"
          || item.id === "icon")) {
      const row = SETUP_DROPDOWN_FALLBACK[rid];
      if (row && item.id === "nameLbl" && item.label)
        item.label = { ...item.label, text: row.name };
      if (row && item.id === "icon") {
        item.image = { source: row.skillName,
          resolved: resIndex
            ? resolveSource(resIndex, row.skillName)
            : null,
          missing: resIndex
            ? !resolveSource(resIndex, row.skillName)
            : null,
          sourceEmpty: false };
        item.source = row.skillName;
      }
    }
  }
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
      currentState: data.currentState,
      btnState: data.btnState,
      dropIndex: data.dropIndex,
      label: data.label,
      items: data.items };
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
