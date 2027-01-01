// role/halidom 目录两皮肤 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百五十八步):
// RoleWeaponSoulViewSkin +
// WeaponSoulItemViewSkin (web/role/halidom
// 目录全部皮肤, 本步收官; 本体角色页兵魂
// 四件总览面板, 兵魂升阶/星/级/洗炼协议
// 此前 soldier_soul.mjs 已接入, 无新协议;
// 前往提升打开的兵魂主窗此前
// soldier_soul_skin_data.mjs 已覆盖)。
// 盘点: EXML 共 615, 类名未在现有 src/tools/
// slice/test/README 提及者本步前复算 189 (含
// allPlatformFuli 渠道 64 只登记不推进,
// 提及法高估剩余; 上一步记 193, 与本轮子串
// 复算差 4, 其中本目录两皮肤已因上一步
// README 下一步候选被提及), 本步后 187
// (两皮肤提及状态不变, README 下一步候选
// 顺带提及 openServerTreasure 两皮肤 -2)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName/itemRendererSkinName 精确
// 引用, 不含自身 class):
// - RoleWeaponSoulViewSkin (379x443, 双宿主
//   同皮, EXML 引用 0/JS skinName 2):
//   binghun_bg1_png 底图 379x443,
//   weaponItem1-4 为 app:WeaponSoulItemView
//   内嵌件 (skinName=WeaponSoulItemViewSkin,
//   1 左上/2 right=0/3 y=188/4 y=188
//   right=0, 四象限), goBtn 内联皮肤按钮
//   label「前往提升」113x46 right=134
//   verticalCenter=191.5 (底图 btn_apay/
//   disabled btn_apay2), redPoint
//   RedDotControl x231.5y387 visible=false
//   (压在 goBtn 右上角附近)。
//   宿主一 app.RoleWeaponSoulView extends
//   gIRYTi: 构造 titleStr=
//   language_System99「兵魂」/skinName 本皮/
//   touchEnabled=false (不禁子件);
//   childrenCreated: super 后
//   SoldierSoulMgr.send_58_1(1) (58/1 请求
//   兵魂数据)、vKruVZ(goBtn,onClick) 绑定、
//   init()。init: goBtn.visible=true,
//   HFTK 观察 ThgMu post_8_1/post_8_4/
//   post_8_3 -> updateRed (init 每调一次
//   重观察一轮, 无去重), 循环 1..4
//   weaponItem{t}.setData(t,1), updateRed()。
//   怪癖: send_58_1 在 init 前发出但本视图
//   不观察 post_58_1, 四件阶数按发请求时
//   已有 weaponInfo 赋值, 回包到达不刷新
//   本面板 (重开才更新); 钱币三 post 只刷
//   红点不刷阶数。updateRed:
//   redPoint.visible=getWeaponRed() ? true
//   : false (旧返回 1/0, 内层: SystemOpen
//   [20] 开放条件 + soulWptableConfig 逐
//   type 对 r=1/2 调 getWeaponTypeRed,
//   本层 weaponRed 注入+pending)。
//   onClick: currentTarget==goBtn 才
//   mAYZL.open(SoldierSoulWin), 其他目标
//   switch 无 default 静默。$onClose: super
//   后 fEHj(goBtn,onClick) 解绑 (三 post
//   观察不在本类解, 靠基类)。
//   宿主二 app.OtherRoleWeaponSoulView
//   extends gIRYTi (他人兵魂, 同皮): 构造
//   同上 (标题同「兵魂」); childrenCreated
//   只 super+init()——不发 send_58_1、
//   不绑 goBtn (无 onClick 方法, 死按钮靠
//   隐藏)、不观察钱币 post、无 updateRed
//   方法。init: goBtn.visible=
//   redPoint.visible=false, 循环 1..4
//   setData(t,2)。$onClose 只 super。
//   两宿主均挂 RoleTabEnum.SOLDIERSOUL
//   页签 (主/他角色页 panelDataObj)。
// - WeaponSoulItemViewSkin (无 width/height,
//   EXML 引用 4/JS skinName 0, 四引用全在
//   RoleWeaponSoulViewSkin 内嵌件):
//   binghun_bg_png y=117 底图, weaponName
//   默认 source=role_bh_mc4 x54y157 (第 4
//   件名图残留, setData 前四件同显), 无 id
//   jiejikuang x5y8 scale 0.8 阶框,
//   curOrder BitmapLabel fourImage_fnt 默认
//   「二十阶」width27 scale0.8
//   verticalCenter=-79 horizontalCenter=
//   -77.5 (真实最高阶恰 20, 残留即满阶),
//   weaponEff 特效容器 horizontalCenter=0
//   y=102 touch 全关, tipsGrp 138x116
//   x30y24 悬停热区。
//   宿主 app.WeaponSoulItemView extends
//   BaseView (不设 skinName, 靠 EXML 内嵌
//   件赋皮): 构造 weaponInfo=null (字段
//   从不使用, 死字段)/weaponID=0/type=0/
//   touchEnabled=false。$onAddToStage:
//   VoZqXH(tipsGrp,mouseMove)+EeFPm
//   (tipsGrp,mouseMove) 双绑 (疑 mouse
//   over/out 两路同 handler)。
//   mouseMove: MOUSE_OUT -> uMEZy.
//   closeTips(); 否则 LJzNt(e.target,
//   TipsType.TIPS_SOLDIERSOUL=13,
//   {ID:weaponID,TYPE:type}, tipsGrp 中心
//   全局坐标)。setData(e,i): weaponID=e/
//   type=i, weaponName.source=
//   "role_bh_mc"+e (先赋名图后查数据),
//   weaponMc 不在才 ObjectPool.pop
//   MovieClip (scale 0.7/touchEnabled=
//   false/blendMode=ADD 入 weaponEff),
//   每调 playFileEff(RES_DIR_EFF+
//   "eff_bh"+e,-1); s=0, 1==type 时
//   n=SoldierSoulMgr.weaponInfo[e],
//   n 真才 s=n.soulOrder; 否则 (type 任意
//   非 1 值都走此路) a=otherPlayerEquips,
//   a 真才 n=a.weaponSoulInfo[weaponID]
//   (a 在但 weaponSoulInfo 缺失抛错,
//   名图/特效已赋后截断, curOrder 不赋),
//   n 真才 s=n.soulOrder; curOrder.text=
//   hETx.getCStr(s)+language_Common_230
//   「阶」 (getCStr 查 language_Chine_
//   Number_0..99, 表外/非整数/undefined
//   返空串, 只剩「阶」; 复用
//   soulChineseNumber)。信息缺失 s=0 显
//   「零阶」。$onRemoveFromStage:
//   fEHj(tipsGrp,mouseMove) 连调两次
//   (重复解绑照录), weaponMc 在才
//   destroy 并置 null。
// 真实配置 (check 注入不入仓):
// soulWptableConfig 4 行 (type1..4,
// tabImg sw_bh_icon1..4),
// soulWeaponLorderConfig 四件各 21 行
// (阶 0..20), soulWeaponLvConfig/
// soulWeaponstarConfig 各 4 件,
// SystemOpen 22 行 (id20 circle=3/
// openCircle=3, 兵魂 3 转开启)。
// 未核清: getWeaponRed/getWeaponTypeRed
// 内层逐项、VoZqXH/EeFPm 双绑事件名、
// RES_DIR_EFF 路径与 eff_bh1-4 特效帧、
// RedDotControl 内层、gIRYTi/vKruVZ/
// HFTK/fEHj 内层、tips 定位钳制。
import { resolveSource } from "./exml.mjs";
import { soulChineseNumber }
  from "./soldier_soul_skin_data.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

