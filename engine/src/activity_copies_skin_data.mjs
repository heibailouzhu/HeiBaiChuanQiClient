// 活动入口 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写
// 第四十六步, 系统面板): 把
// ActivityStore (sys25
// getActivityInfo) + 活动配置
// (ActivityAscriptionConf 页签 /
// Activities 三表 / Activity<type>
// Config 详情 / ActivityNotice-
// Config[1] 通知 / StdItems /
// NumericalIcon) + 自己开放条件
// 输入按旧 view 赋值规则喂给
// ActivityCopiesWinSkin
// (908x646 单窗; tabList 项
// ActivityTabSkin 261x81,
// rewardsList 项 ItemBaseSkin)。
// 同目录 Item1/Item2 为别处
// 活动卡片渲染器 (uiType1/2,
// 本窗不引用), Material/
// DefendTask 为材料/驻守子窗,
// Tips 为活动提示弹窗, 均不在
// 本窗。规则核旧 main.min.js
// 原文件 ActivityCopiesWin
// (initUI/open/setTabArr/
// tabSort/updateCurInfo/
// setOpenIndex/onClick/
// Npctransfer/close) /
// ActivityTabView (dataChanged/
// getStateTxtByType) /
// ActivityCopiesMgr.getFbTab /
// TQkyOx (getActivitConf/
// getActivityConfig 整表回退/
// getActivityConfigById/
// getActivityInfo/getAppraisal-
// Red/enterActivity) /
// mAYZL.isCheckOpen/isCheckClose
// / ItemBase.dataChanged /
// RedDotControl.setRedImg /
// hETx.qYVI·generateTextFlow1 /
// CrmPU 语言串:
// - initUI: dragDropUI.setParent
//   + setTitle(language_System87
//   「活动」), tabScroller 竖滚
//   条 autoVisibility/visible
//   均 false, rewardsList.
//   itemRenderer=ItemBase,
//   tabList.itemRenderer=
//   ActivityTabView + 数据源。
//   皮肤 tab (TabBar, x907
//   visible=false) 旧从不赋值
//   (close 只置空引用) 照录。
// - 页签拼装 getFbTab: 遍历
//   ActivityAscriptionConf,
//   closelimit 真值且
//   isCheckClose(closelimit)
//   的行剔除 (任一条件达标即
//   关: level/openDay/zsLevel/
//   vip/office >= 门槛; 无玩家
//   恒 false 不剔)。setTabArr
//   复制后 tabSort: 两行都有
//   getActivityInfo 时 sortact
//   降序 (!), 只有一行有时
//   有的在前, 都没有时 sortact
//   升序; 相等返回 undefined
//   (稳定排序保持原序)。
// - open(...args): 数组参数
//   逐层剥开, _curIndex 先复位
//   0, args[0] 真值才写
//   openActID (无参重开残留
//   上次 openActID 怪癖, 本层
//   入参透出), 订阅 25/3·4·5
//   updateCurInfo (重拼页签+
//   按当前 selectedIndex 下标
//   重读详情, 重排后下标不变
//   可能换活动怪癖照录),
//   getFbTab+setTabArr 后在
//   列表中找 activityid ==
//   openActID 定 _curIndex
//   (找不到保持 0), _curIndex
//   >6 时 tabScroller 滚到底
//   (本层 scrollBottom 标注),
//   tabList.selectedIndex=
//   _curIndex 后 setOpenIndex。
//   本层 selectedIndex 入参
//   缺省按 open 规则派生,
//   显式给则模拟点选/
//   updateCurInfo 下标。
// - 页签项 dataChanged: 先
//   actName 色 0xf0c896 /
//   actState 色 0x28ee01,
//   actName=name,
//   actIconImg.source=source;
//   e=getActivityConfigById
//   (整表回退), i=getActivity-
//   Info: i 真值 -> openImg 隐/
//   onGoingImg 显; 否则 e &&
//   e.openParam 时 isCheckOpen
//   (level/openDay/zsLevel/vip/
//   office/smLevel 神魔总级/
//   ngLevel 经脉, 全达标才开;
//   openParam 里小写 openday
//   旧不认照录) 真 -> 双色
//   0xf0c896/双图隐, 假 ->
//   双色 0x807b73/openImg 显/
//   onGoingImg 隐 (该分支传
//   data.activityids 笔误,
//   第二参旧函数不用, 无影响
//   照录); i 假且 e 无
//   openParam (含 e 缺行) ->
//   状态文案与双图都不赋值
//   (新渲染器皮肤默认双图
//   皆显/文案「活动进行中」,
//   复用残留怪癖, 本层
//   stateUnassigned 计数不
//   冒充)。actState 文案
//   getStateTxtByType(timeType):
//   1=actdesc (缺则空);
//   2=info.info.times 真值
//   「剩余%s次」否则「剩余0次」
//   (times=0 同此); 3=redDot
//   真「活动进行中」, 否则查
//   ActivityNoticeConfig[1]
//   [activityid]: TimeDetail
//   且 isCheckOpen(isOpenNeed)
//   才算, 只看 StartTime
//   日段为 0 的项 (a 取最后
//   一项时刻/r 取第一项),
//   服务器时刻 (本地时分)
//   早于某项 -> 「今日 时刻」,
//   否则「明日 首项时刻」
//   (无日段 0 项则「明日 」
//   带尾空格照录), 通知缺行/
//   未开放 -> 空串; 4=redDot
//   真「活动进行中」否则
//   actdesc; 其余 timeType
//   空串。选中项皮肤 down 态
//   act_tab4 显 (visible.up=
//   false), 本层按 selected
//   赋值。
// - 页签红点: redPoint 先隐;
//   s=getActivitConf, a=
//   Activity<s.ActivityType>
//   Config 整表, 两者真才算
//   (e=getActivityConfigById
//   缺行而 a 存在时旧解引用
//   e.Id 抛错, 本层计数不
//   冒充): e.Id==0 遍历 a
//   非 0 行, e.Id==19 遍历 a
//   非 19 行, 首个 buttoncolor
//   真且该行活动 redDot 真
//   -> 显+setRedImg(button-
//   color); e.Id==3 (水晶鉴定)
//   buttoncolor 真且
//   getAppraisalRed(3) (查
//   AppraisalMainConfig 与
//   背包/货币持有, 本层未接
//   线 appraisalRedFor 注入,
//   缺省计数显形); 其余
//   e.buttoncolor 真且 i.
//   redDot 真 -> 显+setRedImg。
//   setRedImg: 1=common_
//   hongdian/2=common_
//   chengdian, 其余值不换图
//   (皮肤默认红点照录计数)。
//   真实页签 activityid
//   5/7/8/11/9/4/12/14/35/70
//   无 0/19/3, 三特殊分支
//   现行配置不触发照录。
// - 详情 setOpenIndex: 取
//   selectedIndex 行, e=
//   getActivityConfigById
//   真才整段赋值 (缺行旧
//   什么都不动残留怪癖,
//   本层 detailMissing 计数):
//   rewardsList 数据源=
//   e.rewards, enterBtn.
//   visible=!!e.rewardBtn 且
//   label=rewardBtn||"",
//   ruleTips.visible=!!e.
//   ruleID 且 ruleId=e.ruleID,
//   actTitle/actTime/actDesc
//   textFlow=qYVI(Ntipstext_
//   1/2/3) (字段缺失旧传
//   undefined 得空流, 本层
//   计数), actPath: Ntips-
//   text_4 真 textFlow=
//   generateTextFlow1 (含 E
//   事件段, 点击 Npctransfer
//   寻路属交互层), 假 text=""。
// - 奖励格 ItemBase: data
//   {id,type,count}: type==0
//   查 StdItems[id] 真才赋
//   itemBg=quality_<show-
//   Quality>/itemIcon=icon/
//   itemCount=count>1 ?
//   overLength(count) : ""/
//   imgNuBg=iseffect ?
//   yan_<iseffect> 显 : "" 隐,
//   itemEff 播 eff_zb 特效
//   (计数不渲染); 缺行旧
//   什么都不赋 (皮肤默认
//   quality_1/11000/30 残留
//   照录计数)。type!=0 查
//   NumericalIcon[type] 真才
//   赋 quality_0/icon/数量,
//   缺行不赋值。bestEquip/
//   starLabel dataChanged 先
//   隐恒隐, compareImg 旧
//   不碰 (皮肤默认隐)。
// 交互层不复刻: 页签点选
// (ITEM_TAP)、enterBtn 点击
// enterActivity(_actID)+关窗、
// actPath 链接寻路、ruleTips
// 开规则窗、奖励格悬停 tips、
// 滚动。enterActivity 按
// 详情 openView/openFun 分流
// 属交互层。本层纯逻辑:
// 配置/资源不入仓, 缺行/
// 未到达/未接线计数显形。
import { resolveSource }
  from "./exml.mjs";
