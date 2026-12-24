// 活动 sys25: 合成包验证 (布局核 main.min TQkyOx/readData/
// YYInfoData/YYMemberInfoData, ISYR/Operate 枚举)。
// 零区 fixture 有 sys25 真实帧 25/1,2,3 (回放另验),
// 其余消息合成包, 待楼主批准零区实测核对。
import { test } from "node:test";
import assert from "node:assert/strict";
import { Writer, Reader, decodeClientPacket,
         encodeActivityOperate, encodeActivityRequest,
         encodeActivity25_3, encodeActivityGift,
         encodeActivitySecretScores } from "../src/codec.mjs";
import { ActivityStore, decodeActivityData, miniTimeSec,
         ACTIVITY_TYPE, OPERATE_C } from "../src/activity.mjs";
import { activityPanelStateFor, activityInfoText }
  from "../src/activity_panel.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
// 合成配置: id -> ActivityType
const CONF = { 10005: 10005, 10003: 10003, 4: 4, 14: 14, 15: 15,
               16: 16, 3: 3, 8: 8, 26: 26, 28: 28, 21: 21, 13: 13,
               10001: 10001, 10002: 10002, 10017: 10017,
               10038: 10038, 10274: 10003 };
const confFor = (id) => CONF[id] ? { Id: id, ActivityType: CONF[id] } : null;
const mkStore = (extra = {}) =>
  new ActivityStore({ confFor, now: () => 1700000000000, ...extra });
// 一条 ActvityData 字节 (不含长度前缀)
const entryBytes = (fill) => { const w = new Writer(); fill(w); return w.bytes(); };
// 25/1,2 全量包: count:i16 + [len:u16(含自身)+条目]
const listW = (entries) => {
  const w = new Writer().i16(entries.length);
  for (const e of entries) w.u16(e.length + 2).raw(e);
  return w;
};

test("25/1 p 全量: 签到/首充正文, 红点排除 13, 未知类型按长度跳过", () => {
  const store = mkStore({ buttonColorFor: () => 2 });
  const sign = entryBytes(w => w.u32(10005).u32(1000).i8(1)
    .u32(0b101).u32(0b010).i8(3));
  const first = entryBytes(w => w.u32(10003).u32(2000).i8(0)
    .u32(500).i8(1));
  const unknown = entryBytes(w => w.u32(99999).u32(3000).i8(1)
    .raw([9, 9, 9, 9, 9])); // 无配置正文 5 字节靠长度跳过
  const excluded = entryBytes(w => w.u32(13).u32(3000).i8(1)
    .i8(1).i32(2)); // DefendTask, redDot 但 id13 排除
  const r = readerOf(listW([sign, first, unknown, excluded]));
  const ev = store.apply(25, 1, r);
  assert.equal(ev.type, "activity-p-list");
  assert.equal(r.remaining, 0);
  assert.equal(store.pLoaded, true);
  assert.equal(store.pActivities.size, 4);
  const s = store.getActivityInfo(10005);
  assert.equal(s.info.signdays, 3);
  assert.equal(s.endTime, miniTimeSec(1000));
  assert.equal(s.openTime, null); // p 列表无 openTime
  assert.deepEqual(store.getActivityInfo(10003).info,
                   { sum: 500, state: 1 });
  assert.equal(store.getActivityInfo(99999).unknown, true);
  assert.equal(store.pActRed[10005], 2);
  assert.equal(store.pActRed[13], undefined);
  assert.equal(store.errors, 1); // 未知条目 seek 计一次
});

test("25/2 act 全量带 openTime / 25/3,4 单条更新清红点 / 25/5 删除", () => {
  const store = mkStore({ buttonColorFor: () => 1 });
  const worship = entryBytes(w => w.u32(4).u32(100).u32(200).i8(1)
    .i32(7));
  let r = readerOf(listW([worship]));
  store.apply(25, 2, r);
  assert.equal(r.remaining, 0);
  assert.equal(store.actLoaded, true);
  assert.equal(store.getActivityInfo(4).openTime, miniTimeSec(100));
  assert.equal(store.actRed[4], 1);
  // 25/4 单条更新 redDot=0 清红点
  r = readerOf(new Writer().u32(4).u32(100).u32(200).i8(0).i32(8));
  const ev = store.apply(25, 4, r);
  assert.equal(ev.type, "activity-update");
  assert.equal(r.remaining, 0);
  assert.equal(store.actRed[4], 0);
  assert.equal(store.getActivityInfo(4).info.times, 8);
  // 25/3 p 单条 (无 openTime)
  r = readerOf(new Writer().u32(10005).u32(200).i8(0)
    .u32(1).u32(0).i8(1));
  assert.equal(store.apply(25, 3, r).type, "activity-p-update");
  assert.equal(r.remaining, 0);
  // 25/5 删除
  r = readerOf(new Writer().u32(4));
  assert.equal(store.apply(25, 5, r).id, 4);
  assert.equal(store.getActivityInfo(4), null);
  assert.equal(store.actRed[4], undefined);
});

