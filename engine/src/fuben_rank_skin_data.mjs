// web/fuben 排行/奖励五皮肤
// 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百六十五步):
// FubenRankSkin + FubenRankPagSkin +
// FubenRankItemSkin + FubenScoreSkin +
// FubenScoreItemSkin (副本活动积分排行
// 弹窗父窗+排行页+排行行+奖励页+奖励行;
// 游戏本体, 非外部渠道; 同目录
// FubenSkin 已于第四十五步做完,
// LabelSkinSkin/debugViewSkin 属
// DebugView 调试窗不在本步,
// achievement 四皮肤中三皮肤此前已
// 建模、MedalItemViewSkin 无宿主类
// 故本步选 fuben rank/score 组)。
// 不连服务器, send_0_23/send_26_72
// 只透出 effect 不真发。
// 盘点: EXML 共 615; 此前口径类名
// 未提及 177, 本步按 README+docs30+
// engine 全文复算本步前 178 (含
// allPlatformFuli 渠道 64 只登记
// 不推进; 与此前差 1, 算法差异如实
// 记录不硬凑, 提及法高估剩余),
// 本步五皮肤类名入仓后 172
// (另 LabelSkinSkin 本步提及登记扣 1)。
// 入口核旧: FuBenView fbLabel2/boxImage
// 点击 open(FuBenRankView,
// myRankParam[0]=我的积分,
// myRankParam[1]=我的排名,
// ISYR.PActivity3=3, currentActId 或
// 沙巴克固定 26)。详情配置
// getActivityConfigById(actId)=
// getActivitConf (ActivitiesConf||
// PActivitiesConf||ActivitiesShowConf)
// 后 getActivityConfig(ActivityType,
// actId): Activity<Type>Config[actId]
// 在取行, 不在回退整表 (怪癖: 整表
// 无 rankAward 字段则奖励页不开)。
// 皮肤与宿主核旧 EXML + main.min.js
// (引用数=EXML 精确引用, 不含自身
// class 与 skin-index.json):
// - FubenRankSkin (456x580, EXML 0/
//   JS skinName 1): dragDropUI
//   UIViewFrame skinName=
//   ViewBgWin4Skin 431x578/tabBar
//   itemRendererSkinName=
//   CommonTarBtnWinSkin2 竖排 gap4
//   (项 CommonTabBarWin.dataChanged:
//   txtIcon1=data+"1"/txtIcon2=
//   data+"2", 无 data 守卫拼
//   undefined1)/myRank/myScore/
//   myShaBakScore 空文本同 y521
//   (myScore 与 myShaBakScore 同
//   right65 重叠靠显隐互斥)/
//   pagGroup 382x450 空组 (子页
//   程序 addChild, EXML 无引用)。
//   宿主 app.FuBenRankView ctor
//   scoreRank/rankReward/rcorReward/
//   killReward=null (actId/pagAry
//   ctor 不初始化)。initUI:
//   dragDropUI.setParent, tabBar
//   itemRenderer=CommonTabBarWin,
//   CHANGE->updatePag。open(...e):
//   先 myShaBakScore.text=""/myRank
//   +myScore 显/myShaBakScore 隐,
//   e[2]==PActivity3(3) 才: actId=
//   e[3]; actId 11(BOSS_ID)/24
//   (KuaFu_BOSS_ID)/38
//   (EscapeFromTrial_ID) pagAry=
//   [scoreRank,rankReward] 页签图
//   [actpm_tab_pm,actpm_tab_jf],
//   否则加 rcorReward 与
//   actpm_tab_jl 三页签 (26 沙巴克
//   亦三页签); tabBar 数据/选中 0/
//   updatePag/updateMyRank(e)/
//   观察 post_MyRankData, actId26
//   另观察 post_shaBakNextArard
//   (旧拼写)。e[2] 非 3: 除三标签
//   复位外全残留 (actId/pagAry/
//   页签/标题/子页显隐不动)。
//   updatePag: 逐 pagAry, 选中项
//   不存在才 openPag 创建 (已创建
//   只 visible=true 不重开, 排行页
//   切回不重拉、靠其 5 秒定时),
//   dragDropUI.setTitle(子页 name),
//   actId26 另 setLabVis(选中下标);
//   非选中已创建子页隐藏。selected-
//   Index 越界: 全子页隐藏、标题
//   残留; pagAry 未初始化/null
//   读 length 抛。setLabVis: 0/1
//   myRank+myScore 显 myShaBak 隐,
//   2 反之, 其他下标无-op。
//   openPag scoreRank: new
//   FubenRankPagView name=积分排行
//   addChild open(actId), actId26
//   setLabVis(0)。rankReward: new
//   FubenScoreView name=排名奖励,
//   conf=getActivityConfigById,
//   conf&&conf.rankAward 才 rows=
//   for-in rankAward 逐行 push
//   (整数键升序), actId38 另 push
//   {rank:参与奖, awards:
//   conf.partakeAward} (缺失 awards
//   undefined), open(rows, actId26?
//   行会排名:排名, actId26?
//   会长、副会长奖励:奖励);
//   conf/rankAward 缺失子页已创建
//   但 open 不调用 (标签停皮肤
//   默认积分/奖励、列表无数据,
//   切页签只显隐不补开)。rcor-
//   Reward: name=积分奖励,
//   phaseAward 同理 open(rows,积分,
//   奖励), actId26 setLabVis(2)。
//   killReward 分支: name=击杀奖励
//   killaward open(rows,"",奖励),
//   但 pagAry 从不含 killReward,
//   经页签不可达 (死分支照录,
//   本层 openPag 事件可直达核对)。
//   updateMyRank(e): myRank=actId26?
//   "我的行会排名:"+e[1]:
//   "我的排名："+e[1], myScore=
//   actId26?"我的行会积分:"+e[0]:
//   "我的积分："+e[0] (e 缺失读
//   e[1] 抛, myRank 先赋值顺序
//   照录)。updateShaBakBoxSorce
//   (旧拼写): myShaBakScore=
//   "我的积分："+e[0]。close: 父类
//   close 传整个 arguments 数组作
//   单参, $onClose, 解绑 CHANGE,
//   tabBar.dataProvider=null,
//   dragDropUI.destroy 后置 null,
//   逐 pagAry 已创建子页 close,
//   pagAry=null (actId/子页引用/
//   三标签文本不重置; pagAry null
//   时 close 在子页关闭前抛)。
// - FubenRankPagSkin (382x450, EXML
//   0/JS 1): label1 排名/label2 积分
//   /label3 角色名称 (皮肤静态)/
//   Scroller>list itemRendererSkin-
//   Name 误写 FubenScoreItemSkin
//   (运行时 open 覆盖为
//   FubenRankItemSkin, 照录)。
//   宿主 app.FubenRankPagView ctor
//   _actID=0。open(...e): e[0] 真
//   才 _actID=e[0] (假残留),
//   label1=排名, label3=_actID26?
//   行会名:角色名 (language_Friend
//   _Txt0, 与皮肤静态角色名称
//   不同), label2=积分, list 项
//   FubenRankItemView+皮肤覆盖,
//   新 ArrayCollection, 观察
//   post_s_0_71->setRankListData 与
//   post_26_86->updateShabakRank-
//   List (每次 open 都 HFTK, 去重
//   pending); 定时器已存在
//   (KHNO.RTXtZF 真) 则不立即拉
//   也不重设定时, 否则 sendRank()
//   +每 5000ms 重复 sendRank。
//   sendRank: _actID26 ->
//   send_26_72(RankDetailType.
//   CrossServerShabak,50) 透出;
//   否则 conf=getActivitConf
//   (currentActId): conf 在且
//   ActivityType 为 Inspire(8)/
//   WorldBoss(25) -> send_0_23
//   (wboss=1002,50,null,0);
//   NightVoma(11)->1003,
//   CrossServerChaos(17)->1005
//   (CrossServerChaosRank),
//   CrossServerBoss(19)->1006,
//   CrossServerNightVoma(18)->
//   1007, EscapeFromTrial(26)->
//   1008 (CrossServerEscapeFrom-
//   Trial), 其余含 conf 缺失 ->
//   rtScore=1001。setRankListData
//   (e): e[0] 在 [1001,1002,1003,
//   1005,1006,1007,1008] 才
//   replaceAll(e[1].list) (e[1]
//   缺失读 list 抛), 其他类型
//   忽略旧列表残留。updateShabak-
//   RankList(t): 无条件
//   replaceAll(t) (非 26 页亦
//   订阅照录)。close: $onClose,
//   KHNO.removeAll (定时清),
//   dataProvider=null (标签/旧行
//   状态残留, 本层 listData=null
//   显形)。
// - FubenRankItemSkin (380x39, EXML
//   0/JS 1): bg bg_quyu_1/rankImage
//   Act_pm_1/numLabel 空/label1 空
//   /label2 空。宿主 app.FubenRank-
//   ItemView.dataChanged 无守卫:
//   bg=itemIndex%2==1?bg_quyu_1:
//   bg_quyu_2 (奇数行 _1 与多数
//   列表相反照录), numLabel/
//   rankImage 先隐; data.rank
//   ==1/2/3 (松散相等, 字符串
//   "1" 亦中) rankImage 显 source
//   Act_pm_N, label1/label2
//   textColor 依次 0xeee104/
//   0xff1ac2/0x28ee01; 否则
//   numLabel 显 text=rank+"" (缺失
//   "undefined"), 颜色 0xe5ddcf。
//   label1=data.name, label2=
//   data.level 直赋; rankModel.
//   type==CrossServerEscapeFrom-
//   Trial(1008) 时 EscapeRoleInfo
//   含 data.playerId 则 label2=
//   已逃脱 (EscapeRoleInfo 缺失
//   读 indexOf 抛, 在标签赋值后)。
//   data 缺失在 bg/显隐重置后读
//   data.rank 抛。
// - FubenScoreSkin (382x450, EXML 0/
//   JS 1): label1 积分/label2 奖励/
//   rankLabel0/rankLabel1 空文本
//   (宿主从不赋值, 静态残留)/
//   Scroller>list itemRendererSkin-
//   Name=FubenScoreItemSkin。
//   宿主 app.FubenScoreView.open
//   (...e): list 项 FubenScoreItem-
//   View+同名皮肤, dataProvider=
//   ArrayCollection(e[0]) (e[0]
//   缺失内层 pending), label1=e[1]
//   label2=e[2] 直赋 (缺失文本
//   undefined)。close: 父类 close
//   传 arguments 数组, $onClose,
//   list.dataProvider=null。
// - FubenScoreItemSkin (380x78, EXML
//   2/JS 1): bg bg_quyu_1/rankImage
//   Act_pm_1 visible=false (宿主
//   从不碰, 前三名亦不显奖牌图
//   照录)/numLabel 静态"60"/
//   list itemRendererSkinName=
//   ItemBaseSkin 横排。宿主 app.
//   FubenScoreItemView.dataChanged
//   无守卫: bg 奇偶同排行行,
//   numLabel.visible=true 恒显,
//   text=data.rank?rank+"":value+""
//   (rank=0/空串落 value, 两缺
//   "undefined"; rankAward 行
//   rank 为字符串、phaseAward 行
//   只有 value); awards 列表:
//   this.array 已在 replaceAll
//   (data.awards), 否则新建
//   ArrayCollection(data.awards)+
//   itemRenderer=ItemBase (awards
//   缺失内层 pending); data 缺失
//   在 bg/numLabel 显后读
//   data.rank 抛。$onRemoveFrom-
//   Stage: array=null (下次
//   dataChanged 重建)。
// 真实配置 (check 注入不入仓):
// actId38 type26 Activity26Config
// [38] rankAward 5 行+partakeAward,
// actId4 type3 Activity3Config[4]
// rankAward4/phaseAward8, actId11
// type8 killaward1, actId26 type21
// (沙巴克, Activity21Config 无
// [26] 行回退整表无 rankAward)。
// 未核清: dragDropUI.setTitle 在
// ViewBgWin4Skin 的 txt_name 落点、
// CommonTarBtnWinSkin2 项内结构、
// ItemBase 项渲染、HFTK 观察去重、
// KHNO 定时器存在判定、Array-
// Collection(undefined) 内层、
// post_s_0_71/post_26_86 服务端
// 行形状 (rank/name/level/
// playerId)、EscapeRoleInfo 来源。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null,
    extra = {}) =>
  ({ source, text, visible, ...extra });

