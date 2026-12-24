// 任务 sys6: 合成包验证 (布局核 main.min VrAZQ/MainTaskData/
// MainTaskWin/TaskInfoWin)。零区 fixture 无 sys6, 真实字节
// 待楼主批准零区实测核对。
import { test } from "node:test";
import assert from "node:assert/strict";
import { Writer, Reader, decodeClientPacket, encodeServerPacket,
         encodeTaskListRequest, encodeTaskSubmit, encodeTaskConvey }
  from "../src/codec.mjs";
import { TaskStore, CONVEY, sortTasks } from "../src/task.mjs";
import { taskPanelStateFor } from "../src/task_panel.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
const taskW = (w, t) => w.i32(t.taskID).i32(t.taskState)
  .i32(t.taskLimit).i32(t.taskValue).i32(t.flyshoes ?? 0);
const T = (taskID, taskState, taskLimit = 0, taskValue = 0, flyshoes = 0) =>
  ({ taskID, taskState, taskLimit, taskValue, flyshoes });

test("6/1 全量整表替换 + 6/4 推送更新 + 6/3 移除", () => {
  const store = new TaskStore();
  const w = new Writer().i32(2);
  taskW(w, T(1, 101)); taskW(w, T(507, 50701, 10, 3, 1));
  const r = readerOf(w);
  const ev = store.apply(6, 1, r);
  assert.equal(ev.type, "task-list");
  assert.equal(ev.count, 2);
  assert.equal(r.remaining, 0);
  assert.equal(store.loaded, true);
  assert.deepEqual(store.byId.get(507), T(507, 50701, 10, 3, 1));

  const ev4 = store.apply(6, 4, readerOf(taskW(new Writer(), T(1, 102))));
  assert.equal(ev4.type, "task-update");
  assert.equal(ev4.via, "push");
  assert.equal(store.byId.get(1).taskState, 102);

  const ev3 = store.apply(6, 3,
    readerOf(new Writer().i32(507).i32(50701)));
  assert.deepEqual([ev3.type, ev3.existed, ev3.discarded],
    ["task-remove", true, 50701]);
  assert.equal(store.size, 1);
  // 再次全量: 旧表被整表替换
  store.apply(6, 1, readerOf(new Writer().i32(0)));
  assert.equal(store.size, 0);
  assert.equal(store.loaded, true);
});

test("6/2 交任务: code0 带新状态入表, 失败码只透出", () => {
  const store = new TaskStore();
  store.apply(6, 1, readerOf(taskW(new Writer().i32(1), T(1, 101))));
  const w = new Writer().i8(0); taskW(w, T(1, 102));
  const ev = store.apply(6, 2, readerOf(w));
  assert.equal(ev.type, "task-update");
  assert.equal(ev.via, "submit");
  assert.equal(store.byId.get(1).taskState, 102);
  assert.equal(store.lastSubmitCode, 0);
  for (const code of [1, 2, 3, 4, 5, 6]) {
    const e = store.apply(6, 2, readerOf(new Writer().i8(code)));
    assert.deepEqual([e.type, e.code], ["task-submit-failed", code]);
  }
  assert.equal(store.byId.get(1).taskState, 102); // 失败不动表
});

test("6/5 传送结果全字段 + 6/6 只透出不入表 + 未知 msg", () => {
  const store = new TaskStore();
  const ev = store.apply(6, 5, readerOf(
    new Writer().i8(0).i8(1).i8(1).i32(1).i32(101).i32(90001)));
  assert.deepEqual(
    [ev.type, ev.flag, ev.showInfo, ev.startAi, ev.taskID,
     ev.taskState, ev.npcId],
    ["task-convey", 0, 1, 1, 1, 101, 90001]);
  assert.deepEqual(store.lastConvey.taskID, 1);
  const ev6 = store.apply(6, 6,
    readerOf(taskW(new Writer(), T(9, 901))));
  assert.equal(ev6.type, "task-preview");
  assert.equal(store.byId.has(9), false);
  assert.equal(store.apply(6, 99, readerOf(new Writer())), null);
  assert.equal(store.apply(9, 1, readerOf(new Writer())), null);
});

test("排序: 主线在前按 id, 支线完成标记优先, 无配置不崩", () => {
  const types = new Map([[1, 0], [2, 0], [507, 1], [508, 1]]);
  const typeOf = (t) => types.has(t.taskID)
    ? { tasktype: types.get(t.taskID),
        completeSign: t.taskID === 508 } : null;
  const sorted = sortTasks(
    [T(507, 1), T(2, 1), T(999, 1), T(508, 1), T(1, 1)], typeOf);
  assert.deepEqual(sorted.map((t) => t.taskID), [1, 2, 508, 507, 999]);
  const store = new TaskStore();
  store.apply(6, 1, readerOf(taskW(
    taskW(new Writer().i32(2), T(507, 1)), T(1, 101))));
  assert.equal(store.mainTask(typeOf).taskID, 1);
  assert.equal(store.mainTask(() => null), null);
});

