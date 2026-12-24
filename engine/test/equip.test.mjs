// 装备 sys7 合成包验证 (零区抓包无 sys7, 布局核 main.min
// bPGzk/caJqU/StdItemType; nPos=type-1, suit 分桶怪癖见 equip.mjs)
import { test } from "node:test";
import assert from "node:assert/strict";
import { Writer, Reader, decodeClientPacket, encodeEquipRequest,
         encodeWearEquip, encodeTakeOffEquip, encodeOtherPlayerRequest,
         encodeOtherPlayerPreview, encodeOtherPlayerPreviewEx,
         encodeBossBelongRequest } from "../src/codec.mjs";
import { EquipStore, equipSlotLabel, isSuitPos,
         decodeOtherPlayerInfos, decodeBossBelong } from "../src/equip.mjs";
import { PROP } from "../src/entity.mjs";
import { otherRolePanelStateFor } from "../src/role_panel.mjs";
import { GameSession } from "../src/session.mjs";

function writeItem(w, o = {}) {
  const it = { series: 1.5, wItemId: 100, btQuality: 3, btStrong: 5,
    btCount: 1, nStrongMax: 10, inscriptLevel: 0, wIdentifySlotNum: 0,
    wStar: 4, nDeadlineMini: 0, smith: [], scenesId: 0, btFlag: 0,
    btLuck: 0, monsterId: 0, btDeportId: 0, btHandPos: 0, btSharp: 0,
    bagType: 1, topLine: "", refining: "", killName: "", ...o };
  w.f64(it.series).u16(it.wItemId).u8(it.btQuality).u8(it.btStrong)
   .u32(it.btCount).u8(it.nStrongMax).u8(it.inscriptLevel)
   .u16(it.wIdentifySlotNum).u16(it.wStar).u32(it.nDeadlineMini);
  for (let i = 0; i < 5; i++) w.u32(it.smith[i] ?? 0);
  w.u32(it.scenesId).u8(it.btFlag).i8(it.btLuck).u16(it.monsterId)
   .u8(it.btDeportId).i8(it.btHandPos).u8(it.btSharp).u16(it.bagType)
   .string(it.topLine).string(it.refining).string(it.killName);
  return it;
}
const readerOf = (w) => new Reader(w.bytes());

test("槽位标签与 suit 分桶: nPos 10-13 进 suit, 9/14/15 留主列表", () => {
  assert.equal(equipSlotLabel(0), "武器");
  assert.equal(equipSlotLabel(9), "魂玉");
  assert.equal(equipSlotLabel(13), "盾牌");
  assert.equal(equipSlotLabel(99), "槽位99");
  assert.deepEqual([9, 10, 13, 14].map(isSuitPos),
    [false, true, true, false]);
});

