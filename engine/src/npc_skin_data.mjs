// NPC 主窗 1:1 界面数据赋值层
// (2026-12-29, 1:1 界面重写第六十五步,
// npc 子窗收官): 把旧 NpcView 赋值
// 规则喂给 NpcSkin (642 宽 minHeight
// 300, dragDropUI=ViewBgWin3Skin
// 背景+关闭钮 txt_name 恒隐未赋值;
// npcName/descLabel + list
// (NpcRendererSkin 菱形+mfLabel+
// effGrp 恒隐) 与 transList
// (NpcLabelRendererSkin mfLabel+
// 下划线) 双列表互斥 + lookRewardLab)
// 绘制清单。npc 5 皮肤至此全覆盖
// (主窗/两列表项/洗红名/沙巴克奖励)。
// 规则核旧 main.min.js NpcView
// (initUI/open/refreshView/
// isTaskInfo/refreshTalkGiftNum/
// onListTouch/onGroupTouch/close) +
// NpcItemRender.dataChanged +
// language_Transmit「移动传送」:
// - initUI: 两列表 itemRenderer 均
//   NpcItemRender (皮肤不同),
//   订阅任务 post_6_2/6_3/6_4 ->
//   refreshView。渲染项赋值只有
//   mfLabel.textFlow=qYVI("<u>"+
//   data.sName+"</u>"), effGrp/
//   mouseMc 从不赋值 (恒隐计数)。
// - open(recog,propSet): transList
//   隐藏、lookRewardLab 清空隐藏、
//   lookRwardsDesc="", 订阅爬塔
//   post_TowerBonusNum, refreshView。
//   npcName/descLabel/list 不清
//   (残留 prev)。
// - refreshView: e=Npc[actorId],
//   缺行整段跳过全残留; npcName=
//   e.name (lookReward 的 30 行里
//   29 行 name="" 照录); talk 真值
//   且 !="" 才 descLabel.textFlow=
//   qYVI(talk), 否则 lEYZI.Naoc
//   把 descLabel 从父节点摘除——
//   且 refresh 永不加回, 后续 talk
//   赋值落在脱离树的标签上不可见
//   (descRemoved/descDetached 显形,
//   prev.descRemoved 入参)。
//   lookRewardStr 真值才显示+赋值
//   +lookRwardsDesc=desc+"" (desc
//   缺失拼 "undefined"); 假值时
//   不隐藏 (open 已清, 6_x 重刷
//   残留可见照录)。
// - 功能列表: funcGroup 假值整表
//   不动残留; level<25 且
//   isTaskInfo (任一 funcType4 的
//   taskInfo[param1].taskState==
//   param2) 时只列任务项, 否则全列:
//   1 商店 ShopnameConfig[param1]
//   .shopname / 2 FunExhibition
//   [param1].funName (缺行跳过) /
//   3「移动传送」恒列 / 4 taskInfo
//   命中才 TaskDisplayConfig
//   [taskID][taskState].NpcName
//   (taskID 缺行旧抛错截断整表
//   不赋值, threwStage 显形; 真实
//   funcType4 param1 10003+ 多数
//   不在 TaskDisplayConfig) /
//   5 ShowActivityid[param1].btnName
//   (缺行跳过; actIDArr[0]==12 另
//   发 25/1 查爬塔奖励数, 透出
//   bonusQuery 不发包) / 6 sName=
//   param1 本身。未知 funcType 与
//   NpcFunctions 缺行静默跳过计数。
//   仅 transList 不可见时才赋值
//   list 并显示 (传送态 6_x 重刷
//   只更新名/话/look, 列表不动)。
// - 传送态 (funcType3 点击,
//   transFuncId 入参): NpcTransConf
//   [param1[]] 按 displayLevel/
//   displayZsLevel/displayDay 过滤
//   (缺行跳过), transList 显示、
//   list 隐藏。怪癖: random 行旧
//   直接改配置 a.nX/nY +=
//   limitInteger(2,5) 每次点击
//   累加漂移, 本层不改配置只计
//   randomMutate 显形。
// - refreshTalkGiftNum: talk 内
//   %s 换 towerBonusNum 重赋
//   descLabel (towerBonusNum 入参
//   非 null 时套用, 同摘除怪癖)。
// - close: 解绑+dragDropUI.destroy
//   +npcCfg=null, 不清任何赋值。
// 交互层不复刻: 点击分发 (0/5 商店/
// openViewId/传送发 1/7/任务窗/
// 活动 25_1/6 类窗) 只透出 info。
// 第三方外报审计: 本窗无上报/外链。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { resolveSource }
  from "./exml.mjs";
