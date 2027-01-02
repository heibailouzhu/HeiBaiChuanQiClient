// openServerGift 目录三皮肤 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百六十二步):
// OpenServerGiftWinSkin +
// OpenServerGiftViewSkin +
// OpenServerGiftItemSkin (web/openServerGift
// 开服好礼父窗+礼包面板+礼包项; 活动协议
// sys25 此前已接入, 无新协议; 不连服务器,
// send_25_1 只透出 effect 不真发)。
// 盘点: EXML 共 615, 类名未提及者本步前
// 复算 177 (含 allPlatformFuli 渠道 64
// 只登记不推进, 提及法高估剩余; 三皮肤
// 上一步下一步候选已提及, 故本步本身
// 不减数), 本步后见 README (下一步候选
// Investment/SevenDayLogin 四皮肤亦已
// 提及, 仍 177)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML 精确引用, 不含自身 class 与
// skin-index.json):
// - OpenServerGiftWinSkin (1027x690,
//   EXML 引用 0/JS skinName 1): dragDropUI
//   apay_bg2_png/两 apay_tab_bg 隐图/
//   titleImg biaoti_kaifuhaoli/左右
//   com_bg_kuang_6_png 框/closeBtn apay_x2/
//   btnScroller>tabBar
//   itemRendererSkinName=
//   ActivityPayButtonSkin 竖排 gap2/
//   infoGrp 707x538。宿主
//   app.OpenServerGiftWin (注册
//   yCIt.CtcxUT): ctor selectIdx=0。
//   initUI: tabBar.itemRenderer=
//   OpenServerTabItemView (无 skinName,
//   靠 EXML 赋 ActivityPayButtonSkin),
//   绑 closeBtn, tabBar CHANGE->
//   updatePag, 观察 edHC.post_26_28 与
//   TQkyOx.post_25_1/25_2/25_3/25_4/25_5
//   ->getAllTabList (HFTK 去重与否
//   pending)。open(...arg): arg 全忽略,
//   titleImg.source="biaoti_kaifuhaoli",
//   MouseScroller.bind(btnScroller),
//   getAllTabList(), updatePag()。
//   getAllTabList: 先读
//   GlobalData.sectionOpenDay 弃值 (逗号
//   表达式残留), 逐 n in
//   ActivityOpenServiceConf, 行 actId 有
//   getActivityInfo (actvityDatas||
//   pActvityDatas) 且 isCheckOpen(
//   openlimit) 真才入页签 (openlimit
//   缺失有玩家返真/无玩家返假, 内层
//   pending); tabBar.dataProvider 换新,
//   selectedIndex=selectIdx<=len-1?
//   selectIdx:0 (负值照赋; close 后
//   selectIdx=null, null<=len-1 为真
//   故 selectedIndex 赋 null; 空表
//   selectIdx=0 亦赋 0)。updatePag:
//   selectIdx=selectedIndex, 项=
//   getItemAt(selectedIndex); 项在且
//   item.view 真才: curPanel 在先 Naoc+
//   close, getDefinitionByName(view)
//   在才 new 面板铺满 infoGrp 并
//   open(item.actId)——每次 updatePag
//   都重建面板 (同页签亦然), 项缺失/
//   无 view 时旧面板残留不关, 定义
//   缺失时旧面板已关但 curPanel 引用
//   不置空 (下次再 Naoc+close 一遍)。
//   页签项 OpenServerTabItemView.
//   dataChanged: redDot 先隐,
//   labelDisplay.text=data.name+""
//   (data 缺失已隐红点后抛), info=
//   getActivityInfo(data.actId);
//   data.redpoint 真时仅 info&&info.info
//   才判: info.id==ISYR.investment
//   (10006, 查 info.id 非 data.actId)
//   且 1==info.info.IsBuy 时
//   redDot.visible=0!=info.redDot 直接
//   返回, 否则 redDot 显+setRedImg(
//   redpoint); redpoint 真但 info/
//   info.info 缺失红点恒隐 (不看
//   info.redDot); 无 redpoint 时
//   info 在才 redDot.visible=
//   0!=info.redDot。onClick closeBtn
//   关窗。close: 父类 close 传整个
//   arguments 数组作单参, $onClose,
//   MouseScroller.unbind, 解绑
//   closeBtn/CHANGE, selectIdx=null,
//   curPanel Naoc+close (引用不置空)。
// - OpenServerGiftViewSkin (707x538,
//   EXML 引用 0/JS skinName 1, 在 Gift/
//   子目录): kf_lb_bg1_png 底/
//   giftScroller (宽 650 无高)>
//   giftList itemRendererSkinName=
//   OpenServerGiftItemSkin 横排 gap1/
//   giftIcon kf_lb_p1 x1.3/kf_lb_bg2/
//   giftDesc 空/rewards List
//   ItemBaseSkin 横排 gap15/receiveBtn
//   「立即购买」kf_kftz_btn/actTime 空/
//   icon_yuanbao/giftMoney 空/buyImg
//   kf_lb_yigoumai 默认显 (无
//   visible=false, 首刷前残留显)。
//   宿主 app.OpenServerGiftView: ctor
//   lastSelected=-1/curItemData=null/
//   actId=0/listInfo=[]/cdTime=0。
//   open(...arg): arg[0] 真才
//   actId=它 (假残留), rewards.
//   itemRenderer=ItemBase,
//   giftScroller 横滚条 autoVisibility
//   与 visible 双关, giftList.
//   itemRenderer=OpenServerGiftItemView,
//   arrList 新建喂 giftList, ITEM_TAP->
//   listClick, 观察 post_25_3/25_5->
//   updateList (每次 open 都 HFTK),
//   绑 receiveBtn, updateList()。
//   updateList: listInfo 先清空,
//   e=sectionOpenDay, i=getActivityInfo
//   (actId), n=getActivityConfigById
//   (actId) (conf 在才
//   Activity{ActivityType}Config
//   [actId], 表内无 actId 退回整表,
//   conf 缺 null); i&&i.info&&n 才:
//   cdTime=endTime-floor(serverTime/
//   1000), cdTime 真值才 +=floor(timer/
//   1000) 后 updateCDTime 并每秒定时
//   (cdTime=0 不启定时 actTime 残留,
//   负值照启立即清空); 逐 s in i.info:
//   a=i.info[s], n[a.id] 在且
//   n[a.id].BuyDayLmt<=e 时 0==a.times
//   给 state1 (已购买) 否则 state2
//   (可购买), 否则 state0 (未开启;
//   配置行缺失/BuyDayLmt 缺失亦落
//   state0, times 缺失 0==undefined
//   假落 state2), 入列 {giftId:a.id,
//   state, actID:actId, isVis:false}。
//   其后无条件 sortFun (state 降序
//   2>1>0, 同 state giftId 升序),
//   listInfo[0].isVis=true——listInfo
//   空 (info/config 缺失或 info 空)
//   此处抛, arrList 不换 (旧列表残留)、
//   lastSelected 不重置; 正常则
//   arrList.replaceAll, lastSelected=0,
//   giftList.selectedIndex=0,
//   updateView(0)。updateCDTime:
//   e=cdTime-floor(timer/1000),
//   actTime="剩余时间："+
//   getFormatBySecond(e,TIME_FORMAT_18)
//   (内乘 1000 后按毫秒常量除, 天/时/
//   分正确), e<=0 停定时并清空。
//   listClick(t): 0!=t.item.state 才
//   处理 (state0 点击全忽略,
//   curItemData 残留); lastSelected>=0
//   先清 listInfo[lastSelected].isVis
//   (越界读 undefined.isVis 抛),
//   lastSelected=selectedIndex,
//   curItemData=t.item, 选中在界内才
//   listInfo[selected].isVis=true,
//   replaceAll, updateView(selected)。
//   updateView(e): 先 buyImg 隐/
//   receiveBtn 显; i=listInfo[e],
//   n=getActivityConfigById(actId);
//   i&&n 才逐 s in n 找首个
//   n[s].GiftBoxNum==i.giftId (松比较,
//   按 GiftBoxNum 扫描非按键查, 与
//   礼包项按键查可分叉, 重复
//   GiftBoxNum 首个胜): curItemData=i,
//   rewards 喂 award, giftIcon.source=
//   actlogo+"", giftDesc.textFlow=qYVI(
//   replace(language_Common_106
//   「花费%s元宝即可购买%s」带色标,
//   price[0].count, name)), giftMoney.
//   text=price[0].count (数字直赋),
//   state1 时 buyImg 显/receiveBtn 隐,
//   break。无匹配则 rewards/图标/描述/
//   金额全残留 (仅 buyImg/receiveBtn
//   已重置); price 缺失/空则 rewards/
//   图标已赋后读 price[0].count 抛
//   (描述/金额残留, state1 的 buyImg
//   尚未显)。onClick receiveBtn:
//   curItemData 在才 send_25_1(actId,
//   Operate.cBuy=12, [curItemData.
//   giftId]) 只透出 (send 内层 conf
//   缺失不发; 真实 ActivityType
//   10002=Discount 在 writeByte 名单
//   内故 giftId 写 byte, 非名单类型
//   因第三项常量 10019 恒真落
//   writeInt)。close: 父类 close 传
//   数组单参, $onClose, 解 ITEM_TAP/
//   CD 定时/receiveBtn, actId/
//   listInfo/curItemData 不重置。
// - OpenServerGiftItemSkin (142x227,
//   EXML 引用 1: ViewSkin giftList /
//   JS skinName 0, 经
//   itemRendererSkinName 与宿主
//   itemRenderer 双路): kf_lb_k 框/
//   giftIcon kf_lb_p1/giftTitle
//   kf_lb_t1/unopenedImg kf_lb_k2 隐/
//   isSelectImg kf_lb_k3 隐/openDesc
//   「开服第4天开启」隐/buyImg
//   kf_lb_yigoumai 隐。宿主
//   app.OpenServerGiftItemView
//   (BaseItemRender) dataChanged:
//   data 真才: isSelectImg.visible=
//   data.isVis, openDesc/buyImg/
//   unopenedImg 先全隐; e=
//   getActivityConfigById(data.actID),
//   e&&e[data.giftId] 在才 giftIcon.
//   source=actlogo+"", giftTitle.
//   source=titleImg+"", state1:
//   unopenedImg+buyImg 显 (已购买亦
//   盖遮罩), state0: unopenedImg+
//   openDesc 显且 openDesc.text=
//   replace(language_Common_105
//   「开服第%s天开启」, BuyDayLmt),
//   state2 空分支无操作。data 假则
//   全残留 (含 isSelectImg); 配置/
//   行缺失图标标题残留 (显隐已重置);
//   actlogo/titleImg 缺失拼
//   "undefined"; 其余 state 与
//   state2 同貌; isVis 缺失
//   visible 赋 undefined。
// 真实配置 (check 注入不入仓):
// ActivityOpenServiceConf 10 页签
// (1-7 新充礼包 10028-10034 view=
// OpenServerSportsView 无 conf 行,
// 8 七日登录 10004, 9 开服礼包
// 10023 view=OpenServerGiftView,
// 10 锻造好礼 10024; 全无
// openlimit/redpoint), 10023 conf
// 在 PActivitiesConf ActivityType
// 10002 (Discount), Activity10002
// Config[10023] 6 行 GiftBoxNum
// 1-6 与键一致, BuyDayLmt
// 1/1/1/2/3/4, price 元宝
// 498/680/518/388/999/999。
// 未核清: qYVI textFlow 内层、ItemBase
// 项渲染、ActivityPayButtonSkin 页签
// 项其余赋值、isCheckOpen 内层、
// HFTK 观察去重、post_25_x/26_28
// 触发时序、info.times 服务端语义。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

