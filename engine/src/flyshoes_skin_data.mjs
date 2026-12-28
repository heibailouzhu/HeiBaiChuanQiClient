// 飞鞋面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第四十九
// 步, 系统面板): 把旧 FlyShoesView/
// FlyShoesBtnListView/FlyShoesList-
// View/FlyShoesListItemView/BtnItem/
// FlyShoesData 赋值规则喂给
// FlyShoesSkin (419x469, btn_list
// TradeLineTabSkin + list
// FlyShoesListItemSkin 内 BtnItem
// Btn15Skin) 绘制清单。规则核旧
// main.min.js 原文件 FlyShoesView
// (initUI/open/refreshData/callfunc/
// setBottom) + FlyShoesBtnListView
// (index/setData/creatItem/onItemTap)
// + FlyShoesListView (setDataById/
// setData/creatItem/onItemTap) +
// FlyShoesListItemView.dataChanged +
// BtnItem.setData + FlyShoesData
// .getDataById + TradeLineTabView
// .dataChanged + 语言串 + 真实配置
// FlyTable/FlyLevel:
// - 标题 dragDropUI.setTitle
//   language_System42「飞鞋」;
//   ruleBtn 皮肤 ruleId=73 默认
//   (规则 Tips 视图未接线计数)。
// - 页签 btn_list: for..in FlyTable
//   (整数键升序) 跳过 hidden 行
//   拼 {name,data}, 渲染器旧代码
//   指定 TradeLineTabView (皮肤
//   TradeLineTabSkin, label.text=
//   data.name, 选中态 down 显
//   tab_01_1); FlyShoesBtnItemView/
//   FlyShoesBtnItemSkin 从未实例化
//   死代码怪癖照录计数。open(tabid,
//   flyid): selectedId=tabid||1,
//   btn 列表 selectedIndex=tabid-1
//   (hidden 行使下标错位: 真实表
//   沙城传送 id6 可见下标 4 而旧
//   selectedIndex=5 越界, 怪癖照录
//   计数 indexMismatch; 点页签
//   callfunc(target.id) 则 id 正确)。
// - 目的地 list: getDataById 按
//   FlyTable[selectedId].map[].id
//   顺序查 FlyLevel 行 (缺行旧跳过,
//   本层计数 missingLevel); 显示门槛
//   level/circle/day (自己等级/转生/
//   开服天数全 >= 才入列表, 未达
//   直接不显示), 解锁门槛
//   openlevel/opencircle/openday
//   定 isOpen; select=行 id ==
//   open 第二参 flyid。BtnItem
//   .setData: visible=显示门槛
//   (入列表恒 1), lock.visible=
//   isOpen==0, labelDisplay.text=
//   name, 字色 isOpen?15779990
//   (0xF0C896):8420211(0x807A7B),
//   select.visible=select==1。
//   TileLayout 2 列排布 (皮肤)。
// - 底部 setBottom: txt_count
//   「当前飞鞋:」+ PROP_ACTOR_
//   FLYSHOES 数, txt_consume
//   「传送一次消耗飞鞋:」+
//   FlyTable[selectedId].cost
//   (直查键, 与目的地行 cost 真实
//   有 1/2 两档不一致怪癖照录
//   计数 costMismatch; 数字段
//   富文本色 0xF7F2EA)。
// - 皮肤两张 com_bg_kuang_xian1
//   边框图 visible=false 从不显示
//   怪癖照录计数 hiddenFrames。
// - 门槛输入 (等级/转生/开服天数/
//   飞鞋数) 无数据源传 null: 行
//   照列但 isOpen/字色/底文未赋值
//   计数显形, 不猜。
// - 交互层不复刻: 点目的地 1 秒
//   CD 后校验死亡 (Tips103)/解锁
//   门槛 (Tips108)/飞鞋>=行 cost
//   (Tips109)/yuanbao 行需充值过
//   (Tips107) 后发 1/6 (writeByte
//   页签 id,0,目的地 id,0) 并关窗;
//   点页签切换、ruleBtn 规则
//   Tips、拖拽关窗。第三方外报
//   审计: 本窗无上报/外链。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。

export const FLYSHOES_TITLE = "飞鞋";
export const FLYSHOES_RULE_ID = 73;
export const FLYSHOES_COUNT_PREFIX =
  "当前飞鞋:";
