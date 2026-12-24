// 转生/经脉面板纯逻辑 (离线, 不连服务器):
// CircleStore 兑换表/回包值 + 配置四表
// (ExchangCircleConfig 兑换行/MeridiansConfig+
// MeridiansSetConfig 经脉/CircleLevel 转生条件)
// + 自己属性 (转生 AP_ACTOR_CIRCLE 79/等级
// AP_LEVEL/经脉 PROP_MERIDIANS_LEVEL 105) ->
// 转生节 (当前转+下一转条件+可转红点) + 兑换行
// (剩余次数/消耗/所得) + 经脉节 (当前级/突破/
// 下一级门槛消耗/红点)。切片页只负责 DOM 与
// 点击发包。余额/开服天数/系统开放未注入时
// 达成判定透出 null 不冒充 (旧 getDot/getZSRed
// 需 ZAJw.MPDpiB 余额与 GlobalData 开服天数)。
// 兑换按钮旧无次数/余额拦截恒可点, 本层只透出
// affordable/useTimes 供显示, 不拦发包。

export function circlePanelStateFor({
    circle = null, tables = null, open = false,
    circleLv = null, level = null, meridiansLv = null,
    sectionOpenDay = null, systemOpen = null,
    exp = null, recycleIntegral = null,
    itemCountFor = null, balanceFor = null } = {}) {
  const store = circle;
  // 兑换行: 配置视图 + Store 剩余次数 (未拉 11/1
  // 时 useTimes 为构建初值=useLimit, loaded 区分);
  // 无配置时退到 Store 原始条目, 名占位不编造。
  const views = tables?.exchangeConfRows?.()
    .map((row) => tables.exchangeView(row.type)) ?? [];
  const rowFor = (view, entry) => {
    const type = view?.type ?? entry.type;
    const useTimes = entry?.useTimes ?? null;
    const useLimit = view?.useLimit ?? entry?.useLimit ?? null;
    const cost = view?.cost ?? entry?.cost ?? null;
    const have = !view ? null
      : view.costKind === "item"
        ? itemCountFor?.(view.itemId) ?? null
        : view.costKind === "exp" ? exp : recycleIntegral;
    const affordable = have == null || cost == null
      ? null : have >= cost;
    const costName = view?.costName
      ?? (view?.costKind === "exp" ? "经验值"
        : view?.costKind === "recycle" ? "回收积分" : null);
    const costText = cost != null
      ? `${cost}${costName ?? ""}` : "";
    return {
      type, value: view?.value ?? entry?.value ?? null,
      useTimes, useLimit, cost, costKind: view?.costKind ?? null,
      itemId: view?.itemId ?? entry?.id ?? null,
      costName, costText, have, affordable,
      display: `兑换${type}`
        + `${view?.value != null ? ` 得${view.value}修为` : ""}`
        + `${costText ? ` 耗${costText}` : ""}`
        + `${have != null ? ` (有${have})` : ""}`
        + `${useTimes != null
            ? ` 剩余${useTimes}/${useLimit ?? "?"}` : ""}`
        + `${affordable === false ? " 不足" : ""}`,
    };
  };
  const rows = views.length
    ? views.map((v) => rowFor(v, store?.exchangeEntry(v.type)))
    : (store?.exchangeEntries() ?? []).map((e) => rowFor(null, e));
  const unknownTypes = store?.unknownExchangeTypes() ?? [];
  // 转生节
  const circleView = tables?.circleView(circleLv) ?? null;
  const circleReady = store?.circleDot({
    circle: circleLv, level, sectionOpenDay, balanceFor }) ?? null;
  const nextCircle = circleView?.next ?? null;
  const circleText = circleLv == null ? "转生未加载"
    : circleView?.isMax ? `${circleLv}转 已满转`
    : nextCircle
      ? `${circleLv}转 -> ${nextCircle.level}转`
        + ` 需${nextCircle.levellimit}级`
        + `${nextCircle.openday > 1
            ? ` 开服${nextCircle.openday}天` : ""}`
        + `${nextCircle.costlevel
            ? ` 降${nextCircle.costlevel}级` : ""}`
        + (nextCircle.items.length
          ? " " + nextCircle.items.map((i) =>
              `${i.count}${i.name ?? `物品${i.id}`}`).join(" ")
          : "")
      : `${circleLv}转`;
  // 经脉节: 等级权威是属性105, 未到时退 11/4
  // 下发值并标注来源 (旧 Mgr 值是死字段)。
  const meridiansLevel = meridiansLv
    ?? store?.meridiansLevel ?? null;
  const meridiansLevelSource = meridiansLv != null ? "prop"
    : store?.meridiansLevel != null ? "11/4" : null;
  const meridiansView = tables?.meridiansView(meridiansLevel)
    ?? null;
  const meridiansDot = store?.meridiansDot({
    level: meridiansLevel, circle: circleLv,
    balanceFor, systemOpen }) ?? null;
  const nextMeridians = meridiansView?.next ?? null;
  const meridiansText = meridiansLevel == null ? "经脉未加载"
    : meridiansView?.isMax
      ? `经脉${meridiansLevel}级 已满级`
    : `经脉${meridiansLevel}级`
      + `${meridiansView?.breakthrough ? " 可突破" : ""}`
      + (nextMeridians
        ? ` -> ${nextMeridians.level}级`
          + ` 需${nextMeridians.circle}转`
          + (nextMeridians.cost.length
            ? " " + nextMeridians.cost.map((c) =>
                `${c.count}${c.name ?? `物品${c.id}`}`).join(" ")
            : "")
        : "");
  const loaded = !!store?.exchangeLoaded;
  const summaryText = `${circleText} | ${meridiansText}`
    + `${loaded ? "" : " | 兑换次数未拉取"}`;
  const signature = JSON.stringify(
    [open, rows, unknownTypes, circleText, circleReady,
     meridiansText, meridiansDot, loaded,
     store?.lastCircleResult ?? null,
     store?.lastExchangeCode ?? null,
     store?.meridiansResult ?? null]);
  return { open, loaded, rows, unknownTypes,
           circleLv, circleView, circleReady, circleText,
           meridiansLevel, meridiansLevelSource,
           meridiansView, meridiansDot, meridiansText,
           lastCircleResult: store?.lastCircleResult ?? null,
           lastExchangeCode: store?.lastExchangeCode ?? null,
           meridiansResult: store?.meridiansResult ?? null,
           summaryText, signature };
}
