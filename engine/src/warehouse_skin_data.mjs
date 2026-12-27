// 仓库面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第二十三步, 系统面板第七个, 仿
// bag_skin_data.mjs 范式): 把 WarehouseStore
// (+StdItems/WarehouseConfig 配置/VIP 等级/职业)
// 按旧 view 赋值规则喂给 buildDrawList 的
// listItemsFor (五页签 TabBar), 并对页内子树做
// 字段赋值; 格子旧为代码创建的
// WarehouseItemGrid (皮肤只有 equipBg/equipLab/
// equipStar/itemEffGrp 四个空 Group), 本层在
// apply 时按旧子节点顺序合成绘制项插入四宿主
// 子树之后。
// 规则核旧 main.min.js 原文件 WarehouseWin/
// WarehouseItemGrid/CommonTabBarWin/
// WarehouseMgr.getBagTwoArr/getLineXY/
// createGezi:
// - 标题: WarehouseWin 无 setTitle, dragDropUI
//   是皮肤 Image cangku_bg_png (背景图自带题字),
//   无 txt_name 节点, 本层不赋值标题只显形。
// - initUI: tabBar.itemRenderer=
//   CommonTabBarWin, dataProvider 五个字符串
//   cangku_tabt1_..cangku_tabt5_; 渲染器
//   dataChanged: txtIcon1.source=data+"1",
//   txtIcon2.source=data+"2" (CommonTarBtn
//   WinSkin3 36x81: 底 cangku_tab1, 选中覆盖
//   cangku_tab2 与 txtIcon1 均 visible.up=false,
//   txtIcon2 visible.down=false; 选中 down 态
//   draw list 未切换, 同 bag/team 已知缺口,
//   runtimeData.selected 显形)。
// - open: saveCheck.selected=false 复位,
//   tabBar.selectedIndex=0 (缺省页签 0),
//   send_23_1 拉全量+同开背包属交互层不复刻;
//   saveCheck 经 CheckBox2 down 态换
//   iconDisplay com_gou_2/未选 com_gou_1
//   (同 team 层口径), 皮肤 label「CheckBox」
//   无 labelDisplay 不渲染, 一键存取/整 理为
//   皮肤文案旧不赋值 (finishingBtn label 经
//   labelDisplay 传播)。
// - 格子: updateBagItemGrid 先 geziCount=
//   getHaveGezi() 再 setBagDataVis(tab):
//   getBagTwoArr 42 格切 7 行 x6, getLineXY
//   行 y 步距 65.8 (60+5.8), addBagItem 列 x
//   步距 64.5 (60+4.5), 7 行全建共 42 格
//   (无可视行裁剪, 与背包不同); itemInfo
//   未建 (23/1 未到) 旧无格子, 本层 cells=[]
//   并 loaded=false 显形, 不合成占位冒充。
//   每格序: cleanImg -> setVis(true) ->
//   isLockVis=(geziCount<geziIdx) ->
//   dataChange(item,row,col)。
//   WarehouseItemGrid 子节点: equipBg 内
//   imgBg/imgicon/imgNuBg/imgAscension/
//   bestEquip/redPoint/isLock (无背包的
//   imgSelectIcon; isLock 构造 source=
//   cangku_lock, redPoint 构造 source=
//   redPoint, x+43/y+2), equipLab 内 lab
//   (size16/宽50/右对齐/白, x+5/y+42),
//   equipStar 内 starLabel BitmapLabel
//   (font num_8_fnt/宽50/右对齐/
//   letterSpacing-3, x+5/y+38; 本层 Label
//   近似+runtimeData 标注, 字号未核取 16),
//   itemEffGrp 内 effGrp (x+30/y+30,
//   MovieClip 特效不渲染只显形)。图片无
//   显式宽高按自然尺寸 (矩形先置 60x60
//   占位, 赋值重测按 intrinsic 改)。
// - dataChange: 空格 starLabel 隐、imgBg=
//   quality_0、imgNuBg/imgicon/imgAscension/
//   bestEquip source 空串、lab 空 (imgAscension
//   visible=true source 空串为 setVis 怪癖,
//   与背包同); 有物品 starLabel.visible=
//   wStar>0 且 text 恒赋 "+N" (含 +0 隐),
//   查 StdItems 缺行只赋 star 其余保持
//   cleanImg+setVis 态并计数 missingConf;
//   有行: isLock.visible=false (有配置的
//   filled 格恒不显锁, 锁只显在超可用格的
//   空格/缺配置格, 旧怪癖照旧),
//   imgBg=quality_<showQuality> (缺省 0),
//   imgicon=icon+"", lab=btCount>1?btCount:
//   "" (不折万), topLine 非空且非 undefined
//   bestEquip=quality_jipin 显, iseffect 时
//   imgNuBg=yan_<iseffect> 显, itemEff 时
//   effGrp 显+播 eff_zb<itemEff> (只显形),
//   redPoint.visible=itemRed>0、source=
//   itemRed==1?redPoint:orangePoint (source
//   恒赋值; 仓库物品 itemRed 恒 0, Mgr 无
//   红点逻辑, 旧怪癖), imgAscension 先
//   source 空+隐, 升箭头还需 getItemUseState
//   (配置行)==1 且 packageType==1 且职业合
//   且 (无已穿戴或已穿戴 itemScore 更低):
//   getItemUseState/itemScore 均未核, 条件
//   可能成立时不赋值并 ascensionUnknown
//   计数 (与背包层无 useState 门不同, 不
//   冒充); packageType!=1 或职业明确不合
//   时确定无箭头不计数。
// - 可用格 getHaveGezi: 默认 6,
//   WarehouseConfig.warehouses 首个 vip==
//   自己 VIP 等级者 count 覆盖 (VIP0 无
//   匹配得 6, 比 vip1 的 4 还多, 旧怪癖);
//   vipLv 或配置未喂时 haveGezi=null, 空格/
//   缺配置格锁不赋值保持隐并 lockUnknown
//   计数 (filled 有配置格锁恒隐不受影响);
//   geziIdx 未设 (23/2 追加未重建) 时
//   geziCount>=undefined 为假 isLockVis
//   恒真, 本层 geziIdx=null 同样判锁。
//   viptips[vipLv] 只在点锁时弹提示
//   (交互层), 本层只透出 vipTip 显形。
// - 无容量标签/货币区 (皮肤无此节点),
//   整理 finishingBtn 点击 send_23_6 属
//   交互层; 页签计数只透出 pageCounts
//   显形, 旧不赋值到皮肤。
// 副作用不复刻 (交互层): 旧 open 拉 23/1+
// 同开背包、切页签重建、整理、存取勾选、
// 单击/双击/拖拽取出、点锁 viptips、
// hover tips; 本层纯赋值按 Store 现状呈现,
// 不改 Store 不发包。
// 未核/不赋值: TabBar 选中 down 态、
// MovieClip 特效 (itemEff)、getItemUseState
// 与 itemScore 升箭头、starLabel 位图字体
// 字号、VIP 等级来源 (VipData.getMyVipLv
// 未接线, vipLv 参数传入)。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数显形。
import { resolveSource } from "./exml.mjs";
import { WAREHOUSE_TABS, WAREHOUSE_PAGE_SIZE,
  WAREHOUSE_TAB_IMGS, warehouseHaveGezi }
  from "./warehouse.mjs";

