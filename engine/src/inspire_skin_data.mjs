// inspire 目录两皮肤 1:1
// 界面赋值层 (2027-01-01,
// 1:1 界面重写第一百三十五步):
// InspireSkin/InspireItemSkin
// (web/inspire 目录全部皮肤,
// 此前仅 fuben 组提及
// InspireView 属交互层、
// activity 协议层解码
// sinspire, 无独立赋值层)。
// 盘点: EXML 共 615, 类名未在
// 现有 src/tools/slice/test
// 提及者 280 (含
// allPlatformFuli 渠道只登记
// 不推进, 提及法高估剩余);
// 本目录两皮肤合计约 10 节点,
// 为剩余最小完整本体目录。
// 皮肤与宿主核旧 EXML +
// main.min.js (引用数=EXML
// skinName 精确引用, 不含自身
// class):
// - InspireSkin (474x71, 宿主
//   app.InspireView, EXML 引用
//   0/JS skinName 1): 两
//   InspireItemView inspire_1
//   (x8)/inspire_2 (x260)
//   scale0.8, skinName=
//   InspireItemSkin (该名 EXML
//   引用 2 全在本文件, JS 0),
//   默认 visible=false。
//   initUI bottom=323、
//   horizontalCenter="25"
//   (字符串照录)。open:
//   HFTK 订阅 post_25_6 ->
//   refreshInspire, 再取
//   getActivityInfo(currentActId)
//   .info.item 逐条回放
//   refreshInspire (info/item
//   缺失无事, open 不重置
//   visible 残留照录)。
//   refreshInspire(e): e 假值
//   无事 (sinspire 错误码
//   1-5 弹 Tips83/65/66/67/68
//   后 return null, 到此无事);
//   costs 从
//   getActivityConfigById
//   (currentActId).inspire
//   [type-1].costs 以 for..in
//   收集, 配置/inspire 缺失
//   costs=[] (money/txtConsume
//   残留皮肤默认), inspire
//   存在但 [type-1] 缺失读
//   .costs 抛错 (visible 尚未
//   赋值); type==1 显
//   inspire_1, 其余任意值
//   (含 0/3) 显 inspire_2,
//   另一件不隐藏 (两件可同显)。
//   close: super.close 传
//   arguments 数组怪癖,
//   $onClose, 两件 destroy
//   后置 null (二次 close 靠
//   && 守卫, close 后
//   refresh 读 null.visible
//   抛错)。
// - InspireItemSkin (265x72,
//   宿主 app.InspireItemView
//   extends eui.Component,
//   touchEnabled=false/
//   touchChildren=true):
//   icon 默认 boss_gw_jb、
//   money 默认 "13123"、
//   txtAdd 默认 "60"、
//   txtConsume 默认
//   "消耗：      5000"。
//   childrenCreated 只给 icon
//   挂 TOUCH_TAP (整件不可点、
//   只有图标可点)。
//   setData(type,value,times,
//   costs): icon.source=
//   type==1?"boss_gw_jb":
//   "boss_gw_yb"; txtAdd=
//   ihUJ 旗真时 "(剩余N次)"
//   (不显伤害), 否则
//   "伤害+V%(剩余N次)";
//   costs 非空只用 costs[0]:
//   type==0 查 StdItems[id]
//   .icon, 否则查
//   NumericalIcon[id].icon
//   (行缺失抛错, icon/txtAdd
//   已赋值、txtConsume 未赋),
//   money.source=icon+"",
//   txtConsume=language_
//   Omission_txt4「消耗」+
//   "：      "+count (六空格);
//   costs 空 money/txtConsume
//   残留不清。真实配置
//   (config.xml Activity8/20/25
//   inspire 两档): type1
//   costs[{id2,type2,
//   count500000}] 绑金
//   NumericalIcon[2].icon=
//   13009, type2 costs[{id4,
//   type4,count10}] 元宝
//   NumericalIcon[4].icon=
//   13123 (与皮肤默认一致)。
//   onClick send_25_1
//   (currentActId,
//   Operate.cInspire=8,[type])
//   只透出 (未 setData 时
//   type 为 undefined 照发)。
//   destroy: 摘 icon 监听、
//   icon/money source 置 ""、
//   txtAdd/txtConsume 置 ""、
//   lEYZI.Naoc 摘除。
// 未核清: ihUJ 旗本体语义/
// getActivityConfigById 选表
// 规则/lEYZI.Naoc 摘除细节。
// 点击/发包属交互层只透出,
// 样本成本取真实配置两档,
// value/times 用合成值。
import { resolveSource }
  from "./exml.mjs";

const S = (width, height, host,
    exmlRefs, jsRefs, parts) =>
  ({ width, height, host,
    refs: exmlRefs, exmlRefs, jsRefs,
    parts });
const P = (source = null, text = null,
    visible = null) =>
  ({ source, text, visible });

export const INSPIRE_SKINS = {
  InspireSkin: S(474, 71,
    "app.InspireView", 0, 1, {
      inspire_1: P(null, null, false),
      inspire_2: P(null, null, false),
    }),
  InspireItemSkin: S(265, 72,
    "app.InspireItemView", 2, 0, {
      icon: P("boss_gw_jb"),
      money: P("13123"),
      txtAdd: P(null, "60"),
      txtConsume: P(null,
        "消耗：      5000"),
    }),
};

// 真实配置两档成本 (见文件头)
export const INSPIRE_REAL_COSTS = [
  [{ id: 2, type: 2, count: 500000 }],
  [{ id: 4, type: 4, count: 10 }],
];