// 合成样本 (结构仿 ActivityOpenServiceConf /
// Activity10002Config 行与活动 info 形状,
// 非真实数据; 真实配置 check 时注入)
export const OPEN_SERVER_GIFT_SAMPLE_DATA = {
  openService: {
    1: { Id: 1, actId: 92001, name: "合成开服礼包",
      view: "app.OpenServerGiftView" },
    2: { Id: 2, actId: 92002, name: "合成七日登录",
      view: "app.SevenDayLoginView" },
  },
  confs: {
    92001: { ActivityType: 10002 },
    92002: { ActivityType: 10004 },
  },
  rows: {
    92001: {
      1: { GiftBoxNum: 1, BuyDayLmt: 1,
        name: "合成经验礼包", actlogo: "kf_lb_p1",
        titleImg: "kf_lb_t1",
        price: [{ id: 4, type: 4, count: 100 }],
        award: [{ id: 300, type: 0, count: 10 }] },
      2: { GiftBoxNum: 2, BuyDayLmt: 2,
        name: "合成技能礼包", actlogo: "kf_lb_p2",
        titleImg: "kf_lb_t2",
        price: [{ id: 4, type: 4, count: 200 }],
        award: [{ id: 261, type: 0, count: 168 },
          { id: 249, type: 0, count: 1 }] },
      3: { GiftBoxNum: 3, BuyDayLmt: 4,
        name: "合成祝福礼包", actlogo: "kf_lb_p3",
        titleImg: "kf_lb_t3",
        price: [{ id: 4, type: 4, count: 300 }],
        award: [{ id: 269, type: 0, count: 49 }] },
    },
  },
  info: {
    endTime: 1700000000 + 90061,
    info: [
      { id: 1, times: 0 },
      { id: 2, times: 1 },
      { id: 3, times: 1 },
    ],
  },
};

