// 副本 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写
// 第四十五步, 系统面板): 把
// FubenStore (sys20 fubenID/
// timeRemaining 截止时刻/波次)
// + ActivityStore (sys25
// currentActId/排行/我的排名/
// nextAward/竞技·阵营·世界
// Boss 截止时刻/塔怪数/逃脱
// 名单) + 活动配置三表与详情表
// 按旧 view 赋值规则喂给
// FubenSkin (288x444, 6994B
// 单窗无子视图; 同目录
// FubenRank*/FubenScore* 为
// FuBenRankView 等排行弹窗
// 皮肤, 不在本窗)。规则核旧
// main.min.js 原文件 FuBenView
// (initUI/open/updateActId/
// updateFbTime/updateJingJiTime/
// updateWorldBossTime/
// updateZhenYingTime/zhenYingTime/
// updateTime/updatefbData/
// updateRank/updateRank2/
// updateMyRank/refreshMyRank/
// refreshMyRank2/updateBox/
// updateBoxSorce/updateEscape/
// updateEscapeState/
// updateShabakRank/
// updateShaBakMyRank/
// updateShaBakBoxSorce/onClick/
// lockTarget/onClickPK/mouseMove/
// close) / TQkyOx (getActivitConf
// 三表序、getActivityConfig
// 整表回退、getActivityInfo、
// post_RankData/MyRankData/
// NextAwardIndex/jingjiTime/
// zhenyingTime/worldBossTime/
// shaBakNextArard 形状) /
// ISYR 类型枚举 / DateUtils
// getFormatBySecond TIME_FORMAT_10
// (=format_10: 分+秒不补零) /
// CrmPU 语言串:
// - initUI: 手机版 left0/top40,
//   否则 right10/top180 (本层
//   isPhone 入参透出锚点),
//   touchEnabled=false/
//   touchChildren=true。
// - open: rankGroup/timeGrp/
//   crossSeverBossLab 隐藏,
//   rankGrp0-3 touchEnabled=false,
//   lbDcty/lbDctyImg 隐藏, 然后
//   updateActId。boxGroup/
//   escapeGroup/fbLabel 文案/
//   wave·monster 组 open 不复位
//   (视图复用跨分支残留怪癖,
//   本层按新开窗皮肤默认快照
//   并标 staleQuirk)。cross-
//   SeverBossLab 全文件仅 open
//   隐藏一处, 永不显示照录;
//   boxBg 旧从不引用。
// - updateActId 分支 (current-
//   ActId 真值时先 getActivitConf,
//   缺行旧解引用 ActivityType
//   抛错中断 (后续 !i 判断不可
//   达), 本层 confMissing 计数
//   按 none 呈现不冒充):
//   排行型 (PActivity3/NightVoma/
//   CrossServerChaos/CrossServer-
//   NightVoma/CrossServerShabak):
//   fbLabel1/2/3=积分排行/查看
//   排名/我的积分, rankGroup 显,
//   campGrp 隐, updateRank([])
//   先清四行, 竞技+阵营双倒计时。
//   Boss 型 (Inspire/CrossServer-
//   Boss/WorldBoss): 同三标签,
//   rankGroup 显, campGrp 隐,
//   boxGroup 隐, updateRank([]),
//   竞技倒计时后世界 Boss 倒计
//   时 (后者 e>0 时覆盖 curCD-
//   Time 同 actTime); Cross-
//   ServerBoss 四行可点锁定/
//   双击 PK (交互层, 本层只标
//   rankTouch)。Inspire 另开
//   InspireView 属交互层。
//   Tower: 只订阅塔怪数, 到达
//   后 mapID174 时 camp/time/act
//   全隐, 否则 time/act 显、
//   camp 隐、actTime=已击败：
//   min(怪数,10)/10、lbDcty+
//   lbDctyImg 显 (文案皮肤静态
//   「地图中央NPC可前往下一层」
//   旧不赋值); 未到达保持 open
//   态 (time 隐) 计数。
//   EscapeFromTrial: canEscape-
//   Num=Activity26Config[actId].
//   Standardscore (缺行旧抛错
//   计数), enterFb 灰滤镜,
//   三标签, rankGroup 显,
//   camp/box 隐, escapeGroup 显,
//   updateRank2([]), 逃脱人数
//   富文本, 竞技倒计时。
//   PActivity/Material: rankGroup
//   隐, campGrp 隐, 副本倒计时
//   +波次 (sys20)。
//   其余类型: 什么都不赋值
//   (open 态) 照录。
//   currentActId 假且跨服标记
//   (ubnV.ihUJ, 切片未接线传
//   false 计数) 且 getActivity-
//   Info(26).redDot: 沙巴克分支
//   三标签 (第三为硬编码「我的
//   行会积分」), updateRank([]),
//   但 rankGroup 不置显——只在
//   沙巴克排行非空/我的排名
//   分数>0 到达时才显 (怪癖
//   照录), camp/box 不动皮肤
//   默认 (box 在 rankGroup 内)。
// - 倒计时: 启动条件 fubenID>0
//   && (截止-now)>>0>0 才显
//   timeGrp+对应组并每秒刷新;
//   actTime=剩余时间：+format_10
//   (floor(e/1000)), campTime=
//   阵营转换时间：+同格式; e<=0
//   时 act 侧清文案+隐 timeGrp、
//   camp 侧清文案+隐 campGrp
//   (timeGrp 不隐)。未启动
//   (截止未到达/为 0) 文案保持
//   皮肤默认空串。波次组在
//   timeGrp 内, 倒计时未启动时
//   波次到达也看不见 (怪癖,
//   effectiveVisible 显形)。
// - updatefbData: 波次到达才显
//   waveNumGrp/monsterGrp,
//   waveNum=当前波数：cur/all,
//   monsterNum=当前剩余怪物：n。
// - 排行四行: 行有数据才显,
//   nameLab=name、score=score
//   (数字直赋); 逃脱版已逃脱者
//   (playerId 在 EscapeRoleInfo)
//   score=已逃脱。行底图/名次图
//   (Act_pm_1/2/3、第四行数字
//   4) 皮肤静态旧不赋值;
//   selectImg 仅鼠标悬停显隐
//   (交互层, 默认隐照录)。
//   排行未到达 (rankRows null)
//   按旧初始 [] 四行全隐计数。
// - 我的排名: myRank=param[1]、
//   myScore=param[0] (排行型
//   updateMyRank 另刷宝箱,
//   Boss/沙巴克 refreshMyRank
//   不刷); 逃脱版 refreshMy-
//   Rank2 只写 myScore 富文本
//   (达标绿/未达标红 +「 / 目标」
//   灰), myRank 与 myRankParam
//   不更新 (点查看排名用旧
//   [0,0] 怪癖标注)。
// - 宝箱 updateBoxSorce(actId,
//   score): redPoint 先隐,
//   boxMyScore=score; 配置
//   (getActivityConfigById 整表
//   回退, Activity21 扁平表
//   phaseAward 靠此) 存在才
//   双色置 15064527 (0xe5ddcf),
//   phaseAward[nextAward] 存在
//   才 boxScore=/value、达标
//   双色 2682369 (0x28ee01) 且
//   redPoint=非跨服、boxGroup
//   显且 right=手机186:0; 否则
//   boxGroup 隐 (boxScore/颜色
//   可能已改残留照录)。排行型
//   由我的排名/nextAward 触发,
//   沙巴克由 sShaBakNextReward
//   的 u32 触发 (nextState 旧
//   不用); Boss/逃脱 boxGroup
//   分支直接隐从不刷。
// - 逃脱: labEscapeRoleNum=
//   逃脱人数：n (富文本无色段
//   照录); 我的分数>=目标时
//   canEscape、enterFb 去灰、
//   播 eff_djtt 特效 (计数不
//   渲染); enterFb 标签「完成
//   试炼」皮肤静态。点击发包
//   (查看排名开 FuBenRankView/
//   领阶段奖 send_25_1/积分不足
//   提示) 属交互层不复刻。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未到达计数显形。
import { ACTIVITY_TYPE as T }
  from "./activity.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

