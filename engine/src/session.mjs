// 无头会话状态机: 把帧层/登录/选角/进图/保活/移动/攻击与
// EntityStore+战斗派发合并成一个与传输无关的会话对象。
// 渲染层(浏览器 WebSocket)与无头工具(RawWS)共用: 调用方负责
// 建连, 把收到的每一帧喂 handleFrame(), 把 send 回调发出的字节
// 原样送出 (一帧一包, docs/30c 实证)。本层不连服务器、不存凭证
// 到磁盘、不打日志; account/token 只在内存里供 255/1 与重连重发。
//
// 状态: idle -> await-salt -> await-roles -> roles -> entering
//       -> in-game; 255/1 错误 -> error; handleClose -> closed。
// 契约证据:
// - 握手 FIRST_KEY 后服务端回 salt:u16, 之后每包带 salt,
//   错 salt 服务端立即断开 (docs/30c)。
// - 登录/建角阶段 255/88 空包心跳每 2s, 进游戏停; 游戏中
//   服务端 0/10 约 1s 一次, 客户端回 0/2 timerSec (docs/30b)。
// - pid 从 0 起每包 +1, 重连不清 (docs/30b); 重连走完整
//   255/1 -> 255/2 -> 0/1, 已选角色自动重进图。
// - 走位包坐标是当前格+方向, 服务端步进一格(走)/两格(跑),
//   不广播自己走位, 客户端乐观更新, 被拒时 0/8 纠正
//   (2026-12-23 零区战斗抓包实测)。
// - 普攻发 5/6 锁定目标 (recog+dir), 服务端自动攻击;
//   5/2 是技能施法, skillId=0 被拒。
import * as C from "./codec.mjs";
import { EntityStore, PROP } from "./entity.mjs";
import { applyServerMessage } from "./combat.mjs";
import { BagStore } from "./bag.mjs";
import { EquipStore } from "./equip.mjs";
import { ChatStore } from "./chat.mjs";
import { validateChatSend } from "./chat_panel.mjs";
import { TaskStore, CONVEY_CD_MS } from "./task.mjs";
import { TeamStore } from "./team.mjs";
import { GuildStore } from "./guild.mjs";
import { ActivityStore } from "./activity.mjs";
import { FriendStore, FRIEND_STATE } from "./friend.mjs";
import { MailStore } from "./mail.mjs";
import { TitleStore } from "./title.mjs";
import { FashionStore } from "./fashion.mjs";
import { SoldierSoulStore } from "./soldier_soul.mjs";
import { AchievementStore } from "./achievement.mjs";
import { ShopStore } from "./shop.mjs";
import { CircleStore } from "./circle.mjs";
import { BlessStore } from "./bless.mjs";
import { StrengthenStore } from "./strengthen.mjs";
import { BossStore } from "./boss.mjs";
import { GhostStore } from "./ghost.mjs";
import { WarehouseStore } from "./warehouse.mjs";
import { GlobalStore } from "./global.mjs";
import { RankStore } from "./rank.mjs";
import { FubenStore } from "./fuben.mjs";
import { DropStore } from "./drop.mjs";
import { PrivateDealsStore }
  from "./private_deals.mjs";
import { SettingStore }
  from "./setting.mjs";
import { ForgeStore } from "./forge.mjs";
import { TradeLineStore }
  from "./trade_line.mjs";
import { PetSettingStore,
         nextPetState }
  from "./pet_setting.mjs";
import { PkStore, nextPkModeCycle }
  from "./pk.mjs";
import { KuafuStore } from "./kuafu.mjs";
import { Platform4366Store }
  from "./platform4366.mjs";
import { PLATFORM_QUERY_MSG }
  from "./platform4366_panel.mjs";
import { UnknownDownlinkStore }
  from "./unknown_downlink.mjs";
import { DIR_VECTORS, dirFromVector } from "./scene.mjs";

export const HEARTBEAT_MS = 2000;

export class GameSession {
  // send(bytes): 传输层发送一帧; onEvent(ev): 状态/游戏事件;
  // now(): 毫秒时钟 (测试可注入); isMobile: 旧 iFbP 平台
  // 标志 (sys17 快捷键桌面/手机分包与缩放初值, 默认桌面)。
  constructor({ send, onEvent = () => {}, now = () => Date.now(),
                isMobile = false } = {}) {
    if (typeof send !== "function") throw new TypeError("send callback required");
    this._send = send;
    this._onEvent = onEvent;
    this._now = now;
    this.isMobile = !!isMobile;
    this.state = "idle";
    this.salt = null;
    this.pid = 0;
    this.accountId = null;
    this.roles = [];
    this.roleListTail = []; // 255/2 尾随字节透出 (语义未定性)
    this.selectedRoleId = null;
    this.store = new EntityStore();
    this.map = null;
    this.skills = [];
    this.bag = new BagStore();
    this.equip = new EquipStore();
    this.chat = new ChatStore();
    this._lastChatSentAt = 0;
    this.tasks = new TaskStore();
    this._lastConvey = null; // {taskID, taskState, mapID, at}
    this.team = new TeamStore();
    this.guild = new GuildStore();
    this.activity = new ActivityStore({ now: this._now });
    this.friends = new FriendStore();
    this.mail = new MailStore();
    this.titles = new TitleStore();
    this.fashions = new FashionStore();
    this.soldierSouls = new SoldierSoulStore();
    this.achievements = new AchievementStore();
    this.shop = new ShopStore();
    this.circle = new CircleStore();
    this.bless = new BlessStore();
    this.strengthen = new StrengthenStore();
    this.boss = new BossStore({ now: this._now });
    this.ghost = new GhostStore();
    this.warehouse = new WarehouseStore();
    this.globalData = new GlobalStore(
      { now: this._now });
    this.rank = new RankStore();
    // 26/44 剔除队友 (旧 Qskf.myTeamList)
    this.globalData.setContextProviders({
      teamRoleIds: () =>
        this.team.members.map((m) => m.roleId),
    });
    this.fuben = new FubenStore(
      { now: this._now });
    this.drop = new DropStore(
      { now: this._now });
    this.privateDeals =
      new PrivateDealsStore(
        { now: this._now });
    this.setting = new SettingStore(
      { isMobile: this.isMobile });
    this.forge = new ForgeStore(
      { now: this._now });
    this.tradeLine = new TradeLineStore(
      { now: this._now });
    this.petSetting = new PetSettingStore(
      { now: this._now });
    this.pk = new PkStore();
    this.kuafu = new KuafuStore();
    this.platform4366 =
      new Platform4366Store();
    this.unknownDownlink =
      new UnknownDownlinkStore();
    this.targetRecog = null;
    this.loginError = null;
    this.decodeErrors = 0;
    // 帧统计 (live 实测/诊断): key "sys/msg" ->
    // {count, maxLen, maxRemaining, errors[]};
    // remaining>0 不全是错位 (9/1 零填充等
    // 旧容忍; 255/2 尾随已透出 tail 不计
    // remaining), 逐项判读。
    this.frameStats = new Map();
    this._creds = null; // {account, token, serverId} 仅内存
    this._lastHeartbeatAt = 0;
    this._pendingMove = null;
  }

  _emit(ev) { this._onEvent(ev); return ev; }
  _setState(state) {
    if (this.state === state) return;
    this.state = state;
    this._emit({ type: "state", state });
  }
  _packet(encode, ...args) {
    const bytes = encode(this.salt, this.pid++, ...args);
    this._send(bytes);
    return bytes;
  }

  // 传输层建连成功后调用: 发 FIRST_KEY, 等 salt。
  connect(account, token, serverId = 1) {
    this._creds = { account, token, serverId };
    this.salt = null;
    this._setState("await-salt");
    this._send(C.encodeFirstKey());
  }

  // 断线重连: 传输层重新建连后调用。pid 不清、已选角色保留,
  // 收到 255/2 后自动重发 0/1 (旧客户端 reLogin 行为)。
  reconnect() {
    if (!this._creds) throw new Error("reconnect before connect");
    this.store = new EntityStore();
    this.map = null;
    this.skills = [];
    this.bag = new BagStore();
    this.equip = new EquipStore();
    this.chat = new ChatStore();
    this._lastChatSentAt = 0;
    this.tasks = new TaskStore();
    this._lastConvey = null;
    this.team = new TeamStore();
    this.guild.clear();
    this.activity.clear();
    this.friends.clear();
    this.mail.clear();
    this.titles.clear();
    this.fashions.clear();
    this.soldierSouls.clear();
    this.achievements.clear();
    this.shop.clear();
    this.circle.clear();
    this.bless.clear();
    this.strengthen.clear();
    this.boss.clear();
    this.ghost.clear();
    this.warehouse.clear();
    this.globalData.clear();
    this.rank.clear();
    this.fuben.clear();
    this.drop.clear();
    this.privateDeals.clear();
    this.setting.clear();
    this.forge.clear();
    this.tradeLine.clear();
    this.petSetting.clear();
    this.pk.clear();
    this.kuafu.clear();
    this.platform4366.clear();
    this.unknownDownlink.clear();
    this.targetRecog = null;
    this._pendingMove = null;
    const { account, token, serverId } = this._creds;
    this.connect(account, token, serverId);
  }

  handleClose() {
    this._setState("closed");
    this._emit({ type: "closed" });
  }

  // 登录/建角阶段心跳: 调用方周期 tick (如每 500ms), 到点发 255/88。
  tick(nowMs = this._now()) {
    if (this.state !== "await-roles" && this.state !== "roles") return false;
    if (nowMs - this._lastHeartbeatAt < HEARTBEAT_MS) return false;
    this._lastHeartbeatAt = nowMs;
    this._packet(C.encodeHeartbeat);
    return true;
  }

  enterGame(roleId = this.selectedRoleId ?? this.roles[0]?.id) {
    if (this.state !== "roles") throw new Error(`enterGame in state ${this.state}`);
    if (roleId == null) throw new Error("no role to enter");
    this.selectedRoleId = roleId;
    this._packet(C.encodeEnterGame, this.accountId, roleId);
    this._setState("entering");
  }

  createRole(name, sex, job) {
    if (this.state !== "roles" && this.state !== "await-roles")
      throw new Error(`createRole in state ${this.state}`);
    this._packet(C.encodeCreateRole, name, sex, job);
  }
  randomName(sex) { this._packet(C.encodeRandomName, sex); }