import { mailCountText }
  from "./mail_skin_data.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";
import { taskRichSegments }
  from "./task_skin_data.mjs";

export const ACTIVITY_COPIES_TEXT = {
  title: "活动", // language_System87
  ongoing: "活动进行中", // Common_172
  today: "今日", // Common_173
  tomorrow: "明日", // Common_174
  remainTimes: "剩余%s次", // Common_64
  remainZero: "剩余0次", // 硬编码
};
export const ACTIVITY_COPIES_COLORS = {
  name: 15779990, // 0xf0c896
  state: 2682369, // 0x28ee01
  locked: 8420211, // 0x807b73
};
export const ACTIVITY_COPIES_RED_SOURCES = {
  1: "common_hongdian",
  2: "common_chengdian",
};

// 开放/关闭条件判定 (旧
// isCheckOpen/isCheckClose):
// player 字段 null=未接线,
// 返回 null 表示无法判定
// (调用方计数); player 本身
// null 同未接线 (旧无玩家
// isCheckOpen=false /
// isCheckClose=false, 切片
// 未登录不冒充已判定)。
const OPEN_FIELDS = [
  ["level", "level"],
  ["openDay", "openDay"],
  ["zsLevel", "circle"],
  ["vip", "vip"],
  ["office", "office"],
  ["smLevel", "ghostLevel"],
  ["ngLevel", "meridian"],
];
export function activityCopiesCheckOpen(
    cond, player) {
  if (!player) return null;
  if (!cond) return true;
  let unknown = false;
  for (const [key, field] of OPEN_FIELDS) {
    if (!cond[key]) continue;
    const v = player[field];
    if (v == null) { unknown = true; continue; }
    if (v < cond[key]) return false;
  }
  return unknown ? null : true;
}
export function activityCopiesCheckClose(
    cond, player) {
  if (!player || !cond) return player
    ? false : null;
  let unknown = false;
  for (const [key, field] of OPEN_FIELDS) {
    if (key === "smLevel" || key === "ngLevel")
      continue; // isCheckClose 无此两项
    if (!cond[key]) continue;
    const v = player[field];
    if (v == null) { unknown = true; continue; }
    if (v >= cond[key]) return true;
  }
  return unknown ? null : false;
}

