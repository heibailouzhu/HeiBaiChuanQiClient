// 好友面板纯逻辑 (离线, 不连服务器): FriendStore -> 面板行
// (好友/关注/黑名单/申请/仇人), 切片页只负责 DOM 与点击
// 发包。附近页签走 sys26/44 不在本面板 (未接入, 不冒充)。
import { FRIEND_STATE, friendStateLabel } from "./friend.mjs";
import { jobLabel } from "./role_panel.mjs";

const personRow = (f) => ({
  roleId: f.roleId,
  nickName: f.nickName,
  type: f.type,
  online: !!f.online,
  display: [
    f.nickName || `角色${f.roleId}`,
    `Lv${f.level}`,
    f.turn ? `${f.turn}转` : "",
    jobLabel(f.profession),
    f.guild ? `行会 ${f.guild}` : "",
    f.online ? "在线" : "离线",
  ].filter(Boolean).join(" "),
});

// friends: FriendStore | null。
export function friendPanelStateFor({ friends = null,
                                      open = false } = {}) {
  const friendRows = (friends?.friends ?? []).map(personRow);
  const concernRows = (friends?.concernList ?? []).map((f) => ({
    ...personRow(f), color: f.color,
  }));
  const blackRows = (friends?.blackList ?? []).map(personRow);
  const applicationRows = (friends?.applications ?? []).map((a) => ({
    roleId: a.roleId,
    nickName: a.nickName,
    display: [
      a.nickName || `角色${a.roleId}`,
      `Lv${a.level}`,
      jobLabel(a.profession),
      "申请加好友",
    ].join(" "),
  }));
  const reportRows = (friends?.reportList ?? []).map((r) => ({
    roleId: r.roleId,
    nickName: r.nickName,
    display: [
      r.nickName || `角色${r.roleId}`,
      r.sceneID ? `场景${r.sceneID}` : "",
      r.time ? new Date(r.time * 1000).toISOString().slice(0, 16)
        .replace("T", " ") : "",
    ].filter(Boolean).join(" "),
  }));
  const loadedTypes = friends
    ? [...friends.loadedTypes].sort((a, b) => a - b) : [];
  const loaded = loadedTypes.length > 0;
  const summaryText = loaded
    ? `好友 ${friendRows.length}/99 在线 ${friends.onlineCount()}`
      + ` 关注 ${concernRows.length} 黑名单 ${blackRows.length}`
      + ` 申请 ${applicationRows.length} 仇人 ${reportRows.length}`
    : "好友未加载";
  const signature = JSON.stringify([
    open, loadedTypes, friends?.reportLoaded ?? false,
    friendRows, concernRows, blackRows, applicationRows, reportRows,
  ]);
  return {
    open, loaded, loadedTypes,
    loadedLabels: loadedTypes.map(friendStateLabel),
    friendRows, concernRows, blackRows, applicationRows, reportRows,
    summaryText, signature,
  };
}
export { FRIEND_STATE };
