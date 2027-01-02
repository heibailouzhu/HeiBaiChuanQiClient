// openServerSports 目录三皮肤 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百六十一步):
// OpenServerSportsViewSkin +
// OpenServerSportsWinSkin +
// OpenServerSportsItemSkin (web/openServerSports
// 开服竞技达标面板+父窗+达标行; 活动协议
// sys25 此前已接入, 无新协议; 不连服务器,
// send_25_1 只透出 effect 不真发)。
// 盘点: EXML 共 615, 类名未提及者本步前
// 复算 181 (含 allPlatformFuli 渠道 64
// 只登记不推进, 提及法高估剩余; ItemSkin
// 上一步下一步候选已提及), 本步后见 README
// (下一步候选顺带提及新皮肤再减)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=\
// EXML 精确引用, 不含自身 class):
// - OpenServerSportsViewSkin (707x538,
//   EXML 引用 0/JS skinName 1): bgImg
//   source 空/timeLab「剩余时间：」/
//   actTime 空/descLab「活动内容：」/
//   actDesc 空/curValue 空/表头图
//   kf_jj_bqbg+common_liebiaoding_fenge x2/
//   sportsName 默认「达标目标」/「奖  励」/
//   「操  作」/sportsScroller>sportsList
//   itemRendererSkinName=
//   OpenServerSportsItemSkin 竖排 gap0。
//   宿主 app.OpenServerSportsView:
//   open(...arg): arg[0] 真才 actId=它,
//   curValue.text="", 绑 sportsScroller,
//   sportsArr 新建, sportsList
//   itemRenderer=OpenServerSportsItemView,
//   scrollV=0; actId!=0 且
//   getActivitConf(actId) 在才观察
//   post_25_3/25_4->updateInfo (每次 open
//   都 HFTK 不去重)、sportsName=
//   language_Common_107「任务目标」、
//   updateView(actId)。父窗建面板时
//   curPanel.open() 无参, 故 actId 恒 0:
//   不观察、不改 sportsName (残留默认
//   「达标目标」)、不自刷, 全靠父窗
//   updateView(actId) 直驱; 且 updateView
//   不写 this.actId, updateInfo 的
//   actId!=0 守卫在父窗路径恒假无-op。
//   updateView(e): i=getActivitConf(e)
//   (ActivitiesConf/PActivitiesConf/
//   ActivitiesShowConf 依次 ||), 先
//   actDesc.text=""、descLab 显, i 缺失
//   读 i.description 抛 (已清描述);
//   i.description 真 actDesc.textFlow=
//   qYVI(它) 否则 descLab 隐; i.bg 真
//   bgImg.source=bg+"_png" 否则
//   "kf_jj_bg_png"。n=getActivityInfo(e)
//   (actvityDatas||pActvityDatas),
//   s=getActivityConfigById(e) (conf 在
//   才 Activity{ActivityType}Config[e],
//   表内无 e 退回整表, conf 缺 null)。
//   n&&n.info 才继续, 否则列表/curValue/
//   actTime 全残留旧值。endTime-
//   1262275200 (SECOND_2010) ==0 隐
//   actTime/timeLab 且 descLab/actDesc
//   y=18; 否则显、y=48, cdTime=endTime-
//   floor(serverTime/1000), cdTime 真值
//   才 +=floor(timer/1000) 后
//   updateCDTime 并每秒定时 (负值亦真值
//   照启、立即到期清空; cdTime==0 不启
//   定时 actTime 残留)。逐 l in n.info:
//   b=s[n.info[l].index] (s 为 null 此处
//   抛, 时间已刷); gameMode==1 时
//   item=StdItems[b.subtype] (b 缺失读
//   subtype 抛), item.suggVocation 真且
//   !=1 跳过该行 (r 尚未取); r 首个未
//   跳过行的 value (displaylimit 过滤
//   不影响 r); s&&b 才按 displaylimit
//   (value>=它才入列) 或无条件入列
//   {activityID:e, reveiveState:state,
//   levelIndex:index, bgIdx:++o,
//   curValue:value} (o 先增, bgIdx 从
//   1 起, 排序后重赋 0 起)。sortFun:
//   state 序 1<0<2 (可领最前、已领
//   最后), 同 state levelIndex 升序,
//   其余 state 值比较全落 levelIndex。
//   sportsArr.replaceAll, curValue.text
//   先清, r!=-1 时逐 p in u (u 为再次
//   getActivityConfigById(e), null 时
//   for-in 无-op) 首个 scheduletips 行:
//   curValue.textFlow=qYVI(scheduletips
//   + "  |C:0xE7C590&T:" + r + "|") 后
//   break (两空格照录)。
//   updateViewInfo(t): scrollV=0 后
//   updateView(t)。updateCDTime:
//   e=cdTime-floor(timer/1000), actTime=
//   getFormatBySecond(e, TIME_FORMAT_18)
//   (内乘 1000 后 format_18_1 按毫秒
//   常量除, 故天/时/分正确), e<=0 停
//   定时并清空。close: 解绑 scroller、
//   停 CD 定时 (actId/列表不重置)。
// - OpenServerSportsWinSkin (1027x690,
//   EXML 引用 0/JS skinName 1): dragDropUI
//   apay_bg2_png/两 apay_tab_bg 隐图/
//   biaoti_kaifujingji 标题/左右
//   com_bg_kuang_6_png 框/closeBtn
//   apay_x2/btnScroller>tabBar
//   itemRendererSkinName=
//   ActivityPayButtonSkin 竖排 gap2/
//   infoGrp 707x538。宿主
//   app.OpenServerSportsWin: initUI
//   tabBar.itemRenderer=
//   OpenServerSportsTabItemView (label=
//   data.name, redDot 按 info.redDot/
//   disposableObj/data.redpoint, 本步
//   只登记 pending 不赋值页签项), 绑
//   closeBtn, tabBar CHANGE->updatePag,
//   观察 post_26_28/25_1/25_2/25_3/25_4/
//   25_5->getAllTabList。open(...arg):
//   firstEnter=false, arg[0] 真才
//   actIdIdx=它 (假则残留旧值), 绑
//   btnScroller, curPanel 不存在才建
//   OpenServerSportsView 铺满 infoGrp
//   并 open() 无参 (重开已有 curPanel
//   不再 open, close 后引用不置空亦
//   复用已关面板), 然后 getAllTabList
//   + updateDisposableredpoint。
//   getAllTabList: 逐 n in
//   ActivityCompetitionConf, 行 actId
//   有 getActivityInfo 且 isCheckOpen(
//   openlimit) 真才入页签 (openlimit
//   缺失 isCheckOpen 返真, 无玩家返假,
//   内层 pending); tabBar.dataProvider
//   换新并 validateNow; firstEnter 真
//   或 actIdIdx==0 时 selectedIndex=
//   selectIdx<=len-1?selectIdx:0
//   (selectIdx 负值照赋), 否则
//   firstEnter=true 并找 actId==actIdIdx
//   (松比较) 首个选中, 找不到
//   selectedIndex 残留; 末 updateViewInfo
//   (selectIdx=selectedIndex, 项在才
//   curPanel.updateView(项.actId))。
//   updatePag (CHANGE): 同取项但走
//   curPanel.updateViewInfo (重置滚动),
//   再 updateDisposableredpoint: 当前项
//   disposableObj[actId]==1 (松) 才置 2、
//   sendEvent UPDATE_DISPOSABLE_RED(29)
//   透出、页签项 dataChanged。
//   onClick closeBtn 关窗。close: 解绑
//   closeBtn/CHANGE/scroller, curPanel
//   Naoc+close (引用不置空)。
// - OpenServerSportsItemSkin (700x86,
//   EXML 引用 2: ViewSkin 列表 +
//   allPlatformFuli/Ku25 渠道窗只登记
//   不推进 / JS skinName 0, 经
//   itemRendererSkinName 与宿主
//   itemRenderer 双路): imgBg
//   bg_quyu_1/taskName 默认「角色等级」
//   0xe0ae75/taskValue 默认「20」/
//   buyButton「领取奖励」btn_apay
//   (disabled btn_apay2)/redPoint 隐/
//   rewards List ItemBaseSkin 横排
//   gap9/receiveImg apay_yilingqu 隐/
//   curValue 默认「(5/100)」0x28ee01。
//   宿主 app.OpenServerSportsItemView
//   (BaseItemRender): childrenCreated
//   rewards.itemRenderer=ItemBase、绑
//   buyButton onTouch, 移出舞台解绑。
//   dataChanged: 先 buyButton.y=22、
//   redPoint.y=20 (无 data 亦执行),
//   data 真才: imgBg.source=bgIdx%2==0
//   ?bg_quyu_1:bg_quyu_2, receiveImg
//   隐、buyButton 显+enabled、redPoint
//   隐、taskValue/curValue 隐、taskName
//   色 0xe0ae75; e=getActivityConfigById
//   (data.activityID), e&&e[levelIndex]
//   时逗号链赋值 taskName=name+"",
//   taskValue.visible=showType 真,
//   taskValue.textFlow=showType?qYVI(
//   value+""):qYVI(""), rewards 喂
//   GiftTable, 末项 scheduletips 真才
//   进块: buyButton.y=10、redPoint.y=8、
//   curValue 显, 色 curValue>=value?
//   0x28ee01:0xf3030c, curValue.
//   textFlow=qYVI("|C:"+色+"&T:"+cur+
//   "||C:0xe5ddcf&T:/"+value+"|")。
//   配置行缺失则名称/奖励/进度全残留
//   旧值 (仅底图与显隐已刷)。状态
//   reveiveState 松比较: 0 taskName 色
//   0x807b73、buyButton 禁用、label=
//   language_Wlelfare_Text1「未达标」;
//   1 label=Text2「领取奖励」、redPoint
//   显; 2 receiveImg 显、buyButton 与
//   curValue 隐 (taskValue 不隐)。
//   其余状态 label/色残留。onTouch:
//   send_25_1(data.activityID,
//   Operate.cSportsReveive=15,
//   [data.levelIndex]) 只透出 (data
//   缺失读 activityID 抛; send_25_1
//   内层 conf 缺失不发, 且类型判
//   「DonaTion||sports||
//   ISYR.IndividualsSports」第三项为
//   常量 10019 恒真, 恒 writeInt)。
// 真实配置 (check 注入不入仓):
// ActivityCompetitionConf 5 页签
// (等级10214/转生10215/装备10020/
// 怪物10213/暴击10016, 均无 openlimit),
// 五活动 ActivityType 均 10019
// (IndividualsSports), 配置
// Activity10019Config[actId] 行数
// 10/7/22/8/8, 仅怪物行带
// scheduletips, 无 displaylimit/bg。
// 未核清: qYVI textFlow 内层、ItemBase
// 项渲染、ActivityPayButtonSkin 页签
// 项赋值 (TabItemView redDot 内层)、
// isCheckOpen 内层、disposableObj
// 生产方、post_25_x/26_28 触发时序、
// gameMode/suggVocation 真实取值。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

