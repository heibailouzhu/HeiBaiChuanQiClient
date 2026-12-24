// 称号 sys54: 合成包 + 零区 fixture 真实 54/2 回放验证
// (布局核 main.min TitleMgr/TitleView/TitleItemView)。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket, decodeServerPacket,
         encodeTitleListRequest, encodeTitleWear,
         encodeCustomTitleListRequest, encodeCustomTitleWear }
  from "../src/codec.mjs";
import { TitleStore, titleValidityText } from "../src/title.mjs";
import { titlePanelStateFor } from "../src/title_panel.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
const listW = (entries) => {
  const w = new Writer().i32(entries.length);
  for (const [id, timer] of entries) w.i16(id).u32(timer);
  return readerOf(w);
};
const entryW = (id, timer) => readerOf(new Writer().i16(id).u32(timer));

test("54/1 列表整表替换+升序, 无配置注入全保留标 unfiltered", () => {
  const store = new TitleStore();
  store.apply(54, 2, entryW(99, 0));
  const ev = store.apply(54, 1, listW([[23, 0], [14, 0], [30, 86400]]));
  assert.equal(ev.type, "title-list");
  assert.equal(ev.track, "title");
  assert.equal(ev.unfiltered, true);
  assert.deepEqual(store.title.map((e) => e.titleId), [14, 23, 30]);
  assert.equal(store.getById("title", 30).timer, 86400);
  assert.equal(store.loaded.title, true);
  assert.equal(store.loaded.custom, false);
});

test("54/1,54/5 注入配置后过滤: 无配置丢弃/displayType 隐藏", () => {
  const tables = new ConfigTables({
    TitleConfig: {
      14: { id: 14, titleName: "第一战神", titleTime: 0,
            displayType: 1 },
      2: { id: 2, titleName: "冰雪老铁", titleTime: 0 },
    },
    CustomisedTitleConfig: {
      127: { id: 127, titleName: "电闪", titleTime: 0 },
    },
  });
  const store = new TitleStore();
  store.setConfProviders({
    confFor: (track, id) => tables.titleRow(id, track),
    hideDisplayType: true,
  });
  const ev = store.apply(54, 1, listW([[14, 0], [2, 0], [777, 0]]));
  assert.deepEqual(store.title.map((e) => e.titleId), [2]);
  assert.deepEqual(ev.dropped, [
    { titleId: 14, timer: 0, reason: "display-type" },
    { titleId: 777, timer: 0, reason: "no-config" },
  ]);
  // 不隐藏 displayType 时 14 保留 (真实帧两称号均为 displayType=1)
  store.setConfProviders({
    confFor: (track, id) => tables.titleRow(id, track),
  });
  store.apply(54, 1, listW([[14, 0], [2, 0]]));
  assert.deepEqual(store.title.map((e) => e.titleId), [2, 14]);
  const ev5 = store.apply(54, 5, listW([[127, 0], [999, 0]]));
  assert.equal(ev5.track, "custom");
  assert.deepEqual(store.custom.map((e) => e.titleId), [127]);
  assert.equal(ev5.dropped[0].reason, "no-config");
});

test("54/2,54/6 新增不查配置不去重; 54/3,54/7 删除相邻重复隔删", () => {
  const store = new TitleStore();
  store.apply(54, 2, entryW(14, 0));
  store.apply(54, 2, entryW(14, 100));
  store.apply(54, 2, entryW(14, 200));
  assert.equal(store.title.length, 3);
  const ev = store.apply(54, 3, readerOf(new Writer().i16(14)));
  // 旧正向 splice 不回退: 三个相邻同 id 只删第 1,3 个
  assert.equal(ev.removed, 2);
  assert.deepEqual(store.title.map((e) => e.timer), [100]);
  store.apply(54, 6, entryW(127, 0));
  assert.deepEqual(store.custom.map((e) => e.titleId), [127]);
  const ev7 = store.apply(54, 7, readerOf(new Writer().i16(404)));
  assert.equal(ev7.removed, 0);
  assert.equal(store.custom.length, 1);
});

test("54/4,54/8 期限更新所有同 id, 无匹配静默; 未知 msg 返回 null", () => {
  const store = new TitleStore();
  store.apply(54, 1, listW([[14, 0], [14, 0], [23, 0]]));
  const ev = store.apply(54, 4, entryW(14, 604800));
  assert.equal(ev.updated, 2);
  assert.deepEqual(store.title.map((e) => e.timer),
    [604800, 604800, 0]);
  assert.equal(store.apply(54, 8, entryW(1, 1)).updated, 0);
  assert.equal(store.apply(54, 9, entryW(1, 1)), null);
  assert.equal(store.apply(50, 1, entryW(1, 1)), null);
});

test("有效期文案: titleTime=0 永久 / 剩余秒格式化", () => {
  assert.equal(titleValidityText({ timer: 0 }, { titleTime: 0 }),
    "永久");
  assert.equal(titleValidityText({ timer: 90061 },
    { titleTime: 604800 }), "剩余1天1小时");
  assert.equal(titleValidityText({ timer: 3661 },
    { titleTime: 604800 }), "剩余1小时1分");
  assert.equal(titleValidityText({ timer: 0 },
    { titleTime: 604800 }), "已到期");
  assert.equal(titleValidityText({ timer: 0 }, null),
    "永久或已到期");
});

