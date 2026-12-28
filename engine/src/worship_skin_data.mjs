// 膜拜面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第四十七步,
// 系统面板): 把旧 WorshipWin/WorshipItem
// 赋值规则喂给 WorshipWinSkin (912x646,
// item0-5 六个 WorshipItemSkin 282x270)
// 绘制清单。规则核旧 main.min.js 原文件
// WorshipWin (initUI/open/setPlayTitle/
// setRankListData/onClick/worShipResult)
// + WorshipItem (initData/dataChanged/
// updateTimes) + 语言串 + 真实配置:
// - initUI: dragDropUI.setParent +
//   setTitle(language_System53「膜拜」),
//   touchEnabled=false。open(args):
//   args[0] 真值才覆盖 _actID (默认 5,
//   重开无参残留上一 actID 怪癖, 本层
//   actID 入参即已解析值); 遍历 6 项
//   initData(sexjobArr[s], titleArr[s],
//   WorshipMainConfig[s+1]) —— sexjob
//   ["1","2","3","1001","1002","1003"],
//   标题图 kf_mb_dynz/dynf/dynd/dyvz/
//   dyvf/dyvd, 配置真实 6 行 (玛法战神/
//   魔君/天尊/战姬/魔灵/仙姬, background
//   Worship_1_0..3_1, Reward 不在本窗
//   赋值)。initData: imgTitle.source=
//   标题图, playName.text=config.name,
//   playEff 挂 MovieClip 播 background
//   特效 (本层不渲染特效, 计数显形)。
// - 单职业 (Main.gameMode==1): 仅
//   item0/item3 (战士男女) 显示并移位
//   x=135/445,y=150 (相对皮肤默认
//   2,5/2,280), 其余 visible=false 且
//   continue 跳过 initData (标题/名字
//   保持皮肤默认 kf_mb_dynd/「我的的 」
//   怪癖照录); setPlayTitle/
//   setRankListData 同样跳过非战士项。
//   gameMode 未知 (null) 按非单职业
//   六项全显并计数显形, 不编造。
// - setPlayTitle (26/65 post, type=
//   rtMoBaiRankList=4 才处理, 其它
//   type 整包忽略): 逐行按 sexjob
//   定下标 a = sexjob>1000 ?
//   3+(sexjob%1000-1) : sexjob-1
//   (sexjob 为字符串, 比较/取模走
//   数值强制; "1000" 不 >1000 落
//   a=999 越界, 旧 this["item999"]
//   undefined 赋 .data 抛错中断后续
//   行, 本层计数 invalidRank 并跳过
//   该行不中断, 差异标注); 同下标
//   后行覆盖前行。dataChanged:
//   playName.text=config.name+":"+
//   rank.name; otherInfo 真值才
//   RoleInnerModel.setOtherData 渲染
//   模型并清 playEff 特效 (模型四图
//   bg/cloth/arm/helmet 本层未接线
//   计数显形), 无 otherInfo 模型组
//   四图保持皮肤空 source、特效保留。
// - setRankListData (open 时 + 25/3·
//   25/4 post): getActivityInfo(actID)
//   .info.times>=0 才逐项 updateTimes:
//   count.text=language_Common_61
//   「次数:」+times (六项同值); info
//   缺失/times<0 时 count 不赋值保持
//   皮肤默认 "" (重开残留怪癖标注)。
// - 交互层不复刻: check 发 26/46 查
//   他人装备、worship 发 25/1
//   cWorship [config.id]、worShipResult
//   issure==0 时禁用该项按钮+播
//   Worship_select 特效+payResultMC、
//   open 发 26/65 膜拜榜 100 条 +
//   25/2 拉活动信息。跨服版
//   CrossServerWorshipWin (actID 36,
//   type=9, dataChanged 名字不带配置
//   前缀) 为另一窗, 本层不含。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。

import { resolveSource } from "./exml.mjs";

export const WORSHIP_TITLE = "膜拜";
// language_System53
export const WORSHIP_COUNT_PREFIX = "次数:";
// language_Common_61
export const WORSHIP_SEXJOB = [
  "1", "2", "3", "1001", "1002", "1003"];
export const WORSHIP_TITLE_SOURCES = [
  "kf_mb_dynz", "kf_mb_dynf", "kf_mb_dynd",
  "kf_mb_dyvz", "kf_mb_dyvf", "kf_mb_dyvd"];