export const FUBEN_TEXT = {
  label1: "积分排行", // FuBen_Text1
  label2: "查看排名", // FuBen_Text2
  label3: "我的积分", // FuBen_Text3
  label3Guild: "我的行会积分", // 硬编码
  tower: "已击败：", // FuBen_Text12
  remain: "剩余时间：", // Common_65
  camp: "阵营转换时间：", // Common_83
  wave: "当前波数：", // Common_101
  monster: "当前剩余怪物：", // Common_102
  escapeNum: "逃脱人数：%s", // Common_247
  escaped: "已逃脱", // Common_249
};
export const FUBEN_RANK_TYPES = [
  T.PActivity3, T.NightVoma,
  T.CrossServerChaos,
  T.CrossServerNightVoma,
  T.CrossServerShabak,
];
export const FUBEN_BOSS_TYPES = [
  T.Inspire, T.CrossServerBoss,
  T.WorldBoss,
];
export const FUBEN_BOX_COLOR = 15064527;
export const FUBEN_BOX_COLOR_OK = 2682369;

// DateUtils.format_10 (毫秒 ->
// 「M分S秒」, 分不封顶不补零)
export function fubenTimeText(sec) {
  const ms = sec * 1000;
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms - m * 60000) / 1000);
  return `${m}分${s}秒`;
}

