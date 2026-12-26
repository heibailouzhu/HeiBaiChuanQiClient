// 成就/勋章面板 1:1 界面数据赋值层 (2026-12-26,
// 1:1 界面重写, 仿 main_bottom_data.mjs 范式): 把
// AchievementStore + 配置三表按旧 view 赋值规则喂给
// buildDrawList 的 listItemsFor, 并对展开项子树做字段
// 赋值。规则核旧 main.min.js:
// - AchievementView: tabBar 数据 = language_Achievement
//   _TabText ["成 就","勋 章"], 项 GuildTarBtnView
//   .dataChanged 只设 barText=data (redDot 无
//   updateShowFunctions, 皮肤默认 visible=false 不变);
//   optTab 数据 = AchievePageConfig 全部行 (for-in 顺序,
//   本层用 achievePageRows id 升序, 真实表 id 1-5 与
//   for-in 整数键升序一致), 项 AchieveOptTarBtnItemView
//   .dataChanged: redDot.visible=false 后 labelDisplay
//   =data.page, setRedDot 挂 findPageIndex(pageId)
//   (RedDotControl.updateShow: 返回 1 才 visible 且
//   img=common_hongdian, 2 为 common_chengdian,
//   findPageIndex 只回 1/0); listAchieve 数据 =
//   getAchievementList() 排序列表 (Store.sortedList),
//   项 AchievementItemView 见下; setShowContent(i):
//   gp_0/gp_1 只显 i 对应组 (i 非 0/1 两组全隐);
//   initUI 静态文案 txtMyCount/txtCurAtt/txtNextAtt
//   (language_Achievement_TxtPopularity/TxtCurAtt/
//   TxtNextAtt), 标题 dragDropUI.setTitle
//   (language_System50「成就」; UIViewFrame.setTitle
//   核旧代码为 txt_name && (txt_name.text=title),
//   主面板皮肤 dragDropUI skinName=UIViewFrameSkin
//   currentState=default5, txt_name 在该状态 includeIn
//   内, 展开子树赋值, 缺宿主/缺 txt_name 显形)。
// - AchievementItemView.dataChanged (data 非空才赋值):
//   protxt=language_Achievement_Txtpro「进度：」;
//   lbTitle/lbTarget = AchieveConfig[pageIndex][id]
//   的 name/achievement (只查当前页不跨页, 查不到为
//   假值, 本层记 null 不赋值); lbProgress 文案同
//   achievementProgress, textColor 达成 0x28ee01 /
//   未达成 0xcbad7b; nSate=0: btnGet 隐、reachedIcon
//   隐; =1: btnGet.label=language_Achievement_GetText
//   「领取」、enabled=true、显, reachedIcon 隐; 其余:
//   btnGet 隐、reachedIcon 显 (enabled 非 1 时旧代码
//   不碰, 本层记 null 不赋值); state_0/state_1 按
//   itemIndex 奇偶交替 (奇 state_0 显, 偶 state_1 显);
//   btnShow 旧代码不碰 (皮肤 label「查看」)。
// - 勋章区 AchievementView.initMadel: lbCount=声望
//   (getPopularity, 调用方给 popularity, 未给不赋值);
//   n=MedalConfig[curMedalLevel] (无行时旧代码在
//   if(n) 外继续 deref n.medal 会崩, 本层记
//   medalConfMissing 不赋值不冒充); lbCurItem=
//   StdItems[n.medal].name, 无行时不碰 lbCurItem 只
//   curItem.data=null; lbNextItem 同理但无行时置 ""。
//   curItem/nextItem 数据 {type:0,id,count:0} 走
//   app.ItemBase.dataChanged: itemBg=quality_<
//   showQuality 缺省 0>, itemIcon=icon+"", itemCount
//   count>1 才显 (此处 count=0 恒 ""), imgNuBg=
//   iseffect?yan_<iseffect>:"" 且 visible=!!iseffect,
//   bestEquip/starLabel 恒隐; data=null 时 itemBg=
//   quality_0、itemIcon=""、itemCount="" (itemEff
//   特效 effGrp 子节点不在皮肤树, 未赋值标注)。
//   gCurList/gNextList 项 MedalAttrItemCur/NextView
//   (skinName 在类构造里, EXML 无 itemRendererSkinName,
//   本层经项 skinName 覆盖补 MedalAttrItemCurSkin/
//   NextSkin): data 为属性字符串, txt_cur/txt_next
//   =data, 项 visible=data 非空; 字符串由
//   AchievementMgr.getMedalAttrib -> AttributeData
//   .getItemAttStrByType 生成, 该规则引擎内未核
//   (同 circle/bless 先例), 调用方经 medalAttribFor
//   注入, 未注入时两列表不喂数据 (null 不展开) 并标
//   attribUnfed; nextAttrib 为空时 txt_max_lev=
//   language_Achieve_Medal_MaxLevel_text「已满级」
//   (旧代码只在空时写、非空不清除, 本层非空记 null
//   不赋值)。gUpNeedList 数据=n.needitem, 项
//   AchieveDetailItemView: lbGift=findItemIcon(data)
//   .name+"*"+count (type=0 查 StdItems[id], 否则
//   NumericalIcon[type]; 查不到 lbGift 为假值记 null
//   不赋值)。gUpList 数据 = [等级/开服天数/转生条件
//   行 (配置字段非 null 才加, content 为 language
//   模板 %s 替换, state=玩家值>=阈值?1:0)] concat
//   achievesState (28/11, content=「完成成就：」+名),
//   项 MedalUpItemCurView: lbGift=content, textColor
//   state>0 ? 0x1be100 : 0xf0c896, 项 visible=data
//   非空; 玩家等级/转生/开服天数调用方给, 未给时
//   state=null、textColor 不赋值 (不猜达成)。
// - Button label -> 皮肤内 labelDisplay.text 是 eui
//   Button 的 label setter 语义 (核 eui.min.js), 本层
//   对清单内带 label 的 Button 同步 labelDisplay
//   (btnGet 运行时 label、btnShow/btnUp/shopBtn 皮肤
//   label), 否则 labelDisplay 停在 Btn 皮肤默认文案。
// - 奖励弹窗 AchievementDetailedView (btnShow 点击开,
//   已开则先关再开, open(成就id)): initUI txtGift=
//   language_Achievement_TxtGift「可获得奖励：」、
//   dragDropUI.setTitle(language_Achievement_Title
//   「成就奖励」; UIViewFrame.setTitle 核旧代码为
//   txt_name && (txt_name.text=title), 标题字段已核);
//   open 取 AchieveConfig[pageIndex][id]
//   (pageIndex 是 AchievementMgr 当前页, 只查当前页
//   不跨页; 查不到旧代码 deref s.achievement 会崩,
//   本层 missingConf 显形不赋值、listGift 不喂),
//   lbDetail=s.achievement, listGift 数据=s.award,
//   项 AchieveDetailItemView 与勋章 needitem 同规则:
//   lbGift=findItemIcon(data).name+"*"+count
//   (type=0 查 StdItems[id], 否则 NumericalIcon[type],
//   查不到 lbGift 为假值记 null 不赋值)。btnConfim
//   皮肤 label「确 定」经 Button label 传播到
//   labelDisplay, 点击关弹窗属交互层。
// 未核/不赋值: dragDropUI 关闭钮、RedDotControl
// 的 img 子节点 (皮肤树无此节点, 只标 runtimeData)、
// ItemBase itemEff 特效、btnUp enabled 条件 (旧代码
// 从不禁用)、shopBtn 点击开 ShopView(8,1) 属交互层。
// 本层纯逻辑: 配置/资源不入仓, 缺行/未加载计数显形。
import { resolveSource } from "./exml.mjs";
import { achievementProgress } from "./achievement.mjs";

