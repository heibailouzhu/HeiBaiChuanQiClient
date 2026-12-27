// 背包面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第二十二步, 系统面板第六个, 仿
// guild_skin_data.mjs 范式): 把 BagStore (+StdItems
// 配置/货币/职业/已穿戴) 按旧 view 赋值规则喂给
// buildDrawList 的 listItemsFor (页签 TabBar), 并对
// 页内子树做字段赋值; 格子旧为代码创建的
// BbgItemGrid (皮肤只有 equipBg/equipLab/equipStar/
// itemEffGrp 四个空 Group), 本层在 apply 时按旧
// 子节点顺序合成绘制项插入 equipList 子树之后。
// 规则核旧 main.min.js 原文件 BagView/BbgItemGrid/
// ThgMu(BagMgr).getBagTwoArr/getLineXY/
// createBagData/getBagTypeItemNum/RedDotControl.
// setRedImg/CommonUtils.zhuanhuan/ClwSVR.
// getMoneyColor/UIViewFrame.setTitle:
// - BagView.initUI: dragDropUI.setTitle(
//   language_System0「背包」) -- setTitle 只赋
//   txt_name.text 不切 visible, ViewBgWin2Skin 的
//   txt_name 皮肤 visible=false, 标题实际不显
//   (背景图自带题字), 本层照旧只赋值不打开。
//   RuleTipsButton 皮肤 ruleId=1 默认可见旧不碰。
// - open: tab.dataProvider=[language_System38
//   「药品」,39「装备」,40「材料」] (注意 0 页签
//   叫药品不是道具), 缺省 selectedIndex=1
//   (入参/lastIndex 均无时 n=1, 入参 0 为假值
//   走 lastIndex 旧怪癖), Btn3Skin labelDisplay
//   text={data} 绑定赋值字符串, 选中 down 态
//   (bagbtn_2) draw list 未切换 (同 team 层已知
//   缺口, runtimeData.selected 显形)。
//   withdrawIcon.visible=Main.withdraw.ratio 真值
//   (来源未核, withdrawVisible 参数传入, null
//   时不赋值保持皮肤默认显并显形)。
// - setBagData(tab): sildGrp.visible=tab!=0,
//   equipMaxHight 恒 1188, silding.maximum=1188、
//   value=1188、scrollV=0 (滑杆 value/maximum 只
//   runtimeData 显形, thumb 渲染未核);
//   updateBagItemGrid: curCapacity.text=
//   used+"/"+(tab==0?gridNum:gridNum-10)
//   (装备/材料容量扣 10, getBagTypeItemNum 同
//   口径), used=_bagItem[tab].length 件数。
// - 格子: createBagData _itemInfo[tab] 长=
//   gridNumArr[tab], 物品按下标填、不足补空
//   userItem (wItemId 空), 超 gridNum 的物品不进
//   格子 (curCapacity 仍计数); getBagTwoArr 每行
//   8 格, getLineXY 行 y 步距 62.5, addBagItem
//   列 x 步距 62.5; setBagDataVis 只建可视行:
//   scrollV=0 时行 0..ceil(372/60)-1 共 7 行
//   (56 格), 其余行滚动时才建 -- 本层只合成
//   前 7 行, totalCells/visibleCells 显形差额。
//   BbgItemGrid 子节点: equipBg 内 imgBg/imgicon/
//   imgNuBg/imgLock(quality_lock)/imgSelectIcon/
//   imgAscension/bestEquip/redPoint, equipLab 内
//   lab (size16/宽50/右对齐/白 0xe5ddcf? 旧
//   WHITE_COLOR, x+5/y+42), equipStar 内
//   starLabel BitmapLabel (font num_8_fnt/宽50/
//   右对齐/letterSpacing-3, x+5/y+38; 本层以
//   Label 近似渲染并 runtimeData 标注位图字体,
//   字号未核取 16), itemEffGrp 内 effGrp (x+30/
//   y+30, MovieClip 特效不渲染只显形);
//   redPoint x+43/y+2。图片无显式宽高按自然
//   尺寸 (矩形先置 60x60 占位, 赋值重测按
//   intrinsic 改)。
// - BbgItemGrid.dataChange (先 cleanImg+setVis
//   (true), 再 dataChange): 空格 imgBg=quality_0、
//   其余 source 空串、lab 空、star/lock 隐,
//   imgSelect/imgAscension visible=true 但 source
//   空串 (setVis 怪癖照旧); 有物品查 StdItems,
//   缺行只赋 star 其余保持 cleanImg 态并计数
//   missingConf; 有行: imgBg=quality_<showQuality>
//   (缺省 0), imgicon=icon+"", lab=btCount>1?
//   btCount:"" (不折万), star wStar>0 显 "+N",
//   topLine 非空 bestEquip=quality_jipin 显,
//   iseffect 时 imgNuBg=yan_<iseffect> 显,
//   imgLock 显=openDaylimit 且 sectionOpenDay
//   <=openDaylimit (开服天数参数未喂时不赋值
//   保持隐并 lockUnknown 计数), itemEff 时
//   effGrp 显+播 eff_zb<itemEff> (只显形);
//   格红点: forcetips>0 时 Redpointlimit 有则
//   isRedDot(limit) 定显隐、无则显, source=
//   forcetips==1?redPoint:orangePoint; UseLimit
//   时 surplusUseCount[id]>0 覆盖为 redPoint 显
//   (不满足时不关 forcetips 红点, 旧代码照旧);
//   isRedDot 条件求值 (MPDpiB 多货币/物品计数)
//   未核, redDotFor 回调传入, 缺回调时该格红点
//   不赋值保持隐并 redUnknown 计数不冒充。
//   升箭头 imgAscension: q=packageType==1 且
//   (suggVocation 空/0 或 ==job) 时, 该部位
//   (type-1) 无已穿戴或已穿戴 series 空 ->
//   quality_sheng 显; 有已穿戴需比 itemScore
//   (公式未核) -> 不赋值并 ascensionUnknown
//   计数; job 未喂且 suggVocation 非空时 q
//   不可定同样计数。回收勾选 imgSelectIcon 需
//   SetUpView 打开态+回收选择+itemScore 比较,
//   未核不赋值 (source 空串) 只显形。
// - updateBagRed 页签红点 redPoint0..2: 每页签
//   扫物品 (itemRed 初始 0 派生, 旧为状态字段
//   跨更新保留, 本层每次从 0 派生并注明):
//   Redpointlimit 且 isRedDot 且 forcetips 1/2
//   -> itemRed=forcetips; 否则 UseLimit ->
//   itemRed=surplus>0?1:0; forcetips 无 limit
//   不点页签红点 (与格红点不同, 旧怪癖);
//   i 取扫到的正 itemRed, 遇 1 即 break (红
//   优先), visible=i>0, setRedImg: 1=
//   common_hongdian/2=common_chengdian
//   (RedDotControl 皮肤 img 子节点不在 EXML
//   展开内, 本层 visible+runtimeData.redImg
//   显形, 有 img 子节点时一并赋值)。
// - changeMoney: goldNum=千分位 zhuanhuan
//   (getNotBindCoin) 色 0xe5ddcf, bindGoldNum
//   同色 (getBindCoin), yuanbaoNum
//   (getNotBindYuanBao)/yinliangNum
//   (getBindYuanBao) 色 getMoneyColor 分档
//   (<=500 白/<=2000 绿 0x28ee01/<=5000 蓝
//   0x0066ff/<=20000 粉 0xff1ac2/<=99999 橙
//   0xff7700/其余红 0xe50000, 负数落红档旧
//   公式照旧); textFlow 富文本本层纯文本+首色
//   (同 guild 层口径); 无 propSet 时四处 "0"
//   (money 参数 null 即此分支)。货币标签
//   金币/元宝/绑金/银两与 [转换]/[提现] 为
//   皮肤文案旧不赋值。moneyGrp/function 皮肤
//   visible=false 旧从不打开 (function 点击
//   空分支), 本层照旧保持隐。
// - setBagMaxMc: 装备页签剩余 getBagTypeItemNum
//   (1)=gridNum-used-10<=0 时 effGrp 播
//   eff_xsyd1 特效 3 秒 (MovieClip 不渲染,
//   maxMcVisible 显形)。
// - 按钮 label 皮肤值经 labelDisplay 传播
//   (arrange「整  理」/function「回 收」;
//   wareHouseBtn/recoveryBtn/recoveryBtn2
//   label 空串, up/downBtn BagUpSkin 无
//   labelDisplay 旧不渲染)。
// 副作用不复刻 (交互层): 旧 open/切页签、整理
// send_8_7、双击使用、拖拽、仓库/回收/转换/
// 提现打开、滑杆滚动、UseLimit 格 send_8_13
// 查询; 本层纯赋值按 Store 现状呈现, 不改
// Store 不发包。选中态旧无格子选中框 (点击
// 弹 tips), 本层不造选中态。
// 未核/不赋值: TabBar 选中 down 态、滑杆
// thumb、MovieClip 特效 (itemEff/eff_xsyd1)、
// itemScore 升箭头比较、回收勾选、isRedDot
// 条件求值、withdraw ratio 来源、starLabel
// 位图字体字号、Scroller 滚动后行。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数显形。
import { resolveSource } from "./exml.mjs";

