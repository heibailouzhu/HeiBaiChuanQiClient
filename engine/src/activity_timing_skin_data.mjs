// timing 目录两皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百四十八步):
// ActivityTimingSkin1 + ActivityTimingSkin2
// (web/timing 目录全部两皮肤, 本步收官;
// 本体定时/等级活动弹窗, 非外部渠道)。
// 盘点: EXML 共 615, 类名未在现有
// src/tools/slice/test/README 提及者
// 本步前 222 (含 allPlatformFuli 渠道 64
// 只登记不推进, 提及法高估剩余), 本步后
// 220 (两皮肤全覆盖, timing 目录收官)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName/itemRendererSkinName 精确
// 引用, 不含自身 class):
// - ActivityTimingSkin1 (452x579, 宿主
//   app.ActivityTimePopWin1 extends gIRYTi,
//   EXML 引用 0, JS 类名 2/皮肤名 1):
//   dragDropUI 为 Image timing_bg1 (非
//   UIViewFrame, 宿主从不赋值); title
//   「竞技大乱斗」size42 色0x1cfc00;
//   desc 皮肤占位乱文 342x150; closeBtn
//   内联 Skin huanying_x label=""; 静态图
//   timing_tsjl; itemList List
//   itemRendererSkinName=ItemBaseSkin
//   HorizontalLayout gap13, EXML 内嵌
//   4 个空 Object 占位集合; cdLab
//   「xx秒后关闭」; goBtn「前往参与」
//   内联 Skin timing_btn+labelDisplay。
//   构造 clickParam=null/closeCD=30/
//   popID=0, skinName=ActivityTimingSkin1,
//   setPostData(OPENVIEW_CENTER), 无 name,
//   reg yCIt.CtcxUT。
// - ActivityTimingSkin2 (506x405, 宿主
//   app.ActivityTimePopWin2 extends gIRYTi,
//   EXML 引用 0, JS 类名 2/皮肤名 1):
//   同上但 dragDropUI=timing_bg2、title
//   size24 色0xf0c896、desc 398x214、
//   无 itemList/无 timing_tsjl、cdLab
//   「10秒后关闭」右偏。构造字段同 Win1。
// 两宿主共用逻辑 (差异单列):
// - initUI: Win1 父类 initUI +
//   itemList.itemRenderer=ItemBase;
//   Win2 仅父类 initUI。
// - open(...args): 先 vKruVZ 绑 goBtn/
//   closeBtn onClick (每次 open 重绑照录),
//   args[0] 真才 popID=args[0] (无参/假值
//   重开残留旧 popID 照录); popID!=0 才
//   查 PopupConfig[popID], 行真才整段赋
//   title.textFlow=qYVI(n.title)/desc.
//   textFlow=qYVI(n.description)/goBtn.
//   label=n.buttondes+""/closeCD=n.closeCD
//   /(Win1) itemList.dataProvider=new
//   ArrayCollection(n.rewards)/clickParam=
//   n.btnfunc; 行缺失/popID=0 整段不动,
//   旧文/旧 closeCD/旧 clickParam/旧奖励
//   全残留照录。buttondes 缺失 label=
//   "undefined"、closeCD 缺失 closeCD=
//   undefined 照录 (见 updateTime)。
//   末尾恒 updateTime() 立即扣 1 秒, 再
//   KHNO.remove(updateTime) 后 tBiJo
//   (1000,0,updateTime) 每秒重复 (先扣
//   后挂表, 显示恒比配置少 1 照录)。
// - updateTime: e=closeCD-=1, cdLab.text=
//   e+"秒后关闭"; e<=0 时 cdLab.text=""+
//   remove 定时器+close(this) 自关。
//   closeCD=undefined 时 e=NaN, cdLab=
//   "NaN秒后关闭" 且 0>=NaN 假恒不自关
//   照录; closeCD=1 时 open 即自关, 但
//   open 尾部 remove+tBiJo 照常重挂
//   定时器 (下一秒再扣再关) 照录。
// - onClick: goBtn 先 clickParam 真才
//   clickResult(clickParam), 恒 close
//   (this); closeBtn 只 close; 其它
//   currentTarget 不动不关。
// - clickResult(e) 按 e.type 分发 (开窗
//   只透出, ZbzdY=已开判重):
//   type1: Win1 param1 真且未开才 open
//     (param1); Win2 param1 真直接 open
//     (不判重, 两宿主差异照录)。
//   type2: param1&&param2 真才 open
//     (param1,param2), Win1 判重/Win2
//     不判重同上。
//   type3: param1&&param2 真才两窗各
//     判重后 open (两宿主同, 逗号序
//     param1 先)。
//   type4: 空分支什么都不做; 未知 type
//     同样不动 (goBtn 仍照常关本窗)。
// - close: 父类 close + $onClose + remove
//   定时器 + fEHj 解绑两钮, 只透出;
//   不重置 popID/closeCD/clickParam/
//   title/desc/goBtn.label/奖励, 重开
//   残留显形照录。
// - 内层 ItemBase.dataChanged (rewards 项
//   {id,type,count}, 仅 Win1): 先隐
//   bestEquip/starLabel/imgNuBg+
//   removeEff; type==0 查 StdItems[id]
//   行真才 itemBg=quality_+showQuality
//   (缺省 0)/itemIcon=icon+""/itemCount=
//   count>1?overLength(count):"" (本层
//   count 原样)/imgNuBg=iseffect?yan_+
//   iseffect:"" 且 visible=!!iseffect,
//   itemEff 真另播特效 pending; 行缺失
//   全残留皮肤默认; type 非 0 走 sztgR
//   未注入 pending。
// 调用方: edHC.getPopViewData 遍历
// PopupConfig, isCheckOpen(opelimit) 真
// 且 ConditionType=1 入 timeData
// (timelimit=[时,分])/=2 入 levelData
// (levellimit), view=PopupType 字符串;
// MainTopLeftView 每秒 updateTime 时分
// 命中且 isPop=0 才 open(view,id) 并
// 置 isPop=1 (每会话一次), 等级变化
// updatePopView 等级相等同理。两宿主
// 全 JS 无直调 open, 只经 PopupType
// 字符串打开。
// 现行真实配置 (config.xml 本地核对,
// 不入仓; check 注入真实表): PopupConfig
// 共 4 行 (id1-4), 全 PopupType=
// ActivityTimePopWin2 (Win1 现行无行
// 引用)、ConditionType 全 2、
// levellimit 全 999、opelimit 全 []、
// closeCD 全 60、rewards 全 []、
// btnfunc type1 一行/type2 三行
// (param2 为数组)。标题/描述为技能/
// 回收/升星提示平文 (含 \n, 无富文本
// 标记)。check 样本按真实行 id1 开
// Win2 (open 即 59 秒) 与合成 Win1。
// 发包无 (纯弹窗+开窗透出); 定时器/
// 绑定/开闭只透出。
// 未核清: vKruVZ/fEHj/$onClose/KHNO
// 封装细节、qYVI 与 ruleRichSegments
// 差异 (HtmlTextParser 展开)、
// ArrayCollection(undefined) 空集合
// 语义、overLength 大数格式、
// isCheckOpen 全条件、ItemBaseSkin
// 展开细节 (check 展开核对)。
import { resolveSource } from "./exml.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

