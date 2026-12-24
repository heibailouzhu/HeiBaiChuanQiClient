// 时装面板纯逻辑 (离线, 不连服务器): FashionStore 已拥有 +
// FashionattributeConfig 全量行 -> 按 type 分节面板行 (旧
// FashionNewView 页签=type, 列表=该 type 全部配置行, 已拥有
// 标 Lv/佩戴中 dressState), 切片页只负责 DOM 与点击发包。
// 名/消耗/属性依赖配置表 (config_tables fashionView), 无表
// 时只列已拥有并占位时装<id>, 不猜名字。type 文案旧客户端
// 只有 tabImg 图片无文字, 本层标「类型<type>」不编造类名。
export function fashionPanelStateFor({ fashions = null,
                                       tables = null,
                                       open = false,
                                       selectedId = null } = {}) {
  const owned = new Map(
    (fashions ? fashions.list() : []).map((e) => [e.id, e]));
  const types = tables?.fashionTypes?.() ?? [];
  const rowFor = (id, type) => {
    const view = tables?.fashionView(id) ?? null;
    const entry = owned.get(id) ?? null;
    const worn = entry?.state === 1;
    const name = view?.name || `时装${id}`;
    return {
      id, type: view?.type ?? type ?? null, name,
      owned: !!entry, state: entry?.state ?? null,
      lv: entry?.lv ?? null, worn, unknown: !view,
      display: [name,
                entry ? `Lv${entry.lv}` : "未激活",
                worn ? "佩戴中" : ""].filter(Boolean).join(" "),
    };
  };
  let sections;
  if (types.length) {
    sections = types.map((type) => ({
      type, label: `类型${type}`,
      rows: tables.fashionRowsByType(type)
        .map((row) => rowFor(row.id, type)),
    }));
    // 配置外已拥有 id (配置漂移) 单列, 不丢
    const inConf = new Set(sections.flatMap((s) =>
      s.rows.map((r) => r.id)));
    const extra = [...owned.keys()].filter((id) => !inConf.has(id))
      .sort((a, b) => a - b);
    if (extra.length)
      sections.push({ type: null, label: "配置外已拥有",
                      rows: extra.map((id) => rowFor(id, null)) });
  } else {
    sections = [{ type: null, label: "已拥有",
                  rows: [...owned.keys()].sort((a, b) => a - b)
                    .map((id) => rowFor(id, null)) }];
  }
  const selEntry = selectedId != null
    ? owned.get(selectedId) ?? null : null;
  const selView = selectedId != null
    ? tables?.fashionView(selectedId, selEntry?.lv ?? null) : null;
  const selected = selectedId != null
      && (selEntry || selView) ? {
    id: selectedId,
    name: selView?.name || `时装${selectedId}`,
    type: selView?.type ?? null,
    owned: !!selEntry, lv: selEntry?.lv ?? null,
    maxLv: selView?.maxLv ?? null,
    worn: selEntry?.state === 1,
    consume: selView?.consume ?? [],
    attr: selView?.attr ?? [],
    nextConsume: selView?.nextConsume ?? null,
    nextAttr: selView?.nextAttr ?? null,
    displayId: selView?.display ?? null,
    con: selView?.con ?? null,
    itemId: selView?.itemId ?? null,
  } : null;
  const loaded = !!fashions?.loaded;
  const wornCount = [...owned.values()]
    .filter((e) => e.state === 1).length;
  const summaryText = loaded
    ? `时装 已拥有 ${owned.size} 佩戴中 ${wornCount}`
    : "时装未加载";
  const signature = JSON.stringify([open, sections, selected]);
  return { open, loaded, sections, owned: owned.size,
           wornCount, selected, summaryText, signature };
}