export const FLYSHOES_CONSUME_PREFIX =
  "传送一次消耗飞鞋:";
export const FLYSHOES_NUM_COLOR = 0xF7F2EA;
export const FLYSHOES_LABEL_OPEN = 15779990;
export const FLYSHOES_LABEL_LOCKED = 8420211;

// tables: ConfigTables 形
// (flyTableRows/flyTableRow/
// flyLevelRow/flyConfMissing);
// selectedId 页签 id (旧 open 第一参,
// 缺省 1); selectedFlyId 目的地
// 预选 id (旧 open 第二参, 可 null);
// level/circle/sectionOpenDay 自己
// 等级/转生/开服天数 (门槛判定,
// null 未知计数); flyshoesCount
// PROP_ACTOR_FLYSHOES (null 未知)。
export function flyShoesSkinData({
  tables = null, selectedId = null,
  selectedFlyId = null, level = null,
  circle = null, sectionOpenDay = null,
  flyshoesCount = null,
} = {}) {
  const selId = selectedId || 1;
  const allRows = tables?.flyTableRows?.()
    ?? null;
  const tabs = (allRows ?? [])
    .filter((r) => !r.hidden)
    .map((r, i) => ({
      kind: "flyTab", index: i,
      id: r.id, name: r.name,
      isSelected: r.id === selId ? 1 : 0,
      state: r.id === selId ? "down" : "up",
    }));
  const hiddenTabs = (allRows ?? [])
    .filter((r) => r.hidden).length;
  const selectedTabIndex = tabs.findIndex(
    (t) => t.id === selId);
  // 旧 index setter: selectedIndex=
  // tabid-1, hidden 行使之错位/越界
  const oldSelectedIndex = selId - 1;
  const indexMismatch =
    selectedTabIndex >= 0
    && oldSelectedIndex !== selectedTabIndex
      ? 1 : 0;
  const tableRow = tables?.flyTableRow?.(selId)
    ?? null;
  const gateKnown = level != null
    && circle != null
    && sectionOpenDay != null;
  let missingLevel = 0;
  let filteredOut = 0;
  let costMismatch = 0;
  const dests = [];
  for (const m of tableRow?.map ?? []) {
    const row = tables?.flyLevelRow?.(m.id)
      ?? null;
    if (!row) { missingLevel++; continue; }
    if (tableRow.cost != null
        && row.cost != null
        && row.cost !== tableRow.cost)
      costMismatch++;
    const shown = gateKnown
      ? (level >= row.level
        && circle >= row.circle
        && sectionOpenDay >= row.day)
      : null;
    if (shown === false) {
      filteredOut++;
      continue;
    }
    const isOpen = gateKnown
      ? (level >= row.openlevel
        && circle >= row.opencircle
        && sectionOpenDay >= row.openday)
        ? 1 : 0
      : null;
    dests.push({
      kind: "flyDest",
      index: dests.length,
      id: row.id, name: row.name,
      cost: row.cost, yuanbao: row.yuanbao,
      shown: shown == null ? null : 1,
      isOpen,
      lockVisible: isOpen == null
        ? null : isOpen === 0,
      labelColor: isOpen == null
        ? null
        : isOpen
          ? FLYSHOES_LABEL_OPEN
          : FLYSHOES_LABEL_LOCKED,
      select: row.id === selectedFlyId
        ? 1 : 0,
      selectVisible: row.id === selectedFlyId,
    });
  }
  const countText = flyshoesCount == null
    ? null
    : FLYSHOES_COUNT_PREFIX + flyshoesCount;
  const consumeText = tableRow?.cost == null
    ? null
    : FLYSHOES_CONSUME_PREFIX + tableRow.cost;
  const missing = tables?.flyConfMissing?.()
    ?? { table: !tables, level: !tables };
  const gateUnknown = gateKnown ? 0 : 1;
  const ruleUnassigned = 1;
  const deadBtnSkin = 1;
  const hiddenFrames = 2;
  const unassigned = gateUnknown
    + (countText == null ? 1 : 0)
    + (consumeText == null ? 1 : 0)
    + missingLevel + ruleUnassigned
    + (allRows == null ? 1 : 0)
    + (tableRow == null ? 1 : 0);
  return {
    title: FLYSHOES_TITLE,
    ruleId: FLYSHOES_RULE_ID,
    selectedId: selId,
    selectedFlyId,
    tabs, hiddenTabs,
    selectedTabIndex, oldSelectedIndex,
    indexMismatch,
    tableName: tableRow?.name ?? null,
    tableCost: tableRow?.cost ?? null,
    dests, filteredOut, missingLevel,
    costMismatch,
    countText, consumeText,
    flyshoesCount,
    gateKnown, gateUnknown,
    confMissing: missing,
    ruleUnassigned, deadBtnSkin,
    hiddenFrames,
    unassigned,
  };
}