export const ACHIEVE_TAB_TEXT = ["成 就", "勋 章"];
export const ACHIEVE_TEXT = {
  title: "成就", // language_System50
  pro: "进度：", // language_Achievement_Txtpro
  get: "领取", // language_Achievement_GetText
  popularity: "我的声望点数：",
  curAtt: "当前属性",
  nextAtt: "下级属性",
  maxLevel: "已满级", // language_Achieve_Medal_MaxLevel_text
  needLevel: "等级达到%s级",
  openDay: "开服天数达到%s天",
  costCircle: "转生等级达到%s级",
  costFinishAch: "完成成就：",
  detailTitle: "成就奖励", // language_Achievement_Title
  gift: "可获得奖励：", // language_Achievement_TxtGift
};
export const ACHIEVE_COLOR = {
  progressReached: 0x28ee01, progressPending: 0xcbad7b,
  medalDone: 0x1be100, medalPending: 0xf0c896,
};
const hex = (n) => `0x${n.toString(16)}`;

// ItemBase 赋值派生 (旧 app.ItemBase.dataChanged 的
// {type:0,id,count} 分支与 data=null 分支)。
function itemBaseAssign(itemView) {
  if (!itemView) {
    return { data: null, itemBgSource: "quality_0",
      itemIconSource: "", itemCountText: "",
      imgNuBgSource: null, imgNuBgVisible: false,
      bestEquipVisible: false, starLabelVisible: false };
  }
  return {
    data: { type: 0, id: itemView.id, count: 0 },
    itemBgSource: `quality_${itemView.quality ?? 0}`,
    itemIconSource: itemView.icon != null
      ? String(itemView.icon) : "",
    itemCountText: "", // count=0, 旧 count>1 才显
    imgNuBgSource: itemView.iseffect
      ? `yan_${itemView.iseffect}` : "",
    imgNuBgVisible: !!itemView.iseffect,
    bestEquipVisible: false, starLabelVisible: false,
  };
}