// 合成样本数据 (结构仿 58/1 weaponInfo 与
// 他人 weaponSoulInfo, 非真实数据)
export const HALIDOM_SAMPLE_DATA = {
  weaponInfo: {
    1: { soulID: 1, soulOrder: 20 },
    2: { soulID: 2, soulOrder: 1 },
    3: { soulID: 3, soulOrder: 0 },
    // 4 缺失 -> 零阶
  },
  otherWeaponSoulInfo: {
    1: { soulID: 1, soulOrder: 3 },
    2: { soulID: 2, soulOrder: 12 },
    // 3/4 缺失 -> 零阶
  },
};

export const HALIDOM_SKINS = {
  RoleWeaponSoulViewSkin: S(379, 443,
    "app.RoleWeaponSoulView", 0, 2, {
      weaponItem1: P(),
      weaponItem2: P(),
      weaponItem3: P(),
      weaponItem4: P(),
      goBtn: P(null, "前往提升"),
      redPoint: P(null, null, false),
    }),
  WeaponSoulItemViewSkin: S(null, null,
    "app.WeaponSoulItemView", 4, 0, {
      weaponName: P("role_bh_mc4"),
      curOrder: P(null, "二十阶"),
      weaponEff: P(),
      tipsGrp: P(),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(HALIDOM_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function halidomSkinData({
  skin = "RoleWeaponSoulViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = HALIDOM_SKINS[skin]
    ?? HALIDOM_SKINS.RoleWeaponSoulViewSkin;
  const other = (host ?? meta.host)
    === "app.OtherRoleWeaponSoulView";
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    titleStr: "兵魂",
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    closed: false,
    weaponItems: null, itemView: null,
    weaponID: 0, type: 0, weaponMc: false,
    redVisible: false, observeCount: 0,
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

  if (params.soulWptableConfig
      || params.soulWeaponLorderConfig
      || params.systemOpen) {
    st.configCounts = {
      soulWpTypes: params.soulWptableConfig
        ? Object.keys(params.soulWptableConfig).length
        : null,
      lorderMax: params.soulWeaponLorderConfig
        ? Object.fromEntries(Object.entries(
            params.soulWeaponLorderConfig).map(
            ([id, rows]) => [id,
              Math.max(...Object.keys(rows)
                .map(Number))]))
        : null,
      systemOpen20: params.systemOpen?.[20]
        ? { circle: params.systemOpen[20].circle,
            openCircle:
              params.systemOpen[20].openCircle }
        : null,
    };
  }

  // WeaponSoulItemView.setData 本体: 返回项视图,
  // 抛错时 view.threw 标记且 curOrder 未赋
  const itemViewFor = (id, type) => {
    const view = {
      kind: "halidomWeapon",
      weaponID: id, type,
      nameSource: `role_bh_mc${id}`,
      effName: `eff_bh${id}`,
      order: 0, orderText: null,
      threw: false, throwStage: null,
    };
    pend("weaponEffMovieClip");
    let s = 0;
    if (1 == type) {
      const info = params.weaponInfo
        ?? HALIDOM_SAMPLE_DATA.weaponInfo;
      const n = info?.[id];
      if (n) s = n.soulOrder;
    } else {
      const a = params.otherPlayerEquips === undefined
        ? { weaponSoulInfo: params.otherWeaponSoulInfo
            ?? HALIDOM_SAMPLE_DATA
              .otherWeaponSoulInfo }
        : params.otherPlayerEquips;
      if (a) {
        if (a.weaponSoulInfo === undefined
            || a.weaponSoulInfo === null) {
          view.threw = true;
          view.throwStage = "setData:weaponSoulInfo";
          return view;
        }
        const n = a.weaponSoulInfo[id];
        if (n) s = n.soulOrder;
      }
    }
    view.order = s;
    view.orderText = soulChineseNumber(s) + "阶";
    return view;
  };
  const updateRed = () => {
    pend("getWeaponRedInner");
    const red = typeof params.weaponRed === "function"
      ? params.weaponRed() : params.weaponRed;
    st.redVisible = !!red;
    return setPart("redPoint", { visible: !!red });
  };
  const initPanel = () => {
    if (other) {
      if (!setPart("goBtn", { visible: false }))
        { throwAt("init:goBtn"); return false; }
      if (!setPart("redPoint", { visible: false }))
        { throwAt("init:redPoint"); return false; }
      st.redVisible = false;
    } else {
      if (!setPart("goBtn", { visible: true }))
        { throwAt("init:goBtn"); return false; }
      eff("observe:post_8_1/8_4/8_3->updateRed透出");
      st.observeCount += 3;
    }
    st.weaponItems = [];
    for (let t = 1; t < 5; t++) {
      const view = itemViewFor(t, other ? 2 : 1);
      st.weaponItems.push(view);
      if (!setPart(`weaponItem${t}`,
          { state: `setData:${t}/${other ? 2 : 1}` })) {
        throwAt(`init:weaponItem${t}`);
        return false;
      }
      if (view.threw) {
        throwAt(view.throwStage);
        return false;
      }
    }
    if (!other) updateRed();
    return true;
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "childrenCreated"
      && skin === "RoleWeaponSoulViewSkin") {
    st.branch = other
      ? "OtherRoleWeaponSoulView.childrenCreated"
      : "RoleWeaponSoulView.childrenCreated";
    if (!other) {
      eff("send_58_1:1透出");
      eff("bind:goBtn透出");
    }
    initPanel();
  } else if (event === "init"
      && skin === "RoleWeaponSoulViewSkin") {
    st.branch = other
      ? "OtherRoleWeaponSoulView.init"
      : "RoleWeaponSoulView.init";
    initPanel();
  } else if (event === "updateRed") {
    if (other) {
      // 他宿主无此方法
      st.branch = "OtherRoleWeaponSoulView.updateRed(无此方法)";
      pend("unknownHostEvent");
    } else {
      st.branch = "RoleWeaponSoulView.updateRed";
      updateRed();
    }
  } else if (event === "onClick") {
    if (other) {
      // 他宿主无 onClick 且 goBtn 从不绑定
      st.branch = "OtherRoleWeaponSoulView.onClick(死,未绑定)";
      pend("unknownHostEvent");
    } else {
      st.branch = "RoleWeaponSoulView.onClick";
      if ((params.target ?? "goBtn") === "goBtn")
        eff("open:SoldierSoulWin透出");
    }
  } else if (event === "$onClose"
      && skin === "RoleWeaponSoulViewSkin") {
    st.branch = other
      ? "OtherRoleWeaponSoulView.$onClose"
      : "RoleWeaponSoulView.$onClose";
    eff("super.$onClose透出");
    if (!other) eff("unbind:goBtn透出");
    st.closed = true;
  } else if (event === "setData") {
    st.branch = "WeaponSoulItemView.setData";
    const id = params.weaponID ?? 1;
    const type = params.type ?? 1;
    st.weaponID = id;
    st.type = type;
    if (!setPart("weaponName",
        { source: `role_bh_mc${id}` })) {
      throwAt("setData:weaponName");
    } else {
      if (!st.weaponMc) {
        st.weaponMc = true;
        setPart("weaponEff",
          { state: "weaponMc:scale0.7/ADD" });
      }
      pend("weaponEffMovieClip");
      eff(`weaponMc.playFileEff:eff_bh${id}透出`);
      const view = itemViewFor(id, type);
      st.itemView = view;
      if (view.threw) throwAt(view.throwStage);
      else setPart("curOrder", { text: view.orderText });
    }
  } else if (event === "$onAddToStage") {
    st.branch = "WeaponSoulItemView.$onAddToStage";
    pend("tipsGrpBindEvents");
    eff("bind:tipsGrp/mouseMove双路透出");
    setPart("tipsGrp", { state: "mouseMoveBound" });
  } else if (event === "mouseMove") {
    st.branch = "WeaponSoulItemView.mouseMove";
    if (params.mouseOut) {
      eff("closeTips透出");
    } else {
      pend("tipsPositionClamp");
      eff(`showTips:TIPS_SOLDIERSOUL/ID=${st.weaponID}`
        + `/TYPE=${st.type}透出`);
    }
  } else if (event === "$onRemoveFromStage") {
    st.branch = "WeaponSoulItemView.$onRemoveFromStage";
    eff("unbind:tipsGrp/mouseMove透出");
    eff("unbind:tipsGrp/mouseMove透出");
    if (st.weaponMc) {
      eff("weaponMc.destroy透出");
      st.weaponMc = false;
      setPart("weaponEff", { state: null });
    }
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  return st;
}

export function halidomListItemsFor(data) {
  // 本目录无 List/TabBar: 四件为 EXML 内嵌件,
  // 靠 skinName 引用展开, 不走 listItemsFor
  return () => null;
}

export function halidomSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyHalidomSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [], weaponItems: 0,
    unassigned: data.unassigned ?? 0,
    redVisible: data.redVisible ?? false,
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

  const applyItemView = (hostItem, view) => {
    if (!view) return;
    stats.weaponItems++;
    if (hostItem)
      hostItem.runtimeData = {
        ...(hostItem.runtimeData ?? {}),
        weaponID: view.weaponID, type: view.type,
        order: view.order ?? null,
        orderText: view.orderText,
        effName: view.effName,
        threw: view.threw };
    const nameItem = hostItem
      ? childOf(hostItem, "weaponName")
      : byId("weaponName");
    const orderItem = hostItem
      ? childOf(hostItem, "curOrder")
      : byId("curOrder");
    setImage(nameItem, view.nameSource);
    if (view.orderText != null)
      setLabel(orderItem, view.orderText);
  };
  if (data.skinName === "RoleWeaponSoulViewSkin"
      && data.weaponItems) {
    data.weaponItems.forEach((view, i) =>
      applyItemView(byId(`weaponItem${i + 1}`), view));
  }
  if (data.skinName === "WeaponSoulItemViewSkin"
      && data.itemView) {
    applyItemView(null, data.itemView);
  }

  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image"
        && !(data.skinName === "WeaponSoulItemViewSkin"
          && data.itemView))
      setImage(item, p.source);
    if (p.text != null && item.label
        && !(data.skinName === "WeaponSoulItemViewSkin"
          && data.itemView && id === "curOrder"))
      item.label = { ...item.label, text: p.text };
    if (id === "goBtn" && p.text != null)
      setLabel(childOf(item, "labelDisplay"), p.text);
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      visible: item.visible, state: p.state ?? null,
      branch: data.branch, host: data.host,
      closed: data.closed,
      weaponCount: data.weaponItems?.length ?? null };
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
