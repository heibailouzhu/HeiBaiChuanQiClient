// 兵魂面板纯逻辑 (离线, 不连服务器): SoldierSoulStore 已有
// 条目 + soulWptableConfig 全量 pos -> 兵魂行 (旧
// SoldierSoulWin 页签=pos, Order/Level/UpStar/UpRefine
// 四视图), 切片页只负责 DOM 与点击发包。配置无文字名
// (wpname 是图片名, 名字只在 limitMsg 里), 本层标
// 「兵魂<id>」不解析 limitMsg 编造名字, 配置行原样透出。
// 洗炼待替换派生同旧 UpRefineView.updateViewInfo:
// soulTopLine==soulRefine 时 soulRefine 视为空 (无待替换)。
import { parseSoulAttrString } from "./soldier_soul.mjs";

export function soldierSoulPanelStateFor({ souls = null,
                                           tables = null,
                                           open = false,
                                           selectedId = null } = {}) {
  const owned = new Map(
    (souls ? souls.list() : []).map((e) => [e.soulID, e]));
  const confIds = tables?.soulIds?.() ?? [];
  const ids = [...new Set([...confIds, ...owned.keys()])]
    .sort((a, b) => a - b);
  const pendingRefineOf = (entry) =>
    entry && entry.soulRefine && entry.soulRefine !== entry.soulTopLine
      ? entry.soulRefine : "";
  const rowFor = (id) => {
    const entry = owned.get(id) ?? null;
    const tab = tables?.soulRow(id) ?? null;
    const name = `兵魂${id}`;
    return {
      id, name, owned: !!entry, unknown: !tab,
      order: entry?.soulOrder ?? null,
      star: entry?.soulStar ?? null,
      lv: entry?.soulLv ?? null,
      hasPendingRefine: !!pendingRefineOf(entry),
      display: entry
        ? `${name} ${entry.soulOrder}阶 ${entry.soulStar}星`
          + ` ${entry.soulLv}级`
          + (pendingRefineOf(entry) ? " 待替换洗炼" : "")
        : `${name} 无数据`,
    };
  };
  const rows = ids.map(rowFor);
  const selEntry = selectedId != null
    ? owned.get(selectedId) ?? null : null;
  const selView = selectedId != null
    ? tables?.soulView(selectedId, selEntry) ?? null : null;
  const selected = selectedId != null && (selEntry || selView) ? {
    id: selectedId,
    name: `兵魂${selectedId}`,
    owned: !!selEntry,
    order: selEntry?.soulOrder ?? null,
    star: selEntry?.soulStar ?? null,
    lv: selEntry?.soulLv ?? null,
    maxOrder: selView?.maxOrder ?? null,
    maxStar: selView?.maxStar ?? null,
    maxLevel: selView?.maxLevel ?? null,
    tabImg: selView?.tabImg ?? null,
    wpname: selView?.wpname ?? null,
    ruleid: selView?.ruleid ?? null,
    orderAttr: selView?.orderAttr ?? [],
    starAttr: selView?.starAttr ?? [],
    levelAttr: selView?.levelAttr ?? [],
    nextOrder: selView?.nextOrder ?? null,
    nextStar: selView?.nextStar ?? null,
    nextLevel: selView?.nextLevel ?? null,
    refining: selView?.refining ?? null,
    replaceStar: selView?.replaceStar ?? [],
    replaceRefine: selView?.replaceRefine ?? [],
    soulTopLine: selEntry?.soulTopLine ?? "",
    soulRefine: pendingRefineOf(selEntry),
    topLineAttrs: parseSoulAttrString(selEntry?.soulTopLine ?? ""),
    refineAttrs: parseSoulAttrString(pendingRefineOf(selEntry)),
    hasPendingRefine: !!pendingRefineOf(selEntry),
  } : null;
  const loaded = !!souls?.loaded;
  const summaryText = loaded
    ? `兵魂 已加载 ${owned.size} 把`
    : "兵魂未加载";
  const signature = JSON.stringify([open, rows, selected]);
  return { open, loaded, rows, owned: owned.size,
           selected, summaryText, signature };
}
