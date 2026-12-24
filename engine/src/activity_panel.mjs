// 活动面板纯逻辑 (离线, 不连服务器): ActivityStore +
// 配置表 -> 面板行 (act/p 两列表, 红点在前), 切片页只
// 负责 DOM 与点击发包 (行按钮拉 25/2 详情)。
import { activityTypeName } from "./activity.mjs";

// info 一行摘要: 只拼已核字段, 不冒充旧活动界面文案。
export function activityInfoText(data) {
  const info = data?.info;
  if (info == null) return data?.unknown ? "详情未解析" : "";
  if (Array.isArray(info)) return `${info.length}项`;
  const parts = [];
  if (info.times != null) parts.push(`次数${info.times}`);
  if (info.sum != null) parts.push(`累计${info.sum} 状态${info.state}`);
  if (info.signdays != null) parts.push(`签到${info.signdays}天`);
  if (info.loginDay != null) parts.push(`登录${info.loginDay}天`);
  if (info.extractCount != null) parts.push(`已抽${info.extractCount}`);
  if (info.myRanking != null)
    parts.push(`我的捐献${info.myDonaTion} 排名${info.myRanking}`);
  if (info.warNum != null && info.score != null)
    parts.push(`战令${info.tokenLv}级 积分${info.score}`);
  if (info.taskArr) parts.push(`任务${info.taskArr.length}项`);
  if (info.item) parts.push(`${info.item.length}项`);
  if (info.index != null && info.timeRaw != null)
    parts.push(`档位${info.index}`);
  if (!parts.length && typeof info === "object")
    parts.push(`${Object.keys(info).length}项`);
  return parts.join(" ");
}

const fmtTime = (sec) => {
  if (!sec) return "";
  const d = new Date(sec * 1000);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getMonth() + 1}-${p(d.getDate())} `
    + `${p(d.getHours())}:${p(d.getMinutes())}`;
};

// activity: ActivityStore | null; tables: ConfigTables | null。
export function activityPanelStateFor({ activity = null, open = false,
                                        tables = null } = {}) {
  const rowsFor = (map, redMap, source) =>
    [...(map?.values() ?? [])].map((data) => {
      const view = tables?.activityView(data.id) ?? null;
      const red = !!(redMap?.[data.id] || data.redDot);
      return {
        id: data.id, source,
        activityType: data.activityType,
        redDot: data.redDot, red,
        endTime: data.endTime,
        display: [
          red ? "[红点]" : "",
          view?.name || `活动${data.id}`,
          data.activityType != null
            ? activityTypeName(data.activityType) : "",
          activityInfoText(data),
          data.endTime ? `至${fmtTime(data.endTime)}` : "",
          view?.isClosed ? "(已关闭)" : "",
        ].filter(Boolean).join(" "),
      };
    }).sort((a, b) =>
      (b.red - a.red) || (a.endTime - b.endTime) || (a.id - b.id));
  const actRows = rowsFor(activity?.activities, activity?.actRed, "act");
  const pRows = rowsFor(activity?.pActivities, activity?.pActRed, "p");
  const loaded = !!(activity?.actLoaded || activity?.pLoaded);
  const signature = JSON.stringify([
    open, loaded, activity?.redCount ?? 0,
    actRows.map((r) => [r.id, r.display]),
    pRows.map((r) => [r.id, r.display]),
    activity?.secretBoxScore ?? 0, activity?.wordsBoxScore ?? 0,
    activity?.materialsBoxScore ?? 0, activity?.warCurrency ?? 0,
    activity?.errors ?? 0,
  ]);
  return {
    open: !!open,
    loaded,
    actLoaded: !!activity?.actLoaded,
    pLoaded: !!activity?.pLoaded,
    actRows, pRows,
    redCount: activity?.redCount ?? 0,
    errors: activity?.errors ?? 0,
    secretScores: activity
      ? { secret: activity.secretBoxScore,
          words: activity.wordsBoxScore,
          materials: activity.materialsBoxScore }
      : null,
    summaryText: !loaded ? "活动未加载"
      : `活动 ${actRows.length} 个 / 常驻 ${pRows.length} 个`
        + (activity.redCount ? ` 红点${activity.redCount}` : ""),
    signature,
  };
}
