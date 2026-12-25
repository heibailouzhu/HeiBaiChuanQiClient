// PK sys24 + 跨服 sys33:
// 零区 fixture 有真实未
// 注册下行 24/3 两帧
// (payload 0 后 1), 无
// sys33 帧; 其余合成包
// 验证 (布局核旧 PkMgr/
// KFManager/KFLogin),
// 真实跨服字节待楼主
// 批准实测 (不连 cross)。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader,
         decodeClientPacket,
         decodeServerPacket,
         encodePkMode,
         encodeCrossApply,
         decodeCrossApplyResult }
  from "../src/codec.mjs";
import { PkStore, PK_MODES,
         pkModeLabel, pkModeState,
         nextPkModeCycle }
  from "../src/pk.mjs";
import { KuafuStore,
         kuafuConnectPlan,
         kuafuActTip }
  from "../src/kuafu.mjs";
import { pkKuafuPanelStateFor }
  from "../src/pk_kuafu_panel.mjs";
import { GameSession }
  from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());

test("PK 模式表 1-5 可选 6 阵营仅展示", () => {
  assert.deepEqual(
    PK_MODES.map((m) =>
      [m.index, m.label, m.selectable]),
    [[1, "和平", true], [2, "组队", true],
     [3, "行会", true], [4, "敌对", true],
     [5, "全体", true], [6, "阵营", false]]);
  assert.equal(pkModeLabel(6), "阵营");
  assert.equal(pkModeLabel(0), null);
  assert.equal(pkModeLabel(7), null);
});

test("Alt+H 循环照旧: 5->1, 6/0/未知->1", () => {
  assert.deepEqual(
    [1, 2, 3, 4, 5, 6, 0, 99, null]
      .map(nextPkModeCycle),
    [2, 3, 4, 5, 1, 1, 1, 1, 1]);
});

test("当前模式派生: 图标/和平拦截/未知", () => {
  assert.deepEqual(pkModeState(1), {
    mode: 1, known: true, label: "和平",
    icon: "m_t_ms_heping",
    phoneIcon: "m_heping2",
    selectable: true, peaceBlock: true,
    peaceTip: "当前为和平攻击模式" });
  const six = pkModeState(6);
  assert.deepEqual(
    [six.label, six.selectable,
     six.peaceBlock],
    ["阵营", false, false]);
  const unk = pkModeState(null);
  assert.deepEqual(
    [unk.known, unk.label, unk.icon],
    [false, null, null]);
});

test("未注册下行 24/3 折叠 + fixture 真实两帧", () => {
  const store = new PkStore();
  const ev = store.apply(24, 3,
    readerOf(new Writer().i8(1)));
  assert.deepEqual(
    [ev.type, ev.value, ev.count,
     ev.unregistered, ev.remaining],
    ["pk-downlink", 1, 1, true, 0]);
  assert.equal(store.apply(24, 1,
    readerOf(new Writer())), null);
  assert.equal(store.apply(25, 3,
    readerOf(new Writer())), null);
  const zero = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-zero-20261222.json",
            import.meta.url), "utf8"));
  const frames = zero.fixtureA
    .filter((f) => f.dir === "S"
      && (f.sys === 24 || f.sys === 33));
  assert.equal(frames.length, 2);
  const real = new PkStore();
  const values = frames.map((f) => {
    const d = decodeServerPacket(
      Buffer.from(f.hex, "hex"),
      zero.groups.A.salt);
    assert.deepEqual([d.sys, d.msg],
                     [24, 3]);
    const e = real.apply(d.sys, d.msg,
                         d.payload);
    assert.equal(e.remaining, 0);
    return e.value;
  });
  assert.deepEqual(values, [0, 1]);
  assert.deepEqual(
    [real.downlinkCount,
     real.downlinkValue], [2, 1]);
  const combat = JSON.parse(
    fs.readFileSync(new URL(
      "../fixtures/capture-combat-zero-20261223.json",
      import.meta.url), "utf8"));
  assert.equal(combat.frames.filter(
    (f) => f.sys === 24
      || f.sys === 33).length, 0);
});

test("33/1 成功: host/serverId/kfRoleId/port 顺序", () => {
  const store = new KuafuStore();
  const w = new Writer().i8(0)
    .string("10.0.0.9").u32(2)
    .u32(123456).u32(10001);
  const ev = store.apply(33, 1, readerOf(w));
  assert.deepEqual(
    [ev.type, ev.ok, ev.host,
     ev.serverId, ev.kfRoleId, ev.port,
     ev.remaining, store.kfRoleId],
    ["kuafu-result", true, "10.0.0.9",
     2, 123456, 10001, 0, 123456]);
  assert.equal(ev.needsCrossConnect, true);
  // 旧 o=serverId 怪癖
  assert.deepEqual(
    [ev.plan.kfServerId,
     ev.plan.originalSrvid,
     ev.plan.effectivePort],
    [2, 2, 10001]);
});

test("33/1 失败: 非0 不读后续, Tips138", () => {
  const store = new KuafuStore();
  const w = new Writer().i8(3)
    .string("ignored").u32(1);
  const ev = store.apply(33, 1, readerOf(w));
  assert.deepEqual(
    [ev.ok, ev.result, ev.tip,
     ev.closeView],
    [false, 3, "跨服服务器连接失败！",
     true]);
  assert.ok(ev.remaining > 0);
  assert.equal(store.kfRoleId, undefined);
  assert.equal(store.apply(33, 2,
    readerOf(new Writer())), null);
  // readByte 有符号
  const ev2 = store.apply(33, 1,
    readerOf(new Writer().u8(0xff)));
  assert.equal(ev2.result, -1);
});