// 旧 tabSort 原样 (相等返回
// undefined); infoFor(id)
// -> getActivityInfo 形|null。
export function activityCopiesTabSort(
    infoFor) {
  return (e, i) => {
    const n = infoFor(e.activityid);
    const s = infoFor(i.activityid);
    if (n && s) {
      if (e.sortact > i.sortact) return -1;
      if (e.sortact < i.sortact) return 1;
    } else {
      if (n || s) return n && !s ? -1 : 1;
      if (e.sortact < i.sortact) return -1;
      if (e.sortact > i.sortact) return 1;
    }
    return undefined;
  };
}

// 奖励格派生 (旧 ItemBase.
// dataChanged {id,type,count}
// 分支): 缺行 bg/icon/count
// 为 null 表示旧不赋值。
function rewardSlotFor(reward, tables, index) {
  const base = {
    kind: "activityReward", index,
    id: reward?.id ?? null,
    type: reward?.type ?? null,
    count: reward?.count ?? null,
    bgSource: null, iconSource: null,
    countText: null,
    imgNuSource: null, imgNuVisible: false,
    bestVisible: false, starVisible: false,
    missingConf: false, itemEff: false,
  };
  if (!reward) {
    return { ...base, missingConf: true };
  }
  const countText = reward.count > 1
    ? mailCountText(reward.count) : "";
  if (reward.type === 0) {
    const conf = tables?.itemView?.(reward.id)
      ?? null;
    if (!conf)
      return { ...base, missingConf: true };
    return { ...base,
      bgSource: `quality_${conf.quality ?? 0}`,
      iconSource: conf.icon != null
        ? String(conf.icon) : "",
      countText,
      imgNuSource: conf.iseffect
        ? `yan_${conf.iseffect}` : "",
      imgNuVisible: !!conf.iseffect,
      itemEff: !!conf.itemEff };
  }
  const row = tables?.numericalIcon?.(
    reward.type) ?? null;
  if (!row)
    return { ...base, missingConf: true };
  return { ...base, bgSource: "quality_0",
    iconSource: row.icon != null
      ? String(row.icon) : "",
    countText };
}

