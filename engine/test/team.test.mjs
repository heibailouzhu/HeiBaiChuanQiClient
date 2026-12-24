// 队伍 sys16: 合成包验证 (布局核 main.min Qskf/TeamData/
// NearTeamData/TeamMainView)。零区 fixture 无 sys16, 真实
// 字节待楼主批准零区实测核对。
import { test } from "node:test";
import assert from "node:assert/strict";
import { Writer, Reader, decodeClientPacket, encodeServerPacket,
         encodeTeamListRequest, encodeTeamNearRequest,
         encodeTeamStateRequest, encodeTeamInvite, encodeTeamLeave,
         encodeTeamDestroy, encodeTeamApply, encodeTeamSetLeader,
         encodeTeamKick, encodeTeamApplyReply, encodeTeamAuto,
         encodeTeamNeedConfirm } from "../src/codec.mjs";
import { TeamStore, sortTeamMembers } from "../src/team.mjs";
import { teamPanelStateFor } from "../src/team_panel.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
const M = (roleId, nickName, extra = {}) => ({
  roleId, nickName, level: 80, turn: 5, profession: 1, sex: 0,
  online: 1, sceneId: 100, maxHP: 1000, curHP: 900, superLv: 0,
  ...extra,
});
const memberW = (w, m) => w.u32(m.roleId).string(m.nickName)
  .i32(m.level).i8(m.turn).i8(m.profession).i8(m.sex)
  .i8(m.online).i32(m.sceneId).u32(m.maxHP).u32(m.curHP)
  .u32(m.superLv);

test("16/1 全量+队长尾随+排序, 空队无 leader 尾随", () => {
  const store = new TeamStore();
  const w = new Writer().i8(3);
  memberW(w, M(11, "甲", { level: 90 }));
  memberW(w, M(22, "乙", { level: 99, online: 0 }));
  memberW(w, M(33, "丙", { level: 85, profession: 2, superLv: 7 }));
  w.u32(33);
  const r = readerOf(w);
  const ev = store.apply(16, 1, r);
  assert.equal(ev.type, "team-list");
  assert.equal(r.remaining, 0);
  assert.equal(store.loaded, true);
  assert.equal(store.leaderId, 33);
  // 队长丙在前, 其次在线甲, 离线乙最后 (等级不敌在线)
  assert.deepEqual(store.members.map((m) => m.roleId), [33, 11, 22]);
  assert.equal(store.members[0].superLv, 7);
  assert.equal(store.isLeader(33), true);
  assert.equal(store.inTeam, true);

  const ev0 = store.apply(16, 1, readerOf(new Writer().i8(0)));
  assert.equal(ev0.count, 0);
  assert.equal(store.leaderId, null);
  assert.equal(store.inTeam, false);
  assert.deepEqual(sortTeamMembers(
    [M(1, "a", { level: 10 }), M(2, "b", { level: 20 })], null)
    .map((m) => m.roleId), [2, 1]); // 无队长按等级降序
});

test("16/2 新增/替换 + 16/5 换队长 + 16/3/16/6 移除 + 16/7 解散", () => {
  const store = new TeamStore();
  const w = new Writer().i8(1);
  memberW(w, M(11, "甲")); w.u32(11);
  store.apply(16, 1, readerOf(w));

  const add = store.apply(16, 2,
    readerOf(memberW(new Writer(), M(22, "乙"))));
  assert.deepEqual([add.type, add.replaced], ["team-member-add", false]);
  const reAdd = store.apply(16, 2,
    readerOf(memberW(new Writer(), M(22, "乙", { curHP: 500 }))));
  assert.equal(reAdd.replaced, true);
  assert.equal(store.size, 2); // 同 id 不重复行
  assert.equal(store.member(22).curHP, 500);

  const lead = store.apply(16, 5, readerOf(new Writer().u32(22)));
  assert.deepEqual([lead.type, lead.leaderId], ["team-leader", 22]);
  assert.equal(store.members[0].roleId, 22);

  const del = store.apply(16, 3, readerOf(new Writer().u32(11)));
  assert.deepEqual([del.type, del.existed, del.via],
    ["team-member-remove", true, "del"]);
  const logout = store.apply(16, 6, readerOf(new Writer().u32(99)));
  assert.deepEqual([logout.existed, logout.via], [false, "logout"]);
  assert.equal(store.lastRemovedRoleId, 99);

  store.apply(16, 4, readerOf(new Writer().u32(44).string("丁")));
  const destroy = store.apply(16, 7, readerOf(new Writer()));
  assert.deepEqual([destroy.type, destroy.hadMembers],
    ["team-destroy", 1]);
  assert.equal(store.size, 0);
  assert.equal(store.leaderId, null);
  assert.equal(store.applications.length, 0);
});