export const BAG_TEXT = {
  title: "背包", // language_System0
  tabs: ["药品", "装备", "材料"], // System38/39/40
};
export const BAG_GRID = {
  columns: 8, pitch: 62.5, cell: 60,
  viewportHeight: 372, visibleRows: 7, // ceil(372/60)
  equipMaxHeight: 1188,
};
const MONEY_COLOR = "0xe5ddcf";

// CommonUtils.zhuanhuan: 首个数字串千分位
export function bagMoneyText(n) {
  return String(n).replace(/\d+/, (m) =>
    m.replace(/(\d)(?=(\d{3})+$)/g, "$1,"));
}
// ClwSVR.getMoneyColor 分档 (负数落红档照旧)
export function bagMoneyColor(n) {
  const i = +n;
  return i >= 0 && i <= 500 ? "0xe5ddcf"
    : i > 500 && i <= 2000 ? "0x28ee01"
    : i > 2000 && i <= 5000 ? "0x0066ff"
    : i > 5000 && i <= 20000 ? "0xff1ac2"
    : i > 20000 && i <= 99999 ? "0xff7700"
    : "0xe50000";
}

// 单格赋值派生 (旧 cleanImg+setVis(true)+
// dataChange 合并结果)
function cellFor(item, index, ctx) {
  const row = Math.floor(index / BAG_GRID.columns);
  const col = index % BAG_GRID.columns;
  const base = {
    kind: "bagcell", index, row, col,
    x: col * BAG_GRID.pitch, y: row * BAG_GRID.pitch,
    empty: !item?.wItemId,
    wItemId: item?.wItemId ?? null,
    series: item?.series ?? null,
    bgSource: "quality_0", iconSource: "",
    nuBgSource: "", nuBgVisible: false,
    lockSource: "quality_lock", lockVisible: false,
    selectSource: "", selectVisible: true,
    ascensionSource: "", ascensionVisible: true,
    bestSource: "", bestVisible: false,
    redSource: "redPoint", redVisible: false,
    countText: "", starText: "", starVisible: false,
    effVisible: false, effName: null,
    missingConf: false, redUnknown: false,
    lockUnknown: false, ascensionUnknown: false,
  };
  if (base.empty) return base;
  base.starVisible = (item.wStar ?? 0) > 0;
  base.starText = base.starVisible ? `+${item.wStar}` : "";
  const view = ctx.tables?.itemView(item.wItemId) ?? null;
  if (!view) { base.missingConf = true; return base; }
  base.bgSource = view.qualityBg;
  base.iconSource = view.iconName;
  base.countText = item.btCount > 1 ? `${item.btCount}` : "";
  if (item.topLine) {
    base.bestSource = "quality_jipin";
    base.bestVisible = true;
  }
  if (view.iseffect) {
    base.nuBgSource = `yan_${view.iseffect}`;
    base.nuBgVisible = true;
  }
  if (view.openDayLimit) {
    if (ctx.sectionOpenDay == null) base.lockUnknown = true;
    else base.lockVisible =
      ctx.sectionOpenDay <= view.openDayLimit;
  }
  if (view.itemEff) {
    base.effVisible = true;
    base.effName = `eff_zb${view.itemEff}`;
  }
  // 格红点 forcetips / UseLimit
  if (view.forcetips > 0) {
    base.redSource = view.forcetips === 1
      ? "redPoint" : "orangePoint";
    if (view.redpointLimit) {
      const hit = ctx.redDotFor?.(view.redpointLimit);
      if (hit == null) base.redUnknown = true;
      else base.redVisible = !!hit;
    } else base.redVisible = true;
  }
  if (view.useLimit
      && (ctx.surplusUse?.get(view.id) ?? 0) > 0) {
    base.redSource = "redPoint";
    base.redVisible = true;
    base.redUnknown = false;
  }
  // 升箭头 (itemScore 比较未核)
  const sugg = view.suggVocation;
  if (view.packageType === 1) {
    if (sugg && ctx.job == null) {
      base.ascensionUnknown = true;
    } else if (!sugg || sugg === ctx.job) {
      const equipped = ctx.equippedByPos
        ? ctx.equippedByPos((view.type ?? 0) - 1) : null;
      if (!equipped?.series) {
        base.ascensionSource = "quality_sheng";
      } else base.ascensionUnknown = true;
    }
  }
  return base;
}