export const WAREHOUSE_GRID = {
  columns: 6, rows: 7, pitchX: 64.5, pitchY: 65.8,
  cell: 60,
};

// 单格赋值派生 (旧 cleanImg+setVis(true)+
// isLockVis+dataChange 合并结果)
function cellFor(item, index, ctx) {
  const row = Math.floor(index / WAREHOUSE_GRID.columns);
  const col = index % WAREHOUSE_GRID.columns;
  const empty = !item?.wItemId;
  const geziIdx = item?.geziIdx ?? null;
  // isLockVis: geziCount>=geziIdx ? 隐 : 显;
  // haveGezi 未知时不可定 (filled 有配置格
  // 后被 dataChange 恒隐, 不计未知)
  const lockVis = ctx.haveGezi == null ? null
    : geziIdx == null ? true // 旧 >=undefined 为假
    : !(ctx.haveGezi >= geziIdx);
  const base = {
    kind: "warehousecell", index, row, col, geziIdx,
    x: col * WAREHOUSE_GRID.pitchX,
    y: row * WAREHOUSE_GRID.pitchY,
    empty,
    wItemId: empty ? null : item.wItemId,
    series: empty ? null : item.series ?? null,
    bgSource: "quality_0", iconSource: "",
    nuBgSource: "", nuBgVisible: false,
    lockSource: "cangku_lock",
    lockVisible: lockVis ?? false,
    lockUnknown: lockVis == null,
    ascensionSource: "", ascensionVisible: true,
    bestSource: "", bestVisible: false,
    redSource: "redPoint", redVisible: false,
    countText: "", starText: "", starVisible: false,
    effVisible: false, effName: null,
    missingConf: false, ascensionUnknown: false,
  };
  if (empty) return base;
  base.starVisible = (item.wStar ?? 0) > 0;
  base.starText = `+${item.wStar ?? 0}`;
  const view = ctx.tables?.itemView(item.wItemId) ?? null;
  if (!view) { base.missingConf = true; return base; }
  // dataChange 有行: 锁恒隐, 升箭头先隐
  base.lockVisible = false;
  base.lockUnknown = false;
  base.ascensionVisible = false;
  base.bgSource = view.qualityBg;
  base.iconSource = view.iconName;
  base.countText = item.btCount > 1 ? `${item.btCount}` : "";
  const itemRed = item.itemRed ?? 0;
  base.redVisible = itemRed > 0;
  base.redSource = itemRed === 1 ? "redPoint" : "orangePoint";
  if (item.topLine) {
    base.bestSource = "quality_jipin";
    base.bestVisible = true;
  }
  if (view.iseffect) {
    base.nuBgSource = `yan_${view.iseffect}`;
    base.nuBgVisible = true;
  }
  if (view.itemEff) {
    base.effVisible = true;
    base.effName = `eff_zb${view.itemEff}`;
  }
  // 升箭头: getItemUseState/itemScore 未核
  const sugg = view.suggVocation;
  if (view.packageType === 1
      && (!sugg || ctx.job == null || sugg === ctx.job)) {
    base.ascensionUnknown = true;
  }
  return base;
}

