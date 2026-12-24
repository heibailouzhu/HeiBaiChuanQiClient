// 任务消息解码与状态折叠 (离线, 不连服务器)
// 证据: main.min app.VrAZQ (Task 系统 sys6, post_6_1..6_6 /
//   send_6_1/6_2/6_5), app.MainTaskData.parser,
//   app.MainTaskWin (进图 send_6_1 拉全量、点任务名 send_6_5
//   传送), app.TaskInfoWin (确认按钮 send_6_2 交任务)。
// 任务显示文案在前端配置 TaskDisplayConfig[taskID][taskState]
// (tasktype 0=主线 1=支线), 本层只折叠服务端下发的进度数据,
// 文案消费见 config_tables.taskView + task_panel。
// 真实字节: 零区两份 fixture 均无 sys6 (进图洪峰不带任务,
// 旧客户端靠 MainTaskWin 主动 send_6_1 拉), 本层为合成包
// 验证, 真实字节待楼主批准零区实测核对。

// 传送类型 (VrAZQ.conveyName/Link/Fly): 点任务名/链接/飞鞋
export const CONVEY = { NAME: 1, LINK: 2, FLY: 3 };
// send_6_5 本地去重冷却: 同任务+同状态+同地图 3s 内不重发
export const CONVEY_CD_MS = 3000;

// MainTaskData.parser: 五个 i32。
// taskValue/taskLimit 为当前进度/目标数 (打怪计数等),
// flyshoes 为服务端下发的飞鞋可用标记。
export function decodeMainTaskData(r) {
  return {
    taskID: r.i32(),
    taskState: r.i32(),
    taskLimit: r.i32(),
    taskValue: r.i32(),
    flyshoes: r.i32(),
  };
}
// 6/1 任务全量: count:i32, MainTaskData[count] (整表替换)
export function decodeTaskList(r) {
  const count = r.i32(), tasks = [];
  for (let i = 0; i < count; i++) tasks.push(decodeMainTaskData(r));
  return { tasks };
}
// 6/2 交任务结果: code:i8; 0=成功并跟一条 MainTaskData
// (推进到下一状态), 1..6 为失败提示码 (旧客户端弹
// language_Tips78/79/83/81/82/83, 文案表不在本层)。
export function decodeTaskSubmitResult(r) {
  const code = r.i8();
  return { code, task: code === 0 ? decodeMainTaskData(r) : null };
}
// 6/3 任务移除: taskID:i32, discarded:i32 (旧客户端读后丢弃,
// 疑为 taskState, 原样透出不猜)
export function decodeTaskRemove(r) {
  return { taskID: r.i32(), discarded: r.i32() };
}
// 6/5 传送结果: flag:i8 (0=成功), showInfo:i8 (非 0 打开
// TaskInfoWin), startAi:i8 (1=启动任务自动寻路/挂机),
// taskID:i32, taskState:i32, npcId:i32 (非 0 打开该 NPC 面板,
// 0 且此前开过则关闭)。
export function decodeTaskConveyResult(r) {
  return {
    flag: r.i8(), showInfo: r.i8(), startAi: r.i8(),
    taskID: r.i32(), taskState: r.i32(), npcId: r.i32(),
  };
}

// 排序同旧客户端 VrAZQ.sortFun: 主线 (tasktype 0) 在前按
// taskID 升序, 支线在后 (completeSign 已完成标记优先)。
// typeOf(task) -> {tasktype, completeSign} | null, 无配置
// 按支线处理不崩 (旧客户端会直接解引用抛错)。
export function sortTasks(tasks, typeOf = () => null) {
  const info = (t) => typeOf(t) ?? {};
  return [...tasks].sort((a, b) => {
    const ia = info(a), ib = info(b);
    const ta = ia.tasktype === 0 ? 0 : 1;
    const tb = ib.tasktype === 0 ? 0 : 1;
    if (ta !== tb) return ta - tb;
    if (ta === 0) return a.taskID - b.taskID;
    if (!!ia.completeSign !== !!ib.completeSign)
      return ia.completeSign ? -1 : 1;
    return a.taskID - b.taskID;
  });
}

// 任务状态: taskInfo 按 taskID 存 (与旧客户端一致, 同 id
// 新状态覆盖)。6/6 旧客户端只解析返回不入表 (框架派发
// 返回值用途未明), 这里同样只透出事件不折叠, 不冒充。
export class TaskStore {
  constructor() {
    this.byId = new Map();
    this.loaded = false;       // 收到过 6/1 全量
    this.lastSubmitCode = null; // 最近 6/2 结果码
    this.lastConvey = null;     // 最近 6/5 结果
  }
  get size() { return this.byId.size; }
  list(typeOf) { return sortTasks([...this.byId.values()], typeOf); }
  // 当前主线 (旧客户端 getMainTaskInfoData: 第一个 tasktype 0)
  mainTask(typeOf = () => null) {
    for (const t of this.byId.values())
      if (typeOf(t)?.tasktype === 0) return t;
    return null;
  }
  clear() {
    this.byId.clear();
    this.loaded = false;
    this.lastSubmitCode = null;
    this.lastConvey = null;
  }
  // 派发 sys6; 未知 msg 返回 null (调用方计数)。
  apply(sys, msg, r) {
    if (sys !== 6) return null;
    switch (msg) {
      case 1: {
        const { tasks } = decodeTaskList(r);
        this.byId = new Map(tasks.map((t) => [t.taskID, t]));
        this.loaded = true;
        return { type: "task-list", tasks, count: tasks.length };
      }
      case 2: {
        const { code, task } = decodeTaskSubmitResult(r);
        this.lastSubmitCode = code;
        if (task) this.byId.set(task.taskID, task);
        return code === 0
          ? { type: "task-update", via: "submit", task }
          : { type: "task-submit-failed", code };
      }
      case 3: {
        const { taskID, discarded } = decodeTaskRemove(r);
        const existed = this.byId.delete(taskID);
        return { type: "task-remove", taskID, discarded, existed };
      }
      case 4: {
        const task = decodeMainTaskData(r);
        this.byId.set(task.taskID, task);
        return { type: "task-update", via: "push", task };
      }
      case 5: {
        const res = decodeTaskConveyResult(r);
        this.lastConvey = res;
        return { type: "task-convey", ...res };
      }
      case 6: {
        const task = decodeMainTaskData(r);
        return { type: "task-preview", task };
      }
      default: return null;
    }
  }
}
