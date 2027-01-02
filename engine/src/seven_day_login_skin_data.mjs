// openServerGift/sevenDay 目录两皮肤
// 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百六十四步):
// SevenDayLoginViewSkin +
// SevenDayItemViewSkin
// (web/openServerGift/sevenDay 七日登录
// 面板+天数格; 游戏本体活动, 非外部渠道;
// 活动协议 sys25 此前已接入, 无新协议;
// 不连服务器, send_25_1/send_25_2 只透出
// effect 不真发)。入口核旧:
// ActivityOpenServiceConf[8] actId=10004
// name=七日登录 view=app.SevenDayLoginView
// (开服礼包父窗页签, 无 openlimit/
// redpoint 字段); conf 在
// PActivitiesConf[10004] ActivityType
// 10004 (sevenDay) Duration10 isClosed=1
// 无 description (父窗是否按 isClosed
// 隐藏 pending); 同 type 还有 actId
// 10039 (description 写消费元宝、
// Activity10004Config[10039] 七行同名
// 七天登录), 入口表无 10039, 宿主不
// 区分、按 arg actId 通用。
// 盘点: EXML 共 615, 类名未提及者本步前
// 177 (含 allPlatformFuli 渠道 64 只登记
// 不推进, 提及法高估剩余; 两皮肤上一步
// 下一步候选已提及, 故本步本身不减数),
// 本步后见 README (下一步候选只本体
// 交互层/像素对照, 无新增扣减)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML 精确引用, 不含自身 class 与
// skin-index.json):
// - SevenDayLoginViewSkin (707x538, EXML
//   引用 0/JS skinName 1): qr_bg_png 底/
//   qr_bg2 横幅/curLogin 空/Group 578x328
//   内 dayItem1-7 (app:SevenDayItemView
//   skinName=SevenDayItemViewSkin, 上排
//   1-4 下排 5-7)/dayImg qr_t2_2 (皮肤
//   默认第2天图)/Scroller>rewardList
//   itemRendererSkinName=ItemBaseSkin 横排
//   (无 gap)/receiveBtn「领取奖励」
//   btn_apay/receiveImg apay_yilingqu 隐/
//   「剩余时间：」静态/actTime 皮肤静态
//   文本「2天5时30分」(首刷前残留假
//   倒计时)。宿主 app.SevenDayLoginView:
//   ctor lastIndex=0/curIndex=0/actId=0/
//   dayInfo=[]/redPointInfo=[]/cdTime=0。
//   open(...arg): arg[0] 真才 actId=它
//   (假残留), 观察 post_25_3/25_5->
//   updateInfo (每次 open 都 HFTK, 去重
//   pending), send_25_2(actId) 无条件
//   透出 (actId 残留 0 亦发, writeInt),
//   rewardList.itemRenderer=ItemBase, 绑
//   receiveBtn->reveiveFun (旧拼写), 逐
//   dayItem1-7 setCurDay(n) (dayImg.source
//   =qr_t1_n)+dayIndex=n+绑 onClick,
//   updateInfo()。updateInfo: dayInfo=[]
//   /redPointInfo=[0x7] 先重置; e=
//   getActivityInfo(actId), e&&e.info 在
//   才: i=2..8 逐位 dayInfo.push(
//   getValueAtBit(e.info.dayInfo,i))
//   (dayInfo>> (i-1)&1, 故第 d 天读
//   dayInfo 的 d 位、bit0 不用; dayInfo
//   缺失读 0), curLogin.textFlow=qYVI(
//   replace(language_Common_103
//   「|C:0xffffff&T:活动已登录|%s|C:
//   0xffffff&T:天|」, e.info.loginDay))
//   (loginDay 缺失拼 undefined, qYVI/
//   replace 内层 pending), cdTime=
//   endTime-floor(serverTime/1000),
//   cdTime 真值才 +=floor(timer/1000) 后
//   updateCDTime 并每秒定时 (cdTime=0
//   不启定时 actTime 残留静态假文本,
//   负值照启立即清空); redDot 扫描
//   n=0..6: s=getValueAtBit(e.redDot,
//   n+2) (读 redDot 第 n+1 位), 首个
//   1==s 才 redPointInfo[n]=s 后 break
//   (至多一个天数格红点, 其余恒 0;
//   redDot 缺失全 0)。e/e.info 缺失:
//   curLogin/actTime 残留, dayInfo 空。
//   其后 a=7 缺省, 扫 dayInfo 首个
//   0==dayInfo[r] 则 a=r+1 break (全领
//   或 dayInfo 空 a=7; dayInfo 空时
//   亦落第7天); 逐 dayItem(o+1).data=
//   {receiveState:dayInfo[o] (空时
//   undefined), redInfo:redPointInfo[o]}
//   触发项 dataChanged; lastIndex=
//   curIndex, curIndex=a, refeshView(a)
//   (旧拼写)。onClick: e=
//   currentTarget.dayIndex (缺失
//   undefined), lastIndex=curIndex,
//   curIndex=e, refeshView(e)——点已领
//   天不拦截, 只切选中与奖励展示。
//   refeshView(e): receiveBtn 显/
//   receiveImg 隐先重置, lastIndex!=0
//   才 dayItem[lastIndex].setSelect
//   (false) (lastIndex 越界/undefined
//   读 undefined.setSelect 抛, 且抛在
//   选中新格前、按钮显隐已重置),
//   dayItem[e].setSelect(true) (e 越界/
//   undefined 同抛), dayImg.source=
//   qr_t2_e (e 缺失拼 qr_t2_undefined);
//   i=getActivityConfigById(actId),
//   i&&i[e] 在才 rewardList.dataProvider
//   =ArrayCollection(i[e].GiftTable)
//   (GiftTable 缺失喂 undefined 内层
//   pending), 配置/行缺失 rewardList
//   残留; n=dayInfo[e-1], 1==n 才
//   receiveBtn 隐+receiveImg 显 (未领/
//   未达标/无 info 一律按钮显, 宿主不
//   按 loginDay 禁用领取钮)。reveiveFun:
//   curIndex!=0 才: e=BagRemainConfig[7],
//   e 缺失静默无-op, 在才
//   getBagCapacity(e.bagremain) 真
//   send_25_1(actId, Operate.cBuy=12,
//   [curIndex]) 只透出 (type10004
//   sevenDay 在 writeByte 名单, conf
//   缺失不发), 假弹 IrCm(e.bagtips)
//   提示透出。updateCDTime: e=cdTime-
//   floor(timer/1000), actTime=
//   getFormatBySecond(e,TIME_FORMAT_18),
//   e<=0 停定时清空。close: 父类 close
//   传整个 arguments 数组作单参,
//   $onClose, 解绑 receiveBtn 与
//   dayItem1-7, 停定时, dayInfo=null
//   (actId/curIndex/lastIndex/redPointInfo
//   不重置, 重开 updateInfo 读
//   dayInfo.length 前已重置 [] 故不抛)。
// - SevenDayItemViewSkin (140x161, EXML
//   引用 1: ViewSkin dayItem1-7 / JS
//   skinName 0, 经 EXML skinName 属性
//   直挂): qr_p_1/qr_p_2 框/isSelect
//   qr_p_3 隐/dayImg qr_t1_1 (皮肤默认
//   第1天图, setCurDay 覆盖)/redPoint
//   common_hongdian 隐/receive
//   qr_p_yilingqu 隐。宿主
//   app.SevenDayItemView (BaseItemRender,
//   无 ctor 状态/无 childrenCreated):
//   dataChanged 无 data 守卫:
//   receive.visible=1==data.receiveState
//   (data 缺失读 data.receiveState 抛,
//   receiveState undefined 落 false),
//   redPoint.visible=1==data.redInfo;
//   isSelect/dayImg 不在 dataChanged
//   赋值 (靠 setSelect/setCurDay 外部
//   驱动, data 变更不重置选中/天图)。
//   setSelect(t): isSelect.visible=t
//   (原样直赋); setCurDay(t):
//   dayImg.source=qr_t1_t (t 缺失拼
//   qr_t1_undefined)。
// 真实配置 (check 注入不入仓):
// ActivityOpenServiceConf[8] 七日登录
// actId10004; PActivitiesConf[10004]
// type10004 Duration10 isClosed1 无
// description; Activity10004Config
// [10004] 7 行 name 七天登录
// GiftTable 各 3 件 isCheckTime1;
// BagRemainConfig[7] bagremain
// [0,16,16] bagtips 背包不足提示。
// 未核清: qYVI textFlow/replace 内层、
// ItemBase 项渲染、父窗 isClosed/
// openlimit 判定、HFTK 观察去重、
// post_25_3/25_5 触发时序、info.
// dayInfo/loginDay 与 redDot 服务端
// 语义、getBagCapacity 内层、
// GiftTable 缺失时 ArrayCollection
// (undefined) 内层。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null,
    extra = {}) =>
  ({ source, text, visible, ...extra });

