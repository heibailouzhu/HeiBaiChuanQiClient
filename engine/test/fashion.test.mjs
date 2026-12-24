// 时装 sys51: 合成包验证 (布局核 main.min 时装 Mgr
// app.rTRv/FashionNewView/FashionData)。零区两份 fixture
// 均无 sys51 真实帧, 真实字节待楼主批准零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket,
         encodeFashionListRequest, encodeFashionWear,
         encodeFashionActivate, encodeFashionUpgrade }
  from "../src/codec.mjs";
import { FashionStore } from "../src/fashion.mjs";
import { fashionPanelStateFor } from "../src/fashion_panel.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
const listW = (entries) => {
  const w = new Writer().u8(entries.length);
  for (const [id, state, lv] of entries) w.i32(id).u8(state).i32(lv);
  return readerOf(w);
};
// 合成配置仿真实表结构: type1 id1/2, type2 id501, type3 id800
const makeTables = () => new ConfigTables({
  FashionattributeConfig: {
    1: { 1: { type: 1, id: 1, name: "时装甲", tabImg: "sz_tab_t2",
              con: 100, display: 11, wear: 1, itemId: 41,
              consume: [{ type: 0, id: 41, count: 1 }] },
         2: { type: 1, id: 2, name: "时装乙", itemId: 42,
              consume: [{ type: 0, id: 42, count: 1 }] } },
    2: { 501: { type: 2, id: 501, name: "时装丙", itemId: 490,
                consume: [{ type: 0, id: 490, count: 1 }] } },
    3: { 800: { type: 3, id: 800, name: "时装丁", itemId: 900,
                consume: [{ type: 0, id: 900, count: 1 }] } },
  },
  FashionupgradeConfig: {
    1: { 0: { id: 1, lv: 0, attribute: [{ type: 5, value: 10 }] },
         1: { id: 1, lv: 1, consume: [{ type: 0, id: 41, count: 1 }],
              attribute: [{ type: 5, value: 20 }] },
         2: { id: 1, lv: 2, consume: [{ type: 0, id: 41, count: 2 }],
              attribute: [{ type: 5, value: 30 }] } },
  },
  FashionsetConfig: { cover: [[1, 3], [2, 3], [1, 2, 3]],
                      openlv: 25, serveropenday: 1 },
});
const wireStore = (store, tables) => store.setConfProviders({
  typeFor: (id) => tables.fashionRow(id)?.type ?? null,
  cover: tables.fashionCover,
});

test("51/1 列表整表替换+id升序+同id后写覆盖", () => {
  const store = new FashionStore();
  store.apply(51, 1, listW([[999, 1, 3]]));
  const ev = store.apply(51, 1,
    listW([[501, 0, 2], [1, 1, 5], [501, 1, 7]]));
  assert.equal(ev.type, "fashion-list");
  assert.equal(ev.count, 3);
  assert.equal(ev.duplicates, 1);
  assert.deepEqual(store.list().map((e) => e.id), [1, 501]);
  assert.deepEqual(store.getById(501), { id: 501, state: 1, lv: 7 });
  assert.equal(store.loaded, true);
  assert.deepEqual(store.worn().map((e) => e.id), [1, 501]);
});

test("51/1 count:i8 负数清表不读 (旧 readByte 怪癖)", () => {
  const store = new FashionStore();
  store.apply(51, 1, listW([[1, 1, 1]]));
  // count 字节 200 -> i8 -56, 后面无条目字节也不读
  const ev = store.apply(51, 1, readerOf(new Writer().u8(200)));
  assert.equal(ev.count, -56);
  assert.equal(store.size, 0);
  assert.equal(store.loaded, true);
});

test("51/2 佩戴 cover 清除同覆盖类, 卸下只置本条", () => {
  const tables = makeTables();
  const store = new FashionStore();
  wireStore(store, tables);
  store.apply(51, 1, listW([[1, 1, 1], [501, 1, 1], [800, 1, 1],
                            [2, 0, 1]]));
  // 佩戴 id2 (type1), coverIdx=1 -> cover[0]=[1,3]:
  // 清 type1 的 id1 与 type3 的 id800, type2 的 501 不清
  const ev = store.apply(51, 2,
    readerOf(new Writer().i32(2).u8(1).u8(1)));
  assert.equal(ev.type, "fashion-wear");
  assert.equal(ev.coverApplied, true);
  assert.deepEqual(ev.cleared.sort((a, b) => a - b), [1, 800]);
  assert.equal(store.getById(2).state, 1);
  assert.equal(store.getById(501).state, 1);
  // 卸下: state!=1 写死 0, 不看 coverIdx
  const off = store.apply(51, 2,
    readerOf(new Writer().i32(501).u8(0).u8(9)));
  assert.equal(off.worn, false);
  assert.equal(store.getById(501).state, 0);
  assert.equal(store.getById(2).state, 1);
});