test("7/3 全量分桶 + 7/1 同槽替换 + 7/4 只更新 topLine/wStar + 7/2 脱下", () => {
  const equip = new EquipStore();
  const w = new Writer(); w.i8(4);
  writeItem(w, { series: 1.5, wItemId: 100 }); w.i8(0);   // 武器
  writeItem(w, { series: 2.5, wItemId: 200 }); w.i8(9);   // 魂玉 主列表
  writeItem(w, { series: 3.5, wItemId: 300 }); w.i8(10);  // 斗笠 suit
  writeItem(w, { series: 4.5, wItemId: 400 }); w.i8(13);  // 盾牌 suit
  const r = readerOf(w);
  const ev = equip.apply(7, 3, r);
  assert.equal(r.remaining, 0);
  assert.deepEqual([ev.type, ev.count, ev.suitCount], ["equip-full", 4, 2]);
  assert.equal(equip.loaded, true);
  assert.deepEqual(equip.all().map((it) => it.nPos), [0, 9, 10, 13]);
  assert.equal(equip.byPos(10).wItemId, 300);
  assert.equal(equip.bySeries(2.5).nPos, 9);

  // 7/1 替换武器槽, 旧件透出 replaced
  const w2 = new Writer();
  writeItem(w2, { series: 5.5, wItemId: 101, wStar: 7 }); w2.i8(0);
  const wear = equip.apply(7, 1, readerOf(w2));
  assert.equal(wear.replaced.series, 1.5);
  assert.equal(equip.byPos(0).wItemId, 101);
  assert.equal(equip.all().length, 4);

  // 7/4 只覆盖 topLine/wStar, 其余字段不动
  const w3 = new Writer(); w3.i8(0);
  writeItem(w3, { series: 999, wItemId: 555, wStar: 9, topLine: "极品" });
  const upd = equip.apply(7, 4, readerOf(w3));
  assert.equal(upd.item.series, 5.5);
  assert.equal(equip.byPos(0).topLine, "极品");
  assert.equal(equip.byPos(0).wStar, 9);
  assert.equal(equip.byPos(0).wItemId, 101);

  // 7/4 空槽不崩不造槽
  const w4 = new Writer(); w4.i8(6);
  writeItem(w4, { series: 6.5 });
  const upd2 = equip.apply(7, 4, readerOf(w4));
  assert.equal(upd2.item, null);
  assert.equal(equip.byPos(6), null);

  // 7/2 按 series 脱 suit 槽
  const w5 = new Writer();
  writeItem(w5, { series: 3.5, wItemId: 300 });
  const drop = equip.apply(7, 2, readerOf(w5));
  assert.equal(drop.item.nPos, 10);
  assert.equal(equip.byPos(10), null);
  assert.equal(equip.all().length, 3);
});

test("未知 msg/sys 返回 null 不丢帧", () => {
  const equip = new EquipStore();
  assert.equal(equip.apply(7, 6, readerOf(new Writer())), null);
  assert.equal(equip.apply(8, 2, readerOf(new Writer())), null);
  // 7/3 空全量
  const ev = equip.apply(7, 3, readerOf(new Writer().i8(0)));
  assert.deepEqual([ev.count, equip.loaded], [0, true]);
});

test("装备请求编码: 7/3 空包, 7/1 series, 7/2 series+nPos", () => {
  const p = decodeClientPacket(encodeEquipRequest(7, 3));
  assert.deepEqual([p.salt, p.pid, p.sys, p.msg, p.payload.remaining],
    [7, 3, 7, 3, 0]);
  const wear = decodeClientPacket(encodeWearEquip(7, 4, 1234.5));
  assert.deepEqual([wear.sys, wear.msg], [7, 1]);
  assert.equal(wear.payload.f64(), 1234.5);
  assert.equal(wear.payload.remaining, 0);
  const off = decodeClientPacket(encodeTakeOffEquip(7, 5, 1234.5, 10));
  assert.deepEqual([off.sys, off.msg], [7, 2]);
  assert.equal(off.payload.f64(), 1234.5);
  assert.equal(off.payload.i8(), 10);
  assert.equal(off.payload.remaining, 0);
});

