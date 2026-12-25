// 锻造面板纯逻辑 (离线, 不连
// 服务器): ForgeStore (概率档/
// 奖励/历史/洗炼结果/回收
// 状态/升星结果) + 锻造配置
// -> 合成菜单行/合成行/锻造
// 奖励行/回收行/洗炼装备行/
// 升星装备行/选中详情。切片页
// 只负责 DOM 与点击发包
// (合成行发 19/1、锻造按钮
// 19/2、拉概率档 19/3、洗炼
// 行 19/4、替换 19/5、回收
// 行 19/6、拉回收 19/7、升星
// 行 19/8); 旧 ForgeView 打开
// 拉 19/3、ForgeRecycleView
// 打开拉 19/7、SynthesisView/
// 洗炼/升星打开不拉包, live
// 打开同旧拉 19/3+19/7。
// 行标签为本层 gloss, 非旧
// 语言包文案; 配置未注入时
// 配置行透出未加载, 红点
// 未知透出 null。

import { parseRefiningAttrs,
         refiningAttrCompare }
  from "./forge.mjs";

export function forgePanelStateFor({
    forge = null, tables = null,
    open = false, selected = null,
    level = null, circle = null,
    openDay = null, gameMode = null,
    equips = null, bagEquips = null,
  } = {}) {
  const store = forge;
  if (tables && store && !store._conf)
    store.setConfProviders({
      itemView: (id) =>
        tables.itemView(id),
      mergeTotalRows: () =>
        tables.mergeTotalRows(),
      mergeSecRows: (id) =>
        tables.mergeSecRows(id),
      itemMergeRows: (id, index) =>
        tables.itemMergeRows(id, index),
      itemMergeGroups: (id) =>
        tables.itemMergeGroups(id),
      forgeConfigRow: (id) =>
        tables.forgeConfigRow(id),
      ybRecoverRows: () =>
        tables.ybRecoverRows(),
      refiningMaterials: (id) =>
        tables.refiningMaterials(id),
    });
  const ctx = { level, circle,
                openDay, gameMode };
  const menu = store?.mergeMenu(ctx)
    ?? null;
  const menuRows = (menu ?? []).map(
    (r) => {
      const red = store.oneLvRed(r.id);
      return { id: r.id, sort: r.sort,
        btnSource: r.btn_source ?? "",
        red,
        display: `合成菜单${r.id}`
          + `${r.btn_source
              ? ` ${r.btn_source}` : ""}`
          + `${red ? " [红点]"
              : red == null
                ? " [红点未知]" : ""}` };
    });
  const selMenu = selected?.menuId
    ?? menuRows[0]?.id ?? null;
  const secRowsRaw = selMenu != null
    ? store?.mergeSecMenu(selMenu, ctx)
    : null;
  const secRows = (secRowsRaw ?? [])
    .map((r) => ({
      id: r.id, index: r.index,
      uiType: r.Uitype ?? null,
      display: `子菜单${r.id}/`
        + `${r.index}` }));
  const selIndex = selected?.index
    ?? secRows[0]?.index ?? null;
  const synthRaw = selMenu != null
      && selIndex != null
    ? store?.itemSynthesis(
        selMenu, selIndex, ctx)
    : null;
  const synthesisRows = (synthRaw ?? [])
    .map((r) => {
      const composeName = r.compose
          && r.compose.type === 0
        ? tables?.itemView(r.compose.id)
            ?.name ?? null
        : null;
      const enough = store
        .isSynthesisItem(r.table, 1);
      return { eid: r.Eid,
        text: r.text ?? "",
        compose: r.compose ?? null,
        composeName, enough,
        display: `合成 Eid${r.Eid}`
          + ` ${r.text ?? ""}`
          + `${composeName
              ? ` -> ${composeName}` : ""}`
          + `${enough === true
              ? " [材料够]"
              : enough === false
                ? " [材料不足]"
                : " [材料未知]"}` };
    });
  const base = tables?.forgeBaseConfig()
    ?? null;
  const probId = store?.probabilityID
    ?? null;
  const probConf = probId > 0
    ? tables?.forgeConfigRow(probId)
      ?? null
    : null;
  const rewardRows = (store
      ?.lastRewards ?? []).map((r) => {
    const name = tables
      ?.itemView(r.id)?.name ?? null;
    return { ...r, name,
      display: `奖励 type${r.type}`
        + ` ${name ?? `物品${r.id}`}`
        + ` x${r.count}` };
  });
  const historyRows = (store?.history
      ?? []).map((h) => ({
    idx: h.idx, id: h.id,
    name: h.name, at: h.at,
    display: `历史#${h.idx} ${h.name}` }));
  const recycleIds = store
    ?.recycleArr() ?? null;
  const recycleRows = (tables
      ?.ybRecoverRows() ?? [])
    .map((r) => {
      const info = store
        ?.recycleInfo[r.id] ?? null;
      const listed = recycleIds
        ? recycleIds.includes(r.id)
        : null;
      return { id: r.id,
        privilegelimit:
          r.privilegelimit ?? null,
        cd: info?.cd ?? null,
        num: info?.num ?? null,
        listed,
        display: `回收${r.id}`
          + `${info
              ? ` cd${info.cd}s`
                + ` 剩余${info.num}`
              : " 未下发"}`
          + `${listed === false
              ? " [旧列表隐藏]" : ""}` };
    });
  const equipRows = (items, tab) =>
    (items ?? [])
      .filter((it) => tables
        ? tables.refiningMaterials(
            it.wItemId)
        : true)
      .map((it) => {
        const name = tables
          ?.itemView(it.wItemId)?.name
          ?? null;
        return { tab,
          series: it.series,
          wItemId: it.wItemId,
          wStar: it.wStar ?? null,
          name,
          topLine: it.topLine ?? "",
          refining: it.refining ?? "",
          display: `${tab === 1
              ? "身上" : "背包"}`
            + ` ${name
                ?? `物品${it.wItemId}`}`
            + `${it.wStar
                ? ` ${it.wStar}星` : ""}` };
      });
  const refiningRows = [
    ...equipRows(equips, 1),
    ...equipRows(bagEquips, 2),
  ];
  const upStarRows = (equips ?? [])
    .filter((it) => tables
      ? tables.upstarRows(it.wItemId)
      : true)
    .map((it) => {
      const name = tables
        ?.itemView(it.wItemId)?.name
        ?? null;
      const maxStar = tables
        ?.upstarMaxStar(it.wItemId)
        ?? null;
      return { series: it.series,
        wItemId: it.wItemId,
        wStar: it.wStar ?? null,
        maxStar, name,
        display: `升星 ${name
            ?? `物品${it.wItemId}`}`
          + ` ${it.wStar ?? "?"}星`
          + `${maxStar != null
              ? `/${maxStar}` : ""}` };
    });
  const refining = store
    ?.refiningResult ?? null;
  const summaryText = !store?.loaded
    ? "锻造未下发(19/3概率档/"
      + "19/7回收状态)"
    : `概率档${probId}`
      + ` 奖励${rewardRows.length}件`
      + ` 历史${historyRows.length}条`
      + ` 回收${Object.keys(
          store.recycleInfo).length}项`
      + `${store.lastUpStar
          ? ` 升星err${store
              .lastUpStar.errcode}` : ""}`;
  const detailText = !tables
    ? "锻造配置未加载"
    : base
      ? `材料物品${base.itemID}`
        + ` 单次${base.one}`
        + ` 十次${base.ten}`
        + ` 锻造等级${base.forgeonelevel}`
        + `/${base.forgetenlevel}`
        + ` 洗炼等级${base.Refininglevel}`
        + ` 升星等级${base.upstarlevel}`
        + `${probConf
            ? ` 概率档${probId}`
              + ` 展示奖励${probConf
                  .showRewards?.length
                  ?? 0}件`
            : ""}`
        + `${refining
            ? ` 洗炼err${refining.errcode}`
              + ` 当前${parseRefiningAttrs(
                  refining.currAttr)
                  .map((a) =>
                    `${a.type}:${a.value}`)
                  .join(",")}`
              + ` 新${refiningAttrCompare(
                  refining.currAttr,
                  refining.newAttr)
                  .map((a) =>
                    `${a.type}:${a.value}`
                    + `(${a.sort})`)
                  .join(",")}`
            : ""}`
      : "ForgeBaseConfig 缺失";
  const signature = JSON.stringify([
    open, summaryText, detailText,
    menuRows.map((r) => r.display),
    secRows.map((r) => r.display),
    synthesisRows.map((r) => r.display),
    rewardRows.map((r) => r.display),
    historyRows.length,
    recycleRows.map((r) => r.display),
    refiningRows.map((r) => r.display),
    upStarRows.map((r) => r.display),
    selMenu, selIndex,
  ]);
  return { open, menuRows, secRows,
           synthesisRows, rewardRows,
           historyRows, recycleRows,
           refiningRows, upStarRows,
           selected: { menuId: selMenu,
                       index: selIndex },
           probabilityID: probId,
           base, summaryText, detailText,
           loaded: !!store?.loaded,
           recycleLoaded:
             !!store?.recycleLoaded,
           signature };
}
