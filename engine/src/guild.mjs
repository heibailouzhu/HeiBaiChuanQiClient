// 行会消息解码与状态折叠 (离线, 不连服务器)
// 证据: main.min app.bfhrJ (Guild 系统 sys10, 注册 26 条
//   1-26), GuildData/GuildMemberInfo/GuildListInfo/
//   GuildApplyInfo/GuildBuilds/GuildDonateNum/GuildLog/
//   GuildSetData, GuildLeaderType (0成员/1精英/2长老/
//   3副会长/4会长), GuildLogType 1-14, GuildInfoView/
//   GuildNoGuildListView/GuildFunMenuView/GuildDevoteView。
// 真实字节: 零区两份 fixture 均无 sys10, 本层为合成包
// 验证, 真实字节待楼主批准零区实测核对。
//
// 未定性/旧客户端怪癖 (原样透出, 不编造):
// - 8/9/11/12/13/16/17/18 八个 handler 旧客户端为空实现
//   (只触发 UI 刷新回调, 不读载荷); 本层透出 ack 事件
//   并记录剩余字节数, 不猜载荷布局。
// - 10/1 首字节: 1=有行会(带全量), 2=只关 isShowView
//   (不改 isGuild), 其余=无行会; 旧客户端无行会时不
//   清 _guildInfo, 本层保留 info 但 inGuild=false。
// - 10/4 创建结果: state:u8 (0=成功) + guildId:i32;
//   旧客户端成功后对 HUYU37 渠道上报第三方
//   (guildReport37), 自有引擎不复刻。
// - 创建行会/改公告旧客户端在 QQ/YY/37 渠道先经第三方
//   文本过滤/上报才发包, 且改公告有 2021 年渠道时间门
//   (prohibitText), 自有引擎只发游戏包、不复刻。
// - 10/25 为省略提示码 1-5 (language_Omission_txt62-66),
//   文案未核, 只透出 code; 10/26 两字符串为沙巴克
//   城主名/所属行会名 (ShabakRewardsWin.updateName,
//   第六十四步核实), open 发 10/25 查询/领取发 10/24。
// - superLv 字段语义未核 (同队伍), 原样透出。

export const GUILD_POST = {
  COMMON: 0, ELITE: 1, ELDER: 2, ASSIST_LEADER: 3, LEADER: 4,
};
export const GUILD_POST_LABELS = ["成员", "精英", "长老", "副会长", "会长"];
export function guildPostLabel(post) {
  return GUILD_POST_LABELS[post] ?? `职位${post}`;
}
// GuildLogType 1-14 (旧 getConverContent 参数用法见面板)
export const GUILD_LOG_LABELS = {
  1: "创建", 2: "加入", 3: "离开", 4: "踢出", 5: "会长变更",
  6: "任命", 7: "免职", 8: "升级", 9: "弹劾", 10: "宣战",
  11: "被宣战", 12: "捐金币", 13: "捐元宝", 14: "职位提升",
};

// GuildData (10/1 state=1 时)
export function decodeGuildInfo(r) {
  return {
    guildId: r.u32(),
    guildName: r.string(),
    guildLeader: r.string(),
    guildNotice: r.string(),
    guildLevel: r.u16(),
    memberNum: r.i32(),
    memberMaxNum: r.i32(), // 旧字段名 mebmerMaxNum (拼写怪癖)
    guildMoney: r.i32(),
    memberDevote: r.i32(),
    guildJob: r.i8(),          // 自己职位 GUILD_POST
    guildSetIsApprove: r.i8(), // 入会是否需审批
    guildSetLv: r.u16(),       // 入会等级门槛
  };
}
// GuildMemberInfo (10/2)
export function decodeGuildMember(r) {
  return {
    roleId: r.u32(),
    nickName: r.string(),
    level: r.i32(),
    turn: r.i8(),
    job: r.i8(),   // 职业 1战士/2法师/3道士
    sex: r.i8(),
    post: r.i8(),  // GUILD_POST
    devote: r.i32(),
    online: r.i8(),
    loginTime: r.u32(),
    superLv: r.u32(),
  };
}
// GuildListInfo (10/3, 字段序与 GuildData 不同: 名在前)
export function decodeGuildListEntry(r) {
  return {
    guildName: r.string(),
    guildId: r.u32(),
    guildRankId: r.i32(),
    guildLeader: r.string(),
    guildLevel: r.i32(),
    guildNumber: r.i32(),
    guildMaxNum: r.i32(),
    guildDemand: r.i8(),     // 是否需审批
    addGuildLevel: r.i32(),  // 入会等级门槛
    xuanzhanState: r.i8(),   // 宣战状态
    isApply: r.bool(),       // 自己已申请
  };
}
// GuildApplyInfo (10/6 入会申请)
export function decodeGuildApplication(r) {
  return {
    roleId: r.u32(),
    roleName: r.string(),
    level: r.i32(),
    turn: r.i8(),
    job: r.i8(),
    sex: r.i8(),
    superLv: r.u32(),
  };
}
// 成员排序同旧 guildMembersSort: 在线在前, 职位降序,
// 贡献降序 (旧等值返回 undefined, 这里返回 0)。
export function sortGuildMembers(members) {
  return [...members].sort((a, b) => {
    if (!!a.online !== !!b.online) return a.online ? -1 : 1;
    if (a.post !== b.post) return b.post - a.post;
    return b.devote - a.devote;
  });
}
// 行会列表排序同旧 guildSort: 等级降序, 人数降序。
export function sortGuildList(list) {
  return [...list].sort((a, b) =>
    b.guildLevel - a.guildLevel || b.guildNumber - a.guildNumber);
}