export const OPEN_SERVER_GIFT_SKINS = {
  OpenServerGiftWinSkin: S(1027, 690,
    "app.OpenServerGiftWin", 0, 1, {
      dragDropUI: P("apay_bg2_png"),
      titleImg: P("biaoti_kaifuhaoli"),
      closeBtn: P(),
      btnScroller: P(),
      tabBar: P(),
      infoGrp: P(),
    }),
  OpenServerGiftViewSkin: S(707, 538,
    "app.OpenServerGiftView", 0, 1, {
      giftScroller: P(),
      giftList: P(),
      giftIcon: P("kf_lb_p1"),
      giftDesc: P(null, ""),
      rewards: P(),
      receiveBtn: P(),
      actTime: P(null, ""),
      giftMoney: P(null, ""),
      buyImg: P("kf_lb_yigoumai"),
    }),
  OpenServerGiftItemSkin: S(142, 227,
    "app.OpenServerGiftItemView", 1, 0, {
      giftIcon: P("kf_lb_p1"),
      giftTitle: P("kf_lb_t1"),
      unopenedImg: P("kf_lb_k2", null, false),
      isSelectImg: P("kf_lb_k3", null, false),
      openDesc: P(null, "开服第4天开启", false),
      buyImg: P("kf_lb_yigoumai", null, false),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(OPEN_SERVER_GIFT_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function openServerGiftSkinData({
  skin = "OpenServerGiftViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = OPEN_SERVER_GIFT_SKINS[skin]
    ?? OPEN_SERVER_GIFT_SKINS.OpenServerGiftViewSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    // View 状态
    actId: 0, cdTime: 0, timerRunning: false,
    listInfo: [], giftItems: null,
    lastSelected: -1, curItemData: null,
    rewardsData: null,
    // Win 状态
    selectIdx: 0, selectedIndex: null,
    tabs: null, curPanel: null, panelActId: null,
    tabLabel: null, tabRedVisible: null,
    tabRedImg: null,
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

  if (params.openService || params.rowsByAct) {
    st.configCounts = {
      tabActIds: params.openService
        ? Object.values(params.openService)
            .map((r) => r.actId) : null,
      tabViews: params.openService
        ? Object.values(params.openService)
            .map((r) => r.view) : null,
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
    return OPEN_SERVER_GIFT_SAMPLE_DATA
      .confs[actId] ?? null;
  };
  const infoOf = (actId) => {
    if (params.activityInfos !== undefined)
      return params.activityInfos?.[actId] ?? null;
    if (params.activityInfo !== undefined
        && actId === (params.actId ?? st.actId))
      return params.activityInfo;
    return actId === 92001
      ? OPEN_SERVER_GIFT_SAMPLE_DATA.info : null;
  };
  const rowsOf = (actId) => {
    pend("getActivityConfigByIdInner");
    if (params.rowsByAct !== undefined)
      return params.rowsByAct?.[actId] ?? null;
    if (params.rows !== undefined) return params.rows;
    return OPEN_SERVER_GIFT_SAMPLE_DATA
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
    setPart("actTime", { text: "剩余时间："
      + (d > 0 ? `${d}天${h}时${m}分`
        : `${h}时${m}分`) });
    if (0 >= e) {
      st.timerRunning = false;
      eff("removeTimer:updateCDTime");
      setPart("actTime", { text: "" });
    }
  };

  const sortFun = (a, b) =>
    a.state > b.state ? -1
    : a.state < b.state ? 1
    : a.giftId < b.giftId ? -1
    : a.giftId > b.giftId ? 1 : 0;

  const updateView = (index) => {
    setPart("buyImg", { visible: false });
    setPart("receiveBtn", { visible: true });
    const i = st.listInfo[index];
    const n = rowsOf(st.actId);
    if (i && n) {
      for (const s in n) {
        if (n[s].GiftBoxNum == i.giftId) { // eslint-disable-line eqeqeq
          st.curItemData = i;
          st.rewardsData = n[s].award ?? null;
          mark("rewards");
          pend("itemBaseRenderInner");
          setPart("giftIcon",
            { source: `${n[s].actlogo}` });
          if (!n[s].price?.[0]) {
            throwAt("updateView:price[0].count");
            return;
          }
          pend("qYVITextFlowInner");
          setPart("giftDesc", { textFlow:
            "|C:0xb4926c&T:花费|"
            + `|C:0xe07e02&T:${n[s].price[0].count}|`
            + "|C:0xb4926c&T:元宝即可购买|"
            + `|C:0xe07e02&T:${n[s].name}|` });
          setPart("giftMoney",
            { text: n[s].price[0].count });
          if (1 == i.state) { // eslint-disable-line eqeqeq
            setPart("buyImg", { visible: true });
            setPart("receiveBtn", { visible: false });
          }
          break;
        }
      }
    }
  };

  const updateList = () => {
    st.listInfo = [];
    const e = params.sectionOpenDay ?? 2;
    const i = infoOf(st.actId);
    const n = rowsOf(st.actId);
    if (i && i.info && n) {
      st.cdTime = i.endTime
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
      for (const s in i.info) {
        const a = i.info[s];
        if (n[a.id] && n[a.id].BuyDayLmt <= e) {
          st.listInfo.push({
            giftId: a.id,
            state: 0 == a.times ? 1 : 2, // eslint-disable-line eqeqeq
            actID: st.actId, isVis: false });
        } else {
          st.listInfo.push({
            giftId: a.id, state: 0,
            actID: st.actId, isVis: false });
        }
      }
    }
    st.listInfo.sort(sortFun);
    if (!st.listInfo[0]) {
      throwAt("updateList:listInfo[0].isVis");
      return;
    }
    st.listInfo[0].isVis = true;
    st.giftItems = st.listInfo;
    mark("giftList");
    st.lastSelected = 0;
    eff("giftList.selectedIndex=0");
    updateView(0);
  };

  const viewOpen = () => {
    const arg = params.arg;
    if (arg?.[0]) st.actId = arg[0];
    else if (params.actId !== undefined)
      st.actId = params.actId;
    eff("rewards.itemRenderer:ItemBase");
    mark("rewards");
    eff("giftScroller.horizontalScrollBar"
      + ".autoVisibility=false,visible=false");
    mark("giftScroller");
    eff("giftList.itemRenderer"
      + ":OpenServerGiftItemView");
    mark("giftList");
    eff("observe:post_25_3->updateList");
    eff("observe:post_25_5->updateList");
    pend("observeDedupInner");
    eff("bind:receiveBtn:onClick");
    mark("receiveBtn");
    updateList();
  };

  const getAllTabList = () => {
    const openService = params.openService
      ?? OPEN_SERVER_GIFT_SAMPLE_DATA.openService;
    const e = [];
    for (const n in openService) {
      const row = openService[n];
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
    pend("tabItemRenderInner");
    st.selectedIndex =
      st.selectIdx <= e.length - 1
        ? st.selectIdx : 0;
  };

  const updatePag = () => {
    st.selectIdx = st.selectedIndex;
    const item = st.tabs?.[st.selectedIndex] ?? null;
    if (item && item.view) {
      if (st.curPanel)
        eff(`curPanel:Naoc+close:${st.curPanel}`);
      const def = params.definitions
        ? !!params.definitions[item.view]
        : true;
      if (def) {
        st.curPanel = item.view;
        mark("infoGrp");
        eff(`curPanel:new:${item.view}`
          + `(open:${item.actId})`);
        st.panelActId = item.actId;
      } else {
        eff(`getDefinitionByName缺失:${item.view}`
          + "(curPanel引用残留)");
      }
    }
  };

  const winOpen = () => {
    setPart("titleImg",
      { source: "biaoti_kaifuhaoli" });
    eff("MouseScroller.bind:btnScroller");
    mark("btnScroller");
    getAllTabList();
    updatePag();
  };

  const tabDataChanged = () => {
    st.tabRedVisible = false;
    st.tabRedImg = null;
    const data = params.data;
    if (!data) {
      throwAt("tabDataChanged:data.name");
      return;
    }
    st.tabLabel = `${data.name}`;
    const e = infoOf(data.actId);
    if (data.redpoint) {
      if (e && e.info) {
        if (e.id == 10006 // eslint-disable-line eqeqeq
            && 1 == e.info.IsBuy) { // eslint-disable-line eqeqeq
          st.tabRedVisible = 0 != e.redDot; // eslint-disable-line eqeqeq
          return;
        }
        st.tabRedVisible = true;
        st.tabRedImg = data.redpoint;
      }
    } else if (e) {
      st.tabRedVisible = 0 != e.redDot; // eslint-disable-line eqeqeq
    }
  };

  const itemDataChanged = () => {
    const data = params.data !== undefined
      ? params.data : st.itemData;
    st.itemData = data ?? null;
    if (!data) return;
    setPart("isSelectImg", { visible: data.isVis });
    setPart("openDesc", { visible: false });
    setPart("buyImg", { visible: false });
    setPart("unopenedImg", { visible: false });
    const e = rowsOf(data.actID);
    const row = e?.[data.giftId];
    if (e && row) {
      setPart("giftIcon",
        { source: `${row.actlogo}` });
      setPart("giftTitle",
        { source: `${row.titleImg}` });
      if (1 == data.state) { // eslint-disable-line eqeqeq
        setPart("unopenedImg", { visible: true });
        setPart("buyImg", { visible: true });
      } else if (0 == data.state) { // eslint-disable-line eqeqeq
        setPart("unopenedImg", { visible: true });
        setPart("openDesc", { visible: true });
        setPart("openDesc", {
          text: `开服第${row.BuyDayLmt}天开启` });
      }
      // state2 与其余 state: 空分支无操作
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (skin === "OpenServerGiftWinSkin") {
    if (event === "initUI") {
      st.branch = "OpenServerGiftWin.initUI";
      eff("tabBar.itemRenderer:OpenServerTabItemView");
      mark("tabBar");
      eff("bind:closeBtn:onClick");
      mark("closeBtn");
      eff("addEvent:tabBar.CHANGE->updatePag");
      for (const p of ["post_26_28", "post_25_1",
          "post_25_2", "post_25_3", "post_25_4",
          "post_25_5"])
        eff(`observe:${p}->getAllTabList`);
      pend("observeDedupInner");
    } else if (event === "open") {
      st.branch = "OpenServerGiftWin.open";
      if (params.selectIdx !== undefined)
        st.selectIdx = params.selectIdx;
      winOpen();
    } else if (event === "getAllTabList") {
      st.branch = "OpenServerGiftWin.getAllTabList";
      if (params.selectIdx !== undefined)
        st.selectIdx = params.selectIdx;
      getAllTabList();
    } else if (event === "updatePag") {
      st.branch = "OpenServerGiftWin.updatePag";
      if (params.selectedIndex !== undefined)
        st.selectedIndex = params.selectedIndex;
      if (params.tabs !== undefined)
        st.tabs = params.tabs;
      updatePag();
    } else if (event === "tabDataChanged") {
      st.branch = "OpenServerTabItemView.dataChanged";
      tabDataChanged();
    } else if (event === "onClick") {
      st.branch = "OpenServerGiftWin.onClick";
      if ((params.target ?? "closeBtn") === "closeBtn")
        eff("close:win");
    } else if (event === "close") {
      st.branch = "OpenServerGiftWin.close";
      eff("MouseScroller.unbind:btnScroller");
      eff("unbind:closeBtn");
      eff("removeEvent:tabBar.CHANGE");
      st.selectIdx = null;
      if (st.curPanel)
        eff("curPanel:Naoc+close(引用不置空)");
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "OpenServerGiftItemSkin") {
    if (event === "dataChanged") {
      st.branch = "OpenServerGiftItemView.dataChanged";
      itemDataChanged();
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (event === "open") {
    st.branch = "OpenServerGiftView.open";
    viewOpen();
  } else if (event === "updateList") {
    st.branch = "OpenServerGiftView.updateList";
    if (params.actId !== undefined)
      st.actId = params.actId;
    updateList();
  } else if (event === "updateView") {
    st.branch = "OpenServerGiftView.updateView";
    if (params.actId !== undefined)
      st.actId = params.actId;
    if (params.listInfo !== undefined)
      st.listInfo = structuredClone(params.listInfo);
    updateView(params.index ?? 0);
  } else if (event === "listClick") {
    st.branch = "OpenServerGiftView.listClick";
    if (params.actId !== undefined)
      st.actId = params.actId;
    if (params.listInfo !== undefined)
      st.listInfo = structuredClone(params.listInfo);
    if (params.lastSelected !== undefined)
      st.lastSelected = params.lastSelected;
    const item = params.item;
    if (!item) {
      throwAt("listClick:item.state");
    } else if (0 != item.state) { // eslint-disable-line eqeqeq
      if (st.lastSelected >= 0) {
        if (!st.listInfo[st.lastSelected]) {
          throwAt("listClick:listInfo[lastSelected]"
            + ".isVis");
        } else {
          st.listInfo[st.lastSelected].isVis = false;
          st.lastSelected = params.selectedIndex;
          st.curItemData = item;
          if (st.giftItems
              && st.lastSelected > -1
              && st.lastSelected
                < st.giftItems.length)
            st.listInfo[st.lastSelected].isVis = true;
          st.giftItems = st.listInfo;
          mark("giftList");
          updateView(st.lastSelected);
        }
      } else {
        st.lastSelected = params.selectedIndex;
        st.curItemData = item;
        if (st.giftItems
            && st.lastSelected > -1
            && st.lastSelected
              < st.giftItems.length)
          st.listInfo[st.lastSelected].isVis = true;
        st.giftItems = st.listInfo;
        mark("giftList");
        updateView(st.lastSelected);
      }
    }
  } else if (event === "updateCDTime") {
    st.branch = "OpenServerGiftView.updateCDTime";
    if (params.cdTime !== undefined)
      st.cdTime = params.cdTime;
    updateCDTime();
  } else if (event === "onClick") {
    st.branch = "OpenServerGiftView.onClick";
    if (params.actId !== undefined)
      st.actId = params.actId;
    if (params.curItemData !== undefined)
      st.curItemData = params.curItemData;
    if ((params.target ?? "receiveBtn")
        === "receiveBtn" && st.curItemData) {
      const conf = confOf(st.actId);
      if (!conf) {
        eff("send_25_1:conf缺失不发");
      } else {
        pend("send_25_1Inner");
        const byteTypes = [10001, 10002, 10003,
          10004, 10005, 10006, 10015, 10017, 10021];
        eff(`send_25_1:${st.actId}:cBuy(12)`
          + `:[${st.curItemData.giftId}]透出(`
          + (byteTypes.includes(conf.ActivityType)
            ? "writeByte" : "writeInt恒真分支")
          + ")");
      }
    }
  } else if (event === "close") {
    st.branch = "OpenServerGiftView.close";
    eff("removeEvent:giftList.ITEM_TAP");
    eff("removeTimer:updateCDTime");
    st.timerRunning = false;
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

export function openServerGiftListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List" && info.tag !== "TabBar")
      return null;
    if (id === "giftList")
      return (data?.giftItems ?? []).map((d) => ({
        data: d,
        skinName: "OpenServerGiftItemSkin" }));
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

export function openServerGiftSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyOpenServerGiftSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    itemCount: data.giftItems?.length ?? 0,
    tabCount: data.tabs?.length ?? 0,
    selectedIndex: data.selectedIndex ?? null,
    panelActId: data.panelActId ?? null,
    curGiftId: data.curItemData?.giftId ?? null,
    rewardsCount: data.rewardsData?.length ?? 0,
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
      curGiftId: data.curItemData?.giftId ?? null };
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