// activity: ActivityStore 形
// (getActivityInfo); tables:
// ConfigTables 形 (activity-
// CopiesTabs/activityConf/
// activityConfigById/activity-
// DetailRow/activityDetailTable/
// activityNoticeRow/itemView/
// numericalIcon); player 自己
// 开放条件输入 {level,circle,
// openDay,vip,office,ghost-
// Level,meridian} (字段 null
// 未接线计数); serverTimeMs
// 服务器时刻 (type3 今日/
// 明日, null 未接线计数);
// openActID 旧 open 入参
// (0 无); selectedIndex 显式
// 选中下标 (null 按 open
// 规则派生); appraisalRedFor
// (id)->bool 水晶鉴定红点
// (null 未接线计数)。
export function activityCopiesSkinData({
  activity = null, tables = null,
  player = null, serverTimeMs = null,
  openActID = 0, selectedIndex = null,
  appraisalRedFor = null,
} = {}) {
  const infoFor = (id) =>
    activity?.getActivityInfo?.(id) ?? null;
  let playerUnknown = 0;
  let serverTimeUnknown = 0;
  let confMissing = 0;
  let detailMissingTabs = 0;
  let stateUnassigned = 0;
  let appraisalUnknown = 0;
  let redColorUnknown = 0;

  const tabRows = tables?.activityCopiesTabs?.()
    ?? null;
  const tabsMissing = tabRows ? 0 : 1;
  // getFbTab: closelimit 达标剔除
  const kept = [];
  for (const row of tabRows ?? []) {
    if (row.closelimit) {
      const closed = activityCopiesCheckClose(
        row.closelimit, player);
      if (closed === null) playerUnknown++;
      else if (closed) continue;
    }
    kept.push(row);
  }
  kept.sort(activityCopiesTabSort(infoFor));

  // open 选中派生
  let curIndex = 0;
  if (selectedIndex != null)
    curIndex = selectedIndex;
  else if (openActID) {
    const at = kept.findIndex(
      (r) => r.activityid == openActID);
    if (at >= 0) curIndex = at;
  }
  const scrollBottom = selectedIndex == null
    && !!openActID && curIndex > 6;

  const stateTextFor = (row, info) => {
    const type = row.timeType;
    if (type === 1) return row.actdesc || "";
    if (type === 2)
      return info?.info?.times
        ? ACTIVITY_COPIES_TEXT.remainTimes
            .replace("%s", `${info.info.times}`)
        : ACTIVITY_COPIES_TEXT.remainZero;
    if (type === 3) {
      if (info?.redDot)
        return ACTIVITY_COPIES_TEXT.ongoing;
      const notice = tables?.activityNoticeRow?.(
        row.activityid) ?? null;
      if (!notice?.TimeDetail) return "";
      const open = activityCopiesCheckOpen(
        notice.isOpenNeed, player);
      if (open === null) {
        playerUnknown++;
        return "";
      }
      if (!open) return "";
      if (serverTimeMs == null) {
        serverTimeUnknown++;
        return "";
      }
      let a = "", r = "", future = false;
      const now = new Date(serverTimeMs);
      const g = now.getHours();
      const d = now.getMinutes();
      for (const item of notice.TimeDetail) {
        const u = String(item.StartTime ?? "")
          .split("-");
        if (0 == u[0]) {
          a = u[1];
          if (r === "") r = u[1];
          const m = String(u[1] ?? "")
            .split(":");
          if (m.length) {
            if (g < +m[0]
                || (g === +m[0] && d < +m[1])) {
              future = true;
              break;
            }
          }
        }
      }
      return future
        ? `${ACTIVITY_COPIES_TEXT.today} ${a}`
        : `${ACTIVITY_COPIES_TEXT.tomorrow} ${r}`;
    }
    if (type === 4)
      return info?.redDot
        ? ACTIVITY_COPIES_TEXT.ongoing
        : row.actdesc || "";
    return "";
  };

  const tabs = kept.map((row, index) => {
    const info = infoFor(row.activityid);
    const conf = tables?.activityConf?.(
      row.activityid) ?? null;
    const detail = tables?.activityConfigById?.(
      row.activityid) ?? null;
    if (!conf) confMissing++;
    let stateKind, stateText = null;
    let nameColor = ACTIVITY_COPIES_COLORS.name;
    let stateColor = ACTIVITY_COPIES_COLORS.state;
    let openImgVisible = null;
    let onGoingImgVisible = null;
    if (info) {
      stateKind = "ongoing";
      openImgVisible = false;
      onGoingImgVisible = true;
      stateText = stateTextFor(row, info);
    } else if (detail?.openParam) {
      const open = activityCopiesCheckOpen(
        detail.openParam, player);
      if (open === null) {
        playerUnknown++;
        stateKind = "unknown";
        stateText = stateTextFor(row, info);
      } else if (open) {
        stateKind = "open";
        stateColor = ACTIVITY_COPIES_COLORS.name;
        openImgVisible = false;
        onGoingImgVisible = false;
        stateText = stateTextFor(row, info);
      } else {
        stateKind = "locked";
        nameColor = ACTIVITY_COPIES_COLORS.locked;
        stateColor = ACTIVITY_COPIES_COLORS.locked;
        openImgVisible = true;
        onGoingImgVisible = false;
        stateText = stateTextFor(row, info);
      }
    } else {
      stateKind = "unassigned";
      stateUnassigned++;
    }
    // 红点
    let redVisible = false;
    let redColor = null;
    let redSourceId = null;
    const table = conf
      ? tables?.activityDetailTable?.(
          conf.ActivityType) ?? null
      : null;
    if (conf && table) {
      if (!detail) detailMissingTabs++;
      else if (detail.Id === 0
          || detail.Id === 19) {
        for (const o of Object.values(table)) {
          if (!o || typeof o !== "object")
            continue;
          if (o.Id === detail.Id) continue;
          const oi = infoFor(o.Id);
          if (o.buttoncolor && oi?.redDot) {
            redVisible = true;
            redColor = o.buttoncolor;
            redSourceId = o.Id;
            break;
          }
        }
      } else if (detail.Id === 3) {
        if (detail.buttoncolor) {
          if (!appraisalRedFor)
            appraisalUnknown++;
          else if (appraisalRedFor(3)) {
            redVisible = true;
            redColor = detail.buttoncolor;
            redSourceId = 3;
          }
        }
      } else if (detail.buttoncolor
          && info?.redDot) {
        redVisible = true;
        redColor = detail.buttoncolor;
        redSourceId = row.activityid;
      }
    }
    const redSource = redVisible
      ? ACTIVITY_COPIES_RED_SOURCES[redColor]
        ?? null
      : null;
    if (redVisible && !redSource)
      redColorUnknown++;
    return {
      kind: "activityTab", index,
      activityid: row.activityid,
      name: row.name ?? "",
      source: row.source ?? null,
      sortact: row.sortact ?? null,
      timeType: row.timeType ?? null,
      actdesc: row.actdesc ?? null,
      selected: index === curIndex,
      stateKind, stateText,
      nameColor, stateColor,
      openImgVisible, onGoingImgVisible,
      redVisible, redColor, redSource,
      redSourceId,
      detailId: detail?.Id ?? null,
      confMissing: !conf,
    };
  });

  // 详情 (setOpenIndex)
  const selected = tabs[curIndex] ?? null;
  const detailRow = selected
    ? tables?.activityConfigById?.(
        selected.activityid) ?? null
    : null;
  const detailMissing = detailRow ? 0 : 1;
  let detail = null;
  let rewardMissing = 0;
  let itemEffCount = 0;
  let detailFieldMissing = 0;
  if (detailRow) {
    const richFor = (raw) => {
      if (raw == null) detailFieldMissing++;
      return ruleRichSegments(raw ?? "");
    };
    const title = richFor(detailRow.Ntipstext_1);
    const time = richFor(detailRow.Ntipstext_2);
    const desc = richFor(detailRow.Ntipstext_3);
    const path = detailRow.Ntipstext_4
      ? taskRichSegments(detailRow.Ntipstext_4)
      : { text: "", segments: [] };
    const rewardsRaw = Array.isArray(
      detailRow.rewards) ? detailRow.rewards
      : null;
    if (!rewardsRaw) detailFieldMissing++;
    const rewards = (rewardsRaw ?? []).map(
      (r, i) => rewardSlotFor(r, tables, i));
    rewardMissing = rewards.filter(
      (r) => r.missingConf).length;
    itemEffCount = rewards.filter(
      (r) => r.itemEff).length;
    detail = {
      activityid: selected.activityid,
      detailId: detailRow.Id ?? null,
      enterVisible: !!detailRow.rewardBtn,
      enterLabel: detailRow.rewardBtn || "",
      ruleVisible: !!detailRow.ruleID,
      ruleId: detailRow.ruleID ?? null,
      titleText: title.text,
      titleSegments: title.segments,
      timeText: time.text,
      timeSegments: time.segments,
      descText: desc.text,
      descSegments: desc.segments,
      pathText: path.text,
      pathSegments: path.segments,
      rewards,
    };
  }

  const unassigned = tabsMissing
    + playerUnknown + serverTimeUnknown
    + confMissing + detailMissingTabs
    + stateUnassigned + appraisalUnknown
    + redColorUnknown + detailMissing
    + detailFieldMissing + rewardMissing
    + itemEffCount;
  return {
    title: ACTIVITY_COPIES_TEXT.title,
    tabs, tabCount: tabs.length,
    curIndex, openActID: openActID || 0,
    scrollBottom,
    selectedActivityId:
      selected?.activityid ?? null,
    detail, detailMissing,
    tabsMissing, playerUnknown,
    serverTimeUnknown, confMissing,
    detailMissingTabs, stateUnassigned,
    appraisalUnknown, redColorUnknown,
    detailFieldMissing, rewardMissing,
    itemEffCount, unassigned,
  };
}

