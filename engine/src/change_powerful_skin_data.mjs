// changePowerful 目录两皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百三十六步):
// ChangePowerfulSkin/ChangePowerfulItemSkin
// (web/changePowerful 目录全部皮肤, 此前仅
// auto_revive 组提及 type6 打开 ChangePowerfulWin,
// 无独立赋值层)。
// 盘点: EXML 共 615, 类名未在现有
// src/tools/slice/test 提及者 278 (含
// allPlatformFuli 渠道只登记不推进, 提及法高估
// 剩余); 优先候选 gonggao/changePowerful 中
// 本目录两皮肤合计约 11 节点、文件更小, 先补。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName/itemRendererSkinName 精确引用,
// 不含自身 class):
// - ChangePowerfulSkin (426x478, 宿主
//   app.ChangePowerfulWin extends gIRYTi,
//   EXML 引用 0/JS skinName 1): dragDropUI
//   (UIViewFrame, skinName=ViewBgWin4Skin)、
//   标题图 bq_biaoti (x136, touchEnabled=false)、
//   powerScroller 386x392 (verticalCenter11/
//   horizontalCenter0.5) 内 powerList
//   (itemRendererSkinName=ChangePowerfulItemSkin,
//   该名 EXML 引用 1 全在本文件/JS 0,
//   VerticalLayout gap2)。构造 skinName 后
//   setPostData({top:55,left:200})。initUI:
//   powerList.itemRenderer=ChangePowerfulItemView,
//   powerArr=new ArrayCollection 作 dataProvider,
//   dragDropUI.setParent(this)+setTitle("")。
//   open: MouseScroller.bind(powerScroller),
//   powerArr.replaceAll(getPowerList()), 不调
//   super.open、参数全忽略。getPowerList:
//   for..in GrowTipsTagConfig, 行存在且
//   openparam 真值才 isCheckOpen(openparam)
//   (无 openparam 行即使 isCheckOpen(undefined)
//   本会真也被排除), 真则 push tagid (整数键
//   升序 1/2/3/4, 与配置书写序 1/2/4/3 不同)。
//   close: super.close 传 arguments 数组怪癖、
//   $onClose、post_gaimItemView(10001) 只透出、
//   MouseScroller.unbind(powerScroller)。
// - ChangePowerfulItemSkin (369x98, 宿主
//   app.ChangePowerfulItemView extends
//   BaseItemRender, 构造不设 skinName, 靠主窗
//   List itemRendererSkinName): 底图 bq_bg2、
//   imgIcon 默认 bq_icon_1 (left16/
//   verticalCenter0)、Group x148.5/y20/200x64
//   内 power0-3 标签 size19/绿 0x28ee01/stroke1
//   默认 visible=false, 默认文案
//   主线任务/交易行/主线任务/主线任务
//   (power2/3 另有 x10/y10 与 left/right+top37
//   并存)。childrenCreated 给 power0-3 全挂
//   TOUCH_TAP onTouch, $onRemoveFromStage 全摘。
//   dataChanged: 先无条件 power0-3.visible=false
//   (赋值), data 假值到此为止 (imgIcon/powerID/
//   textFlow 残留不清); data 真值查
//   GrowTipsTagConfig[data], 行在才
//   imgIcon.source=icon+"" (行缺图标残留);
//   GrowTipsConfig[data] 行组在才 for..in
//   (整数键升序) 逐行: isCheckOpen(openparam)
//   ==1 且 isCheckClose(closeparam)==0 才落
//   power[n] (n 只数合格行): visible=true、
//   powerID=a.id、textFlow buttonUI 真时
//   "|C:0x28ee01&U&T:文案|" (绿+下划线) 否则
//   "|C:0xFFFFFF&T:文案|" (白无下划线);
//   合格行超过 4 时 power4 不存在读 .visible
//   抛错 (前四件已赋值)。无玩家时
//   isCheckOpen 恒假、四件全隐。
//   onTouch: GrowTipsConfig[data] 缺失无事,
//   以 currentTarget.powerID 查行 (未赋值件
//   powerID undefined 查不到), 行在且 buttonUI
//   真才 openView(buttonUI): type1 open(param1),
//   type2 open(param1)+open(param2) 各自守卫,
//   type3 param1&&param2 才 open(param1,param2),
//   type4 BagView 未开才开 + ChangePowerfulWin
//   在场且 BagGoldChangeView 未开才以其 x/y/
//   height/width/10001 开 BagGoldChangeView,
//   type5 三参全真才 open(param1,param2,param3),
//   其余 type 无事; 全只透出不真开窗。
// isCheckOpen/isCheckClose 核旧 mAYZL:
// 无玩家 open 恒假/close 恒假; open 无 param
// 真, level/openDay/zsLevel/vip/office/smLevel/
// ngLevel 阈值假值 (0) 跳过, 任一不足假;
// close 无 param 假, level/openDay/zsLevel/
// vip/office 任一达到 (>=) 即真 (无 sm/ng)。
// 真实配置 (config.xml GrowTipsTagConfig 4 tag
// icon bq_icon_5/1/3/2、GrowTipsConfig
// tag1 六行/tag2 两行/tag3 三行/tag4 三行):
// tag1 在 zs<4 合格行恰 1/2/3/4 四件填满,
// zs>=4 时 1/4 被 closeparam 关、5/6 开,
// 仍恰四件。样本取真实配置, 玩家等级/转生
// 合成。点击/开窗属交互层只透出。
// 未核清: vKruVZ/fEHj 监听包装细节/
// mAYZL.open 以字符串 param1 解析类名规则/
// post_gaimItemView(10001) 消费方。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

