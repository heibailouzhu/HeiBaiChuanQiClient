// 任务面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第三十五步, 系统面板): 把
// 任务全量 (6/1 TaskStore) + TaskDisplay
// Config/ActivityPromptConfig/LevelUpExp
// 三表 + 自己等级/经验 + 物品/货币持有数
// + 队伍成员 (16/1 TeamStore) 按旧 view
// 赋值规则喂给 MainTaskWinSkin 绘制清单;
// 任务行 taskList (MainTaskItemSkin, 渲染器
// 旧 initUI 指定 MainTaskItemView)、队伍行
// teamList (TeamMainItemViewSkin, 渲染器
// TeamMainItemView) 本层 listItemsFor 展开。
// 接任务窗 TaskInfoWin (皮肤 TaskInfoWin
// Skin2, 旧构造写死; TaskInfoWinSkin 为
// 无引用旧版不赋值) 为 tabIndex=2 视图,
// rewardList (ItemBaseSkin, 渲染器 ItemBase)
// 一并展开。主入口是主界面右侧任务栏
// MainTaskWin (PC 皮肤 MainTaskWinSkin,
// 手机 PhoneTaskSkin 非本层), 不是独立
// 系统窗; btnSelect 1=任务/2=队伍两页,
// isUnfold 展开/收起, 本层 tabIndex
// 0=任务页/1=队伍页/2=接任务窗注入。
// 规则核旧 main.min.js 原文件 VrAZQ
// (getTaskArr/getActTaskDataArr/sortFun) /
// MainTaskWin (initUI/open/updateTask/
// updateNearTeamList/updateTeamState/onClick/
// changeTaskPanel/updateItemSelect) /
// MainTaskItemView.dataChanged·setConveyInfo /
// TeamMainItemView.dataChanged / TaskInfoWin
// .open / hETx.qYVI·generateTextFlow1 /
// CrmPU 语言串 (Common_0「转」/72「完成
// 任务」/73「接受任务」/74「目标：」/100
// 「免费传送」/Wlelfare_Text5「次」):
// - getTaskArr: taskInfo 全表 sortFun 排序
//   (主线 tasktype0 在前按 taskID 升序,
//   支线在后 completeSign 优先, 支线同
//   completeSign 时旧 sortFun 返回 undefined
//   顺序未定, 本层 sortTasks 按 taskID
//   升序稳定化) 后 concat 活动提示行
//   getActTaskDataArr: 逐 ActivityPrompt
//   Config 行按 type 过滤——1 活动次数
//   (TQkyOx 活动信息 times>0)/2 Boss 次数
//   (bossTimes>0 且等级>=levelLimt)/3 直推/
//   4 开放条件 isCheckOpen(limit)。本层
//   activityTimesFor(ActivityId)->times|null
//   /bossTimesFor(ActivityId)->{bossTimes,
//   levelLimt}|null/checkOpen(limit)->bool
//   注入, 未喂时该类行不推并计数
//   actUnknown 不冒充 (旧恒有活动/Boss
//   数据)。真实表 9 行全 type4。
// - MainTaskItemView.dataChanged: 先复位
//   flyGrp/isSelectImg/flyShoeLab/complete
//   Img 隐。任务行 (TaskDisplayConfig 有
//   [taskID] 表): 行 [taskState] 缺失旧
//   什么都不赋 (整行只剩皮肤默认+复位),
//   本层 missingConf 计数、name/content
//   不赋。completeImg.visible=completeSign;
//   taskName=qYVI(name); flyshoes 真时
//   flyGrp+flyShoeLab 显、文案下划线
//   「免费传送」(注意看配置 flyshoes,
//   不看下发 flyshoes 字段); task 真时
//   taskContent=qYVI(task+进度后缀) 并
//   addChildAt(allGrp,1), 否则摘除——
//   schedule 真时: levelTaskschedule 真
//   拼「还需|C:0xff7700&T:{r}|经验」, r=
//   LevelUpExp[当前级].value-当前经验 +
//   Σ LevelUpExp[p].value (p=当前级+1..
//   taskLimit-1, 缺行跳过; 自己等级/经验
//   未喂 r 未知计数、后缀不拼), 否则拼
//   「({taskValue}/{taskLimit})」; schedule
//   假不拼。needitems 真时 taskCirceGrp
//   addChildAt(2) 并逐项新建 Label (size36
//   宽448 描边2.5 色 15064527 缩放0.5,
//   文案 text+「(|C:{色}&T:{持有}|/{count})」,
//   持有 MPDpiB(type,id) 注入 balanceFor,
//   不够色 15007744 够色 16777215 十进制),
//   否则摘除; 运行时新建 Label 不在绘制
//   清单内, 本层数据透出+宿主 runtimeData
//   计数。teleport 经 setConveyInfo:
//   taskSendGrp addChildAt(3), 逐项按
//   id-1 下标点亮 taskSend{id-1} 下划线
//   name (id 超 1-6 旧 this[...] 解引用
//   抛错, 本层计数跳过), 任一 id-1>=3
//   时 taskflyGrp1 在场否则摘除, 无
//   teleport 整组摘除。tips 真时 taskTips
//   =generateTextFlow1(tips) addChildAt(4)
//   (含 |E: 时 touchEnabled 真+linkNum++
//   交互层), 否则摘除。acceptbutton/
//   completebutton 任一真时 taskBtn 下划线
//   「接受任务」/「完成任务」addChildAt(5)
//   (两真时 complete 后赋覆盖 accept),
//   否则摘除。各 addChildAt 下标只影响
//   allGrp 子序, 清单按皮肤序, 本层
//   runtimeData 透出 present 标记与下标。
// - 活动行 (无 [taskID] 表, 即活动提示
//   行): taskName=qYVI(ActivityName +
//   (type4 ? "" : "C:0xffffff&T:({times}次)"))
//   ——注意非 type4 后缀缺首竖线与闭合:
//   名字以 | 结尾时后缀自成段 (色
//   0xffffff), 名字无尾竖线时与末段合并
//   只剩后缀文本; type3 行无 times 拼出
//   「(undefined次)」, 均照录; ActivityDescription 真时
//   taskContent=generateTextFlow1(desc)
//   addChildAt(4) (下标与任务行不同照录),
//   否则摘除; taskTips/taskBtn/taskSendGrp/
//   taskCirceGrp 全摘除; completeImg/
//   flyGrp 保持复位隐。
// - MainTaskWin.open: isTeam.label=
//   「允许组队」; teamRect 显、taskRect/
//   teamGrp 隐 (btnSelect=1 初值);
//   updateNearTeamList: slidingImg/teamList
//   先显、btnGrp/btnGrp1 先隐, 队伍空时
//   btnGrp/slidingImg/teamList 隐、
//   btnGrp1 显 (邀请组队/附近队伍大按钮+
//   isTeam), 1-3 人时 btnGrp 显 (y=185)
//   slidingImg 隐, 4 人满员两 btnGrp 皆
//   隐 slidingImg 显。onClick shrinkBtn/
//   teamBtn 切页: 任务页 unfoldGrp/effGrp
//   显 teamGrp 隐 teamRect 显 taskRect 隐;
//   队伍页反之。unfoldBtn 收起:
//   isUnfold/bgImg 翻转、unfoldBtn.scaleX
//   =isUnfold?1:-1, 收起时 unfoldGrp/
//   teamGrp/effGrp 全隐 (shrink/team/
//   unfold 钮与 rect 不动)。isTeam.
//   selected=myTeamState==1 (16/9 回包,
//   teamState 注入, 未喂按假)。
// - TeamMainItemView.dataChanged:
//   iconLeader.visible=roleId==队长 id;
//   playerLevel=turn?「{turn}转{level}」:
//   「Lv{level}」; hpBar.value=floor(100*
//   curHP/maxHP) (maxHP 0 时旧 NaN/Infinity
//   照录透出, thumb 宽比例钳制显形);
//   lbPlayerName=nickName, 离线色 8421504
//   (0x808080) lbJob=m_task_zy{profession}h,
//   在线色 15064527 (0xe5ddcf) lbJob=
//   m_task_zy{profession}。
// - TaskInfoWin.open(taskID,taskState):
//   autoTask 先隐; 配置行真时 title=
//   NpcName, taskDesc=qYVI(description),
//   taskbutton 真 btnState=1 sureBtn=
//   「完成任务」否则「接受任务」,
//   taskAims.visible=btnState==0、文案=
//   「目标：」+tasktarget (tasktarget 空
//   只剩「目标：」), rewardList=
//   awarddisplay (ItemBase: type0 StdItems
//   品质底 quality_{showQuality}/icon/
//   count>1 数量/iseffect yan_ 图, 其余
//   type NumericalIcon[type] 图标+
//   quality_0 底, itemEff 特效不复刻
//   计数), rewardImg.visible=awarddisplay
//   非空。行缺失旧解引用抛错, 本层
//   missingConf 计数不赋。infoTaskId/
//   infoTaskState 注入 (缺省取任务列表
//   首行, 旧由点击/6/5 传参)。
// - 富文本 taskRichSegments 照 hETx:
//   按 | 切段, 段含 &T: 时头按 & 切
//   C:色 (0x 或十进制)/U 下划线/E:事件/
//   S:字号, 文本取 &T: 后 (split 限 2
//   段, 文本内再含 &T: 被截断照录);
//   无 &T: 段为平文 (<u>..</u> 标记
//   下划线并剥标签, qYVI 无 <u> 时转义
//   <> 照录为纯文本)。空段丢弃
//   (generateTextFlow1 口径)。
// 副作用不复刻 (交互层): 点任务名/链接/
// 飞鞋发 6/5 传送与寻路、taskBtn 开
// TaskInfoWin、sureBtn 发 6/2 交任务、
// 自动任务定时点击与 mouseMc/openMc 特效
// (effGrp)、hover isSelectImg 与手机
// MainTaskLinkWin、邀请组队/附近玩家开
// TeamView、isTeam 发允许组队、slidingImg
// hover btnGrp 滑入、updateItemSelect
// 选中框。覆盖层只读赋值不发包。
// 未赋值计数: effGrp 特效 (mouseMc/
// openMc)、autoTask 自动点击倒计时文案、
// ItemBase itemEff 特效、needitems 运行时
// Label 本体 (数据已透出)、isSelectImg
// hover 选中框。旧死代码/怪癖: 活动行
// 后缀缺首竖线、支线 sortFun 返回
// undefined、TaskInfoWinSkin 无引用、
// flyGrp 飞鞋图 source=13132 皮肤写死。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数。
import { resolveSource } from "./exml.mjs";
import { sortTasks } from "./task.mjs";
import { ghostOverLength } from "./ghost_skin_data.mjs";