// 页签红点派生 (updateBagRed, itemRed 从 0 派生)
function tabRedFor(items, ctx) {
  let value = 0, unknown = 0;
  for (const item of items) {
    if (!item?.wItemId) continue;
    const view = ctx.tables?.itemView(item.wItemId) ?? null;
    if (!view) continue;
    let itemRed = 0;
    if (view.redpointLimit && (view.forcetips === 1
        || view.forcetips === 2)) {
      const hit = ctx.redDotFor?.(view.redpointLimit);
      if (hit == null) unknown++;
      else if (hit) itemRed = view.forcetips;
      else if (view.useLimit) {
        itemRed = (ctx.surplusUse?.get(view.id) ?? 0) > 0
          ? 1 : 0;
      }
    } else if (view.useLimit) {
      itemRed = (ctx.surplusUse?.get(view.id) ?? 0) > 0
        ? 1 : 0;
    }
    if (itemRed > 0) value = itemRed;
    if (value === 1) break;
  }
  return { value, visible: value > 0,
    redImg: value === 1 ? "common_hongdian"
      : value === 2 ? "common_chengdian" : null,
    unknown };
}

// store: BagStore 形; tables: ConfigTables 形
// (itemView); tabIndex 缺省 1 (旧 open 缺省);
// money: {notBindCoin,bindCoin,notBindYuanBao,
// bindYuanBao} 或 null (无 propSet 分支);
// job/sectionOpenDay/withdrawVisible 未喂为
// null 显形; equippedByPos(pos)->已穿戴或 null;
// redDotFor(limit)->bool 或 null (未核)。
export function bagSkinData({
  store = null, tables = null, tabIndex = 1,
  money = null, job = null, sectionOpenDay = null,
  withdrawVisible = null, equippedByPos = null,
  redDotFor = null,
} = {}) {
  const tab = BAG_TEXT.tabs[tabIndex] ? tabIndex : 1;
  const tabsItems = [0, 1, 2].map(
    (i) => store?.tabs?.[i] ?? []);
  const gridNums = [0, 1, 2].map(
    (i) => store?.gridNums?.[i] ?? 0);
  const ctx = { tables, job, sectionOpenDay,
    equippedByPos, redDotFor,
    surplusUse: store?.surplusUse ?? null };
  const totalCells = gridNums[tab];
  const visibleCells = Math.min(totalCells,
    BAG_GRID.visibleRows * BAG_GRID.columns);
  const cells = Array.from({ length: visibleCells },
    (_, i) => cellFor(tabsItems[tab][i] ?? null, i, ctx));
  const used = tabsItems[tab].length;
  const capacity = tab === 0 ? gridNums[tab]
    : gridNums[tab] - 10;
  const moneyLabels = money ? [
    { id: "goldNum", text: bagMoneyText(money.notBindCoin),
      color: MONEY_COLOR },
    { id: "bindGoldNum", text: bagMoneyText(money.bindCoin),
      color: MONEY_COLOR },
    { id: "yuanbaoNum",
      text: bagMoneyText(money.notBindYuanBao),
      color: bagMoneyColor(money.notBindYuanBao) },
    { id: "yinliangNum",
      text: bagMoneyText(money.bindYuanBao),
      color: bagMoneyColor(money.bindYuanBao) },
  ] : ["goldNum", "bindGoldNum", "yuanbaoNum",
    "yinliangNum"].map((id) => ({ id, text: "0",
      color: null }));
  return {
    title: BAG_TEXT.title,
    loaded: !!store?.loaded,
    tabIndex: tab,
    tabs: BAG_TEXT.tabs.map((name, i) => ({
      kind: "tab", index: i, name, selected: i === tab })),
    counts: tabsItems.map((l) => l.length),
    gridNums,
    used, capacity,
    capacityText: `${used}/${capacity}`,
    cells, totalCells, visibleCells,
    overflowItems: Math.max(0, used - totalCells),
    tabReds: tabsItems.map((items) => tabRedFor(items, ctx)),
    moneyLabels, moneyAssigned: !!money,
    sildVisible: tab !== 0,
    sildMaximum: BAG_GRID.equipMaxHeight,
    sildValue: BAG_GRID.equipMaxHeight,
    withdrawVisible,
    // setBagMaxMc: 装备页签剩余 <=0 播特效
    maxMcVisible: gridNums[1] - tabsItems[1].length
      - 10 <= 0 && !!store?.loaded,
    ruleId: 1,
    missingConf: cells.filter((c) => c.missingConf).length,
    redUnknown: cells.filter((c) => c.redUnknown).length,
    lockUnknown: cells.filter((c) => c.lockUnknown).length,
    ascensionUnknown: cells.filter(
      (c) => c.ascensionUnknown).length,
    effCells: cells.filter((c) => c.effVisible).length,
  };
}