export const CHANGE_POWERFUL_SKINS = {
  ChangePowerfulSkin: S(426, 478,
    "app.ChangePowerfulWin", 0, 1, {
      dragDropUI: P(),
      powerScroller: P(),
      powerList: P(),
    }),
  ChangePowerfulItemSkin: S(369, 98,
    "app.ChangePowerfulItemView", 1, 0, {
      imgIcon: P("bq_icon_1"),
      power0: P(null, "主线任务", false),
      power1: P(null, "交易行", false),
      power2: P(null, "主线任务", false),
      power3: P(null, "主线任务", false),
    }),
};

// 真实配置 GrowTipsTagConfig/GrowTipsConfig
// (书写序照录, for..in 整数键升序由 JS 语义定)
const OPEN1 = { zsLevel: 0, level: 1, openDay: 1 };
export const CHANGE_POWERFUL_REAL_TAGS = {
  1: { tagid: 1, openparam: { ...OPEN1 }, icon: "bq_icon_5" },
  2: { tagid: 2, openparam: { ...OPEN1 }, icon: "bq_icon_1" },
  4: { tagid: 4, openparam: { ...OPEN1 }, icon: "bq_icon_2" },
  3: { tagid: 3, openparam: { ...OPEN1 }, icon: "bq_icon_3" },
};
export const CHANGE_POWERFUL_REAL_ROWS = {
  1: {
    6: { tagid: 1, id: 6, buttontext: "装备升星",
      openparam: { zsLevel: 4, level: 1, openDay: 1 },
      buttonUI: { param1: "app.ForgeWin", type: 1 } },
    2: { tagid: 1, id: 2, buttontext: "挂机打宝",
      openparam: { ...OPEN1 },
      buttonUI: { param1: "app.FlyShoesView", type: 3, param2: 2 } },
    3: { tagid: 1, id: 3, buttontext: "交易购买",
      openparam: { ...OPEN1 },
      buttonUI: { param1: "app.TradeLineWin", type: 1 } },
    1: { tagid: 1, id: 1, buttontext: "首充",
      openparam: { ...OPEN1 }, closeparam: { zsLevel: 4 },
      buttonUI: { param1: "app.ActvityFirstChargeView", type: 1 } },
    4: { tagid: 1, id: 4, buttontext: "装备合成",
      openparam: { ...OPEN1 }, closeparam: { zsLevel: 4 },
      buttonUI: { param1: "app.RecycleWin", type: 3, param2: 1 } },
    5: { tagid: 1, id: 5, buttontext: "装备洗炼",
      openparam: { zsLevel: 4, level: 1, openDay: 1 },
      buttonUI: { param1: "app.BaptismWin", type: 1 } },
  },
  2: {
    1: { tagid: 2, id: 1, buttontext: "精力水晶",
      openparam: { ...OPEN1 },
      buttonUI: { param1: "app.FlyShoesView", type: 3, param2: 2 } },
    2: { tagid: 2, id: 2, buttontext: "打怪练级",
      openparam: { ...OPEN1 },
      buttonUI: { param1: "app.FlyShoesView", type: 3, param2: 2 } },
  },
  4: {
    1: { tagid: 4, id: 1, buttontext: "挂机打宝",
      openparam: { ...OPEN1 },
      buttonUI: { param1: "app.FlyShoesView", type: 3, param2: 2 } },
    2: { tagid: 4, id: 2, buttontext: "装备回收",
      openparam: { ...OPEN1 },
      buttonUI: { param1: "app.SetUpView", type: 3, param2: 6 } },
    3: { tagid: 4, id: 3, buttontext: "交易购买",
      openparam: { ...OPEN1 },
      buttonUI: { param1: "app.TradeLineWin", type: 1 } },
  },
  3: {
    1: { tagid: 3, id: 1, buttontext: "技能升级",
      openparam: { ...OPEN1 },
      buttonUI: { param1: "app.RoleView", type: 3, param2: [1, 0] } },
    2: { tagid: 3, id: 2, buttontext: "神魔之体",
      openparam: { zsLevel: 4, level: 1, openDay: 1 },
      buttonUI: { param1: "app.RoleView", type: 3, param2: [1, 2] } },
    3: { tagid: 3, id: 3, buttontext: "打通经脉",
      openparam: { zsLevel: 5, level: 1, openDay: 1 },
      buttonUI: { param1: "app.RoleView", type: 3, param2: [1, 3] } },
  },
};

