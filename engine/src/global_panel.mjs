// 全局面板纯逻辑 (离线, 不连服务器):
// GlobalStore (开服天数/服务器时间/各转人数/
// 附近玩家/排行榜/沙城/行会榜/摇钱树/累计
// 在线/QQ蓝钻/激活码/改名/假人) + 配置表
// (SystemOpen 开放判定/Office/Moneytree/
// OnlineTime) -> 分区行 + 红点透出。
// 切片页只负责 DOM 与点击发包 (打开按旧
// 行为拉 26/45 各转人数 + 26/44 附近玩家 +
// 26/68 摇钱树, 按钮拉排行榜/沙城/行会榜/
// 累计在线)。等级/转生/余额未注入时开放
// 判定与红点透出 null 不冒充; 第三方文本
// 过滤/上报/平台跳转不复刻 (见 global.mjs)。

export function globalPanelStateFor({
    globalData = null, tables = null,
    open = false, level = null, circle = null,
    office = null, balanceFor = null,
    nowMs = null } = {}) {
  const store = globalData;
  const loaded = store?.loaded ?? {};
  const sectionOpenDay = loaded[28]
    ? store.sectionOpenDay : null;
  const serverTimeMs = loaded[8]
    ? store.serverTimeMs(nowMs ?? undefined)
    : null;
  const summaryText = store
    ? `区服${loaded[28] ? store.serverID : "未知"}`
      + ` 开服${sectionOpenDay != null
          ? `${sectionOpenDay}天` : "未知"}`
      + ` 洗红名${store.washRedNameCount
          ?? "未知"}次`
      + ` 大地图活动${store.isLargeMapAct}`
      + `${serverTimeMs != null
          ? ` 服务器时间${new Date(serverTimeMs)
              .toISOString()}` : ""}`
    : "全局数据未加载";
  const roleCircleRows = (store
    ?.roleCircleRows() ?? []).map((r) => ({
      level: r.level, count: r.count,
      display: `${r.level}转 ${r.count}人`,
    }));
  const nearRows = (store?.nearPlayerList ?? [])
    .map((p) => ({
      roleId: p.roleId, name: p.nickName,
      level: p.level, turn: p.turn,
      display: `${p.nickName} Lv.${p.level}`
        + ` ${p.turn}转`
        + `${p.guild ? ` <${p.guild}>` : ""}`,
    }));
  const rankRows = (store?.rankList?.list ?? [])
    .map((p) => ({
      rank: p.rank, playerId: p.playerId,
      name: p.name, level: p.level,
      circle: p.circle,
      display: `#${p.rank} ${p.name}`
        + ` Lv.${p.level} ${p.circle}转`
        + `${p.guildName
            ? ` <${p.guildName}>` : ""}`
        + `${p.otherInfo ? " (含详情)" : ""}`,
    }));
  const shabakRows = (store?.shabakList ?? [])
    .map((e) => ({
      type: e.type, isHave: e.isHave,
      name: e.otherInfo?.name ?? null,
      display: `沙城 type${e.type}`
        + `${e.otherInfo
            ? ` ${e.otherInfo.name}` : " 无"}`,
    }));
  const guildRankRows =
    (store?.guildRankList ?? []).map((g) => ({
      rank: g.rank, guildID: g.guildID,
      name: g.name, level: g.level,
      display: `#${g.rank} ${g.name}`
        + ` Lv.${g.level}`,
    }));
  const dummyRows = (store?.dummyRecogArray
    ?? []).map((rid) => {
      const d = store.dummyChars[rid] ?? null;
      return { rid, name: d?.name ?? null,
        hidden: !!store.dummyHidden[rid],
        display: d
          ? `假人 ${d.name} Lv.${d.level}`
            + ` ${d.circle}转 (${d.x},${d.y})`
          : `假人 rid${rid} 未拉属性` };
    });
  // SystemOpen 开放判定 (openLevel/openCircle/
  // openDay 三门槛, 等级/转生未注入透出 null)
  const systemRows = (tables?.systemOpenRows?.()
    ?? store?.systemOpenRows() ?? [])
    .map((row) => {
      const state = store
        ? store.isOpenSystemById(row.id, {
            level, circle,
            sectionOpenDay: sectionOpenDay
              ?? store.sectionOpenDay })
        : null;
      return { id: row.id,
        hierarchy: row.hierarchy,
        openLevel: row.openLevel,
        openCircle: row.openCircle,
        openDay: row.openDay,
        name: row.name ?? null, state,
        display: `系统${row.id}`
          + ` 层级${row.hierarchy}`
          + ` ${row.openLevel}级`
          + `/${row.openCircle}转`
          + `/开服${row.openDay}天`
          + ` ${state == null ? "未知"
              : state ? "已开放" : "未开放"}` };
    });
  const cashCowRed = store
    ? store.redCashCow({ balanceFor,
        zsLevel: circle, level,
        sectionOpenDay: sectionOpenDay
          ?? store.sectionOpenDay })
    : null;
  const cumulativeRed = store
    ? store.redCumulativeOnline(
        nowMs ?? undefined)
    : null;
  const officeRed = store
    ? store.officeRed({ office, circle, level,
                        balanceFor })
    : null;
  const welfareText = store
    ? `摇钱树${store.cashCowData.times
          ?? "未知"}次`
      + `${cashCowRed ? " 可摇" : ""}`
      + ` 累计在线${store.cumulativeOnlineData
          ? `${store.cumulativeOnlineData.time}秒`
            + `/${store.cumulativeOnlineData.day}天`
          : "未知"}`
      + `${cumulativeRed ? " 可领" : ""}`
      + ` QQ礼包${store.qqGiftInfo
          ? `新手${store.qqGiftInfo.isNoviceGift}`
          : "未知"}`
      + `${store.lastCodeResult != null
          ? ` 激活码结果${store.lastCodeResult}`
          : ""}`
      + `${store.lastChangeNameResult != null
          ? ` 改名结果${store.lastChangeNameResult}`
          : ""}`
      + `${store.lastWorshipResult != null
          ? ` 膜拜结果${store.lastWorshipResult}`
          : ""}`
    : "福利数据未加载";
  const signature = JSON.stringify(
    [open, summaryText, roleCircleRows, nearRows,
     rankRows, shabakRows, guildRankRows,
     dummyRows, systemRows, welfareText,
     cashCowRed, cumulativeRed, officeRed]);
  return { open, summaryText, sectionOpenDay,
           serverID: store?.serverID ?? null,
           serverTimeMs,
           washRedNameCount:
             store?.washRedNameCount ?? null,
           isLargeMapAct:
             store?.isLargeMapAct ?? null,
           roleCircleRows, nearRows, rankRows,
           rankType: store?.rankList?.type
             ?? null,
           shabakRows, guildRankRows, dummyRows,
           systemRows, welfareText,
           cashCowRed, cumulativeRed, officeRed,
           loaded: { ...loaded }, signature };
}