// store: AchievementStore 形; tables: ConfigTables 形
// (achievePageRows/achieveRow/medalView/itemView/
// numericalIcon)。selectedPageIndex 是 optTab 下标
// (旧 open 第二参, 默认 0), 不是页 id。
export function achievementSkinData({
  store = null, tables = null, tabIndex = 0,
  selectedPageIndex = 0, popularity = null,
  playerLevel = null, circle = null, openDay = null,
  medalAttribFor = null,
} = {}) {
  const pageRows = tables?.achievePageRows?.() ?? [];
  const selIdx = pageRows.length
    ? Math.min(Math.max(selectedPageIndex, 0), pageRows.length - 1)
    : -1;
  const selectedPageId = selIdx >= 0 ? pageRows[selIdx].id : null;
  const pages = pageRows.map((row, i) => ({
    id: row.id, page: row.page ?? null,
    red: store ? store.pageRed(row.id) : 0,
    selected: i === selIdx,
  }));
  const tabs = ACHIEVE_TAB_TEXT.map((text, i) => ({
    text, selected: i === tabIndex,
  }));

  // 成就列表: 只喂 Store 当前页; 选中页与 Store 页不
  // 一致时旧视图清空重拉, 本层空列表 + stalePage 显形
  const loaded = !!store?.loaded;
  const stalePage = loaded && selectedPageId != null
    && store.pageIndex !== selectedPageId;
  let missingConf = 0;
  const achieveItems = loaded && !stalePage
    ? store.sortedList().map((entry, index) => {
      const conf = tables?.achieveRow(store.pageIndex, entry.id)
        ?? null;
      if (!conf) missingConf++;
      const progress = achievementProgress(entry);
      return {
        id: entry.id, nSate: entry.nSate, index,
        title: conf ? conf.name ?? null : null,
        target: conf ? conf.achievement ?? null : null,
        proText: ACHIEVE_TEXT.pro,
        progressText: progress.text, reached: progress.reached,
        progressColor: progress.reached
          ? ACHIEVE_COLOR.progressReached
          : ACHIEVE_COLOR.progressPending,
        btnGetVisible: entry.nSate === 1,
        btnGetEnabled: entry.nSate === 1 ? true : null,
        btnGetLabel: entry.nSate === 1 ? ACHIEVE_TEXT.get : null,
        reachedIconVisible: entry.nSate !== 0 && entry.nSate !== 1,
        state0Visible: index % 2 === 1,
        state1Visible: index % 2 !== 1,
        missingConf: !conf,
      };
    })
    : [];

  // 勋章区: 未加载 (28/11 未到) 时旧 initMadel 不跑,
  // 本层 medal=null 不赋值
  let medal = null;
  let medalConfMissing = false;
  if (store?.medalLoaded && store.curMedalLevel != null) {
    const view = tables?.medalView(store.curMedalLevel) ?? null;
    if (!view) medalConfMissing = true;
    else {
      const curView = view.medal
        ? tables.itemView(view.medal) : null;
      const nextView = view.nextmedal
        ? tables.itemView(view.nextmedal) : null;
      const attribItem = (text) => ({ text: text ?? null });
      let curAttrib = null, nextAttrib = null, txtMaxLev = null;
      if (medalAttribFor) {
        const h = view.medal === 0 ? view.nextmedal : view.medal;
        curAttrib = (medalAttribFor(h, false, view.medal > 0) ?? [])
          .map(attribItem);
        nextAttrib = (medalAttribFor(view.nextmedal, true, true)
          ?? []).map(attribItem);
        txtMaxLev = nextAttrib.length <= 0
          ? ACHIEVE_TEXT.maxLevel : null;
      }
      const needItems = (view.needitem ?? []).map((row) => {
        const hit = row.type === 0
          ? tables.itemView(row.id)
          : tables.numericalIcon(row.type);
        return { type: row.type, id: row.id, count: row.count,
          lbGift: hit ? `${hit.name}*${row.count}` : null,
          missing: !hit };
      });
      const cond = (threshold, template, value) => threshold == null
        ? null : {
          id: threshold, type: 0,
          content: template.replace("%s", threshold),
          state: value == null ? null : (value >= threshold ? 1 : 0),
        };
      const upConditions = [
        cond(view.nextlevel, ACHIEVE_TEXT.needLevel, playerLevel),
        cond(view.openday, ACHIEVE_TEXT.openDay, openDay),
        cond(view.circle, ACHIEVE_TEXT.costCircle, circle),
        ...(store.achievesState ?? []).map((s) => ({
          id: s.id, type: s.type ?? 3, state: s.state,
          content: s.name
            ? ACHIEVE_TEXT.costFinishAch + s.name : null,
        })),
      ].filter(Boolean).map((c) => ({
        ...c,
        textColor: c.state == null ? null
          : c.state > 0 ? ACHIEVE_COLOR.medalDone
            : ACHIEVE_COLOR.medalPending,
      }));
      medal = {
        level: store.curMedalLevel,
        lbCount: popularity != null ? String(popularity) : null,
        // 无行时 lbCurItem 旧代码不碰 (null), lbNextItem 置 ""
        lbCurItem: curView ? curView.name : null,
        lbNextItem: nextView ? nextView.name : "",
        curItem: itemBaseAssign(curView),
        nextItem: itemBaseAssign(nextView),
        curAttrib, nextAttrib, txtMaxLev,
        attribUnfed: !medalAttribFor,
        needItems, upConditions,
      };
    }
  }

  return {
    title: ACHIEVE_TEXT.title,
    tabIndex, tabs, pages, selectedPageIndex: selIdx,
    selectedPageId, loaded, stalePage,
    achieveItems, missingConf,
    medal, medalLoaded: !!store?.medalLoaded, medalConfMissing,
  };
}