test("会话折叠 sys7 并透出事件, requestEquip/wear/takeOff 发包", () => {
  const sent = [], events = [];
  const s = new GameSession({ send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  s.state = "in-game"; s.salt = 9;
  s.requestEquip();
  s.wearEquip(5.5);
  s.takeOffEquip(5.5, 0);
  assert.deepEqual(sent.map((b) => { const p = decodeClientPacket(b);
    return [p.sys, p.msg]; }), [[7, 3], [7, 1], [7, 2]]);
  const w = new Writer(); w.i8(1);
  writeItem(w, { series: 5.5, wItemId: 100 }); w.i8(0);
  const frame = new Writer().u16(9).cmd(7, 3).raw(w.bytes()).bytes();
  const ev = s.handleFrame(frame);
  assert.equal(ev.type, "equip-full");
  assert.equal(s.equip.byPos(0).wItemId, 100);
  assert.ok(events.some((e) => e.type === "equip-full"));
  // 未知 7/6 计 unknown 不崩
  const before = s.store.unknownCount;
  const f6 = new Writer().u16(9).cmd(7, 6).i8(0).bytes();
  assert.equal(s.handleFrame(f6), null);
  assert.equal(s.store.unknownCount, before + 1);
});

// OtherPlayerInfos 合成包: 装备条目 nPos 在 userItem 之前 (与 7/3 相反);
// 160 属性全 4 字节/项 (pair 属性两 u16 合计亦 4 字节), 只给 HP/物攻赋值。
function writeOther(w, o = {}) {
  w.u32(777).string("路人甲").i8(2).i8(3).u32(90).i8(1);
  w.i8(2);
  w.i8(0); writeItem(w, { series: 11.5, wItemId: 100, wStar: 6 });
  w.i8(11); writeItem(w, { series: 12.5, wItemId: 300 }); // 面甲 suit
  w.i8(2);
  w.u16(7).i8(3).i8(1);   // 已学开启
  w.u16(89).i8(1).i8(0);  // 未开启
  w.u16(160);
  for (let id = 0; id < 160; id++) {
    if (id === PROP.AP_HP) w.u32(5000);
    else if (id === PROP.AP_MAX_HP) w.u32(6000);
    else if (id === PROP.AP_PHYSICAL_ATTACK_MIN) w.i32(100);
    else if (id === PROP.AP_PHYSICAL_ATTACK_MAX) w.i32(200);
    else w.u32(0);
  }
  w.string("测试行会");
  w.i8(2); // 强化两组
  w.i8(1).i8(2).i8(1).i32(10).i8(2).i32(9); // Equip 组补齐到 8
  w.i8(3).i8(1).i8(5).i32(4);               // Special
  w.i32(1).u32(55).u32(123456);             // titles
  w.i32(1).u32(66).u32(0);                  // titles2
  w.i8(1).i32(9).i8(1).i32(2);              // fashion
  w.i8(1).i8(1).i32(3).i32(40);             // ghost
  w.i8(1).i8(2).i32(1).i32(5).i32(7).string("魂"); // weaponSoul
  w.i32(1).u16(31).u16(4).i32(999);         // pei id/type/time
  return w;
}

test("7/5 他人信息全结构: nPos 前置分桶/技能/属性/强化补齐/称号时装鬼魂佩", () => {
  const equip = new EquipStore();
  const r = readerOf(writeOther(new Writer()));
  const ev = equip.apply(7, 5, r);
  assert.equal(r.remaining, 0);
  assert.equal(ev.type, "other-player");
  const o = equip.other;
  assert.deepEqual([o.id, o.name, o.job, o.circle, o.level, o.sex,
                    o.guildName],
                   [777, "路人甲", 2, 3, 90, 1, "测试行会"]);
  assert.deepEqual(o.all().map((it) => [it.nPos, it.wItemId]),
                   [[0, 100], [11, 300]]);
  assert.equal(o.suitEquips.length, 1);
  assert.deepEqual(o.skills, [{ skillId: 7, skillLevel: 3, isOpen: true },
                              { skillId: 89, skillLevel: 1, isOpen: false }]);
  assert.equal(o.props.get(PROP.AP_HP), 5000);
  assert.equal(o.props.get(PROP.AP_LEVEL), 90); // 头部回填
  assert.equal(o.props.get(PROP.AP_JOB), 2);
  const eq = o.strengthen.get(1);
  assert.equal(eq.length, 8);
  assert.deepEqual(eq[0], { pos: 1, lv: 10 });
  assert.deepEqual(eq[7], { pos: 8, lv: 0 });
  assert.deepEqual(o.strengthen.get(3), [{ pos: 5, lv: 4 }]);
  assert.deepEqual(o.titles, [{ titleId: 55, timer: 123456 }]);
  assert.deepEqual(o.titles2, [{ titleId: 66, timer: 0 }]);
  assert.deepEqual(o.fashions, [{ id: 9, state: 1, lv: 2 }]);
  assert.deepEqual(o.ghost, { 1: { nLv: 3, nBless: 40 } });
  assert.equal(o.weaponSoul[2].soulTopLine, "魂");
  assert.deepEqual(o.pei, { 4: { id: 31, type: 4, timeMini: 999 } });
  // 他人面板复用自己面板状态
  const panel = otherRolePanelStateFor({ other: o, open: true,
                                        selectedPos: 0 });
  assert.equal(panel.identity.name, "路人甲");
  assert.equal(panel.identity.jobLabel, "法师");
  assert.equal(panel.wornCount, 2);
  assert.equal(panel.selected.wItemId, 100);
  assert.match(panel.summaryText, /技能 1\/2/);
  assert.match(panel.summaryText, /行会 测试行会/);
});

test("7/7/7/8 预览不覆盖 7/5 他人面板数据", () => {
  const equip = new EquipStore();
  equip.apply(7, 5, readerOf(writeOther(new Writer())));
  const ev = equip.apply(7, 7, readerOf(writeOther(new Writer())));
  assert.deepEqual([ev.type, ev.source], ["other-player-preview", 7]);
  assert.equal(equip.otherPreview.id, 777);
  assert.equal(equip.other.id, 777);
  const ev8 = equip.apply(7, 8, readerOf(writeOther(new Writer())));
  assert.equal(ev8.source, 8);
});

test("7/15 Boss 归属: 无归属短包 / 有归属全字段", () => {
  const equip = new EquipStore();
  const r0 = readerOf(new Writer().i8(0).i32(42).i8(0));
  const ev0 = equip.apply(7, 15, r0);
  assert.equal(r0.remaining, 0);
  assert.deepEqual([ev0.type, ev0.nBossid, ev0.isBelong],
                   ["boss-belong", 42, 0]);
  const w = new Writer().i8(0).i32(42).i8(1).u32(777).i8(1).i8(0)
    .string("路人甲").string("测试行会").i8(1).i32(10000).i32(8000)
    .u64(123456789n);
  const r = readerOf(w);
  const belong = decodeBossBelong(r);
  assert.equal(r.remaining, 0);
  assert.equal(belong.playerName, "路人甲");
  assert.equal(belong.recog, 123456789n);
  assert.equal(belong.currentHp, 8000);
});

test("查看他人/Boss 归属请求编码 + 会话发包与事件透出", () => {
  const check = (bytes, sys, msg, read) => {
    const p = decodeClientPacket(bytes);
    assert.deepEqual([p.sys, p.msg], [sys, msg]);
    read(p.payload);
    assert.equal(p.payload.remaining, 0);
  };
  check(encodeOtherPlayerRequest(7, 1, 777), 7, 5,
        (r) => { assert.equal(r.u32(), 777); assert.equal(r.i8(), 1); });
  check(encodeOtherPlayerRequest(7, 1, 777, 2), 7, 5,
        (r) => { r.u32(); assert.equal(r.i8(), 2); });
  check(encodeOtherPlayerPreview(7, 1, 777), 7, 7,
        (r) => assert.equal(r.u32(), 777));
  check(encodeOtherPlayerPreviewEx(7, 1, 777, 2), 7, 8,
        (r) => { assert.equal(r.u32(), 777); assert.equal(r.i8(), 2); });
  check(encodeBossBelongRequest(7, 1, 55, 42), 7, 15,
        (r) => { assert.equal(r.u32(), 55); assert.equal(r.u32(), 42); });

  const sent = [], events = [];
  const s = new GameSession({ send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  s.state = "in-game"; s.salt = 9;
  s.requestOtherPlayer(777);
  s.previewOtherPlayer(777);
  s.previewOtherPlayer(777, 2);
  s.requestBossBelong(55, 42);
  assert.deepEqual(sent.map((b) => { const p = decodeClientPacket(b);
    return [p.sys, p.msg]; }), [[7, 5], [7, 7], [7, 8], [7, 15]]);
  const frame = new Writer().u16(9).cmd(7, 5)
    .raw(writeOther(new Writer()).bytes()).bytes();
  const ev = s.handleFrame(frame);
  assert.equal(ev.type, "other-player");
  assert.equal(s.equip.other.name, "路人甲");
  assert.ok(events.some((e) => e.type === "other-player"));
});