// 合成样本 (结构仿 ActivityCompetitionConf /
// Activity10019Config 行与活动 info 形状,
// 非真实数据; 真实配置 check 时注入)
export const OPEN_SERVER_SPORTS_SAMPLE_DATA = {
  competition: {
    1: { name: "合成等级", Id: 1, actId: 91001 },
    2: { name: "合成怪物", Id: 2, actId: 91002 },
  },
  confs: {
    91001: { ActivityType: 10019,
      description: "合成等级达标即可领取" },
    91002: { ActivityType: 10019,
      description: "合成击败怪物达标即可领取",
      bg: "synth_bg" },
  },
  rows: {
    91001: {
      1: { name: "等级达到", value: 45, showType: 1,
        subtype: 1,
        GiftTable: [{ id: 302, type: 0, count: 1 }] },
      2: { name: "等级达到", value: 55, showType: 1,
        subtype: 1,
        GiftTable: [{ id: 302, type: 0, count: 2 }] },
      3: { name: "等级达到", value: 65, showType: 0,
        subtype: 1,
        GiftTable: [{ id: 249, type: 0, count: 1 }] },
    },
    91002: {
      1: { name: "消灭怪物", value: 500, showType: 1,
        subtype: 1, scheduletips: "已击败怪物:",
        GiftTable: [{ id: 269, type: 0, count: 10 }] },
      2: { name: "消灭怪物", value: 1000, showType: 1,
        subtype: 1, scheduletips: "已击败怪物:",
        GiftTable: [{ id: 269, type: 0, count: 20 }] },
    },
  },
  info: {
    endTime: 1700000000 + 90061,
    info: [
      { index: 2, state: 0, value: 600 },
      { index: 1, state: 1, value: 600 },
    ],
  },
};

