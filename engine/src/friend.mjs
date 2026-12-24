// 好友消息解码与状态折叠 (离线, 不连服务器)
// 证据: main.min app.KWGP (Friends 系统 sys41, 注册 4 条:
//   3 列表/8 申请推送/7 删除回包/9 仇人报告), app.SCFriendData,
//   FriendState/FriendProtocol 枚举, app.FriendView (六页签
//   好友/附近/关注/黑名单/申请/仇人) 与 FriendAddGoodFriendView。
// 真实字节: 零区 fixture 含 41/3 两条 (进图洪峰服务端主动
// 下发好友 type1 与关注 type3 空列表, count:i32=0), 本层
// 回放恰好读完; 其余消息合成包验证, 真实字节待楼主批准
// 零区实测核对。附近玩家列表走 sys26/44 (Global), 不在本层。
//
// 未定性/旧客户端怪癖 (原样透出, 不编造):
// - 41/3 列表 type 只认 1好友/2黑名单/3关注, 其余 type
//   旧客户端读完即丢 (不存表); 本层透出 discarded 计数。
// - 41/7 删除回包只有 delId, 不带 type: 旧面板按当前页签
//   从对应列表删, 切错页签删不掉; 本层从三列表都删并
//   透出 removedFrom, 行为差异如实标注。
// - 41/8 申请推送同 roleId 旧客户端直接丢弃不更新;
//   回复/全部接受后本地移除申请 (会话层), 无服务端确认包。
// - 关注颜色 color 旧客户端经 FriendColorMenu 选色发 41/6,
//   色值枚举未核 (菜单数据源未追), 原样透出 byte。
// - time/superLv/killType/sceneID 语义未逐项核, 原样透出;
//   仇人列表旧客户端按 time 降序, 好友/关注/黑名单在线在前。

export const FRIEND_STATE = {
  Friend: 1, BlackList: 2, Concern: 3,
  Near: 4, Report: 5, Other: 6,
};
export const friendStateLabel = (type) => ({
  1: "好友", 2: "黑名单", 3: "关注",
  4: "附近", 5: "仇人", 6: "申请",
}[type] ?? `类型${type}`);

// SCFriendData 41/3 列表条目 (type 由包头 a 赋, 不在线上)
export function decodeFriendEntry(r, type) {
  return {
    roleId: r.u32(),
    nickName: r.string(),
    profession: r.i8(),  // 1战士/2法师/3道士
    level: r.i32(),
    icon: r.i8(),
    sex: r.i8(),
    color: r.i8(),       // 关注颜色 byte, 枚举未核
    turn: r.i8(),        // 转生
    online: r.i8(),
    guild: r.string(),
    time: r.u32(),
    superLv: r.u32(),
    type,
  };
}
// 41/8 申请推送条目 (字段序与 41/3 不同: level 在
// profession 前, 无 icon/color/turn/online/guild/time)
export function decodeFriendRequest(r) {
  return {
    roleId: r.u32(),
    nickName: r.string(),
    level: r.i32(),
    profession: r.i8(),
    sex: r.i8(),
    superLv: r.u32(),
    type: FRIEND_STATE.Other,
  };
}
// 41/9 仇人报告条目
export function decodeFriendReport(r) {
  return {
    roleId: r.u32(),
    nickName: r.string(),
    time: r.u32(),
    sceneID: r.u32(),
    killType: r.i8(),
    type: FRIEND_STATE.Report,
  };
}

// 在线在前 (旧 post_gFriendsList sort, 等值返回 undefined,
// 这里返回 0 保持原序)。
export function sortFriendsOnlineFirst(list) {
  return [...list].sort((a, b) =>
    (!!a.online !== !!b.online) ? (a.online ? -1 : 1) : 0);
}

// 好友状态: 好友/黑名单/关注三列表 (41/3 按 type 整表
// 替换) + 申请 (41/8 只增去重) + 仇人 (41/9 整表替换)。
export class FriendStore {
  constructor() {
    this.friends = [];
    this.blackList = [];
    this.concernList = [];
    this.applications = [];  // 41/8 申请, 回复后会话层移除
    this.reportList = [];    // 41/9 仇人, time 降序
    this.loadedTypes = new Set(); // 收到过 41/3 的 type
    this.reportLoaded = false;
    this.lastDelId = null;   // 旧 delId
  }
  get loaded() { return this.loadedTypes.size > 0; }
  listFor(type) {
    return type === FRIEND_STATE.Friend ? this.friends
      : type === FRIEND_STATE.BlackList ? this.blackList
      : type === FRIEND_STATE.Concern ? this.concernList
      : null;
  }
  isFriend(roleId) {
    return this.friends.some((f) => f.roleId === roleId);
  }
  concernOf(roleId) {
    return this.concernList.find((f) => f.roleId === roleId) ?? null;
  }
  onlineCount(type = FRIEND_STATE.Friend) {
    return (this.listFor(type) ?? [])
      .filter((f) => f.online === 1).length;
  }
  removeApplication(roleId) {
    const i = this.applications.findIndex((a) => a.roleId === roleId);
    if (i >= 0) this.applications.splice(i, 1);
    return i >= 0;
  }
  clearApplications() {
    const n = this.applications.length;
    this.applications = [];
    return n;
  }
  clear() {
    this.friends = [];
    this.blackList = [];
    this.concernList = [];
    this.applications = [];
    this.reportList = [];
    this.loadedTypes = new Set();
    this.reportLoaded = false;
    this.lastDelId = null;
  }
  // 派发 sys41; 未知 msg 返回 null (调用方计数)。
  apply(sys, msg, r) {
    if (sys !== 41) return null;
    switch (msg) {
      case 3: { // 列表全量: count:i32, type:i8, 条目[count]
        const count = r.i32(), type = r.i8(), list = [];
        for (let i = 0; i < count; i++)
          list.push(decodeFriendEntry(r, type));
        const sorted = sortFriendsOnlineFirst(list);
        if (type === FRIEND_STATE.Friend) this.friends = sorted;
        else if (type === FRIEND_STATE.BlackList) this.blackList = sorted;
        else if (type === FRIEND_STATE.Concern) this.concernList = sorted;
        else // 旧客户端读完即丢, 不存表
          return { type: "friend-list-discarded", listType: type, count };
        this.loadedTypes.add(type);
        return { type: "friend-list", listType: type,
                 list: sorted, count,
                 online: sorted.filter((f) => f.online === 1).length };
      }
      case 7: { // 删除回包: delId:u32 (无 type, 见文件头)
        const roleId = r.u32();
        this.lastDelId = roleId;
        const removedFrom = [];
        for (const [name, list] of [["friends", this.friends],
                                    ["blackList", this.blackList],
                                    ["concernList", this.concernList]]) {
          const i = list.findIndex((f) => f.roleId === roleId);
          if (i >= 0) { list.splice(i, 1); removedFrom.push(name); }
        }
        return { type: "friend-delete", roleId, removedFrom };
      }
      case 8: { // 好友申请推送: 单条, 同 id 旧直接丢弃
        const application = decodeFriendRequest(r);
        if (this.applications.some((a) => a.roleId === application.roleId))
          return { type: "friend-application-duplicate", application };
        this.applications.push(application);
        return { type: "friend-application", application };
      }
      case 9: { // 仇人报告: count:i8, 条目[count], time 降序
        const count = r.i8(), list = [];
        for (let i = 0; i < count; i++) list.push(decodeFriendReport(r));
        list.sort((a, b) => b.time - a.time);
        this.reportList = list;
        this.reportLoaded = true;
        return { type: "friend-report-list", list, count };
      }
      default: return null;
    }
  }
}