test("codec 称号发送包: 54/1,54/3 空载荷 54/2,54/4 i16", () => {
  const cases = [
    [encodeTitleListRequest(7, 3), 1, 0],
    [encodeCustomTitleListRequest(7, 3), 3, 0],
  ];
  for (const [bytes, msg, payloadLen] of cases) {
    const d = decodeClientPacket(bytes);
    assert.deepEqual([d.sys, d.msg, d.payload.remaining],
      [54, msg, payloadLen]);
  }
  for (const [fn, msg] of [[encodeTitleWear, 2],
                           [encodeCustomTitleWear, 4]]) {
    const d = decodeClientPacket(fn(7, 3, 14));
    assert.deepEqual([d.sys, d.msg], [54, msg]);
    assert.equal(d.payload.i16(), 14);
    assert.equal(d.payload.remaining, 0);
    const off = decodeClientPacket(fn(7, 3, 0)); // 卸下发 0
    assert.equal(off.payload.i16(), 0);
  }
});

test("会话称号 API: 状态校验/拉列表/佩戴卸下/佩戴回读", () => {
  const sent = [];
  const ses = new GameSession({ send: (b) => sent.push(b) });
  assert.throws(() => ses.requestTitles(), /state/);
  ses.state = "in-game"; ses.salt = 1;
  assert.throws(() => ses.wearTitle(-1), RangeError);
  assert.throws(() => ses.wearTitle(32768), RangeError);
  assert.throws(() => ses.wearCustomTitle(1.5), RangeError);
  ses.requestTitles();
  ses.requestCustomTitles();
  ses.wearTitle(14);
  ses.wearTitle(0);
  ses.wearCustomTitle(127);
  const pkts = sent.map((b) => decodeClientPacket(b));
  assert.deepEqual(pkts.map((d) => [d.sys, d.msg]),
    [[54, 1], [54, 3], [54, 2], [54, 2], [54, 4]]);
  assert.equal(pkts[2].payload.i16(), 14);
  assert.equal(pkts[3].payload.i16(), 0);
  assert.equal(pkts[4].payload.i16(), 127);
  // 佩戴回读自己属性 (无自己为 0)
  assert.equal(ses.wornTitleId, 0);
  assert.equal(ses.wornCustomTitleId, 0);
  // 派发进 TitleStore
  const ev = ses._dispatch(54, 2, entryW(23, 0));
  assert.equal(ev.type, "title-added");
  assert.deepEqual(ses.titles.title.map((e) => e.titleId), [23]);
  // 配置注入后列表过滤生效
  ses.setTitleTables(new ConfigTables({
    TitleConfig: { 23: { id: 23, titleName: "物攻三甲",
                         titleTime: 0 } },
  }));
  ses._dispatch(54, 1, listW([[23, 0], [777, 0]]));
  assert.deepEqual(ses.titles.title.map((e) => e.titleId), [23]);
});

test("称号面板双轨行/佩戴标记/选中详情/未加载态", () => {
  const empty = titlePanelStateFor({ titles: new TitleStore(),
                                     open: true });
  assert.equal(empty.loaded, false);
  assert.equal(empty.summaryText, "称号未加载");
  const tables = new ConfigTables({
    TitleConfig: {
      14: { id: 14, titleName: "第一战神", titleTime: 0,
            titleDesc: "战士排行榜第一", icon: "ch_show_0010",
            attr: [{ type: 5, value: 200 }] },
    },
    CustomisedTitleConfig: {
      127: { id: 127, titleName: "电闪", titleTime: 0 },
    },
  });
  const store = new TitleStore();
  store.apply(54, 2, entryW(14, 0));
  store.apply(54, 6, entryW(127, 0));
  const panel = titlePanelStateFor({
    titles: store, tables, open: true,
    worn: { title: 14, custom: 0 },
    selected: { track: "title", titleId: 14 },
  });
  assert.equal(panel.loaded, true);
  assert.match(panel.summaryText, /称号 1 自定义 1/);
  assert.equal(panel.sections[0].rows[0].display,
    "第一战神 永久 佩戴中");
  assert.equal(panel.sections[1].rows[0].name, "电闪");
  assert.equal(panel.selected.desc, "战士排行榜第一");
  assert.deepEqual(panel.selected.attr, [{ type: 5, value: 200 }]);
  assert.equal(panel.selected.worn, true);
  // 无配置表占位不猜名
  const bare = titlePanelStateFor({ titles: store, open: true });
  assert.equal(bare.sections[0].rows[0].name, "称号14");
  assert.equal(bare.sections[0].rows[0].unknown, true);
});

test("零区 fixture 真实 54/2 两条恰好读完 (第一战神/物攻三甲)", () => {
  const r = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-zero-20261222.json", import.meta.url),
    "utf8"));
  const frames = r.fixtureA.filter((f) => f.dir === "S" && f.sys === 54);
  assert.equal(frames.length, 2);
  const store = new TitleStore();
  const ids = [];
  for (const f of frames) {
    const d = decodeServerPacket(Buffer.from(f.hex, "hex"),
      r.groups.A.salt);
    assert.equal(d.msg, 2);
    const ev = store.apply(d.sys, d.msg, d.payload);
    assert.equal(ev.type, "title-added");
    assert.equal(d.payload.remaining, 0);
    ids.push(ev.entry.titleId);
    assert.equal(ev.entry.timer, 0);
  }
  assert.deepEqual(ids, [14, 23]);
  assert.deepEqual(store.title.map((e) => e.titleId), [14, 23]);
});