// btn_list/list 两 List 同名 "list",
// 按 itemRendererSkinName 区分
// (TradeLineTabSkin 页签 /
// FlyShoesListItemSkin 目的地)。
export function flyShoesListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List") return null;
    if (info.itemRendererSkinName
        === "TradeLineTabSkin")
      return (data?.tabs ?? [])
        .map((d) => ({ data: d }));
    if (info.itemRendererSkinName
        === "FlyShoesListItemSkin")
      return (data?.dests ?? [])
        .map((d) => ({ data: d }));
    return null;
  };
}

export function flyShoesSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改
// label/visible 并加 runtimeData
// 标注), 最后按父链重算
// effectiveVisible。
export function applyFlyShoesSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    selectedId: data.selectedId,
    tabItems: 0, destItems: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => !host ? null
    : list.items.find(
        (i) => i.id === id
          && (i.path.startsWith(`${host.path}@`)
            || i.path.startsWith(
              `${host.path}/`))) ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text,
        ...(extra.textColor != null
          ? { textColor: extra.textColor }
          : {}) };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible,
                      extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const frame = need("dragDropUI");
  if (frame)
    frame.runtimeData = {
      ...(frame.runtimeData ?? {}),
      title: data.title };
  need("btn_list");
  need("list");
  setLabel(need("txt_count"), data.countText,
    { numColor: FLYSHOES_NUM_COLOR });
  setLabel(need("txt_consume"),
    data.consumeText,
    { numColor: FLYSHOES_NUM_COLOR });
  const rule = need("ruleBtn");
  if (rule)
    rule.runtimeData = {
      ...(rule.runtimeData ?? {}),
      ruleId: data.ruleId,
      unassignedRule: true };

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    const item = r.data;
    if (item.kind === "flyTab") {
      stats.tabItems++;
      setVisible(r, true, {
        index: item.index, id: item.id,
        state: item.state,
        isSelected: item.isSelected });
      setLabel(childOf(r, "label"),
        item.name);
      // down 态 tab_01_1 图显
      const selBg = list.items.find(
        (i) => i.path.startsWith(`${r.path}@`)
          && i.image?.source === "tab_01_1")
        ?? null;
      if (selBg)
        setVisible(selBg,
          item.isSelected === 1);
    } else if (item.kind === "flyDest") {
      stats.destItems++;
      setVisible(r, true, {
        index: item.index, id: item.id,
        isOpen: item.isOpen,
        select: item.select });
      const btn = childOf(r, "btn_go");
      if (btn)
        btn.runtimeData = {
          ...(btn.runtimeData ?? {}),
          id: item.id, cost: item.cost,
          yuanbao: item.yuanbao };
      setLabel(childOf(r, "labelDisplay"),
        item.name,
        { textColor: item.labelColor });
      setVisible(childOf(r, "lock"),
        item.lockVisible);
      setVisible(childOf(r, "select"),
        item.selectVisible);
      need2Icon(r);
    }
  }
  function need2Icon(r) {
    // Btn15Skin icon 皮肤默认 btn_9,
    // BtnItem.setData 不换图
    const icon = childOf(r, "icon");
    if (icon)
      icon.runtimeData = {
        ...(icon.runtimeData ?? {}),
        skinDefault: true };
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentOf = (item) => {
    let p = item.path;
    while (true) {
      const idx = Math.max(p.lastIndexOf("/"),
        p.lastIndexOf("@"));
      if (idx <= 0) return null;
      p = p.slice(0, idx);
      const parent = byPath.get(p);
      if (parent && parent !== item)
        return parent;
    }
  };
  for (const item of list.items) {
    const parent = parentOf(item);
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