// 单路倒计时快照: deadlineMs 为
// getTimer 域截止时刻 (null/0
// 未到达); 启动条件同旧
// fubenID>0 && (e>>0)>0。
function countdownFor(deadlineMs, fubenID,
    nowMs, prefix) {
  if (deadlineMs == null || deadlineMs === 0)
    return { started: false, text: null,
             expired: false };
  const e = deadlineMs - nowMs;
  if (!(fubenID > 0) || (e >> 0) <= 0)
    return { started: false,
             text: e <= 0 ? "" : null,
             expired: e <= 0 };
  return { started: true, expired: false,
    text: prefix
      + fubenTimeText(Math.floor(e / 1000)) };
}

// fuben: FubenStore 形; activity:
// ActivityStore 形; tables:
// ConfigTables 形 (activityConf/
// activityConfigById/activity-
// DetailRow); rankRows/myRankParam/
// shabakBoxScore 缺省取 activity
// 存储 (显式传 null 覆盖未到达);
// mapID 塔 174 判定 (null 未知
// 按非 174 并计数); isPhone
// 手机锚点/box right; isCross-
// Server 旧 ubnV.ihUJ (null 未接
// 线按 false 计数); nowMs 快照。
export function fubenSkinData({
  fuben = null, activity = null,
  tables = null,
  rankRows = undefined,
  myRankParam = undefined,
  shabakBoxScore = undefined,
  mapID = null, isPhone = false,
  isCrossServer = null,
  nowMs = Date.now(),
} = {}) {
  const currentActId =
    activity?.currentActId ?? 0;
  const conf = currentActId
    ? tables?.activityConf?.(currentActId)
      ?? null : null;
  const type = conf?.ActivityType ?? null;
  const confMissing = currentActId && !conf
    ? 1 : 0;
  const cross = !!isCrossServer;
  const crossUnknown = isCrossServer == null
    ? 1 : 0;
  const info26 = !currentActId && cross
    ? activity?.getActivityInfo?.(26) ?? null
    : null;
  let branch = "none";
  if (currentActId && conf) {
    if (FUBEN_RANK_TYPES.includes(type))
      branch = "rank";
    else if (FUBEN_BOSS_TYPES.includes(type))
      branch = "boss";
    else if (type === T.Tower) branch = "tower";
    else if (type === T.EscapeFromTrial)
      branch = "escape";
    else if (type === T.PActivity
        || type === T.Material)
      branch = "fuben";
    else branch = "other";
  } else if (!currentActId && cross
      && info26?.redDot)
    branch = "shabak";

  const rows = rankRows !== undefined
    ? rankRows : activity?.rankRows ?? null;
  const myParam = myRankParam !== undefined
    ? myRankParam
    : activity?.myRankParam ?? null;
  const shaBox = shabakBoxScore !== undefined
    ? shabakBoxScore
    : activity?.shabakBoxScore ?? null;
  const fubenID = fuben?.fubenID ?? null;

  // 标签与组显隐 (新开窗皮肤默认
  // + open + 分支赋值)
  const hasLabels = ["rank", "boss",
    "escape", "shabak"].includes(branch);
  const labels = hasLabels ? {
    fbLabel1: FUBEN_TEXT.label1,
    fbLabel2: FUBEN_TEXT.label2,
    fbLabel3: branch === "shabak"
      ? FUBEN_TEXT.label3Guild
      : FUBEN_TEXT.label3,
  } : { fbLabel1: null, fbLabel2: null,
        fbLabel3: null };
  let rankGroupVisible =
    ["rank", "boss", "escape"].includes(branch);
  if (branch === "shabak")
    rankGroupVisible = !!(
      (rows?.length > 0)
      || (myParam && myParam[0] > 0));
  let campGrpVisible = true; // 皮肤默认
  if (["rank", "boss", "escape", "fuben"]
      .includes(branch))
    campGrpVisible = false;
  let escapeGroupVisible = branch === "escape";
  let boxGroupVisible = true; // 皮肤默认
  if (branch === "boss" || branch === "escape")
    boxGroupVisible = false;

  // 倒计时 (act 路按分支取源,
  // Boss 型世界 Boss 后覆盖竞技)
  const jingji = countdownFor(
    activity?.jingjiDeadlineMs, fubenID,
    nowMs, FUBEN_TEXT.remain);
  const worldBoss = countdownFor(
    activity?.worldBossDeadlineMs, fubenID,
    nowMs, FUBEN_TEXT.remain);
  const fb = countdownFor(
    fuben?.timeRemaining, fubenID,
    nowMs, FUBEN_TEXT.remain);
  const zhenying = countdownFor(
    activity?.zhenyingDeadlineMs, fubenID,
    nowMs, FUBEN_TEXT.camp);
  let act = { started: false, text: null,
              expired: false };
  let actSource = null;
  if (branch === "rank" || branch === "escape") {
    act = jingji; actSource = "jingji";
  } else if (branch === "boss") {
    act = worldBoss.started ? worldBoss : jingji;
    actSource = worldBoss.started
      ? "worldBoss" : "jingji";
  } else if (branch === "fuben") {
    act = fb; actSource = "fuben";
  }
  let timeGrpVisible = false;
  let actGrpVisible = true; // 皮肤默认
  let actTimeText = act.text;
  let campTimeText = null;
  if (branch === "rank" && zhenying.started) {
    timeGrpVisible = true;
    campGrpVisible = true;
    campTimeText = zhenying.text;
  } else if (branch === "rank"
      && zhenying.expired) {
    campTimeText = "";
    campGrpVisible = false;
  }
  if (act.started) {
    timeGrpVisible = true;
    actGrpVisible = true;
  } else if (act.expired
      && actSource) {
    // updateTime 到点: 清文案+隐
    // timeGrp (camp 路不连带)
    actTimeText = "";
    timeGrpVisible = false;
  }
  const timerUnknown =
    (["rank", "boss", "escape", "fuben"]
      .includes(branch) && !act.started
      && !act.expired) ? 1 : 0;

  // 塔分支
  let lbDctyVisible = false;
  let towerUnknown = 0;
  let mapUnknown = 0;
  if (branch === "tower") {
    if (!activity?.towerLoaded)
      towerUnknown = 1;
    else if (mapID === 174) {
      campGrpVisible = false;
      timeGrpVisible = false;
      actGrpVisible = false;
    } else {
      if (mapID == null) mapUnknown = 1;
      campGrpVisible = false;
      timeGrpVisible = true;
      actGrpVisible = true;
      const n = activity.towerMonsterNum ?? 0;
      actTimeText = FUBEN_TEXT.tower
        + (n > 10 ? 10 : n) + "/10";
      actSource = "tower";
      lbDctyVisible = true;
    }
  }

  // 波次 (sys20, 仅 fuben 分支
  // 订阅; 其余分支波次数据即使
  // 残留也不赋值)
  const wave = branch === "fuben"
    ? fuben?.wave ?? null : null;
  const waveUnknown = branch === "fuben"
    && !wave ? 1 : 0;

  // 排行四行
  const escapeIds = activity?.escapeRoleInfo
    ?? [];
  const rankExpected = ["rank", "boss",
    "escape", "shabak"].includes(branch);
  const rankUnknown = rankExpected
    && rows == null ? 1 : 0;
  const rankRowsOut = [0, 1, 2, 3].map((i) => {
    const r = rankExpected ? rows?.[i] : null;
    if (!r) return { index: i, visible: false,
      name: null, scoreText: null,
      escaped: false, playerId: null };
    const escaped = branch === "escape"
      && escapeIds.includes(r.playerId);
    return { index: i, visible: true,
      name: r.name ?? "",
      scoreText: escaped ? FUBEN_TEXT.escaped
        : `${r.score}`,
      escaped, playerId: r.playerId ?? null };
  });

  // 逃脱目标与我的分数
  let canEscapeNum = null;
  let escapeConfMissing = 0;
  if (branch === "escape") {
    const row = tables?.activityDetailRow?.(
      currentActId) ?? null;
    if (row?.Standardscore == null)
      escapeConfMissing = 1;
    else canEscapeNum = row.Standardscore;
  }
  const myUnknown = rankExpected
    && myParam == null ? 1 : 0;
  let myRankText = null;
  let myScoreText = null;
  let myScoreSegments = null;
  let canEscape = false;
  if (myParam && branch !== "escape"
      && rankExpected) {
    myScoreText = `${myParam[0]}`;
    myRankText = `${myParam[1]}`;
  }
  if (branch === "escape" && myParam
      && canEscapeNum != null) {
    canEscape = myParam[0] >= canEscapeNum;
    const raw = canEscape
      ? `|C:0x28ee01&T:${myParam[0]}|`
        + `|C:0xe5ddcf&T: / ${canEscapeNum}|`
      : `|C:0xe50000&T:${myParam[0]}|`
        + `|C:0xe5ddcf&T: / ${canEscapeNum}|`;
    const rich = ruleRichSegments(raw);
    myScoreText = rich.text;
    myScoreSegments = rich.segments;
  }

  // 宝箱
  const box = { visible: boxGroupVisible,
    myScoreText: null, scoreText: null,
    color: null, redVisible: false,
    right: null, updated: false };
  let boxUnknown = 0;
  const boxActId = branch === "rank"
    ? currentActId
    : branch === "shabak" ? 26 : null;
  const boxScore = branch === "rank"
    ? myParam?.[0] ?? null
    : branch === "shabak" ? shaBox : null;
  if (boxActId != null) {
    if (boxScore == null) boxUnknown = 1;
    else {
      box.updated = true;
      box.myScoreText = `${boxScore}`;
      const cfg = tables?.activityConfigById?.(
        boxActId) ?? null;
      const nextAward = activity?.nextAward ?? 1;
      if (cfg) {
        box.color = FUBEN_BOX_COLOR;
        const phase = cfg.phaseAward?.[nextAward];
        if (phase) {
          box.scoreText = `/${phase.value}`;
          box.visible = true;
          box.right = isPhone ? 186 : 0;
          if (boxScore >= phase.value) {
            box.color = FUBEN_BOX_COLOR_OK;
            box.redVisible = !cross;
          }
        } else box.visible = false;
      } else box.visible = false;
    }
  }

  // 逃脱人数
  let escapeNumText = null;
  let escapeNumSegments = null;
  if (branch === "escape") {
    const raw = FUBEN_TEXT.escapeNum.replace(
      "%s", `${activity?.escapeRoleNum ?? 0}`);
    const rich = ruleRichSegments(raw);
    escapeNumText = rich.text;
    escapeNumSegments = rich.segments;
  }

  const unassigned = confMissing
    + crossUnknown + timerUnknown
    + towerUnknown + mapUnknown
    + waveUnknown + rankUnknown
    + myUnknown + escapeConfMissing
    + boxUnknown;
  return {
    branch, currentActId,
    activityType: type, confMissing,
    anchor: isPhone
      ? { left: 0, top: 40 }
      : { right: 10, top: 180 },
    isPhone, isCrossServer: cross,
    crossUnknown,
    staleQuirk: true, // open 不复位组/标签
    labels, rankGroupVisible,
    timeGrpVisible, actGrpVisible,
    campGrpVisible, actTimeText,
    actSource, campTimeText,
    lbDctyVisible,
    crossLabVisible: false,
    wave: wave ? {
      curWave: wave.curWave,
      allWave: wave.allWave,
      surplusMonNum: wave.surplusMonNum,
      waveText: FUBEN_TEXT.wave
        + `${wave.curWave}/${wave.allWave}`,
      monsterText: FUBEN_TEXT.monster
        + `${wave.surplusMonNum}`,
    } : null,
    rankRows: rankRowsOut,
    rankTouch: type === T.CrossServerBoss
      && branch === "boss",
    rankUnknown,
    myRankText, myScoreText,
    myScoreSegments, myUnknown,
    myRankParamStale: branch === "escape",
    box, boxUnknown,
    escape: {
      groupVisible: escapeGroupVisible,
      canEscape, canEscapeNum,
      escapeConfMissing,
      enterGray: branch === "escape"
        && !canEscape,
      effect: branch === "escape" && canEscape
        ? "eff_djtt" : null,
      roleNumText: escapeNumText,
      roleNumSegments: escapeNumSegments,
    },
    timerUnknown, towerUnknown,
    mapUnknown, waveUnknown,
    unassigned,
  };
}