const DESC_PLACEHOLDER =
  "那分开嘉安斐波那看附近奥班农发卡本菲卡办法咖啡吧客服部";
// 合成样本配置 (结构仿真实表, 非真实
// 配置; 真实表只在 check 本地注入)
export const TIMING_SAMPLE_POPUP_CONFIG = {
  1: { id: 1, title: "合成活动甲",
    description: "合成说明甲\n第二行",
    buttondes: "前往参与", closeCD: 30,
    rewards: [{ id: 9001, type: 0, count: 1 },
      { id: 9002, type: 0, count: 5 }],
    btnfunc: { type: 1, param1: "app.SampleWin" },
    PopupType: "app.ActivityTimePopWin1",
    ConditionType: 1, timelimit: [20, 0],
    opelimit: [] },
  2: { id: 2, title: "|C:0x28ee01&T:合成活动乙|",
    description: "合成说明乙",
    buttondes: "前往查看", closeCD: 60,
    rewards: [],
    btnfunc: { type: 2, param1: "app.SampleWin",
      param2: [1, 0] },
    PopupType: "app.ActivityTimePopWin2",
    ConditionType: 2, levellimit: 47,
    opelimit: [] },
  3: { id: 3, title: "合成活动丙",
    description: "合成说明丙",
    buttondes: "前往参与", closeCD: 10,
    rewards: [{ id: 9003, type: 0, count: 1 }],
    btnfunc: { type: 3, param1: "app.SampleWinA",
      param2: "app.SampleWinB" },
    PopupType: "app.ActivityTimePopWin1",
    ConditionType: 1, timelimit: [21, 30],
    opelimit: [] },
};
export const TIMING_SAMPLE_STD_ITEMS = {
  9001: { icon: 12001, showQuality: 1 },
  9002: { icon: 12002, showQuality: 2, iseffect: 1 },
  9003: { icon: 12003, itemEff: 3 },
};

