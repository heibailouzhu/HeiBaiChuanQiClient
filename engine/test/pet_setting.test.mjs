// 宠物设置 sys34/35: 合成包
// 验证 (布局核旧
// PetSettingMgr/PetSetting
// TwoMgr/RolePetView)。
// 零区 fixture 有真实 34/1
// 一帧 (petNum 0), sys35
// 无真实帧, 其余真实字节
// 待楼主批准零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader,
         decodeClientPacket,
         decodeServerPacket,
         encodePetState,
         encodePetFollow,
         encodePet34_3,
         encodePetListRequest,
         encodePetGoOut }
  from "../src/codec.mjs";
import { PetSettingStore,
         nextPetState,
         petStateLabel,
         canSummonPet,
         petGroupState,
         petGroupStatePhone,
         petEntryState,
         petGoOutState,
         formatMiniDateTime }
  from "../src/pet_setting.mjs";
import { petSettingPanelStateFor }
  from "../src/pet_setting_panel.mjs";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { GameSession }
  from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
// 合成配置仿真实结构 (4 类
// 每类多行 id 步长4, 非本体)
const makeTables = () => new ConfigTables({
  lootPetConfig: {
    2: {
      6: { id: 6, type: 2,
           attr: [{ type: 140,
                    value: 500 }],
           icon: "pet007",
           nameIcon: "pet007_name",
           PetName: "雪狼",
           PetStr: "自动拾取范围：7*7",
           PetTime: 604800,
           nDropPetLootDistance: 3 },
      2: { id: 2, type: 2,
           attr: [{ type: 140,
                    value: 500 }],
           icon: "pet007",
           nameIcon: "pet007_name",
           PetName: "雪狼",
           PetStr: "自动拾取范围：7*7",
           PetTime: 259200,
           nDropPetLootDistance: 3 },
    },
    1: {
      5: { id: 5, type: 1,
           attr: [{ type: 21, value: 0 },
                  { type: 23, value: 1 }],
           icon: "pet006",
           nameIcon: "pet006_name",
           PetName: "多角虫",
           PetStr: "自动拾取范围：7*7",
           PetTime: 604800,
           nDropPetLootDistance: 3 },
      1: { id: 1, type: 1,
           attr: [{ type: 21, value: 0 },
                  { type: 23, value: 1 }],
           icon: "pet006",
           nameIcon: "pet006_name",
           PetName: "多角虫",
           PetStr: "自动拾取范围：7*7",
           PetTime: 259200,
           nDropPetLootDistance: 3 },
    },
  },
});
const wire = (store, tables) => {
  store.setConfProviders({
    lootPetRows: () =>
      tables.lootPetRows(),
    lootPetRow: (id) =>
      tables.lootPetRow(id),
  });
  return store;
};
// tz 注入 -480 (UTC+8) 使
// 时间断言与本机时区无关
const makeStore = () =>
  new PetSettingStore(
    { tzOffsetMin: -480 });
const entry = (w, id, type, raw) =>
  w.u16(id).u16(type).i32(raw);

test("34/1 宠物数量 i8 + fixture 真实帧恰好读完", () => {
  const store = makeStore();
  const ev = store.apply(34, 1,
    readerOf(new Writer().i8(2)));
  assert.deepEqual(
    [ev.type, ev.petNum, ev.canSummon,
     ev.remaining, store.petNum,
     store.petNumLoaded],
    ["pet-num", 2, false, 0, 2, true]);
  // readByte 有符号: 0xff -> -1
  store.apply(34, 1,
    readerOf(new Writer().u8(0xff)));
  assert.equal(store.petNum, -1);
  assert.equal(canSummonPet(-1), true);
  const zero = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-zero-20261222.json",
            import.meta.url), "utf8"));
  const frames = zero.fixtureA
    .filter((f) => f.dir === "S"
      && (f.sys === 34 || f.sys === 35));
  assert.equal(frames.length, 1);
  assert.deepEqual(
    [frames[0].sys, frames[0].msg],
    [34, 1]);
  const d = decodeServerPacket(
    Buffer.from(frames[0].hex, "hex"),
    zero.groups.A.salt);
  const real = makeStore();
  const rev = real.apply(d.sys, d.msg,
                         d.payload);
  assert.deepEqual(
    [rev.petNum, rev.remaining], [0, 0]);
  const combat = JSON.parse(
    fs.readFileSync(new URL(
      "../fixtures/capture-combat-zero-20261223.json",
      import.meta.url), "utf8"));
  assert.equal(combat.frames.filter(
    (f) => f.sys === 34
      || f.sys === 35).length, 0);
});