export const FUBEN_RANK_TEXT = {
  scoreRank: "积分排行", // language_FuBen_Text1
  myScore: "我的积分", // language_FuBen_Text3
  rankReward: "排名奖励", // language_FuBen_Text5
  scoreReward: "积分奖励", // language_FuBen_Text6
  myRank: "我的排名：", // language_FuBen_Text7
  score: "积分", // language_FuBen_Text8
  reward: "奖励", // language_FuBen_Text9
  rank: "排名", // language_FuBen_Text10
  killReward: "击杀奖励", // language_FuBen_Text15
  roleName: "角色名", // language_Friend_Txt0
  guildName: "行会名",
  guildRankHead: "行会排名",
  guildRewardHead: "会长、副会长奖励",
  myGuildRank: "我的行会排名:",
  myGuildScore: "我的行会积分:",
  partake: "参与奖", // language_Common_248
  escaped: "已逃脱", // language_Common_249
};
export const FUBEN_RANK_COLOR = {
  1: 0xeee104, 2: 0xff1ac2, 3: 0x28ee01,
  other: 0xe5ddcf,
};
// RankDetailType 实值 (sendRank/setRankListData)
export const FUBEN_RANK_TYPE = {
  rtScore: 1001, wboss: 1002, NightVoma: 1003,
  CrossServerChaosRank: 1005,
  CrossServerBoss: 1006,
  CrossServerNightVoma: 1007,
  CrossServerEscapeFromTrial: 1008,
};