// tabList (ActivityTabSkin) +
// rewardsList (ItemBaseSkin)
// 展开; 项皮肤 EXML
// itemRendererSkinName 内定,
// 显式给防渲染器类无 skinName
// (ActivityTabView 无 skinName,
// 靠 List itemRendererSkinName)。
export function activityCopiesListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    if (id === "tabList")
      return (data?.tabs ?? []).map((d) => ({
        data: d, skinName: "ActivityTabSkin" }));
    if (id === "rewardsList")
      return (data?.detail?.rewards ?? [])
        .map((d) => ({
          data: d, skinName: "ItemBaseSkin" }));
    return null;
  };
}

export function activityCopiesSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改
// label/image/visible 并加
// runtimeData 标注), 最后按
// 父链重算 effectiveVisible。
export function applyActivityCopiesSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    tabItems: 0, rewardItems: 0,
    curIndex: data.curIndex,
    selectedActivityId:
      data.selectedActivityId,
    redTabs: data.tabs.filter(
      (t) => t.redVisible).length,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    tabsMissing: data.tabsMissing ?? 0,
    playerUnknown: data.playerUnknown ?? 0,
    confMissing: data.confMissing ?? 0,
    stateUnassigned:
      data.stateUnassigned ?? 0,
    detailMissing: data.detailMissing ?? 0,
    rewardMissing: data.rewardMissing ?? 0,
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
      item.label = { ...item.label, text,
        ...(extra.textColor != null
          ? { textColor: extra.textColor }
          : {}) };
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
  // 皮肤 tab TabBar 旧不赋值恒隐
  setVisible(need("tab"), false,
    { unassignedVisible: true });
  need("tabList");
  need("rewardsList");
  need("tabScroller");

  // 详情赋值 (detail 缺行旧不动)
  const d = data.detail;
  if (d) {
    setLabel(need("actTitle"), d.titleText,
      { segments: d.titleSegments });
    setLabel(need("actTime"), d.timeText,
      { segments: d.timeSegments });
    setLabel(need("actDesc"), d.descText,
      { segments: d.descSegments });
    setLabel(need("actPath"), d.pathText,
      { segments: d.pathSegments });
    const enter = need("enterBtn");
    if (enter) {
      enter.button = {
        ...(enter.button ?? {}),
        label: d.enterLabel };
      setVisible(enter, d.enterVisible,
        { label: d.enterLabel,
          activityid: d.activityid });
      const display = childOf(
        enter, "labelDisplay");
      if (display)
        setLabel(display, d.enterLabel);
    }
    const rule = need("ruleTips");
    if (rule)
      setVisible(rule, d.ruleVisible,
        { ruleId: d.ruleId });
  } else {
    for (const id of ["actTitle", "actTime",
        "actDesc", "actPath", "enterBtn",
        "ruleTips"]) need(id);
  }

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const item = r.data;
    if (item.kind === "activityTab") {
      stats.tabItems++;
      setVisible(r, true, {
        activityid: item.activityid,
        selected: item.selected,
        stateKind: item.stateKind });
      setLabel(childOf(r, "actName"), item.name,
        { textColor: item.nameColor });
      setLabel(childOf(r, "actState"),
        item.stateText,
        { textColor: item.stateColor,
          stateKind: item.stateKind });
      setImage(childOf(r, "actIconImg"),
        item.source);
      setVisible(childOf(r, "openImg"),
        item.openImgVisible);
      setVisible(childOf(r, "onGoingImg"),
        item.onGoingImgVisible);
      // 选中 down 态 act_tab4 显
      const selBg = list.items.find(
        (i) => i.path.startsWith(`${r.path}@`)
          && i.image?.source === "act_tab4")
        ?? null;
      if (selBg)
        setVisible(selBg, item.selected);
      const red = childOf(r, "redPoint");
      if (red) {
        setVisible(red, item.redVisible, {
          redColor: item.redColor,
          redSourceId: item.redSourceId });
        if (item.redVisible && item.redSource)
          setImage(childOf(red, "img"),
            item.redSource);
      }
    } else if (item.kind === "activityReward") {
      stats.rewardItems++;
      setVisible(r, true, {
        id: item.id, type: item.type,
        count: item.count,
        missingConf: item.missingConf });
      setImage(childOf(r, "itemBg"),
        item.bgSource);
      setImage(childOf(r, "itemIcon"),
        item.iconSource);
      setLabel(childOf(r, "itemCount"),
        item.countText);
      setImage(childOf(r, "imgNuBg"),
        item.imgNuSource);
      setVisible(childOf(r, "imgNuBg"),
        item.imgNuVisible);
      setVisible(childOf(r, "bestEquip"),
        item.bestVisible);
      setVisible(childOf(r, "starLabel"),
        item.starVisible);
      setVisible(childOf(r, "compareImg"),
        false);
    }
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
