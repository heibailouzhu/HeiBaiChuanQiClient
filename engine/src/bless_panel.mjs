// 祝福面板纯逻辑 (离线, 不连服务器):
// BlessStore 回包值/派生 + 配置两表
// (BlessConfig 星级行/BlesseConstConfig 常量)
// + 自己属性 (祝福值 AP_ZJ_VALUE 84/转生
// AP_ACTOR_CIRCLE 79) + 背包祝福油数 -> 当前
// 星级/进度/消耗/红点/自动资格 + 星级行列表
// (选中详情为该星 need/blessdown/attrs 与下一
// 星对照, 同旧 blessDatas attrsCur/attrsNext
// 并排) + 他人祝福值只读透出 (旧
// OtherPlayerBlessView)。切片页只负责 DOM、
// 点击发包与自动定时 (150ms 同旧)。祝福值/
// 油数/VIP 未注入时判定透出 null 不冒充;
// attrs 文案规则未核只透出 {type,value}。
// 单次按钮旧无油数拦截恒发包 (油<1 先开获取
// 途径窗仍发), 本层只透出 canBless/affordable
// 供显示不拦发包。

export function blessPanelStateFor({
    bless = null, tables = null, open = false,
    blessValue = null, itemCount = null,
    vipLevel = null, circle = null,
    selectedLevel = null, otherValue = null,
    autoOn = false } = {}) {
  const store = bless;
  const view = tables?.blessView(blessValue) ?? null;
  const level = view?.level
    ?? store?.starLevel(blessValue) ?? null;
  const progressPct = view?.progressPct
    ?? store?.progress(blessValue).progressPct ?? null;
  const isMax = view?.isMax
    ?? store?.progress(blessValue).isMax ?? null;
  const icons = store?.starIcons(level) ?? null;
  const cost = view?.cost ?? null;
  const costName = cost?.name ?? null;
  const needCount = store?.needItemCount(blessValue) ?? null;
  const ctx = { blessValue, itemCount, vipLevel, circle };
  const canBless = store?.canBless(ctx) ?? null;
  const canAuto = store?.canAuto(ctx) ?? null;
  const canBless2 = store?.canBless2(ctx) ?? null;
  // 星级行: 配置行 + 当前星标记; 无配置为空
  // (名/数值不编造)。
  const confRows = tables?.blessConfRows() ?? [];
  const rows = confRows.map((row) => ({
    level: row.level,
    needBlessValue: row.needBlessValue ?? null,
    blessdown: row.blessdown ?? null,
    attrs: row.attrs ?? [],
    isCurrent: level != null && row.level === level,
    display: `${row.level}星 需祝福值${row.needBlessValue}`
      + `${row.blessdown > 0 ? ` 掉${row.blessdown}点` : ""}`
      + `${level != null && row.level === level
          ? " 当前" : ""}`,
  }));
  // 选中详情: 默认当前星; 选中行与下一星对照
  // (旧 attrsCur/attrsNext 并排, 文案未核透出
  // 原始 attrs)。
  const selLevel = selectedLevel ?? level;
  const selRow = rows.find((r) => r.level === selLevel) ?? null;
  const selNext = selLevel != null
    ? rows.find((r) => r.level === selLevel + 1) ?? null
    : null;
  const attrText = (attrs) => attrs.length
    ? attrs.map((a) => `type${a.type}=${a.value}`).join(" ")
    : "无";
  const detailText = selRow
    ? `${selRow.level}星 需祝福值${selRow.needBlessValue}`
      + `${selRow.blessdown > 0
          ? ` 失败掉${selRow.blessdown}点` : ""}`
      + ` 属性 ${attrText(selRow.attrs)}`
      + (selNext
        ? ` -> ${selNext.level}星 需${selNext.needBlessValue}`
          + ` 属性 ${attrText(selNext.attrs)}`
        : " 已满星")
    : "星级配置未加载";
  const blessText = blessValue == null ? "祝福值未加载"
    : level == null ? `祝福值${blessValue} 星级未加载`
    : `${level}星 祝福值${blessValue}`
      + (view?.next
        ? `/${view.next.needBlessValue} 进度${progressPct}%`
        : isMax ? " 已满星" : "")
      + (icons && icons.lit > 0
        ? ` ${icons.kind === "sun" ? "太阳"
            : icons.kind === "moon" ? "月亮" : "星星"}`
          + `x${icons.lit}` : "")
      // 负祝福值旧 getStarLev 落满星 (怪癖标注)
      + (blessValue < 0 ? " 负值满星(旧怪癖)" : "");
  const costText = cost
    ? `耗${cost.blessone ?? "?"}${costName
        ?? `物品${cost.itemId}`}`
      + `${itemCount != null ? ` (有${itemCount})` : ""}`
      + `${needCount != null && needCount > 1
          ? ` 红点需${needCount}个` : ""}`
    : "";
  const otherLevel = otherValue != null
    ? (tables?.blessView(otherValue).level
       ?? store?.starLevel(otherValue) ?? null)
    : null;
  const otherText = otherValue == null ? null
    : `他人祝福值${otherValue}`
      + (otherLevel != null ? ` ${otherLevel}星` : "");
  const summaryText = blessText
    + (costText ? ` | ${costText}` : "")
    + (canAuto === true ? " | 可自动"
       : canAuto === false ? " | 自动需VIP4或6转" : "");
  const signature = JSON.stringify(
    [open, rows, selLevel, detailText, blessText,
     costText, canBless, canAuto, canBless2, autoOn,
     otherText, store?.lastResult ?? null,
     store?.resultCount ?? 0]);
  return { open, rows, selectedLevel: selLevel,
           detailText, level, blessValue, progressPct,
           isMax, icons, cost, costText, itemCount,
           needCount, canBless, canAuto, canBless2,
           autoOn, otherValue, otherLevel, otherText,
           blessText, summaryText, signature,
           lastResult: store?.lastResult ?? null,
           resultCount: store?.resultCount ?? 0 };
}
