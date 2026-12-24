// 邮件面板纯逻辑 (离线, 不连服务器): MailStore -> 面板行
// (time 降序同旧 mysort) + 选中详情, 切片页只负责 DOM 与
// 点击发包。附件物品名依赖 StdItems/NumericalIcon 配置表,
// 本层只透出 wItemId/数量, 不猜名字。
import { MAIL_CAPACITY, mailCanClaim, mailIsComplete,
         mailStateLabel } from "./mail.mjs";

const fmtTime = (sec) => sec
  ? new Date(sec * 1000).toISOString().slice(0, 16).replace("T", " ")
  : "";

// mail: MailStore | null; selectedId: 当前选中邮件 id (可空,
// 空时选中最新一封同旧 onRefreshMail)。
export function mailPanelStateFor({ mail = null, open = false,
                                    selectedId = null } = {}) {
  const list = mail ? mail.sorted() : [];
  const rows = list.map((m) => ({
    id: m.id,
    title: m.title,
    status: m.status,
    stateLabel: mailStateLabel(m),
    unread: m.status === 0,
    canClaim: mailCanClaim(m),
    attachCount: m.items.length,
    display: [
      m.title || `邮件${m.id}`,
      fmtTime(m.time),
      mailStateLabel(m),
      m.items.length ? `附件${m.items.length}` : "",
    ].filter(Boolean).join(" "),
  }));
  const selectedMail = (selectedId != null && mail?.get(selectedId))
    || list[0] || null;
  const selected = selectedMail ? {
    id: selectedMail.id,
    title: selectedMail.title,
    content: selectedMail.content,
    status: selectedMail.status,
    stateLabel: mailStateLabel(selectedMail),
    canClaim: mailCanClaim(selectedMail),
    timeText: fmtTime(selectedMail.time),
    items: selectedMail.items.map(({ type, item }) => ({
      type, wItemId: item.wItemId, count: item.btCount,
      display: `${type === 0 ? "物品" : "数值"}${item.wItemId}`
        + ` x${item.btCount}`,
    })),
  } : null;
  const loaded = !!mail?.loaded;
  const noRead = mail ? mail.getNoReadNum() : 0;
  const canGet = mail ? mail.getCanGetNum() : 0;
  const summaryText = loaded
    ? `邮件 ${rows.length}/${MAIL_CAPACITY} 未读 ${noRead}`
      + ` 可领 ${canGet} 无附件 ${mail.getComNum()}`
    : "邮件未加载";
  const signature = JSON.stringify([
    open, loaded, rows, selected, noRead, canGet,
  ]);
  return {
    open, loaded, rows, selected,
    selectedId: selected?.id ?? null,
    noRead, canGet,
    completeNum: mail ? mail.getCompleteNum() : 0,
    // 旧一键领取门槛: 列表非空且 (未读>0 或 可领>0)
    canClaimAll: rows.length > 0 && (noRead > 0 || canGet > 0),
    // 旧删除已完成门槛: 列表非空且已完成>0
    canDeleteCompleted: rows.length > 0
      && list.some(mailIsComplete),
    summaryText, signature,
  };
}
