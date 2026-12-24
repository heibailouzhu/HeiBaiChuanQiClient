// 队伍消息解码与状态折叠 (离线, 不连服务器)
// 证据: main.min app.Qskf (Team 系统 sys16, 注册 11 条:
//   1/2/3/4/5/6/7/9/11/12/14), app.TeamData/NearTeamData/
//   TeamCommonData, app.TeamMainView (页签/踢人/申请/邀请/
//   退队/自动组队与组队确认开关), 主界面任务栏队伍页
//   (isTeam 开关 + onSendGetTeamState)。
// 真实字节: 零区两份 fixture 均无 sys16, 本层为合成包
// 验证, 真实字节待楼主批准零区实测核对。
//
// 未定性/旧客户端怪癖 (原样透出, 不编造):
// - 16/9 名为 IsTeam, 回包 byte 实际驱动 autoTeamCB/isTeam
//   开关 (1=自动组队开), 不是"是否在队伍中"。
// - 组队确认开关 myTeamConfirmState 在旧客户端从未被赋值,
//   16/14 发送后无任何回读, 开关初始恒关; 本层只透出
//   发送 API, 面板本地状态标注无回读。
// - 16/14 邀请确认弹窗同意后发的是 16/4 申请加入
//   (onSendApplyJoinTeam 第二参被忽略), 不是专用同意包。
// - superLv 字段语义未核 (疑似超凡/神装等级), 原样透出。
// - sceneId 旧客户端经 Scenes 配置表解场景名, 配置消费层
//   尚未接 Scenes 表, 本层只透出 sceneId。

// TeamData (16/1 成员 / 16/2 新增 / 16/12 在线状态更新共用)
export function decodeTeamMember(r) {
  return {
    roleId: r.u32(),
    nickName: r.string(),
    level: r.i32(),
    turn: r.i8(),        // 转生
    profession: r.i8(),  // 1战士/2法师/3道士
    sex: r.i8(),
    online: r.i8(),
    sceneId: r.i32(),
    maxHP: r.u32(),
    curHP: r.u32(),
    superLv: r.u32(),
  };
}
// NearTeamData (16/11 附近队伍: 队长条目 + teamNum 人数)
export function decodeNearTeam(r) {
  return {
    roleId: r.u32(),
    nickName: r.string(),
    level: r.i32(),
    turn: r.i8(),
    teamNum: r.i8(),
    guildName: r.string(),
  };
}

// 排序同旧客户端 Qskf.sort: 队长在前, 其次在线在前,
// 再按等级降序 (旧实现等值返回 undefined, 这里返回 0)。
export function sortTeamMembers(members, leaderId) {
  return [...members].sort((a, b) => {
    if (a.roleId === leaderId) return -1;
    if (b.roleId === leaderId) return 1;
    if (!!a.online !== !!b.online) return a.online ? -1 : 1;
    return b.level - a.level;
  });
}

