// 行会面板纯逻辑 (离线, 不连服务器): GuildStore -> 面板行
// (我的行会/成员/行会列表/入会申请/建筑/日志),
// 切片页只负责 DOM 与点击发包。
import { guildPostLabel, GUILD_LOG_LABELS } from "./guild.mjs";
import { jobLabel } from "./role_panel.mjs";

// 日志一行文案: 按旧 getConverContent 参数用法拼纯文本
// (旧走 language 模板+富文本标记, 模板原文未逐条核,
//  这里只拼已核参数, 不冒充旧文案)。
export function guildLogText(log) {
  const label = GUILD_LOG_LABELS[log.logType] ?? `事件${log.logType}`;
  const parts = [label];
  if (log.name1) parts.push(log.name1);
  if (log.name2) parts.push(`-> ${log.name2}`);
  if ([6, 7, 9, 14].includes(log.logType))
    parts.push(guildPostLabel(log.par1));
  else if (log.logType === 8) parts.push(`${log.par1}级`);
  else if ([12, 13].includes(log.logType)) parts.push(String(log.par1));
  return parts.join(" ");
}

// guild: GuildStore | null; selfRoleId: 自己角色 id。
export function guildPanelStateFor({ guild = null, open = false,
                                     selfRoleId = null } = {}) {
  const info = guild?.info ?? null;
  const inGuild = guild?.inGuild ?? null;
  const memberRows = (guild?.members ?? []).map((m) => ({
    roleId: m.roleId,
    nickName: m.nickName,
    post: m.post,
    postLabel: guildPostLabel(m.post),
    online: !!m.online,
    isSelf: selfRoleId != null && m.roleId === selfRoleId,
    display: [
      guildPostLabel(m.post),
      m.nickName || `角色${m.roleId}`,
      `Lv${m.level}`,
      m.turn ? `${m.turn}转` : "",
      jobLabel(m.job),
      `贡献${m.devote}`,
      m.online ? "在线" : "离线",
    ].filter(Boolean).join(" "),
  }));
  const guildRows = (guild?.guildList ?? []).map((g) => ({
    guildId: g.guildId,
    guildName: g.guildName,
    isApply: !!g.isApply,
    xuanzhanState: g.xuanzhanState,
    isWar: guild?.isDeclareWar(g.guildId) ?? false,
    display: [
      g.guildName || `行会${g.guildId}`,
      `${g.guildLevel}级`,
      `会长 ${g.guildLeader}`,
      `${g.guildNumber}/${g.guildMaxNum}人`,
      g.guildDemand ? "需审批" : "免审批",
      g.addGuildLevel ? `${g.addGuildLevel}级可入` : "",
      g.isApply ? "已申请" : "",
    ].filter(Boolean).join(" "),
  }));
  const applicationRows = (guild?.applications ?? []).map((a) => ({
    roleId: a.roleId,
    roleName: a.roleName,
    display: [
      a.roleName || `角色${a.roleId}`,
      `Lv${a.level}`,
      a.turn ? `${a.turn}转` : "",
      jobLabel(a.job),
      "申请加入",
    ].filter(Boolean).join(" "),
  }));
  const buildRows = (guild?.builds ?? []).map((b) => ({
    type: b.type, level: b.level,
    display: `建筑${b.type} ${b.level}级`,
  }));
  const logRows = (guild?.logs ?? []).map((l) => ({
    logTime: l.logTime, logType: l.logType,
    display: guildLogText(l),
  }));
  const loaded = !!guild?.infoLoaded;
  const signature = JSON.stringify([
    open, loaded, inGuild, info?.guildId ?? null,
    info?.guildNotice ?? null, info?.memberNum ?? null,
    memberRows.map((r) => [r.roleId, r.display]),
    guildRows.map((r) => [r.guildId, r.display, r.isWar]),
    applicationRows.map((r) => r.roleId),
    buildRows.map((r) => r.display),
    logRows.map((r) => [r.logTime, r.display]),
    guild?.guildRed ?? 0,
    !!guild?.membersLoaded, !!guild?.listLoaded,
    !!guild?.applicationsLoaded,
  ]);
  return {
    open: !!open,
    loaded,
    inGuild,
    info,
    myPost: guild?.myPost ?? null,
    myPostLabel: guild?.myPost == null ? "" : guildPostLabel(guild.myPost),
    membersLoaded: !!guild?.membersLoaded,
    listLoaded: !!guild?.listLoaded,
    applicationsLoaded: !!guild?.applicationsLoaded,
    memberRows, guildRows, applicationRows, buildRows, logRows,
    guildRed: guild?.guildRed ?? 0,
    summaryText: !loaded ? "行会未加载"
      : inGuild && info
        ? `${info.guildName} ${info.guildLevel}级 `
          + `${info.memberNum}/${info.memberMaxNum}人 `
          + `我的职位 ${guildPostLabel(info.guildJob)}`
        : inGuild === false ? "未加入行会" : "行会状态未知",
    signature,
  };
}
