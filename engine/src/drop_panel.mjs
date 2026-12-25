// 地面掉落面板纯逻辑 (离线, 不连
// 服务器): DropStore (地面掉落表/
// 拾取名单/保护期) + StdItems 配置
// (tables.itemView 名/图标/品质) ->
// 掉落行 (名[极]/货币量/坐标/可捡
// 或保护剩余秒/选中详情) + 汇总
// (总数/可捡数/待飞入名单数)。
// 切片页只负责 DOM 与点击发包
// (选中行本人拾取 15/9/脚下格
// 手动拾取判定/全部可捡发 15/9);
// 旧客户端无掉落面板 (掉落物直接
// 渲染在地图上, 悬停 showDrop 列
// 同格名), 本面板为引擎调试视图,
// live 打开不发包 (15/10/11/12/13
// 全服务端推送, 无拉取包)。
// 配置未注入时物品名透出未加载,
// 货币名/图标档不依赖配置。

export function dropPanelStateFor({
    drop = null, tables = null,
    open = false, selectedPackId = null,
    selfX = null, selfY = null,
    nowMs = Date.now() } = {}) {
  const store = drop;
  if (tables?.itemView && store
      && !store._conf)
    store.setConfProviders({
      itemView: (id) => tables.itemView(id),
    });
  const drops = store
    ? [...store.drops.values()]
        .sort((a, b) => a.packId - b.packId)
    : [];
  const rows = drops.map((d) => {
    const view = store.viewOf(d, nowMs);
    const atSelf = selfX != null
      && d.nX === selfX && d.nY === selfY;
    const name = view.name
      ?? `物品${d.packetId}(配置未加载)`;
    return {
      packId: d.packId,
      packetId: d.packetId,
      kind: view.kind,
      name,
      icon: view.icon,
      amount: d.amount,
      nX: d.nX, nY: d.nY,
      isBest: d.isBest,
      pickable: view.pickable,
      protectRemainMs: view.protectRemainMs,
      atSelf,
      display: `${name}`
        + `${view.kind !== "item"
            ? ` x${d.amount}` : ""}`
        + ` (${d.nX},${d.nY})`
        + `${atSelf ? " 脚下" : ""}`
        + `${view.pickable
            ? " 可捡"
            : ` 保护${Math.ceil(
                view.protectRemainMs
                / 1000)}秒`}`,
    };
  });
  const selected = selectedPackId != null
    ? rows.find((r) => r.packId
        === selectedPackId) ?? null
    : rows.find((r) => r.atSelf)
      ?? rows[0] ?? null;
  const pickableCount =
    rows.filter((r) => r.pickable).length;
  const pending = store?.pickUp.length ?? 0;
  const detailText = selected
    ? `${selected.display}`
      + ` packId${selected.packId}`
      + ` packetId${selected.packetId}`
      + `${selected.icon
          ? ` 图标${selected.icon}` : ""}`
      + `${selected.isBest
          ? ` isBest${selected.isBest}` : ""}`
    : store?.loaded
      ? "地面无掉落"
      : "掉落未下发(15/10)";
  const summaryText =
    `地面掉落${rows.length}件`
    + ` 可捡${pickableCount}`
    + ` 待飞入名单${pending}`
    + `${store?.petAnimCount
        ? ` 宠物拾取${store.petAnimCount}次`
        : ""}`;
  const signature = JSON.stringify(
    [open, rows, detailText, summaryText,
     selected?.packId ?? null,
     store?.loaded ?? false]);
  return { open, rows, selected,
           detailText, summaryText,
           pickableCount, pending,
           loaded: !!store?.loaded,
           signature };
}
