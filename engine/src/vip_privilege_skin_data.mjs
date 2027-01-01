// vipPrivilege 目录两皮肤 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百五十四步):
// VipPrivilegeViewSkin + VipPrivilegeItemSkin
// (web/vipPrivilege 目录全部皮肤, 本步收官,
// 本体 VIP6/7 会员特权说明窗; vip 主窗
// 此前已做, btnViptq 在 curentShowLv>5 时
// open(VipPrivilegeView, curentShowLv))。
// 盘点: EXML 共 615, 类名未在现有 src/tools/
// slice/test/README 提及者本步前 207 (含
// allPlatformFuli 渠道 64 只登记不推进,
// 提及法高估剩余), 本步后 205
// (vipPrivilege 2->0)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName/itemRendererSkinName 精确
// 引用, 不含自身 class):
// - VipPrivilegeViewSkin (400x500, 宿主
//   app.VipPrivilegeView extends gIRYTi,
//   EXML 引用 0/JS skinName 1, name=
//   VipPrivilegeView, OPENVIEW_CENTER,
//   reg 层 yCIt.CtcxUT): 底图 9s_tipsbg/
//   9s_tipsk scale9 7,6,11,11 全幅,
//   itemScroller 内 grp1/grp2/grp3 纵排
//   (标题底 tq_bg5 + labTitle1-3 皮肤
//   默认「会员专属特权」, labDesc1/2
//   默认两行「需要1000000元宝即可购买
//   橙卡会员」残留文, labDesc3List
//   itemRendererSkinName=
//   VipPrivilegeItemSkin 且 EXML 内嵌
//   5 个空 Object 的 ArrayCollection),
//   btnClose ButtonCloseSkin right5top5。
//   initUI: super 后 vKruVZ(btnClose,
//   onClick) 先行 (btnClose 缺失抛错则
//   MouseScroller.bind/itemRenderer
//   赋值都不到达), 再 bind(itemScroller),
//   labDesc3List.itemRenderer=
//   VipPrivilegeItem (覆盖 EXML 的
//   itemRendererSkinName 口径照录)。
//   open(...args): 不调 super.open,
//   t=args 数组恒真值守卫为死代码;
//   6==args[0] showVip6, 7==args[0]
//   showVip7 (松比较, "6" 也进), 其余
//   (含无参/5/8) 什么都不赋, 皮肤默认
//   残留文与 5 个空项照显。showVip6/7:
//   labTitle1-3 同赋 Title_1-3, labDesc1/2
//   分赋 Desc_1/2 (6) 或 Desc_2_1/2_2
//   (7), labDesc3List.dataProvider=
//   5 项硬编码 {itemData{type0,id,count},
//   desc} (6: 1146/1115/1066x300/970x666/
//   300x100; 7: 1272/1241/265x1888/
//   970x666/852x158), 赋值序标题->描述->
//   列表, 任一宿主缺失抛错后项不到达。
//   onClick: 仅 btnClose 关窗, 其它目标
//   无 default 不动。close: 不调
//   super.close、无 $onClose, 依次
//   MouseScroller.unbind(itemScroller)/
//   removeObserve/fEHj(btnClose,onClick),
//   文案与列表残留不清。
// - VipPrivilegeItemSkin (宽350 无高, 宿主
//   app.VipPrivilegeItem extends
//   eui.ItemRenderer, EXML 引用 1 (主窗
//   labDesc3List)/JS skinName 0, 渲染器
//   类由 initUI 赋值): itemBase ItemBase
//   skinName=ItemBaseSkin x20 纵中,
//   labDesc 默认两行残留文 left100。
//   dataChanged: itemBase.data=
//   data.itemData 先行 (data 为 null
//   读 itemData 抛错、itemBase 缺失
//   抛错时 labDesc 都不赋), 再
//   labDesc.textFlow=qYVI(data.desc)
//   (desc 缺失 qYVI(undefined) 记
//   pending 不冒充)。
// ItemBase 单格派生同 dimensionBoss 口径
// (type0 查 StdItems showQuality/icon/
// iseffect/itemEff, count>1 overLength)。
// qYVI 同 rule 步: 原文透出 + 纯文本粗
// 提取, 解析细节记 pending。
// 未核清: vKruVZ/fEHj/MouseScroller 内层
// (unbind 缺失宿主是否抛错)、qYVI 分段
// 语法、ItemBaseSkin 展开/overLength
// 大数格式、curentShowLv 上限是否恒
// <=7 (8 以上开窗空白为推断)。
import { resolveSource } from "./exml.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