test("16/4 申请 + 16/14 邀请(含空忽略) + 16/9 开关 + 未知 msg", () => {
  const store = new TeamStore();
  const app = store.apply(16, 4,
    readerOf(new Writer().u32(44).string("丁")));
  assert.equal(app.type, "team-application");
  assert.deepEqual(app.application,
    { roleId: 44, nickName: "丁", timer: 15 });
  assert.equal(store.lastApplicationRoleId, 44);
  store.apply(16, 4, readerOf(new Writer().u32(44).string("丁")));
  assert.equal(store.applications.length, 1); // 重复申请去重

  const inv = store.apply(16, 14,
    readerOf(new Writer().u32(55).string("戊")));
  assert.deepEqual([inv.type, inv.invite.inviteName],
    ["team-invite", "戊"]);
  const ignored = store.apply(16, 14,
    readerOf(new Writer().u32(0).string("")));
  assert.equal(ignored.type, "team-invite-ignored");
  assert.equal(store.invites.length, 1);

  const st = store.apply(16, 9, readerOf(new Writer().i8(1)));
  assert.deepEqual([st.type, st.autoTeam, st.auto],
    ["team-state", 1, true]);
  const st0 = store.apply(16, 9, readerOf(new Writer().i8(0)));
  assert.equal(st0.auto, false);

  assert.equal(store.apply(16, 99, readerOf(new Writer())), null);
  assert.equal(store.apply(6, 1, readerOf(new Writer())), null);
});

test("16/11 附近队伍 + 16/12 在线状态原地替换(不在表不新增)", () => {
  const store = new TeamStore();
  const w = new Writer().i8(2);
  w.u32(11).string("甲").i32(90).i8(5).i8(3).string("黑白楼");
  w.u32(22).string("乙").i32(80).i8(0).i8(1).string("");
  const r = readerOf(w);
  const ev = store.apply(16, 11, r);
  assert.equal(ev.type, "team-near-list");
  assert.equal(r.remaining, 0);
  assert.equal(store.nearLoaded, true);
  assert.deepEqual(store.nearTeams[0], {
    roleId: 11, nickName: "甲", level: 90, turn: 5,
    teamNum: 3, guildName: "黑白楼",
  });

  const lw = new Writer().i8(1);
  memberW(lw, M(11, "甲")); lw.u32(11);
  store.apply(16, 1, readerOf(lw));
  const upd = store.apply(16, 12, readerOf(memberW(new Writer(),
    M(11, "甲", { online: 0, curHP: 0, sceneId: 101 }))));
  assert.deepEqual([upd.type, upd.existed],
    ["team-member-update", true]);
  assert.equal(store.member(11).online, 0);
  assert.equal(store.member(11).sceneId, 101);
  const miss = store.apply(16, 12,
    readerOf(memberW(new Writer(), M(77, "庚"))));
  assert.equal(miss.existed, false);
  assert.equal(store.size, 1);
});

test("队伍面板行: 队长/自己/职业/HP/附近/申请/邀请/开关文案", () => {
  const store = new TeamStore();
  const w = new Writer().i8(2);
  memberW(w, M(11, "甲", { profession: 3 }));
  memberW(w, M(22, "乙", { online: 0, maxHP: 0, curHP: 0 }));
  w.u32(11);
  store.apply(16, 1, readerOf(w));
  store.apply(16, 11, readerOf(new Writer().i8(1)
    .u32(33).string("丙").i32(85).i8(2).i8(4).string("")));
  store.apply(16, 4, readerOf(new Writer().u32(44).string("丁")));
  store.apply(16, 14, readerOf(new Writer().u32(55).string("戊")));
  store.apply(16, 9, readerOf(new Writer().i8(1)));

  const panel = teamPanelStateFor({ team: store, open: true,
                                    selfRoleId: 22 });
  assert.equal(panel.summaryText, "2 人队伍");
  assert.equal(panel.selfIsLeader, false);
  assert.equal(panel.rows[0].display,
    "队长 甲 Lv80 5转 道士 HP 900/1000 在线");
  assert.equal(panel.rows[1].isSelf, true);
  assert.match(panel.rows[1].display, /离线$/);
  assert.equal(panel.nearRows[0].display, "丙 Lv85 2转 队伍4人");
  assert.equal(panel.applicationRows[0].display, "丁 申请加入队伍");
  assert.equal(panel.inviteRows[0].display, "戊 邀请您加入组队");
  assert.equal(panel.autoTeamText, "开");
  assert.equal(panel.confirmTeamText, "未知(无回读)");

  const empty = teamPanelStateFor({ team: null });
  assert.equal(empty.summaryText, "队伍未加载");
  assert.deepEqual(empty.rows, []);
  assert.equal(empty.autoTeamText, "未知");
});