test("35/1 全量 wipe+type 为键+同 type 覆盖", () => {
  const store = makeStore();
  store.apply(35, 2, readerOf(
    entry(new Writer(), 9, 3, 100)));
  const w = new Writer().i32(3);
  entry(w, 1, 1, 500000000);
  entry(w, 6, 2, 500100000);
  entry(w, 5, 1, 500200000);
  const ev = store.apply(35, 1,
                         readerOf(w));
  assert.deepEqual(
    [ev.type, ev.count, ev.remaining,
     store.listLoaded],
    ["pet-list", 3, 0, true]);
  // 旧 type3 条目被 wipe,
  // type1 后到 (id5) 覆盖
  assert.deepEqual(
    store.entries().map((e) =>
      [e.id, e.type]),
    [[5, 1], [6, 2]]);
  assert.equal(store.entryOfType(1).time,
    formatMiniDateTime(500200000, -480));
  assert.equal(
    store.entryOfType(1).timeRaw,
    500200000);
  // count 负值旧循环不执行,
  // 只 wipe
  const ev2 = store.apply(35, 1,
    readerOf(new Writer().i32(-1)));
  assert.deepEqual(
    [ev2.count, store.entries().length],
    [-1, 0]);
});

test("35/2 与 35/4 单条 upsert 布局相同", () => {
  const store = makeStore();
  for (const msg of [2, 4]) {
    const ev = store.apply(35, msg,
      readerOf(entry(new Writer(),
                     msg, 1, 400000000)));
    assert.deepEqual(
      [ev.type, ev.msg, ev.entry.id,
       ev.entry.type, ev.remaining],
      ["pet-entry", msg, msg, 1, 0]);
  }
  assert.equal(store.entries().length, 1);
  assert.equal(store.entryOfType(1).id, 4);
  // timeRaw 高位掩掉
  // (0x7fffffff & raw)
  const ev = store.apply(35, 2,
    readerOf(entry(new Writer(), 1, 1,
                   -1)));
  assert.equal(ev.entry.time,
    formatMiniDateTime(-1, -480));
  assert.equal(ev.entry.time,
    formatMiniDateTime(0x7fffffff, -480));
});

test("35/3 按第二字段 type 删除, 首字段丢弃", () => {
  const store = makeStore();
  store.apply(35, 2, readerOf(
    entry(new Writer(), 5, 1, 100)));
  store.apply(35, 2, readerOf(
    entry(new Writer(), 6, 2, 100)));
  // 首字段写 type2 的 id6,
  // 删的仍是第二字段 type1
  const ev = store.apply(35, 3,
    readerOf(new Writer().u16(6)
      .u16(1)));
  assert.deepEqual(
    [ev.type, ev.discardedId,
     ev.petType, ev.existed,
     ev.remaining],
    ["pet-entry-delete", 6, 1, true, 0]);
  assert.deepEqual(
    store.entries().map((e) => e.type),
    [2]);
  const ev2 = store.apply(35, 3,
    readerOf(new Writer().u16(0)
      .u16(9)));
  assert.equal(ev2.existed, false);
});

test("未注册消息返回 null", () => {
  const store = makeStore();
  const r = () => readerOf(new Writer());
  assert.equal(store.apply(34, 2, r()),
               null);
  assert.equal(store.apply(35, 5, r()),
               null);
  assert.equal(store.apply(36, 1, r()),
               null);
  assert.equal(store.loaded, false);
  // 旧死字段恒 0
  assert.equal(store.twoPetNum, 0);
});