// 合成样本 (结构仿 Activity10004Config 行与
// 活动 info 形状, 非真实数据; 真实配置
// check 时注入)。dayInfo 位: 第1天已领
// (bit1) 故 dayInfo=2; redDot 第2天可领
// (bit2) 故 redDot=4。
export const SEVEN_DAY_LOGIN_SAMPLE_DATA = {
  confs: {
    92004: { ActivityType: 10004, Duration: 10 },
  },
  rows: {
    92004: {
      1: { name: "合成七天登录",
        GiftTable: [{ id: 261, type: 0, count: 3 }] },
      2: { name: "合成七天登录",
        GiftTable: [{ id: 421, type: 0, count: 5 },
          { id: 2, type: 2, count: 1000 }] },
      3: { name: "合成七天登录",
        GiftTable: [{ id: 261, type: 0, count: 5 }] },
      4: { name: "合成七天登录",
        GiftTable: [{ id: 261, type: 0, count: 5 }] },
      5: { name: "合成七天登录",
        GiftTable: [{ id: 261, type: 0, count: 5 }] },
      6: { name: "合成七天登录",
        GiftTable: [{ id: 261, type: 0, count: 5 }] },
      7: { name: "合成七天登录",
        GiftTable: [{ id: 475, type: 0, count: 1 }] },
    },
  },
  info: {
    endTime: 1700000000 + 90061,
    redDot: 4,
    info: { dayInfo: 2, loginDay: 2 },
  },
  bagRemain: { bagremain: [0, 16, 16],
    bagtips: "合成背包不足" },
};