// store: WarehouseStore 形; tables:
// ConfigTables 形 (itemView/warehouseConfig);
// tabIndex 缺省 0 (旧 open 复位); vipLv/job
// 未喂为 null 显形; saveSelect 缺省 false
// (旧 open 复位)。
export function warehouseSkinData({
  store = null, tables = null, tabIndex = 0,
  vipLv = null, job = null, saveSelect = false,
} = {}) {
  const tab = Number.isInteger(tabIndex)
    && tabIndex >= 0 && tabIndex < WAREHOUSE_TABS
    ? tabIndex : 0;
  const conf = tables?.warehouseConfig?.()
    ?? store?.warehouseConfig?.() ?? null;
  const haveGezi = vipLv != null && conf
    ? warehouseHaveGezi(vipLv, conf.warehouses)
    : null;
  const rawCells = store?.itemInfo?.[tab] ?? null;
  const ctx = { tables, job, haveGezi };
  const cells = rawCells
    ? Array.from({ length: WAREHOUSE_PAGE_SIZE },
        (_, i) => cellFor(rawCells[i] ?? null, i, ctx))
    : [];
  const pageCounts = store?.pageCounts?.()
    ?? [0, 0, 0, 0, 0, 0, 0];
  return {
    title: null, // 旧无 setTitle, 背景图自带题字
    loaded: !!store?.loaded,
    tabIndex: tab,
    tabs: WAREHOUSE_TAB_IMGS.map((tabImg, i) => ({
      kind: "tab", index: i, tabImg,
      selected: i === tab })),
    pageCounts,
    tabCounts: pageCounts.slice(0, WAREHOUSE_TABS),
    total: store?.totalCount?.() ?? 0,
    overflow: store?.overflowCount?.() ?? 0,
    cells,
    filledCells: cells.filter((c) => !c.empty).length,
    lockedCells: cells.filter((c) => c.lockVisible).length,
    haveGezi, vipLv, job,
    vipTip: vipLv != null
      ? conf?.viptips?.[vipLv] ?? null : null,
    saveSelect: !!saveSelect,
    missingConf: cells.filter((c) => c.missingConf).length,
    lockUnknown: cells.filter((c) => c.lockUnknown).length,
    ascensionUnknown: cells.filter(
      (c) => c.ascensionUnknown).length,
    effCells: cells.filter((c) => c.effVisible).length,
  };
}

