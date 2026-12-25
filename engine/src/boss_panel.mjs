// Boss 面板纯逻辑 (离线, 不连服务器):
// BossStore (bossList/bossTimesDic/归属/结果)
// + 配置五表 (BossConfig/ShenZhuang/Monster/
// Scenes/Props 经 tables.bossView) + 自己等级
// (AP_LEVEL, mold6 页签/红点门槛) -> 页签
// (旧 getRankTab) + 当前页签行 (旧
// BossListView.creatItem + getNoRepeat 去重)
// + 选中详情 (describe/掉落/消耗/门槛) +
// 归属/次数/战斗结果透出。切片页只负责
// DOM 与点击发包 (49/1 拉列表/49/2 前往)。
// 等级/配置未注入时门槛判定透出 null 不
// 冒充; 页签名 boss_tab_* 为资源键未核
// 文案只透出键; describe 原文透出。

import { dedupeBossRows } from "./boss.mjs";

const fmtRefresh = (refreshTime, nowMs) => {
  if (refreshTime == null || nowMs == null) return "";
  const diff = refreshTime - nowMs;
  if (diff <= 0) return "已刷新";
  const sec = Math.floor(diff / 1000);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `刷新倒计时${h > 0 ? `${h}时` : ""}${m}分${s}秒`;
};

export function bossPanelStateFor({
    boss = null, tables = null, open = false,
    level = null, selectedMold = null,
    selectedSerial = null, nowMs = null } = {}) {
  const store = boss;
  const tabs = store?.rankTabs(level) ?? [];
  const tabMolds = tabs.map((t) => t.mold);
  // 当前页签: 选中 mold 须在页签内, 否则首个
  const curMold = selectedMold != null
    && tabMolds.includes(selectedMold)
    ? selectedMold : tabMolds[0] ?? null;
  const entries = curMold != null && store
    ? Object.values(store.listByMold(curMold)) : [];
  // 行构建同旧 creatItem: mold1 无 entityid
  // 字段 (去重互删怪癖), 其余带 entityid
  const rawRows = entries.map((entry) => {
    const vo = entry.bossVo;
    const view = tables?.bossView(vo.serial) ?? null;
    const row = {
      serial: vo.serial, mold: entry.mold,
      name: view?.name ?? null,
      monsterName: view?.monsterName ?? null,
      sceneName: view?.sceneName ?? null,
      icon: view?.icon ?? null,
      hp: view?.hp ?? null,
      vip: view?.vip ?? null,
      delivery: view?.delivery ?? null,
      refreshTime: vo.refreshTime,
      deliveryTime: vo.deliveryTime,
      hpMaxCount: vo.hpMaxCount,
      hpCurrent: vo.hpCurrent,
    };
    row.cfgEntityid = view?.entityid ?? null;
    if (entry.mold !== 1) row.entityid = view?.entityid ?? null;
    return row;
  });
  const deduped = dedupeBossRows(rawRows);
  const rows = deduped.map((row) => {
    // BossItemView 文案口径: mold2/3 刷新倒计时,
    // mold4/5/6 血量, mold1 怪名
    const tail = row.mold === 1
      ? (row.monsterName ?? "")
      : (row.mold === 2 || row.mold === 3)
        ? fmtRefresh(row.refreshTime, nowMs)
        : row.hp != null ? `血量${row.hp}` : "";
    return {
      ...row,
      display: `${row.name ?? `Boss${row.serial}`}`
        + `${row.vip > 0 ? ` VIP${row.vip}` : ""}`
        + `${tail ? ` ${tail}` : ""}`
        + `${row.deliveryTime > 0
            ? ` 可前往${row.deliveryTime}次` : ""}`,
    };
  });
  const selSerial = selectedSerial != null
    && rows.some((r) => r.serial === selectedSerial)
    ? selectedSerial : rows[0]?.serial ?? null;
  const selView = selSerial != null
    ? tables?.bossView(selSerial) ?? null : null;
  const namedText = (list) => list?.length
    ? list.map((c) => `${c.name ?? `物品${c.id}`}`
        + `${c.count > 0 ? `x${c.count}` : ""}`).join(" ")
    : "无";
  const detailText = selView
    ? `${selView.name ?? `Boss${selView.serial}`}`
      + `${selView.sceneName
          ? ` 地图${selView.sceneName}` : ""}`
      + `${selView.hp != null ? ` 血量${selView.hp}` : ""}`
      + `${selView.levellimit != null
          ? ` 需${selView.levellimit}级` : ""}`
      + `${selView.berebornlimit != null
          ? ` 需${selView.berebornlimit}转` : ""}`
      + `${selView.openday != null
          ? ` 开服${selView.openday}天` : ""}`
      + ` 掉落 ${namedText(selView.dropId)}`
      + ` 消耗 ${namedText(selView.consume)}`
      + (selView.describe
        ? ` | ${selView.describe.replace(/\n/g, " ")}` : "")
    : rows.length ? "Boss配置未加载" : "暂无Boss数据(打开拉49/1)";
  const belong = store?.bossBelongVo ?? null;
  const belongText = !belong ? null
    : belong.isBelong === 0
      ? `Boss${belong.nBossid} 无归属`
      : belong.isBelong === 1
        ? `Boss${belong.nBossid} 归属 ${belong.playerName}`
          + `${belong.guildName
              ? ` <${belong.guildName}>` : ""}`
          + ` 血量${belong.currentHp}/${belong.maxHp}`
        : `Boss${belong.nBossid} isBelong=${belong.isBelong}`
          + " 字段未下发(旧怪癖)";
  const times = store?.bossTimesDic ?? {};
  const timesText = Object.keys(times).length
    ? Object.entries(times).map(([k, v]) =>
        `次数[${k}]=${v.bossTimes}`
        + `${v.levelLimt != null
            ? `(需${v.levelLimt}级)` : ""}`).join(" ")
    : null;
  const fight = store?.lastFightResult ?? null;
  const fightText = fight
    ? `战斗结果 ${fight.name} 奖励 `
      + (fight.list.length
        ? fight.list.map((c) => {
            const n = tables?.costNameIcon(c.type, c.id);
            return `${n?.name ?? `物品${c.id}`}x${c.count}`;
          }).join(" ")
        : "无")
    : null;
  const isShowRed = store?.isShowRed(level) ?? null;
  const redDimension = store?.redDimensionBoss(
    nowMs ?? undefined) ?? null;
  const total = store
    ? Object.keys(store.bossList).length : 0;
  const summaryText = total
    ? `共${total}个Boss 页签${tabs.length}`
      + `${isShowRed === 2 ? " 个人红点" : ""}`
      + `${redDimension === 1 ? " 次元时段中" : ""}`
      + `${store?.droppedNoConfig
          ? ` 无配置丢弃${store.droppedNoConfig}` : ""}`
    : "Boss列表未加载";
  const signature = JSON.stringify(
    [open, tabs.map((t) => [t.mold, t.gated]), curMold,
     rows, selSerial, detailText, belongText, timesText,
     fightText, isShowRed, redDimension, summaryText,
     store?.isSuccess ?? null, store?.bossId ?? null]);
  return { open, tabs, curMold, rows,
           selectedSerial: selSerial, detailText,
           belong, belongText, timesText,
           fightText, isShowRed, redDimension,
           total, summaryText, signature,
           isSuccess: store?.isSuccess ?? null,
           bossId: store?.bossId ?? null,
           loaded: total > 0 };
}