// 队伍状态: 成员/队长/附近队伍/入队申请/组队邀请/自动
// 组队开关。申请 (16/4, 旧 inviteList) 与邀请 (16/14,
// 旧客户端只弹确认框不存表) 分开存, 面板分别展示;
// 同 roleId 重复申请/邀请去重替换 (旧客户端直接 push,
// 会话层回复后按 roleId 移除)。
export class TeamStore {
  constructor() {
    this.members = [];
    this.leaderId = null;
    this.loaded = false;       // 收到过 16/1 全量
    this.nearTeams = [];
    this.nearLoaded = false;   // 收到过 16/11
    this.autoTeam = null;      // 16/9 原始 byte, 1=自动组队开
    this.applications = [];    // {roleId, nickName, timer}
    this.invites = [];         // {inviteId, inviteName}
    this.lastApplicationRoleId = null; // 旧 curRequestTeamRoleId
    this.lastRemovedRoleId = null;     // 旧 delRoleId
  }
  get size() { return this.members.length; }
  get inTeam() { return this.members.length > 0; }
  member(roleId) {
    return this.members.find((m) => m.roleId === roleId) ?? null;
  }
  isLeader(roleId) {
    return roleId != null && this.leaderId === roleId;
  }
  removeApplication(roleId) {
    const i = this.applications.findIndex((a) => a.roleId === roleId);
    if (i >= 0) this.applications.splice(i, 1);
    return i >= 0;
  }
  removeInvite(inviteId) {
    const i = this.invites.findIndex((a) => a.inviteId === inviteId);
    if (i >= 0) this.invites.splice(i, 1);
    return i >= 0;
  }
  clear() {
    this.members = [];
    this.leaderId = null;
    this.loaded = false;
    this.nearTeams = [];
    this.nearLoaded = false;
    this.autoTeam = null;
    this.applications = [];
    this.invites = [];
    this.lastApplicationRoleId = null;
    this.lastRemovedRoleId = null;
  }
  // 派发 sys16; 未知 msg 返回 null (调用方计数)。
  apply(sys, msg, r) {
    if (sys !== 16) return null;
    switch (msg) {
      case 1: { // 我的队伍全量: count:i8, TeamData[count],
                // count>0 时尾随 leaderId:u32
        const count = r.i8(), members = [];
        for (let i = 0; i < count; i++) members.push(decodeTeamMember(r));
        this.leaderId = count > 0 ? r.u32() : null;
        this.members = sortTeamMembers(members, this.leaderId);
        this.loaded = true;
        return { type: "team-list", members: this.members,
                 leaderId: this.leaderId, count };
      }
      case 2: { // 新增成员 (旧直接 push; 同 id 替换防重复行)
        const member = decodeTeamMember(r);
        const i = this.members.findIndex((m) => m.roleId === member.roleId);
        if (i >= 0) this.members[i] = member;
        else this.members.push(member);
        this.members = sortTeamMembers(this.members, this.leaderId);
        return { type: "team-member-add", member, replaced: i >= 0 };
      }
      case 3: case 6: { // 移除成员 / 成员下线 (同一 handler)
        const roleId = r.u32();
        this.lastRemovedRoleId = roleId;
        const i = this.members.findIndex((m) => m.roleId === roleId);
        if (i >= 0) this.members.splice(i, 1);
        return { type: "team-member-remove", roleId, existed: i >= 0,
                 via: msg === 6 ? "logout" : "del" };
      }
      case 4: { // 他人申请加入我的队伍: roleId, nickName;
                // timer=15 为旧客户端本地倒计时秒数
        const roleId = r.u32(), nickName = r.string();
        this.lastApplicationRoleId = roleId;
        this.removeApplication(roleId);
        const application = { roleId, nickName, timer: 15 };
        this.applications.push(application);
        return { type: "team-application", application };
      }
      case 5: { // 设置队长: roleId
        this.leaderId = r.u32();
        this.members = sortTeamMembers(this.members, this.leaderId);
        return { type: "team-leader", leaderId: this.leaderId };
      }
      case 7: { // 解散队伍 (无载荷; 旧只清成员表并关面板,
                // 这里连队长与待处理申请一并清, 邀请保留)
        const hadMembers = this.members.length;
        this.members = [];
        this.leaderId = null;
        this.applications = [];
        return { type: "team-destroy", hadMembers };
      }
      case 9: { // 自动组队开关状态 byte (见文件头怪癖)
        this.autoTeam = r.i8();
        return { type: "team-state", autoTeam: this.autoTeam,
                 auto: this.autoTeam === 1 };
      }
      case 11: { // 附近队伍: count:i8, NearTeamData[count]
        const count = r.i8(), teams = [];
        for (let i = 0; i < count; i++) teams.push(decodeNearTeam(r));
        this.nearTeams = teams;
        this.nearLoaded = true;
        return { type: "team-near-list", teams, count };
      }
      case 12: { // 成员在线状态更新: 整条 TeamData 原地替换
                 // (不在表中则不新增, 同旧客户端)
        const member = decodeTeamMember(r);
        const i = this.members.findIndex((m) => m.roleId === member.roleId);
        if (i >= 0) this.members[i] = member;
        return { type: "team-member-update", member, existed: i >= 0 };
      }
      case 14: { // 收到组队邀请: inviteId, inviteName;
                 // 任一为空旧客户端直接忽略 (这里透出事件)
        const inviteId = r.u32(), inviteName = r.string();
        if (!inviteId || !inviteName)
          return { type: "team-invite-ignored", inviteId, inviteName };
        this.removeInvite(inviteId);
        const invite = { inviteId, inviteName };
        this.invites.push(invite);
        return { type: "team-invite", invite };
      }
      default: return null;
    }
  }
}