test("51/2 未注入配置不清除标 coverApplied:false; 未知id透出", () => {
  const store = new FashionStore();
  store.apply(51, 1, listW([[1, 1, 1], [2, 0, 1]]));
  const ev = store.apply(51, 2,
    readerOf(new Writer().i32(2).u8(1).u8(1)));
  assert.equal(ev.coverApplied, false);
  assert.equal(store.getById(1).state, 1); // 未清除, 不冒充
  assert.equal(store.getById(2).state, 1);
  const unk = store.apply(51, 2,
    readerOf(new Writer().i32(777).u8(1).u8(1)));
  assert.equal(unk.unknown, true);
  assert.equal(store.getById(777), null);
  // coverIdx 越界透出 coverInvalid 不崩
  const tables = makeTables();
  wireStore(store, tables);
  const bad = store.apply(51, 2,
    readerOf(new Writer().i32(1).u8(1).u8(9)));
  assert.equal(bad.coverInvalid, true);
  assert.equal(store.getById(1).state, 1);
});

test("51/3 激活成功 lv=1+cover清除; 已拥有覆盖 undefined 怪癖", () => {
  const tables = makeTables();
  const store = new FashionStore();
  wireStore(store, tables);
  store.apply(51, 1, listW([[800, 1, 4]]));
  const ev = store.apply(51, 3,
    readerOf(new Writer().u8(0).i32(1).u8(1).u8(1)));
  assert.equal(ev.ok, true);
  assert.deepEqual(store.getById(1), { id: 1, state: 1, lv: 1 });
  assert.deepEqual(ev.cleared, [800]); // cover[0]=[1,3] 清 type3
  // 重复激活已拥有: 旧代码覆盖为 undefined (复刻)
  const again = store.apply(51, 3,
    readerOf(new Writer().u8(0).i32(1).u8(0).u8(1)));
  assert.equal(again.overwrittenExisting, true);
  assert.equal(store.getById(1), null);
  assert.deepEqual(store.list().map((e) => e.id), [800]);
  // 失败 result 不再读后续字段
  const fail = store.apply(51, 3, readerOf(new Writer().u8(2)));
  assert.equal(fail.ok, false);
  assert.equal(fail.tip, "language_Tips89");
  const fail1 = store.apply(51, 3, readerOf(new Writer().u8(1)));
  assert.equal(fail1.tip, "language_Tips99");
});

test("51/4 升级更新 lv; 未知id静默; 失败码透出; 未知msg null", () => {
  const store = new FashionStore();
  store.apply(51, 1, listW([[1, 1, 1]]));
  const ev = store.apply(51, 4,
    readerOf(new Writer().u8(0).i32(1).i32(5)));
  assert.equal(ev.updated, true);
  assert.equal(store.getById(1).lv, 5);
  const unk = store.apply(51, 4,
    readerOf(new Writer().u8(0).i32(777).i32(2)));
  assert.equal(unk.updated, false);
  for (const [code, tip] of [[1, "language_Tips99"],
                             [2, "language_Tips97"],
                             [3, "language_Tips98"]]) {
    const f = store.apply(51, 4, readerOf(new Writer().u8(code)));
    assert.equal(f.ok, false);
    assert.equal(f.tip, tip);
  }
  assert.equal(store.apply(51, 5, readerOf(new Writer())), null);
  assert.equal(store.apply(54, 1, readerOf(new Writer())), null);
});

test("codec 时装发送包: 51/1空 51/2 id+state 51/3,51/4 id", () => {
  const d1 = decodeClientPacket(encodeFashionListRequest(7, 3));
  assert.deepEqual([d1.sys, d1.msg, d1.payload.remaining],
    [51, 1, 0]);
  const d2 = decodeClientPacket(encodeFashionWear(7, 3, 501, 1));
  assert.deepEqual([d2.sys, d2.msg], [51, 2]);
  assert.equal(d2.payload.i32(), 501);
  assert.equal(d2.payload.u8(), 1);
  assert.equal(d2.payload.remaining, 0);
  const off = decodeClientPacket(encodeFashionWear(7, 3, 501, 0));
  off.payload.i32();
  assert.equal(off.payload.u8(), 0);
  for (const [fn, msg] of [[encodeFashionActivate, 3],
                           [encodeFashionUpgrade, 4]]) {
    const d = decodeClientPacket(fn(7, 3, 800));
    assert.deepEqual([d.sys, d.msg], [51, msg]);
    assert.equal(d.payload.i32(), 800);
    assert.equal(d.payload.remaining, 0);
  }
});