test("C->S 编码形状: sys16 全部 12 个发送 msg", () => {
  const head = (b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg, d.payload];
  };
  for (const [enc, msg] of [
    [encodeTeamListRequest, 1], [encodeTeamLeave, 3],
    [encodeTeamDestroy, 7], [encodeTeamStateRequest, 9],
    [encodeTeamNearRequest, 11],
  ]) {
    const [sys, m, p] = head(enc(7, 3));
    assert.deepEqual([sys, m, p.remaining], [16, msg, 0]);
  }
  // 16/2 按 id: name="" 在前, roleId 在后; 按名字 roleId=0
  let [, m, p] = head(encodeTeamInvite(7, 3, 12345));
  assert.deepEqual([m, p.string(), p.u32(), p.remaining],
    [2, "", 12345, 0]);
  [, m, p] = head(encodeTeamInvite(7, 3, 0, "甲"));
  assert.deepEqual([m, p.string(), p.u32(), p.remaining],
    [2, "甲", 0, 0]);
  for (const [enc, msg] of [
    [encodeTeamApply, 4], [encodeTeamSetLeader, 5],
    [encodeTeamKick, 6],
  ]) {
    const [sys, mm, pp] = head(enc(7, 3, 12345));
    assert.deepEqual([sys, mm, pp.u32(), pp.remaining],
      [16, msg, 12345, 0]);
  }
  [, m, p] = head(encodeTeamApplyReply(7, 3, 44, true));
  assert.deepEqual([m, p.u32(), p.u8(), p.remaining], [8, 44, 1, 0]);
  [, m, p] = head(encodeTeamApplyReply(7, 3, 44, false));
  assert.deepEqual([m, p.u32(), p.u8(), p.remaining], [8, 44, 0, 0]);
  [, m, p] = head(encodeTeamAuto(7, 3, true));
  assert.deepEqual([m, p.u8(), p.remaining], [10, 1, 0]);
  [, m, p] = head(encodeTeamNeedConfirm(7, 3, false));
  assert.deepEqual([m, p.u8(), p.remaining], [14, 0, 0]);
});

test("会话接入: 队伍 API 校验/本地移除 + sys16 派发", () => {
  const sent = [], events = [];
  const s = new GameSession({ send: (b) => sent.push(Buffer.from(b)),
    onEvent: (e) => events.push(e) });
  s.state = "in-game"; s.salt = 9;
  s.requestTeam();
  s.requestTeamState();
  s.requestNearTeams();
  s.inviteToTeam(12345);
  s.inviteToTeam(0, "甲");
  assert.throws(() => s.inviteToTeam(0, "  "), RangeError);
  assert.throws(() => s.applyJoinTeam(0), RangeError);
  s.applyJoinTeam(33);
  s.leaveTeam();
  s.destroyTeam();
  s.setAutoTeam(true);
  s.setTeamNeedConfirm(true);

  // 派发 16/1 后成员关系校验生效
  const ev = s.handleFrame(encodeServerPacket(9, 16, 1, (wr) => {
    wr.i8(2);
    memberW(wr, M(11, "甲")); memberW(wr, M(22, "乙"));
    wr.u32(11);
  }));
  assert.equal(ev.type, "team-list");
  assert.equal(s.team.size, 2);
  assert.equal(events.at(-1).type, "team-list");
  s.setTeamLeader(22);
  s.kickTeamMember(22);
  assert.throws(() => s.kickTeamMember(99), RangeError);

  s.handleFrame(encodeServerPacket(9, 16, 4,
    (wr) => wr.u32(44).string("丁")));
  s.replyTeamApplication(44, true);
  assert.equal(s.team.applications.length, 0);
  s.handleFrame(encodeServerPacket(9, 16, 14,
    (wr) => wr.u32(55).string("戊")));
  s.acceptTeamInvite(55);
  assert.equal(s.team.invites.length, 0);

  const heads = sent.map((b) => {
    const d = decodeClientPacket(b); return [d.sys, d.msg];
  });
  assert.deepEqual(heads, [
    [16, 1], [16, 9], [16, 11], [16, 2], [16, 2], [16, 4],
    [16, 3], [16, 7], [16, 10], [16, 14], [16, 5], [16, 6],
    [16, 8], [16, 4],
  ]);
});