export const WORSHIP_RANK_TYPE = 4;
// RankDetailType.rtMoBaiRankList
export const WORSHIP_DEFAULT_ACT_ID = 5;
// 皮肤默认 item 坐标 (WorshipWinSkin)
const SKIN_POS = [
  [2, 5], [289, 5], [576, 5],
  [2, 280], [289, 280], [576, 280]];

// 旧 setPlayTitle 下标公式原样
// (sexjob 字符串数值强制照录)
export function worshipIndexForSexjob(sexjob) {
  return sexjob > 1000
    ? 3 + (+sexjob % 1000 - 1)
    : sexjob - 1;
}

// tables: ConfigTables 形
// (worshipMainRow(id)->{id,name,
// background,Reward}|null,
// worshipConfMissing 区分缺表);
// activity: ActivityStore 形
// (getActivityInfo(id)); rankList:
// GlobalStore.rankList 形 {type,list}
// 或 null; actID 为 open 已解析值
// (假值回默认 5 同旧 args[0] 真值
// 才覆盖的首次打开口径);
// gameMode: Main.gameMode (1=单职业,
// null=未知)。
export function worshipSkinData({
  tables = null, activity = null,
  rankList = null, actID = null,
  gameMode = null,
} = {}) {
  const resolvedActID = actID
    ? actID : WORSHIP_DEFAULT_ACT_ID;
  const singleJob = gameMode === 1;
  const gameModeUnknown = gameMode == null;
  let missingConf = 0;
  let missingRow = 0;
  const items = [];
  for (let s = 0; s < 6; s++) {
    const warrior = s === 0 || s === 3;
    const visible = !singleJob || warrior;
    const initialized = visible;
    // 单职业非战士跳过 initData
    let row = null;
    if (initialized) {
      if (!tables?.worshipMainRow) {
        missingConf++;
      } else {
        row = tables.worshipMainRow(s + 1);
        if (!row) {
          if (tables.worshipConfMissing?.())
            missingConf++;
          else missingRow++;
        }
      }
    }
    items.push({
      index: s,
      sexjob: WORSHIP_SEXJOB[s],
      visible,
      initialized,
      // 单职业战士移位 (相对组坐标)
      x: singleJob && warrior
        ? (s === 0 ? 135 : 445) : SKIN_POS[s][0],
      y: singleJob && warrior
        ? 150 : SKIN_POS[s][1],
      titleSource: initialized
        ? WORSHIP_TITLE_SOURCES[s] : null,
      configId: row?.id ?? null,
      configName: row?.name ?? null,
      background: row?.background ?? null,
      // initData 先赋配置名, dataChanged
      // 后覆盖为 配置名:榜名
      playName: initialized && row
        ? row.name : null,
      rankName: null,
      hasOtherInfo: false,
      countText: null,
    });
  }
  // setPlayTitle: type 不符整包忽略
  let rankTypeIgnored = 0;
  let invalidRank = 0;
  let rankAssigned = 0;
  let rankSkippedSingleJob = 0;
  if (rankList) {
    if (rankList.type !== WORSHIP_RANK_TYPE) {
      rankTypeIgnored = 1;
    } else {
      for (const entry of rankList.list ?? []) {
        const a = worshipIndexForSexjob(
          entry?.sexjob);
        if (!Number.isInteger(a)
            || a < 0 || a > 5) {
          invalidRank++;
          continue;
        }
        if (singleJob
            && !(a === 0 || a === 3)) {
          rankSkippedSingleJob++;
          continue;
        }
        const item = items[a];
        item.rankName = entry.name ?? null;
        item.hasOtherInfo = !!entry.otherInfo;
        // 配置行缺失时旧 configData
        // undefined 读 .name 抛错, 本层
        // 名字未赋值计数 (见 unassigned)
        item.playName = item.configName != null
          ? `${item.configName}:${entry.name}`
          : null;
        rankAssigned++;
      }
    }
  }
  // setRankListData: times>=0 才赋值
  const info = activity?.getActivityInfo?.(
    resolvedActID) ?? null;
  const times = info?.info?.times ?? null;
  let countAssigned = 0;
  if (info?.info && times >= 0) {
    for (const item of items) {
      if (!item.initialized) continue;
      item.countText =
        WORSHIP_COUNT_PREFIX + times;
      countAssigned++;
    }
  }
  const visibleItems =
    items.filter((i) => i.initialized);
  // 未赋值显形: playEff 特效每初始化
  // 项 1 处 (有 otherInfo 时旧清特效
  // 改模型, 模型 1 处未接线), count
  // 未赋值项, playName 未赋值项
  const effectUnassigned = visibleItems
    .filter((i) => !i.hasOtherInfo).length;
  const modelUnassigned = visibleItems
    .filter((i) => i.hasOtherInfo).length;
  const countUnassigned = visibleItems
    .filter((i) => i.countText == null).length;
  const nameUnassigned = visibleItems
    .filter((i) => i.playName == null).length;
  const unassigned = effectUnassigned
    + modelUnassigned + countUnassigned
    + nameUnassigned;
  return {
    title: WORSHIP_TITLE,
    actID: resolvedActID,
    singleJob,
    gameModeUnknown: gameModeUnknown ? 1 : 0,
    items,
    times,
    countAssigned,
    rankAssigned,
    rankTypeIgnored,
    invalidRank,
    rankSkippedSingleJob,
    missingConf,
    missingRow,
    effectUnassigned,
    modelUnassigned,
    countUnassigned,
    nameUnassigned,
    unassigned,
  };
}