// 给 buildDrawList 的 listItemsFor: TabBar#tabBar
// 喂五页签 (旧 dataProvider 字符串数组, 本层
// 包一层带 selected 显形); 格子非 List, 由
// apply 合成。
export function warehouseListItemsFor(data) {
  return (info) => {
    if (info.tag === "TabBar"
        && (info.attrs?.id === "tabBar"
          || info.itemRendererSkinName
            === "CommonTarBtnWinSkin3")) {
      return (data?.tabs ?? []).map((d) => ({ data: d }));
    }
    return null;
  };
}

const BUTTON_IDS = new Set(["finishingBtn", "btn_close"]);

// 把数据赋值到绘制清单 (原地改 label/image/
// visible 并加 runtimeData 标注, 格子合成项
// 插入四宿主子树之后), 最后按父链重算
// effectiveVisible。重复 apply 同一清单会重复
// 合成格子, 调用方每轮 buildDrawList 后只
// apply 一次 (同既有层口径)。
export function applyWarehouseSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    tabItems: 0, warehouseCells: 0, cellImages: 0,
    missingConf: data.missingConf ?? 0,
    lockUnknown: data.lockUnknown ?? 0,
    ascensionUnknown: data.ascensionUnknown ?? 0,
    effCells: data.effCells ?? 0,
    lockedCells: data.lockedCells ?? 0,
    filledCells: data.filledCells ?? 0,
    sourceHit: 0, sourceMissing: 0, hostMissing: [],
    titleAssigned: false, // 旧无 setTitle
    haveGezi: data.haveGezi,
    saveSelect: data.saveSelect,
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

  // dragDropUI 为背景图, 旧不赋值标题只显形
  const frame = byId("dragDropUI");
  if (!frame) stats.hostMissing.push("dragDropUI");
  else frame.runtimeData = { ...(frame.runtimeData ?? {}),
    title: null, haveGezi: data.haveGezi,
    vipLv: data.vipLv, vipTip: data.vipTip,
    loaded: data.loaded };

  // 存取勾选 saveCheck (CheckBox2 down 态换图)
  const saveCheck = byId("saveCheck");
  if (!saveCheck) stats.hostMissing.push("saveCheck");
  else {
    saveCheck.runtimeData = { ...(saveCheck.runtimeData ?? {}),
      selected: data.saveSelect };
    const icon = childOf(saveCheck, "iconDisplay");
    if (!icon) stats.hostMissing.push("saveCheck/iconDisplay");
    else setImage(icon,
      data.saveSelect ? "com_gou_2" : "com_gou_1");
  }

  // 页签展开项: CommonTabBarWin.dataChanged
  // txtIcon1=data+"1" / txtIcon2=data+"2"
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind !== "tab") continue;
    stats.tabItems++;
    r.runtimeData = { ...(r.runtimeData ?? {}),
      selected: d.selected, tabImg: d.tabImg };
    const icon1 = childOf(r, "txtIcon1");
    const icon2 = childOf(r, "txtIcon2");
    if (!icon1) stats.hostMissing.push("tab/txtIcon1");
    else setImage(icon1, `${d.tabImg}1`);
    if (!icon2) stats.hostMissing.push("tab/txtIcon2");
    else setImage(icon2, `${d.tabImg}2`);
  }

  // 格子合成: 旧 WarehouseItemGrid 代码创建
  // 子节点, 顺序 equipBg 组 -> lab -> star -> eff
  const hosts = {};
  for (const id of ["equipBg", "equipLab",
      "equipStar", "itemEffGrp"]) {
    hosts[id] = byId(id);
    if (!hosts[id]) stats.hostMissing.push(id);
  }
  if (hosts.equipBg && hosts.equipLab && hosts.equipStar
      && hosts.itemEffGrp && data.cells.length) {
    const synth = [];
    const mkImage = (host, cell, field, source, visible,
        dx = 0, dy = 0, w = WAREHOUSE_GRID.cell,
        h = WAREHOUSE_GRID.cell) => {
      stats.cellImages++;
      return {
        path: `${host.path}/WarehouseItemGrid[${cell.index}]/${field}`,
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
          geziIdx: cell.geziIdx, wItemId: cell.wItemId,
          synthetic: "WarehouseItemGrid" },
      };
    };
    const mkLabel = (host, cell, field, text, visible,
        dx, dy, extra) => ({
      path: `${host.path}/WarehouseItemGrid[${cell.index}]/${field}`,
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
        geziIdx: cell.geziIdx, wItemId: cell.wItemId,
        synthetic: "WarehouseItemGrid", ...extra },
    });
    for (const cell of data.cells) {
      stats.warehouseCells++;
      const host = hosts.equipBg;
      synth.push(
        mkImage(host, cell, "imgBg", cell.bgSource, true),
        mkImage(host, cell, "imgicon", cell.iconSource, true),
        mkImage(host, cell, "imgNuBg", cell.nuBgSource,
          cell.nuBgVisible),
        mkImage(host, cell, "imgAscension",
          cell.ascensionSource, cell.ascensionVisible),
        mkImage(host, cell, "bestEquip", cell.bestSource,
          cell.bestVisible),
        mkImage(host, cell, "redPoint", cell.redSource,
          cell.redVisible, 43, 2, 20, 20),
        mkImage(host, cell, "isLock", cell.lockSource,
          cell.lockVisible),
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
        path: `${host.path}/WarehouseItemGrid[${cell.index}]/effGrp`,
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
          geziIdx: cell.geziIdx, wItemId: cell.wItemId,
          synthetic: "WarehouseItemGrid",
          effName: cell.effName },
      });
    }
    // 插入四宿主子树末尾 (旧子节点层级序;
    // 四宿主同在 Scroller 内无 id Group 下)
    let insertAt = list.items.length;
    for (let i = list.items.length - 1; i >= 0; i--) {
      const p = list.items[i].path;
      const inHosts = Object.values(hosts).some(
        (h) => p === h.path || p.startsWith(`${h.path}/`)
          || p.startsWith(`${h.path}@`));
      if (inHosts) { insertAt = i + 1; break; }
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
export function warehouseSkinSignature(data) {
  if (!data) return "none";
  return JSON.stringify({
    loaded: data.loaded,
    tabIndex: data.tabIndex, pageCounts: data.pageCounts,
    total: data.total, overflow: data.overflow,
    cells: data.cells.map((c) => [c.wItemId, c.series,
      c.geziIdx, c.bgSource, c.iconSource, c.countText,
      c.starText, c.starVisible, c.bestVisible,
      c.nuBgVisible, c.lockVisible, c.redVisible,
      c.redSource, c.ascensionVisible, c.effName]),
    haveGezi: data.haveGezi, vipLv: data.vipLv,
    saveSelect: data.saveSelect,
  });
}