test("readData 各类型正文恰好读完", () => {
  const cases = [
    // [id, 正文写, 校验]
    [10001, w => w.u32(900).i8(2).i8(1).i8(1).i8(2).i8(0),
      d => assert.deepEqual(d.info,
        [{ value: 900, id: 1, type: 1 }, { value: 900, id: 2, type: 0 }])],
    [10002, w => w.i8(2).i8(1).i16(3).i8(2).i16(0),
      d => assert.deepEqual(d.info,
        [{ id: 1, times: 3 }, { id: 2, times: 0 }])],
    [10017, w => w.i32(2).i8(5).i32(10).i8(6).i32(0),
      d => assert.equal(d.info[5].limitCount, 10)],
    [16, w => w.i32(123).u16(4).i8(1).u32(77).u32(123)
        .string("甲").u64(9007199254740993n),
      d => { assert.equal(d.info.myRanking, 4);
             assert.equal(d.info.item[0].name, "甲");
             assert.equal(d.info.item[0].playerReg, 9007199254740993n); }],
    [14, w => w.i32(55).i8(3).i32(800).i32(9).i8(1).i8(0)
        .i8(2).i8(5).i8(1).i8(0).i8(3).i8(0).i8(0),
      d => { assert.equal(d.info.warActId, 55);
             assert.equal(d.info.score, 800);
             // 排序比较器怪癖: 恒不返回正数, V8 下升序
             assert.deepEqual(d.info.warArr.map(x => x.lv), [3, 5]); }],
    [15, w => w.i8(2).i8(2).i8(1).i32(50).i8(0).i8(2).i32(100).i8(1),
      d => { assert.equal(d.info.warNum, 2);
             assert.equal(d.info.taskArr[1].rate, 100); }],
    [10038, w => w.u32(1700000600).i8(2),
      d => assert.equal(d.info.time, 600)], // now=1700000000s
    [10274, w => w.u32(300).i8(1).u32(300).i8(1),
      d => assert.deepEqual(d.info, { sum: 300, state: 1 })],
  ];
  for (const [id, fill, check] of cases) {
    const w = new Writer().u32(id).u32(200).i8(0);
    fill(w);
    const r = readerOf(w);
    const d = decodeActivityData(r, { confFor, nowMs: 1700000000000 });
    assert.equal(r.remaining, 0, `id ${id} remaining`);
    check(d);
  }
});

test("25/6 子结果: 排行/我的排名/下一奖励/鼓舞/跨服/未知", () => {
  const store = mkStore();
  let r = readerOf(new Writer().u32(3).i8(1).i8(2)
    .u32(11).u32(900).string("甲").u64(5n)
    .u32(22).u32(800).string("乙").u64(6n));
  let ev = store.apply(25, 6, r);
  assert.equal(r.remaining, 0);
  assert.equal(ev.result.rank[0].name, "甲");
  r = readerOf(new Writer().u32(3).i8(2).u32(700).i16(3));
  ev = store.apply(25, 6, r);
  assert.deepEqual(ev.result, { myScore: 700, myRank: 3 });
  r = readerOf(new Writer().u32(3).i8(7).i8(4));
  store.apply(25, 6, r);
  assert.equal(store.nextAward, 4);
  // 沙巴克排行 (type21, sub23)
  r = readerOf(new Writer().u32(21).i8(23).i8(1)
    .u32(11).u32(1).string("甲").u64(5n));
  ev = store.apply(25, 6, r);
  assert.equal(ev.result.rank.length, 1);
  // 鼓舞成功/失败码
  r = readerOf(new Writer().u32(8).i8(12).i8(0).i8(2).i32(50).i32(3));
  ev = store.apply(25, 6, r);
  assert.deepEqual(ev.result, { inspireType: 2, value: 50, times: 3 });
  r = readerOf(new Writer().u32(8).i8(12).i8(3));
  assert.equal(store.apply(25, 6, r).result.inspireError, 3);
  // 竞技时间跳一字节 / 世界 Boss 不跳
  r = readerOf(new Writer().u32(3).i8(10).i8(0).u32(60));
  store.apply(25, 6, r);
  assert.equal(store.jingjiDeadlineMs, 1700000000000 + 60000);
  r = readerOf(new Writer().u32(25).i8(18).u32(30));
  store.apply(25, 6, r);
  assert.equal(store.worldBossDeadlineMs, 1700000000000 + 30000);
  // 战令货币 / 夺宝时间 / 副本结果
  r = readerOf(new Writer().u32(14).i8(21).i32(1234));
  store.apply(25, 6, r);
  assert.equal(store.warCurrency, 1234);
  r = readerOf(new Writer().u32(3).i8(19).i32(5000));
  ev = store.apply(25, 6, r);
  assert.equal(ev.result.duoBaoTime, miniTimeSec(5000));
  r = readerOf(new Writer().u32(3).i8(4));
  store.apply(25, 6, r);
  assert.equal(store.currentActId, 3);
  // 跨服: 成功透出 needsCrossApply 不自动发; 每包先清
  r = readerOf(new Writer().u32(17).i8(28).i8(0));
  ev = store.apply(25, 6, r);
  assert.equal(ev.needsCrossApply, true);
  assert.equal(store.crossServerActID, 17);
  r = readerOf(new Writer().u32(17).i8(28).i8(2));
  ev = store.apply(25, 6, r);
  assert.equal(ev.result.kuaFuError, 2);
  assert.equal(store.crossServerActID, 0);
  // 未知子类型不猜
  r = readerOf(new Writer().u32(99999).i8(99).raw([1, 2]));
  ev = store.apply(25, 6, r);
  assert.equal(ev.unknown, true);
  assert.equal(ev.remaining, 2);
});