export function fubenListItemsFor() {
  return () => null; // 无 List/TabBar
}

export function fubenSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改
// label/visible 并加 runtimeData
// 标注), 最后按父链重算
// effectiveVisible。
export function applyFubenSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    branch: data.branch,
    currentActId: data.currentActId,
    activityType: data.activityType,
    rankItems: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    confMissing: data.confMissing ?? 0,
    rankUnknown: data.rankUnknown ?? 0,
    myUnknown: data.myUnknown ?? 0,
    boxUnknown: data.boxUnknown ?? 0,
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childByName = (host, name) => !host
    ? null : list.items.find(
        (i) => i.attrs?.name === name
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

  setVisible(need("rankGroup"),
    data.rankGroupVisible,
    { branch: data.branch });
  setVisible(need("timeGrp"),
    data.timeGrpVisible);
  setVisible(need("actGrp"),
    data.actGrpVisible);
  setVisible(need("campGrp"),
    data.campGrpVisible);
  setVisible(need("crossSeverBossLab"),
    data.crossLabVisible);
  setLabel(need("fbLabel1"),
    data.labels.fbLabel1);
  setLabel(need("fbLabel2"),
    data.labels.fbLabel2);
  setLabel(need("fbLabel3"),
    data.labels.fbLabel3);
  setLabel(need("actTime"), data.actTimeText,
    { source: data.actSource });
  setLabel(need("campTime"), data.campTimeText);
  setVisible(need("lbDcty"), data.lbDctyVisible);
  setVisible(need("lbDctyImg"),
    data.lbDctyVisible);

  setVisible(need("waveNumGrp"), !!data.wave);
  setVisible(need("monsterGrp"), !!data.wave);
  if (data.wave) {
    setLabel(need("waveNum"), data.wave.waveText);
    setLabel(need("monsterNum"),
      data.wave.monsterText);
  }

  for (const r of data.rankRows) {
    const grp = need(`rankGrp${r.index}`);
    if (!grp) continue;
    if (r.visible) stats.rankItems++;
    setVisible(grp, r.visible,
      { playerId: r.playerId,
        escaped: r.escaped,
        touch: data.rankTouch });
    if (r.visible) {
      setLabel(childByName(grp, "nameLab"),
        r.name);
      setLabel(childByName(grp, "score"),
        r.scoreText);
    }
    // selectImg 悬停才显 (交互层)
    setVisible(childByName(grp, "selectImg"),
      false);
  }
  setLabel(need("myRank"), data.myRankText);
  setLabel(need("myScore"), data.myScoreText,
    { segments: data.myScoreSegments });

  const boxGroup = need("boxGroup");
  setVisible(boxGroup, data.box.visible,
    { right: data.box.right,
      updated: data.box.updated });
  if (boxGroup && data.box.right != null)
    boxGroup.runtimeData = {
      ...boxGroup.runtimeData,
      right: data.box.right };
  setLabel(need("boxMyScore"),
    data.box.myScoreText,
    { textColor: data.box.color });
  setLabel(need("boxScore"),
    data.box.scoreText,
    { textColor: data.box.color });
  setVisible(need("redPoint"),
    data.box.redVisible);

  setVisible(need("escapeGroup"),
    data.escape.groupVisible,
    { canEscape: data.escape.canEscape,
      effect: data.escape.effect });
  const enterFb = byId("enterFb");
  if (enterFb && data.branch === "escape")
    enterFb.runtimeData = {
      ...(enterFb.runtimeData ?? {}),
      gray: data.escape.enterGray,
      canEscapeNum: data.escape.canEscapeNum };
  setLabel(need("labEscapeRoleNum"),
    data.escape.roleNumText,
    { segments: data.escape.roleNumSegments });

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