export const SEVEN_DAY_LOGIN_SKINS = {
  SevenDayLoginViewSkin: S(707, 538,
    "app.SevenDayLoginView", 0, 1, {
      curLogin: P(null, ""),
      dayItem1: P(), dayItem2: P(), dayItem3: P(),
      dayItem4: P(), dayItem5: P(), dayItem6: P(),
      dayItem7: P(),
      dayImg: P("qr_t2_2"),
      rewardList: P(),
      receiveBtn: P(null, null, null,
        { label: "领取奖励", enabled: true }),
      receiveImg: P("apay_yilingqu", null, false),
      actTime: P(null, "2天5时30分"),
    }),
  SevenDayItemViewSkin: S(140, 161,
    "app.SevenDayItemView", 1, 0, {
      isSelect: P("qr_p_3", null, false),
      dayImg: P("qr_t1_1"),
      redPoint: P("common_hongdian", null, false),
      receive: P("qr_p_yilingqu", null, false),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(SEVEN_DAY_LOGIN_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function sevenDayLoginSkinData({
  skin = "SevenDayLoginViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = SEVEN_DAY_LOGIN_SKINS[skin]
    ?? SEVEN_DAY_LOGIN_SKINS.SevenDayLoginViewSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    // View 状态
    actId: 0, lastIndex: 0, curIndex: 0,
    dayInfo: [], redPointInfo: [], cdTime: 0,
    timerRunning: false,
    dayItems: Array.from({ length: 7 }, (_, i) => ({
      dayIndex: null, receiveState: undefined,
      redInfo: undefined, selected: false,
      dayImgSource: "qr_t1_1" })),
    rewardsData: null,
    // Item 状态
    itemData: null,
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

  if (params.rowsByAct || params.confs) {
    st.configCounts = {
      confActIds: params.confs
        ? Object.keys(params.confs) : null,
      rowCounts: params.rowsByAct
        ? Object.fromEntries(Object.entries(
            params.rowsByAct).map(([k, v]) =>
            [k, v ? Object.keys(v).length : null]))
        : null,
      giftCounts: params.rowsByAct
        ? Object.fromEntries(Object.entries(
            params.rowsByAct).map(([k, v]) =>
            [k, v ? Object.values(v).map(
              (r) => r?.GiftTable?.length
                ?? null) : null]))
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
    return SEVEN_DAY_LOGIN_SAMPLE_DATA
      .confs[actId] ?? null;
  };
  const infoOf = (actId) => {
    if (params.activityInfos !== undefined)
      return params.activityInfos?.[actId] ?? null;
    if (params.activityInfo !== undefined)
      return params.activityInfo;
    return actId === 92004
      ? SEVEN_DAY_LOGIN_SAMPLE_DATA.info : null;
  };
  const rowsOf = (actId) => {
    pend("getActivityConfigByIdInner");
    if (params.rowsByAct !== undefined)
      return params.rowsByAct?.[actId] ?? null;
    if (params.rows !== undefined) return params.rows;
    return SEVEN_DAY_LOGIN_SAMPLE_DATA
      .rows[actId] ?? null;
  };

  // getFormatBySecond(e, TIME_FORMAT_18):
  // 内乘 1000 后 format_18_1 按毫秒常量除
  const format18 = (e) => {
    let rest = e * 1000;
    const d = Math.floor(rest / 86400000);
    rest -= d * 86400000;
    const h = Math.floor(rest / 3600000);
    rest -= h * 3600000;
    const m = Math.floor(rest / 60000);
    return d > 0 ? `${d}天${h}时${m}分`
      : `${h}时${m}分`;
  };
  // MathUtils.getValueAtBit(v, i) =
  // v >> (i-1) & 1 (缺失读 0)
  const bitAt = (v, i) => (v >> (i - 1)) & 1;

  const updateCDTime = () => {
    const e = st.cdTime
      - Math.floor((params.timerMs ?? 0) / 1000);
    setPart("actTime", { text: format18(e) });
    if (0 >= e) {
      st.timerRunning = false;
      eff("removeTimer:updateCDTime");
      setPart("actTime", { text: "" });
    }
  };

  const refeshView = (e) => {
    setPart("receiveBtn", { visible: true });
    setPart("receiveImg", { visible: false });
    if (0 != st.lastIndex) { // eslint-disable-line eqeqeq
      const last = st.dayItems[st.lastIndex - 1];
      if (!last) {
        throwAt("refeshView:dayItem[lastIndex]"
          + ".setSelect");
        return false;
      }
      last.selected = false;
      mark(`dayItem${st.lastIndex}`);
    }
    const cur = st.dayItems[e - 1];
    if (!cur) {
      throwAt("refeshView:dayItem[e].setSelect");
      return false;
    }
    cur.selected = true;
    mark(`dayItem${e}`);
    setPart("dayImg", { source: `qr_t2_${e}` });
    const i = rowsOf(st.actId);
    if (i && i[e]) {
      st.rewardsData = i[e].GiftTable ?? null;
      mark("rewardList");
      pend("itemBaseRenderInner");
      if (!i[e].GiftTable)
        pend("giftTableMissingInner");
    }
    const n = st.dayInfo?.[e - 1];
    if (1 == n) { // eslint-disable-line eqeqeq
      setPart("receiveBtn", { visible: false });
      setPart("receiveImg", { visible: true });
    }
    return true;
  };

  const updateInfo = () => {
    st.dayInfo = [];
    st.redPointInfo = [0, 0, 0, 0, 0, 0, 0];
    const e = infoOf(st.actId);
    if (e && e.info) {
      for (let i = 2; 8 >= i; i++)
        st.dayInfo.push(bitAt(e.info.dayInfo, i));
      pend("qYVITextFlowInner");
      pend("replaceInner");
      setPart("curLogin", { textFlow:
        "|C:0xffffff&T:活动已登录|"
        + `${e.info.loginDay}`
        + "|C:0xffffff&T:天|" });
      st.cdTime = e.endTime
        - Math.floor((params.serverTimeMs
          ?? 1700000000000) / 1000);
      if (st.cdTime) {
        st.cdTime += Math.floor(
          (params.timerMs ?? 0) / 1000);
        updateCDTime();
        eff("removeTimer:updateCDTime");
        eff("timer:1000:updateCDTime");
        st.timerRunning = true;
        if (st.cdTime
            - Math.floor((params.timerMs ?? 0)
              / 1000) <= 0)
          st.timerRunning = false;
      }
      for (let n = 0;
          n < st.redPointInfo.length; n++) {
        const s = bitAt(e.redDot, n + 2);
        if (1 == s) { // eslint-disable-line eqeqeq
          st.redPointInfo[n] = s;
          break;
        }
      }
    }
    let a = 7;
    for (let r = 0; r < st.dayInfo.length; r++)
      if (0 == st.dayInfo[r]) { // eslint-disable-line eqeqeq
        a = r + 1;
        break;
      }
    for (let o = 0; 7 > o; o++) {
      st.dayItems[o].receiveState = st.dayInfo[o];
      st.dayItems[o].redInfo = st.redPointInfo[o];
      mark(`dayItem${o + 1}`);
    }
    st.lastIndex = st.curIndex;
    st.curIndex = a;
    refeshView(st.curIndex);
  };

  const viewOpen = () => {
    const arg = params.arg;
    if (arg?.[0]) st.actId = arg[0];
    else if (params.actId !== undefined)
      st.actId = params.actId;
    eff("observe:post_25_3->updateInfo");
    eff("observe:post_25_5->updateInfo");
    pend("observeDedupInner");
    eff(`send_25_2:${st.actId}透出(writeInt)`);
    eff("rewardList.itemRenderer:ItemBase");
    mark("rewardList");
    eff("bind:receiveBtn:reveiveFun");
    mark("receiveBtn");
    for (let n = 1; 7 >= n; n++) {
      st.dayItems[n - 1].dayImgSource = `qr_t1_${n}`;
      st.dayItems[n - 1].dayIndex = n;
      mark(`dayItem${n}`);
      eff(`bind:dayItem${n}:onClick`);
    }
    updateInfo();
  };

  const send25 = (actId, operate, payload) => {
    const conf = confOf(actId);
    if (!conf) {
      eff("send_25_1:conf缺失不发");
      return;
    }
    pend("send_25_1Inner");
    // writeByte 名单 (ISYR 实值):
    // Appraisal2/Worship4/Inspire8/
    // CumulativeRecharge10001/Discount10002/
    // preferentialGift10015/sign10005/
    // sevenDay10004/investment10006/
    // WarTask15/firstCharge10003/
    // exChangeAct10017/secondCharge10021;
    // 非名单落 DonaTion||sports||
    // IndividualsSports (常量 10019 恒真)
    // writeInt
    const byteTypes = [2, 4, 8, 15, 10001,
      10002, 10003, 10004, 10005, 10006,
      10015, 10017, 10021];
    eff(`send_25_1:${actId}:${operate}`
      + (payload ? `:[${payload}]` : "")
      + "透出("
      + (payload
        ? (byteTypes.includes(conf.ActivityType)
          ? "writeByte" : "writeInt恒真分支")
        : "无载荷")
      + ")");
  };

  const itemDataChanged = () => {
    const data = params.data !== undefined
      ? params.data : st.itemData;
    st.itemData = data ?? null;
    if (!data) {
      // 无守卫: 读 data.receiveState 抛
      throwAt("dataChanged:data.receiveState");
      return;
    }
    setPart("receive",
      { visible: 1 == data.receiveState }); // eslint-disable-line eqeqeq
    setPart("redPoint",
      { visible: 1 == data.redInfo }); // eslint-disable-line eqeqeq
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (skin === "SevenDayItemViewSkin") {
    if (event === "dataChanged") {
      st.branch = "SevenDayItemView.dataChanged";
      itemDataChanged();
    } else if (event === "setSelect") {
      st.branch = "SevenDayItemView.setSelect";
      setPart("isSelect",
        { visible: params.value });
    } else if (event === "setCurDay") {
      st.branch = "SevenDayItemView.setCurDay";
      setPart("dayImg",
        { source: `qr_t1_${params.value}` });
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (event === "open") {
    st.branch = "SevenDayLoginView.open";
    viewOpen();
  } else if (event === "updateInfo") {
    st.branch = "SevenDayLoginView.updateInfo";
    if (params.actId !== undefined)
      st.actId = params.actId;
    updateInfo();
  } else if (event === "onClick") {
    st.branch = "SevenDayLoginView.onClick";
    const e = params.dayIndex;
    st.lastIndex = st.curIndex;
    st.curIndex = e;
    refeshView(e);
  } else if (event === "refeshView") {
    st.branch = "SevenDayLoginView.refeshView";
    if (params.actId !== undefined)
      st.actId = params.actId;
    if (params.lastIndex !== undefined)
      st.lastIndex = params.lastIndex;
    if (params.dayInfo !== undefined)
      st.dayInfo = params.dayInfo;
    refeshView(params.index);
  } else if (event === "reveiveFun") {
    st.branch = "SevenDayLoginView.reveiveFun";
    if (params.actId !== undefined)
      st.actId = params.actId;
    if (params.curIndex !== undefined)
      st.curIndex = params.curIndex;
    if (0 != st.curIndex) { // eslint-disable-line eqeqeq
      const bag = params.bagRemain !== undefined
        ? params.bagRemain
        : SEVEN_DAY_LOGIN_SAMPLE_DATA.bagRemain;
      if (bag) {
        pend("getBagCapacityInner");
        if (params.bagCapacity ?? true)
          send25(st.actId, "cBuy(12)",
            st.curIndex);
        else
          eff(`tips:IrCm:${bag.bagtips}透出`);
      }
    }
  } else if (event === "updateCDTime") {
    st.branch = "SevenDayLoginView.updateCDTime";
    if (params.cdTime !== undefined)
      st.cdTime = params.cdTime;
    updateCDTime();
  } else if (event === "close") {
    st.branch = "SevenDayLoginView.close";
    eff("unbind:receiveBtn:reveiveFun");
    for (let s = 1; 7 >= s; s++)
      eff(`unbind:dayItem${s}:onClick`);
    eff("removeTimer:updateCDTime");
    st.timerRunning = false;
    st.dayInfo = null;
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  return st;
}

export function sevenDayLoginListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    if (id === "rewardList")
      return (data?.rewardsData ?? []).map((d) => ({
        data: d, skinName: "ItemBaseSkin" }));
    return null;
  };
}

export function sevenDayLoginSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applySevenDayLoginSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    rewardsCount: data.rewardsData?.length ?? 0,
    curIndex: data.curIndex ?? null,
    dayInfo: data.dayInfo ?? null,
    redPointInfo: data.redPointInfo ?? null,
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
      actId: data.actId ?? null,
      curIndex: data.curIndex ?? null };
  };

  for (const [id, p] of Object.entries(data.parts)) {
    // View 的 dayImg 与项内 dayImg 同 id:
    // 顶层取路径不含 dayItem 的那个;
    // Item 皮肤无 dayItem 路径, 退回首个
    const item = id === "dayImg"
      ? list.items.find((i) => i.id === id
          && !i.path.includes("dayItem"))
        ?? byId(id)
      : byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image")
      setImage(item, p.source);
    if (p.text != null
        && (item.tag === "Label"
          || item.tag === "BitmapLabel"))
      item.text = `${p.text}`;
    if (p.label != null && item.button)
      item.button.label = p.label;
    if (p.visible != null) item.visible = p.visible;
    stamp(item, p);
  }
  // View 内嵌 dayItem1-7 子皮肤赋值:
  // 按路径段 dayItemN 匹配项内
  // isSelect/dayImg/redPoint/receive
  if (data.skinName === "SevenDayLoginViewSkin"
      && data.dayItems) {
    data.dayItems.forEach((d, idx) => {
      const seg = `dayItem${idx + 1}`;
      const sub = (subId) => list.items.find(
        (i) => i.id === subId
          && i.path.split("/").some(
            (s) => s === seg
              || s.startsWith(`${seg}@`)
              || s.startsWith(`${seg}#`)
              || s.includes(`#${seg}@`)
              || s.endsWith(`#${seg}`)));
      const applySub = (subId, patch) => {
        const item = sub(subId);
        if (!item) return;
        if (patch.source != null
            && item.tag === "Image")
          setImage(item, patch.source);
        if (patch.visible != null)
          item.visible = patch.visible;
        stamp(item, { source: patch.source ?? null,
          text: null, visible: item.visible,
          state: null, textFlow: null,
          label: null, enabled: null,
          textColor: null });
        item.runtimeData.dayIndex = d.dayIndex;
        item.runtimeData.receiveState
          = d.receiveState ?? null;
        item.runtimeData.redInfo = d.redInfo ?? null;
        item.runtimeData.selected = d.selected;
      };
      applySub("isSelect", { visible: d.selected });
      applySub("dayImg", { source: d.dayImgSource });
      applySub("redPoint",
        { visible: 1 == d.redInfo }); // eslint-disable-line eqeqeq
      applySub("receive",
        { visible: 1 == d.receiveState }); // eslint-disable-line eqeqeq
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