// 给 buildDrawList 的 listItemsFor: 按列表 id 返回项
// 数据; 勋章属性列表未注入 medalAttribFor 时返回
// null 不展开 (同旧未喂状态), 其余列表恒喂 (空数组
// 表示已喂无项, 与无数据 null 区分)。
export function achievementListItemsFor(data) {
  const byId = {
    tabBar: data.tabs,
    optTab: data.pages,
    listAchieve: data.achieveItems,
    gCurList: data.medal?.curAttrib ?? null,
    gNextList: data.medal?.nextAttrib ?? null,
    gUpList: data.medal ? data.medal.upConditions : null,
    gUpNeedList: data.medal ? data.medal.needItems : null,
  };
  const skinOf = {
    gCurList: "MedalAttrItemCurSkin",
    gNextList: "MedalAttrItemNextSkin",
  };
  return (info) => {
    if (!(info.id in byId) || byId[info.id] === null) return null;
    return byId[info.id].map((d) => (skinOf[info.id]
      ? { data: d, skinName: skinOf[info.id] } : { data: d }));
  };
}

// 父路径: 清单路径段以 / 分隔, 项皮肤展开段带
// @类名 (item[0]@Skin/Group#gp 的父是 item[0])。
function parentPathOf(path, byPath) {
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
}