// 富文本 |C:色&U&E:事件&T:文本| 解析
// (旧 hETx.qYVI/generateTextFlow1 共用段
// 规则; 返回纯文本+分段)
export function taskRichSegments(raw) {
  if (raw == null) return { text: null, segments: [] };
  const segments = [];
  for (const part of String(raw).split("|")) {
    if (!part) continue;
    const idx = part.indexOf("&T:");
    if (idx >= 0) {
      const head = part.slice(0, idx);
      let text = part.slice(idx + 3);
      const seg = { text, color: null,
        underline: false, event: null, size: null };
      // split("&T:",2) 截断: 文本再含 &T: 只取首段
      const again = text.indexOf("&T:");
      if (again >= 0) {
        seg.text = text.slice(0, again);
        text = seg.text;
      }
      for (const tok of head.split("&")) {
        const [k, v] = tok.split(":");
        if (k === "C") seg.color = v ?? null;
        else if (k === "U") seg.underline = true;
        else if (k === "E") seg.event = v ?? null;
        else if (k === "S") seg.size = Number(v);
      }
      if (seg.text) segments.push(seg);
    } else {
      let text = part, underline = false;
      if (text.includes("<u>")) {
        underline = true;
        text = text.replace(/<\/?u>/g, "");
      }
      if (text) segments.push({ text, color: null,
        underline, event: null, size: null });
    }
  }
  return { text: segments.map((s) => s.text).join(""),
           segments };
}

