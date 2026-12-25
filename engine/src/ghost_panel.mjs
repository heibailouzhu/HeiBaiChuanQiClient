// 神魔面板纯逻辑 (离线, 不连服务器):
// GhostStore (ghostInfo/共鸣/红点) + 配置
// 四表 (demonsbody/level/const/replace 经
// tables.ghostView) + 自己转生
// (AP_ACTOR_CIRCLE) + 背包神魔结晶数 ->
// 五 pos 行 (旧 GhostView.updateView: 未
// 激活显示 lv0 行/成功率公式/红点) +
// 选中详情 (当前/下一级 attr 与消耗) +
// 共鸣加成/总等级/元宝代替价/称号属性
// 透出。切片页只负责 DOM、点击发包与
// 自动定时 (150ms 同旧)。转生/结晶数/配置
// 未注入时红点透出 null 不冒充; attr
// 文案规则未核只透出 {type,value}。

import { ghostSuccessPct, GHOST_ITEM_ID }
  from "./ghost.mjs";

export function ghostPanelStateFor({
    ghost = null, tables = null, open = false,
    circle = null, itemCount = null,
    selectedPos = null, useYuanbao = false,
    autoPos = null } = {}) {
  const store = ghost;
  const ctx = { circle, itemCount };
  const posList = tables?.ghostPosList()?.length
    ? tables.ghostPosList() : [1, 2, 3, 4, 5];
  const maxLevel = tables?.ghostConstConfig()
    ?.maxlevel ?? null;
  const rows = posList.map((pos) => {
    const info = store?.entry(pos) ?? null;
    const owned = !!info?.nLv; // 旧判 nLv 真值
    const nLv = owned ? info.nLv : 0;
    const nBless = info?.nBless ?? 0;
    const view = tables?.ghostView(pos, nLv) ?? null;
    const isRed = owned ? 0
      : store?.getRed(pos, ctx) ?? null;
    const successPct = ghostSuccessPct(nBless);
    return {
      pos, name: view?.name ?? null,
      nLv, nBless, owned, isRed,
      successPct,
      isMax: maxLevel != null ? nLv >= maxLevel : null,
      attr: view?.attr ?? [],
      cost: view?.cost ?? [],
      display: `${view?.name ?? `神魔${pos}`} Lv.${nLv}`
        + ` 祝福值${nBless} 成功率${successPct}%`
        + `${nBless >= 10000 ? " 满保险" : ""}`
        + `${isRed === 1 ? " 红点" : ""}`,
    };
  });
  const selPos = selectedPos != null
    && rows.some((r) => r.pos === selectedPos)
    ? selectedPos : rows[0]?.pos ?? null;
  const selRow = rows.find((r) => r.pos === selPos)
    ?? null;
  const selView = selPos != null
    ? tables?.ghostView(selPos, selRow?.nLv ?? 0)
      ?? null : null;
  const attrText = (attrs) => attrs?.length
    ? attrs.map((a) => `type${a.type}=${a.value}`)
        .join(" ") : "无";
  const costText = (cost) => cost?.length
    ? cost.map((c) => `${c.name ?? `物品${c.id}`}`
        + `x${c.count}`).join(" ") : "无";
  const detailText = selView
    ? `${selView.name ?? `神魔${selPos}`} Lv.${selView.level}`
      + ` 属性 ${attrText(selView.attr)}`
      + (selView.next
        ? ` -> Lv.${selView.next.level}`
          + ` 属性 ${attrText(selView.next.attr)}`
          + ` 消耗 ${costText(selView.next.cost)}`
        : maxLevel != null
            && selView.level >= maxLevel
          ? " 已满级" : " 无下一级配置")
    : "神魔配置未加载";
  const resonance = store?.resonance() ?? null;
  const totalLevel = store?.totalLevel() ?? 0;
  const replace = tables?.ghostReplaceConfig()
    ?? null;
  const replaceText = replace
    ? `使用元宝代替${replace.itemName
        ?? `物品${replace.itemid}`},`
      + `${replace.price}元宝/个`
      + `${useYuanbao ? " (已开)" : ""}` : null;
  const titleattr = tables?.ghostConstConfig()
    ?.titleattr ?? [];
  const red = store?.getRed(0, ctx) ?? null;
  const loaded = !!store?.loaded;
  const summaryText = loaded
    ? `总等级${totalLevel}`
      + (resonance
        ? ` 均达${resonance.minLv}级`
          + ` 最高${resonance.maxLv}级`
          + (resonance.bonus != null
            ? ` 攻魔道上限+${resonance.bonus}` : "")
        : "")
      + `${itemCount != null
          ? ` 神魔结晶x${itemCount}` : ""}`
      + `${red === 1 ? " 红点" : ""}`
    : "神魔数据未加载(打开拉31/1)";
  const signature = JSON.stringify(
    [open, rows, selPos, detailText, summaryText,
     replaceText, titleattr, useYuanbao, autoPos,
     store?.lastResult ?? null,
     store?.resultCount ?? 0, loaded]);
  return { open, rows, selectedPos: selPos,
           detailText, resonance, totalLevel,
           replace, replaceText, titleattr, red,
           itemId: GHOST_ITEM_ID, itemCount,
           maxLevel, useYuanbao, autoPos,
           summaryText, signature, loaded,
           lastResult: store?.lastResult ?? null,
           resultCount: store?.resultCount ?? 0 };
}
