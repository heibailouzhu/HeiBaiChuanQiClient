// openServerGift/Investment 目录两皮肤
// 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百六十三步):
// InvestmentViewSkin + InvestmentItemSkin
// (web/openServerGift/Investment 开服投资
// 面板+登录天数项; 游戏本体活动, 非外部
// 渠道; 活动协议 sys25 此前已接入, 无新
// 协议; 不连服务器, send_25_1 只透出
// effect 不真发)。入口核旧: 不在
// ActivityOpenServiceConf 开服礼包页签表,
// 在 ActivityPayConf[1][150] (view=
// app.InvestmentView, actId=10006,
// openlimit level999, 父窗判定 pending)。
// 盘点: EXML 共 615, 类名未提及者本步前
// 177 (含 allPlatformFuli 渠道 64 只登记
// 不推进, 提及法高估剩余; 两皮肤上一步
// 下一步候选已提及, 故本步本身不减数),
// 本步后见 README (下一步候选
// SevenDayLogin 两皮肤亦已提及, 仍 177)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML 精确引用, 不含自身 class 与
// skin-index.json):
// - InvestmentViewSkin (707x538, EXML
//   引用 0/JS skinName 1): kf_kftz_bg 底/
//   actTime 空/buyText「限时购买：」隐/
//   buyTime 空/actDesc 空/
//   InvestmentScroller 700x372>
//   InvestmentList itemRendererSkinName=
//   InvestmentItemSkin 竖排 gap1/buyGrp
//   (buyBannerImg kf_kftz_bg4/buyBannerNum
//   BitmapLabel「0」num_kftz_fnt/
//   buyBannerDay BitmapLabel「5」/
//   buyBannerNum2「0」/receiveBtn
//   「立即投资」kf_kftz_btn/redPoint)。
//   宿主 app.InvestmentView: ctor
//   actId=0/dayInfo=[]/cdTime=0/
//   buyCdTime=0。open(...arg): arg[0]
//   真才 actId=它 (假残留), InvestmentArr
//   新建喂 InvestmentList (itemRenderer=
//   InvestmentItemView), MouseScroller.
//   bind(InvestmentScroller), 观察
//   post_25_3/25_5->updateInfo (每次 open
//   都 HFTK, 去重 pending); actId!=0 才:
//   conf=getActivitConf(actId), conf
//   缺失读 conf.description 抛 (绑
//   receiveBtn 与 updateInfo 均未及),
//   description 真才 actDesc.textFlow=
//   qYVI(description) (假残留, qYVI 内层
//   pending); 逐行扫 getActivityConfigById
//   (actId) 首个 consume 真的行:
//   buyBannerNum.text=buyBannerNum2.text=
//   consume[0].count (数字直赋, consume
//   空数组真值读 [0].count 抛, 无 consume
//   行两数残留「0」) 后 break;
//   buyBannerDay「5」/buyBannerImg/
//   redPoint 宿主从不赋值恒残留。
//   其后绑 receiveBtn, updateInfo()。
//   updateInfo: 先 buyGrp 隐+
//   InvestmentScroller.height=372,
//   dayInfo 清空; e=getActivityInfo(actId),
//   e&&e.info 缺失则 InvestmentArr 不
//   replaceAll (旧列表残留)、actTime/
//   buyText/buyTime 全残留。e.info 在:
//   cdTime=endTime-floor(serverTime/1000),
//   cdTime 真值才 +=floor(timer/1000) 后
//   updateCDTime 并每秒定时 (cdTime=0
//   不启定时 actTime 残留, 负值照启立即
//   清空); !IsBuy 时 buyGrp 显+height=245
//   +buyText 显 (buyText 从不回隐, 已购
//   后残留显, buyGrp 隐而 buyText 在
//   buyGrp 外), i=BuyTime-getTimer()>>0
//   (BuyTime 与 egret timer 毫秒比,
//   >>0 做 int32 截断), i>0 才
//   buyCdTime=BuyTime+updateBuyTime+每秒
//   定时 (i<=0 buyTime 残留不启定时);
//   行数 s=7 缺省, 配置表在 s=keys+2,
//   a=2..s-1 入列 {isReceive=
//   getValueAtBit(DayInfo,a)=DayInfo>>
//   (a-1)&1 (index=a-1 故读 DayInfo 的
//   index 位, DayInfo 缺失读 0), index:
//   a-1, actID:actId}——配置缺失恒 5 项
//   index1-5, 配置在项数=keys 数 (键不
//   连续亦按 index 1..keys, 与礼包项按
//   index 查行可错位), 配置空表 {} 真值
//   s=2 零项; replaceAll(dayInfo)。
//   updateCDTime: e=cdTime-floor(timer/
//   1000), actTime=getFormatBySecond(e,
//   TIME_FORMAT_18) (无前缀, 「剩余时间：」
//   是皮肤静态标签), e<=0 停定时清空。
//   updateBuyTime: e=buyCdTime-getTimer(),
//   buyTime=getFormatBySecond(floor(e/
//   1000),18), e<=0 停定时清空 (先赋
//   格式化值再清空)。onClick receiveBtn:
//   actId!=0 才 send_25_1(actId,
//   Operate.cBuyInvestment=13) 无载荷
//   只透出 (send 内层 conf 缺失不发)。
//   close: 父类 close 传整个 arguments
//   数组作单参, $onClose, 停两定时,
//   MouseScroller.unbind, 解绑
//   receiveBtn, actId/dayInfo 不重置。
// - InvestmentItemSkin (700x115, EXML
//   引用 1: ViewSkin InvestmentList /
//   JS skinName 0, 经
//   itemRendererSkinName 与宿主
//   itemRenderer 双路): apay_liebiao_bg
//   框/buyButton「领取奖励」btn_apay/
//   rewards List ItemBaseSkin 横排 gap18
//   (皮肤内预置 3 个空 Object)/
//   curDay 空/redPoint 隐/receiveImg
//   apay_yilingqu 默认显 (无
//   visible=false, 首刷前残留显)。
//   宿主 app.InvestmentItemView
//   (BaseItemRender): childrenCreated
//   rewards.itemRenderer=ItemBase+绑
//   buyButton onTouch, $onRemoveFromStage
//   解绑。onTouch: send_25_1(data.actID,
//   Operate.cReceiveInvestment=14,
//   [data.index]) 只透出 (data 缺失读
//   data.actID 抛; 真实 ActivityType
//   10006=investment 在 writeByte 名单
//   内故 index 写 byte; conf 缺失不发)。
//   dataChanged: data 真才 buyButton.
//   enabled=true/redPoint 隐/curDay.text=
//   data.index (数字直赋); e=
//   getActivityInfo(data.actID), e&&
//   e.info 在才: IsBuy 且 isReceive 时
//   receiveImg 显/buyButton 隐 (label/色
//   残留); IsBuy 且未领时 receiveImg 隐/
//   buyButton 显, index<=LoginDay 时
//   redPoint 显+label=language_Wlelfare_
//   Text2「领取奖励」+labelDisplay 色
//   15779990=0xf0c896, 否则 (LoginDay
//   缺失比较恒假亦落此) redPoint 隐+
//   enabled=false+label=Text1「未达标」
//   +色 12171705=0xb9b9b9; !IsBuy 时
//   receiveImg/buyButton 双隐。e/e.info
//   缺失 receiveImg/buyButton 显隐与
//   label/色全残留 (仅 enabled/redPoint/
//   curDay 已重置)。其后 i=
//   getActivityConfigById(data.actID),
//   i&&i[data.index] 在才 rewards.
//   dataProvider=ArrayCollection(
//   GiftTable) (GiftTable 缺失喂
//   undefined, 内层 pending), 配置/行
//   缺失 rewards 残留。data 假全残留
//   (含 receiveImg 默认显)。
// 真实配置 (check 注入不入仓):
// ActivityPayConf[1][150] 开服投资
// actId10006 view=app.InvestmentView
// openlimit level999; conf 在
// PActivitiesConf[10006] ActivityType
// 10006 (investment) Duration9
// description 非空; Activity10006Config
// [10006] 5 行 needDays1-5, 每行
// consume 元宝1000, GiftTable 各 4 件,
// buyDayLmt7。
// 未核清: qYVI textFlow 内层、ItemBase
// 项渲染、ActivityPayConf 父窗
// openlimit 判定、HFTK 观察去重、
// post_25_3/25_5 触发时序、info.
// IsBuy/LoginDay/DayInfo/BuyTime
// 服务端语义、GiftTable 缺失时
// ArrayCollection(undefined) 内层、
// BitmapLabel 测宽。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null,
    extra = {}) =>
  ({ source, text, visible, ...extra });