  // 背包: 进图后调用方主动拉 (旧客户端 0/3 后发 8/2+8/12; 本层不自动
  // 发, 避免回放/测试包序被改, live 层决定时机)。useItem 按 series。
  requestBag() {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`requestBag in state ${this.state}`);
    this._packet(C.encodeBagRequest);
    this._packet(C.encodeSurplusUseRequest);
  }
  useItem(series, arg = 0) {
    if (this.state !== "in-game") throw new Error(`useItem in state ${this.state}`);
    this._packet(C.encodeUseItem, series, true, arg);
  }

  // 装备: 进图后调用方主动拉 7/3 (旧客户端 sendQueryEquip; 本层不
  // 自动发, 与 requestBag 同理)。穿/脱按 series (+脱下带 nPos)。
  requestEquip() {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`requestEquip in state ${this.state}`);
    this._packet(C.encodeEquipRequest);
  }
  wearEquip(series) {
    if (this.state !== "in-game") throw new Error(`wearEquip in state ${this.state}`);
    this._packet(C.encodeWearEquip, series);
  }
  takeOffEquip(series, pos) {
    if (this.state !== "in-game") throw new Error(`takeOffEquip in state ${this.state}`);
    this._packet(C.encodeTakeOffEquip, series, pos);
  }
  // 查看他人装备 7/5 (回包打开他人面板) / 排行榜预览 7/7·7/8
  // (回包只透出事件不打开面板) / Boss 归属 7/15。
  requestOtherPlayer(playerId, serverType = 1) {
    if (this.state !== "in-game")
      throw new Error(`requestOtherPlayer in state ${this.state}`);
    this._packet(C.encodeOtherPlayerRequest, playerId, serverType);
  }
  previewOtherPlayer(playerId, serverType = null) {
    if (this.state !== "in-game")
      throw new Error(`previewOtherPlayer in state ${this.state}`);
    if (serverType == null)
      this._packet(C.encodeOtherPlayerPreview, playerId);
    else
      this._packet(C.encodeOtherPlayerPreviewEx, playerId, serverType);
  }
  requestBossBelong(ascriptionId, bossId) {
    if (this.state !== "in-game")
      throw new Error(`requestBossBelong in state ${this.state}`);
    this._packet(C.encodeBossBelongRequest, ascriptionId, bossId);
  }

  // 聊天: 发 9/1 (只发游戏包, 不复刻旧客户端第三方上报)。
  // 本地规则同旧客户端: 空内容/私聊无目标/2s 冷却直接拒绝。
  // item 为展示物品 {createTime,wSeries,btServer,btReserve}。
  sendChat(channel, text, { target = "", item = null } = {}) {
    if (this.state !== "in-game") throw new Error(`sendChat in state ${this.state}`);
    const now = this._now();
    const v = validateChatSend({ channel, text, target, now,
                                 lastSentAt: this._lastChatSentAt });
    if (!v.ok) throw new Error(v.reason);
    this._packet(C.encodeChat, channel, text, target, item);
    this._lastChatSentAt = now;
  }
  // 查看聊天展示物品 9/6 / 拉跨服公告 9/11 (srvid 用登录 serverId)
  lookChatItem(series) {
    if (this.state !== "in-game") throw new Error(`lookChatItem in state ${this.state}`);
    this._packet(C.encodeLookItem, series);
  }
  requestKfNotices() {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`requestKfNotices in state ${this.state}`);
    const last = this.chat.kfNotices.at(-1)?.time ?? 0;
    this._packet(C.encodeKfNoticeRequest, this._creds?.serverId ?? 1, last);
  }

  // 任务: 进图后调用方主动拉 6/1 (旧客户端 MainTaskWin 初始化
  // 发; 本层不自动发, 与 requestBag 同理)。交任务 6/2 带 NPC
  // recog (无 NPC 传 0)。点任务传送 6/5 带本地去重: 同任务+
  // 同状态+同地图 3s 内不重发 (旧客户端静默丢弃, 这里返回
  // false 让调用方知道没发)。
  requestTasks() {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`requestTasks in state ${this.state}`);
    this._packet(C.encodeTaskListRequest);
  }
  submitTask(taskID, taskState, npcRecog = 0) {
    if (this.state !== "in-game")
      throw new Error(`submitTask in state ${this.state}`);
    this._packet(C.encodeTaskSubmit, taskID, taskState, npcRecog);
  }
  conveyTask(taskID, conveyType, taskState = 0, arg = 0) {
    if (this.state !== "in-game")
      throw new Error(`conveyTask in state ${this.state}`);
    const now = this._now(), mapID = this.map?.mapID ?? null;
    const last = this._lastConvey;
    if (last && last.taskID === taskID && last.taskState === taskState
        && last.mapID === mapID && now - last.at < CONVEY_CD_MS)
      return false;
    this._lastConvey = { taskID, taskState, mapID, at: now };
    this._packet(C.encodeTaskConvey, taskID, conveyType, arg);
    return true;
  }

  // 队伍: 进图后调用方主动拉 16/1 (旧客户端进图初始化发
  // onSendMyTeamList; 本层不自动发, 与 requestBag 同理)。
  // 16/9 查自动组队开关、16/11 拉附近队伍 (旧客户端打开
  // 队伍面板/切页签时发)。操作类校验 roleId 与成员关系,
  // 避免误发 (旧客户端靠 UI 列表约束)。
  requestTeam() {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`requestTeam in state ${this.state}`);
    this._packet(C.encodeTeamListRequest);
  }
  requestTeamState() {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`requestTeamState in state ${this.state}`);
    this._packet(C.encodeTeamStateRequest);
  }
  requestNearTeams() {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`requestNearTeams in state ${this.state}`);
    this._packet(C.encodeTeamNearRequest);
  }
  _teamRoleId(roleId, what) {
    if (this.state !== "in-game")
      throw new Error(`${what} in state ${this.state}`);
    if (!Number.isInteger(roleId) || roleId <= 0)
      throw new RangeError(`${what} roleId must be positive integer`);
    return roleId;
  }
  // 邀请加入 16/2: 按 id (name="") 或按名字 (roleId=0)。
  inviteToTeam(roleId = 0, name = "") {
    if (this.state !== "in-game")
      throw new Error(`inviteToTeam in state ${this.state}`);
    if (!roleId && !String(name).trim())
      throw new RangeError("inviteToTeam needs roleId or name");
    this._packet(C.encodeTeamInvite, roleId || 0, name || "");
  }
  // 申请加入 16/4 (目标为队长/邀请人 roleId)
  applyJoinTeam(roleId) {
    this._packet(C.encodeTeamApply, this._teamRoleId(roleId, "applyJoinTeam"));
  }
  // 接受组队邀请: 同旧客户端发 16/4 并移除本地邀请
  acceptTeamInvite(inviteId) {
    this.applyJoinTeam(inviteId);
    this.team.removeInvite(inviteId);
  }
  leaveTeam() {
    if (this.state !== "in-game")
      throw new Error(`leaveTeam in state ${this.state}`);
    this._packet(C.encodeTeamLeave);
  }
  destroyTeam() {
    if (this.state !== "in-game")
      throw new Error(`destroyTeam in state ${this.state}`);
    this._packet(C.encodeTeamDestroy);
  }
  setTeamLeader(roleId) {
    this._teamRoleId(roleId, "setTeamLeader");
    if (this.team.loaded && !this.team.member(roleId))
      throw new RangeError(`setTeamLeader ${roleId} not in team`);
    this._packet(C.encodeTeamSetLeader, roleId);
  }
  kickTeamMember(roleId) {
    this._teamRoleId(roleId, "kickTeamMember");
    if (this.team.loaded && !this.team.member(roleId))
      throw new RangeError(`kickTeamMember ${roleId} not in team`);
    this._packet(C.encodeTeamKick, roleId);
  }
  // 回复入队申请 16/8 并移除本地申请 (旧 findInviteListDel)
  replyTeamApplication(roleId, agree) {
    this._packet(C.encodeTeamApplyReply,
      this._teamRoleId(roleId, "replyTeamApplication"), !!agree);
    this.team.removeApplication(roleId);
  }
  setAutoTeam(on) {
    if (this.state !== "in-game")
      throw new Error(`setAutoTeam in state ${this.state}`);
    this._packet(C.encodeTeamAuto, !!on);
  }
  // 组队需确认 16/14: 无回读, 本地状态由调用方维护
  setTeamNeedConfirm(on) {
    if (this.state !== "in-game")
      throw new Error(`setTeamNeedConfirm in state ${this.state}`);
    this._packet(C.encodeTeamNeedConfirm, !!on);
  }

  // 行会: 进图后调用方主动拉 10/1 (旧客户端主界面/行会
  // 页签打开时发 sendGuildInfo; 本层不自动发, 与
  // requestBag 同理)。成员/列表/申请/建筑/日志/捐献
  // 次数/宣战列表按页签拉。操作类校验 id, 避免误发。
  _guildRequest(encode, what) {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`${what} in state ${this.state}`);
    this._packet(encode);
  }
  requestGuildInfo() { this._guildRequest(C.encodeGuildInfoRequest, "requestGuildInfo"); }
  requestGuildMembers() { this._guildRequest(C.encodeGuildMembersRequest, "requestGuildMembers"); }
  requestGuildList() { this._guildRequest(C.encodeGuildListRequest, "requestGuildList"); }
  requestGuildApplications() { this._guildRequest(C.encodeGuildApplicationsRequest, "requestGuildApplications"); }
  requestGuildBuilds() { this._guildRequest(C.encodeGuildBuildsRequest, "requestGuildBuilds"); }
  requestGuildDonateNums() { this._guildRequest(C.encodeGuildDonateNumsRequest, "requestGuildDonateNums"); }
  requestGuildWarList() { this._guildRequest(C.encodeGuildWarListRequest, "requestGuildWarList"); }
  requestGuildLog() { this._guildRequest(C.encodeGuildLogRequest, "requestGuildLog"); }
  _guildId(id, what) {
    if (this.state !== "in-game")
      throw new Error(`${what} in state ${this.state}`);
    if (!Number.isInteger(id) || id <= 0)
      throw new RangeError(`${what} id must be positive integer`);
    return id;
  }
  createGuild(name) {
    if (this.state !== "in-game")
      throw new Error(`createGuild in state ${this.state}`);
    if (!String(name ?? "").trim())
      throw new RangeError("createGuild needs name");
    this._packet(C.encodeGuildCreate, String(name).trim());
  }
  deleteGuild() {
    if (this.state !== "in-game")
      throw new Error(`deleteGuild in state ${this.state}`);
    this._packet(C.encodeGuildDelete);
  }
  leaveGuild() {
    if (this.state !== "in-game")
      throw new Error(`leaveGuild in state ${this.state}`);
    this._packet(C.encodeGuildLeave);
  }
  updateGuildNotice(notice) {
    if (this.state !== "in-game")
      throw new Error(`updateGuildNotice in state ${this.state}`);
    this._packet(C.encodeGuildNotice, String(notice ?? ""));
  }
  donateGuild(type) {
    if (this.state !== "in-game")
      throw new Error(`donateGuild in state ${this.state}`);
    this._packet(C.encodeGuildDonate, type);
  }
  applyJoinGuild(guildId) {
    this._packet(C.encodeGuildJoinApply,
      this._guildId(guildId, "applyJoinGuild"));
  }
  kickGuildMember(roleId) {
    this._guildId(roleId, "kickGuildMember");
    if (this.guild.membersLoaded && !this.guild.member(roleId))
      throw new RangeError(`kickGuildMember ${roleId} not in guild`);
    this._packet(C.encodeGuildKickMember, roleId);
  }
  changeGuildPost(roleId, post) {
    this._guildId(roleId, "changeGuildPost");
    if (!Number.isInteger(post) || post < 0 || post > 4)
      throw new RangeError("changeGuildPost post must be 0-4");
    this._packet(C.encodeGuildChangePost, roleId, post);
  }
  transferGuildLeader(roleId) {
    this._packet(C.encodeGuildLeaderChange,
      this._guildId(roleId, "transferGuildLeader"));
  }
  impeachGuildLeader(roleId) {
    this._packet(C.encodeGuildImpeach,
      this._guildId(roleId, "impeachGuildLeader"));
  }
  setGuildAddFlag(isApp, setLv) {
    if (this.state !== "in-game")
      throw new Error(`setGuildAddFlag in state ${this.state}`);
    this._packet(C.encodeGuildSetAddFlag, !!isApp, setLv | 0);
  }
  upgradeGuildBuild(type) {
    if (this.state !== "in-game")
      throw new Error(`upgradeGuildBuild in state ${this.state}`);
    this._packet(C.encodeGuildUpdateBuild, type);
  }
  // 回复入会申请 10/17 并移除本地申请
  replyGuildApplication(roleId, agree) {
    this._packet(C.encodeGuildDealApply,
      this._guildId(roleId, "replyGuildApplication"), !!agree);
    this.guild.removeApplication(roleId);
  }
  declareGuildWar(guildId) {
    this._packet(C.encodeGuildDeclareWar,
      this._guildId(guildId, "declareGuildWar"));
  }

  // 活动: 25/1,2 全量由服务端下发 (旧客户端无拉全量包),
  // 本层不自动发; 打开活动页签拉单条 25/2, 操作发 25/1
  // (参数布局需配置 ActivityType, 经 setActivityTables
  // 注入; 无配置带参数时拒绝, 同旧 send_25_1 无配置不发)。
  setActivityTables(tables) {
    this.activity.setConfProviders({
      confFor: (id) => tables?.activityConf(id) ?? null,
      buttonColorFor: (id) => tables?.activityView(id)?.buttoncolor ?? null,
    });
  }
  _activityId(id, what) {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`${what} in state ${this.state}`);
    if (!Number.isInteger(id) || id <= 0)
      throw new RangeError(`${what} id must be positive integer`);
    return id;
  }
  requestActivity(actId) {
    this._packet(C.encodeActivityRequest,
      this._activityId(actId, "requestActivity"));
  }
  operateActivity(actId, operate, params = null) {
    this._activityId(actId, "operateActivity");
    if (!Number.isInteger(operate) || operate < 0 || operate > 255)
      throw new RangeError("operateActivity operate must be 0-255");
    const type = this.activity.confFor?.(actId)?.ActivityType
      ?? this.activity.getActivityInfo(actId)?.activityType ?? null;
    if (params?.length && type == null)
      throw new RangeError(
        `operateActivity ${actId} needs activity config for params`);
    this._packet(C.encodeActivityOperate, actId, operate, params, type);
  }
  // YY 礼包领取 25/3 (空) / 25/4-11 (u8): 渠道残留,
  // 只发游戏包, 不跳第三方 (旧 openYYVip 不复刻)。
  claimActivityGift25_3() {
    if (this.state !== "in-game")
      throw new Error(`claimActivityGift25_3 in state ${this.state}`);
    this._packet(C.encodeActivity25_3);
  }
  claimActivityGift(msg, dayOrIndex) {
    if (this.state !== "in-game")
      throw new Error(`claimActivityGift in state ${this.state}`);
    this._packet(C.encodeActivityGift, msg, dayOrIndex);
  }
  requestActivitySecretScores() {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(
        `requestActivitySecretScores in state ${this.state}`);
    this._packet(C.encodeActivitySecretScores);
  }

  // 好友: 进图服务端主动下发 41/3 好友/关注 (零区 fixture
  // 实证), 打开页签按 type 拉 41/3, 仇人页签拉 41/8;
  // 回复/全部接受后本地移除申请 (旧客户端行为, 无确认包)。
  _friendInGame(what) {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`${what} in state ${this.state}`);
  }
  _friendTarget(roleId, nickName, what) {
    this._friendInGame(what);
    const id = roleId ?? 0, name = String(nickName ?? "").trim();
    if ((!Number.isInteger(id) || id < 0) || (id === 0 && !name))
      throw new RangeError(`${what} needs roleId or nickName`);
    return [id, name];
  }
  requestFriendList(type = FRIEND_STATE.Friend) {
    this._friendInGame("requestFriendList");
    if (![1, 2, 3].includes(type))
      throw new RangeError("requestFriendList type must be 1/2/3");
    this._packet(C.encodeFriendListRequest, type);
  }
  requestFriendReport() {
    this._friendInGame("requestFriendReport");
    this._packet(C.encodeFriendReportRequest);
  }
  addFriend(roleId = 0, nickName = "") {
    this._packet(C.encodeFriendAdd,
      ...this._friendTarget(roleId, nickName, "addFriend"));
  }
  addConcern(roleId = 0, nickName = "") {
    this._packet(C.encodeFriendAddConcern,
      ...this._friendTarget(roleId, nickName, "addConcern"));
  }
  addBlackList(roleId = 0, nickName = "") {
    this._packet(C.encodeFriendAddBlack,
      ...this._friendTarget(roleId, nickName, "addBlackList"));
  }
  replyFriendApplication(roleId, agree) {
    this._friendInGame("replyFriendApplication");
    if (!Number.isInteger(roleId) || roleId <= 0)
      throw new RangeError("replyFriendApplication id must be positive integer");
    this._packet(C.encodeFriendReply, roleId, !!agree);
    this.friends.removeApplication(roleId);
  }
  acceptAllFriendApplications() {
    this._friendInGame("acceptAllFriendApplications");
    this._packet(C.encodeFriendAcceptAll);
    this.friends.clearApplications();
  }
  deleteFriend(type, roleId) {
    this._friendInGame("deleteFriend");
    if (![1, 2, 3].includes(type))
      throw new RangeError("deleteFriend type must be 1/2/3");
    if (!Number.isInteger(roleId) || roleId <= 0)
      throw new RangeError("deleteFriend id must be positive integer");
    this._packet(C.encodeFriendDelete, type, roleId);
  }
  setConcernColor(roleId, color) {
    this._friendInGame("setConcernColor");
    if (!Number.isInteger(roleId) || roleId <= 0)
      throw new RangeError("setConcernColor id must be positive integer");
    if (!Number.isInteger(color) || color < 0 || color > 255)
      throw new RangeError("setConcernColor color must be 0-255");
    this._packet(C.encodeFriendSetConcernColor, roleId, color);
  }

  // 邮件: 列表由服务端进图主动下发 50/1 (零区 fixture 实证),
  // 无拉取包; 打开面板旧客户端不发包, 只自动选中最新一封并
  // 标已读 + >120 清理 (切片层调 readMail/cleanupOverflowMails)。
  _mailInGame(what) {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`${what} in state ${this.state}`);
  }
  _mailId(id, what) {
    this._mailInGame(what);
    if (!Number.isFinite(id) || id <= 0)
      throw new RangeError(`${what} id must be positive number`);
    return id;
  }
  // 标已读 50/1: 已知且非未读的旧客户端不发包, 返回 false;
  // 未知 id 仍发 (服务端为准)。本地同步标已读同旧 onSelected。
  readMail(id) {
    this._mailId(id, "readMail");
    const known = this.mail.get(id);
    if (known && known.status !== 0) return false;
    this._packet(C.encodeMailRead, id);
    this.mail.markReadLocal(id);
    return true;
  }
  deleteMail(id) {
    this._packet(C.encodeMailDelete, this._mailId(id, "deleteMail"));
  }
  claimMailAttach(id) {
    this._packet(C.encodeMailClaimAttach,
      this._mailId(id, "claimMailAttach"));
  }
  // 删除已完成 50/4 / 一键领取 50/5: 旧面板门槛 (列表空或
  // 无可删/可领只弹提示不发包), 本层返回 false 明示未发。
  deleteCompletedMails() {
    this._mailInGame("deleteCompletedMails");
    if (this.mail.size === 0 || this.mail.getCompleteNum() === 0)
      return false;
    this._packet(C.encodeMailDeleteCompleted);
    return true;
  }
  claimAllMailAttach() {
    this._mailInGame("claimAllMailAttach");
    if (this.mail.size === 0
        || (this.mail.getNoReadNum() === 0
            && this.mail.getCanGetNum() === 0))
      return false;
    this._packet(C.encodeMailClaimAll);
    return true;
  }
  // 批量删除 50/6: count 是 u8, 上限 255; 空列表不发
  // (旧 >120 清理挑不到也发空包, 本层不复刻)。
  deleteMails(ids) {
    this._mailInGame("deleteMails");
    if (!Array.isArray(ids) || ids.length === 0) return false;
    if (ids.length > 255)
      throw new RangeError("deleteMails at most 255 ids");
    for (const id of ids) this._mailId(id, "deleteMails");
    this._packet(C.encodeMailDeleteBatch, ids);
    return true;
  }
  // >120 自动清理 (旧 onRefreshMail): 返回实际发出的 id 列表。
  cleanupOverflowMails() {
    this._mailInGame("cleanupOverflowMails");
    const ids = this.mail.overflowCleanupIds();
    if (ids.length) this._packet(C.encodeMailDeleteBatch, ids);
    return ids;
  }

  // 称号: 双轨 (普通 TitleConfig/自定义 CustomisedTitleConfig),
  // 打开面板旧客户端发 54/1/54/3 拉列表 (TitleView.init),
  // 佩戴发 54/2/54/4 titleId, 卸下发 0; 佩戴状态回读自己
  // 属性 AP_ACTOR_HEAD_TITLE/PROP_ACTOR_CURCUSTOMTITLE。
  // 列表过滤需配置表, 经 setTitleTables 注入 (同活动先例);
  // hideDisplayType 对应旧 ubnV.ihUJ (疑跨服标记, 未定性,
  // 默认不隐藏)。
  setTitleTables(tables, { hideDisplayType = false } = {}) {
    this.titles.setConfProviders({
      confFor: (track, id) => tables?.titleRow(id, track) ?? null,
      hideDisplayType,
    });
  }
  _titleInGame(what) {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`${what} in state ${this.state}`);
  }
  _titleId(id, what) {
    this._titleInGame(what);
    if (!Number.isInteger(id) || id < 0 || id > 32767)
      throw new RangeError(`${what} id must be integer 0-32767`);
    return id;
  }
  // 拉排行榜 (旧 send_0_23): 600s
  // 缓存节流, 未过期不发包返
  // cached 判定 (旧发 RANK_SHOW_LIST
  // 用 dicRank 缓存重绘); 首次
  // callbackFirst 供调用方先绘旧榜。
  requestRank(type, count = 100) {
    this._titleInGame("requestRank");
    if (!Number.isInteger(type)
        || type < -32768 || type > 32767)
      throw new RangeError(
        "requestRank type must be i16");
    const decision = this.rank
      .requestDecision(type, this._now());
    if (decision.send)
      this._packet(C.encodeRankRequest,
        type, count);
    return decision;
  }
  requestTitles() {
    this._titleInGame("requestTitles");
    this._packet(C.encodeTitleListRequest);
  }
  requestCustomTitles() {
    this._titleInGame("requestCustomTitles");
    this._packet(C.encodeCustomTitleListRequest);
  }
  wearTitle(titleId) {
    this._packet(C.encodeTitleWear,
      this._titleId(titleId, "wearTitle"));
  }
  wearCustomTitle(titleId) {
    this._packet(C.encodeCustomTitleWear,
      this._titleId(titleId, "wearCustomTitle"));
  }
  // 当前佩戴 (自己属性回读, 无自己时 0)
  get wornTitleId() {
    return this.self?.props.get(PROP.AP_ACTOR_HEAD_TITLE) ?? 0;
  }
  get wornCustomTitleId() {
    return this.self?.props.get(PROP.PROP_ACTOR_CURCUSTOMTITLE) ?? 0;
  }

  // 时装: 打开面板/进图初始化旧客户端发 51/1 拉列表,
  // 佩戴切换发 51/2 (id + state 取反), 激活 51/3, 升级
  // 51/4。cover 清除需配置表, 经 setFashionTables 注入
  // (同称号先例)。
  setFashionTables(tables) {
    this.fashions.setConfProviders({
      typeFor: (id) => tables?.fashionRow(id)?.type ?? null,
      cover: tables?.fashionCover ?? null,
    });
  }
  _fashionInGame(what) {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`${what} in state ${this.state}`);
  }
  _fashionId(id, what) {
    this._fashionInGame(what);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647)
      throw new RangeError(`${what} id must be integer 1-2147483647`);
    return id;
  }
  requestFashions() {
    this._fashionInGame("requestFashions");
    this._packet(C.encodeFashionListRequest);
  }
  // state: 1 佩戴 / 0 卸下 (旧按钮按当前 state 取反发)
  setFashionWear(id, state) {
    const fid = this._fashionId(id, "setFashionWear");
    if (state !== 0 && state !== 1)
      throw new RangeError("setFashionWear state must be 0 or 1");
    this._packet(C.encodeFashionWear, fid, state);
  }
  toggleFashionWear(id) {
    const fid = this._fashionId(id, "toggleFashionWear");
    const entry = this.fashions.getById(fid);
    if (!entry)
      throw new Error(`toggleFashionWear unowned fashion ${fid}`);
    this._packet(C.encodeFashionWear, fid, entry.state ? 0 : 1);
  }
  activateFashion(id) {
    this._packet(C.encodeFashionActivate,
      this._fashionId(id, "activateFashion"));
  }
  upgradeFashion(id) {
    this._packet(C.encodeFashionUpgrade,
      this._fashionId(id, "upgradeFashion"));
  }

  // 兵魂: 打开面板旧客户端发 58/1 拉列表, 升阶/星/级发
  // 58/2 (kind 1/2/3 + 当前值 cur, 升星带替代材料勾选
  // 位掩码), 洗炼 58/3 (带位掩码), 确认替换 58/4。
  // err 7/8/9 的 limitMsg 需配置表, 经
  // setSoldierSoulTables 注入 (同称号/时装先例)。
  setSoldierSoulTables(tables) {
    this.soldierSouls.setConfProviders({
      limitMsgFor: (kind, id, value) =>
        tables?.soulLimitMsg(kind, id, value) ?? null,
    });
  }
  _soulInGame(what) {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`${what} in state ${this.state}`);
  }
  _soulId(id, what) {
    this._soulInGame(what);
    if (!Number.isInteger(id) || id < 1 || id > 127)
      throw new RangeError(`${what} id must be integer 1-127`);
    return id;
  }
  _soulMask(mask, what) {
    if (!Number.isInteger(mask) || mask < 0 || mask > 127)
      throw new RangeError(`${what} selectMask must be integer 0-127`);
    return mask;
  }
  // cur 缺省取 Store 当前阶/星/级 (旧视图 curOrderLv 等);
  // Store 无此兵魂且未给 cur 时抛错不猜 0。
  _soulCur(id, field, cur, what) {
    const value = cur ?? this.soldierSouls.getById(id)?.[field];
    if (value == null)
      throw new Error(`${what} unknown soldier soul ${id}, cur required`);
    if (!Number.isInteger(value) || value < 0 || value > 127)
      throw new RangeError(`${what} cur must be integer 0-127`);
    return value;
  }
  requestSoldierSouls() {
    this._soulInGame("requestSoldierSouls");
    this._packet(C.encodeSoldierSoulListRequest);
  }
  upgradeSoldierSoulOrder(id, { cur } = {}) {
    const sid = this._soulId(id, "upgradeSoldierSoulOrder");
    this._packet(C.encodeSoldierSoulUpgrade, sid, 1,
      this._soulCur(sid, "soulOrder", cur, "upgradeSoldierSoulOrder"), 0);
  }
  upgradeSoldierSoulStar(id, { selectMask = 0, cur } = {}) {
    const sid = this._soulId(id, "upgradeSoldierSoulStar");
    const mask = this._soulMask(selectMask, "upgradeSoldierSoulStar");
    this._packet(C.encodeSoldierSoulUpgrade, sid, 2,
      this._soulCur(sid, "soulStar", cur, "upgradeSoldierSoulStar"),
      mask);
  }
  upgradeSoldierSoulLevel(id, { cur } = {}) {
    const sid = this._soulId(id, "upgradeSoldierSoulLevel");
    this._packet(C.encodeSoldierSoulUpgrade, sid, 3,
      this._soulCur(sid, "soulLv", cur, "upgradeSoldierSoulLevel"), 0);
  }
  refineSoldierSoul(id, selectMask = 0) {
    const sid = this._soulId(id, "refineSoldierSoul");
    this._packet(C.encodeSoldierSoulRefine, sid,
      this._soulMask(selectMask, "refineSoldierSoul"));
  }
  replaceSoldierSoulRefine(id) {
    this._packet(C.encodeSoldierSoulReplaceRefine,
      this._soulId(id, "replaceSoldierSoulRefine"));
  }

  // 成就/勋章: 打开面板/切页旧客户端发 28/1(page),
  // 可领取行发 28/2(id), 28/2 成功旧 Mgr 自动发 28/3
  // 拉页红点 (派发处补发); 切勋章页签发 28/11, 升级
  // 发 28/12。28/11 条目成就名需配置表, 经
  // setAchievementTables 注入 (同称号/时装先例)。
  setAchievementTables(tables) {
    this.achievements.setConfProviders({
      achieveNameFor: (id) =>
        tables?.achieveConf(id)?.name ?? null,
    });
  }
  _achieveInGame(what) {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`${what} in state ${this.state}`);
  }
  requestAchievementList(page) {
    this._achieveInGame("requestAchievementList");
    if (!Number.isInteger(page) || page < 0 || page > 127)
      throw new RangeError(
        "requestAchievementList page must be integer 0-127");
    this._packet(C.encodeAchievementListRequest, page);
  }
  claimAchievementGift(id) {
    this._achieveInGame("claimAchievementGift");
    if (!Number.isInteger(id) || id < 1)
      throw new RangeError(
        "claimAchievementGift id must be positive integer");
    this._packet(C.encodeAchievementGetGift, id);
  }
  requestAchievementRedDots() {
    this._achieveInGame("requestAchievementRedDots");
    this._packet(C.encodeAchievementRedDotRequest);
  }
  requestMedalData() {
    this._achieveInGame("requestMedalData");
    this._packet(C.encodeMedalDataRequest);
  }
  upgradeMedal() {
    this._achieveInGame("upgradeMedal");
    this._packet(C.encodeMedalUpLevel);
  }

  // 商店: 打开/切页签旧客户端发 12/1(type,small),
  // 行按钮发 12/2(type,small,shopId,npcCog,count),
  // 12/3 服务端开店旧 Mgr 开 ShopView 即拉 12/1
  // (派发处补发)。guildLevel 过滤需配置表, 经
  // setShopTables 注入 (同成就先例)。
  setShopTables(tables) {
    this.shop.setConfProviders({
      shopRowFor: (type, small, id) =>
        tables?.shopRow(type, small, id) ?? null,
    });
  }
  _shopInGame(what) {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`${what} in state ${this.state}`);
  }
  _shopByte(value, what, field) {
    if (!Number.isInteger(value) || value < 1 || value > 127)
      throw new RangeError(
        `${what} ${field} must be integer 1-127`);
    return value;
  }
  requestShopList(shopType = this.shop.shopType ?? 1,
                  shopSmallType = this.shop.shopSmallType ?? 1) {
    this._shopInGame("requestShopList");
    this._packet(C.encodeShopListRequest,
      this._shopByte(shopType, "requestShopList", "shopType"),
      this._shopByte(shopSmallType, "requestShopList",
                     "shopSmallType"));
  }
  // npcCog 缺省取 Store 当前值 (12/3 下发; 行会/战令/
  // 礼包旧调用方显式传 0), count 批量数量默认 1。
  buyShop(shopType, shopSmallType, shopId,
          { npcCog = this.shop.npcCog, count = 1 } = {}) {
    this._shopInGame("buyShop");
    const type = this._shopByte(shopType, "buyShop", "shopType");
    const small = this._shopByte(
      shopSmallType, "buyShop", "shopSmallType");
    const id = this._shopByte(shopId, "buyShop", "shopId");
    if (!Number.isInteger(count) || count < 1)
      throw new RangeError("buyShop count must be positive integer");
    let cog;
    try { cog = BigInt(npcCog); } catch {
      throw new RangeError("buyShop npcCog must be non-negative integer");
    }
    if (cog < 0n)
      throw new RangeError("buyShop npcCog must be non-negative integer");
    this._packet(C.encodeShopBuy, type, small, id, cog, count);
  }

  // 转生/经脉: 打开兑换窗旧客户端发 11/1 拉次数,
  // 转生按钮发 11/2, 兑换行发 11/3(type), 经脉
  // 升级发 11/4。11/2 result=1 旧自动 send_26_45
  // (sys26 Global 未接入, 只透出事件不补发, 见
  // circle.mjs)。兑换表/红点需配置表, 经
  // setCircleTables 注入 (同商店先例)。
  setCircleTables(tables) {
    this.circle.setConfProviders({
      exchangeRows: () => tables?.exchangeConfRows() ?? [],
      meridiansRow: (level) => tables?.meridiansRow(level) ?? null,
      meridiansRows: () => tables?.meridiansConfRows() ?? null,
      meridiansLimit: () => tables?.meridiansLimit() ?? null,
      circleLevelRow: (level) =>
        tables ? tables.circleLevelRow(level) : undefined,
    });
  }
  _inGameFor(what) {
    if (this.state !== "in-game" && this.state !== "entering")
      throw new Error(`${what} in state ${this.state}`);
  }
  requestExchangeList() {
    this._inGameFor("requestExchangeList");
    this._packet(C.encodeExchangeListRequest);
  }
  requestCircleUp() {
    this._inGameFor("requestCircleUp");
    this._packet(C.encodeCircleUp);
  }
  // type 为 ExchangCircleConfig 行 type (真实 1/2/3),
  // 发送 writeByte 故校验 i8 非负域 0-127 防截断;
  // 发包前记 pending (旧静态 TYPE_EXCHANGE, 11/3
  // 回包无条件扣该行剩余次数, 见 circle.mjs)。
  exchangeCircle(type) {
    this._inGameFor("exchangeCircle");
    if (!Number.isInteger(type) || type < 0 || type > 127)
      throw new RangeError(
        "exchangeCircle type must be integer 0-127");
    this.circle.noteExchangeSent(type);
    this._packet(C.encodeExchangeCircle, type);
  }
  requestMeridiansUp() {
    this._inGameFor("requestMeridiansUp");
    this._packet(C.encodeMeridiansUp);
  }

  // 祝福: 单次/自动按钮旧都发 18/1 writeByte(1),
  // byte 语义未定性 (blessten=10 旧从不发送);
  // 回包 i32 旧丢弃, 祝福值权威是属性84 走实体
  // 更新 (见 bless.mjs)。星级/红点需配置表, 经
  // setBlessTables 注入 (同转生先例)。自动定时
  // (150ms) 是视图层行为, 会话只提供单发 API。
  setBlessTables(tables) {
    this.bless.setConfProviders({
      blessRows: () => tables?.blessConfRows() ?? [],
      blessConst: () => tables?.blessConstConfig() ?? null,
    });
  }
  // value 为发送 byte, 旧恒 1; 校验 i8 正域
  // 1-127 防截断 (0/负数旧从不发送, 语义未定性
  // 不放行冒充)。
  requestBless(value = 1) {
    this._inGameFor("requestBless");
    if (!Number.isInteger(value) || value < 1 || value > 127)
      throw new RangeError(
        "requestBless value must be integer 1-127");
    this._packet(C.encodeBless, value);
  }

  // 强化: 29/1 拉数据 (type=StrengthenType
  // 1-5, 登录旧自动发 1/3/4/2 不含 5, 各视图
  // 打开再发本类) / 29/2 强化 (type+pos)。
  // 红点/满级派生需配置表, 经
  // setStrengthenTables 注入 (同祝福先例)。
  setStrengthenTables(tables) {
    this.strengthen.setConfProviders({
      row: (kind, pos, lv) =>
        tables?.strengthenRow(kind, pos, lv) ?? null,
      maxLv: (kind, pos) =>
        tables?.strengthenMaxLv(kind, pos) ?? null,
      posList: (kind) =>
        tables?.strengthenPosList(kind) ?? null,
      ringJobRow: (pos, lv, job) =>
        tables?.ringJobRow(pos, lv, job) ?? null,
      ringTabRow: (id) => tables?.ringTabRow(id) ?? null,
    });
  }
  requestStrengthenInit(type) {
    this._inGameFor("requestStrengthenInit");
    if (!Number.isInteger(type) || type < 1 || type > 5)
      throw new RangeError(
        "requestStrengthenInit type must be integer 1-5");
    this._packet(C.encodeStrengthenInit, type);
  }
  // pos 为部位/页签位 (真实配置 pos<=8),
  // 发送 writeByte 校验 i8 正域 1-127 防截断。
  requestStrengthen(type, pos) {
    this._inGameFor("requestStrengthen");
    if (!Number.isInteger(type) || type < 1 || type > 5)
      throw new RangeError(
        "requestStrengthen type must be integer 1-5");
    if (!Number.isInteger(pos) || pos < 1 || pos > 127)
      throw new RangeError(
        "requestStrengthen pos must be integer 1-127");
    this._packet(C.encodeStrengthenInfo, type, pos);
  }

  // Boss: 49/1 拉列表 (进图旧自动发一次,
  // BossView 打开再发) / 49/2 前往
  // (bossId+entityid:i32)。页签/红点需配置
  // 表, 经 setBossTables 注入 (同强化先例)。
  setBossTables(tables) {
    this.boss.setConfProviders({
      bossRow: (serial) =>
        tables?.bossRow(serial) ?? null,
      bossRows: () => tables?.bossConfRows() ?? [],
      shenZhuang: () =>
        tables?.shenZhuangConfig() ?? null,
    });
  }
  requestBossList() {
    this._inGameFor("requestBossList");
    this._packet(C.encodeBossListRequest);
  }
  // bossId/entityid 为配置 Serial/entityid
  // (真实 1-51/entityid 见 Monster 表),
  // 发送 writeInt 校验 i32 正域防截断;
  // 旧 send_49_2 先写 bossModel.bossId。
  requestBossGoto(bossId, entityid) {
    this._inGameFor("requestBossGoto");
    if (!Number.isInteger(bossId)
        || bossId < 1 || bossId > 2147483647)
      throw new RangeError(
        "requestBossGoto bossId must be integer 1-2147483647");
    if (!Number.isInteger(entityid)
        || entityid < 0 || entityid > 2147483647)
      throw new RangeError(
        "requestBossGoto entityid must be integer 0-2147483647");
    this.boss.noteGotoSent(bossId);
    this._packet(C.encodeBossGoto, bossId, entityid);
  }

  // 神魔: 31/1 拉列表 (进图旧自动发一次,
  // GhostView 打开再发) / 31/2 修炼
  // (id+useYuanbao:i8)。共鸣/红点需配置
  // 表, 经 setGhostTables 注入 (同 Boss
  // 先例)。满级/材料拦截是旧视图层行为,
  // 会话不拦 (同祝福先例)。
  setGhostTables(tables) {
    this.ghost.setConfProviders({
      bodyRow: (pos, lv) =>
        tables?.ghostBodyRow(pos, lv) ?? null,
      bodyPosList: () =>
        tables?.ghostPosList() ?? null,
      levelRow: (kind, lv) =>
        tables?.ghostLevelRow(kind, lv) ?? null,
      constConfig: () =>
        tables?.ghostConstConfig() ?? null,
      replaceConfig: () =>
        tables?.ghostReplaceConfig() ?? null,
    });
  }
  requestGhostList() {
    this._inGameFor("requestGhostList");
    this._packet(C.encodeGhostListRequest);
  }
  // id 为 demonsbodyConfig pos (真实 1-5),
  // 发送 writeByte 校验 i8 正域 1-127 防
  // 截断; useYuanbao 元宝代替开关 0/1
  // (布尔亦可)。
  requestGhostUp(id, useYuanbao = false) {
    this._inGameFor("requestGhostUp");
    if (!Number.isInteger(id) || id < 1 || id > 127)
      throw new RangeError(
        "requestGhostUp id must be integer 1-127");
    if (useYuanbao !== true && useYuanbao !== false
        && useYuanbao !== 0 && useYuanbao !== 1)
      throw new RangeError(
        "requestGhostUp useYuanbao must be boolean or 0/1");
    this._packet(C.encodeGhostUp, id,
      useYuanbao ? 1 : 0);
  }

  // 仓库: 23/1 拉全量 (WarehouseWin 打开
  // 发, 进图不自动发) / 23/2 存入 /
  // 23/3 取出 (series:f64) / 23/6 整理。
  // VIP 格数/特权需配置表, 经
  // setWarehouseTables 注入 (同神魔
  // 先例)。存取勾选/锁格/跨服入口
  // 拦截是旧视图层行为, 会话不拦
  // (同祝福先例); series 只校验有限
  // 数防空占位误发 (旧拖拽取出空
  // 占位 series 真值亦发, 偏离标注)。
  setWarehouseTables(tables) {
    this.warehouse.setConfProviders({
      warehouseConfig: () =>
        tables?.warehouseConfig() ?? null,
    });
  }
  requestWarehouseList() {
    this._inGameFor("requestWarehouseList");
    this._packet(C.encodeWarehouseListRequest);
  }
  _warehouseSeries(name, series) {
    if (typeof series !== "number"
        || !Number.isFinite(series))
      throw new RangeError(
        `${name} series must be finite number`);
  }
  requestWarehouseSave(series) {
    this._inGameFor("requestWarehouseSave");
    this._warehouseSeries(
      "requestWarehouseSave", series);
    this._packet(C.encodeWarehouseSave, series);
  }
  requestWarehouseTake(series) {
    this._inGameFor("requestWarehouseTake");
    this._warehouseSeries(
      "requestWarehouseTake", series);
    this._packet(C.encodeWarehouseTake, series);
  }
  requestWarehouseTidy() {
    this._inGameFor("requestWarehouseTidy");
    this._packet(C.encodeWarehouseTidy);
  }

  // 副本: sys20 无拉取包 (20/4 剩余时间/
  // 20/5 波次服务端推送, FuBenView 打开
  // 不发包); 发送 20/1 未定性 (仅旧
  // DebugView) / 20/2 退出副本 / 20/3
  // 胜利结算退出前发, 均 writeInt
  // fubenId。配置表经 setFubenTables
  // 注入 (同仓库先例)。确认窗/胜利判定
  // 是旧视图层行为, 会话不拦, 只校验
  // fubenId 整数域防截断误发; exit/win
  // 缺省取当前 fubenID (旧恒发
  // GameMap.fubenID), 未进图透出报错。
  setFubenTables(tables) {
    this.fuben.setConfProviders({
      staticFubenRow: (fbid) =>
        tables?.staticFubenRow(fbid) ?? null,
      staticFubenRows: () =>
        tables?.staticFubenRows() ?? null,
      fubenView: (fbid) =>
        tables?.fubenView(fbid) ?? null,
    });
  }
  _fubenId(name, fubenId) {
    const id = fubenId ?? this.fuben.fubenID;
    if (!Number.isInteger(id)
        || id < -2147483648
        || id > 2147483647)
      throw new RangeError(
        `${name} fubenId must be i32 integer`);
    return id;
  }
  // 20/1 死发送 (仅 DebugView): 只透出编码。
  requestFuben1(fubenId) {
    this._inGameFor("requestFuben1");
    this._packet(C.encodeFuben1,
      this._fubenId("requestFuben1", fubenId));
  }
  exitFuben(fubenId) {
    this._inGameFor("exitFuben");
    this._packet(C.encodeFubenExit,
      this._fubenId("exitFuben", fubenId));
  }
  // 20/3 胜利 (resultType==1) 退出前发;
  // 与 exitFuben 连发同旧
  // FightResultWin 顺序。
  requestFubenWin(fubenId) {
    this._inGameFor("requestFubenWin");
    this._packet(C.encodeFubenWin,
      this._fubenId("requestFubenWin",
                    fubenId));
  }

  // 地面掉落: sys15 无拉取包 (15/10
  // 出生/15/11 消失/15/12 本人拾取
  // 名单/15/13 宠物拾取名单全服务
  // 端推送); 发送 15/9 本人拾取/
  // 15/10 宠物拾取同构 count:i8+
  // packId:u32[], 空数组旧不发
  // (返回 false), >255 旧 writeByte
  // 截断本层拒绝。配置表经
  // setDropTables 注入 StdItems
  // itemView (名/图标/packageType)。
  // 拾取判定 (保护期/背包空位/设置
  // 过滤) 在 DropStore, 背包空位
  // 按旧 getBagTypeItemNum: 页签
  // 空位, packageType 非 0 再 -10;
  // 背包未加载透出 null 不判满。
  setDropTables(tables) {
    this.drop.setConfProviders({
      itemView: (id) =>
        tables?.itemView(id) ?? null,
    });
  }
  _bagFreeFor() {
    if (!this.bag.loaded) return null;
    return (packageType) => {
      const t = packageType ?? 0;
      const free = (this.bag.gridNums[t] ?? 0)
        - (this.bag.tabs[t]?.length ?? 0);
      return t === 0 ? free : free - 10;
    };
  }
  _dropPackIds(name, packIds) {
    if (!Array.isArray(packIds))
      throw new TypeError(
        `${name} packIds must be array`);
    if (packIds.length > 255)
      throw new RangeError(
        `${name} packIds length >255`);
    for (const id of packIds)
      if (!Number.isInteger(id)
          || id < 0 || id > 4294967295)
        throw new RangeError(
          `${name} packId must be u32 integer`);
    return packIds;
  }
  // 15/9 本人拾取名单; 空不发同旧。
  pickupDrops(packIds) {
    this._inGameFor("pickupDrops");
    const ids = this._dropPackIds(
      "pickupDrops", packIds);
    if (!ids.length) return false;
    this._packet(C.encodeDropPickup, ids);
    return true;
  }
  // 15/10 宠物拾取名单; 空不发同旧。
  petPickupDrops(packIds) {
    this._inGameFor("petPickupDrops");
    const ids = this._dropPackIds(
      "petPickupDrops", packIds);
    if (!ids.length) return false;
    this._packet(C.encodeDropPetPickup, ids);
    return true;
  }
  // 旧 pickUpFunction: 脚下格手动
  // 拾取一个 (保护期/背包判定在
  // DropStore), 命中发 15/9 单件,
  // 返回 {packId, tip, sent}。
  manualPickup(x, y) {
    this._inGameFor("manualPickup");
    const res = this.drop.manualPickup(x, y,
      { bagFreeFor: this._bagFreeFor() });
    const sent = res.packId != null
      ? this.pickupDrops([res.packId])
      : false;
    return { ...res, sent };
  }


  // 私人交易: sys13 无拉取包
  // (13/1 邀请/13/3 开窗服务端
  // 推送); 发送 13/1 发起/13/2
  // 回复/13/3 放取/13/4 货币/
  // 13/5 锁定/13/6 取消/13/7
  // 确认。视图前置同旧: 锁定/
  // 确认未交易或未锁定返回
  // false 不发 (旧 Tips31/32);
  // 放物品/货币未交易返回
  // false (旧 Tips31); 已锁定
  // 放物品返回 false (Tips42)。
  // 参数域校验防 writeByte/Int
  // 截断误发 (货币负数旧不拦,
  // 本层拒绝标注偏离)。配置表
  // 经 setPrivateDealsTables 注入。
  setPrivateDealsTables(tables) {
    this.privateDeals.setConfProviders({
      taxConfig: () =>
        tables?.taxConfig() ?? null,
      itemView: (id) =>
        tables?.itemView(id) ?? null,
    });
  }
  inviteTrade(id = 0, name = "") {
    this._inGameFor("inviteTrade");
    if (!Number.isInteger(id)
        || id < 0 || id > 4294967295)
      throw new RangeError(
        "inviteTrade id must be u32 integer");
    if (typeof name !== "string")
      throw new TypeError(
        "inviteTrade name must be string");
    if (!id && !name) return false;
    this._packet(C.encodeTradeInvite, id, name);
    return true;
  }
  replyTrade(id, agree) {
    this._inGameFor("replyTrade");
    if (!Number.isInteger(id)
        || id < 0 || id > 4294967295)
      throw new RangeError(
        "replyTrade id must be u32 integer");
    this._packet(C.encodeTradeReply,
                 id, agree ? 1 : 0);
    return true;
  }
  // 取首条邀请回复 (旧同意窗
  // open 取一条删之); 无邀请
  // 返回 false 不发。
  replyFirstTradeInvite(agree) {
    this._inGameFor("replyFirstTradeInvite");
    const inv =
      this.privateDeals.takeFirstInvite();
    if (!inv) return false;
    this._packet(C.encodeTradeReply,
                 inv.InitiateId,
                 agree ? 1 : 0);
    return true;
  }
  putTradeItem(pos, series) {
    this._inGameFor("putTradeItem");
    if (!Number.isInteger(pos)
        || pos < 0 || pos > 4)
      throw new RangeError(
        "putTradeItem pos must be 0-4");
    if (!Number.isFinite(series))
      throw new TypeError(
        "putTradeItem series must be finite");
    if (!this.privateDeals.isDeals
        || this.privateDeals.isLock)
      return false;
    this._packet(C.encodeTradePutItem,
                 1, pos, series);
    return true;
  }
  takeTradeItem(pos) {
    this._inGameFor("takeTradeItem");
    if (!Number.isInteger(pos)
        || pos < 0 || pos > 4)
      throw new RangeError(
        "takeTradeItem pos must be 0-4");
    if (!this.privateDeals.isDeals
        || this.privateDeals.isLock)
      return false;
    this._packet(C.encodeTradePutItem,
                 2, pos, 0);
    return true;
  }
  setTradeMoney(moneyType, num) {
    this._inGameFor("setTradeMoney");
    if (moneyType !== 1 && moneyType !== 4)
      throw new RangeError(
        "setTradeMoney moneyType must be 1 or 4");
    if (!Number.isInteger(num)
        || num < 0 || num > 2147483647)
      throw new RangeError(
        "setTradeMoney num must be i32 >=0");
    if (!this.privateDeals.isDeals)
      return false;
    this._packet(C.encodeTradeSetMoney,
                 moneyType, num);
    return true;
  }
  lockTrade() {
    this._inGameFor("lockTrade");
    if (!this.privateDeals.isDeals)
      return false;
    this._packet(C.encodeTradeLock);
    return true;
  }
  confirmTrade() {
    this._inGameFor("confirmTrade");
    if (!this.privateDeals.isDeals
        || !this.privateDeals.isLock)
      return false;
    this._packet(C.encodeTradeConfirm);
    return true;
  }
  cancelTrade() {
    this._inGameFor("cancelTrade");
    // 旧 close() 无条件发 13/6,
    // 未交易关窗亦发, 照实。
    this._packet(C.encodeTradeCancel);
    return true;
  }

  // 设置: sys17 快捷键进图初始化
  // 拉 (桌面 17/1/手机 17/11, 旧
  // NWRFmB; 本层不自动发, live
  // 层进图调用同 requestBag 先例),
  // 全量设置 17/3 服务端推送无
  // 拉取包。发送 17/2|12 设快捷键/
  // 17/3|13 清除/17/4 开关/17/5
  // 数值 (group 旧丢弃不发)/17/6
  // 恢复本页默认/17/7 全选。
  // 本地乐观更新同旧视图
  // setCheckBox 先写再发 (组未
  // 下发 ywzle 空转仍发包)。
  // 参数域校验防 writeByte/Short/
  // Int 截断误发。配置表经
  // setSettingTables 注入。
  setSettingTables(tables) {
    this.setting.setConfProviders({
      itemSettingRows: () =>
        tables?.itemSettingRows() ?? null,
      recyclingSettingRows: () =>
        tables?.recyclingSettingRows()
        ?? null,
      itemView: (id) =>
        tables?.itemView(id) ?? null,
    });
  }
  _settingI32(name, field, value) {
    if (!Number.isInteger(value)
        || value < -2147483648
        || value > 2147483647)
      throw new RangeError(
        `${name} ${field} must be i32 integer`);
    return value;
  }
  _settingBit(name, value) {
    const v = value === true ? 1
      : value === false ? 0 : value;
    if (v !== 0 && v !== 1)
      throw new RangeError(
        `${name} value must be 0 or 1`);
    return v;
  }
  requestShortcutKeys() {
    this._inGameFor("requestShortcutKeys");
    this._packet(this.isMobile
      ? C.encodeSettingKeysRequestMobile
      : C.encodeSettingKeysRequest);
    return true;
  }
  setShortcutKey(pos, type, id,
                 oldPos = -1) {
    this._inGameFor("setShortcutKey");
    this._settingI32("setShortcutKey",
                     "pos", pos);
    this._settingI32("setShortcutKey",
                     "type", type);
    this._settingI32("setShortcutKey",
                     "id", id);
    this._settingI32("setShortcutKey",
                     "oldPos", oldPos);
    this._packet(this.isMobile
      ? C.encodeSettingSetKeyMobile
      : C.encodeSettingSetKey,
      pos, type, id, oldPos);
    return true;
  }
  clearShortcutKey(pos) {
    this._inGameFor("clearShortcutKey");
    this._settingI32("clearShortcutKey",
                     "pos", pos);
    this._packet(this.isMobile
      ? C.encodeSettingClearKeyMobile
      : C.encodeSettingClearKey, pos);
    return true;
  }
  setSettingSwitch(group, key, value) {
    this._inGameFor("setSettingSwitch");
    if (!Number.isInteger(group)
        || group < 1 || group > 7)
      throw new RangeError(
        "setSettingSwitch group must be 1-7");
    if (!Number.isInteger(key)
        || key < 0 || key > 32767)
      throw new RangeError(
        "setSettingSwitch key must be i16 >=0");
    const v = this._settingBit(
      "setSettingSwitch", value);
    // 旧 setCheckBox 先本地写再发
    this.setting.applyLocalSwitch(
      group, key, v);
    this._packet(C.encodeSettingSwitch,
                 group, key, v);
    return true;
  }
  setSettingValue(group, key, value) {
    this._inGameFor("setSettingValue");
    if (!Number.isInteger(group)
        || group < 1 || group > 7)
      throw new RangeError(
        "setSettingValue group must be 1-7");
    if (!Number.isInteger(key)
        || key < 0 || key > 127)
      throw new RangeError(
        "setSettingValue key must be i8 >=0");
    this._settingI32("setSettingValue",
                     "value", value);
    this.setting.applyLocalValue(
      group, key, value);
    // group 旧 send_17_5 丢弃不发,
    // 只作本地乐观写定位 (怪癖)
    this._packet(C.encodeSettingValue,
                 key, value);
    return true;
  }
  // tabIndex 为 SetUpView 页签序
  // 0基础/1系统/2物品/3药品/4保护/
  // 5挂机/6回收, 发 tabIndex+1
  // (与分组号不一致同旧; 回收页旧
  // 重置按钮隐藏, 本层仍允许发)。
  resetSettingPage(tabIndex) {
    this._inGameFor("resetSettingPage");
    if (!Number.isInteger(tabIndex)
        || tabIndex < 0 || tabIndex > 6)
      throw new RangeError(
        "resetSettingPage tabIndex must be 0-6");
    this._packet(C.encodeSettingResetPage,
                 tabIndex + 1);
    return true;
  }
  // kind0 拾取/kind1 标记全选全不选;
  // 本地全行置位同旧 isSelected
  // 先写再发 17/7。
  setItemSelectAll(kind, value) {
    this._inGameFor("setItemSelectAll");
    if (kind !== 0 && kind !== 1)
      throw new RangeError(
        "setItemSelectAll kind must be 0 or 1");
    const v = this._settingBit(
      "setItemSelectAll", value);
    this.setting.applyLocalSelectAll(
      kind, v);
    this._packet(C.encodeSettingSelectAll,
                 kind, v);
    return true;
  }

  // 锻造: sys19 合成 19/1/锻造
  // 19/2/拉概率档 19/3 (旧
  // ForgeView.open)/洗炼 19/4/
  // 替换 19/5/回收 19/6/拉回收
  // 状态 19/7 (旧 ForgeRecycle
  // View.open+CD 到期)/升星
  // 19/8。视图层前置 (材料/
  // 背包余量/消耗缺口/确认框)
  // 会话不拦, 只校验参数域防
  // writeByte/Short/Int 截断
  // 误发。配置表经
  // setForgeTables 注入;
  // ownedCount 只算背包 type0
  // 物品 (货币 type>0 余额映射
  // 未接返回 null, 红点未知),
  // checkOpen 接 GlobalStore
  // (等级/转生取自己属性)。
  setForgeTables(tables) {
    this.forge.setConfProviders({
      itemView: (id) =>
        tables?.itemView(id) ?? null,
      mergeTotalRows: () =>
        tables?.mergeTotalRows() ?? null,
      mergeSecRows: (id) =>
        tables?.mergeSecRows(id) ?? null,
      itemMergeRows: (id, index) =>
        tables?.itemMergeRows(id, index)
        ?? null,
      itemMergeGroups: (id) =>
        tables?.itemMergeGroups(id)
        ?? null,
      forgeConfigRow: (id) =>
        tables?.forgeConfigRow(id)
        ?? null,
      ybRecoverRows: () =>
        tables?.ybRecoverRows() ?? null,
      refiningMaterials: (id) =>
        tables
          ? tables.refiningMaterials(id)
          : undefined,
      ownedCount: (type, id) => {
        if (type !== 0) return null;
        let n = 0;
        for (const tab of this.bag.tabs)
          for (const it of tab)
            if (it.wItemId === id)
              n += it.btCount;
        return n;
      },
      checkOpen: (cond) =>
        this.globalData.checkOpen(cond, {
          level: this.self?.props.get(
            PROP.AP_LEVEL) ?? null,
          zsLevel: this.self?.props.get(
            PROP.AP_ACTOR_CIRCLE)
            ?? null,
        }),
    });
  }
  _forgeInt(name, field, value,
            min, max) {
    if (!Number.isInteger(value)
        || value < min || value > max)
      throw new RangeError(
        `${name} ${field} must be `
        + `${min}-${max} integer`);
    return value;
  }
  _forgeSeries(name, series) {
    if (typeof series !== "number"
        || !Number.isFinite(series))
      throw new RangeError(
        `${name} series must be `
        + `finite number`);
    return series;
  }
  requestForgeMerge(eid, times = 1) {
    this._inGameFor("requestForgeMerge");
    this._forgeInt("requestForgeMerge",
                   "eid", eid, 0, 65535);
    this._forgeInt("requestForgeMerge",
                   "times", times, 1, 127);
    this._packet(C.encodeForgeMerge,
                 eid, times);
    return true;
  }
  requestForge(times = 1) {
    this._inGameFor("requestForge");
    this._forgeInt("requestForge",
                   "times", times, 1, 127);
    this._packet(C.encodeForge, times);
    return true;
  }
  requestForgeProbability() {
    this._inGameFor(
      "requestForgeProbability");
    this._packet(
      C.encodeForgeProbabilityRequest);
    return true;
  }
  requestForgeRefining(tab, series,
                       seletePos = 0) {
    this._inGameFor(
      "requestForgeRefining");
    this._forgeInt("requestForgeRefining",
                   "tab", tab, 1, 127);
    this._forgeSeries(
      "requestForgeRefining", series);
    this._forgeInt("requestForgeRefining",
                   "seletePos", seletePos,
                   0, 127);
    this._packet(C.encodeForgeRefining,
                 tab, series, seletePos);
    return true;
  }
  requestForgeRefiningReplace(tab,
                              series) {
    this._inGameFor(
      "requestForgeRefiningReplace");
    this._forgeInt(
      "requestForgeRefiningReplace",
      "tab", tab, 1, 127);
    this._forgeSeries(
      "requestForgeRefiningReplace",
      series);
    this._packet(
      C.encodeForgeRefiningReplace,
      tab, series);
    return true;
  }
  requestForgeRecycle(id) {
    this._inGameFor("requestForgeRecycle");
    this._forgeInt("requestForgeRecycle",
                   "id", id,
                   -2147483648, 2147483647);
    this._packet(C.encodeForgeRecycle, id);
    return true;
  }
  requestForgeRecycleList() {
    this._inGameFor(
      "requestForgeRecycleList");
    this._packet(
      C.encodeForgeRecycleRequest);
    return true;
  }
  requestForgeUpStar(series,
                     seletePos = 0) {
    this._inGameFor("requestForgeUpStar");
    this._forgeSeries(
      "requestForgeUpStar", series);
    this._forgeInt("requestForgeUpStar",
                   "seletePos", seletePos,
                   0, 127);
    this._packet(C.encodeForgeUpStar,
                 series, seletePos);
    return true;
  }

  // 交易行: sys27 拉购买列表
  // 27/1 (旧 BuyView.open)/
  // 拉在售 27/2/购买 27/3/
  // 上架 27/4/下架 27/6/
  // 领取 27/7/拉领取 27/8
  // (旧 TradeLineWin 四页签
  // 打开各拉对应列表, 卖页
  // 不拉包)。视图层前置
  // (余额/额度/绑金/背包
  // 余量/确认框/跨服拦截)
  // 会话不拦, 只校验参数域
  // 防 writeByte/Int 截断
  // 误发。配置表经
  // setTradeLineTables 注入。
  setTradeLineTables(tables) {
    this.tradeLine.setConfProviders({
      itemView: (id) =>
        tables?.itemView(id) ?? null,
      tradeLineTabs: () =>
        tables?.tradeLineTabs() ?? null,
      taxConfig: () =>
        tables?.taxConfig() ?? null,
      editionConfig: () =>
        tables?.editionConfig() ?? null,
    });
  }
  _tradeIndex(name, index) {
    // writeNumber(u64): 接受
    // BigInt 或非负安全整数
    if (typeof index === "bigint") {
      if (index < 0n
          || index > 0xffffffffffffffffn)
        throw new RangeError(
          `${name} index must be u64`);
      return index;
    }
    if (!Number.isSafeInteger(index)
        || index < 0)
      throw new RangeError(
        `${name} index must be `
        + `non-negative safe integer`);
    return BigInt(index);
  }
  requestTradeBuyList() {
    this._inGameFor(
      "requestTradeBuyList");
    this._packet(
      C.encodeTradeBuyListRequest);
    return true;
  }
  requestTradeSellingList() {
    this._inGameFor(
      "requestTradeSellingList");
    this._packet(
      C.encodeTradeSellingListRequest);
    return true;
  }
  requestTradeBuy(index, btCount,
                  itemPrice) {
    this._inGameFor("requestTradeBuy");
    const idx = this._tradeIndex(
      "requestTradeBuy", index);
    this._forgeInt("requestTradeBuy",
                   "btCount", btCount,
                   -2147483648, 2147483647);
    this._forgeInt("requestTradeBuy",
                   "itemPrice", itemPrice,
                   0, 4294967295);
    this._packet(C.encodeTradeBuy,
                 idx, btCount, itemPrice);
    return true;
  }
  requestTradeSell(series, price) {
    this._inGameFor("requestTradeSell");
    this._forgeSeries(
      "requestTradeSell", series);
    this._forgeInt("requestTradeSell",
                   "price", price,
                   0, 4294967295);
    this._packet(C.encodeTradeSell,
                 series, price);
    return true;
  }
  requestTradeUnsell(type, index = 0n) {
    this._inGameFor(
      "requestTradeUnsell");
    this._forgeInt("requestTradeUnsell",
                   "type", type, -128, 127);
    const idx = this._tradeIndex(
      "requestTradeUnsell", index);
    this._packet(C.encodeTradeUnsell,
                 type, idx);
    return true;
  }
  requestTradeReceive(type, index = 0n) {
    this._inGameFor(
      "requestTradeReceive");
    this._forgeInt("requestTradeReceive",
                   "type", type, -128, 127);
    const idx = this._tradeIndex(
      "requestTradeReceive", index);
    this._packet(C.encodeTradeReceive,
                 type, idx);
    return true;
  }
  requestTradeReceiveList() {
    this._inGameFor(
      "requestTradeReceiveList");
    this._packet(
      C.encodeTradeReceiveListRequest);
    return true;
  }

  // 宠物设置: sys34 攻/休
  // 34/1 (1 休息/2 攻击)/
  // 召回跟随 34/2/死发送
  // 34/3 (无调用点只透出);
  // sys35 拉圣宠列表 35/1
  // (旧 RolePetView 打开)/
  // 展示切换 35/2 (条目 id,
  // 不展示 0)。视图层前置
  // (petNum>0 才显示宠物组/
  // 攻休与召回冷却/道士
  // 判定) 会话不拦, 只校验
  // 参数域防 writeByte/
  // writeUnsignedInt 截断
  // 误发。配置表经
  // setPetSettingTables 注入。
  setPetSettingTables(tables) {
    this.petSetting.setConfProviders({
      lootPetRows: () =>
        tables?.lootPetRows() ?? null,
      lootPetRow: (id) =>
        tables?.lootPetRow(id) ?? null,
    });
  }
  requestPetState(state) {
    this._inGameFor("requestPetState");
    this._forgeInt("requestPetState",
                   "state", state,
                   -128, 127);
    this._packet(C.encodePetState,
                 state);
    return true;
  }
  // 旧攻/休按钮: 发
  // 1==当前?2:1, 返回新状态
  // (本地乐观同旧视图)。
  togglePetState(currentState) {
    const next = nextPetState(
      currentState);
    this.requestPetState(next);
    return next;
  }
  requestPetFollow() {
    this._inGameFor("requestPetFollow");
    this._packet(C.encodePetFollow);
    return true;
  }
  // 34/3 死发送 (无调用点):
  // 只透出编码。
  requestPet34_3() {
    this._inGameFor("requestPet34_3");
    this._packet(C.encodePet34_3);
    return true;
  }
  requestPetList() {
    this._inGameFor("requestPetList");
    this._packet(
      C.encodePetListRequest);
    return true;
  }
  requestPetGoOut(id) {
    this._inGameFor("requestPetGoOut");
    this._forgeInt("requestPetGoOut",
                   "id", id,
                   0, 4294967295);
    this._packet(C.encodePetGoOut, id);
    return true;
  }

  // PK 模式: sys24 只有发送
  // 24/3 mode:i8 (1-5 可选,
  // 6 阵营旧不可选; 会话只
  // 校验 writeByte 域, 可选
  // 性由视图层守), 无下行
  // 注册, 当前模式回读属性
  // AP_PK_MODE=45。未注册
  // 下行 24/3 折叠透出。
  requestPkMode(mode) {
    this._inGameFor("requestPkMode");
    this._forgeInt("requestPkMode",
                   "mode", mode,
                   -128, 127);
    this._packet(C.encodePkMode, mode);
    return true;
  }
  // 旧 Alt+H 循环切换:
  // 当前属性值 -> 下一模式
  // 发 24/3, 返回新模式。
  cyclePkMode(currentMode) {
    const next =
      nextPkModeCycle(currentMode);
    this.requestPkMode(next);
    return next;
  }
  // 跨服: sys33 申请 33/1
  // 空载荷 (旧延迟 2-4s
  // 开 KFView 后写
  // originalRoleId 再发;
  // 本层立即发并记录
  // originalRoleId=
  // selectedRoleId)。下行
  // 33/1 成功只透出连接
  // 计划, 不自动连跨服
  // 网关 (须楼主批准)。
  requestKuafuApply() {
    this._inGameFor(
      "requestKuafuApply");
    this.kuafu.noteApply(
      this.selectedRoleId ?? null);
    this._packet(C.encodeCrossApply);
    return true;
  }

  // 平台福利: sys32 46 个
  // send_32_* 通用发送, 按
  // codec 布局校验参数个数
  // 与 i8/i32 域 (36/56/61
  // 第二参旧默认 0 可省);
  // 渠道 window.* 外链/下载/
  // 绑手机/实名/上报不复刻
  // (见 platform4366.mjs)。
  // pfId 注入决定共用下行
  // 38/40/42/44/46/48/51/
  // 56/61 按哪个渠道 Info
  // 布局读 (旧 bXKx 按 pfID)。
  setPlatform4366(pfId) {
    return this.platform4366
      .setPlatform(pfId);
  }
  requestPlatform4366(msg, ...args) {
    this._inGameFor(
      "requestPlatform4366");
    const layout = C
      .PLATFORM4366_SEND_LAYOUTS[msg];
    if (!layout)
      throw new RangeError(
        `requestPlatform4366 msg `
        + `${msg} no send`);
    const min = (msg === 36
      || msg === 56 || msg === 61)
      ? 1 : layout.length;
    if (args.length < min
        || args.length > layout.length)
      throw new RangeError(
        `requestPlatform4366 ${msg} `
        + `args ${min}-${layout.length}`);
    layout.forEach((kind, i) => {
      if (args[i] === undefined) return;
      this._forgeInt(
        "requestPlatform4366",
        `arg${i}`, args[i],
        kind === "i8" ? -128 : -2147483648,
        kind === "i8" ? 127 : 2147483647);
    });
    this._packet(C.encodePlatform4366,
                 msg, ...args);
    return true;
  }
  // 按 pfId 查对应渠道礼包
  // (旧 initPlatformFuli 进图
  // 自动查/FuLi4366Win open
  // 查 32/1; 未知 pf 查 32/1)。
  // loginWay/vipLevel/fcm 旧
  // 由渠道 window 注入, 本层
  // 显式传参默认 0。
  requestPlatform4366Query({
      loginWay = 0, vipLevel = 0,
      fcm = 0 } = {}) {
    const msg = PLATFORM_QUERY_MSG[
      this.platform4366.pfKey] ?? 1;
    if (msg === 15)
      return this.requestPlatform4366(
        15, vipLevel, loginWay, fcm);
    const layout = C
      .PLATFORM4366_SEND_LAYOUTS[msg];
    return layout.length
      ? this.requestPlatform4366(
          msg, loginWay)
      : this.requestPlatform4366(msg);
  }

  // 全局: sys26 杂项 (开服天数/服务器时间/
  // 各转人数/附近玩家/排行榜/沙城/行会榜/
  // 摇钱树/累计在线/QQ蓝钻/激活码/改名/膜拜/
  // 福利卡/狂暴/官职/假人)。配置表经
  // setGlobalTables 注入 (同仓库先例)。
  // 视图层拦截 (余额/次数/开放判定/平台文本
  // 过滤) 会话不拦, 只校验参数域防截断误发;
  // 第三方文本过滤/上报不复刻 (见 global.mjs)。
  setGlobalTables(tables) {
    this.globalData.setConfProviders({
      systemOpenRows: () =>
        tables?.systemOpenRows() ?? null,
      systemOpenMainRows: () =>
        tables?.systemOpenMainRows() ?? null,
      levelUpExpRow: (level) =>
        tables?.levelUpExpRow(level) ?? null,
      officeRow: (pos) =>
        tables?.officeRow(pos) ?? null,
      popupRows: () =>
        tables?.popupRows() ?? null,
      getItemRouteRow: (id) =>
        tables?.getItemRouteRow(id) ?? null,
      moneytreeConfig: () =>
        tables?.moneytreeConfig() ?? null,
      onlineTimeRow: (type, id) =>
        tables?.onlineTimeRow(type, id) ?? null,
      onlineTimeRows: (type) =>
        tables?.onlineTimeRows(type) ?? null,
      blueDiamondLevelRows: () =>
        tables?.blueDiamondLevelRows() ?? null,
      blueDiamondDailyRows: () =>
        tables?.blueDiamondDailyRows() ?? null,
    });
  }
  _globalByte(name, field, value,
              min = 0, max = 127) {
    if (!Number.isInteger(value)
        || value < min || value > max)
      throw new RangeError(
        `${name} ${field} must be integer `
        + `${min}-${max}`);
    return value;
  }
  _globalString(name, field, value) {
    if (typeof value !== "string"
        || value.length === 0)
      throw new RangeError(
        `${name} ${field} must be non-empty string`);
    return value;
  }
  // 26/4 死发送 (无调用点): 只透出编码。
  requestGlobal4() {
    this._inGameFor("requestGlobal4");
    this._packet(C.encodeGlobal4Request);
  }
  reportQQBlueInfo(blueType, year, level) {
    this._inGameFor("reportQQBlueInfo");
    this._packet(C.encodeGlobalQQBlueReport,
      this._globalByte("reportQQBlueInfo",
        "blueType", blueType),
      this._globalByte("reportQQBlueInfo",
        "year", year),
      this._globalByte("reportQQBlueInfo",
        "level", level));
  }
  requestQQGiftInfo() {
    this._inGameFor("requestQQGiftInfo");
    this._packet(C.encodeGlobalQQGiftRequest);
  }
  claimQQGift(type, sub) {
    this._inGameFor("claimQQGift");
    this._packet(C.encodeGlobalQQGiftClaim,
      this._globalByte("claimQQGift", "type",
        type, 1),
      this._globalByte("claimQQGift", "sub", sub));
  }
  // series 为改名卡 ItemSeries (f64 有限数)。
  changeName(series, name) {
    this._inGameFor("changeName");
    if (typeof series !== "number"
        || !Number.isFinite(series))
      throw new RangeError(
        "changeName series must be finite number");
    this._packet(C.encodeGlobalChangeName, series,
      this._globalString("changeName", "name",
        name));
  }
  requestNearPlayers() {
    this._inGameFor("requestNearPlayers");
    this._packet(C.encodeGlobalNearPlayersRequest);
  }
  requestRoleCircleCounts() {
    this._inGameFor("requestRoleCircleCounts");
    this._packet(C.encodeGlobalRoleCircleRequest);
  }
  worshipPlayer(type, name) {
    this._inGameFor("worshipPlayer");
    this._globalByte("worshipPlayer", "type",
      type, -2147483648, 2147483647);
    this._packet(C.encodeGlobalWorship, type,
      this._globalString("worshipPlayer", "name",
        name));
  }
  buyWelfareCard(type) {
    this._inGameFor("buyWelfareCard");
    this._packet(C.encodeGlobalBuyCard,
      this._globalByte("buyWelfareCard", "type",
        type, 1));
  }
  confirmWelfareCard(type) {
    this._inGameFor("confirmWelfareCard");
    this._packet(C.encodeGlobalBuyCardConfirm,
      this._globalByte("confirmWelfareCard",
        "type", type, 1));
  }
  redeemCode(code) {
    this._inGameFor("redeemCode");
    this._packet(C.encodeGlobalRedeemCode,
      this._globalString("redeemCode", "code",
        code));
  }
  openViolentState() {
    this._inGameFor("openViolentState");
    this._packet(C.encodeGlobalViolentOpen);
  }
  _globalRank(name, type, count) {
    this._globalByte(name, "type", type,
      -32768, 32767);
    this._globalByte(name, "count", count, 1);
  }
  requestRankList(type, count = 100) {
    this._inGameFor("requestRankList");
    this._globalRank("requestRankList",
      type, count);
    this._packet(C.encodeGlobalRankRequest,
      type, count);
  }
  requestShabakInfo() {
    this._inGameFor("requestShabakInfo");
    this._packet(C.encodeGlobalShabakRequest);
  }
  requestOfficeUp() {
    this._inGameFor("requestOfficeUp");
    this._packet(C.encodeGlobalOfficeUp);
  }
  requestCashCow() {
    this._inGameFor("requestCashCow");
    this._packet(C.encodeGlobalCashCowRequest);
  }
  claimCashCow() {
    this._inGameFor("claimCashCow");
    this._packet(C.encodeGlobalCashCowClaim);
  }
  requestCumulativeOnline() {
    this._inGameFor("requestCumulativeOnline");
    this._packet(C.encodeGlobalCumulativeRequest);
  }
  claimCumulativeOnline(type, id) {
    this._inGameFor("claimCumulativeOnline");
    this._packet(C.encodeGlobalCumulativeClaim,
      this._globalByte("claimCumulativeOnline",
        "type", type, 1),
      this._globalByte("claimCumulativeOnline",
        "id", id, 1, 2147483647));
  }
  requestGuildRank(type = 10021, count = 50) {
    this._inGameFor("requestGuildRank");
    this._globalRank("requestGuildRank",
      type, count);
    this._packet(C.encodeGlobalGuildRankRequest,
      type, count);
  }
  requestCrossRankList(type, count = 100) {
    this._inGameFor("requestCrossRankList");
    this._globalRank("requestCrossRankList",
      type, count);
    this._packet(C.encodeGlobalCrossRankRequest,
      type, count);
  }
  requestDummyInfo(rid) {
    this._inGameFor("requestDummyInfo");
    this._globalByte("requestDummyInfo", "rid",
      rid, 0, 4294967295);
    this._packet(C.encodeGlobalDummyRequest, rid);
  }

  get self() { return this.store.self; }
  get selfPos() {
    const s = this.self;
    return s ? { x: s.props.get(PROP.AP_X), y: s.props.get(PROP.AP_Y),
                 dir: s.props.get(PROP.AP_DIR) } : null;
  }

  // 走/跑一格(两格): 发当前坐标+方向, 乐观更新自己位置。
  // 路径格被活实体占用时不发包只转方向, 返回 null:
  // 2026-12-26 零区实测走/跑入怪所在格 (含跑的中间格)
  // 服务器一律 0/24 拒绝 + 0/8 纠正, 预检避免橡皮筋。
  // 地图墙体碰撞会话层无地图数据, 仍靠服务器纠正。
  move(dir, { run = false } = {}) {
    const s = this.self;
    if (this.state !== "in-game" || !s) throw new Error(`move in state ${this.state}`);
    const d = ((dir % 8) + 8) % 8;
    const x = s.props.get(PROP.AP_X), y = s.props.get(PROP.AP_Y);
    const v = DIR_VECTORS[d], steps = run ? 2 : 1;
    for (let i = 1; i <= steps; i++) {
      const cx = x + v.x * i, cy = y + v.y * i;
      for (const e of this.store.entities.values()) {
        if (e === s || e.dead) continue;
        if (e.props.get(PROP.AP_X) === cx &&
            e.props.get(PROP.AP_Y) === cy) {
          s.props.set(PROP.AP_DIR, d);
          return null;
        }
      }
    }
    this._packet(run ? C.encodeRun : C.encodeWalk,
      x, y, d, this._now() % 100000000);
    const to = { x: x + v.x * steps, y: y + v.y * steps };
    s.props.set(PROP.AP_X, to.x);
    s.props.set(PROP.AP_Y, to.y);
    s.props.set(PROP.AP_DIR, d);
    this._pendingMove = { from: { x, y }, to, dir: d, run };
    return to;
  }

  _dirToward(recog) {
    const p = this.selfPos, t = this.store.get(recog);
    if (!p || !t) return p?.dir ?? 4;
    return dirFromVector(
      t.props.get(PROP.AP_X) - p.x, t.props.get(PROP.AP_Y) - p.y) ?? p.dir ?? 4;
  }

  // 拉技能列表 5/1 (进图服务端不主动下发,
  // 2026-12-25 零区 live 实测)。
  requestSkills() {
    if (this.state !== "in-game" &&
        this.state !== "entering")
      throw new Error(
        `requestSkills in state ${this.state}`);
    this._packet(C.encodeSkillListRequest);
    return true;
  }

  // 普攻: 5/6 锁定目标, 服务端自动攻击。
  lockTarget(recog) {
    if (this.state !== "in-game") throw new Error(`lockTarget in state ${this.state}`);
    this.targetRecog = recog;
    this._packet(C.encodeLockTarget, recog, this._dirToward(recog));
  }

  // 技能施法 5/2。skillId=0 是普攻的错误发法 (会被 0/24 拒绝),
  // 普攻请用 lockTarget。
  useSkill(skillId, recog = this.targetRecog) {
    if (this.state !== "in-game") throw new Error(`useSkill in state ${this.state}`);
    if (!skillId) throw new RangeError("skillId=0 rejected by server; use lockTarget for normal attack");
    const t = recog != null ? this.store.get(recog) : null;
    const p = this.selfPos;
    const tx = t?.props.get(PROP.AP_X) ?? p.x;
    const ty = t?.props.get(PROP.AP_Y) ?? p.y;
    this._packet(C.encodeUseSkill, skillId, recog ?? 0n, tx, ty,
      recog != null ? this._dirToward(recog) : (p.dir ?? 4));
  }


  // 传输层每收到一帧调用一次。返回本帧事件 (未知/忽略为 null)。
  // 解码失败不抛: 进图初始化洪峰里单包异常不能拖垮会话,
  // 计数并以 decode-error 事件透出 (旧客户端静默丢弃)。
  handleFrame(bytes) {
    const buf = bytes instanceof Uint8Array ? bytes : Uint8Array.from(bytes);
    if (this.state === "await-salt") {
      this.salt = C.decodeSalt(buf);
      const { account, token, serverId } = this._creds;
      this._packet(C.encodeCheckAccount, account, token, serverId);
      this._lastHeartbeatAt = this._now();
      this._setState("await-roles");
      return this._emit({ type: "salt", salt: this.salt });
    }
    let d;
    try {
      d = C.decodeServerPacket(buf, this.salt);
    } catch (e) {
      this.decodeErrors++;
      return this._emit({ type: "decode-error", error: String(e.message || e) });
    }
    const statKey = `${d.sys}/${d.msg}`;
    let stat = this.frameStats.get(statKey);
    if (!stat) {
      stat = { count: 0, maxLen: 0,
               maxRemaining: 0, errors: [] };
      this.frameStats.set(statKey, stat);
    }
    stat.count++;
    if (buf.length > stat.maxLen)
      stat.maxLen = buf.length;
    try {
      const ev = this._dispatch(d.sys, d.msg, d.payload);
      const rem = d.payload.remaining;
      if (rem > stat.maxRemaining)
        stat.maxRemaining = rem;
      return ev;
    } catch (e) {
      this.decodeErrors++;
      if (stat.errors.length < 3)
        stat.errors.push(
          String(e.message || e));
      return this._emit({ type: "decode-error", sys: d.sys, msg: d.msg,
                          error: String(e.message || e) });
    }
  }

  _dispatch(sys, msg, r) {
    if (sys === 255) {
      switch (msg) {
        case 1: {
          const { code } = C.decodeLoginError(r);
          this.loginError = Math.abs(code);
          this._setState("error");
          return this._emit({ type: "login-error", code: this.loginError });
        }
        case 2: {
          const rl = C.decodeRoleList(r); // 尾随字节透出 tail (30c)
          this.accountId = rl.accountId;
          this.roles = rl.roles;
          this.roleListTail = rl.tail;
          this._setState("roles");
          const ev = this._emit({ type: "role-list", ...rl });
          // 重连后自动重进已选角色
          if (this.selectedRoleId != null &&
              this.roles.some((x) => x.id === this.selectedRoleId)) {
            this.enterGame(this.selectedRoleId);
          }
          return ev;
        }
        case 3: {
          const res = C.decodeCreateRoleResult(r);
          if (res.error === 0) {
            this._packet(C.encodeCreateRoleAck);
            this._setState("await-roles");
          }
          return this._emit({ type: "create-role-result", ...res });
        }
        case 5:
          return this._emit({ type: "random-name", ...C.decodeRandomName(r) });
        default:
          this.store.unknownCount++;
          return null;
      }
    }
    if (sys === 0 && msg === 71) {
      // 排行榜回包 (旧 post_s_0_71 ->
      // rankModel.dicRank[type])
      const ev = this.rank.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 0 && msg === 10) { // 保活: 回 0/2
      this._packet(C.encodeTimeReply, Math.floor(this._now() / 1000));
      return { type: "time-ping" };
    }
    if (sys === 0 && msg === 13) {
      this.map = C.decodeMapChange(r);
      // 旧 GameMapInfo.fubenID setter:
      // 变化清 currentActId +
      // FuBenMgr.timeRemaining (波次不清)
      if (this.fuben.setFubenID(
            this.map.fubenID))
        this.activity.currentActId = 0;
      // 旧 post_g_0_13 -> dCGQ: 切图
      // destroy 全部地面掉落 (消费
      // 拾取名单), 名单本身不清
      this.drop.clearMap();
      return this._emit({ type: "map", ...this.map });
    }
    if (sys === 0 && msg === 8) { // 位置纠正 (走位被拒等)
      const p = C.decodePositionCorrect(r);
      const s = this.self;
      if (s) { s.props.set(PROP.AP_X, p.x); s.props.set(PROP.AP_Y, p.y); }
      this._pendingMove = null;
      return this._emit({ type: "pos-correct", ...p });
    }
    if (sys === 5 && msg === 1) {
      this.skills = C.decodeSkillList(r);
      return this._emit({ type: "skill-list", skills: this.skills });
    }
    if (sys === 7) {
      const ev = this.equip.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 8) {
      const ev = this.bag.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 9) {
      const ev = this.chat.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 6) {
      const ev = this.tasks.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 10) {
      const ev = this.guild.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 25) {
      const ev = this.activity.apply(sys, msg, r);
      if (ev) {
        // 25/8 旧客户端自动回 send_25_2(actId) 拉详情
        if (ev.autoRequest && this.state === "in-game")
          this._packet(C.encodeActivityRequest, ev.id);
        return this._emit(ev);
      }
      this.store.unknownCount++;
      return null;
    }
    if (sys === 41) {
      const ev = this.friends.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 50) {
      const ev = this.mail.apply(sys, msg, r);
      if (ev) {
        // 50/4 未读被领: 旧 MailView 逐封补发 50/1 标已读
        if (ev.markReadIds?.length && this.state === "in-game")
          for (const id of ev.markReadIds)
            this._packet(C.encodeMailRead, id);
        return this._emit(ev);
      }
      this.store.unknownCount++;
      return null;
    }
    if (sys === 54) {
      const ev = this.titles.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 51) {
      const ev = this.fashions.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 58) {
      const ev = this.soldierSouls.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 28) {
      const ev = this.achievements.apply(sys, msg, r);
      if (ev) {
        // 28/2 成功旧 Mgr 立即 sendRedDot 拉页红点
        if (ev.autoRequestRedDot && this.state === "in-game")
          this._packet(C.encodeAchievementRedDotRequest);
        return this._emit(ev);
      }
      this.store.unknownCount++;
      return null;
    }
    if (sys === 12) {
      const ev = this.shop.apply(sys, msg, r);
      if (ev) {
        // 12/3 旧 Mgr 开 ShopView 即 sendShopList 拉列表
        // (small=-1 旧视图取首个页签, 本层无页签表,
        // 校验不过不发, 切片打开面板后切页签重拉)
        if (ev.openShop && this.state === "in-game") {
          try {
            this.requestShopList(ev.shopType, ev.shopSmallType);
          } catch { /* small=-1 等非法页签不补发 */ }
        }
        return this._emit(ev);
      }
      this.store.unknownCount++;
      return null;
    }
    if (sys === 11) {
      const ev = this.circle.apply(sys, msg, r);
      // 11/2 result=1 旧 CircleMgr 自动
      // send_26_45 拉各转人数 (sys26 已接入补发)
      if (ev?.autoRequestGlobal45
          && this.state === "in-game")
        this._packet(
          C.encodeGlobalRoleCircleRequest);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 18) {
      const ev = this.bless.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 29) {
      const ev = this.strengthen.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 49) {
      const ev = this.boss.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 31) {
      const ev = this.ghost.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 23) {
      const ev = this.warehouse.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 26) {
      const ev = this.globalData.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 20) {
      const ev = this.fuben.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 15) {
      const ev = this.drop.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 13) {
      const ev =
        this.privateDeals.apply(sys, msg, r);
      if (ev) {
        // 13/9/10 旧 closeView ->
        // close() 无条件回发 13/6
        if (ev.autoCancel
            && this.state === "in-game")
          this._packet(C.encodeTradeCancel);
        return this._emit(ev);
      }
      this.store.unknownCount++;
      return null;
    }
    if (sys === 17) {
      const ev = this.setting.apply(
        sys, msg, r, {
          isMobile: this.isMobile,
          // 转生上下文: 自己属性
          // AP_ACTOR_CIRCLE, 未进图
          // 未知 null 不补发 scale
          circle: this.self?.props.get(
            PROP.AP_ACTOR_CIRCLE) ?? null,
          hasSkill: (id) => this.skills
            .some((s) => s.skillId === id),
        });
      if (ev) {
        // getSystem 低转生自动改
        // scale: 旧连发 3×17/4
        if (ev.autoScaleFix?.length
            && this.state === "in-game")
          for (const fix of ev.autoScaleFix)
            this._packet(
              C.encodeSettingSwitch,
              fix.group, fix.key,
              fix.value);
        return this._emit(ev);
      }
      this.store.unknownCount++;
      return null;
    }
    if (sys === 19) {
      const ev = this.forge.apply(
        sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 27) {
      const ev = this.tradeLine.apply(
        sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 24) {
      const ev = this.pk.apply(
        sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 33) {
      const ev = this.kuafu.apply(
        sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 32) {
      const ev = this.platform4366.apply(
        sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 34 || sys === 35) {
      const ev = this.petSetting.apply(
        sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 16) {
      const ev = this.team.apply(sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    if (sys === 52) {
      const ev = this.unknownDownlink.apply(
        sys, msg, r);
      if (ev) return this._emit(ev);
      this.store.unknownCount++;
      return null;
    }
    const ev = applyServerMessage(this.store, sys, msg, r);
    if (ev?.type === "self-create" && this.state === "entering") {
      this._setState("in-game");
    }
    if (ev) this._emit(ev);
    return ev;
  }
}