export const OPEN_SERVER_SPORTS_SKINS = {
  OpenServerSportsViewSkin: S(707, 538,
    "app.OpenServerSportsView", 0, 1, {
      bgImg: P(""),
      timeLab: P(null, "剩余时间："),
      actTime: P(null, ""),
      descLab: P(null, "活动内容："),
      actDesc: P(null, ""),
      curValue: P(null, ""),
      sportsName: P(null, "达标目标"),
      sportsScroller: P(),
      sportsList: P(),
    }),
  OpenServerSportsWinSkin: S(1027, 690,
    "app.OpenServerSportsWin", 0, 1, {
      dragDropUI: P("apay_bg2_png"),
      closeBtn: P(),
      btnScroller: P(),
      tabBar: P(),
      infoGrp: P(),
    }),
  OpenServerSportsItemSkin: S(700, 86,
    "app.OpenServerSportsItemView", 2, 0, {
      imgBg: P("bg_quyu_1"),
      taskName: P(null, "角色等级"),
      taskValue: P(null, "20"),
      buyButton: P(),
      redPoint: P(null, null, false),
      rewards: P(),
      receiveImg: P("apay_yilingqu", null, false),
      curValue: P(null, "(5/100)"),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(OPEN_SERVER_SPORTS_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function openServerSportsSkinData({
  skin = "OpenServerSportsViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = OPEN_SERVER_SPORTS_SKINS[skin]
    ?? OPEN_SERVER_SPORTS_SKINS.OpenServerSportsViewSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    // View 状态
    actId: 0, cdTime: 0, timerRunning: false,
    sportsItems: null, curValueFlow: null,
    descY: null, scrollV: null,
    // Win 状态
    selectIdx: 0, actIdIdx: 0, firstEnter: false,
    selectedIndex: null, tabs: null,
    curPanel: null, panelActId: null,
    disposableObj: null,
    // Item 状态
    itemData: null, buyLabel: null,
    buyEnabled: null, buyY: null, redY: null,
    taskNameColor: null, rewardsData: null,
    configCounts: null,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        state: null, textFlow: null };
  }
  st.skinName = skin;
  st.host = host ?? meta.host;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id)) st.assigned.push(id);
  };
  const eff = (s) => st.effects.push(s);
  const part = (id) =>
    (hosts[id] ?? true) && st.parts[id]
      ? st.parts[id] : null;
  const setPart = (id, patch) => {
    const p = part(id);
    if (p) { Object.assign(p, patch); mark(id); }
    return p;
  };
  const throwAt = (stage) => {
    st.threw = true;
    st.throwStage = stage;
  };

  if (params.competition || params.rowsByAct) {
    st.configCounts = {
      tabActIds: params.competition
        ? Object.values(params.competition)
            .map((r) => r.actId) : null,
      rowCounts: params.rowsByAct
        ? Object.fromEntries(Object.entries(
            params.rowsByAct).map(([k, v]) =>
            [k, v ? Object.keys(v).length : null]))
        : null,
    };
  }

  // getActivitConf / getActivityInfo /
  // getActivityConfigById: params 注入,
  // 缺省合成样本; 显式 null 表示查无
  const confOf = (actId) => {
    pend("getActivitConfInner");
    if (params.confs !== undefined)
      return params.confs?.[actId] ?? null;
    return OPEN_SERVER_SPORTS_SAMPLE_DATA
      .confs[actId] ?? null;
  };
  const infoOf = (actId) => {
    if (params.activityInfos !== undefined)
      return params.activityInfos?.[actId] ?? null;
    if (params.activityInfo !== undefined
        && actId === (params.actId ?? st.actId
          ?? st.panelActId))
      return params.activityInfo;
    return actId === 91002
      ? OPEN_SERVER_SPORTS_SAMPLE_DATA.info : null;
  };
  const rowsOf = (actId) => {
    pend("getActivityConfigByIdInner");
    if (params.rowsByAct !== undefined)
      return params.rowsByAct?.[actId] ?? null;
    if (params.rows !== undefined) return params.rows;
    return OPEN_SERVER_SPORTS_SAMPLE_DATA
      .rows[actId] ?? null;
  };

  const updateCDTime = () => {
    const e = st.cdTime
      - Math.floor((params.timerMs ?? 0) / 1000);
    // getFormatBySecond(e,18): 内乘 1000
    // 后 format_18_1 按毫秒常量除
    let rest = e * 1000;
    const d = Math.floor(rest / 86400000);
    rest -= d * 86400000;
    const h = Math.floor(rest / 3600000);
    rest -= h * 3600000;
    const m = Math.floor(rest / 60000);
    setPart("actTime", {
      text: d > 0 ? `${d}天${h}时${m}分`
        : `${h}时${m}分` });
    if (0 >= e) {
      st.timerRunning = false;
      eff("removeTimer:updateCDTime");
      setPart("actTime", { text: "" });
    }
  };

  const sortFun = (a, b) =>
    1 == a.reveiveState && 2 == b.reveiveState ? -1 // eslint-disable-line eqeqeq
    : 2 == a.reveiveState && 1 == b.reveiveState ? 1 // eslint-disable-line eqeqeq
    : 0 == a.reveiveState && 2 == b.reveiveState ? -1 // eslint-disable-line eqeqeq
    : 2 == a.reveiveState && 0 == b.reveiveState ? 1 // eslint-disable-line eqeqeq
    : 1 == a.reveiveState && 0 == b.reveiveState ? -1 // eslint-disable-line eqeqeq
    : 0 == a.reveiveState && 1 == b.reveiveState ? 1 // eslint-disable-line eqeqeq
    : a.levelIndex < b.levelIndex ? -1
    : a.levelIndex > b.levelIndex ? 1 : 0;

  const updateView = (actId) => {
    st.panelActId = actId;
    const conf = confOf(actId);
    setPart("actDesc", { text: "" });
    setPart("descLab", { visible: true });
    if (!conf) {
      throwAt("updateView:conf.description");
      return;
    }
    pend("qYVITextFlowInner");
    if (conf.description)
      setPart("actDesc",
        { textFlow: conf.description });
    else setPart("descLab", { visible: false });
    setPart("bgImg", { source: conf.bg
      ? `${conf.bg}_png` : "kf_jj_bg_png" });
    const n = infoOf(actId);
    const s = rowsOf(actId);
    if (!(n && n.info)) return;
    if (n.endTime - 1262275200 == 0) { // eslint-disable-line eqeqeq
      setPart("actTime", { visible: false });
      setPart("timeLab", { visible: false });
      st.descY = 18;
    } else {
      setPart("actTime", { visible: true });
      setPart("timeLab", { visible: true });
      st.descY = 48;
      st.cdTime = n.endTime
        - Math.floor((params.serverTimeMs
          ?? 1700000000000) / 1000);
      if (st.cdTime) {
        st.cdTime += Math.floor(
          (params.timerMs ?? 0) / 1000);
        updateCDTime();
        eff("removeTimer:updateCDTime");
        eff("timer:1000:updateCDTime");
        st.timerRunning = true;
      }
    }
    mark("descLab"); mark("actDesc");
    const a = [];
    let r = -1;
    let o = 0;
    for (const l in n.info) {
      if (!s) {
        throwAt("updateView:rows[index]");
        return;
      }
      const b = s[n.info[l].index];
      if (1 == (params.gameMode ?? 0)) { // eslint-disable-line eqeqeq
        if (!b) {
          throwAt("updateView:row.subtype");
          return;
        }
        pend("suggVocationInner");
        const item = (params.stdItems ?? {})[b.subtype];
        if (item && item.suggVocation
            && 1 != item.suggVocation) // eslint-disable-line eqeqeq
          continue;
      }
      if (-1 == r) r = n.info[l].value; // eslint-disable-line eqeqeq
      if (s && b) {
        if (b.displaylimit) {
          if (n.info[l].value >= b.displaylimit) {
            o += 1;
            a.push({ activityID: actId,
              reveiveState: n.info[l].state,
              levelIndex: n.info[l].index,
              bgIdx: o, curValue: n.info[l].value });
          }
        } else {
          o += 1;
          a.push({ activityID: actId,
            reveiveState: n.info[l].state,
            levelIndex: n.info[l].index,
            bgIdx: o, curValue: n.info[l].value });
        }
      }
    }
    const h = a.sort(sortFun);
    for (let p = 0; p < h.length; p++) h[p].bgIdx = p;
    st.sportsItems = h;
    mark("sportsList");
    setPart("curValue", { text: "" });
    st.curValueFlow = null;
    if (st.parts.curValue)
      st.parts.curValue.textFlow = null;
    const u = rowsOf(actId);
    if (-1 != r) { // eslint-disable-line eqeqeq
      for (const p in u) {
        if (u[p].scheduletips) {
          pend("qYVITextFlowInner");
          st.curValueFlow = `${u[p].scheduletips}`
            + `  |C:0xE7C590&T:${r}|`;
          setPart("curValue",
            { textFlow: st.curValueFlow });
          break;
        }
      }
    }
  };

  const viewOpen = () => {
    const arg = params.arg;
    if (arg?.[0]) st.actId = arg[0];
    else if (params.actId !== undefined)
      st.actId = params.actId;
    setPart("curValue", { text: "" });
    eff("MouseScroller.bind:sportsScroller");
    mark("sportsScroller"); mark("sportsList");
    st.sportsItems = [];
    st.scrollV = 0;
    if (0 != st.actId) { // eslint-disable-line eqeqeq
      const conf = confOf(st.actId);
      if (conf) {
        eff("observe:post_25_3->updateInfo");
        eff("observe:post_25_4->updateInfo");
        setPart("sportsName", { text: "任务目标" });
        updateView(st.actId);
      }
    }
  };

  const updateDisposableredpoint = () => {
    const item = st.tabs?.[st.selectedIndex] ?? null;
    const obj = params.disposableObj
      ?? st.disposableObj ?? {};
    st.disposableObj = obj;
    pend("disposableObjProducer");
    if (item && 1 == obj[item.actId]) { // eslint-disable-line eqeqeq
      obj[item.actId] = 2;
      eff("sendEvent:UPDATE_DISPOSABLE_RED:29透出");
      eff(`tabItem.dataChanged:${st.selectIdx}`);
    }
  };

  const getAllTabList = () => {
    const competition = params.competition
      ?? OPEN_SERVER_SPORTS_SAMPLE_DATA.competition;
    const e = [];
    for (const n in competition) {
      const row = competition[n];
      const info = infoOf(row.actId);
      pend("isCheckOpenInner");
      const open = params.isCheckOpen
        ? params.isCheckOpen(row.openlimit, row)
        : (params.hasPlayer ?? true)
          ? !row.openlimit
            || (params.openCheck ?? true)
          : false;
      if (info && open) e.push(row);
    }
    st.tabs = e;
    mark("tabBar");
    eff("tabBar.validateNow");
    pend("tabItemRenderInner");
    if (st.firstEnter || 0 == st.actIdIdx) { // eslint-disable-line eqeqeq
      st.selectedIndex = st.selectIdx <= e.length - 1
        ? st.selectIdx : 0;
    } else {
      st.firstEnter = true;
      for (let n = 0; n < e.length; n++) {
        if (e[n].actId == st.actIdIdx) { // eslint-disable-line eqeqeq
          st.selectedIndex = n;
          break;
        }
      }
    }
    // updateViewInfo
    st.selectIdx = st.selectedIndex;
    const item = e[st.selectedIndex] ?? null;
    if (item && st.curPanel) {
      eff(`curPanel.updateView:${item.actId}`);
      st.panelActId = item.actId;
    }
  };

  const winOpen = () => {
    st.firstEnter = false;
    const arg = params.arg;
    if (arg?.[0]) st.actIdIdx = arg[0];
    else if (params.actIdIdx !== undefined)
      st.actIdIdx = params.actIdIdx;
    eff("MouseScroller.bind:btnScroller");
    mark("btnScroller");
    if (!st.curPanel) {
      st.curPanel = "app.OpenServerSportsView";
      mark("infoGrp");
      eff("curPanel.open:(无参 actId恒0)");
    } else {
      eff("curPanel已存在不重开");
    }
    getAllTabList();
    if (!st.threw) updateDisposableredpoint();
  };

  const itemDataChanged = () => {
    st.buyY = 22;
    st.redY = 20;
    mark("buyButton"); mark("redPoint");
    const data = params.data !== undefined
      ? params.data : st.itemData;
    st.itemData = data ?? null;
    if (!data) return;
    setPart("imgBg", { source: data.bgIdx % 2 == 0 // eslint-disable-line eqeqeq
      ? "bg_quyu_1" : "bg_quyu_2" });
    setPart("receiveImg", { visible: false });
    setPart("buyButton", { visible: true });
    st.buyEnabled = true;
    setPart("redPoint", { visible: false });
    setPart("taskValue", { visible: false });
    setPart("curValue", { visible: false });
    st.taskNameColor = 14724725;
    mark("taskName");
    const e = rowsOf(data.activityID);
    const row = e?.[data.levelIndex];
    if (e && row) {
      setPart("taskName", { text: `${row.name}` });
      setPart("taskValue",
        { visible: row.showType ? true : false });
      pend("qYVITextFlowInner");
      setPart("taskValue", { textFlow: row.showType
        ? `${row.value}` : "" });
      st.rewardsData = row.GiftTable ?? null;
      mark("rewards");
      pend("itemBaseRenderInner");
      if (row.scheduletips) {
        st.buyY = 10;
        st.redY = 8;
        setPart("curValue", { visible: true });
        const color = data.curValue >= row.value
          ? 2682369 : 15926028;
        setPart("curValue", { textFlow:
          `|C:${color}&T:${data.curValue}`
          + `||C:0xe5ddcf&T:/${row.value}|` });
      }
    }
    if (0 == data.reveiveState) { // eslint-disable-line eqeqeq
      st.taskNameColor = 8420211;
      st.buyEnabled = false;
      st.buyLabel = "未达标";
    } else if (1 == data.reveiveState) { // eslint-disable-line eqeqeq
      st.buyLabel = "领取奖励";
      setPart("redPoint", { visible: true });
    } else if (2 == data.reveiveState) { // eslint-disable-line eqeqeq
      setPart("receiveImg", { visible: true });
      setPart("buyButton", { visible: false });
      setPart("curValue", { visible: false });
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (skin === "OpenServerSportsWinSkin") {
    if (event === "initUI") {
      st.branch = "OpenServerSportsWin.initUI";
      eff("tabBar.itemRenderer:OpenServerSportsTabItemView");
      eff("bind:closeBtn:onClick");
      mark("closeBtn"); mark("tabBar");
      eff("addEvent:tabBar.CHANGE->updatePag");
      for (const p of ["post_26_28", "post_25_1",
          "post_25_2", "post_25_3", "post_25_4",
          "post_25_5"])
        eff(`observe:${p}->getAllTabList`);
    } else if (event === "open") {
      st.branch = "OpenServerSportsWin.open";
      winOpen();
    } else if (event === "getAllTabList") {
      st.branch = "OpenServerSportsWin.getAllTabList";
      if (params.selectIdx !== undefined)
        st.selectIdx = params.selectIdx;
      if (params.firstEnter !== undefined)
        st.firstEnter = params.firstEnter;
      if (params.actIdIdx !== undefined)
        st.actIdIdx = params.actIdIdx;
      if (!st.curPanel)
        st.curPanel = "app.OpenServerSportsView";
      getAllTabList();
    } else if (event === "updatePag") {
      st.branch = "OpenServerSportsWin.updatePag";
      if (params.selectedIndex !== undefined)
        st.selectedIndex = params.selectedIndex;
      st.selectIdx = st.selectedIndex;
      const item = st.tabs?.[st.selectedIndex] ?? null;
      if (item && st.curPanel) {
        eff(`curPanel.updateViewInfo:${item.actId}`
          + "(scrollV=0)");
        st.panelActId = item.actId;
        st.scrollV = 0;
      }
      updateDisposableredpoint();
    } else if (event === "updateDisposableredpoint") {
      st.branch = "OpenServerSportsWin"
        + ".updateDisposableredpoint";
      updateDisposableredpoint();
    } else if (event === "onClick") {
      st.branch = "OpenServerSportsWin.onClick";
      if ((params.target ?? "closeBtn") === "closeBtn")
        eff("close:win");
    } else if (event === "close") {
      st.branch = "OpenServerSportsWin.close";
      eff("MouseScroller.unbind:btnScroller");
      eff("unbind:closeBtn");
      eff("removeEvent:tabBar.CHANGE");
      if (st.curPanel)
        eff("curPanel:Naoc+close(引用不置空)");
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "OpenServerSportsItemSkin") {
    if (event === "childrenCreated") {
      st.branch = "OpenServerSportsItemView"
        + ".childrenCreated";
      eff("rewards.itemRenderer:ItemBase");
      eff("bind:buyButton:onTouch");
      mark("rewards"); mark("buyButton");
    } else if (event === "dataChanged") {
      st.branch = "OpenServerSportsItemView.dataChanged";
      itemDataChanged();
    } else if (event === "onTouch") {
      st.branch = "OpenServerSportsItemView.onTouch";
      const data = params.data ?? st.itemData;
      if (!data) {
        throwAt("onTouch:data.activityID");
      } else {
        pend("send_25_1Inner");
        eff(`send_25_1:${data.activityID}`
          + `:cSportsReveive(15):[${data.levelIndex}]`
          + "透出(writeInt恒真分支)");
      }
    } else if (event === "$onRemoveFromStage") {
      st.branch = "OpenServerSportsItemView"
        + ".$onRemoveFromStage";
      eff("unbind:buyButton");
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (event === "open") {
    st.branch = "OpenServerSportsView.open";
    viewOpen();
  } else if (event === "updateView") {
    st.branch = "OpenServerSportsView.updateView";
    updateView(params.actId ?? st.panelActId
      ?? st.actId);
  } else if (event === "updateViewInfo") {
    st.branch = "OpenServerSportsView.updateViewInfo";
    st.scrollV = 0;
    mark("sportsScroller");
    updateView(params.actId ?? st.panelActId);
  } else if (event === "updateInfo") {
    st.branch = "OpenServerSportsView.updateInfo";
    if (params.actId !== undefined)
      st.actId = params.actId;
    if (0 != st.actId) updateView(st.actId); // eslint-disable-line eqeqeq
    else eff("updateInfo:actId=0无-op");
  } else if (event === "updateCDTime") {
    st.branch = "OpenServerSportsView.updateCDTime";
    if (params.cdTime !== undefined)
      st.cdTime = params.cdTime;
    updateCDTime();
  } else if (event === "close") {
    st.branch = "OpenServerSportsView.close";
    eff("MouseScroller.unbind:sportsScroller");
    eff("removeTimer:updateCDTime");
    st.timerRunning = false;
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  return st;
}

export function openServerSportsListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List" && info.tag !== "TabBar")
      return null;
    if (id === "sportsList")
      return (data?.sportsItems ?? []).map((d) => ({
        data: d,
        skinName: "OpenServerSportsItemSkin" }));
    if (id === "tabBar")
      return (data?.tabs ?? []).map((d) => ({
        data: d,
        skinName: "ActivityPayButtonSkin" }));
    if (id === "rewards")
      return (data?.rewardsData ?? []).map((d) => ({
        data: d, skinName: "ItemBaseSkin" }));
    return null;
  };
}

export function openServerSportsSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyOpenServerSportsSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    itemCount: data.sportsItems?.length ?? 0,
    tabCount: data.tabs?.length ?? 0,
    selectedIndex: data.selectedIndex ?? null,
    panelActId: data.panelActId ?? null,
    buyLabel: data.buyLabel ?? null,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  const setImage = (item, source) => {
    if (!item || source == null) return;
    const resolved = resIndex
      ? resolveSource(resIndex, source) : null;
    item.image = { source, resolved,
      missing: resIndex
        ? source !== "" && !resolved : null,
      sourceEmpty: source === "" };
    item.source = source;
  };

  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image")
      setImage(item, p.source);
    if (p.text != null && item.tag === "Label")
      item.text = `${p.text}`;
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      visible: item.visible, state: p.state ?? null,
      textFlow: p.textFlow ?? null,
      branch: data.branch, host: data.host,
      actId: data.actId ?? null,
      panelActId: data.panelActId ?? null,
      buyLabel: data.buyLabel ?? null };
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source ?? item.source;
      if (item.tag !== "Image" || !source) continue;
      if (resolveSource(resIndex, source))
        stats.sourceHit++;
      else stats.sourceMissing++;
    }
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentPathOf = (path) => {
    let p = path;
    while (p.includes("/")) {
      p = p.slice(0, p.lastIndexOf("/"));
      if (byPath.has(p)) return p;
      const at = p.lastIndexOf("@");
      if (at > p.lastIndexOf("/")) {
        const hostPath = p.slice(0, at);
        if (byPath.has(hostPath)) return hostPath;
        p = hostPath;
      }
    }
    return null;
  };
  for (const item of list.items) {
    const parentPath = parentPathOf(item.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
