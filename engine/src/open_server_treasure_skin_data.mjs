// openServerTreasure 目录两皮肤 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百六十步):
// OpenServerTreasureViewSkin +
// OpenServerTreasureWinSkin (web/openServerTreasure
// 开服/限时寻宝抽奖面板+父窗; 抽奖协议
// sys25 此前已接入, 无新协议; 不连服务器,
// send_25_1 只透出 effect 不真发)。
// 盘点: EXML 共 615, 类名未提及者本步前
// 复算 185 (含 allPlatformFuli 渠道 64
// 只登记不推进, 提及法高估剩余; 上一步记
// 186, 差 1 为 openServerSports 已被下一步
// 候选提及后复算口径), 本步后见 README
// (下一步候选顺带提及新皮肤再减)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML 精确引用, 不含自身 class):
// - OpenServerTreasureViewSkin (874x556,
//   states state1/state2, EXML 引用 0/JS
//   skinName 1): 左 614 抽奖区 againImg
//   kf_xb_t1/againCount 默认「49」/
//   extractCount 默认「99/99」红字/
//   extractItem ItemBase/isExtractImg
//   kf_xb_p1/extractMc 空组/consumeGrp1
//   (labConsume 单次消耗+moneyImg
//   icon_yuanbao+extractMoney 100+
//   labConsume2「优先消耗消耗」残留+
//   moneyImg2+extractMoney2 100)/
//   consumeGrp2 labConsume_2「本次抽奖
//   免费」/receiveBtn 抽奖/receiveBtn2
//   十连抽奖/red common_hongdian/
//   actTime/actDesc 空/RuleTipsButton
//   ruleId 69 (state2 为 101, 背景
//   kf_xb_bg_png->kf_xb_bg4_png, 抽奖件
//   坐标微移)/右上剩余组 labSurplus(2)/
//   Num(2)/moneyImg3/4; 右 261 奖励区
//   highList/otherList 均 ItemBaseSkin
//   TileLayout 3 列。宿主
//   app.OpenServerTreasureView: open(type,
//   actId) 隐两滚动条+red, 两 List
//   itemRenderer=ItemBase, labConsume_2=
//   「每日首次抽奖免费」, 观察 post_25_3/
//   25_4->updateInfo, post_extractResult->
//   playMcSound, post_26_28->updateRewards,
//   postMoneyChange->updateMoney,
//   ITEM_NUM_UPDATE->updateMoney2, 两按钮
//   onClick, moneyImg1-4 mouseMove 双绑,
//   然后先 updateRewards 后 updateInfo。
//   updateRewards: actId=0 无-op; type==1
//   (松) 按活动 openTime 当天零点算第
//   几天 (info 缺失先抛), 否则
//   sectionOpenDay; 配置
//   getActivityConfigById(actId)[day]
//   (ActivitiesConf/PActivitiesConf/
//   ActivitiesShowConf 查 ActivityType,
//   再 Activity{type}Config[actId], 表内
//   无 actId 时退回整表), 行缺失则
//   curDayMoney/列表/描述全残留旧值;
//   行在: curDayMoney=行, highList=
//   SpecialRewards, otherList=
//   NormalRewards, actDesc.textFlow=
//   qYVI(Description); DrawPrice[0] 在才
//   drawPrice/moneyImg/3 图=getMoneyIcon
//   (type) (1金币 icon_jinbi/2绑金
//   icon_bangding/3银两 icon_yinliang/
//   4元宝 icon_yuanbao/战令 main_zlb,
//   其余空串), labConsume=单次消耗,
//   extractMoney=count (数字直赋),
//   labSurplus=剩余, labSurplusNum=
//   MPDpiB(type); DrawPrice 缺失在列表/
//   描述已赋后抛, [0] 假则 drawPrice
//   残留; 随后第二行六件无条件先隐,
//   FirstCost[0] 在才 firstCost=它,
//   red=isHasTimes&&MPDpiB(type,id)>0
//   (open 时 isHasTimes 尚假, 靠随后
//   updateInfo 重算), 图=sztgR(type,id)
//   [1]+"" (type0 查 StdItems.icon,
//   否则 NumericalIcon.icon; 行缺失
//   sztgR 返 undefined, [1] 抛错截断,
//   firstCost/red 已赋), labConsume2=
//   「(优先消耗」无右括号, extractMoney2=
//   「*count)」, labSurplus2=剩余,
//   Num2=MPDpiB(type,id), 六件显;
//   FirstCost 缺/[0] 假则 firstCost
//   残留不清除 (canLuckDraw/updateInfo
//   仍用旧值)。
//   updateInfo: actId=0 无-op (默认
//   49/99/99 残留); 否则先 againCount=""
//   againImg 隐 (无 info 也清), info 在
//   算 cdTime=endTime-serverTime/1000,
//   非零加 egretTimer/1000 后 updateCDTime
//   并每秒定时 (负值亦真值照启);
//   curDayMoney 在才: chouNumber=
//   extractCount, extractCount=「n/
//   Maxcount」, 色 >=Max 红 0xf3030c
//   否则绿 0x28ee01, SpecialCount 逐项
//   首个 >n: againCount=差 againImg 显
//   (无则保持隐; SpecialCount 缺失
//   for-in 无-op), isHasTimes=n<Max,
//   red=isHasTimes&&MPDpiB(firstCost)
//   >0 (firstCost 缺失此处抛, 次数/
//   again 已赋, isFree/consumeGrp 未刷),
//   freeNum 真值才 isFree=freeNum 含
//   n+1 (空数组真值->假; freeNum 缺失
//   isFree 残留旧值), isFree 切
//   consumeGrp2 显/1 隐反之。
//   updateMoney: drawPrice 在才刷
//   labSurplusNum; updateMoney2(id):
//   firstCost 在且 id 松等才刷 Num2+red。
//   onClick: receiveBtn 单抽 onLuckDraw,
//   receiveBtn2 十连 onLuckDraws(10)
//   (150ms 定时 10 次, 已有定时不重排;
//   每抽 canLuckDraw==1 才 send_25_1
//   (actId, cOpenServerTreasure=17),
//   否则停定时余抽取消)。
//   canLuckDraw: 无 curDayMoney 返 -1
//   静默; chou>=Max 返 -2 提示
//   「今日抽奖次数已达上限」; BagRemain
//   [12] 背包不足返 -3 提示 bagtips;
//   drawPrice 在且非免费且货币<
//   curDayMoney.DrawPrice[0].count
//   (用行内价非 drawPrice.count, 行价
//   缺失抛) 且 (无 firstCost 或券数<
//   firstCost.count) 返 -4 开元宝不足
//   窗 (只透出不打开); 其余 1。免费/
//   无 drawPrice 跳过货币检查。
//   playMcSound(result): 空数组无-op,
//   非空 isExtractImg 隐, extractItem.
//   data=result[0], extractMc 显播 kfcj
//   特效+金币音, 播完 extractMc 隐;
//   result 为 null 读 length 抛。
//   mouseMove: OUT 关 tips; moneyImg/3
//   查 NumericalIcon[drawPrice.type].
//   description 弹货币 tips (drawPrice
//   或行缺失抛), moneyImg2/4 查
//   StdItems[firstCost.id] 弹装备 tips
//   (firstCost 缺失抛, 行缺失无-op);
//   mouseMove2 与 mouseMove 逐字相同
//   但从不绑定, 死代码显形。
//   updateCDTime: actTime=
//   format_18_1(cdTime-timer/1000),
//   <=0 停定时并清空; format_18_1 把
//   秒数按毫秒常量除 (MS_PER_DAY 等),
//   故恒「0时X分」(X=秒/60000 取整,
//   约 41 天才进位), 照录怪癖。
//   close: 解绑两按钮/四图双绑, 停
//   CD 定时, drawPrice/firstCost/
//   curDayMoney 置 null, mc 销毁。
// - OpenServerTreasureWinSkin (1027x690,
//   EXML 引用 0/JS skinName 1): dragDropUI
//   apay_bg2_png/imgTitle kf_xybt/
//   closeBtn apay_x2/infoGrp 874x556。
//   宿主 app.OpenServerTreasureWin
//   (viewType=1): initUI 绑 closeBtn;
//   open(arg): arg 真才解析 (arg[0] 真
//   再剥一层), type=arg.type, title 真
//   才 imgTitle.source=title, arg.id
//   数组逐个查 getActivityInfo 首个在
//   者定 actId (全不在 actId 残留旧值
//   不重置; id 缺失读 length 在 type/
//   title 已赋后抛); curPanel 不存在才
//   建 OpenServerTreasureView (viewType
//   ==2 先 currentState=state2), 铺满
//   infoGrp 并 open(type,actId)——
//   重开已有 curPanel 不再 open 刷新
//   (type/actId 改了面板也不知道);
//   每次 open 都 addEvent CLOSE_TREASURE
//   ->updateActivity 不去重。
//   updateActivity: actId 活动不在则
//   关窗。onClick closeBtn 关窗。
//   close: 解绑, curPanel Naoc+close
//   (curPanel 引用不置空)。
//   子类 Win2 全继承 (viewType 仍 1,
//   与 Win 无区别), Win3 open 先置
//   viewType=2 再走父 open (state2)。
// 真实配置 (check 注入不入仓):
// PActivitiesConf 10025 个人抽奖
// ActivityType10010, Activity10010Config
// [10025] 第1/2天 Maxcount300/
// DrawPrice type4 id4 count10/FirstCost
// type0 id1165 count2 (抽奖券 icon
// 13527)/SpecialCount[20,40]/freeNum[]
// /SpecialRewards6/NormalRewards17;
// ActivitiesConf 10020 类 7 个活动
// (10225 等) Activity10020Config 各
// 2-3 天 Maxcount199 或 999;
// BagRemainConfig[12] bagremain[0,11,11];
// NumericalIcon[4] 元宝 icon13123。
// 未核清: qYVI textFlow 内层、MPDpiB
// 持有量内层、ItemBase 项渲染、
// MovieClip kfcj 帧、RuleTipsButton
// ruleId 69/101 内容、getBagCapacity
// 内层、post_25_3/25_4/26_28 触发时序。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