const WANT = {};
for (const [name, meta]
    of Object.entries(INSPIRE_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function inspireSkinData({
  skin = "InspireSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = INSPIRE_SKINS[skin]
    ?? INSPIRE_SKINS.InspireSkin;
  const st = prev ? structuredClone(prev)
    : {
      skinName: skin,
      host: host ?? meta.host,
      parts: {}, assigned: [],
      branch: "empty", threw: false,
      throwStage: null, effects: [],
      pendingSegments: [],
      hostVisible: true,
      currentState: null,
      bottom: null,
      horizontalCenter: null,
      items: {
        inspire_1: null,
        inspire_2: null },
      destroyed: false,
      type: undefined,
      lastSend: null, tip: null,
    };
  if (!prev) {
    for (const [id, d] of Object.entries(
        meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        state: null };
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
  const setPart = (id, patch) => {
    const p = part(id);
    if (p) {
      Object.assign(p, patch);
      mark(id);
    }
    return p;
  };

  // InspireItemView.setData 本体:
  // 返回子件状态对象 (主窗两件
  // 各一份), 单件皮肤直接落
  // parts。
  const setData = (type, value, times,
      costs, ihUJ, tables) => {
    const item = {
      type,
      icon: 1 == type
        ? "boss_gw_jb" : "boss_gw_yb",
      txtAdd: ihUJ
        ? "(剩余" + times + "次)"
        : "伤害+" + value
          + "%(剩余" + times + "次)",
      money: null, txtConsume: null,
      threw: false,
    };
    if (costs && costs.length > 0) {
      const c = costs[0];
      const row = 0 == c.type
        ? tables?.stdItems?.[c.id]
        : tables?.numericalIcon?.[c.id];
      if (!row) {
        // l.icon/h.icon 读缺失行抛错
        item.threw = true;
        return item;
      }
      item.money = row.icon + "";
      item.txtConsume = "消耗：      "
        + c.count;
    }
    return item;
  };

  const refreshInspire = (e) => {
    if (!e) {
      eff("refreshNullNoop");
      return;
    }
    const type = e.type;
    let costs = [];
    const cfg = params.config;
    if (cfg && cfg.inspire) {
      const row = cfg.inspire[type - 1];
      if (!row) {
        // o[i-1].costs 抛错,
        // visible 尚未赋值
        st.threw = true;
        st.throwStage = "refreshCosts";
        eff("inspireRowMissingThrow");
        return;
      }
      for (const h in row.costs)
        costs.push(row.costs[h]);
    }
    const id = 1 == type
      ? "inspire_1" : "inspire_2";
    if (st.destroyed) {
      // close 后件已置 null
      st.threw = true;
      st.throwStage = "refreshAfterClose";
      eff("refreshAfterCloseThrow");
      return;
    }
    setPart(id, { visible: true });
    const item = setData(type, e.value,
      e.times, costs, params.ihUJ,
      params.tables);
    st.items[id] = item;
    if (item.threw) {
      st.threw = true;
      st.throwStage = "setDataCostRow";
      eff("costRowMissingThrow");
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    st.branch = "InspireView.initUI";
    st.bottom = 323;
    st.horizontalCenter = "25";
  } else if (event === "open") {
    st.branch = "InspireView.open";
    eff("subscribePost25_6");
    const items = params.infoItems;
    if (items)
      for (const e of items)
        refreshInspire(e);
  } else if (event === "refresh") {
    st.branch = "InspireView.refreshInspire";
    refreshInspire(params.data ?? null);
  } else if (event === "setData") {
    st.branch = "InspireItemView.setData";
    const item = setData(params.type,
      params.value, params.times,
      params.costs ?? [], params.ihUJ,
      params.tables);
    st.type = params.type;
    setPart("icon", { source: item.icon });
    setPart("txtAdd", { text: item.txtAdd });
    if (item.threw) {
      st.threw = true;
      st.throwStage = "setDataCostRow";
      eff("costRowMissingThrow");
    } else if (item.money != null) {
      setPart("money",
        { source: item.money });
      setPart("txtConsume",
        { text: item.txtConsume });
    }
    // costs 空: money/txtConsume
    // 残留皮肤默认, 不赋值
  } else if (event === "clickIcon") {
    st.branch = "InspireItemView.onClick";
    st.lastSend = {
      cmd: "send_25_1",
      actId: params.currentActId ?? null,
      operate: 8, // Operate.cInspire
      args: [st.type] };
    eff("sendInspire透出");
  } else if (event === "destroy") {
    st.branch = "InspireItemView.destroy";
    setPart("icon", { source: "" });
    setPart("money", { source: "" });
    setPart("txtAdd", { text: "" });
    setPart("txtConsume", { text: "" });
    eff("destroyNaoc");
  } else if (event === "close") {
    st.branch = "InspireView.close";
    // super.close 传 arguments
    // 数组怪癖照录
    eff("closeArgsArray");
    eff("onClose");
    if (!st.destroyed) {
      st.destroyed = true;
      st.items.inspire_1 = null;
      st.items.inspire_2 = null;
      eff("destroyBothItems");
    }
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id))
    .length;
  st.redDots = 0;
  return st;
}

export function inspireListItemsFor(data) {
  // 两件为 EXML 内嵌宿主,
  // 本层不展开行清单
  return () => null;
}

export function inspireSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v)
    : "none";
}

// 把数据赋值到绘制清单:
// Image 部件落 source, Label
// 落 text, 各部件落 visible;
// 主窗 inspire_1/2 为内嵌
// InspireItemView 宿主节点,
// 子件赋值记 runtimeData,
// 不改子清单节点 (子皮肤
// 独立样本核对)。
export function applyInspireSkinData(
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
      state: p.state ?? null,
      hostVisible: data.hostVisible,
      bottom: data.bottom,
      horizontalCenter:
        data.horizontalCenter,
      subItem: data.items?.[id] ?? null,
      destroyed: data.destroyed,
      tip: data.tip };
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
