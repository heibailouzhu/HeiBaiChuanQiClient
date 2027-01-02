// role/ring 目录两皮肤 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百五十九步):
// RingIconItemSkin + RingIconItemSkin2
// (web/role/ring 两枚特戒图标项皮肤; 同目录
// RingSkin 为 NewRingSkin 子串误提、
// RingAttrItemSkin 上一步头注顺带提及,
// 两者赋值层未做, 不在本步范围; 特戒强化
// 协议此前已接入, 无新协议)。
// 盘点: EXML 共 615, 类名未在现有 src/tools/
// slice/test/README 提及者本步前复算 188 (含
// allPlatformFuli 渠道 64 只登记不推进,
// 提及法高估剩余; 上一步记 187, 与本轮子串
// 复算差 1, 本目录两皮肤已因上一步 README
// 下一步候选被提及), 本步后 186 (两皮肤
// 提及状态不变, README 下一步候选顺带提及
// openServerSports 三皮肤 -2)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName/itemRendererSkinName 精确
// 引用, 不含自身 class):
// - RingIconItemSkin (72x72, EXML 引用 2/JS
//   skinName 1): effect 选中底
//   icon_ring_xuanzhong visible=false,
//   无 id Image x4y4.8 source="" 空图残留
//   (从不赋值), icon verticalCenter=-1.5
//   horizontalCenter=0 source="" 空,
//   redPoint RedDotControl top=4 right=4。
//   EXML 2 引用全是 RingSkin/NewRingSkin
//   隐藏 tabBar (visible=false 组内) 的
//   itemRendererSkinName, 实际项走 iconList
//   itemRenderer 类赋皮, tabBar 路疑死。
//   宿主 app.RingIconItemView extends
//   BaseItemRender: 构造 skinName 本皮。
//   dataChanged: visible=null!=data (根
//   显隐), data 真才赋值——_pos=data.pos/
//   _lv=data.lv, effect.visible=
//   1==data.ZbzdY (松比较, "1"/true 亦亮),
//   icon.source="btn_sj_"+pos+
//   (effect.visible?"_u":"_d") (图集
//   btn_sj_1..6 _u/_d 全在); 红点分两路:
//   1==_pos (松比较) 时查
//   SpecialRingConfig[_pos][_lv+1] (下一级,
//   lv 为字符串时 _lv+1 拼串查表), 有行才
//   redPoint.visible=isRedDot(行.cost),
//   无行 (满级) 恒隐, 但 pos 键不在表内
//   (如 "01" 松等 1 而键缺失) 先抛错,
//   effect/icon 已赋后截断; 否则先
//   roleModel.getRingLiveState(_pos)
//   (查 StrengthenMgr RingJob 字典有无
//   同 pos, 松比较), 已激活恒隐, 未激活
//   查 RingBuyJobConfig[_pos][_lv][1]
//   ——职业下标硬编码 1, 不看 data.job,
//   任一层缺失抛错截断 (真实表只有
//   pos2/3、lv1、job1..3, 故 pos4/5/6 或
//   lv 非 1 未激活必抛; 而 setTabData 只
//   放行 AttrLookupConfig[Special].name
//   ringid1..4, pos5/6 特戒永不进页签,
//   pos4 进页签且未激活即抛, 照录)。
//   isRedDot(cost,倍率=1): cost 假返 1
//   (红点亮), 逐项持有量< count*倍率
//   返 0, 全够返 1 (空 cost 数组亦亮);
//   持有量 MPDpiB 按 type 查背包/货币,
//   本层 owned 注入+pending。
//   data 空/假: 只隐根, effect/icon/
//   redPoint 残留上一 data 赋值不清除。
//   pos/lv 只读 getter, destroy 走
//   lEYZI.Naoc 透出。数据生产方 RingView/
//   OtherPlayerRingView.setTabData 喂
//   {name: ringpcid, pos, lv, job, ZbzdY}
//   (选中 ZbzdY=1, 其余 0; name 本宿主
//   从不使用, 图标只按 pos 拼 btn_sj)。
// - RingIconItemSkin2 (80x80, EXML 引用 0/JS
//   skinName 0): effect 同选中底
//   visible=false, icon 默认
//   ring_json.icon_ring_4 居中残留, 无
//   redPoint。疑似宿主 app.RingItemView
//   extends BaseView: 部件 effect/icon
//   与本皮恰合, childrenCreated 只
//   effect.visible=false, setData(e) 只
//   icon.source=e (任意值直赋, 不拼串
//   不查表), destroy 同上; 但该类从不设
//   skinName、JS 内除定义外无任何实例化/
//   引用, 本皮亦无 EXML/JS 引用——整条
//   未接线死代码, 赋值层按疑似宿主照录
//   并显形 unwired, 不臆测接线方式。
// 真实配置 (check 注入不入仓):
// SpecialRingConfig pos1/4/5/6 (lv 上限
// 380/55/70/50), RingBuyJobConfig
// pos2/3 各 lv1 job1..3 (cost 823/824
// 各 1), AttrLookupConfig[3].name
// ringid1..4 (icon_ring_1/3/4/5)。
// 未核清: isRedDot 持有量 MPDpiB 内层
// (货币/物品 type 分派)、getRingLiveState
// 字典来源时序、RedDotControl 内层、
// BaseItemRender/BaseView 内层、
// RingItemView 与 Skin2 的真实接线
// (疑死代码)、tabBar 隐藏路是否曾启用。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

