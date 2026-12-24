// 任务面板纯逻辑 (离线, 不连服务器): TaskStore + 配置表
// taskView -> 面板行 (主线在前), 切片页只负责 DOM。
// 文案含与聊天相同的富文本标记 |C:0x..&T:文本|, 剥纯文本
// 并透出首色; 完整富文本渲染待 UI 定版。
import { stripChatMarkup } from "./chat_panel.mjs";

const plain = (s) => stripChatMarkup(s ?? "").text.trim();

// tasks: TaskStore | null; tables: ConfigTables | null
// (无配置时行名回退「任务<id> 状态<state>」, 不冒充文案)。
export function taskPanelStateFor({ tasks = null, tables = null,
                                    open = false } = {}) {
  const typeOf = (t) => tables?.taskView(t.taskID, t.taskState) ?? null;
  const rows = (tasks ? tasks.list(typeOf) : []).map((t) => {
    const v = typeOf(t);
    const name = v ? plain(v.name) : "";
    const target = v ? plain(v.task) : "";
    const progress = t.taskLimit > 0
      ? `${t.taskValue}/${t.taskLimit}` : "";
    return {
      taskID: t.taskID,
      taskState: t.taskState,
      tasktype: v?.tasktype ?? null,
      isMain: v?.tasktype === 0,
      name: name || `任务${t.taskID}`,
      color: v ? stripChatMarkup(v.name).color : null,
      target,
      desc: v ? plain(v.description) : "",
      npcName: v?.npcName ?? "",
      progress,
      done: t.taskLimit > 0 && t.taskValue >= t.taskLimit,
      flyshoes: t.flyshoes !== 0 || !!v?.flyshoes,
      display: [name || `任务${t.taskID}`, target, progress]
        .filter(Boolean).join(" "),
    };
  });
  const loaded = !!tasks?.loaded;
  const signature = JSON.stringify([
    open, loaded, rows.map((r) => [r.taskID, r.taskState, r.display]),
  ]);
  return {
    open: !!open,
    loaded,
    rows,
    main: rows.find((r) => r.isMain) ?? null,
    summaryText: !loaded ? "任务未加载"
      : rows.length ? `${rows.length} 个任务` : "暂无任务",
    signature,
  };
}