// 给 buildDrawList 的 listItemsFor: TabBar#tab 喂
// 三页签字符串 (旧 dataProvider 字符串数组);
// 格子非 List, 由 apply 合成。
export function bagListItemsFor(data) {
  return (info) => {
    if (info.tag === "TabBar"
        && (info.attrs?.id === "tab"
          || info.itemRendererSkinName === "Btn3Skin")) {
      return (data?.tabs ?? []).map((d) => ({ data: d }));
    }
    return null;
  };
}

const BUTTON_IDS = new Set(["arrange", "function",
  "wareHouseBtn", "recoveryBtn", "recoveryBtn2"]);

// 把数据赋值到绘制清单 (原地改 label/image/visible
// 并加 runtimeData 标注, 格子合成项插入 equipList
// 子树之后), 最后按父链重算 effectiveVisible。
// 重复 apply 同一清单会重复合成格子, 调用方每轮
// buildDrawList 后只 apply 一次 (同既有层口径)。
export function applyBagSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    tabItems: 0, bagCells: 0, cellImages: 0,
    missingConf: data.missingConf ?? 0,
    redUnknown: data.redUnknown ?? 0,
    lockUnknown: data.lockUnknown ?? 0,
    ascensionUnknown: data.ascensionUnknown ?? 0,
    effCells: data.effCells ?? 0,
    sourceHit: 0, sourceMissing: 0, hostMissing: [],
    titleAssigned: false, titleVisible: null,
    capacityText: data.capacityText,
    tabReds: data.tabReds.map((r) => r.value),
    sildVisible: data.sildVisible,
    maxMcVisible: data.maxMcVisible,
    withdrawAssigned: data.withdrawVisible != null,
  };
  const byId = (id) => list.items.find((i) => i.id === id) ?? null;
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id && (i.path.startsWith(`${host.path}@`)
      || i.path.startsWith(`${host.path}/`))) ?? null;
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label) item.label = { ...item.label, text };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item) return;
    item.visible = visible;
    item.runtimeData = { ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const imageOf = (source) => {
    if (resIndex) {
      const resolved = resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "") stats.sourceMissing++;
      return { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    }
    return { source, resolved: null, missing: null,
      sourceEmpty: source === "" };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    item.image = imageOf(source);
    item.runtimeData = { ...(item.runtimeData ?? {}), source };
  };

  // 标题 dragDropUI.setTitle (只赋值不切 visible)
  const frame = byId("dragDropUI");
  if (!frame) stats.hostMissing.push("dragDropUI");
  else {
    frame.runtimeData = { ...(frame.runtimeData ?? {}),
      title: data.title };
    const txtName = childOf(frame, "txt_name");
    if (!txtName) stats.hostMissing.push("dragDropUI/txt_name");
    else {
      setLabel(txtName, data.title);
      stats.titleAssigned = true;
      stats.titleVisible = txtName.visible;
    }
  }

  // 容量 / 货币 / 提现 / 滑杆组
  const capacity = byId("curCapacity");
  if (!capacity) stats.hostMissing.push("curCapacity");
  else setLabel(capacity, data.capacityText);
  for (const { id, text, color } of data.moneyLabels) {
    const node = byId(id);
    if (!node) { stats.hostMissing.push(id); continue; }
    setLabel(node, text, color ? { textColor: color } : {});
    if (node.label && color) {
      node.label = { ...node.label, textColor: color };
    }
  }
  if (data.withdrawVisible != null) {
    const withdraw = byId("withdrawIcon");
    if (!withdraw) stats.hostMissing.push("withdrawIcon");
    else setVisible(withdraw, !!data.withdrawVisible);
  }
  const sildGrp = byId("sildGrp");
  if (!sildGrp) stats.hostMissing.push("sildGrp");
  else setVisible(sildGrp, data.sildVisible, {
    sildMaximum: data.sildMaximum, sildValue: data.sildValue });
  const silding = byId("silding");
  if (silding) silding.runtimeData = {
    ...(silding.runtimeData ?? {}),
    maximum: data.sildMaximum, value: data.sildValue };
  // moneyGrp/function 旧从不打开, 保持隐
  for (const id of ["moneyGrp", "function"]) {
    const node = byId(id);
    if (node) setVisible(node, false);
  }
  const effGrp = byId("effGrp");
  if (effGrp) effGrp.runtimeData = {
    ...(effGrp.runtimeData ?? {}),
    maxMcVisible: data.maxMcVisible,
    maxMcEff: data.maxMcVisible ? "eff_xsyd1" : null };
  const rule = list.items.find(
    (i) => i.tag === "RuleTipsButton") ?? null;
  if (rule) rule.runtimeData = { ...(rule.runtimeData ?? {}),
    ruleId: data.ruleId };

  // 页签红点 redPoint0..2 (setRedImg 显形)
  data.tabReds.forEach((red, i) => {
    const node = byId(`redPoint${i}`);
    if (!node) { stats.hostMissing.push(`redPoint${i}`); return; }
    setVisible(node, red.visible,
      { redValue: red.value, redImg: red.redImg });
    const img = childOf(node, "img");
    if (img && red.redImg) setImage(img, red.redImg);
  });

  // 页签展开项: labelDisplay={data} 绑定赋值
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind !== "tab") continue;
    stats.tabItems++;
    r.runtimeData = { ...(r.runtimeData ?? {}),
      selected: d.selected, tabName: d.name };
    const display = childOf(r, "labelDisplay");
    if (!display) { stats.hostMissing.push("tab/labelDisplay"); continue; }
    display.bindings = [];
    setLabel(display, d.name);
  }

  // 格子合成: 旧 BbgItemGrid 代码创建子节点,
  // 顺序 equipBg 组 -> lab -> star -> eff
  const hosts = {};
  for (const id of ["equipList", "equipBg", "equipLab",
      "equipStar", "itemEffGrp"]) {
    hosts[id] = byId(id);
    if (!hosts[id]) stats.hostMissing.push(id);
  }
  if (hosts.equipBg && hosts.equipLab && hosts.equipStar
      && hosts.itemEffGrp) {
    const synth = [];
    const mkImage = (host, cell, field, source, visible,
        dx = 0, dy = 0, w = BAG_GRID.cell,
        h = BAG_GRID.cell) => {
      stats.cellImages++;
      return {
        path: `${host.path}/BbgItemGrid[${cell.index}]/${field}`,
        id: field, ns: host.ns, tag: "Image",
        depth: host.depth + 1,
        rect: { x: host.rect.x + cell.x + dx,
          y: host.rect.y + cell.y + dy, width: w, height: h },
        visible, effectiveVisible: visible
          && host.effectiveVisible,
        sizeKnown: false, layoutPlaced: false, measured: null,
        renderable: true, attrs: {}, stateAttrs: {},
        bindings: [], clip: host.clip ?? null,
        transform: { scaleX: null, scaleY: null,
          rotation: null, alpha: null },
        image: imageOf(source),
        runtimeData: { source, cellIndex: cell.index,
          wItemId: cell.wItemId, synthetic: "BbgItemGrid" },
      };
    };
    const mkLabel = (host, cell, field, text, visible,
        dx, dy, extra) => ({
      path: `${host.path}/BbgItemGrid[${cell.index}]/${field}`,
      id: field, ns: host.ns, tag: "Label",
      depth: host.depth + 1,
      rect: { x: host.rect.x + cell.x + dx,
        y: host.rect.y + cell.y + dy, width: 50, height: 16 },
      visible, effectiveVisible: visible
        && host.effectiveVisible,
      sizeKnown: false, layoutPlaced: false, measured: null,
      renderable: true, attrs: { width: "50" },
      stateAttrs: {}, bindings: [], clip: host.clip ?? null,
      transform: { scaleX: null, scaleY: null,
        rotation: null, alpha: null },
      label: { text, size: 16, textColor: "0xe5ddcf",
        stroke: 1, strokeColor: "0x000000",
        fontFamily: "Microsoft YaHei", textAlign: "right",
        verticalAlign: null, bold: false, italic: false,
        lineSpacing: 0, wordWrap: false, measured: null },
      runtimeData: { text, cellIndex: cell.index,
        wItemId: cell.wItemId, synthetic: "BbgItemGrid",
        ...extra },
    });
    for (const cell of data.cells) {
      stats.bagCells++;
      const host = hosts.equipBg;
      synth.push(
        mkImage(host, cell, "imgBg", cell.bgSource, true),
        mkImage(host, cell, "imgicon", cell.iconSource, true),
        mkImage(host, cell, "imgNuBg", cell.nuBgSource,
          cell.nuBgVisible),
        mkImage(host, cell, "imgLock", cell.lockSource,
          cell.lockVisible),
        mkImage(host, cell, "imgSelectIcon",
          cell.selectSource, cell.selectVisible),
        mkImage(host, cell, "imgAscension",
          cell.ascensionSource, cell.ascensionVisible),
        mkImage(host, cell, "bestEquip", cell.bestSource,
          cell.bestVisible),
        mkImage(host, cell, "redPoint", cell.redSource,
          cell.redVisible, 43, 2, 20, 20),
      );
    }
    for (const cell of data.cells) {
      synth.push(mkLabel(hosts.equipLab, cell, "lab",
        cell.countText, true, 5, 42, {}));
    }
    for (const cell of data.cells) {
      synth.push(mkLabel(hosts.equipStar, cell, "starLabel",
        cell.starText, cell.starVisible, 5, 38,
        { bitmapFont: "num_8_fnt", letterSpacing: -3 }));
    }
    for (const cell of data.cells) {
      if (!cell.effVisible) continue;
      const host = hosts.itemEffGrp;
      synth.push({
        path: `${host.path}/BbgItemGrid[${cell.index}]/effGrp`,
        id: "effGrp", ns: host.ns, tag: "Group",
        depth: host.depth + 1,
        rect: { x: host.rect.x + cell.x + 30,
          y: host.rect.y + cell.y + 30, width: 0, height: 0 },
        visible: true, effectiveVisible: host.effectiveVisible,
        sizeKnown: false, layoutPlaced: false, measured: null,
        renderable: false, attrs: {}, stateAttrs: {},
        bindings: [], clip: host.clip ?? null,
        transform: { scaleX: null, scaleY: null,
          rotation: null, alpha: null },
        runtimeData: { cellIndex: cell.index,
          wItemId: cell.wItemId, synthetic: "BbgItemGrid",
          effName: cell.effName },
      });
    }
    // 插入 equipList 子树末尾 (旧子节点层级序)
    const listPath = hosts.equipList?.path;
    let insertAt = list.items.length;
    if (listPath) {
      for (let i = list.items.length - 1; i >= 0; i--) {
        const p = list.items[i].path;
        if (p === listPath || p.startsWith(`${listPath}/`)
            || p.startsWith(`${listPath}@`)) {
          insertAt = i + 1; break;
        }
      }
    }
    list.items.splice(insertAt, 0, ...synth);
  }

  // Button label -> labelDisplay (只碰本视图按钮)
  for (const item of list.items) {
    if (item.tag !== "Button" || !BUTTON_IDS.has(item.id)
        || item.button?.label == null) continue;
    const display = childOf(item, "labelDisplay");
    if (display) setLabel(display, item.button.label);
  }

  // 按父链重算 effectiveVisible (清单为 DFS 序;
  // 合成项 path 父链到 equipBg 等宿主)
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
    item.effectiveVisible = (parent
      ? parent.effectiveVisible : true) && item.visible;
  }
  return stats;
}

// 覆盖层重建签名: 只含影响绘制的数据面。
export function bagSkinSignature(data) {
  if (!data) return "none";
  return JSON.stringify({
    title: data.title, loaded: data.loaded,
    tabIndex: data.tabIndex, counts: data.counts,
    gridNums: data.gridNums, capacityText: data.capacityText,
    cells: data.cells.map((c) => [c.wItemId, c.series,
      c.bgSource, c.iconSource, c.countText, c.starText,
      c.starVisible, c.bestVisible, c.nuBgVisible,
      c.lockVisible, c.redVisible, c.redSource,
      c.ascensionSource, c.effName]),
    tabReds: data.tabReds.map((r) => r.value),
    moneyLabels: data.moneyLabels,
    sildVisible: data.sildVisible,
    withdrawVisible: data.withdrawVisible,
    maxMcVisible: data.maxMcVisible,
  });
}