// 合成样本数据 (结构仿 setTabData 页签项与
// 真实配置表形状, 非真实数据; 配置表 check
// 时注入真实 config.xml, 切片/测试用此合成)
export const RING_ICON_SAMPLE_DATA = {
  selected: { name: "icon_ring_1", pos: 1, lv: 0, job: 1, ZbzdY: 1 },
  unselected: { name: "icon_ring_3", pos: 2, lv: 1, job: 2, ZbzdY: 0 },
  specialRingConfig: {
    1: { 0: { lv: 0, pos: 1, cost: [] },
         1: { lv: 1, pos: 1,
              cost: [{ id: 421, type: 0, count: 5 },
                     { id: 2, type: 2, count: 100 }] } },
    4: { 0: { lv: 0, pos: 4, cost: [] } },
  },
  ringBuyJobConfig: {
    2: { 1: { 1: { lv: 1, pos: 2, job: 1,
                    cost: [{ id: 823, type: 0, count: 1 }] } } },
    3: { 1: { 1: { lv: 1, pos: 3, job: 1,
                    cost: [{ id: 824, type: 0, count: 1 }] } } },
  },
  // 持有量合成: pos1 下一级 cost 恰够 -> 红点亮
  owned: { "0:421": 5, "2:2": 100 },
};