// mAYZL.isCheckOpen/isCheckClose 本体:
// player={level,zsLevel,openDay,vip,office,
// smLevel,ngLevel} 合成, null=无玩家
export function changePowerfulIsCheckOpen(player, e) {
  if (!player) return false;
  if (!e) return true;
  if (e.level && player.level < e.level) return false;
  if (e.openDay && player.openDay < e.openDay) return false;
  if (e.zsLevel && player.zsLevel < e.zsLevel) return false;
  if (e.vip && player.vip < e.vip) return false;
  if (e.office && player.office < e.office) return false;
  if (e.smLevel && (player.smLevel ?? 0) < e.smLevel) return false;
  return !(e.ngLevel && player.ngLevel < e.ngLevel);
}
export function changePowerfulIsCheckClose(player, e) {
  if (!player || !e) return false;
  if (e.level && player.level >= e.level) return true;
  if (e.openDay && player.openDay >= e.openDay) return true;
  if (e.zsLevel && player.zsLevel >= e.zsLevel) return true;
  if (e.vip && player.vip >= e.vip) return true;
  if (e.office && player.office >= e.office) return true;
  return false;
}

const WANT = {};
for (const [name, meta] of Object.entries(CHANGE_POWERFUL_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function changePowerfulSkinData({
  skin = "ChangePowerfulSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = CHANGE_POWERFUL_SKINS[skin]
    ?? CHANGE_POWERFUL_SKINS.ChangePowerfulSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true, currentState: null,
    postData: null, title: null,
    powerList: null, items: [],
    data: undefined, lastOpen: null,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        state: null, powerID: undefined, textFlow: null };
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
  const player = params.player ?? null;
  const tags = params.tags ?? CHANGE_POWERFUL_REAL_TAGS;
  const rows = params.rows ?? CHANGE_POWERFUL_REAL_ROWS;

  // ChangePowerfulItemView.dataChanged 本体:
  // 算一件行状态 (主窗列表逐件/单件皮肤共用),
  // prevItem 给残留 (图标/powerID/textFlow)
  const computeItem = (data, prevItem = null) => {
    const item = prevItem ? structuredClone(prevItem) : {
      tagid: data ?? null, icon: "bq_icon_1",
      powers: [0, 1, 2, 3].map(() => ({
        visible: false, powerID: undefined,
        text: null, textFlow: null,
        color: null, underline: false })),
      threw: false,
    };
    item.tagid = data ?? null;
    item.threw = false;
    for (const p of item.powers) p.visible = false;
    if (data) {
      const tag = tags?.[data];
      if (tag) item.icon = tag.icon + "";
      const group = rows?.[data];
      if (group) {
        let n = 0;
        for (const s in group) {
          const a = group[s];
          const r = changePowerfulIsCheckOpen(player, a.openparam);
          const o = changePowerfulIsCheckClose(player, a.closeparam);
          if (1 == r && 0 == o) {
            if (n >= 4) {
              // this["power4"].visible 抛错
              item.threw = true;
              break;
            }
            const p = item.powers[n];
            p.visible = true;
            p.powerID = a.id;
            p.text = a.buttontext;
            if (a.buttonUI) {
              p.color = "0x28ee01"; p.underline = true;
              p.textFlow = "|C:0x28ee01&U&T:" + a.buttontext + "|";
            } else {
              p.color = "0xFFFFFF"; p.underline = false;
              p.textFlow = "|C:0xFFFFFF&T:" + a.buttontext + "|";
            }
            n++;
          }
        }
      }
    }
    return item;
  };

  const openView = (e) => {
    const opens = [];
    switch (e.type) {
      case 1:
        if (e.param1) opens.push({ view: e.param1, args: [] });
        break;
      case 2:
        if (e.param1) opens.push({ view: e.param1, args: [] });
        if (e.param2) opens.push({ view: e.param2, args: [] });
        break;
      case 3:
        if (e.param1 && e.param2)
          opens.push({ view: e.param1, args: [e.param2] });
        break;
      case 4: {
        if (!params.bagOpen)
          opens.push({ view: "app.BagView", args: [] });
        const win = params.changePowerfulWin ?? null;
        if (win && !params.bagGoldChangeOpen)
          opens.push({ view: "app.BagGoldChangeView",
            args: [1, { x: win.x, y: win.y },
              { height: win.height, width: win.width }, 10001] });
        break;
      }
      case 5:
        if (e.param1 && e.param2 && e.param3)
          opens.push({ view: e.param1, args: [e.param2, e.param3] });
        break;
      default:
        break;
    }
    st.lastOpen = opens;
    eff("openView透出");
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "construct") {
    st.branch = "ChangePowerfulWin.construct";
    st.postData = { top: 55, left: 200 };
  } else if (event === "initUI") {
    st.branch = "ChangePowerfulWin.initUI";
    st.title = "";
    setPart("dragDropUI", {});
    setPart("powerList", {});
    eff("itemRendererChangePowerfulItemView");
    eff("dragDropUISetParent");
  } else if (event === "open") {
    st.branch = "ChangePowerfulWin.open";
    eff("mouseScrollerBind");
    const list = [];
    for (const i in tags) {
      const n = tags[i];
      if (n && n.openparam
          && changePowerfulIsCheckOpen(player, n.openparam))
        list.push(n.tagid);
    }
    st.powerList = list;
    st.items = list.map((tagid) => computeItem(tagid));
    setPart("powerScroller", {});
    setPart("powerList", {});
    if (st.items.some((i) => i.threw)) {
      st.threw = true;
      st.throwStage = "itemPowerOverflow";
      eff("powerOverflowThrow");
    }
  } else if (event === "close") {
    st.branch = "ChangePowerfulWin.close";
    eff("closeArgsArray");
    eff("onClose");
    eff("postGaimItemView10001透出");
    eff("mouseScrollerUnbind");
  } else if (event === "childrenCreated") {
    st.branch = "ChangePowerfulItemView.childrenCreated";
    eff("powerTapListen4");
  } else if (event === "removeFromStage") {
    st.branch = "ChangePowerfulItemView.$onRemoveFromStage";
    eff("powerTapUnlisten4");
  } else if (event === "dataChanged") {
    st.branch = "ChangePowerfulItemView.dataChanged";
    const prevItem = prev ? {
      tagid: prev.data ?? null,
      icon: prev.parts.imgIcon?.source ?? "bq_icon_1",
      powers: [0, 1, 2, 3].map((n) => {
        const p = prev.parts["power" + n] ?? {};
        return { visible: p.visible ?? false,
          powerID: p.powerID, text: p.text ?? null,
          textFlow: p.textFlow ?? null,
          color: p.color ?? null,
          underline: p.underline ?? false };
      }),
      threw: false,
    } : null;
    const item = computeItem(params.data, prevItem);
    st.data = params.data;
    st.items = [item];
    // 四件 visible 无条件赋值; 图标只在 tag 行在时赋
    if (params.data && tags?.[params.data])
      setPart("imgIcon", { source: item.icon });
    item.powers.forEach((p, n) => {
      const patch = { visible: p.visible };
      if (p.textFlow != null && p.visible) {
        patch.text = p.text;
        patch.powerID = p.powerID;
        patch.textFlow = p.textFlow;
        patch.color = p.color;
        patch.underline = p.underline;
      }
      setPart("power" + n, patch);
    });
    if (item.threw) {
      st.threw = true;
      st.throwStage = "powerOverflow";
      eff("powerOverflowThrow");
    }
  } else if (event === "touch") {
    st.branch = "ChangePowerfulItemView.onTouch";
    const group = rows?.[params.data ?? st.data];
    const powerID = params.powerID
      ?? st.parts["power" + (params.index ?? 0)]?.powerID;
    const row = group ? group[powerID] : undefined;
    if (row && row.buttonUI) openView(row.buttonUI);
    else { st.lastOpen = null; eff("touchNoop"); }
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

export function changePowerfulListItemsFor(data) {
  return (info) => {
    if (info.tag === "List"
        && (info.attrs?.id === "powerList"
          || info.itemRendererSkinName
            === "ChangePowerfulItemSkin")) {
      return (data?.powerList ?? []).map((tagid) => ({ data: tagid }));
    }
    return null;
  };
}

export function changePowerfulSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

// 把数据赋值到绘制清单: Image 落 source,
// Label 落 text, 各部件落 visible; 主窗展开的
// item[n] 子件按计算行状态赋值 (imgIcon/power0-3)。
export function applyChangePowerfulSkinData(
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
  const assign = (item, p, extra = {}) => {
    if (!item || !p) return;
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
      powerID: p.powerID, textFlow: p.textFlow ?? null,
      hostVisible: data.hostVisible,
      postData: data.postData, title: data.title,
      powerList: data.powerList, ...extra };
  };
  for (const [id, p] of Object.entries(data.parts))
    assign(byId(id), p);
  // 主窗列表展开子件: path 形
  // .../item[n]@ChangePowerfulItemSkin/...#imgIcon
  if (data.skinName === "ChangePowerfulSkin") {
    for (const item of list.items) {
      const m = item.path.match(
        /item\[(\d+)\]@ChangePowerfulItemSkin\/.*#(\w+)$/);
      if (!m) continue;
      const row = data.items?.[Number(m[1])];
      if (!row) continue;
      if (m[2] === "imgIcon")
        assign(item, { source: row.icon, visible: true },
          { tagid: row.tagid });
      else if (/^power[0-3]$/.test(m[2])) {
        const p = row.powers[Number(m[2].slice(5))];
        assign(item, { text: p.text, visible: p.visible,
          powerID: p.powerID, textFlow: p.textFlow },
          { tagid: row.tagid });
      }
    }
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