// 合成样本 (结构仿 Activity26Config[38]/
// Activity3Config[4] 行形状, 非真实数据;
// 真实配置 check 时注入)。
export const FUBEN_RANK_SAMPLE_DATA = {
  detailConf: {
    rankAward: {
      1: { rank: "1", value: 1,
        awards: [{ id: 261, type: 0, count: 1 }] },
      2: { rank: "2", value: 2,
        awards: [{ id: 421, type: 0, count: 2 }] },
      3: { rank: "3", value: 3,
        awards: [{ id: 475, type: 0, count: 1 }] },
    },
    phaseAward: {
      1: { value: 50,
        awards: [{ id: 314, type: 0, count: 1 }] },
      2: { value: 100,
        awards: [{ id: 314, type: 0, count: 2 }] },
    },
    partakeAward: [{ id: 1239, type: 0, count: 1 }],
  },
  rankRows: [
    { rank: 1, name: "合成甲", level: 1000, playerId: 11 },
    { rank: 2, name: "合成乙", level: 900, playerId: 12 },
    { rank: 3, name: "合成丙", level: 800, playerId: 13 },
    { rank: 4, name: "合成丁", level: 700, playerId: 14 },
  ],
};

export const FUBEN_RANK_SKINS = {
  FubenRankSkin: S(456, 580,
    "app.FuBenRankView", 0, 1, {
      dragDropUI: P(),
      tabBar: P(),
      myRank: P(null, ""),
      myScore: P(null, ""),
      myShaBakScore: P(null, ""),
      pagGroup: P(),
    }),
  FubenRankPagSkin: S(382, 450,
    "app.FubenRankPagView", 0, 1, {
      label1: P(null, "排名"),
      label2: P(null, "积分"),
      label3: P(null, "角色名称"),
      list: P(),
    }),
  FubenRankItemSkin: S(380, 39,
    "app.FubenRankItemView", 0, 1, {
      bg: P("bg_quyu_1"),
      rankImage: P("Act_pm_1"),
      numLabel: P(null, ""),
      label1: P(null, ""),
      label2: P(null, ""),
    }),
  FubenScoreSkin: S(382, 450,
    "app.FubenScoreView", 0, 1, {
      label1: P(null, "积分"),
      label2: P(null, "奖励"),
      rankLabel0: P(null, ""),
      rankLabel1: P(null, ""),
      list: P(),
    }),
  FubenScoreItemSkin: S(380, 78,
    "app.FubenScoreItemView", 2, 1, {
      bg: P("bg_quyu_1"),
      rankImage: P("Act_pm_1", null, false),
      numLabel: P(null, "60"),
      list: P(),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(FUBEN_RANK_SKINS))
  WANT[name] = Object.keys(meta.parts);

const PAGE_NAME = {
  scoreRank: FUBEN_RANK_TEXT.scoreRank,
  rankReward: FUBEN_RANK_TEXT.rankReward,
  rcorReward: FUBEN_RANK_TEXT.scoreReward,
  killReward: FUBEN_RANK_TEXT.killReward,
};

export function fubenRankSkinData({
  skin = "FubenRankSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = FUBEN_RANK_SKINS[skin]
    ?? FUBEN_RANK_SKINS.FubenRankSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    // 父窗状态 (ctor 只置四子页 null)
    actId: null, pagAry: null, tabData: null,
    selectedIndex: null, title: null,
    pages: { scoreRank: null, rankReward: null,
      rcorReward: null, killReward: null },
    // 排行页状态
    pagActId: 0, rankRows: null, timerRunning: false,
    // 奖励页/行状态
    scoreRows: null, itemData: null,
    awardsData: null, awardsArrayBuilt: false,
    configCounts: null,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        label: d.label ?? null,
        enabled: d.enabled ?? null,
        textColor: d.textColor ?? null,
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

  // getActivityConfigById(actId): params.detailConf
  // 注入 (显式 null=查无/整表无字段), 缺省合成样本
  const detailConfOf = () => {
    pend("getActivityConfigByIdInner");
    if (params.detailConf !== undefined)
      return params.detailConf;
    return FUBEN_RANK_SAMPLE_DATA.detailConf;
  };
  if (params.detailConf !== undefined
      || params.configCounts) {
    const c = params.detailConf;
    st.configCounts = params.configCounts ?? {
      rankAward: c?.rankAward
        ? Object.keys(c.rankAward).length : null,
      phaseAward: c?.phaseAward
        ? Object.keys(c.phaseAward).length : null,
      killaward: c?.killaward
        ? Object.keys(c.killaward).length : null,
      partakeAward: c?.partakeAward?.length ?? null,
    };
  }

  const setLabVis = (idx) => {
    if (idx === 0 || idx === 1) {
      setPart("myRank", { visible: true });
      setPart("myScore", { visible: true });
      setPart("myShaBakScore", { visible: false });
    } else if (idx === 2) {
      setPart("myRank", { visible: false });
      setPart("myScore", { visible: false });
      setPart("myShaBakScore", { visible: true });
    }
  };

  const openScorePage = (key, rows, label1, label2) => {
    const pg = st.pages[key];
    pg.opened = true;
    pg.rows = rows ?? null;
    pg.label1 = label1;
    pg.label2 = label2;
    pend("itemBaseRenderInner");
    if (rows === undefined)
      pend("arrayCollectionUndefinedInner");
  };

  const openPag = (key) => {
    const pg = { name: PAGE_NAME[key], visible: false,
      opened: false, rows: null,
      label1: null, label2: null, actId: null };
    st.pages[key] = pg;
    eff(`pagGroup.addChild:${key}`);
    if (key === "scoreRank") {
      pg.opened = true;
      pg.actId = st.actId;
      pg.label1 = FUBEN_RANK_TEXT.rank;
      pg.label3 = st.actId === 26
        ? FUBEN_RANK_TEXT.guildName
        : FUBEN_RANK_TEXT.roleName;
      pg.label2 = FUBEN_RANK_TEXT.score;
      eff(`FubenRankPagView.open:${st.actId}`);
      if (st.actId === 26) setLabVis(0);
      return;
    }
    const conf = detailConfOf();
    if (key === "rankReward") {
      if (conf && conf.rankAward) {
        const rows = [];
        for (const k in conf.rankAward)
          rows.push(conf.rankAward[k]);
        if (st.actId === 38)
          rows.push({ rank: FUBEN_RANK_TEXT.partake,
            awards: conf.partakeAward });
        openScorePage(key, rows,
          st.actId === 26
            ? FUBEN_RANK_TEXT.guildRankHead
            : FUBEN_RANK_TEXT.rank,
          st.actId === 26
            ? FUBEN_RANK_TEXT.guildRewardHead
            : FUBEN_RANK_TEXT.reward);
      }
      if (st.actId === 26) setLabVis(1);
    } else if (key === "rcorReward") {
      if (conf && conf.phaseAward) {
        const rows = [];
        for (const k in conf.phaseAward)
          rows.push(conf.phaseAward[k]);
        openScorePage(key, rows,
          FUBEN_RANK_TEXT.score,
          FUBEN_RANK_TEXT.reward);
      }
      if (st.actId === 26) setLabVis(2);
    } else if (key === "killReward") {
      // 死分支: pagAry 从不含 killReward
      if (conf && conf.killaward) {
        const rows = [];
        for (const k in conf.killaward)
          rows.push(conf.killaward[k]);
        openScorePage(key, rows, "",
          FUBEN_RANK_TEXT.reward);
      }
    }
  };

  const updatePag = () => {
    if (!st.pagAry) {
      throwAt("updatePag:pagAry.length");
      return;
    }
    for (let t = 0; t < st.pagAry.length; t++) {
      const key = st.pagAry[t];
      if (t === st.selectedIndex) {
        if (!st.pages[key]) openPag(key);
        st.pages[key].visible = true;
        st.title = st.pages[key].name;
        mark("dragDropUI");
        mark("pagGroup");
        pend("setTitleInner");
        if (st.actId === 26) setLabVis(t);
      } else if (st.pages[key]) {
        st.pages[key].visible = false;
      }
    }
  };

  const updateMyRank = (e) => {
    if (!e) {
      throwAt("updateMyRank:e[1]");
      return;
    }
    setPart("myRank", { text: st.actId === 26
      ? `${FUBEN_RANK_TEXT.myGuildRank}${e[1]}`
      : `${FUBEN_RANK_TEXT.myRank}${e[1]}` });
    setPart("myScore", { text: st.actId === 26
      ? `${FUBEN_RANK_TEXT.myGuildScore}${e[0]}`
      : `${FUBEN_RANK_TEXT.myScore}：${e[0]}` });
  };

  const parentOpen = () => {
    const e = params.arg ?? [];
    setPart("myShaBakScore",
      { text: "", visible: false });
    setPart("myRank", { visible: true });
    setPart("myScore", { visible: true });
    if (e[2] !== 3) return; // 非 PActivity3 全残留
    st.actId = e[3];
    const two = st.actId === 11 || st.actId === 24
      || st.actId === 38;
    st.pagAry = two
      ? ["scoreRank", "rankReward"]
      : ["scoreRank", "rankReward", "rcorReward"];
    st.tabData = two
      ? ["actpm_tab_pm", "actpm_tab_jf"]
      : ["actpm_tab_pm", "actpm_tab_jf",
        "actpm_tab_jl"];
    mark("tabBar");
    pend("commonTarBtnWinSkin2Inner");
    st.selectedIndex = 0;
    updatePag();
    if (st.threw) return;
    updateMyRank(e);
    eff("observe:post_MyRankData->updateMyRank");
    pend("observeDedupInner");
    if (st.actId === 26)
      eff("observe:post_shaBakNextArard"
        + "->updateShaBakBoxSorce");
  };

  const sendRank = () => {
    if (st.pagActId === 26) {
      eff("send_26_72:CrossServerShabak,50透出");
      return;
    }
    const conf = params.currentActConf !== undefined
      ? params.currentActConf : null;
    pend("getActivitConfInner");
    const type = conf?.ActivityType;
    let rankType;
    if (conf && (type === 8 || type === 25))
      rankType = FUBEN_RANK_TYPE.wboss;
    else if (conf && type === 11)
      rankType = FUBEN_RANK_TYPE.NightVoma;
    else if (conf && type === 17)
      rankType = FUBEN_RANK_TYPE.CrossServerChaosRank;
    else if (conf && type === 19)
      rankType = FUBEN_RANK_TYPE.CrossServerBoss;
    else if (conf && type === 18)
      rankType = FUBEN_RANK_TYPE.CrossServerNightVoma;
    else if (conf && type === 26)
      rankType = FUBEN_RANK_TYPE
        .CrossServerEscapeFromTrial;
    else rankType = FUBEN_RANK_TYPE.rtScore;
    eff(`send_0_23:${rankType},50,null,0透出`);
  };

  const pagOpen = () => {
    const e = params.arg ?? [];
    if (e[0]) st.pagActId = e[0];
    else if (params.actId !== undefined)
      st.pagActId = params.actId;
    setPart("label1", { text: FUBEN_RANK_TEXT.rank });
    setPart("label3", { text: st.pagActId === 26
      ? FUBEN_RANK_TEXT.guildName
      : FUBEN_RANK_TEXT.roleName });
    setPart("label2", { text: FUBEN_RANK_TEXT.score });
    mark("list");
    eff("list.itemRenderer:FubenRankItemView"
      + "/FubenRankItemSkin(覆盖EXML误写"
      + "FubenScoreItemSkin)");
    st.rankRows = [];
    eff("observe:post_s_0_71->setRankListData");
    eff("observe:post_26_86->updateShabakRankList");
    pend("observeDedupInner");
    pend("timerExistsInner");
    if (params.timerExists) {
      st.timerRunning = true;
    } else {
      sendRank();
      eff("timer:5000:sendRank(repeat)");
      st.timerRunning = true;
    }
  };

  const rankItemChanged = () => {
    const data = params.data !== undefined
      ? params.data : st.itemData;
    st.itemData = data ?? null;
    const idx = params.itemIndex ?? 0;
    setPart("bg", { source: idx % 2 === 1
      ? "bg_quyu_1" : "bg_quyu_2" });
    setPart("numLabel", { visible: false });
    setPart("rankImage", { visible: false });
    if (!data) {
      throwAt("dataChanged:data.rank");
      return;
    }
    const rank = data.rank;
    // eslint-disable-next-line eqeqeq
    if (rank == 1 || rank == 2 || rank == 3) {
      const n = Number(rank);
      setPart("rankImage",
        { visible: true, source: `Act_pm_${n}` });
      setPart("label1",
        { textColor: FUBEN_RANK_COLOR[n] });
      setPart("label2",
        { textColor: FUBEN_RANK_COLOR[n] });
    } else {
      setPart("numLabel",
        { visible: true, text: `${rank}` });
      setPart("label1",
        { textColor: FUBEN_RANK_COLOR.other });
      setPart("label2",
        { textColor: FUBEN_RANK_COLOR.other });
    }
    setPart("label1", { text: data.name });
    setPart("label2", { text: data.level });
    if (params.rankModelType
        === FUBEN_RANK_TYPE
          .CrossServerEscapeFromTrial) {
      const info = params.escapeRoleInfo;
      if (!info) {
        pend("escapeRoleInfoInner");
        throwAt("dataChanged:EscapeRoleInfo.indexOf");
        return;
      }
      if (info.indexOf(data.playerId) > -1)
        setPart("label2",
          { text: FUBEN_RANK_TEXT.escaped });
    }
  };

  const scoreItemChanged = () => {
    const data = params.data !== undefined
      ? params.data : st.itemData;
    st.itemData = data ?? null;
    const idx = params.itemIndex ?? 0;
    setPart("bg", { source: idx % 2 === 1
      ? "bg_quyu_1" : "bg_quyu_2" });
    setPart("numLabel", { visible: true });
    if (!data) {
      throwAt("dataChanged:data.rank");
      return;
    }
    setPart("numLabel", { text: data.rank
      ? `${data.rank}` : `${data.value}` });
    st.awardsData = data.awards ?? null;
    mark("list");
    pend("itemBaseRenderInner");
    if (data.awards === undefined)
      pend("arrayCollectionUndefinedInner");
    if (st.awardsArrayBuilt) {
      eff("awardsArray.replaceAll");
    } else {
      st.awardsArrayBuilt = true;
      eff("list.itemRenderer:ItemBase");
    }
    // rankImage 宿主从不赋值, 皮肤默认隐
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (skin === "FubenRankSkin") {
    if (event === "open") {
      st.branch = "FuBenRankView.open";
      parentOpen();
    } else if (event === "updatePag") {
      st.branch = "FuBenRankView.updatePag";
      if (params.selectedIndex !== undefined)
        st.selectedIndex = params.selectedIndex;
      if (params.actId !== undefined)
        st.actId = params.actId;
      updatePag();
    } else if (event === "openPag") {
      st.branch = "FuBenRankView.openPag";
      if (params.actId !== undefined)
        st.actId = params.actId;
      openPag(params.page);
    } else if (event === "updateMyRank") {
      st.branch = "FuBenRankView.updateMyRank";
      if (params.actId !== undefined)
        st.actId = params.actId;
      updateMyRank(params.arg);
    } else if (event === "updateShaBakBoxSorce") {
      st.branch = "FuBenRankView.updateShaBakBoxSorce";
      const e = params.arg;
      if (!e) throwAt("updateShaBakBoxSorce:e[0]");
      else setPart("myShaBakScore", { text:
        `${FUBEN_RANK_TEXT.myScore}：${e[0]}` });
    } else if (event === "close") {
      st.branch = "FuBenRankView.close";
      eff("unbind:tabBar:CHANGE");
      st.tabData = null;
      eff("dragDropUI.destroy");
      if (!st.pagAry) {
        throwAt("close:pagAry.length");
      } else {
        for (const key of st.pagAry)
          if (st.pages[key])
            eff(`close:${key}`);
        st.pagAry = null;
      }
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "FubenRankPagSkin") {
    if (event === "open") {
      st.branch = "FubenRankPagView.open";
      pagOpen();
    } else if (event === "sendRank") {
      st.branch = "FubenRankPagView.sendRank";
      if (params.actId !== undefined)
        st.pagActId = params.actId;
      sendRank();
    } else if (event === "setRankListData") {
      st.branch = "FubenRankPagView.setRankListData";
      const e = params.arg;
      const ok = [1001, 1002, 1003, 1005,
        1006, 1007, 1008];
      if (e && ok.includes(e[0])) {
        if (!e[1]) {
          throwAt("setRankListData:e[1].list");
        } else {
          st.rankRows = e[1].list ?? null;
          mark("list");
          if (e[1].list === undefined)
            pend("arrayCollectionUndefinedInner");
        }
      }
    } else if (event === "updateShabakRankList") {
      st.branch = "FubenRankPagView"
        + ".updateShabakRankList";
      st.rankRows = params.arg ?? null;
      mark("list");
      if (params.arg === undefined)
        pend("arrayCollectionUndefinedInner");
    } else if (event === "close") {
      st.branch = "FubenRankPagView.close";
      eff("KHNO.removeAll");
      st.timerRunning = false;
      st.rankRows = null;
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "FubenRankItemSkin") {
    if (event === "dataChanged") {
      st.branch = "FubenRankItemView.dataChanged";
      rankItemChanged();
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "FubenScoreSkin") {
    if (event === "open") {
      st.branch = "FubenScoreView.open";
      const e = params.arg ?? [];
      mark("list");
      eff("list.itemRenderer:FubenScoreItemView"
        + "/FubenScoreItemSkin");
      st.scoreRows = e[0] ?? null;
      if (e[0] === undefined)
        pend("arrayCollectionUndefinedInner");
      pend("itemBaseRenderInner");
      setPart("label1", { text: e[1] });
      setPart("label2", { text: e[2] });
      // rankLabel0/1 宿主从不赋值
    } else if (event === "close") {
      st.branch = "FubenScoreView.close";
      st.scoreRows = null;
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "FubenScoreItemSkin") {
    if (event === "dataChanged") {
      st.branch = "FubenScoreItemView.dataChanged";
      scoreItemChanged();
    } else if (event === "removeFromStage") {
      st.branch = "FubenScoreItemView"
        + ".$onRemoveFromStage";
      st.awardsArrayBuilt = false;
      st.awardsData = null;
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  return st;
}

export function fubenRankListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List" && info.tag !== "TabBar")
      return null;
    if (data?.skinName === "FubenRankSkin"
        && id === "tabBar")
      return (data.tabData ?? []).map((d) => ({
        data: d,
        skinName: "CommonTarBtnWinSkin2" }));
    if (data?.skinName === "FubenRankPagSkin"
        && id === "list")
      return (data.rankRows ?? []).map((d) => ({
        data: d, skinName: "FubenRankItemSkin" }));
    if (data?.skinName === "FubenScoreSkin"
        && id === "list")
      return (data.scoreRows ?? []).map((d) => ({
        data: d, skinName: "FubenScoreItemSkin" }));
    if (data?.skinName === "FubenScoreItemSkin"
        && id === "list")
      return (data.awardsData ?? []).map((d) => ({
        data: d, skinName: "ItemBaseSkin" }));
    return null;
  };
}

export function fubenRankSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyFubenRankSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    actId: data.actId ?? data.pagActId ?? null,
    title: data.title ?? null,
    tabCount: data.tabData?.length ?? 0,
    rankCount: data.rankRows?.length ?? 0,
    scoreCount: data.scoreRows?.length ?? 0,
    awardsCount: data.awardsData?.length ?? 0,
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
  const stamp = (item, p) => {
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      visible: item.visible, state: p.state ?? null,
      textFlow: p.textFlow ?? null,
      label: p.label ?? null,
      enabled: p.enabled ?? null,
      textColor: p.textColor ?? null,
      branch: data.branch, host: data.host,
      actId: data.actId ?? data.pagActId ?? null,
      title: data.title ?? null };
  };
  const applyPart = (item, p) => {
    if (!item || !p) return;
    if (p.source != null && item.tag === "Image")
      setImage(item, p.source);
    if (p.text != null
        && (item.tag === "Label"
          || item.tag === "BitmapLabel"))
      item.text = `${p.text}`;
    if (p.textColor != null) item.textColor = p.textColor;
    if (p.label != null && item.button)
      item.button.label = p.label;
    if (p.visible != null) item.visible = p.visible;
    stamp(item, p);
  };

  for (const [id, p] of Object.entries(data.parts))
    applyPart(byId(id), p);

  // 列表行子节点赋值: 路径 item[N]@<行皮肤>/...
  // 按行数据逐行跑对应行宿主 dataChanged 纯函数
  const rowSkin = data.skinName === "FubenRankPagSkin"
    ? "FubenRankItemSkin"
    : data.skinName === "FubenScoreSkin"
      ? "FubenScoreItemSkin" : null;
  const rows = data.skinName === "FubenRankPagSkin"
    ? data.rankRows
    : data.skinName === "FubenScoreSkin"
      ? data.scoreRows : null;
  if (rowSkin && rows) {
    rows.forEach((row, idx) => {
      const rd = fubenRankSkinData({
        skin: rowSkin, event: "dataChanged",
        params: { data: row, itemIndex: idx,
          rankModelType: data.rankModelType,
          escapeRoleInfo: data.escapeRoleInfo } });
      for (const [id, p] of Object.entries(rd.parts)) {
        const item = list.items.find((i) =>
          i.id === id
          && i.path.includes(`item[${idx}]@`));
        applyPart(item, p);
        if (item) {
          item.runtimeData.rowIndex = idx;
          item.runtimeData.rowThrew = rd.threw;
        }
      }
    });
  }
  // tabBar 项 CommonTabBarWin.dataChanged:
  // txtIcon1=data+"1"/txtIcon2=data+"2"
  if (data.skinName === "FubenRankSkin"
      && data.tabData) {
    data.tabData.forEach((d, idx) => {
      for (const [id, suffix]
          of [["txtIcon1", "1"], ["txtIcon2", "2"]]) {
        const item = list.items.find((i) =>
          i.id === id
          && i.path.includes(`item[${idx}]@`));
        applyPart(item, { source: `${d}${suffix}`,
          text: null, visible: null, state: null,
          textFlow: null, label: null,
          enabled: null, textColor: null });
        if (item) item.runtimeData.rowIndex = idx;
      }
    });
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