test("会话时装 API: 状态/id/state校验, 切换取反, 派发折叠", () => {
  const sent = [];
  const ses = new GameSession({ send: (b) => sent.push(b) });
  assert.throws(() => ses.requestFashions(), /state/);
  ses.state = "in-game"; ses.salt = 1;
  assert.throws(() => ses.activateFashion(0), RangeError);
  assert.throws(() => ses.upgradeFashion(1.5), RangeError);
  assert.throws(() => ses.setFashionWear(1, 2), RangeError);
  assert.throws(() => ses.toggleFashionWear(1), /unowned/);
  ses.setFashionTables(makeTables());
  const ev = ses._dispatch(51, 1, listW([[1, 1, 2], [800, 1, 1]]));
  assert.equal(ev.type, "fashion-list");
  ses.requestFashions();
  ses.toggleFashionWear(1); // state1 -> 发 0
  ses.setFashionWear(1, 1);
  ses.activateFashion(501);
  ses.upgradeFashion(1);
  const pkts = sent.map((b) => decodeClientPacket(b));
  assert.deepEqual(pkts.map((d) => [d.sys, d.msg]),
    [[51, 1], [51, 2], [51, 2], [51, 3], [51, 4]]);
  assert.equal(pkts[1].payload.i32(), 1);
  assert.equal(pkts[1].payload.u8(), 0);
  // 派发 51/2 经会话注入的 cover 清除 type3 的 800
  const wear = ses._dispatch(51, 2,
    readerOf(new Writer().i32(1).u8(1).u8(1)));
  assert.equal(wear.coverApplied, true);
  assert.equal(ses.fashions.getById(800).state, 0);
});

test("config_tables 时装三表: 展平/type分节/升级行/满级/cover", () => {
  const tables = makeTables();
  assert.deepEqual(tables.fashionTypes(), [1, 2, 3]);
  assert.deepEqual(tables.fashionRowsByType(1).map((r) => r.id),
    [1, 2]);
  assert.equal(tables.fashionRow(501).name, "时装丙");
  assert.equal(tables.fashionRow(777), null);
  assert.deepEqual(tables.fashionCover, [[1, 3], [2, 3], [1, 2, 3]]);
  assert.deepEqual(tables.fashionSet,
    { openlv: 25, serveropenday: 1 });
  assert.equal(tables.fashionMaxLv(1), 2);
  const view = tables.fashionView(1, 1);
  assert.equal(view.name, "时装甲");
  assert.deepEqual(view.attr, [{ type: 5, value: 20 }]);
  assert.deepEqual(view.nextConsume, [{ type: 0, id: 41, count: 2 }]);
  assert.equal(tables.fashionView(777), null);
  // 缺表不崩
  const bare = new ConfigTables({});
  assert.deepEqual(bare.fashionTypes(), []);
  assert.equal(bare.fashionCover, null);
});

test("时装面板按type分节全量行+已拥有标记+选中详情/未加载", () => {
  const empty = fashionPanelStateFor({ fashions: new FashionStore(),
                                       open: true });
  assert.equal(empty.loaded, false);
  assert.equal(empty.summaryText, "时装未加载");
  const tables = makeTables();
  const store = new FashionStore();
  store.apply(51, 1, listW([[1, 1, 1], [999, 0, 3]]));
  const panel = fashionPanelStateFor({
    fashions: store, tables, open: true, selectedId: 1 });
  assert.equal(panel.loaded, true);
  assert.match(panel.summaryText, /已拥有 2 佩戴中 1/);
  assert.deepEqual(panel.sections.map((s) => s.label),
    ["类型1", "类型2", "类型3", "配置外已拥有"]);
  assert.equal(panel.sections[0].rows[0].display,
    "时装甲 Lv1 佩戴中");
  assert.equal(panel.sections[0].rows[1].display, "时装乙 未激活");
  assert.equal(panel.sections[3].rows[0].name, "时装999");
  assert.equal(panel.selected.name, "时装甲");
  assert.equal(panel.selected.maxLv, 2);
  assert.deepEqual(panel.selected.nextConsume,
    [{ type: 0, id: 41, count: 2 }]);
  // 无配置表只列已拥有占位不猜名
  const bare = fashionPanelStateFor({ fashions: store, open: true });
  assert.equal(bare.sections.length, 1);
  assert.equal(bare.sections[0].rows[0].name, "时装1");
  assert.equal(bare.sections[0].rows[0].unknown, true);
});

test("零区 fixture 无 sys51 真实帧 (合成验证, 待实测)", () => {
  for (const name of ["capture-zero-20261222.json",
                      "capture-combat-zero-20261223.json"]) {
    const r = JSON.parse(fs.readFileSync(
      new URL(`../fixtures/${name}`, import.meta.url), "utf8"));
    const frames = r.fixtureA ?? r.frames ?? [];
    assert.equal(frames.filter((f) => f.sys === 51).length, 0,
      `${name} 应无 sys51 帧`);
  }
});
