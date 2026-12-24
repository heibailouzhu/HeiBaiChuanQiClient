// 成就/勋章面板纯逻辑 (离线, 不连服务器):
// AchievementStore 当前页列表/页红点/勋章 + 配置三表
// (AchievePageConfig 页签 / AchieveConfig 成就名文案
// 奖励 / MedalConfig 勋章行) -> 页签行 (红点标记同旧
// AchieveOptTarBtnItemView findPageIndex) + 成就行
// (排序同旧 getAchievementList, 进度文案同旧
// AchievementItemView) + 勋章节 (当前/下一勋章物品名
// 走 StdItems, 条件行 achievesState 拼「完成成就：」
// 前缀同旧 AchievementView.initMadel; 等级/开服天数/
// 转生条件行需玩家属性与开服天数, 本层只透出配置
// nextlevel/openday/circle 不判达成, 标注)。
// 切片页只负责 DOM 与点击发包。列表只含最近拉取的
// 一页: 选中页与 Store.pageIndex 不一致时行空并透出
// stalePage, 不拿别页数据冒充。
import { achievementProgress } from "./achievement.mjs";

export function achievementPanelStateFor({ achievements = null,
                                           tables = null,
                                           open = false,
                                           page = null,
                                           selectedId = null } = {}) {
  const store = achievements;
  const pageRows = tables?.achievePageRows?.() ?? [];
  const pages = pageRows.map((row) => ({
    id: row.id, name: row.page ?? `页${row.id}`,
    red: store?.pageRed(row.id) ?? 0,
  }));
  const activePage = page ?? store?.pageIndex
    ?? pages[0]?.id ?? null;
  const stalePage = !!(store?.loaded && activePage != null
    && store.pageIndex !== activePage);
  const entries = store?.loaded && !stalePage
    ? store.sortedList() : [];
  const rowFor = (entry) => {
    const view = tables?.achievementView(activePage, entry.id)
      ?? null;
    const progress = achievementProgress(entry);
    const name = view?.name ?? `成就${entry.id}`;
    const stateText = entry.nSate === 1 ? "可领取"
      : entry.nSate === 0 ? "未达成" : "已领取";
    return {
      id: entry.id, name, unknown: !view,
      achievement: view?.achievement ?? null,
      nSate: entry.nSate, stateText,
      claimable: entry.nSate === 1,
      progressText: progress.text, reached: progress.reached,
      display: `${name} ${progress.text} ${stateText}`,
    };
  };
  const rows = entries.map(rowFor);
  const selEntry = selectedId != null
    ? entries.find((e) => e.id === selectedId) ?? null : null;
  const selView = selectedId != null
    ? tables?.achievementView(activePage, selectedId) ?? null
    : null;
  const selected = selectedId != null && (selEntry || selView) ? {
    id: selectedId,
    name: selView?.name ?? `成就${selectedId}`,
    achievement: selView?.achievement ?? null,
    award: selView?.award ?? [],
    preachievement: selView?.preachievement ?? null,
    nSate: selEntry?.nSate ?? null,
    claimable: selEntry?.nSate === 1,
    progressText: selEntry
      ? achievementProgress(selEntry).text : null,
  } : null;
  const medalLevel = store?.curMedalLevel ?? null;
  const medalView = medalLevel != null
    ? tables?.medalView(medalLevel) ?? null : null;
  const medal = {
    loaded: !!store?.medalLoaded,
    level: medalLevel,
    upResult: store?.medalUpResult ?? null,
    view: medalView,
    conditions: (store?.achievesState ?? []).map((s) => ({
      id: s.id, state: s.state, type: s.type, name: s.name,
      content: s.name ? `完成成就：${s.name}` : null,
      display: `${s.name ? `完成成就：${s.name}` : `成就${s.id}`}`
        + ` ${s.state ? "已满足" : "未满足"}`,
    })),
  };
  const loaded = !!store?.loaded;
  const claimable = rows.filter((r) => r.claimable).length;
  const summaryText = loaded
    ? `成就 页${store.pageIndex} ${rows.length} 条`
      + (claimable ? ` 可领取${claimable}` : "")
      + (store.pageReds.length
          ? ` 红点页[${store.pageReds.join(",")}]` : "")
    : "成就未加载";
  const signature = JSON.stringify(
    [open, activePage, pages, rows, selected, medal]);
  return { open, loaded, pages, activePage, stalePage, rows,
           claimable, selected, medal, summaryText, signature };
}