export const ACTIVITY_TIMING_SKINS = {
  ActivityTimingSkin1: S(452, 579,
    "app.ActivityTimePopWin1", 0, 2, {
      dragDropUI: P("timing_bg1"),
      title: P(null, "竞技大乱斗"),
      desc: P(null, DESC_PLACEHOLDER),
      closeBtn: P(null, ""),
      itemList: P(),
      cdLab: P(null, "xx秒后关闭"),
      goBtn: P(null, "前往参与"),
    }),
  ActivityTimingSkin2: S(506, 405,
    "app.ActivityTimePopWin2", 0, 2, {
      dragDropUI: P("timing_bg2"),
      title: P(null, "竞技大乱斗"),
      desc: P(null, DESC_PLACEHOLDER),
      closeBtn: P(null, ""),
      cdLab: P(null, "10秒后关闭"),
      goBtn: P(null, "前往参与"),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(ACTIVITY_TIMING_SKINS))
  WANT[name] = Object.keys(meta.parts);

const ctxOf = (params) => ({
  popupConfig: params.popupConfig === undefined
    ? TIMING_SAMPLE_POPUP_CONFIG : params.popupConfig,
  stdItems: params.stdItems === undefined
    ? TIMING_SAMPLE_STD_ITEMS : params.stdItems,
});

// ItemBase 单格派生 (残留为皮肤默认)
function itemBaseView(entry, ctx, pend) {
  const v = {
    kind: "timingItemBase", entry: entry ?? null,
    itemBgSource: "quality_1",
    itemIconSource: "11000",
    itemCountText: "30",
    imgNuBgSource: "yan_1",
    imgNuBgVisible: false,
    bestEquipVisible: false,
    starLabelVisible: false,
    stdMissing: false, pending: null,
  };
  if (!entry || typeof entry !== "object") {
    v.itemBgSource = "quality_0";
    v.itemIconSource = "";
    v.itemCountText = "";
    return v;
  }
  if (0 == entry.type) {
    if (!ctx.stdItems) {
      v.pending = "stdItems";
      pend("stdItems");
      return v;
    }
    const row = ctx.stdItems[entry.id] ?? null;
    if (!row) { v.stdMissing = true; return v; }
    v.itemBgSource = "quality_"
      + (row.showQuality ?? 0);
    v.itemIconSource = `${row.icon}`;
    v.itemCountText = entry.count > 1
      ? `${entry.count}` : "";
    v.imgNuBgSource = row.iseffect
      ? `yan_${row.iseffect}` : "";
    v.imgNuBgVisible = !!row.iseffect;
    if (row.itemEff) {
      v.pending = "itemEff";
      pend("itemEff");
    }
  } else {
    v.pending = "itemInfo";
    pend("itemInfo");
  }
  return v;
}

export function activityTimingSkinData({
  skin = "ActivityTimingSkin1",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = ACTIVITY_TIMING_SKINS[skin]
    ?? ACTIVITY_TIMING_SKINS.ActivityTimingSkin1;
  const isWin1 = skin === "ActivityTimingSkin1";
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true, drawState: null,
    closed: false,
    clickParam: null, closeCD: 30, popID: 0,
    rewards: null, rewardViews: [],
    timerOn: false, bindCount: 0,
    openedViews: [],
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
  const ctx = ctxOf(params);

  const doClose = (why) => {
    eff(`close(this):${why}透出`);
    st.closed = true;
    st.timerOn = false;
  };

  const updateTime = () => {
    const e = st.closeCD -= 1;
    setPart("cdLab", { text: `${e}秒后关闭` });
    if (0 >= e) {
      setPart("cdLab", { text: "" });
      eff("KHNO.remove(updateTime)透出");
      doClose("updateTime");
    }
  };

  const clickResult = (e) => {
    const openView = (view, arg, dedup) => {
      const already = (params.openViews ?? [])
        .includes(view);
      if (dedup && already) {
        eff(`ZbzdY已开跳过:${view}透出`);
        return;
      }
      st.openedViews.push(
        arg === undefined ? [view] : [view, arg]);
      eff(arg === undefined
        ? `open:${view}透出`
        : `open:${view},${JSON.stringify(arg)}透出`);
    };
    switch (e.type) {
      case 1:
        if (e.param1) openView(e.param1, undefined, isWin1);
        break;
      case 2:
        if (e.param1 && e.param2)
          openView(e.param1, e.param2, isWin1);
        break;
      case 3:
        if (e.param1 && e.param2) {
          openView(e.param1, undefined, true);
          openView(e.param2, undefined, true);
        }
        break;
      case 4:
        eff("clickResult type4空分支透出");
        break;
      default:
        eff(`clickResult未知type:${e.type}透出`);
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    st.branch = `${meta.host}.initUI`;
    if (isWin1) {
      setPart("itemList", {});
      eff("itemList.itemRenderer=ItemBase透出");
    }
  } else if (event === "open") {
    st.branch = `${meta.host}.open`;
    st.closed = false;
    st.bindCount++;
    eff("bind:goBtn,onClick透出");
    eff("bind:closeBtn,onClick透出");
    if (params.popID) st.popID = params.popID;
    if (0 != st.popID) {
      if (!ctx.popupConfig) {
        st.threw = true;
        st.throwStage = "PopupConfig[popID]";
      } else {
        const n = ctx.popupConfig[st.popID] ?? null;
        if (n) {
          setPart("title", {
            text: ruleRichSegments(n.title).text,
            textFlow: n.title ?? null });
          setPart("desc", {
            text: ruleRichSegments(n.description).text,
            textFlow: n.description ?? null });
          setPart("goBtn", { text: n.buttondes + "" });
          st.closeCD = n.closeCD;
          if (isWin1) {
            st.rewards = n.rewards ?? null;
            st.rewardViews = Array.isArray(n.rewards)
              ? n.rewards.map(
                (e) => itemBaseView(e, ctx, pend))
              : [];
            if (!Array.isArray(n.rewards))
              pend("rewardsNotArray");
            setPart("itemList", {});
            eff(`itemList.dataProvider:${st.rewardViews.length}透出`);
          }
          st.clickParam = n.btnfunc ?? null;
        }
      }
    }
    updateTime();
    // updateTime 已自关也照常 remove 后
    // tBiJo 重挂定时器 (旧序照录, 下一
    // 秒再扣再关)
    eff("KHNO.remove(updateTime)透出");
    eff("KHNO.tBiJo(1000,0,updateTime)透出");
    st.timerOn = true;
  } else if (event === "updateTime") {
    st.branch = `${meta.host}.updateTime`;
    updateTime();
  } else if (event === "onClick") {
    st.branch = `${meta.host}.onClick`;
    if (params.which === "goBtn") {
      if (st.clickParam) clickResult(st.clickParam);
      doClose("goBtn");
    } else if (params.which === "closeBtn") {
      doClose("closeBtn");
    } else {
      eff(`onClick其它:${params.which ?? "无"}不动透出`);
    }
  } else if (event === "clickResult") {
    st.branch = `${meta.host}.clickResult`;
    clickResult(params.clickParam ?? st.clickParam ?? {});
  } else if (event === "close") {
    st.branch = `${meta.host}.close`;
    eff("superClose透出");
    eff("$onClose透出");
    eff("KHNO.remove(updateTime)透出");
    eff("unbind:goBtn,closeBtn透出");
    st.timerOn = false;
    st.closed = true;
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

export function activityTimingListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List") return null;
    if (info.itemRendererSkinName === "ItemBaseSkin") {
      // 未 open 时 EXML 内嵌 4 空 Object 占位
      if (!data || data.rewards === null)
        return [{}, {}, {}, {}].map(
          () => ({ data: {
            kind: "timingItemBase", entry: null,
            itemBgSource: "quality_0",
            itemIconSource: "", itemCountText: "",
            imgNuBgSource: "yan_1",
            imgNuBgVisible: false,
            bestEquipVisible: false,
            starLabelVisible: false,
            stdMissing: false, pending: null } }));
      return (data.rewardViews ?? []).map(
        (entry) => ({ data: entry }));
    }
    return null;
  };
}

export function activityTimingSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyActivityTimingSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [], rewardItems: 0,
    redDots: 0,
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

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind !== "timingItemBase") continue;
    stats.rewardItems++;
    setVisible(r, true,
      { entry: d.entry, pending: d.pending });
    setImage(childOf(r, "itemBg"), d.itemBgSource);
    setImage(childOf(r, "itemIcon"), d.itemIconSource);
    setLabel(childOf(r, "itemCount"), d.itemCountText);
    setImage(childOf(r, "imgNuBg"), d.imgNuBgSource);
    setVisible(childOf(r, "imgNuBg"), d.imgNuBgVisible);
    setVisible(childOf(r, "bestEquip"), false);
    setVisible(childOf(r, "starLabel"), false);
  }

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
      visible: item.visible,
      branch: data.branch,
      popID: data.popID, closeCD: data.closeCD,
      closed: data.closed, timerOn: data.timerOn };
    // Button label -> 内联 Skin labelDisplay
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