export const VIP_PRIVILEGE_TITLES = [
  "|C:0xeee104&T:会员专属特权|",
  "|C:0xeee104&T:会员专属称号|",
  "|C:0xeee104&T:会员专属豪礼|",
];
export const VIP_PRIVILEGE_DESC6 = [
  "1.每日|C:0x28ee01&T:150|次世界聊天次数\n"
    + "2.每日|C:0x28ee01&T:25|次摇钱树次数\n"
    + "3.复活特权：跨服本服所有场景复活等待时间直接"
    + "|C:0x28ee01&T:减半|(原服世界BOSS、竞技大乱斗、"
    + "夜战沃玛三等从等待10秒降为5秒，跨服次元BOSS、"
    + "跨服头领、跨服竞技大乱斗、跨服夜战沃玛三等，"
    + "从等待12秒降为6秒)\n4.随身仓库格数+42",
  "<橙星会员>称号\n|C:0xe50000&T:全属性加成|，攻魔道"
    + "|C:0x28ee01&T:+1%|、双防|C:0x28ee01&T:+1%|、"
    + "体力加成|C:0x28ee01&T:+1%|、伤害加成"
    + "|C:0x28ee01&T:+1%|、伤害吸收|C:0x28ee01&T:+1%|，"
    + "效果跨服|C:0xe50000&T:翻倍|",
];
export const VIP_PRIVILEGE_DESC7 = [
  "1.每日|C:0x28ee01&T:180|次世界聊天次数\n"
    + "2.每日|C:0x28ee01&T:25|次摇钱树次数",
  "<橙月会员>称号\n|C:0xe50000&T:专属称号|，伤害加成"
    + "|C:0x28ee01&T:+5%|、护身特效（受到伤害掉血用魔法"
    + "抵消）|C:0x28ee01&T:+5%|",
];
export const VIP_PRIVILEGE_ITEMS6 = [
  { itemData: { type: 0, id: 1146, count: 1 },
    desc: "|C:0xe50000&T:天之散件自选箱|\n顶级魂玉、勋章、治疗宝玉任意挑" },
  { itemData: { type: 0, id: 1115, count: 1 },
    desc: "|C:0xe50000&T:[特权]复活加速|\n所有场景复活时间立即减半" },
  { itemData: { type: 0, id: 1066, count: 300 },
    desc: "|C:0xff7700&T:血饮狂刀[魄]| |C:0x28ee01&T:*300|\n兵魂血饮狂刀升级、洗炼，升级属性加成跨服翻倍" },
  { itemData: { type: 0, id: 970, count: 666 },
    desc: "神魔结晶|C:0x28ee01&T:*666|\n神魔升级一次爽" },
  { itemData: { type: 0, id: 300, count: 100 },
    desc: "多倍经验瓶|C:0x28ee01&T:*100|\n等级大幅提升" },
];
export const VIP_PRIVILEGE_ITEMS7 = [
  { itemData: { type: 0, id: 1272, count: 1 },
    desc: "|C:0xe50000&T:天月神装自选箱|\n顶级神装任意挑" },
  { itemData: { type: 0, id: 1241, count: 1 },
    desc: "|C:0xe50000&T:黑夜侠客|\n绝版时装免费领" },
  { itemData: { type: 0, id: 265, count: 1888 },
    desc: "|C:0xff7700&T:内功秘籍| |C:0x28ee01&T:*1888|\n内功技能随心修炼" },
  { itemData: { type: 0, id: 970, count: 666 },
    desc: "神魔结晶|C:0x28ee01&T:*666|\n神魔升级一次爽" },
  { itemData: { type: 0, id: 852, count: 158 },
    desc: "玛法宝石|C:0x28ee01&T:*158|\n装备升星，提升战力" },
];

// 合成样本 StdItems (结构仿真实表, 非真实
// 配置; 真实表只在 check 本地注入)
export const VIP_PRIVILEGE_SAMPLE_STD_ITEMS = {
  1146: { name: "合成物1146", icon: 91001, showQuality: 5 },
  1115: { name: "合成物1115", icon: 91002, showQuality: 4 },
  1066: { name: "合成物1066", icon: 91003, showQuality: 5 },
  970: { name: "合成物970", icon: 91004, showQuality: 3 },
  300: { name: "合成物300", icon: 91005, showQuality: 2 },
  1272: { name: "合成物1272", icon: 91006, showQuality: 5 },
  1241: { name: "合成物1241", icon: 91007, showQuality: 4 },
  265: { name: "合成物265", icon: 91008, showQuality: 3 },
  852: { name: "合成物852", icon: 91009, showQuality: 3 },
};

const DESC_DEFAULT =
  "需要1000000元宝即可购买橙卡会员\n"
  + "需要1000000元宝即可购买橙卡会员";