const rich = (raw) => taskRichSegments(raw ?? "");

// store: TaskStore 形 (byId/loaded/list);
// tables: ConfigTables 形 (taskView/
// activityPromptList/levelUpExpRow/itemView/
// costNameIcon); tabIndex 0 任务页/1 队伍
// 页/2 接任务窗; unfolded 展开态; level/exp
// 自己等级/经验 (levelTaskschedule 用);
// balanceFor(type,id)->持有|null (needitems);
// activityTimesFor/bossTimesFor/checkOpen
// 活动提示过滤注入; teamMembers/teamLeaderId/
// teamState 队伍页; infoTaskId/infoTaskState
// 接任务窗目标 (缺省首行)
export function taskSkinData({
  store = null, tables = null, tabIndex = 0,
  unfolded = true, level = null, exp = null,
  balanceFor = null, activityTimesFor = null,
  bossTimesFor = null, checkOpen = null,
  teamMembers = null, teamLeaderId = null,
  teamState = null, infoTaskId = null,
  infoTaskState = null,
} = {}) {
  const tab = tabIndex >= 0 && tabIndex <= 2
    ? tabIndex : 0;
  const data = {
    loaded: !!store?.loaded, tabIndex: tab,
    unfolded: !!unfolded,
    btnSelect: tab === 1 ? 2 : 1,
    rows: [], actUnknown: 0, missingConf: 0,
    balanceUnknown: 0, expUnknown: 0,
    team: null, info: null,
    // effGrp 特效/autoTask 倒计时/ItemBase
    // itemEff/needitems 运行时 Label 本体/
    // isSelectImg hover 选中框
    unassigned: 5,
  };
  const viewOf = (t) => tables?.taskView?.(
    t.taskID, t.taskState) ?? null;
  const tasks = store ? sortTasks(
    [...(store.byId?.values() ?? [])],
    (t) => viewOf(t)) : [];
  // 活动提示行 (getActTaskDataArr)
  const actRows = [];
  for (const row of tables?.activityPromptList?.()
      ?? []) {
    if (row.type === 1) {
      const times = activityTimesFor
        ? activityTimesFor(row.ActivityId) : null;
      if (times == null) { data.actUnknown++; continue; }
      if (times > 0) actRows.push({ ...row, times });
    } else if (row.type === 2) {
      const boss = bossTimesFor
        ? bossTimesFor(row.ActivityId) : null;
      if (!boss) { data.actUnknown++; continue; }
      if (boss.bossTimes > 0
          && (level == null
            || level >= (boss.levelLimt ?? 0)))
        actRows.push({ ...row, times: boss.bossTimes });
    } else if (row.type === 3) {
      actRows.push({ ...row });
    } else if (row.type === 4) {
      const open = checkOpen
        ? checkOpen(row.limit) : null;
      if (open == null) { data.actUnknown++; continue; }
      if (open) actRows.push({ ...row });
    }
  }
  // 任务行 (MainTaskItemView.dataChanged)
  for (const t of tasks) {
    const v = viewOf(t);
    if (!v) {
      // [taskID] 有表但 [taskState] 缺行与
      // 整表缺失旧行为不同: 前者整行不赋,
      // 后者走活动行分支; 本层 tables 只透
      // 出行级 null, 以 taskID 是否在任务
      // 全量内区分——全量任务恒走任务分支
      data.missingConf++;
      data.rows.push({ kind: "taskItem",
        taskID: t.taskID, taskState: t.taskState,
        missingConf: true, name: null,
        content: null, completeVisible: false,
        flyVisible: false, flyLabel: null,
        needItems: null, sends: null, tips: null,
        btnLabel: null, present: {} });
      continue;
    }
    let content = null;
    if (v.task) {
      let raw = v.task;
      if (v.schedule) {
        if (v.levelTaskschedule) {
          if (level == null || exp == null) {
            data.expUnknown++;
          } else {
            let r = 0;
            const cur = tables.levelUpExpRow?.(level);
            if (cur) r = cur.value - exp;
            for (let p = level + 1;
                 p < t.taskLimit; p++) {
              const row = tables.levelUpExpRow?.(p);
              if (row) r += row.value;
            }
            raw += `还需|C:0xff7700&T:${r}|经验`;
          }
        } else {
          raw += `(${t.taskValue}/${t.taskLimit})`;
        }
      }
      content = rich(raw);
    }
    let needItems = null;
    if (v.needitems) {
      needItems = v.needitems.map((c) => {
        const have = balanceFor
          ? balanceFor(c.item.type, c.item.id) : null;
        if (have == null) data.balanceUnknown++;
        const haveN = have ?? 0;
        const enough = haveN >= c.item.count;
        const raw = `${c.text}(|C:`
          + `${enough ? 16777215 : 15007744}`
          + `&T:${haveN}|/${c.item.count})`;
        const r = rich(raw);
        return { type: c.item.type, id: c.item.id,
          count: c.item.count, have, enough,
          raw, text: r.text, segments: r.segments,
          color: "0xe5ddcf" };
      });
    }
    let sends = null;
    if (v.teleport) {
      const arr = Object.values(v.teleport);
      if (arr.length) {
        sends = { items: [], secondRow: false };
        for (const a of arr) {
          const idx = a.id - 1;
          if (idx < 0 || idx > 5) {
            data.missingConf++;
            continue;
          }
          if (idx >= 3) sends.secondRow = true;
          sends.items.push({ index: idx, id: a.id,
            ...rich(`<u>${a.name}</u>`) });
        }
      }
    }
    const btnLabel = v.completebutton
      ? "完成任务"
      : v.acceptbutton ? "接受任务" : null;
    data.rows.push({
      kind: "taskItem", taskID: t.taskID,
      taskState: t.taskState, tasktype: v.tasktype,
      missingConf: false,
      name: rich(v.name), content,
      completeVisible: !!v.completeSign,
      flyVisible: !!v.flyshoes,
      flyLabel: v.flyshoes ? rich("<u>免费传送</u>")
        : null,
      needItems, sends,
      tips: v.tips ? rich(v.tips) : null,
      tipsLink: !!(v.tips && v.tips.includes("|E:")),
      btnLabel: btnLabel
        ? rich(`<u>${btnLabel}</u>`) : null,
      present: {
        taskContent: !!v.task,
        taskCirceGrp: !!v.needitems,
        taskSendGrp: !!sends,
        taskTips: !!v.tips,
        taskBtn: !!btnLabel,
      },
    });
  }
  // 活动行 (同渲染器活动分支)
  for (const row of actRows) {
    const suffix = row.type === 4 ? ""
      : `C:0xffffff&T:(${row.times}次)`;
    data.rows.push({
      kind: "taskItem", actType: row.type,
      activityId: row.ActivityId ?? null,
      missingConf: false,
      name: rich(`${row.ActivityName ?? ""}${suffix}`),
      content: row.ActivityDescription
        ? rich(row.ActivityDescription) : null,
      completeVisible: false, flyVisible: false,
      flyLabel: null, needItems: null, sends: null,
      tips: null, btnLabel: null,
      present: {
        taskContent: !!row.ActivityDescription,
        taskCirceGrp: false, taskSendGrp: false,
        taskTips: false, taskBtn: false,
      },
    });
  }
  // 队伍页 (updateNearTeamList/updateTeamState)
  const members = teamMembers ?? [];
  data.team = {
    members: members.map((m) => ({
      kind: "taskTeamItem", roleId: m.roleId,
      nickName: m.nickName,
      nameColor: m.online ? "0xe5ddcf" : "0x808080",
      levelText: m.turn
        ? `${m.turn}转${m.level}` : `Lv${m.level}`,
      leaderVisible: m.roleId === teamLeaderId,
      jobSource: `m_task_zy${m.profession}`
        + (m.online ? "" : "h"),
      hpValue: Math.floor(100 * m.curHP / m.maxHP),
    })),
    count: members.length,
    slidingVisible: members.length >= 4,
    teamListVisible: members.length > 0,
    btnGrpVisible: members.length > 0
      && members.length < 4,
    btnGrp1Visible: members.length === 0,
    isTeamLabel: "允许组队",
    isTeamSelected: teamState === 1,
  };
  // 接任务窗 (TaskInfoWin.open)
  const first = tasks[0] ?? null;
  const infoId = infoTaskId ?? first?.taskID ?? null;
  const infoState = infoTaskState
    ?? first?.taskState ?? null;
  if (infoId != null && infoState != null) {
    const v = tables?.taskView?.(infoId, infoState)
      ?? null;
    if (!v) {
      data.missingConf++;
      data.info = { taskID: infoId,
        taskState: infoState, missingConf: true,
        title: null, desc: null, aims: null,
        aimsVisible: null, sureLabel: null,
        rewards: [], rewardImgVisible: null,
        autoTaskVisible: false };
    } else {
      const rewards = (v.awarddisplay ?? [])
        .map((c) => {
          const slot = { kind: "taskReward",
            type: c.type, id: c.id, count: c.count,
            bgSource: "quality_0", iconSource: null,
            countText: c.count > 1
              ? ghostOverLength(c.count) : "",
            nuSource: "", nuVisible: false,
            missingConf: false };
          if (c.type === 0) {
            const view = tables.itemView?.(c.id)
              ?? null;
            if (!view) {
              slot.missingConf = true;
              data.missingConf++;
            } else {
              slot.bgSource = `quality_${view.quality}`;
              slot.iconSource = view.icon != null
                ? `${view.icon}` : null;
              slot.nuSource = view.iseffect
                ? `yan_${view.iseffect}` : "";
              slot.nuVisible = !!view.iseffect;
            }
          } else {
            const ni = tables.costNameIcon?.(c.type, c.id)
              ?? { icon: null };
            slot.iconSource = ni.icon != null
              ? `${ni.icon}` : null;
            if (ni.icon == null) {
              slot.missingConf = true;
              data.missingConf++;
            }
          }
          return slot;
        });
      data.info = {
        taskID: infoId, taskState: infoState,
        missingConf: false, title: v.npcName,
        desc: rich(v.description),
        btnState: v.taskbutton ? 1 : 0,
        sureLabel: v.taskbutton
          ? "完成任务" : "接受任务",
        aims: `目标：${v.tasktarget ?? ""}`,
        aimsVisible: !v.taskbutton,
        rewards,
        rewardImgVisible: rewards.length > 0,
        autoTaskVisible: false,
      };
    }
  }
  return data;
}