test("25/7 结算分支 / 25/8 提示 / 25/9-12,15", () => {
  const store = mkStore();
  let r = readerOf(new Writer().i32(3).i8(1).u32(500).i16(2));
  let ev = store.apply(25, 7, r);
  assert.equal(r.remaining, 0);
  assert.equal(ev.rank, 2);
  r = readerOf(new Writer().i32(8).i8(1).string("甲").string("乙")
    .string("丙").string("技能").u16(1).u16(5));
  ev = store.apply(25, 7, r);
  assert.equal(ev.first, "甲");
  assert.equal(ev.rank, 5);
  r = readerOf(new Writer().i32(26).i8(0).u32(1).string("甲")
    .string("").string("").i8(1).u32(0).u32(100).u32(2));
  ev = store.apply(25, 7, r);
  assert.equal(ev.list[0].count, 2);
  r = readerOf(new Writer().i32(28).i8(1).u32(10).u32(20).u32(30));
  store.apply(25, 7, r);
  assert.equal(store.wordsBoxScore, 20);
  // 25/8
  r = readerOf(new Writer().u32(10005));
  ev = store.apply(25, 8, r);
  assert.equal(ev.autoRequest, true);
  assert.equal(store.lastTipActId, 10005);
  // 25/9 YY / 25/10 YY 会员 (u64 到期) / 25/11
  r = readerOf(new Writer().i8(2).i8(1).i16(7).u32(3).u32(4).u32(5));
  store.apply(25, 9, r);
  assert.equal(r.remaining, 0);
  assert.equal(store.yyInfo.YYLoginDay, 7);
  r = readerOf(new Writer().i8(1).i8(3).u64(1800000000n)
    .u32(1).u32(2).u32(3));
  store.apply(25, 10, r);
  assert.equal(store.yyMemberInfo.YYExpiredTime, 1800000000n);
  r = readerOf(new Writer().u32(11).u32(22));
  store.apply(25, 11, r);
  assert.deepEqual(store.yyChaowanInfo, { vipGift: 11, dailyGift: 22 });
  // 25/12 只增去重
  store.apply(25, 12, readerOf(new Writer().u16(2).u32(11).u32(22)));
  store.apply(25, 12, readerOf(new Writer().u16(2).u32(22).u32(33)));
  assert.deepEqual(store.escapeRoleInfo, [11, 22, 33]);
  // 25/15
  r = readerOf(new Writer().u32(1).u32(2).u32(3));
  ev = store.apply(25, 15, r);
  assert.equal(ev.materialsBoxScore, 3);
  assert.equal(store.apply(25, 13, readerOf(new Writer())), null);
  assert.equal(store.apply(24, 1, readerOf(new Writer())), null);
});

