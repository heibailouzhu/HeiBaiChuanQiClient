// 队伍面板纯逻辑 (离线, 不连服务器): TeamStore -> 面板行
// (成员队长在前/附近队伍/入队申请/组队邀请/开关状态),
// 切片页只负责 DOM 与点击发包。
// confirmTeam 为本地状态 (旧客户端 myTeamConfirmState 从未
// 被赋值、16/14 无回读): null=未知, 面板如实标注。
import { jobLabel } from "./role_panel.mjs";

// team: TeamStore | null; selfRoleId: 自己角色 id (判队长/
// 自己行, 无则不标); confirmTeam: null | boolean 本地值。
export function teamPanelStateFor({ team = null, open = false,
                                    selfRoleId = null,
                                    confirmTeam = null } = {}) {
  const rows = (team?.members ?? []).map((m) => {
    const isLeader = team.isLeader(m.roleId);
    const hp = m.maxHP > 0 ? `${m.curHP}/${m.maxHP}` : "";
    return {
      roleId: m.roleId,
      nickName: m.nickName,
      level: m.level,
      turn: m.turn,
      profession: m.profession,
      jobLabel: jobLabel(m.profession),
      online: !!m.online,
      sceneId: m.sceneId,
      curHP: m.curHP,
      maxHP: m.maxHP,
      superLv: m.superLv,
      isLeader,
      isSelf: selfRoleId != null && m.roleId === selfRoleId,
      display: [
        isLeader ? "队长" : "",
        m.nickName || `角色${m.roleId}`,
        `Lv${m.level}`,
        m.turn ? `${m.turn}转` : "",
        jobLabel(m.profession),
        hp ? `HP ${hp}` : "",
        m.online ? "在线" : "离线",
      ].filter(Boolean).join(" "),
    };
  });
  const nearRows = (team?.nearTeams ?? []).map((t) => ({
    roleId: t.roleId,
    nickName: t.nickName,
    level: t.level,
    turn: t.turn,
    teamNum: t.teamNum,
    guildName: t.guildName,
    display: [
      t.nickName || `角色${t.roleId}`,
      `Lv${t.level}`,
      t.turn ? `${t.turn}转` : "",
      `队伍${t.teamNum}人`,
      t.guildName ? `行会 ${t.guildName}` : "",
    ].filter(Boolean).join(" "),
  }));
  const applicationRows = (team?.applications ?? []).map((a) => ({
    roleId: a.roleId,
    nickName: a.nickName,
    timer: a.timer,
    display: `${a.nickName || `角色${a.roleId}`} 申请加入队伍`,
  }));
  const inviteRows = (team?.invites ?? []).map((v) => ({
    inviteId: v.inviteId,
    inviteName: v.inviteName,
    display: `${v.inviteName} 邀请您加入组队`,
  }));
  const loaded = !!team?.loaded;
  const autoTeam = team?.autoTeam ?? null;
  const signature = JSON.stringify([
    open, loaded, team?.leaderId ?? null, autoTeam, confirmTeam,
    rows.map((r) => [r.roleId, r.display]),
    nearRows.map((r) => [r.roleId, r.display]),
    applicationRows.map((r) => r.roleId),
    inviteRows.map((r) => r.inviteId),
    !!team?.nearLoaded,
  ]);
  return {
    open: !!open,
    loaded,
    nearLoaded: !!team?.nearLoaded,
    leaderId: team?.leaderId ?? null,
    selfIsLeader: team?.isLeader(selfRoleId) ?? false,
    rows,
    nearRows,
    applicationRows,
    inviteRows,
    autoTeam,
    autoTeamText: autoTeam == null ? "未知"
      : autoTeam === 1 ? "开" : `关(${autoTeam})`,
    confirmTeam,
    confirmTeamText: confirmTeam == null ? "未知(无回读)"
      : confirmTeam ? "开(本地)" : "关(本地)",
    summaryText: !loaded ? "队伍未加载"
      : rows.length ? `${rows.length} 人队伍` : "未组队",
    signature,
  };
}