// 把数据赋值到绘制清单 (原地改 label/image/visible/
// button 并加 runtimeData 标注), 最后按父链重算
// effectiveVisible (gp_0/gp_1 切换、redDot 点亮需要
// 能把 effectiveVisible 打开, 不能只关)。返回统计。
export function applyAchievementSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    tabItems: 0, pageItems: 0, achieveItems: 0,
    curAttribItems: 0, nextAttribItems: 0,
    upItems: 0, needItems: 0, redDots: 0,
    sourceHit: 0, sourceMissing: 0, hostMissing: [],
    gpVisible: null, titleAssigned: false,
  };
  const byPath = new Map(list.items.map((i) => [i.path, i]));
  const setLabel = (item, text, extra = {}) => {
    if (text == null) return;
    if (item.label) item.label = { ...item.label, text };
    item.runtimeData = { ...(item.runtimeData ?? {}), text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    item.visible = visible;
    item.runtimeData = { ...(item.runtimeData ?? {}), visible, ...extra };
  };
  const setImage = (item, source, visible) => {
    if (source == null) return;
    if (resIndex) {
      const resolved = resolveSource(resIndex, source);
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
      if (resolved) stats.sourceHit++;
      else if (source !== "") stats.sourceMissing++;
    } else {
      item.image = { source, resolved: null, missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = { ...(item.runtimeData ?? {}), source };
    if (visible !== undefined) setVisible(item, visible);
  };
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id && i.path.startsWith(`${host.path}@`)) ?? null;
  const byId = (id) => list.items.find((i) => i.id === id) ?? null;

  // gp_0/gp_1 显隐 (旧 setShowContent)
  for (const idx of [0, 1]) {
    const gp = byId(`gp_${idx}`);
    if (!gp) { stats.hostMissing.push(`gp_${idx}`); continue; }
    setVisible(gp, data.tabIndex === idx);
    if (data.tabIndex === idx) stats.gpVisible = idx;
  }
  // initUI 标题 dragDropUI.setTitle(language_System50):
  // txt_name 存在才赋值 (旧守卫), 缺宿主/缺节点显形
  const frame = byId("dragDropUI");
  if (!frame) stats.hostMissing.push("dragDropUI");
  else {
    frame.runtimeData = { ...(frame.runtimeData ?? {}),
      title: data.title ?? ACHIEVE_TEXT.title };
    const txtName = childOf(frame, "txt_name");
    if (!txtName) stats.hostMissing.push("txt_name");
    else {
      setLabel(txtName, data.title ?? ACHIEVE_TEXT.title);
      stats.titleAssigned = true;
    }
  }
  // initUI 静态文案
  setLabel(byId("txtMyCount") ?? {}, ACHIEVE_TEXT.popularity);
  setLabel(byId("txtCurAtt") ?? {}, ACHIEVE_TEXT.curAtt);
  setLabel(byId("txtNextAtt") ?? {}, ACHIEVE_TEXT.nextAtt);

  // 勋章区标量 + ItemBase
  if (data.medal) {
    const m = data.medal;
    if (m.lbCount != null) setLabel(byId("lbCount") ?? {}, m.lbCount);
    if (m.lbCurItem != null) {
      setLabel(byId("lbCurItem") ?? {}, m.lbCurItem);
    }
    setLabel(byId("lbNextItem") ?? {}, m.lbNextItem);
    if (m.txtMaxLev != null) {
      setLabel(byId("txt_max_lev") ?? {}, m.txtMaxLev);
    }
    for (const [hostId, assign] of [["curItem", m.curItem],
                                    ["nextItem", m.nextItem]]) {
      const host = byId(hostId);
      if (!host) { stats.hostMissing.push(hostId); continue; }
      host.runtimeData = { itemData: assign.data };
      const bg = childOf(host, "itemBg");
      const icon = childOf(host, "itemIcon");
      const count = childOf(host, "itemCount");
      const nuBg = childOf(host, "imgNuBg");
      const best = childOf(host, "bestEquip");
      const star = childOf(host, "starLabel");
      if (bg) setImage(bg, assign.itemBgSource);
      if (icon) setImage(icon, assign.itemIconSource);
      if (count) setLabel(count, assign.itemCountText);
      if (nuBg) setImage(nuBg, assign.imgNuBgSource,
        assign.imgNuBgVisible);
      if (best) setVisible(best, assign.bestEquipVisible);
      if (star) setVisible(star, assign.starLabelVisible);
    }
  }

  // 展开项子树赋值
  const renderers = list.items.filter((i) => i.tag === "ItemRenderer");
  for (const r of renderers) {
    const m = r.path.match(
      /(?:TabBar|List)#(tabBar|optTab|listAchieve|gCurList|gNextList|gUpList|gUpNeedList)\/item\[\d+\]$/);
    if (!m || !r.data) continue;
    const d = r.data;
    const child = (id) => childOf(r, id);
    if (m[1] === "tabBar") {
      stats.tabItems++;
      r.runtimeData = { selected: d.selected };
      const barText = child("barText");
      if (barText) setLabel(barText, d.text);
      const redDot = child("redDot");
      if (redDot) setVisible(redDot, false);
    } else if (m[1] === "optTab") {
      stats.pageItems++;
      r.runtimeData = { selected: d.selected, pageId: d.id };
      const label = child("labelDisplay");
      if (label) setLabel(label, d.page);
      const redDot = child("redDot");
      if (redDot) {
        const on = d.red === 1;
        if (on) stats.redDots++;
        setVisible(redDot, on,
          on ? { redDot: 1, imgSource: "common_hongdian" }
             : { redDot: 0 });
      }
    } else if (m[1] === "listAchieve") {
      stats.achieveItems++;
      const lbTitle = child("lbTitle");
      const lbTarget = child("lbTarget");
      const protxt = child("protxt");
      const lbProgress = child("lbProgress");
      const btnGet = child("btnGet");
      const reachedIcon = child("reachedIcon");
      const state0 = child("state_0");
      const state1 = child("state_1");
      if (lbTitle) setLabel(lbTitle, d.title);
      if (lbTarget) setLabel(lbTarget, d.target);
      if (protxt) setLabel(protxt, d.proText);
      if (lbProgress) {
        setLabel(lbProgress, d.progressText,
          { textColor: hex(d.progressColor) });
        if (lbProgress.label) {
          lbProgress.label = { ...lbProgress.label,
            textColor: hex(d.progressColor) };
        }
      }
      if (btnGet) {
        setVisible(btnGet, d.btnGetVisible);
        btnGet.runtimeData = { ...btnGet.runtimeData,
          enabled: d.btnGetEnabled };
        if (d.btnGetLabel != null && btnGet.button) {
          btnGet.button = { ...btnGet.button, label: d.btnGetLabel };
        }
      }
      if (reachedIcon) setVisible(reachedIcon, d.reachedIconVisible);
      if (state0) setVisible(state0, d.state0Visible);
      if (state1) setVisible(state1, d.state1Visible);
    } else if (m[1] === "gCurList" || m[1] === "gNextList") {
      if (m[1] === "gCurList") stats.curAttribItems++;
      else stats.nextAttribItems++;
      setVisible(r, d.text != null);
      const label = child(m[1] === "gCurList" ? "txt_cur" : "txt_next");
      if (label) setLabel(label, d.text);
    } else if (m[1] === "gUpList") {
      stats.upItems++;
      setVisible(r, true); // data 非空 (旧 visible=null!=data)
      const lbGift = child("lbGift");
      if (lbGift) {
        setLabel(lbGift, d.content,
          d.textColor != null ? { textColor: hex(d.textColor) } : {});
        if (d.textColor != null && lbGift.label) {
          lbGift.label = { ...lbGift.label,
            textColor: hex(d.textColor) };
        }
      }
    } else if (m[1] === "gUpNeedList") {
      stats.needItems++;
      const lbGift = child("lbGift");
      if (lbGift) setLabel(lbGift, d.lbGift);
    }
  }

  // Button label -> labelDisplay (eui Button label setter;
  // 只碰本视图已知按钮, 不动 UIViewFrame 关闭钮等)
  const BUTTON_IDS = new Set(
    ["btnGet", "btnShow", "btnUp", "shopBtn", "btnConfim"]);
  for (const item of list.items) {
    if (item.tag !== "Button" || !BUTTON_IDS.has(item.id)
        || item.button?.label == null) continue;
    const display = childOf(item, "labelDisplay");
    if (display) setLabel(display, item.button.label);
  }

  // 按父链重算 effectiveVisible (清单为 DFS 序, 父在前)
  for (const item of list.items) {
    const parentPath = parentPathOf(item.path, byPath);
    const parent = parentPath ? byPath.get(parentPath) : null;
    item.effectiveVisible = (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}

// 覆盖层重建签名 (切片 500ms 比对, 变了才重建): 只含影响
// 绘制的数据面 (页签/页/成就项状态进度/勋章), 配置未到与
// 未加载也进签名, 配置包到达后自动重建补赋值。
export function achievementSkinSignature(data) {
  if (!data) return "none";
  return JSON.stringify({
    title: data.title ?? null,
    tab: data.tabIndex, page: data.selectedPageId,
    loaded: data.loaded, stale: data.stalePage,
    pages: data.pages.map((p) => [p.id, p.red]),
    items: data.achieveItems.map((i) => [i.id, i.nSate,
      i.progressText, i.title]),
    medal: data.medal ? [data.medal.level, data.medal.lbCount,
      data.medal.lbCurItem, data.medal.lbNextItem,
      data.medal.needItems.map((n) => n.lbGift),
      data.medal.upConditions.map((c) => [c.content, c.state])]
      : null,
    medalLoaded: data.medalLoaded,
    medalConfMissing: data.medalConfMissing,
  });
}

// 奖励弹窗数据 (旧 AchievementDetailedView.open(id)):
// pageIndex 是当前页 (AchievementMgr.pageIndex), 只查
// AchieveConfig[pageIndex][achieveId] 不跨页。
export function achievementDetailSkinData({
  tables = null, pageIndex = null, achieveId = null,
} = {}) {
  const conf = pageIndex != null && achieveId != null
    ? tables?.achieveRow(pageIndex, achieveId) ?? null : null;
  let missingAwardNames = 0;
  const awardItems = conf
    ? (Array.isArray(conf.award) ? conf.award : []).map((row) => {
      const hit = row.type === 0
        ? tables.itemView(row.id)
        : tables.numericalIcon(row.type);
      if (!hit) missingAwardNames++;
      return { type: row.type, id: row.id, count: row.count,
        lbGift: hit ? `${hit.name}*${row.count}` : null,
        missing: !hit };
    })
    : null; // 缺配置行 listGift 不喂 (null 与空数组区分)
  return {
    pageIndex, achieveId,
    title: ACHIEVE_TEXT.detailTitle,
    txtGift: ACHIEVE_TEXT.gift,
    lbDetail: conf ? conf.achievement ?? null : null,
    awardItems, missingConf: !conf, missingAwardNames,
  };
}

// 给 buildDrawList 的 listItemsFor: 只喂 listGift。
export function achievementDetailListItemsFor(data) {
  return (info) => info.id === "listGift"
    && data?.awardItems !== null && data?.awardItems !== undefined
    ? data.awardItems.map((d) => ({ data: d })) : null;
}

// 把奖励弹窗数据赋值到绘制清单 (原地改 label 并加
// runtimeData 标注)。返回统计。
export function applyAchievementDetailSkinData(list, data) {
  const stats = { giftItems: 0, missingNames: 0, hostMissing: [] };
  const byId = (id) => list.items.find((i) => i.id === id) ?? null;
  // 子节点: skinName 展开为 host@类名/..., 内联皮肤
  // (btnConfim) 为 host/skinName[0]/Skin[0]/..., 两形都收
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id && (i.path.startsWith(`${host.path}@`)
      || i.path.startsWith(`${host.path}/`))) ?? null;
  const setLabel = (item, text) => {
    if (!item || text == null) return;
    if (item.label) item.label = { ...item.label, text };
    item.runtimeData = { ...(item.runtimeData ?? {}), text };
  };
  for (const id of ["lbDetail", "txtGift", "dragDropUI", "btnConfim"]) {
    if (!byId(id)) stats.hostMissing.push(id);
  }
  setLabel(byId("txtGift"), data.txtGift);
  setLabel(byId("lbDetail"), data.lbDetail);
  // dragDropUI.setTitle: txt_name 存在才赋值 (旧守卫)
  const frame = byId("dragDropUI");
  if (frame) {
    frame.runtimeData = { ...(frame.runtimeData ?? {}),
      title: data.title };
    setLabel(childOf(frame, "txt_name"), data.title);
  }
  for (const r of list.items.filter((i) => i.tag === "ItemRenderer")) {
    if (!/List#listGift\/item\[\d+\]$/.test(r.path) || !r.data) continue;
    stats.giftItems++;
    if (r.data.missing) stats.missingNames++;
    setLabel(childOf(r, "lbGift"), r.data.lbGift);
  }
  // Button label -> labelDisplay (eui Button label setter)
  const btn = byId("btnConfim");
  if (btn?.button?.label != null) {
    setLabel(childOf(btn, "labelDisplay"), btn.button.label);
  }
  return stats;
}

// 奖励弹窗覆盖层重建签名 (切片 500ms 比对)。
export function achievementDetailSkinSignature(data) {
  if (!data) return "none";
  return JSON.stringify({
    page: data.pageIndex, id: data.achieveId,
    missingConf: data.missingConf, lbDetail: data.lbDetail,
    award: data.awardItems?.map((a) => a.lbGift) ?? null,
  });
}