// 皮肤无 List/TabBar, 无展开项
export function worshipListItemsFor() {
  return () => null;
}

export function worshipSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改
// label/image/visible/rect 并加
// runtimeData 标注), 最后按父链
// 重算 effectiveVisible。
export function applyWorshipSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    actID: data.actID,
    singleJob: data.singleJob,
    visibleItems: data.items
      .filter((i) => i.visible).length,
    rankAssigned: data.rankAssigned ?? 0,
    countAssigned: data.countAssigned ?? 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    missingConf: data.missingConf ?? 0,
    missingRow: data.missingRow ?? 0,
    invalidRank: data.invalidRank ?? 0,
    rankTypeIgnored:
      data.rankTypeIgnored ?? 0,
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => !host ? null
    : list.items.find(
        (i) => i.id === id
          && (i.path.startsWith(`${host.path}@`)
            || i.path.startsWith(
              `${host.path}/`))) ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible,
                      extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved =
        resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "")
        stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source, resolved: null,
        missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}), source };
  };
  // 标题 dragDropUI.setTitle
  const frame = need("dragDropUI");
  if (frame) {
    frame.runtimeData = {
      ...(frame.runtimeData ?? {}),
      title: data.title };
    const txtName = childOf(frame, "txt_name");
    if (!txtName)
      stats.hostMissing.push(
        "dragDropUI/txt_name");
    else setLabel(txtName, data.title);
  }
  for (const d of data.items) {
    const host = need(`item${d.index}`);
    if (!host) continue;
    setVisible(host, d.visible, {
      sexjob: d.sexjob,
      configId: d.configId,
      initialized: d.initialized,
      x: d.x, y: d.y });
    if (data.singleJob && d.visible) {
      // 移位增量 (皮肤默认 -> 单职业位),
      // 宿主与展开子节点同移
      const dx = d.x - SKIN_POS[d.index][0];
      const dy = d.y - SKIN_POS[d.index][1];
      for (const item of list.items) {
        if ((item === host
            || item.path.startsWith(
              `${host.path}@`)
            || item.path.startsWith(
              `${host.path}/`))
            && item.rect)
          item.rect = { ...item.rect,
            x: item.rect.x + dx,
            y: item.rect.y + dy };
      }
    }
    if (!d.initialized) continue;
    setImage(childOf(host, "imgTitle"),
      d.titleSource);
    setLabel(childOf(host, "playName"),
      d.playName, { rankName: d.rankName });
    setLabel(childOf(host, "count"),
      d.countText);
    const playEff = childOf(host, "playEff");
    if (playEff)
      playEff.runtimeData = {
        ...(playEff.runtimeData ?? {}),
        background: d.background,
        hasOtherInfo: d.hasOtherInfo,
        unassignedEffect: !d.hasOtherInfo,
        unassignedModel: d.hasOtherInfo };
  }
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
      if (parent && parent !== item)
        return parent;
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