// 合成样本 (结构仿 Activity10010Config 日行
// 与活动 info 形状, 非真实数据; 真实配置
// check 时注入, 切片/测试用此合成)
export const OPEN_SERVER_TREASURE_SAMPLE_DATA = {
  dayRow: {
    Maxcount: 300,
    DrawPrice: [{ id: 4, type: 4, count: 10 }],
    FirstCost: [{ id: 1165, type: 0, count: 2 }],
    SpecialCount: [20, 40],
    freeNum: [],
    Description: "合成寻宝说明",
    SpecialRewards: [
      { id: 970, type: 0, count: 2 },
      { id: 41, type: 0, count: 1 },
      { id: 998, type: 0, count: 2 }],
    NormalRewards: [
      { id: 261, type: 0, count: 1 },
      { id: 421, type: 0, count: 2 },
      { id: 302, type: 0, count: 5 },
      { id: 300, type: 0, count: 1 }],
  },
  info: { extractCount: 7 },
  owned: { "4:0": 100, "0:1165": 3 },
  stdItems: { 1165: { id: 1165, name: "抽奖券", icon: 13527 } },
  numericalIcon: {
    4: { id: 4, name: "元宝", icon: 13123,
         description: "合成元宝说明" } },
};

export const OPEN_SERVER_TREASURE_SKINS = {
  OpenServerTreasureViewSkin: S(874, 556,
    "app.OpenServerTreasureView", 0, 1, {
      againImg: P("kf_xb_t1"),
      againCount: P(null, "49"),
      extractCount: P(null, "99/99"),
      extractItem: P(),
      isExtractImg: P("kf_xb_p1"),
      extractMc: P(),
      consumeGrp1: P(),
      labConsume: P(null, "单次消耗"),
      moneyImg: P("icon_yuanbao"),
      extractMoney: P(null, "100"),
      labConsume2: P(null, "优先消耗消耗"),
      moneyImg2: P("icon_yuanbao"),
      extractMoney2: P(null, "100"),
      consumeGrp2: P(),
      labConsume_2: P(null, "本次抽奖免费"),
      receiveBtn: P(),
      receiveBtn2: P(),
      red: P("common_hongdian"),
      actTime: P(null, ""),
      actDesc: P(null, ""),
      labSurplus: P(null, "剩余"),
      labSurplus2: P(null, "剩余"),
      labSurplusNum: P(null, "10"),
      labSurplusNum2: P(null, "10"),
      moneyImg3: P("icon_yuanbao"),
      moneyImg4: P("icon_yuanbao"),
      highScroller: P(),
      highList: P(),
      otherScroller: P(),
      otherList: P(),
    }),
  OpenServerTreasureWinSkin: S(1027, 690,
    "app.OpenServerTreasureWin", 0, 1, {
      dragDropUI: P("apay_bg2_png"),
      imgTitle: P("kf_xybt"),
      closeBtn: P(),
      infoGrp: P(),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(OPEN_SERVER_TREASURE_SKINS))
  WANT[name] = Object.keys(meta.parts);

const MONEY_ICON = {
  1: "icon_jinbi", 2: "icon_bangding",
  3: "icon_yinliang", 4: "icon_yuanbao",
};

export function openServerTreasureSkinData({
  skin = "OpenServerTreasureViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = OPEN_SERVER_TREASURE_SKINS[skin]
    ?? OPEN_SERVER_TREASURE_SKINS.OpenServerTreasureViewSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    // View 状态
    type: 0, actId: 0, viewType: 1,
    curDayMoney: null, drawPrice: null, firstCost: null,
    chouNumber: 0, isHasTimes: false, isFree: false,
    cdTime: 0, day: null,
    highRewards: null, otherRewards: null,
    extractItemData: null, redVisible: null,
    canDraw: null, timerRunning: false,
    // Win 状态
    curPanel: null, panelState: null,
    titleSource: null,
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

  if (params.activityConfig || params.bagRemain12
      || params.pActivities10025) {
    const days = params.activityConfig
      ? Object.values(params.activityConfig) : [];
    st.configCounts = {
      actIds: params.activityConfig
        ? Object.keys(params.activityConfig) : null,
      dayCounts: days.map((d) => Object.keys(d).length),
      maxCounts: days.flatMap((d) =>
        Object.values(d).map((r) => r.Maxcount)),
      bagRemain12: params.bagRemain12?.bagremain ?? null,
      pActType: params.pActivities10025?.ActivityType ?? null,
    };
  }

  // MPDpiB(type,id=0) 持有量: owned 注入
  // (函数或 {"type:id":n}), 内层 pending
  const ownedOf = (type, id = 0) => {
    pend("MPDpiBInner");
    const owned = params.owned
      ?? OPEN_SERVER_TREASURE_SAMPLE_DATA.owned;
    return typeof owned === "function"
      ? owned(type, id)
      : owned[`${type}:${id}`] ?? 0;
  };
  const getMoneyIcon = (type) =>
    MONEY_ICON[type]
    ?? (type === params.warNumberType ? "main_zlb" : "");
  // sztgR(type,id): type0 查 StdItems,
  // 否则 NumericalIcon; 缺失返 undefined
  const sztgR = (type, id = 0) => {
    pend("sztgRInner");
    if (type == 0) { // eslint-disable-line eqeqeq
      const s = (params.stdItems
        ?? OPEN_SERVER_TREASURE_SAMPLE_DATA.stdItems)?.[id];
      return s ? [s.name, s.icon, s.desc, s.showQuality]
        : undefined;
    }
    const a = (params.numericalIcon
      ?? OPEN_SERVER_TREASURE_SAMPLE_DATA.numericalIcon)?.[type];
    return a ? [a.name, a.icon, a.description] : undefined;
  };
  const setRed = (v) => {
    st.redVisible = !!v;
    return setPart("red", { visible: !!v });
  };
  const infoOf = (actId) => {
    if (params.activityInfo !== undefined
        && actId === (params.actId ?? st.actId))
      return params.activityInfo;
    const map = params.activityInfos;
    return map ? map[actId] ?? null : null;
  };

  const updateCDTime = () => {
    const e = st.cdTime
      - Math.floor((params.timerMs ?? 0) / 1000);
    // format_18_1: 秒按毫秒常量除, 照录
    let rest = e;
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

  const updateInfo = () => {
    if (0 == st.actId) return; // eslint-disable-line eqeqeq
    setPart("againCount", { text: "" });
    setPart("againImg", { visible: false });
    const e = infoOf(st.actId);
    if (e && e.info) {
      st.cdTime = e.endTime
        - Math.floor((params.serverTimeMs ?? 0) / 1000);
      if (st.cdTime) {
        st.cdTime += Math.floor((params.timerMs ?? 0) / 1000);
        updateCDTime();
        eff("removeTimer:updateCDTime");
        eff("timer:1000:updateCDTime");
        st.timerRunning = true;
      }
      if (st.curDayMoney) {
        const n = e.info.extractCount;
        st.chouNumber = n;
        setPart("extractCount", {
          text: `${n}/${st.curDayMoney.Maxcount}` });
        if (st.parts.extractCount)
          st.parts.extractCount.textColor =
            n >= st.curDayMoney.Maxcount
              ? 15926028 : 2682369;
        for (const i in st.curDayMoney.SpecialCount) {
          if (n < st.curDayMoney.SpecialCount[i]) {
            setPart("againCount", {
              text: `${st.curDayMoney.SpecialCount[i] - n}` });
            setPart("againImg", { visible: true });
            break;
          }
        }
        st.isHasTimes = n < st.curDayMoney.Maxcount;
        if (!st.firstCost) {
          throwAt("updateInfo:firstCost");
          return;
        }
        setRed(st.isHasTimes
          && ownedOf(st.firstCost.type, st.firstCost.id) > 0);
        if (st.curDayMoney.freeNum)
          st.isFree = st.curDayMoney.freeNum
            .indexOf(n + 1) >= 0;
        setPart("consumeGrp1", { visible: !st.isFree });
        setPart("consumeGrp2", { visible: st.isFree });
      }
    }
  };

  const updateRewards = () => {
    if (0 == st.actId) return; // eslint-disable-line eqeqeq
    let day = 0;
    if (1 == st.type) { // eslint-disable-line eqeqeq
      const info = infoOf(st.actId);
      if (!info) {
        throwAt("updateRewards:info.openTime");
        return;
      }
      const n = new Date(1000 * info.openTime);
      const s = new Date(n.getFullYear(),
        n.getMonth(), n.getDate()).getTime();
      day = Math.floor(((params.serverTimeMs ?? 0) - s)
        / 86400000) + 1;
    } else {
      day = params.sectionOpenDay ?? 1;
    }
    st.day = day;
    pend("getActivityConfigByIdInner");
    const a = params.configByDay !== undefined
      ? params.configByDay
      : OPEN_SERVER_TREASURE_SAMPLE_DATA.dayRow
        && { [day]: OPEN_SERVER_TREASURE_SAMPLE_DATA.dayRow };
    if (a && a[day]) {
      const r = a[day];
      st.curDayMoney = r;
      st.highRewards = r.SpecialRewards ?? null;
      st.otherRewards = r.NormalRewards ?? null;
      mark("highList"); mark("otherList");
      pend("qYVITextFlowInner");
      setPart("actDesc", { textFlow: r.Description ?? null });
      if (!r.DrawPrice) {
        throwAt("updateRewards:DrawPrice[0]");
        return;
      }
      const o = r.DrawPrice[0];
      if (o) {
        st.drawPrice = o;
        setPart("moneyImg",
          { source: getMoneyIcon(o.type) });
        setPart("labConsume", { text: "单次消耗" });
        setPart("extractMoney", { text: o.count });
        setPart("labSurplus", { text: "剩余" });
        setPart("labSurplusNum",
          { text: `${ownedOf(o.type)}` });
        setPart("moneyImg3",
          { source: getMoneyIcon(o.type) });
      }
      for (const id of ["moneyImg2", "labConsume2",
          "extractMoney2", "labSurplus2",
          "labSurplusNum2", "moneyImg4"])
        setPart(id, { visible: false });
      if (r.FirstCost) {
        const l = r.FirstCost[0];
        if (l) {
          st.firstCost = l;
          setRed(st.isHasTimes
            && ownedOf(l.type, l.id) > 0);
          const row = sztgR(l.type, l.id);
          if (!row) {
            throwAt("updateRewards:sztgR[1]");
            return;
          }
          const h = `${row[1]}`;
          setPart("labConsume2", { text: "(优先消耗" });
          setPart("extractMoney2",
            { text: `*${l.count})` });
          setPart("moneyImg2", { source: h });
          setPart("labSurplus2", { text: "剩余" });
          setPart("labSurplusNum2",
            { text: `${ownedOf(l.type, l.id)}` });
          setPart("moneyImg4", { source: h });
          for (const id of ["moneyImg2", "labConsume2",
              "extractMoney2", "labSurplus2",
              "labSurplusNum2", "moneyImg4"])
            setPart(id, { visible: true });
        }
      }
    }
  };

  const canLuckDraw = () => {
    if (!st.curDayMoney) return -1;
    if (st.chouNumber >= st.curDayMoney.Maxcount) {
      eff("tip:今日抽奖次数已达上限");
      return -2;
    }
    pend("getBagCapacityInner");
    const bag = params.bagRemain12 === undefined
      ? { bagremain: [0, 11, 11], bagtips: "合成背包不足" }
      : params.bagRemain12;
    if (bag && !(params.bagCapacity ?? true)) {
      eff(`tip:${bag.bagtips}`);
      return -3;
    }
    if (st.drawPrice && !st.isFree) {
      const have = ownedOf(st.drawPrice.type);
      const price = st.curDayMoney.DrawPrice?.[0]?.count;
      if (price === undefined) {
        throwAt("canLuckDraw:DrawPrice[0].count");
        return null;
      }
      const itemCount = st.firstCost
        ? (params.itemCountById
            ?? ownedOf(0, st.firstCost.id)) : 0;
      if (have < price
          && (!st.firstCost
            || itemCount < st.firstCost.count)) {
        eff("open:TipsInsuffResourcesView:qatYuanbao(4)透出");
        return -4;
      }
    }
    return 1;
  };

  const onLuckDraw = () => {
    const code = canLuckDraw();
    st.canDraw = code;
    if (1 == code) // eslint-disable-line eqeqeq
      eff(`send_25_1:${st.actId}:cOpenServerTreasure(17)透出`);
    else eff("removeTimer:onLuckDraw");
    return code;
  };

  const viewOpen = () => {
    st.type = params.type ?? 0;
    st.actId = params.actId ?? 10025;
    mark("highScroller"); mark("otherScroller");
    setRed(false);
    mark("highList"); mark("otherList");
    eff("MouseScroller.bind:highScroller");
    eff("MouseScroller.bind:otherScroller");
    setPart("labConsume_2", { text: "每日首次抽奖免费" });
    eff("observe:post_25_3->updateInfo");
    eff("observe:post_25_4->updateInfo");
    eff("observe:post_extractResult->playMcSound");
    eff("observe:post_26_28->updateRewards");
    eff("observe:postMoneyChange->updateMoney");
    eff("addEvent:ITEM_NUM_UPDATE->updateMoney2");
    eff("bind:receiveBtn,receiveBtn2:onClick");
    eff("bind:moneyImg1-4:mouseMove双绑");
    mark("receiveBtn"); mark("receiveBtn2");
    updateRewards();
    if (!st.threw) updateInfo();
  };

  const winOpen = () => {
    if (st.host === "app.OpenServerTreasureWin3")
      st.viewType = 2;
    const arg = params.arg;
    if (arg) {
      let n = arg;
      if (n && n[0]) n = n[0];
      st.type = n.type;
      const s = n.id;
      if (n.title) {
        st.titleSource = n.title;
        setPart("imgTitle", { source: n.title });
      }
      if (!s) {
        throwAt("open:arg.id.length");
        return;
      }
      for (let a = 0; a < s.length; a++) {
        if (infoOf(s[a])) {
          st.actId = s[a];
          break;
        }
      }
    }
    if (!st.curPanel) {
      st.curPanel = "app.OpenServerTreasureView";
      st.panelState = 2 == st.viewType // eslint-disable-line eqeqeq
        ? "state2" : "state1";
      mark("infoGrp");
      eff(`curPanel.open:${st.type}:${st.actId}`);
    } else {
      eff("curPanel已存在不重开");
    }
    eff("addEvent:CLOSE_TREASURE->updateActivity");
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (skin === "OpenServerTreasureWinSkin") {
    if (event === "initUI") {
      st.branch = `${st.host}.initUI`;
      eff("bind:closeBtn:onClick");
      mark("closeBtn");
    } else if (event === "open") {
      st.branch = `${st.host}.open`;
      winOpen();
    } else if (event === "updateActivity") {
      st.branch = `${st.host}.updateActivity`;
      if (!infoOf(st.actId)) eff("close:win");
    } else if (event === "onClick") {
      st.branch = `${st.host}.onClick`;
      if ((params.target ?? "closeBtn") === "closeBtn")
        eff("close:win");
    } else if (event === "close") {
      st.branch = `${st.host}.close`;
      eff("removeEvent:CLOSE_TREASURE");
      eff("unbind:closeBtn");
      if (st.curPanel) eff("curPanel:Naoc+close(引用不置空)");
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (event === "open") {
    st.branch = "OpenServerTreasureView.open";
    viewOpen();
  } else if (event === "updateRewards") {
    st.branch = "OpenServerTreasureView.updateRewards";
    if (params.type !== undefined) st.type = params.type;
    if (params.actId !== undefined) st.actId = params.actId;
    updateRewards();
  } else if (event === "updateInfo") {
    st.branch = "OpenServerTreasureView.updateInfo";
    if (params.actId !== undefined) st.actId = params.actId;
    updateInfo();
  } else if (event === "updateMoney") {
    st.branch = "OpenServerTreasureView.updateMoney";
    if (st.drawPrice)
      setPart("labSurplusNum",
        { text: `${ownedOf(st.drawPrice.type)}` });
  } else if (event === "updateMoney2") {
    st.branch = "OpenServerTreasureView.updateMoney2";
    // 松比较照录: e == firstCost.id
    if (st.firstCost && params.id == st.firstCost.id) { // eslint-disable-line eqeqeq
      setPart("labSurplusNum2", {
        text: `${ownedOf(st.firstCost.type, st.firstCost.id)}` });
      setRed(st.isHasTimes
        && ownedOf(st.firstCost.type, st.firstCost.id) > 0);
    }
  } else if (event === "onClick") {
    st.branch = "OpenServerTreasureView.onClick";
    if (params.target === "receiveBtn2") {
      if (params.timerExists)
        eff("onLuckDraws:已有定时不重排");
      else eff("timer:150x10:onLuckDraw");
    } else if ((params.target ?? "receiveBtn")
        === "receiveBtn") {
      onLuckDraw();
    }
  } else if (event === "canLuckDraw") {
    st.branch = "OpenServerTreasureView.canLuckDraw";
    st.canDraw = canLuckDraw();
  } else if (event === "playMcSound") {
    st.branch = "OpenServerTreasureView.playMcSound";
    const result = params.result;
    if (!result) {
      throwAt("playMcSound:result.length");
    } else if (result.length > 0) {
      setPart("isExtractImg", { visible: false });
      st.extractItemData = result[0];
      mark("extractItem");
      setPart("extractMc", { visible: true });
      eff("mc:kfcj:播完隐extractMc");
      eff("sound:GOLD");
    }
  } else if (event === "mouseMove"
      || event === "mouseMove2") {
    st.branch = `OpenServerTreasureView.${event}`
      + (event === "mouseMove2" ? "(死代码未绑定)" : "");
    if (event === "mouseMove2") pend("mouseMove2DeadCode");
    const target = params.target ?? "moneyImg";
    if (params.mouseOut) {
      eff("closeTips");
    } else if (target === "moneyImg"
        || target === "moneyImg3") {
      if (!st.drawPrice) {
        throwAt("mouseMove:drawPrice.type");
      } else {
        const row = (params.numericalIcon
          ?? OPEN_SERVER_TREASURE_SAMPLE_DATA
            .numericalIcon)?.[st.drawPrice.type];
        if (!row) throwAt("mouseMove:NumericalIcon.description");
        else if (row.description)
          eff(`tips:TIPS_MONEY:${row.description}`);
      }
    } else if (target === "moneyImg2"
        || target === "moneyImg4") {
      if (!st.firstCost) {
        throwAt("mouseMove:firstCost.id");
      } else {
        const item = (params.stdItems
          ?? OPEN_SERVER_TREASURE_SAMPLE_DATA
            .stdItems)?.[st.firstCost.id];
        if (item) eff(`tips:TIPS_EQUIP:${item.id}`);
      }
    }
  } else if (event === "updateCDTime") {
    st.branch = "OpenServerTreasureView.updateCDTime";
    if (params.cdTime !== undefined) st.cdTime = params.cdTime;
    updateCDTime();
  } else if (event === "close") {
    st.branch = "OpenServerTreasureView.close";
    eff("MouseScroller.unbind:high/other");
    eff("mc:destroy");
    st.drawPrice = null;
    st.firstCost = null;
    st.curDayMoney = null;
    eff("unbind:receiveBtn,receiveBtn2,moneyImg1-4");
    eff("removeTimer:updateCDTime");
    eff("removeEvent:ITEM_NUM_UPDATE");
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

export function openServerTreasureListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    if (id === "highList")
      return (data?.highRewards ?? []).map((d) => ({
        data: d, skinName: "ItemBaseSkin" }));
    if (id === "otherList")
      return (data?.otherRewards ?? []).map((d) => ({
        data: d, skinName: "ItemBaseSkin" }));
    return null;
  };
}

export function openServerTreasureSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyOpenServerTreasureSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    redVisible: data.redVisible ?? null,
    highCount: data.highRewards?.length ?? 0,
    otherCount: data.otherRewards?.length ?? 0,
    extractText: data.parts?.extractCount?.text ?? null,
    againText: data.parts?.againCount?.text ?? null,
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
      redVisible: data.redVisible ?? null };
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