// 合成样本 (结构仿 PActivitiesConf /
// Activity10006Config 行与活动 info 形状,
// 非真实数据; 真实配置 check 时注入)
export const INVESTMENT_SAMPLE_DATA = {
  confs: {
    92006: { ActivityType: 10006,
      description: "合成投资说明" },
  },
  rows: {
    92006: {
      1: { needDays: 1,
        consume: [{ id: 4, type: 4, count: 500 }],
        GiftTable: [{ id: 261, type: 0, count: 10 }] },
      2: { needDays: 2,
        consume: [{ id: 4, type: 4, count: 500 }],
        GiftTable: [{ id: 421, type: 0, count: 20 },
          { id: 2, type: 2, count: 1000 }] },
      3: { needDays: 3,
        consume: [{ id: 4, type: 4, count: 500 }],
        GiftTable: [{ id: 261, type: 0, count: 30 }] },
    },
  },
  info: {
    endTime: 1700000000 + 90061,
    info: { IsBuy: 0, BuyTime: 90061000,
      LoginDay: 2, DayInfo: 2 },
  },
};

export const INVESTMENT_SKINS = {
  InvestmentViewSkin: S(707, 538,
    "app.InvestmentView", 0, 1, {
      actTime: P(null, ""),
      buyText: P(null, "限时购买：", false),
      buyTime: P(null, ""),
      actDesc: P(null, ""),
      InvestmentScroller: P(),
      InvestmentList: P(),
      buyGrp: P(),
      buyBannerImg: P("kf_kftz_bg4_png"),
      buyBannerNum: P(null, "0"),
      buyBannerDay: P(null, "5"),
      buyBannerNum2: P(null, "0"),
      receiveBtn: P(null, null, null,
        { label: "立即投资", enabled: true }),
      redPoint: P(),
    }),
  InvestmentItemSkin: S(700, 115,
    "app.InvestmentItemView", 1, 0, {
      buyButton: P(null, null, null,
        { label: "领取奖励", enabled: true,
          textColor: null }),
      rewards: P(),
      curDay: P(null, ""),
      redPoint: P(null, null, false),
      receiveImg: P("apay_yilingqu"),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(INVESTMENT_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function investmentSkinData({
  skin = "InvestmentViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = INVESTMENT_SKINS[skin]
    ?? INVESTMENT_SKINS.InvestmentViewSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    // View 状态
    actId: 0, cdTime: 0, buyCdTime: 0,
    timerRunning: false, buyTimerRunning: false,
    dayInfo: [], investmentItems: null,
    scrollerHeight: 372,
    // Item 状态
    itemData: null, rewardsData: null,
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
      consumeCounts: params.rowsByAct
        ? Object.fromEntries(Object.entries(
            params.rowsByAct).map(([k, v]) =>
            [k, v ? Object.values(v).map(
              (r) => r?.consume?.[0]?.count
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
    return INVESTMENT_SAMPLE_DATA
      .confs[actId] ?? null;
  };
  const infoOf = (actId) => {
    if (params.activityInfos !== undefined)
      return params.activityInfos?.[actId] ?? null;
    if (params.activityInfo !== undefined)
      return params.activityInfo;
    return actId === 92006
      ? INVESTMENT_SAMPLE_DATA.info : null;
  };
  const rowsOf = (actId) => {
    pend("getActivityConfigByIdInner");
    if (params.rowsByAct !== undefined)
      return params.rowsByAct?.[actId] ?? null;
    if (params.rows !== undefined) return params.rows;
    return INVESTMENT_SAMPLE_DATA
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

  const updateBuyTime = () => {
    const e = st.buyCdTime - (params.timerMs ?? 0);
    setPart("buyTime",
      { text: format18(Math.floor(e / 1000)) });
    if (0 >= e) {
      st.buyTimerRunning = false;
      eff("removeTimer:updateBuyTime");
      setPart("buyTime", { text: "" });
    }
  };

  const updateInfo = () => {
    setPart("buyGrp", { visible: false });
    st.scrollerHeight = 372;
    mark("InvestmentScroller");
    st.dayInfo = [];
    const e = infoOf(st.actId);
    if (e && e.info) {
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
      if (!e.info.IsBuy) {
        setPart("buyGrp", { visible: true });
        st.scrollerHeight = 245;
        setPart("buyText", { visible: true });
        const i = (e.info.BuyTime
          - (params.timerMs ?? 0)) >> 0;
        if (i > 0) {
          st.buyCdTime = e.info.BuyTime;
          updateBuyTime();
          eff("removeTimer:updateBuyTime");
          eff("timer:1000:updateBuyTime");
          st.buyTimerRunning = true;
          if (st.buyCdTime
              - (params.timerMs ?? 0) <= 0)
            st.buyTimerRunning = false;
        }
      }
      const n = rowsOf(st.actId);
      let s = 7;
      if (n) s = Object.keys(n).length + 2;
      for (let a = 2; s > a; a++)
        st.dayInfo.push({
          isReceive: (e.info.DayInfo >> (a - 1)) & 1,
          index: a - 1,
          actID: st.actId });
      st.investmentItems = st.dayInfo;
      mark("InvestmentList");
    }
  };

  const viewOpen = () => {
    const arg = params.arg;
    if (arg?.[0]) st.actId = arg[0];
    else if (params.actId !== undefined)
      st.actId = params.actId;
    eff("InvestmentList.itemRenderer"
      + ":InvestmentItemView");
    mark("InvestmentList");
    eff("MouseScroller.bind:InvestmentScroller");
    mark("InvestmentScroller");
    eff("observe:post_25_3->updateInfo");
    eff("observe:post_25_5->updateInfo");
    pend("observeDedupInner");
    if (0 != st.actId) { // eslint-disable-line eqeqeq
      const n = confOf(st.actId);
      if (!n) {
        throwAt("open:conf.description");
        return;
      }
      if (n.description) {
        pend("qYVITextFlowInner");
        setPart("actDesc",
          { textFlow: n.description });
      }
      const s = rowsOf(st.actId);
      for (const a in s) {
        if (s[a] && s[a].consume) {
          if (!s[a].consume[0]) {
            throwAt("open:consume[0].count");
            return;
          }
          setPart("buyBannerNum",
            { text: s[a].consume[0].count });
          setPart("buyBannerNum2",
            { text: s[a].consume[0].count });
          break;
        }
      }
    }
    eff("bind:receiveBtn:onClick");
    mark("receiveBtn");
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
    if (!data) return;
    setPart("buyButton", { enabled: true });
    setPart("redPoint", { visible: false });
    setPart("curDay", { text: data.index });
    const e = infoOf(data.actID);
    if (e && e.info) {
      if (e.info.IsBuy) {
        if (data.isReceive) {
          setPart("receiveImg", { visible: true });
          setPart("buyButton", { visible: false });
        } else {
          setPart("receiveImg", { visible: false });
          setPart("buyButton", { visible: true });
          if (data.index <= e.info.LoginDay) {
            setPart("redPoint", { visible: true });
            setPart("buyButton",
              { label: "领取奖励",
                textColor: 15779990 });
          } else {
            setPart("redPoint", { visible: false });
            setPart("buyButton",
              { enabled: false, label: "未达标",
                textColor: 12171705 });
          }
        }
      } else {
        setPart("receiveImg", { visible: false });
        setPart("buyButton", { visible: false });
      }
    }
    const i = rowsOf(data.actID);
    if (i && i[data.index]) {
      st.rewardsData =
        i[data.index].GiftTable ?? null;
      mark("rewards");
      pend("itemBaseRenderInner");
      if (!i[data.index].GiftTable)
        pend("giftTableMissingInner");
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (skin === "InvestmentItemSkin") {
    if (event === "childrenCreated") {
      st.branch = "InvestmentItemView.childrenCreated";
      eff("rewards.itemRenderer:ItemBase");
      mark("rewards");
      eff("bind:buyButton:onTouch");
      mark("buyButton");
    } else if (event === "removeFromStage") {
      st.branch
        = "InvestmentItemView.$onRemoveFromStage";
      eff("unbind:buyButton:onTouch");
    } else if (event === "dataChanged") {
      st.branch = "InvestmentItemView.dataChanged";
      itemDataChanged();
    } else if (event === "onTouch") {
      st.branch = "InvestmentItemView.onTouch";
      const data = params.data !== undefined
        ? params.data : st.itemData;
      if (!data) {
        throwAt("onTouch:data.actID");
      } else {
        st.itemData = data;
        send25(data.actID,
          "cReceiveInvestment(14)", data.index);
      }
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (event === "open") {
    st.branch = "InvestmentView.open";
    viewOpen();
  } else if (event === "updateInfo") {
    st.branch = "InvestmentView.updateInfo";
    if (params.actId !== undefined)
      st.actId = params.actId;
    updateInfo();
  } else if (event === "updateCDTime") {
    st.branch = "InvestmentView.updateCDTime";
    if (params.cdTime !== undefined)
      st.cdTime = params.cdTime;
    updateCDTime();
  } else if (event === "updateBuyTime") {
    st.branch = "InvestmentView.updateBuyTime";
    if (params.buyCdTime !== undefined)
      st.buyCdTime = params.buyCdTime;
    updateBuyTime();
  } else if (event === "onClick") {
    st.branch = "InvestmentView.onClick";
    if (params.actId !== undefined)
      st.actId = params.actId;
    if ((params.target ?? "receiveBtn")
        === "receiveBtn"
        && 0 != st.actId) // eslint-disable-line eqeqeq
      send25(st.actId, "cBuyInvestment(13)", null);
  } else if (event === "close") {
    st.branch = "InvestmentView.close";
    eff("removeTimer:updateCDTime");
    eff("removeTimer:updateBuyTime");
    st.timerRunning = false;
    st.buyTimerRunning = false;
    eff("MouseScroller.unbind:InvestmentScroller");
    eff("unbind:receiveBtn");
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  return st;
}

export function investmentListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    if (id === "InvestmentList")
      return (data?.investmentItems ?? []).map((d) => ({
        data: d,
        skinName: "InvestmentItemSkin" }));
    if (id === "rewards")
      return (data?.rewardsData ?? []).map((d) => ({
        data: d, skinName: "ItemBaseSkin" }));
    return null;
  };
}

export function investmentSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyInvestmentSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    itemCount: data.investmentItems?.length ?? 0,
    rewardsCount: data.rewardsData?.length ?? 0,
    scrollerHeight: data.scrollerHeight ?? null,
    bannerNum: data.parts?.buyBannerNum?.text ?? null,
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
    if (p.text != null
        && (item.tag === "Label"
          || item.tag === "BitmapLabel"))
      item.text = `${p.text}`;
    if (p.label != null && item.button)
      item.button.label = p.label;
    if (p.visible != null) item.visible = p.visible;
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
      scrollerHeight: data.scrollerHeight ?? null };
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