// 行会状态: 我的行会/成员/行会列表/入会申请/建筑/捐献
// 次数/日志/宣战列表/红点/各类结果状态。
export class GuildStore {
  constructor() {
    this.info = null;          // GuildData | null
    this.inGuild = null;       // null=未知, 10/1 后 true/false
    this.infoLoaded = false;   // 收到过 10/1
    this.members = [];
    this.membersLoaded = false;
    this.guildList = [];
    this.listLoaded = false;
    this.applications = [];    // 他人入会申请 (10/6)
    this.applicationsLoaded = false;
    this.builds = [];          // {type, level} (10/7)
    this.devoteNums = [];      // {type, num} 今日捐献次数 (10/21)
    this.logs = [];            // GuildLog, 时间降序 (10/23)
    this.declareWarIds = [];   // 宣战对象 guildId[] (10/22)
    this.redPos = null;        // {redType, redIndex, redState} (10/24)
    this.setData = null;       // {isApp, setLv} (10/15)
    this.createResult = null;  // {state, guildId, ok} (10/4)
    this.deleteState = null;   // 10/5, 0=成功
    this.joinApply = null;     // {guildId, state} (10/10)
    this.approveGuildId = null;    // 10/20 申请被批准
    this.declareWarGuildId = null; // 10/19 宣战结果对象
    this.leftGuildState = null;    // 10/14 退会结果
    this.omissionCode = null;      // 10/25 提示码 1-5
    this.pair26 = null;            // 10/26 {a:沙巴克城主,b:所属行会}
  }
  get myPost() { return this.info?.guildJob ?? null; }
  member(roleId) {
    return this.members.find((m) => m.roleId === roleId) ?? null;
  }
  removeApplication(roleId) {
    const i = this.applications.findIndex((a) => a.roleId === roleId);
    if (i >= 0) this.applications.splice(i, 1);
    return i >= 0;
  }
  // 旧 findGuildDonateNum: 按捐献类型查今日已捐次数
  donateNum(type) {
    return this.devoteNums.find((d) => d.type === type)?.num ?? 0;
  }
  isDeclareWar(guildId) { return this.declareWarIds.includes(guildId); }
  // 旧 getGuildRed: redState=2 时无红点, 否则 redType
  get guildRed() {
    if (!this.redPos) return 0;
    return this.redPos.redState === 2 ? 0 : this.redPos.redType;
  }
  clear() { Object.assign(this, new GuildStore()); }
  // 派发 sys10; 未知 msg 返回 null (调用方计数)。
  apply(sys, msg, r) {
    if (sys !== 10) return null;
    switch (msg) {
      case 1: { // 我的行会: state:u8; 1=全量, 2=只关展示
                // 标记, 其余=无行会 (见文件头怪癖)
        const state = r.i8();
        this.infoLoaded = true;
        if (state === 1) {
          this.info = decodeGuildInfo(r);
          this.inGuild = true;
        } else if (state !== 2) {
          this.inGuild = false;
        }
        return { type: "guild-info", state, info: this.info,
                 inGuild: this.inGuild };
      }
      case 2: { // 成员全量: count:i32, GuildMemberInfo[count]
        const count = r.i32(), members = [];
        for (let i = 0; i < count; i++) members.push(decodeGuildMember(r));
        this.members = sortGuildMembers(members);
        this.membersLoaded = true;
        return { type: "guild-members", members: this.members, count };
      }
      case 3: { // 行会列表: count:i32, GuildListInfo[count]
        const count = r.i32(), list = [];
        for (let i = 0; i < count; i++) list.push(decodeGuildListEntry(r));
        this.guildList = sortGuildList(list);
        this.listLoaded = true;
        return { type: "guild-list", guilds: this.guildList, count };
      }
      case 4: { // 创建结果: state:u8 (0=成功), guildId:i32
        const state = r.i8(), guildId = r.i32();
        this.createResult = { state, guildId, ok: state === 0 };
        return { type: "guild-create", ...this.createResult };
      }
      case 5: { // 解散结果: state:u8 (0=成功)
        this.deleteState = r.i8();
        if (this.deleteState === 0) {
          this.inGuild = false;
          this.members = [];
          this.applications = [];
        }
        return { type: "guild-delete", state: this.deleteState,
                 ok: this.deleteState === 0 };
      }
      case 6: { // 入会申请列表: count:i32, GuildApplyInfo[count]
        const count = r.i32(), apps = [];
        for (let i = 0; i < count; i++) apps.push(decodeGuildApplication(r));
        this.applications = apps;
        this.applicationsLoaded = true;
        return { type: "guild-applications",
                 applications: this.applications, count };
      }
      case 7: { // 建筑: count:u8, {type:u8, level:u8}[count]
                // (旧 handler 名 post_Meanager)
        const count = r.i8(), builds = [];
        for (let i = 0; i < count; i++)
          builds.push({ type: r.i8(), level: r.i8() });
        this.builds = builds;
        return { type: "guild-builds", builds, count };
      }
      case 10: { // 申请加入结果: guildId:u32, state:u8
                 // (旧 JoinApplyState=1 直接进会, 0=已发送)
        const guildId = r.u32(), state = r.i8();
        this.joinApply = { guildId, state };
        const entry = this.guildList.find((g) => g.guildId === guildId);
        if (entry && state === 0) entry.isApply = true;
        return { type: "guild-join-apply", guildId, state };
      }
      case 14: { // 退会结果: state:u8
        this.leftGuildState = r.i8();
        return { type: "guild-left", state: this.leftGuildState };
      }
      case 15: { // 入会设置: isApp:u8, setLv:u16
        this.setData = { isApp: r.i8(), setLv: r.u16() };
        return { type: "guild-set-data", ...this.setData };
      }
      case 19: { // 宣战结果对象 guildId:u32
        this.declareWarGuildId = r.u32();
        return { type: "guild-declare-war",
                 guildId: this.declareWarGuildId };
      }
      case 20: { // 入会申请被批准: guildId:u32
        this.approveGuildId = r.u32();
        return { type: "guild-approve-success",
                 guildId: this.approveGuildId };
      }
      case 21: { // 今日捐献次数: count:u8, {type:u8,num:u8}[count]
        const count = r.i8(), nums = [];
        for (let i = 0; i < count; i++)
          nums.push({ type: r.i8(), num: r.i8() });
        this.devoteNums = nums;
        return { type: "guild-donate-nums", devoteNums: nums, count };
      }
      case 22: { // 宣战列表: count:u8, guildId:u32[count]
                 // (旧先清空 declareWarAry 再 push)
        const count = r.i8(), ids = [];
        for (let i = 0; i < count; i++) ids.push(r.u32());
        this.declareWarIds = ids;
        return { type: "guild-war-list", guildIds: ids, count };
      }
      case 23: { // 日志: count:u8, GuildLog[count], 时间降序
        const count = r.i8(), logs = [];
        for (let i = 0; i < count; i++) {
          logs.push({
            logTime: r.u32(), logType: r.i8(),
            name1: r.string(), name2: r.string(),
            par1: r.i32(), par2: r.i32(), index: i,
          });
        }
        logs.sort((a, b) => b.logTime - a.logTime);
        this.logs = logs;
        return { type: "guild-logs", logs, count };
      }
      case 24: { // 红点: redType/redIndex/redState 各 u8
        this.redPos = { redType: r.i8(), redIndex: r.i8(),
                        redState: r.i8() };
        return { type: "guild-red-pos", ...this.redPos };
      }
      case 25: { // 省略提示码 1-5 (文案未核, 只透出)
        this.omissionCode = r.i8();
        return { type: "guild-omission", code: this.omissionCode };
      }
      case 26: { // 沙巴克城主/行会两串 (旧 handler 直接 return 数组)
        this.pair26 = { a: r.string(), b: r.string() };
        return { type: "guild-pair26", ...this.pair26 };
      }
      case 8: case 9: case 11: case 12: case 13:
      case 16: case 17: case 18: {
        // 旧 handler 空实现: 只透出 ack 与剩余字节数
        return { type: "guild-ack", msg, remaining: r.remaining };
      }
      default: return null;
    }
  }
}