// 给 buildDrawList 的 listItemsFor: taskList
// 喂任务/活动行 (EXML 写 MainTaskItemSkin)、
// teamList 喂队伍行 (EXML 写
// TeamMainItemViewSkin)、rewardList 喂奖励
// 项 (EXML 写 ItemBaseSkin)
export function taskListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    if (id === "taskList")
      return (data?.rows ?? []).map((d) => ({
        data: d, skinName: "MainTaskItemSkin" }));
    if (id === "teamList")
      return (data?.team?.members ?? []).map((d) => ({
        data: d, skinName: "TeamMainItemViewSkin" }));
    if (id === "rewardList")
      return (data?.info?.rewards ?? []).map((d) => ({
        data: d, skinName: "ItemBaseSkin" }));
    return null;
  };
}

export function taskSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 任务/活动行、队伍
// 行、两页显隐与 rect 标记、收起态、队伍
// 按钮组、接任务窗标题/描述/目标/奖励,
// 最后按父链重算 effectiveVisible。
export function applyTaskSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    taskItems: 0, actItems: 0, teamItems: 0,
    rewardItems: 0, needItemLabels: 0,
    sendLabels: 0, completeImgs: 0, flyGrps: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    missingConf: data.missingConf ?? 0,
    actUnknown: data.actUnknown ?? 0,
    balanceUnknown: data.balanceUnknown ?? 0,
    expUnknown: data.expUnknown ?? 0,
    loaded: data.loaded, tabIndex: data.tabIndex,
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id
      && (i.path.startsWith(`${host.path}@`)
        || i.path.startsWith(`${host.path}/`))) ?? null;
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label) item.label = { ...item.label, text };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = { ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved = resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "") stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source, resolved: null,
        missing: null, sourceEmpty: source === "" };
    }
    item.runtimeData = { ...(item.runtimeData ?? {}),
      source };
  };
  const setButton = (item, label) => {
    if (!item || label == null) return;
    setLabel(childOf(item, "labelDisplay"), label);
    if (item.button)
      item.button = { ...item.button, label };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      label };
  };

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "taskItem") {
      if (d.actType != null) stats.actItems++;
      else stats.taskItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        taskID: d.taskID ?? null,
        taskState: d.taskState ?? null,
        actType: d.actType ?? null,
        missingConf: d.missingConf,
        present: d.present };
      setVisible(r, true);
      setVisible(childOf(r, "isSelectImg"), false,
        { unassignedHover: true });
      if (d.completeVisible) stats.completeImgs++;
      setVisible(childOf(r, "completeImg"),
        d.completeVisible);
      if (d.flyVisible) stats.flyGrps++;
      setVisible(childOf(r, "flyGrp"), d.flyVisible);
      setVisible(childOf(r, "flyShoeLab"),
        d.flyVisible);
      if (d.flyLabel)
        setLabel(childOf(r, "flyShoeLab"),
          d.flyLabel.text,
          { segments: d.flyLabel.segments });
      if (d.name)
        setLabel(childOf(r, "taskName"), d.name.text,
          { segments: d.name.segments });
      const content = childOf(r, "taskContent");
      setVisible(content, d.present.taskContent);
      if (d.content)
        setLabel(content, d.content.text,
          { segments: d.content.segments });
      const circe = childOf(r, "taskCirceGrp");
      setVisible(circe, d.present.taskCirceGrp);
      if (circe && d.needItems) {
        stats.needItemLabels += d.needItems.length;
        circe.runtimeData = {
          ...(circe.runtimeData ?? {}),
          needItems: d.needItems,
          unassignedLabels: true };
      }
      const sendGrp = childOf(r, "taskSendGrp");
      setVisible(sendGrp, d.present.taskSendGrp);
      if (sendGrp && d.sends) {
        setVisible(childOf(r, "taskflyGrp1"),
          d.sends.secondRow);
        for (let i = 0; i < 6; i++) {
          const lab = childOf(r, `taskSend${i}`);
          const hit = d.sends.items.find(
            (x) => x.index === i);
          setVisible(lab, !!hit);
          if (hit) {
            stats.sendLabels++;
            setLabel(lab, hit.text,
              { segments: hit.segments, flyID: hit.id });
          }
        }
      }
      const tips = childOf(r, "taskTips");
      setVisible(tips, d.present.taskTips);
      if (d.tips)
        setLabel(tips, d.tips.text,
          { segments: d.tips.segments,
            tipsLink: d.tipsLink });
      const btn = childOf(r, "taskBtn");
      setVisible(btn, d.present.taskBtn);
      if (d.btnLabel)
        setLabel(btn, d.btnLabel.text,
          { segments: d.btnLabel.segments });
    } else if (d.kind === "taskTeamItem") {
      stats.teamItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        roleId: d.roleId, hpValue: d.hpValue };
      setVisible(r, true);
      setLabel(childOf(r, "lbPlayerName"), d.nickName,
        { color: d.nameColor });
      setLabel(childOf(r, "playerLevel"), d.levelText);
      setVisible(childOf(r, "iconLeader"),
        d.leaderVisible);
      setImage(childOf(r, "lbJob"), d.jobSource);
      const bar = childOf(r, "hpBar");
      if (bar) {
        bar.runtimeData = { ...(bar.runtimeData ?? {}),
          value: d.hpValue, maximum: 100 };
        const thumb = childOf(bar, "thumb");
        if (thumb) {
          const pct = Math.max(0, Math.min(1,
            d.hpValue / 100));
          thumb.rect = { ...thumb.rect,
            width: bar.rect.width * pct };
          thumb.runtimeData = {
            ...(thumb.runtimeData ?? {}),
            value: d.hpValue, pct };
        }
      }
    } else if (d.kind === "taskReward") {
      stats.rewardItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, id: d.id, count: d.count,
        missingConf: d.missingConf };
      setVisible(r, true);
      setImage(childOf(r, "itemBg"), d.bgSource);
      setImage(childOf(r, "itemIcon"), d.iconSource);
      setLabel(childOf(r, "itemCount"), d.countText);
      const nu = childOf(r, "imgNuBg");
      setImage(nu, d.nuSource);
      setVisible(nu, d.nuVisible);
      setVisible(childOf(r, "bestEquip"), false);
      setVisible(childOf(r, "starLabel"), false);
      setVisible(childOf(r, "compareImg"), false);
    }
  }
  // MainTaskWin 两页/收起态 (tabIndex 2 为
  // TaskInfoWin 皮肤, 无这些宿主不计数)
  if (data.tabIndex < 2) {
    const teamPage = data.tabIndex === 1;
    const hosts = {
      unfoldGrp: data.unfolded && !teamPage,
      effGrp: data.unfolded && !teamPage,
      teamGrp: data.unfolded && teamPage,
      bgImg: data.unfolded,
      taskRect: teamPage,
      teamRect: !teamPage,
    };
    for (const [id, visible] of Object.entries(hosts)) {
      const item = byId(id);
      if (!item) stats.hostMissing.push(id);
      else setVisible(item, visible);
    }
    const unfoldBtn = byId("unfoldBtn");
    if (!unfoldBtn) stats.hostMissing.push("unfoldBtn");
    else unfoldBtn.runtimeData = {
      ...(unfoldBtn.runtimeData ?? {}),
      scaleX: data.unfolded ? 1 : -1 };
    const t = data.team;
    for (const [id, visible] of [
        ["slidingImg", t.slidingVisible],
        ["teamList", t.teamListVisible],
        ["btnGrp", t.btnGrpVisible],
        ["btnGrp1", t.btnGrp1Visible]]) {
      const item = byId(id);
      if (!item) stats.hostMissing.push(id);
      else setVisible(item, visible);
    }
    const isTeam = byId("isTeam");
    if (!isTeam) stats.hostMissing.push("isTeam");
    else {
      isTeam.runtimeData = {
        ...(isTeam.runtimeData ?? {}),
        label: t.isTeamLabel,
        selected: t.isTeamSelected };
      setLabel(childOf(isTeam, "labelDisplay"),
        t.isTeamLabel);
    }
  }
  // TaskInfoWin (tabIndex 2)
  if (data.tabIndex === 2 && data.info) {
    const info = data.info;
    for (const [id, text, extra] of [
        ["title", info.title, {}],
        ["taskDesc", info.desc?.text ?? null,
          { segments: info.desc?.segments ?? null }],
        ["taskAims", info.aims, {}]]) {
      const item = byId(id);
      if (!item) stats.hostMissing.push(id);
      else setLabel(item, text, extra);
    }
    setVisible(byId("taskAims"), info.aimsVisible);
    setVisible(byId("rewardImg"),
      info.rewardImgVisible);
    setVisible(byId("autoTask"), info.autoTaskVisible,
      { unassignedAuto: true });
    setButton(byId("sureBtn"), info.sureLabel);
  }
  // effectiveVisible 按父链重算 (同 ghost 层)
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentOf = (item) => {
    let p = item.path;
    while (true) {
      const idx = Math.max(p.lastIndexOf("/"),
        p.lastIndexOf("@"));
      if (idx <= 0) return null;
      p = p.slice(0, idx);
      const parent = byPath.get(p);
      if (parent && parent !== item) return parent;
    }
  };
  for (const item of list.items) {
    const parent = parentOf(item);
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