export const RING_ICON_SKINS = {
  RingIconItemSkin: S(72, 72,
    "app.RingIconItemView", 2, 1, {
      effect: P("icon_ring_xuanzhong", null, false),
      icon: P(""),
      redPoint: P(),
    }),
  RingIconItemSkin2: S(80, 80,
    "app.RingItemView", 0, 0, {
      effect: P("icon_ring_xuanzhong", null, false),
      icon: P("ring_json.icon_ring_4"),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(RING_ICON_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function ringIconSkinData({
  skin = "RingIconItemSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = RING_ICON_SKINS[skin]
    ?? RING_ICON_SKINS.RingIconItemSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    unwired: skin === "RingIconItemSkin2",
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    rootVisible: true,
    pos: undefined, lv: undefined,
    iconSource: null, effectVisible: false,
    redVisible: null,
    configCounts: null,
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
  st.unwired = skin === "RingIconItemSkin2";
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
  const throwAt = (stage) => {
    st.threw = true;
    st.throwStage = stage;
  };

  if (params.specialRingConfig
      || params.ringBuyJobConfig
      || params.attrLookupName) {
    const maxLv = (rows) => rows
      ? Math.max(...Object.keys(rows).map(Number))
      : null;
    st.configCounts = {
      specialPos: params.specialRingConfig
        ? Object.keys(params.specialRingConfig)
        : null,
      specialMaxLv: params.specialRingConfig
        ? Object.fromEntries(Object.entries(
            params.specialRingConfig).map(
            ([pos, rows]) => [pos, maxLv(rows)]))
        : null,
      buyPos: params.ringBuyJobConfig
        ? Object.keys(params.ringBuyJobConfig)
        : null,
      attrRingIds: params.attrLookupName
        ? params.attrLookupName.map((r) => r.ringid)
        : null,
    };
  }

  // ZAJw.isRedDot(cost): cost 假/空数组返 1,
  // 逐项持有量不足返 0; 持有量 owned 注入
  // (函数 (type,id)=>n 或 {"type:id":n} 表,
  // 缺省合成样本持有量), MPDpiB 内层 pending
  const isRedDot = (cost) => {
    pend("isRedDotOwnedInner");
    if (!cost) return 1;
    const owned = params.owned
      ?? RING_ICON_SAMPLE_DATA.owned;
    for (const c of Object.values(cost)) {
      const have = typeof owned === "function"
        ? owned(c.type, c.id)
        : owned[`${c.type}:${c.id}`] ?? 0;
      if (have < c.count) return 0;
    }
    return 1;
  };
  const setRed = (v) => {
    st.redVisible = !!v;
    return setPart("redPoint", { visible: !!v });
  };

  const dataChanged = () => {
    const data = params.data === undefined
      ? RING_ICON_SAMPLE_DATA.selected
      : params.data;
    st.rootVisible = null != data;
    if (!data) return;
    st.pos = data.pos;
    st.lv = data.lv;
    // 松比较照录: 1 == ZbzdY
    const sel = 1 == data.ZbzdY; // eslint-disable-line eqeqeq
    if (!setPart("effect", { visible: sel })) {
      throwAt("dataChanged:effect"); return;
    }
    st.effectVisible = sel;
    st.iconSource = `btn_sj_${data.pos}_${sel ? "u" : "d"}`;
    if (!setPart("icon", { source: st.iconSource })) {
      throwAt("dataChanged:icon"); return;
    }
    if (1 == st.pos) { // eslint-disable-line eqeqeq
      const table = params.specialRingConfig
        ?? RING_ICON_SAMPLE_DATA.specialRingConfig;
      const rows = table?.[st.pos];
      if (rows === undefined || rows === null) {
        throwAt("dataChanged:SpecialRingConfig[pos]");
        return;
      }
      const row = rows[st.lv + 1];
      if (row) setRed(isRedDot(row.cost));
      else setRed(false);
    } else {
      pend("getRingLiveStateInner");
      const live = typeof params.ringLive === "function"
        ? params.ringLive(st.pos)
        : Array.isArray(params.ringLive)
          ? params.ringLive.some((p) => p == st.pos) // eslint-disable-line eqeqeq
          : !!params.ringLive;
      if (live) { setRed(false); return; }
      const table = params.ringBuyJobConfig
        ?? RING_ICON_SAMPLE_DATA.ringBuyJobConfig;
      // 职业下标硬编码 [1], 不看 data.job, 照录
      const row = table?.[st.pos]?.[st.lv]?.[1];
      if (row === undefined || row === null) {
        throwAt("dataChanged:RingBuyJobConfig[pos][lv][1]");
        return;
      }
      setRed(isRedDot(row.cost));
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "dataChanged"
      && skin === "RingIconItemSkin") {
    st.branch = "RingIconItemView.dataChanged";
    dataChanged();
  } else if (event === "childrenCreated"
      && skin === "RingIconItemSkin2") {
    st.branch = "RingItemView.childrenCreated(未接线)";
    pend("ringItemViewUnwired");
    if (!setPart("effect", { visible: false }))
      throwAt("childrenCreated:effect");
    st.effectVisible = false;
  } else if (event === "setData"
      && skin === "RingIconItemSkin2") {
    st.branch = "RingItemView.setData(未接线)";
    pend("ringItemViewUnwired");
    const src = params.source === undefined
      ? "ring_json.icon_ring_4" : params.source;
    st.iconSource = src;
    if (!setPart("icon", { source: src }))
      throwAt("setData:icon");
  } else if (event === "destroy") {
    st.branch = skin === "RingIconItemSkin2"
      ? "RingItemView.destroy(未接线)"
      : "RingIconItemView.destroy";
    eff("destroy:Naoc透出");
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  return st;
}

export function ringIconListItemsFor(data) {
  // 本目录无 List/TabBar 本体: 图标项为
  // iconList itemRenderer 类赋皮, 不走
  // listItemsFor (隐藏 tabBar 路疑死)
  return () => null;
}

export function ringIconSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyRingIconSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    redVisible: data.redVisible ?? null,
    iconSource: data.iconSource ?? null,
    effectVisible: data.effectVisible ?? false,
    rootVisible: data.rootVisible ?? true,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  const setImage = (item, source) => {
    if (!item || source == null) return;
    const resolved = resIndex
      ? resolveSource(resIndex, source) : null;
    item.image = { source, resolved,
      missing: resIndex
        ? source !== "" && !resolved : null,
      sourceEmpty: source === "" };
    item.source = source;
  };

  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image")
      setImage(item, p.source);
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      visible: item.visible, state: p.state ?? null,
      branch: data.branch, host: data.host,
      pos: data.pos ?? null, lv: data.lv ?? null,
      rootVisible: data.rootVisible,
      unwired: data.unwired };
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
        const hostPath = p.slice(0, at);
        if (byPath.has(hostPath)) return hostPath;
        p = hostPath;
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