test("KFLogin 连接计划: host 带端口覆盖/wss 双端口怪癖", () => {
  const plan = kuafuConnectPlan({
    host: "10.0.0.9:10001", serverId: 2,
    kfRoleId: 7, port: 9999,
    secure: true });
  assert.equal(plan.effectivePort, 10001);
  assert.equal(plan.url,
    "wss://10.0.0.9:10001:10001");
  const plain = kuafuConnectPlan({
    host: "10.0.0.9:", serverId: 2,
    kfRoleId: 7, port: 9999 });
  assert.equal(plain.effectivePort, 9999);
  assert.equal(plain.url, null);
  assert.equal(kuafuActTip(1),
    "转生未达到6转，无法参加跨服活动");
  assert.equal(kuafuActTip(2),
    "开服天数未达到32天，无法参加跨服活动");
  assert.equal(kuafuActTip(3), null);
});

test("codec 发送 24/3 与 33/1 字节", () => {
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
  check(encodePkMode(7, 0, 5), 24, 3, [5]);
  check(encodePkMode(7, 0, 1), 24, 3, [1]);
  check(encodeCrossApply(7, 0), 33, 1, []);
  // 既有 decodeCrossApplyResult
  // 与 KuafuStore 布局一致
  const w = new Writer().i8(0)
    .string("h").u32(2).u32(3).u32(4);
  assert.deepEqual(
    decodeCrossApplyResult(readerOf(w)),
    { result: 0, host: "h", serverId: 2,
      kfRoleId: 3, port: 4 });
});

test("会话派发+API 参数校验+originalRoleId", () => {
  const sent = [];
  const ses = new GameSession({
    send: (b) => sent.push(b) });
  ses.state = "in-game";
  ses.salt = 0x1234;
  ses.selectedRoleId = 4242;
  ses.requestPkMode(5);
  assert.equal(ses.cyclePkMode(5), 1);
  assert.equal(ses.cyclePkMode(6), 1);
  ses.requestKuafuApply();
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg];
  }), [[24, 3], [24, 3], [24, 3],
       [33, 1]]);
  assert.equal(ses.kuafu.originalRoleId,
               4242);
  assert.throws(() =>
    ses.requestPkMode(128), RangeError);
  assert.throws(() =>
    ses.requestPkMode(1.5), RangeError);
  // 下行派发进 pk/kuafu store
  const f1 = new Writer().u16(0x1234)
    .u8(24).u8(3).i8(1).bytes();
  const ev = ses.handleFrame(f1);
  assert.deepEqual(
    [ev.type, ses.pk.downlinkValue],
    ["pk-downlink", 1]);
  const f2 = new Writer().u16(0x1234)
    .u8(33).u8(1).i8(0).string("10.0.0.9")
    .u32(2).u32(99).u32(10001).bytes();
  const ev2 = ses.handleFrame(f2);
  assert.deepEqual(
    [ev2.type, ev2.ok, ses.kuafu.kfRoleId],
    ["kuafu-result", true, 99]);
  ses.state = "roles";
  assert.throws(() =>
    ses.requestPkMode(1), /in state/);
  assert.throws(() =>
    ses.requestKuafuApply(), /in state/);
});

test("PK/跨服面板行/未申请/失败/成功", () => {
  const pk = new PkStore();
  const kuafu = new KuafuStore();
  let panel = pkKuafuPanelStateFor({
    pk, kuafu, open: true,
    propPkMode: 1 });
  assert.match(panel.summaryText,
               /PK模式 1 和平/);
  assert.equal(panel.peaceBlock, true);
  assert.equal(panel.cycleNext, 2);
  assert.deepEqual(
    panel.modeRows.map((r) =>
      [r.index, r.current, r.selectable]),
    [[1, true, true], [2, false, true],
     [3, false, true], [4, false, true],
     [5, false, true], [6, false, false]]);
  assert.match(panel.modeRows[5].display,
               /阵营模式 \(不可选\)/);
  assert.match(panel.kuafuText, /未申请/);
  pk.apply(24, 3, readerOf(
    new Writer().i8(1)));
  kuafu.apply(33, 1, readerOf(
    new Writer().i8(1)));
  panel = pkKuafuPanelStateFor({
    pk, kuafu, open: true,
    propPkMode: 5, crossServerActID: 21 });
  assert.match(panel.summaryText,
               /下行24\/3×1 末值1/);
  assert.match(panel.kuafuText,
               /跨服服务器连接失败！/);
  kuafu.apply(33, 1, readerOf(
    new Writer().i8(0).string("10.0.0.9")
      .u32(2).u32(99).u32(10001)));
  panel = pkKuafuPanelStateFor({
    pk, kuafu, open: true,
    propPkMode: 6 });
  assert.match(panel.summaryText,
               /PK模式 6 阵营/);
  assert.match(panel.kuafuText,
               /前往跨服\.\.\. 区2 角色99/);
  assert.match(panel.kuafuText,
               /待批准连接/);
});