test("攻休派生: 切换/文案/updatePet 自动发", () => {
  assert.deepEqual(
    [nextPetState(1), nextPetState(2),
     nextPetState(0)],
    [2, 1, 1]);
  assert.deepEqual(
    [petStateLabel(1), petStateLabel(2),
     petStateLabel(3)],
    ["休息中", "攻击中", null]);
  // 无宠物整组隐藏
  assert.deepEqual(petGroupState({
      petNum: 0, propPetState: 2,
      localPetState: 1 }),
    { visible: false, petState: 1,
      label: "休息中", autoSend: null });
  // 属性>0 取属性值
  assert.deepEqual(petGroupState({
      petNum: 1, propPetState: 1,
      localPetState: 2 }),
    { visible: true, petState: 1,
      label: "休息中", autoSend: null });
  // 本地<=0 且属性<=0 自动发 2
  assert.deepEqual(petGroupState({
      petNum: 1, propPetState: 0,
      localPetState: 0 }),
    { visible: true, petState: 0,
      label: "攻击中", autoSend: 2 });
  // 属性非常规值: 本地取之,
  // 文案保持旧值, 不自动发
  assert.deepEqual(petGroupState({
      petNum: 1, propPetState: 3,
      localPetState: 1 }),
    { visible: true, petState: 3,
      label: "休息中", autoSend: null });
  // 手机版变体
  assert.equal(petGroupStatePhone({
    petNum: 1, isDaoShi: false })
    .visible, false);
  assert.deepEqual(petGroupStatePhone({
      petNum: 1, propPetState: 1,
      localPetState: 0, isDaoShi: true }),
    { visible: true, petState: 2,
      label: "攻击中", autoSend: 2 });
  assert.deepEqual(petGroupStatePhone({
      petNum: 1, propPetState: 1,
      localPetState: 2, isDaoShi: true }),
    { visible: true, petState: 1,
      label: "休息中", autoSend: null });
});

test("圣宠激活/展示派生", () => {
  const now = 1000000;
  assert.deepEqual(petEntryState(
      { time: now + 1500 }, now),
    { active: true, remainSec: 1 });
  assert.deepEqual(petEntryState(
      { time: now }, now),
    { active: false, remainSec: null });
  assert.deepEqual(petEntryState(
      { time: 0 }, now),
    { active: false, remainSec: null });
  assert.deepEqual(petEntryState(
      { time: now + 1500 }, null),
    { active: false, remainSec: null });
  assert.deepEqual(petEntryState(
      null, now),
    { active: false, remainSec: null });
  // 正在展示: 按钮不展示,
  // 点击发 0
  assert.deepEqual(petGoOutState(
      { id: 5 }, 5),
    { shown: true, label: "不展示",
      sendId: 0 });
  assert.deepEqual(petGoOutState(
      { id: 5 }, 6),
    { shown: false, label: "展 示",
      sendId: 5 });
  assert.deepEqual(petGoOutState(
      null, 5),
    { shown: false, label: "展 示",
      sendId: null });
});

test("codec 发送 34/1,2,3 与 35/1,2 字节", () => {
  const check = (bytes, sys, msg,
                 payload) => {
    const d = decodeClientPacket(bytes);
    assert.deepEqual([d.sys, d.msg],
                     [sys, msg]);
    const rest = [];
    while (d.payload.remaining > 0)
      rest.push(d.payload.u8());
    assert.deepEqual(rest, payload);
  };
  check(encodePetState(7, 0, 2),
        34, 1, [2]);
  check(encodePetState(7, 0, 1),
        34, 1, [1]);
  check(encodePetFollow(7, 0), 34, 2, []);
  check(encodePet34_3(7, 0), 34, 3, []);
  check(encodePetListRequest(7, 0),
        35, 1, []);
  // writeUnsignedInt 小端 u32
  check(encodePetGoOut(7, 0, 0x01020304),
        35, 2, [4, 3, 2, 1]);
  check(encodePetGoOut(7, 0, 0),
        35, 2, [0, 0, 0, 0]);
});

test("config_tables lootPet 视图/缺表区分", () => {
  const tables = makeTables();
  const rows = tables.lootPetRows();
  // 每类最小 id 代表行,
  // type 升序
  assert.deepEqual(rows.map((r) =>
    [r.type, r.id, r.PetName]),
    [[1, 1, "多角虫"], [2, 2, "雪狼"]]);
  assert.equal(rows[0].PetTime, 259200);
  assert.deepEqual(rows[0].attr,
    [{ type: 21, value: 0 },
     { type: 23, value: 1 }]);
  // 任意行按 id 查 (展示中
  // 的可能是非代表行)
  assert.equal(tables.lootPetRow(6)
    .PetTime, 604800);
  assert.equal(tables.lootPetRow(99),
               null);
  const empty = new ConfigTables({});
  assert.equal(empty.lootPetRows(),
               null);
  assert.equal(empty.lootPetRow(1),
               null);
  const blank = new ConfigTables({
    lootPetConfig: {} });
  assert.deepEqual(blank.lootPetRows(),
                   []);
});