import { taskRichSegments }
  from "./task_skin_data.mjs";

export const NPC_TRANSMIT_TEXT = "移动传送";
export const NPC_SAMPLE_ID = 101;
export const NPC_LOOK_SAMPLE_ID = 185;
export const NPC_TRANS_SAMPLE_ID = 227;
export const NPC_TRANS_FUNC_ID = 143;

const plain = (raw) => raw == null
  ? null : taskRichSegments(raw).text;

// tables: ConfigTables 形 (npcRow/
// npcFunctionRow/shopNameRow/
// funExhibitionRow/showActivityRow/
// npcTransRow/taskView); opened=false
// 未 open 空态 (皮肤默认: list 隐/
// transList 显/look 空); level=null
// 无 payer 旧默认 1; taskInfo 为
// {taskID:{taskID,taskState}};
// transFuncId 非 null 进传送态;
// prev=close/open 残留 {npcName,
// descText,descRemoved,lookText,
// lookVisible,items}。
export function npcSkinData({
  tables = null, opened = true,
  npcId = NPC_SAMPLE_ID, recog = null,
  level = null, zsLevel = 0, openDay = 0,
  taskInfo = {}, transFuncId = null,
  towerBonusNum = null, prev = null,
} = {}) {
  const lv = level ?? 1;
  let npcName = prev?.npcName ?? null;
  let descText = prev?.descText ?? null;
  let descRaw = null;
  let descRemoved = !!prev?.descRemoved;
  let descDetached = false;
  let lookText = null;
  let lookRaw = null;
  let lookVisible = false;
  let lookDesc = "";
  let items = prev?.items ?? [];
  let itemsResidual = !!prev?.items?.length;
  let npcMissing = false;
  let funcGroupMissing = false;
  let taskOnly = false;
  let threwStage = null;
  let skippedMissing = 0;
  let skippedUnknown = 0;
  let bonusQuery = null;
  let transItems = [];
  let transFiltered = 0;
  let transMissing = 0;
  let randomMutate = 0;
  const transMode = opened
    && transFuncId != null;
  if (opened) {
    const e = tables?.npcRow?.(npcId)
      ?? null;
    if (!e) {
      npcMissing = true;
    } else {
      npcName = e.name;
      const talk = towerBonusNum != null
        && e.talk
        ? String(e.talk).replace(
            /%s/g, String(towerBonusNum))
        : e.talk;
      if (talk && talk !== "") {
        descRaw = talk;
        descText = plain(talk);
        // 已摘除后赋值落在脱离树标签
        descDetached = descRemoved;
      } else {
        descRemoved = true;
        descText = null;
      }
      if (e.lookRewardStr) {
        lookRaw = e.lookRewardStr;
        lookText = plain(e.lookRewardStr);
        lookVisible = true;
        lookDesc = e.lookRewardDesc + "";
      } else if (prev?.lookVisible) {
        // refresh 不隐藏: 重刷残留
        lookText = prev.lookText ?? null;
        lookVisible = true;
        lookDesc = prev.lookDesc ?? "";
      }
      if (!e.funcGroup) {
        funcGroupMissing = true;
      } else if (!transMode) {
        const funcs = e.funcGroup.map(
          (id) => tables
            ?.npcFunctionRow?.(id) ?? null);
        const isTask = funcs.some((s) =>
          s && s.funcType == 4
          && taskInfo?.[s.param1]
          && taskInfo[s.param1].taskState
            == s.param2);
        taskOnly = lv < 25 && isTask;
        const a = [];
        const pushTask = (s) => {
          const o = taskInfo?.[s.param1];
          if (!o || o.taskState != s.param2)
            return;
          const l = tables?.taskView?.(
            o.taskID, o.taskState) ?? null;
          if (!l && !tables?.taskView) {
            threwStage = "taskDisplay";
            return;
          }
          // taskView 缺行含 taskID 整表
          // 缺失 (旧抛错) 与 state 缺行
          // (旧 l 假值跳过) 本层合并
          // 计数显形, 不冒充区分
          if (!l) {
            threwStage = "taskDisplay";
            return;
          }
          a.push({ kind: "npcFunc",
            sName: l.npcName,
            funcType: 4, funcId: s.id,
            param1: s.param1,
            param2: s.param2 });
        };
        for (const s of funcs) {
          if (threwStage) break;
          if (!s) { skippedMissing++; continue; }
          if (taskOnly) {
            if (s.funcType == 4) pushTask(s);
            continue;
          }
          if (s.funcType == 1) {
            const p = tables?.shopNameRow?.(
              s.param1) ?? null;
            if (p) a.push({ kind: "npcFunc",
              sName: p.shopname,
              funcType: 1, funcId: s.id,
              param1: s.param1,
              param2: s.param2 });
            else skippedMissing++;
          } else if (s.funcType == 2) {
            const u = tables
              ?.funExhibitionRow?.(s.param1)
              ?? null;
            if (u) a.push({ kind: "npcFunc",
              sName: u.funName,
              funcType: 2, funcId: s.id,
              param1: s.param1,
              param2: s.param2 });
            else skippedMissing++;
          } else if (s.funcType == 3) {
            a.push({ kind: "npcFunc",
              sName: NPC_TRANSMIT_TEXT,
              funcType: 3, funcId: s.id,
              param1: s.param1,
              param2: s.param2 });
          } else if (s.funcType == 4) {
            pushTask(s);
          } else if (s.funcType == 5) {
            const c = tables
              ?.showActivityRow?.(s.param1)
              ?? null;
            if (c) {
              a.push({ kind: "npcFunc",
                sName: c.btnName,
                funcType: 5, funcId: s.id,
                param1: s.param1,
                param2: s.param2 });
              if (c.actIDArr?.[0] == 12)
                bonusQuery = { sys: 25,
                  msg: 1, actId: 12 };
            } else skippedMissing++;
          } else if (s.funcType == 6) {
            a.push({ kind: "npcFunc",
              sName: s.param1,
              funcType: 6, funcId: s.id,
              param1: s.param1,
              param2: s.param2 });
          } else skippedUnknown++;
        }
        if (!threwStage) {
          items = a;
          itemsResidual = false;
        }
      }
    }
    if (transMode) {
      const s = tables?.npcFunctionRow?.(
        transFuncId) ?? null;
      const ids = Array.isArray(s?.param1)
        ? s.param1 : [];
      for (const id of ids) {
        const row = tables?.npcTransRow?.(id)
          ?? null;
        if (!row) { transMissing++; continue; }
        if (lv < row.displayLevel
            || zsLevel < row.displayZsLevel
            || openDay < row.displayDay) {
          transFiltered++;
          continue;
        }
        if (row.random) randomMutate++;
        transItems.push({ kind: "npcTrans",
          sName: row.sName, transId: row.id,
          nLevel: row.nLevel ?? null,
          zsLevel: row.zsLevel ?? null,
          openDay: row.openDay ?? null,
          random: !!row.random });
      }
    }
  }
  const shownItems = transMode
    ? transItems : items;
  const effGrpCount = transMode
    ? 0 : items.length;
  const unassigned = effGrpCount
    + (npcName == null ? 1 : 0)
    + (descText == null && !descRemoved
        ? 1 : 0)
    + (descDetached ? 1 : 0);
  return {
    opened, npcId, recog, level: lv,
    npcName, descText, descRaw,
    descRemoved, descDetached,
    lookText, lookRaw, lookVisible,
    lookDesc, items, itemsResidual,
    transItems, transMode,
    listVisible: opened && !transMode
      && (!npcMissing && !funcGroupMissing
        && !threwStage || itemsResidual),
    transVisible: transMode
      || !opened,
    npcMissing, funcGroupMissing,
    taskOnly, threwStage,
    skippedMissing, skippedUnknown,
    transFiltered, transMissing,
    randomMutate, bonusQuery,
    shownCount: shownItems.length,
    effGrpCount,
    npcConfigMissing: tables
      ? !!(tables.npcConfigMissing) : true,
    unassigned,
  };
}