export const VIP_PRIVILEGE_SKINS = {
  VipPrivilegeViewSkin: S(400, 500,
    "app.VipPrivilegeView", 0, 1, {
      itemScroller: P(),
      grp1: P(),
      grp2: P(),
      grp3: P(),
      labTitle1: P(null, "会员专属特权"),
      labTitle2: P(null, "会员专属特权"),
      labTitle3: P(null, "会员专属特权"),
      labDesc1: P(null, DESC_DEFAULT),
      labDesc2: P(null, DESC_DEFAULT),
      labDesc3List: P(),
      btnClose: P(null, ""),
    }),
  VipPrivilegeItemSkin: S(350, null,
    "app.VipPrivilegeItem", 1, 0, {
      itemBase: P(),
      labDesc: P(null,
        "需要1000000元宝即可\n"
        + "需要1000000元宝即可购买橙卡会员"),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(VIP_PRIVILEGE_SKINS))
  WANT[name] = Object.keys(meta.parts);

function overLength(count) {
  const n = count ?? 0;
  if (n < 1e5) return `${Math.floor(n)}`;
  if (n > 1e8) return `${Math.floor((n / 1e8) * 10) / 10}亿`;
  return `${Math.floor((n / 1e4) * 10) / 10}万`;
}

// ItemBase 单格派生 (同 dimensionBoss 口径)
function itemBaseView(entry, stdItems, pend) {
  const v = {
    kind: "vipPrivilegeItemBase",
    entry: entry ?? null,
    itemBgSource: "quality_1",
    itemIconSource: "11000",
    itemCountText: "30",
    imgNuBgSource: "yan_1",
    imgNuBgVisible: false,
    bestEquipVisible: false,
    starLabelVisible: false,
    stdMissing: false, pending: null,
  };
  if (entry && typeof entry === "object") {
    if (0 == entry.type) {
      const row = stdItems?.[entry.id] ?? null;
      if (!row) v.stdMissing = true;
      else {
        v.itemBgSource =
          "quality_" + (row.showQuality ?? 0);
        v.itemIconSource = `${row.icon}`;
        v.itemCountText = entry.count > 1
          ? overLength(entry.count) : "";
        v.imgNuBgSource = row.iseffect
          ? `yan_${row.iseffect}` : "";
        v.imgNuBgVisible = !!row.iseffect;
        if (row.itemEff) {
          v.pending = "itemEff";
          pend("itemEff");
        }
      }
    } else {
      pend("nonZeroTypeItemBase");
    }
  }
  return v;
}

export function vipPrivilegeSkinData({
  skin = "VipPrivilegeViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = VIP_PRIVILEGE_SKINS[skin]
    ?? VIP_PRIVILEGE_SKINS.VipPrivilegeViewSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true, closed: false,
    level: null, listItems: null, itemView: null,
    itemRendererSet: false, scrollerBound: false,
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
  const throwAt = (stage) => {
    st.threw = true;
    st.throwStage = stage;
  };
  const setFlow = (id, raw) => {
    if (raw == null) pend("qYVIUndefined");
    return setPart(id, {
      text: ruleRichSegments(raw ?? "").text,
      textFlow: raw ?? null });
  };
  const stdItems = params.stdItems === undefined
    ? VIP_PRIVILEGE_SAMPLE_STD_ITEMS
    : params.stdItems;

  const showVip = (lv) => {
    const descs = lv === 6
      ? VIP_PRIVILEGE_DESC6 : VIP_PRIVILEGE_DESC7;
    const items = lv === 6
      ? VIP_PRIVILEGE_ITEMS6 : VIP_PRIVILEGE_ITEMS7;
    for (let i = 0; i < 3; i++)
      if (!setFlow(`labTitle${i + 1}`,
          VIP_PRIVILEGE_TITLES[i]))
        return throwAt(
          `showVip${lv}:labTitle${i + 1}`);
    for (let i = 0; i < 2; i++)
      if (!setFlow(`labDesc${i + 1}`, descs[i]))
        return throwAt(
          `showVip${lv}:labDesc${i + 1}`);
    if (!part("labDesc3List"))
      return throwAt(`showVip${lv}:labDesc3List`);
    st.listItems = items.map((it) => ({
      itemData: it.itemData,
      desc: it.desc,
      descText: ruleRichSegments(it.desc).text,
      view: itemBaseView(it.itemData, stdItems, pend),
    }));
    mark("labDesc3List");
    pend("qYVIParseDetail");
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    st.branch = "VipPrivilegeView.initUI";
    if (!setPart("btnClose", { state: "bound" })) {
      throwAt("initUI:btnClose");
    } else if (!part("itemScroller")) {
      throwAt("initUI:itemScroller");
    } else {
      st.scrollerBound = true;
      setPart("itemScroller", { state: "bound" });
      eff("MouseScroller.bind透出");
      if (!setPart("labDesc3List",
          { state: "VipPrivilegeItem" })) {
        throwAt("initUI:labDesc3List");
      } else {
        st.itemRendererSet = true;
      }
    }
  } else if (event === "open") {
    const lv = params.level;
    st.level = lv ?? null;
    // 旧松比较照录: "6"/"7" 也进分支
    if (6 == lv) {
      st.branch = "VipPrivilegeView.open:showVip6";
      showVip(6);
    } else if (7 == lv) {
      st.branch = "VipPrivilegeView.open:showVip7";
      showVip(7);
    } else {
      st.branch = "VipPrivilegeView.open:noop";
    }
  } else if (event === "tap"
      || event === "onClick") {
    st.branch = "VipPrivilegeView.onClick";
    if (params.target === "btnClose") {
      eff("mAYZL.close(this):btnClose透出");
      st.closed = true;
    } else {
      eff(`onClick其它:${params.target ?? "无"}不动透出`);
    }
  } else if (event === "close") {
    st.branch = "VipPrivilegeView.close";
    if (!part("itemScroller")) {
      throwAt("close:itemScroller");
      pend("mouseScrollerUnbindMissingHost");
    } else {
      st.scrollerBound = false;
      eff("MouseScroller.unbind透出");
      eff("removeObserve透出");
      if (!part("btnClose")) {
        throwAt("close:btnClose");
      } else {
        eff("fEHj:btnClose透出");
        st.closed = true;
      }
    }
  } else if (event === "dataChanged") {
    st.branch = "VipPrivilegeItem.dataChanged";
    const data = params.data ?? null;
    if (!data) {
      throwAt("dataChanged:data.itemData");
    } else if (!part("itemBase")) {
      throwAt("dataChanged:itemBase");
    } else {
      st.itemView = itemBaseView(
        data.itemData, stdItems, pend);
      mark("itemBase");
      if (!setFlow("labDesc", data.desc))
        throwAt("dataChanged:labDesc");
      else pend("qYVIParseDetail");
    }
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

export function vipPrivilegeListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List"
        || info.itemRendererSkinName
          !== "VipPrivilegeItemSkin"
        || !data?.listItems)
      return null;
    return data.listItems.map((it) => ({
      data: {
        kind: "vipPrivilegeItem",
        entry: it.itemData,
        desc: it.desc,
        descText: it.descText,
        view: it.view,
      },
    }));
  };
}

export function vipPrivilegeSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyVipPrivilegeSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [], itemBaseItems: 0,
    privilegeItems: 0,
    unassigned: data.unassigned ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  const childOf = (hostItem, id) => hostItem
    ? list.items.find(
      (i) => i.id === id
        && (i.path.startsWith(`${hostItem.path}@`)
          || i.path.startsWith(`${hostItem.path}/`)))
      ?? null
    : null;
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
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text, ...extra };
    item.runtimeData = {
      ...(item.runtimeData ?? {}), text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const applyItemBase = (hostItem, view) => {
    if (!hostItem || !view) return;
    stats.itemBaseItems++;
    setImage(childOf(hostItem, "itemBg"),
      view.itemBgSource);
    setImage(childOf(hostItem, "itemIcon"),
      view.itemIconSource);
    setLabel(childOf(hostItem, "itemCount"),
      view.itemCountText);
    setImage(childOf(hostItem, "imgNuBg"),
      view.imgNuBgSource);
    setVisible(childOf(hostItem, "imgNuBg"),
      view.imgNuBgVisible);
    setVisible(childOf(hostItem, "bestEquip"), false);
    setVisible(childOf(hostItem, "starLabel"), false);
  };

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data
        && i.data.kind === "vipPrivilegeItem")) {
    stats.privilegeItems++;
    setVisible(r, true,
      { entry: r.data.entry, desc: r.data.desc });
    applyItemBase(r, r.data.view);
    setLabel(childOf(r, "labDesc"), r.data.descText,
      { textFlow: r.data.desc });
  }
  // 项皮肤单独展开时 itemBase 在顶层
  if (data.itemView)
    applyItemBase(byId("itemBase"), data.itemView);

  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image")
      setImage(item, p.source);
    if (p.text != null && item.label)
      item.label = { ...item.label, text: p.text };
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      textFlow: p.textFlow ?? null,
      visible: item.visible, state: p.state ?? null,
      branch: data.branch, level: data.level,
      closed: data.closed,
      listCount: data.listItems?.length ?? null };
    if (item.tag === "Button" && p.text != null)
      setLabel(childOf(item, "labelDisplay"), p.text);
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