test("Store 圣宠行合并/拾取展示派生", () => {
  const tables = makeTables();
  const store = wire(makeStore(), tables);
  const serverTime =
    formatMiniDateTime(500000000, -480);
  const w = new Writer().i32(1);
  entry(w, 5, 1, 500003600);
  store.apply(35, 1, readerOf(w));
  const rows = store.petRows(
    serverTime, 5);
  assert.equal(rows.length, 2);
  assert.deepEqual(
    [rows[0].active, rows[0].remainSec,
     rows[0].shown, rows[0].goOutLabel,
     rows[0].goOutSendId,
     rows[0].goOutVisible],
    [true, 3600, true, "不展示",
     0, true]);
  assert.deepEqual(
    [rows[1].active, rows[1].entry,
     rows[1].goOutVisible],
    [false, null, false]);
  assert.deepEqual(store.pickUpPetView(6),
    { id: 6, type: 2, icon: "pet007",
      range: 3, name: "雪狼" });
  assert.equal(store.pickUpPetView(0),
               null);
  assert.equal(store.pickUpPetView(99),
               null);
  // 配置未注入 petRows 为 null
  assert.equal(makeStore().petRows(),
               null);
});

test("会话派发+API 参数校验", () => {
  const sent = [];
  const ses = new GameSession({
    send: (b) => sent.push(b) });
  ses.state = "in-game";
  ses.salt = 0x1234;
  ses.setPetSettingTables(makeTables());
  ses.requestPetState(2);
  assert.equal(ses.togglePetState(2), 1);
  assert.equal(ses.togglePetState(1), 2);
  ses.requestPetFollow();
  ses.requestPet34_3();
  ses.requestPetList();
  ses.requestPetGoOut(5);
  ses.requestPetGoOut(0);
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg];
  }), [[34, 1], [34, 1], [34, 1],
       [34, 2], [34, 3], [35, 1],
       [35, 2], [35, 2]]);
  assert.throws(() =>
    ses.requestPetState(128), RangeError);
  assert.throws(() =>
    ses.requestPetState(1.5), RangeError);
  assert.throws(() =>
    ses.requestPetGoOut(-1), RangeError);
  assert.throws(() =>
    ses.requestPetGoOut(4294967296),
    RangeError);
  // 下行派发进 petSetting store
  const frame = new Writer().u16(0x1234)
    .u8(34).u8(1).i8(1).bytes();
  const ev = ses.handleFrame(frame);
  assert.deepEqual(
    [ev.type, ses.petSetting.petNum],
    ["pet-num", 1]);
  const w = new Writer().u16(0x1234)
    .u8(35).u8(1).i32(1);
  entry(w, 5, 1, 500000000);
  const ev2 = ses.handleFrame(w.bytes());
  assert.deepEqual(
    [ev2.type,
     ses.petSetting.entryOfType(1).id],
    ["pet-list", 5]);
  ses.state = "roles";
  assert.throws(() =>
    ses.requestPetList(), /in state/);
  assert.throws(() =>
    ses.requestPetFollow(), /in state/);
});

test("宠物面板行/未下发/未加载", () => {
  const tables = makeTables();
  const store = wire(makeStore(), tables);
  let panel = petSettingPanelStateFor({
    petSetting: store, tables,
    open: true });
  assert.match(panel.summaryText,
               /未下发/);
  assert.deepEqual(panel.petRows.map(
    (r) => r.name), ["多角虫", "雪狼"]);
  assert.match(panel.petRows[0].display,
               /激活后属性加成/);
  assert.equal(panel.groupVisible,
               false);
  store.apply(34, 1,
    readerOf(new Writer().i8(1)));
  const serverTime =
    formatMiniDateTime(500000000, -480);
  const w = new Writer().i32(1);
  entry(w, 5, 1, 500003600);
  store.apply(35, 1, readerOf(w));
  panel = petSettingPanelStateFor({
    petSetting: store, tables,
    open: true, propPetState: 2,
    pickUpPet: 5,
    serverTimeMs: serverTime,
    localPetState: 2 });
  assert.match(panel.summaryText,
               /宠物1只 攻击中/);
  assert.match(panel.summaryText,
               /展示:多角虫/);
  assert.match(panel.petRows[0].display,
               /剩余时间：3600s \[展示中\]/);
  assert.equal(panel.petRows[0]
    .goOutLabel, "不展示");
  assert.equal(panel.petRows[0]
    .goOutSendId, 0);
  assert.match(panel.detailText,
               /圣宠配置2类/);
  const bare = petSettingPanelStateFor({
    petSetting: makeStore(),
    open: true });
  assert.match(bare.detailText,
               /未加载/);
  assert.deepEqual(bare.petRows, []);
});