export function npcListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id
      ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    if (id === "list" && !data?.transMode)
      return (data?.items ?? []).map(
        (d) => ({ data: d,
          skinName: "NpcRendererSkin" }));
    if (id === "transList"
        && data?.transMode)
      return (data?.transItems ?? []).map(
        (d) => ({ data: d,
          skinName: "NpcLabelRendererSkin" }));
    return null;
  };
}

export function npcSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: npcName/
// descLabel (摘除态隐藏显形)/
// lookRewardLab + 双列表 mfLabel
// 下划线富文本; 最后按父链重算
// effectiveVisible。
export function applyNpcSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    funcItems: 0, transItems: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => !host
    ? null
    : list.items.find((i) => i.id === id
        && (i.path.startsWith(
              `${host.path}@`)
            || i.path.startsWith(
              `${host.path}/`))) ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const setLabel = (item, text,
      extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible };
  };
  need("dragDropUI");
  setLabel(need("npcName"), data.npcName);
  const desc = need("descLabel");
  setLabel(desc, data.descText,
    { raw: data.descRaw,
      detached: data.descDetached });
  if (desc && (data.descRemoved
      || data.descDetached))
    setVisible(desc, false);
  const look = need("lookRewardLab");
  setLabel(look, data.lookText,
    { raw: data.lookRaw,
      desc: data.lookDesc });
  setVisible(look, data.lookVisible);
  setVisible(need("list"), data.listVisible);
  setVisible(need("transList"),
    data.transVisible);
  const closeBtn = byId("btn_close");
  if (closeBtn) {
    closeBtn.runtimeData = {
      ...(closeBtn.runtimeData ?? {}),
      action: "close" };
  }
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    if (r.data.kind !== "npcFunc"
        && r.data.kind !== "npcTrans")
      continue;
    if (r.data.kind === "npcFunc")
      stats.funcItems++;
    else stats.transItems++;
    setVisible(r, true);
    // NpcItemRender: mfLabel 下划线
    // sName (undefined 拼字面照录)
    setLabel(childOf(r, "mfLabel"),
      String(r.data.sName),
      { richText: `<u>${r.data.sName}</u>`,
        funcType: r.data.funcType ?? null,
        transId: r.data.transId ?? null });
    const eff = childOf(r, "effGrp");
    if (eff) setVisible(eff, false);
    r.runtimeData = {
      ...(r.runtimeData ?? {}),
      sName: r.data.sName ?? null,
      kind: r.data.kind };
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentOf = (item) => {
    let p = item.path;
    while (true) {
      const idx = Math.max(
        p.lastIndexOf("/"),
        p.lastIndexOf("@"));
      if (idx <= 0) return null;
      p = p.slice(0, idx);
      const parent = byPath.get(p);
      if (parent && parent !== item)
        return parent;
    }
  };
  for (const item of list.items) {
    const parent = parentOf(item);
    item.effectiveVisible =
      (parent ? parent.effectiveVisible
        : true) && item.visible;
  }
  return stats;
}