const TABLES = new ConfigTables({
  TaskDisplayConfig: {
    1: { 101: { id: 1, state: 101, tasktype: 0, taskstate: 0,
      name: "|C:0xff7700&T:[主线]||C:0xff7700&U&T:初来乍到|",
      task: "去找NPC|C:0x28ee01&T:老兵|",
      description: "先去给武器店老板打个招呼",
      NpcName: "[主线]初来乍到", flyshoes: 0,
      award: [{ id: 155, type: 0, count: 1 }] } },
    507: { 50701: { id: 507, state: 50701, tasktype: 1,
      name: "支线·除害", task: "击杀野猪", description: "",
      flyshoes: 1 } },
  },
});

test("config_tables taskView + 任务面板行 (剥标记/进度/主线)", () => {
  const v = TABLES.taskView(1, 101);
  assert.equal(v.tasktype, 0);
  assert.equal(v.award.length, 1);
  assert.equal(TABLES.taskView(1, 999), null);
  assert.equal(TABLES.taskView(42, 1), null);

  const store = new TaskStore();
  const w = new Writer().i32(3);
  taskW(w, T(507, 50701, 10, 10)); taskW(w, T(1, 101));
  taskW(w, T(42, 1, 5, 2));
  store.apply(6, 1, readerOf(w));
  const panel = taskPanelStateFor({ tasks: store, tables: TABLES,
                                    open: true });
  assert.equal(panel.loaded, true);
  assert.equal(panel.summaryText, "3 个任务");
  assert.equal(panel.main.taskID, 1);
  assert.equal(panel.rows[0].name, "[主线]初来乍到");
  assert.equal(panel.rows[0].color, "#ff7700");
  assert.equal(panel.rows[0].target, "去找NPC老兵");
  const branch = panel.rows.find((r) => r.taskID === 507);
  assert.equal(branch.progress, "10/10");
  assert.equal(branch.done, true);
  assert.equal(branch.flyshoes, true);
  const unknown = panel.rows.find((r) => r.taskID === 42);
  assert.equal(unknown.name, "任务42"); // 无配置回退占位
  assert.equal(unknown.progress, "2/5");
  const empty = taskPanelStateFor({ tasks: null, tables: null });
  assert.equal(empty.summaryText, "任务未加载");
  assert.deepEqual(empty.rows, []);
});

test("C->S 编码形状: 6/1 空包, 6/2 带 npc u64, 6/5 传送", () => {
  const d1 = decodeClientPacket(encodeTaskListRequest(7, 3));
  assert.deepEqual([d1.sys, d1.msg, d1.payload.remaining], [6, 1, 0]);
  const d2 = decodeClientPacket(encodeTaskSubmit(7, 4, 1, 101, 90001n));
  assert.deepEqual([d2.sys, d2.msg], [6, 2]);
  assert.deepEqual([d2.payload.i32(), d2.payload.i32(),
                    d2.payload.u64(), d2.payload.remaining],
                   [1, 101, 90001n, 0]);
  const d5 = decodeClientPacket(encodeTaskConvey(7, 5, 1, CONVEY.FLY));
  assert.deepEqual([d5.sys, d5.msg, d5.payload.i32(),
                    d5.payload.u8(), d5.payload.u8(),
                    d5.payload.remaining], [6, 5, 1, 3, 0, 0]);
});

test("会话接入: requestTasks/submitTask/conveyTask 去重 + sys6 派发", () => {
  let now = 100000;
  const sent = [], events = [];
  const s = new GameSession({ send: (b) => sent.push(Buffer.from(b)),
    onEvent: (e) => events.push(e), now: () => now });
  s.state = "in-game"; s.salt = 9;
  s.map = { mapID: 1 };
  s.requestTasks();
  s.submitTask(1, 101, 90001n);
  assert.equal(s.conveyTask(1, CONVEY.NAME, 101), true);
  assert.equal(s.conveyTask(1, CONVEY.NAME, 101), false); // 3s 去重
  now += 3000;
  assert.equal(s.conveyTask(1, CONVEY.NAME, 101), true);
  s.map = { mapID: 2 }; // 换图不去重
  assert.equal(s.conveyTask(1, CONVEY.NAME, 101), true);
  const heads = sent.map((b) => {
    const d = decodeClientPacket(b); return [d.sys, d.msg];
  });
  assert.deepEqual(heads, [[6, 1], [6, 2], [6, 5], [6, 5], [6, 5]]);

  const w = new Writer().i32(1); taskW(w, T(1, 101));
  const ev = s.handleFrame(encodeServerPacket(9, 6, 1, (wr) => {
    wr.i32(1); taskW(wr, T(1, 101));
  }));
  assert.equal(ev.type, "task-list");
  assert.equal(s.tasks.size, 1);
  assert.equal(events.at(-1).type, "task-list");
});