test("发送编码: 25/1 参数分支含恒真怪癖 / 25/2,3,4-11,15", () => {
  const payload = (bytes) => decodeClientPacket(bytes).payload;
  // 签到类型 byte 参数
  let p = payload(encodeActivityOperate(1, 0, 10005,
    OPERATE_C.cBuy, [3], ACTIVITY_TYPE.sign));
  assert.equal(p.i32(), 10005); assert.equal(p.u8(), 12);
  assert.equal(p.u8(), 3); assert.equal(p.remaining, 0);
  // War 双 byte
  p = payload(encodeActivityOperate(1, 0, 14,
    OPERATE_C.cWarGetAward, [1, 9], ACTIVITY_TYPE.War));
  p.i32(); p.u8();
  assert.deepEqual([p.u8(), p.u8(), p.remaining], [1, 9, 0]);
  // 捐献/其余 i32 (恒真条件, 兜底 byte 永不达)
  p = payload(encodeActivityOperate(1, 0, 16,
    OPERATE_C.cDonateRank, [500], ACTIVITY_TYPE.DonaTion));
  p.i32(); p.u8(); assert.equal(p.i32(), 500);
  p = payload(encodeActivityOperate(1, 0, 3,
    OPERATE_C.cEnterFuBen, [1], ACTIVITY_TYPE.PActivity3));
  p.i32(); p.u8(); assert.equal(p.i32(), 1); assert.equal(p.remaining, 0);
  // 无参数
  p = payload(encodeActivityOperate(1, 0, 10005, OPERATE_C.cSign));
  p.i32(); p.u8(); assert.equal(p.remaining, 0);
  // 25/2,3,15 与礼包
  assert.equal(payload(encodeActivityRequest(1, 0, 10005)).i32(), 10005);
  assert.equal(payload(encodeActivity25_3(1, 0)).remaining, 0);
  assert.equal(payload(encodeActivitySecretScores(1, 0)).remaining, 0);
  const gift = decodeClientPacket(encodeActivityGift(1, 0, 7, 2));
  assert.equal(gift.sys, 25); assert.equal(gift.msg, 7);
  assert.equal(gift.payload.u8(), 2);
  assert.throws(() => encodeActivityGift(1, 0, 12, 1), RangeError);
});

test("配置表活动视图 + 面板行红点在前", () => {
  const tables = new ConfigTables({
    ActivitiesConf: { 4: { Id: 4, ActivityType: 4, description: "膜拜" } },
    PActivitiesConf: { 10005: { Id: 10005, ActivityType: 10005 } },
    Activity4Config: { 4: { Id: 4, name: "膜拜城主", buttoncolor: 2 } },
  });
  assert.equal(tables.activityConf(10005).ActivityType, 10005);
  assert.equal(tables.activityView(4).name, "膜拜城主");
  assert.equal(tables.activityView(4).buttoncolor, 2);
  assert.equal(tables.activityView(999), null);
  const store = new ActivityStore({
    confFor: (id) => tables.activityConf(id),
    buttonColorFor: (id) => tables.activityView(id)?.buttoncolor ?? null,
  });
  const a = entryBytes(w => w.u32(10005).u32(100).u32(9000).i8(0)
    .u32(0).u32(0).i8(1));
  const b = entryBytes(w => w.u32(4).u32(100).u32(8000).i8(1).i32(1));
  store.apply(25, 2, readerOf(listW([a, b])));
  const panel = activityPanelStateFor({ activity: store, open: true, tables });
  assert.equal(panel.loaded, true);
  assert.equal(panel.actRows[0].id, 4); // 红点在前
  assert.match(panel.actRows[0].display, /膜拜城主/);
  assert.match(panel.summaryText, /活动 2 个/);
  assert.equal(activityInfoText({ info: { times: 3 } }), "次数3");
  const empty = activityPanelStateFor({});
  assert.equal(empty.summaryText, "活动未加载");
});

test("会话: 派发 sys25 / 25/8 自动回 25/2 / 操作校验", () => {
  const sent = [];
  const ses = new GameSession({ send: (b) => sent.push(b),
                                now: () => 1700000000000 });
  ses.state = "in-game"; ses.salt = 1;
  ses.setActivityTables(new ConfigTables({
    PActivitiesConf: { 10005: { Id: 10005, ActivityType: 10005 } },
  }));
  // 喂 25/3 单条
  const frame = new Writer().u16(1).u8(25).u8(3)
    .u32(10005).u32(200).i8(1).u32(1).u32(0).i8(2).bytes();
  const ev = ses.handleFrame(frame);
  assert.equal(ev.type, "activity-p-update");
  assert.equal(ses.activity.getActivityInfo(10005).info.signdays, 2);
  // 25/8 自动回 25/2
  ses.handleFrame(new Writer().u16(1).u8(25).u8(8).u32(10005).bytes());
  const back = decodeClientPacket(sent.at(-1));
  assert.equal(back.sys, 25); assert.equal(back.msg, 2);
  assert.equal(back.payload.i32(), 10005);
  // 操作: 有配置 byte 参数 / 无配置带参数拒绝
  ses.operateActivity(10005, OPERATE_C.cBuy, [1]);
  const op = decodeClientPacket(sent.at(-1));
  assert.equal(op.msg, 1);
  assert.throws(() => ses.operateActivity(777, 1, [1]), RangeError);
  ses.requestActivity(10005);
  ses.claimActivityGift(7, 1);
  ses.requestActivitySecretScores();
  assert.equal(decodeClientPacket(sent.at(-1)).msg, 15);
});
