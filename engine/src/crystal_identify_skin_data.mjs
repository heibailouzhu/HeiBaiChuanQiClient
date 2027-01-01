// crystalIdentify 目录两皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百四十六步):
// CrystalIdentifyWinSkin +
// CrystalIdentifyItemSkin (web/crystalIdentify
// 目录全部两皮肤, 本步收官; 本体活动-水晶
// 鉴定窗 + 鉴定项渲染器)。
// 盘点: EXML 共 615, 类名 (文件名口径) 未在
// 现有 src/tools/slice/test/README 提及者
// 本步前 227 (含 allPlatformFuli 渠道 64
// 只登记不推进, 提及法高估剩余), 本步后
// 225 (两皮肤全覆盖, crystalIdentify
// 目录收官)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName/itemRendererSkinName 精确
// 引用, 不含自身 class):
// - CrystalIdentifyWinSkin (912x646, 宿主
//   app.CrystalIdentifyWin extends gIRYTi,
//   EXML 引用 0, JS 类名 4/皮肤名 1):
//   dragDropUI UIViewFrame
//   skinName=ViewBgWin1Skin; RuleTipsButton
//   ruleId=31 无 id; playList List
//   itemRendererSkinName=
//   CrystalIdentifyItemSkin, TileLayout
//   requestedRowCount=2/
//   requestedColumnCount=2/horizontalGap=4/
//   verticalGap=4。构造 actID=-1,
//   name="CrystalIdentifyWin",
//   setPostData(OPENVIEW_CENTER),
//   reg yCIt.CtcxUT。
// - CrystalIdentifyItemSkin (427x270, 宿主
//   app.CrystalIdentifyItemView extends
//   BaseItemRender, EXML 引用 1 (Win 的
//   itemRendererSkinName), JS 类名 3/皮肤名
//   0): allGrp Group 429x270 (宽于皮肤
//   427 照录); titleName Label text="";
//   itemIcon Image source=13000 (皮肤旧图);
//   itemCount Label text="30" (皮肤旧文);
//   consumeGrp Group (「消耗:」静态 Label +
//   moneyImg source=13010 + moneyNum
//   text=""); surplusNum/expLabel/txt_get
//   Label text=""; suitBtn Button
//   label「鉴 定」skinName=Btn9Skin;
//   redPoint RedDotControl visible=false。
//   构造只 itemId=302 硬编码 (精力水晶),
//   不设 skinName, 靠 Win EXML 的
//   itemRendererSkinName 挂皮肤照录。
// Win 宿主:
// - initUI: 父类 initUI +
//   playList.itemRenderer=
//   CrystalIdentifyItemView +
//   dragDropUI.setParent(this) +
//   setTitle(language_System54「水晶鉴定」)。
// - open(...args) 不调父类 open: HFTK 挂六
//   监听 (postCrytaldentifyResult->appResult
//   旧拼写 Crytal 照录/post_25_3/post_25_4/
//   post_8_1/post_8_3/post_8_4->updateList),
//   args[0] 真才 actID=args[0] (open(0)/
//   open() 保留旧 actID 照录), updateList()。
// - updateList: actID==-1 直接返回;
//   conf=getActivitConf(actID)
//   (ActivitiesConf||PActivitiesConf||
//   ActivitiesShowConf), 表=
//   VlaoF["Activity"+conf.ActivityType+
//   "Config"], row=表[actID], 任一缺失整段
//   不动 playList.dataProvider 残留照录;
//   n=row, 遍历 AppraisalMainConfig[n.type]
//   (for..in 整数键升序), 每行
//   isCheckOpen(l.serveropenday) 真 push
//   {type:n.type,id:l.id,idx:r,tips:l.tips},
//   假 push null 占位保格, r 无论真假递增;
//   dataProvider=new ArrayCollection(s)。
//   现行真实配置: PActivitiesConf[3]
//   ActivityType=2/Level=999/isClosed=1,
//   Activity2Config[3] type=3
//   openView="app.CrystalIdentifyWin"
//   showParam/openParam 999/999 无
//   buttoncolor, AppraisalMainConfig[3]
//   四行 serveropenday 全 openDay=999/
//   level=999, 故现行 updateList 四项全
//   null、每项 allGrp 恒隐照录不纠正。
// - appResult(e): e 真且 e.issure==0 才
//   send_25_2(actID)+payResultMC(1, 窗中心)
//   只透出, 否则 (含 e 空) 提示
//   language_Tips52「|C:0xff7700&T:鉴定失败|」
//   只透出 (成功文 Tips51 本方法不用照录)。
// - close: 父类 close + $onClose +
//   post_gaimItemView(10000) +
//   dragDropUI.destroy() + dragDropUI=null +
//   playList=null 只透出; 二次 close 在
//   destroy 处旧抛错、其后不达照录; close
//   后再 open/updateList 在 playList.
//   dataProvider 处旧抛错照录。
// Item 宿主:
// - childrenCreated: 父类 +
//   vKruVZ(suitBtn,onClick);
//   $onRemoveFromStage: 父类 +
//   suitBtn.removeEventListener(TOUCH_TAP)
//   (与绑定封装不对称照录)。
// - dataChanged: data 空只 allGrp.
//   visible=false, 其余件残留照录; data 真
//   allGrp.visible=true、consumeGrp.
//   visible=false 先行, row=
//   AppraisalMainConfig[data.type][data.id]
//   缺失时标题等不赋残留, 但 idx==0 的
//   txt_get 段仍执行 (见下)。row 真:
//   titleName=row.title, itemCount=
//   row.number[0].count (数字直赋),
//   StdItems[row.number[0].id] 真才
//   itemIcon.source=icon+"" (真实 302
//   精力水晶 icon=13158, 皮肤旧图 13000)。
//   info=getActivityInfo(data.type)
//   (actvityDatas||pActvityDatas 旧拼写),
//   info.info.item 缺失时 surplus/exp/消耗
//   整段不赋残留; a=info.item[data.id-1]
//   缺失旧在 a.allNum 处抛错中断 (其后
//   exp/消耗/txt_get 不达) 照录计数。
//   surplusNum=language_Common_62
//   「剩余次数：」+a.allNum, data.id==4
//   覆写 language_Common_63「不限次数」;
//   expLabel=data.tips (取列表数据非 row)。
//   row.gold 真才: r=getActivityConfigById
//   (data.type) (经 getActivitConf 的
//   ActivityType 查 Activity<Type>Config
//   [type]), r 真且 r.buttoncolor 真才赋
//   redPoint.visible=(持有 number[0].id
//   >=count && a.allNum>0 && 货币余额
//   MPDpiB(gold[0].type)>=gold[0].count
//   && id 非 2/3/4) 并 setRedImg
//   (buttoncolor) 只透出 (现行
//   Activity2Config[3] 无 buttoncolor,
//   红点恒不赋照录; 只有 id=1 可能亮);
//   consumeGrp.visible=gold[0].count>0
//   (真实 id1 gold count=0 恒隐、id2/3/4
//   1000/2000/5000 显); moneyImg.source=
//   sztgR(gold[0].type)[1]+"" (type=2 走
//   NumericalIcon[2] 绑定金币 icon=13009,
//   sztgR 缺行旧在 [1] 处抛错照录计数),
//   moneyNum=gold[0].count+"", textColor=
//   余额>=count ? 16777215 : 15007744。
// - txt_get: 仅 data.idx==0 时每次
//   dataChanged 都 addEventListener
//   (TOUCH_TAP,onGetProps) 重复绑照录 +
//   visible=false + GetPropsView.
//   getPropsTxt(txt_get,itemId=302) 只透出;
//   idx!=0 整件不动 (皮肤默认 visible=true
//   text="" 照录)。
// - onGetProps: route=GetItemRouteConfig
//   [302] (真实 itemid=302), Win 实例
//   ZzTs(CrystalIdentifyWin) 真且
//   GaimItemWin 未开 (ZbzdY 假) 才
//   open(GaimItemWin, route.itemid,
//   {x:win.x,y:win.y},
//   {height:win.height,width:win.width},
//   10000) 只透出; route 缺失而 Win 存在
//   旧在 route.itemid 处抛错照录计数。
// - onClick(suitBtn): player/propSet/
//   AppraisalMainConfig[data.type] 任一缺失
//   静默; id!=4 且 info.item 真且
//   allNum==0 提示 Tips53「鉴定次数不足」
//   直接返回 (row 缺失也先查次数照录);
//   row 缺失其后静默。multipleExp>=row.mexp
//   提示 Tips56「多倍经验超过%s，请消耗后
//   再鉴定」replace overLength(mexp) 只
//   透出; CircleLevel[+circle] 缺失或
//   level>=levelblock 提示 Tips55「已达到
//   转生允许的级别上限，无法鉴定」。
//   id!=1: 只查材料持有>=number[0].count
//   真 send_25_1(data.type, Operate.
//   cAppraisal=4, [data.id]) 只透出, 假
//   onGetProps()+Tips54「鉴定材料不足」
//   (gold 货币不查照录)。id==1 且
//   info.item 缺失静默; useNum>=5 且
//   gold/gold[0] 真才查材料+货币: 双够
//   send_25_1, 材料不够 onGetProps()+
//   Tips54 (优先于货币), 货币不够
//   sztgR 真才 onGetProps()+Tips58
//   「%s不足」replace 货币名; gold 缺失
//   静默。useNum<5 只查材料同 id!=1 分支
//   (货币不查照录)。
// 调用方: Activity2Config[3].openView
// 字符串 "app.CrystalIdentifyWin" 经活动
// 系统通用打开 (全 JS 无 open(Crystal-
// IdentifyWin) 直调), actID 由打开参数传。
// 发包/监听/开闭/提示只透出不真执行。
// 未核清: HFTK/vKruVZ/$onClose 封装细节、
// getPropsTxt/setRedImg/payResultMC 展开、
// ViewBgWin1Skin/Btn9Skin/RedDotControl
// 展开细节 (check 展开核对)、
// isCheckOpen 全条件 (本层注入布尔)。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

export const CRYSTAL_TITLE = "水晶鉴定";
export const CRYSTAL_ITEM_ID = 302;
// 现行真实配置 AppraisalMainConfig[3] 四行
// (config.xml 核对, 只作样本缺省注入)
export const CRYSTAL_ROWS = {
  3: {
    1: { id: 1, title: "超值鉴定",
      tips: "可获得80万多倍经验", mexp: 100000000,
      number: [{ id: 302, type: 0, count: 1 }],
      gold: [{ id: 2, type: 2, count: 0 }],
      serveropenday: { openDay: 999, level: 999 } },
    2: { id: 2, title: "消耗2水晶鉴定",
      tips: "可获得80万多倍经验", mexp: 100000000,
      number: [{ id: 302, type: 0, count: 2 }],
      gold: [{ id: 2, type: 2, count: 1000 }],
      serveropenday: { openDay: 999, level: 999 } },
    3: { id: 3, title: "消耗3水晶鉴定",
      tips: "可获得80万多倍经验", mexp: 100000000,
      number: [{ id: 302, type: 0, count: 3 }],
      gold: [{ id: 2, type: 2, count: 2000 }],
      serveropenday: { openDay: 999, level: 999 } },
    4: { id: 4, title: "消耗5水晶鉴定",
      tips: "可获得80万多倍经验", mexp: 100000000,
      number: [{ id: 302, type: 0, count: 5 }],
      gold: [{ id: 2, type: 2, count: 5000 }],
      serveropenday: { openDay: 999, level: 999 } },
  },
};

export const CRYSTAL_IDENTIFY_SKINS = {
  CrystalIdentifyWinSkin: S(912, 646,
    "app.CrystalIdentifyWin", 0, 4, {
      dragDropUI: P(),
      playList: P(),
    }),
  CrystalIdentifyItemSkin: S(427, 270,
    "app.CrystalIdentifyItemView", 1, 3, {
      allGrp: P(),
      titleName: P(null, ""),
      itemIcon: P("13000"),
      itemCount: P(null, "30"),
      consumeGrp: P(),
      moneyImg: P("13010"),
      moneyNum: P(null, ""),
      surplusNum: P(null, ""),
      expLabel: P(null, ""),
      suitBtn: P(null, "鉴 定"),
      txt_get: P(null, ""),
      redPoint: P(null, null, false),
    }),
};

const isWin = (skin) => skin === "CrystalIdentifyWinSkin";

const WANT = {};
for (const [name, meta]
    of Object.entries(CRYSTAL_IDENTIFY_SKINS))
  WANT[name] = Object.keys(meta.parts);

// 单项 dataChanged 求值 (Win 列表项与 Item
// 直挂共用): 返回赋值面 + 抛错段, 不真执行。
function itemView(data, ctx) {
  const v = {
    data: data ?? null,
    allGrpVisible: true,
    consumeGrpVisible: true,
    titleName: null, itemCount: null,
    itemIcon: null, surplusNum: null,
    expLabel: null, moneyImg: null,
    moneyNum: null, moneyNumColor: null,
    redPointVisible: null, redImg: null,
    txtGetVisible: null, txtGetBinds: 0,
    threw: false, throwStage: null,
  };
  if (!data) {
    v.allGrpVisible = false;
    v.consumeGrpVisible = null; // 不动残留
    return v;
  }
  v.allGrpVisible = true;
  v.consumeGrpVisible = false;
  const row = ctx.rows?.[data.type]?.[data.id] ?? null;
  if (row) {
    v.titleName = row.title;
    v.itemCount = row.number[0].count;
    if (ctx.stdIcon != null)
      v.itemIcon = `${ctx.stdIcon}`;
    const items = ctx.infoItems ?? null;
    if (items) {
      const a = items[data.id - 1] ?? null;
      if (!a) {
        v.threw = true;
        v.throwStage = "info.item.allNum";
        return v;
      }
      v.surplusNum = data.id === 4
        ? "不限次数" : `剩余次数：${a.allNum}`;
      v.expLabel = data.tips;
      if (row.gold) {
        if (ctx.buttoncolor) {
          v.redPointVisible =
            ctx.itemHold >= row.number[0].count
            && a.allNum > 0
            && ctx.moneyBalance >= row.gold[0].count
            && data.id !== 4 && data.id !== 3
            && data.id !== 2;
          v.redImg = ctx.buttoncolor;
        }
        v.consumeGrpVisible = row.gold[0].count > 0;
        if (ctx.moneyIcon == null) {
          v.threw = true;
          v.throwStage = "sztgR[1]";
          return v;
        }
        v.moneyImg = `${ctx.moneyIcon}`;
        v.moneyNum = `${row.gold[0].count}`;
        v.moneyNumColor =
          ctx.moneyBalance >= row.gold[0].count
            ? 16777215 : 15007744;
      }
    }
  }
  if (data.idx === 0) {
    v.txtGetBinds = 1;
    v.txtGetVisible = false;
  }
  return v;
}

const ctxOf = (params) => ({
  rows: params.rows ?? CRYSTAL_ROWS,
  infoItems: params.infoItems === undefined
    ? [{ allNum: 3, useNum: 2 },
       { allNum: 5, useNum: 0 },
       { allNum: 5, useNum: 0 },
       { allNum: 0, useNum: 0 }]
    : params.infoItems,
  itemHold: params.itemHold ?? 10,
  moneyBalance: params.moneyBalance ?? 6000,
  buttoncolor: params.buttoncolor ?? null,
  stdIcon: params.stdIcon === undefined
    ? 13158 : params.stdIcon,
  moneyIcon: params.moneyIcon === undefined
    ? 13009 : params.moneyIcon,
  moneyName: params.moneyName === undefined
    ? "绑定金币" : params.moneyName,
});

export function crystalIdentifySkinData({
  skin = "CrystalIdentifyWinSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = CRYSTAL_IDENTIFY_SKINS[skin]
    ?? CRYSTAL_IDENTIFY_SKINS.CrystalIdentifyWinSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true,
    drawState: null,
    actID: -1, title: null, items: null,
    itemViews: [], closed: false,
    dragDropUINull: false, playListNull: false,
    data: null, view: null, txtGetBinds: 0,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        textFlow: null };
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
  const ctx = ctxOf(params);

  const applyViewToParts = (v) => {
    if (v.allGrpVisible != null)
      setPart("allGrp", { visible: v.allGrpVisible });
    if (v.consumeGrpVisible != null)
      setPart("consumeGrp",
        { visible: v.consumeGrpVisible });
    if (v.titleName != null)
      setPart("titleName", { text: v.titleName });
    if (v.itemCount != null)
      setPart("itemCount", { text: v.itemCount });
    if (v.itemIcon != null)
      setPart("itemIcon", { source: v.itemIcon });
    if (v.surplusNum != null)
      setPart("surplusNum", { text: v.surplusNum });
    if (v.expLabel != null)
      setPart("expLabel", { text: v.expLabel });
    if (v.moneyImg != null)
      setPart("moneyImg", { source: v.moneyImg });
    if (v.moneyNum != null)
      setPart("moneyNum", { text: v.moneyNum });
    if (v.redPointVisible != null)
      setPart("redPoint",
        { visible: v.redPointVisible });
    if (v.txtGetVisible != null)
      setPart("txt_get", { visible: v.txtGetVisible });
  };

  const updateList = () => {
    if (st.actID === -1) return;
    const conf = params.activityConf === undefined
      ? { ActivityType: 2 } : params.activityConf;
    const table = params.activityTable === undefined
      ? { [st.actID]: { type: 3 } }
      : params.activityTable;
    const row = conf && table
      ? table[st.actID] ?? null : null;
    if (!row) return; // dataProvider 残留
    if (st.playListNull) {
      st.threw = true;
      st.throwStage = "playList.dataProvider";
      return;
    }
    const rows = ctx.rows?.[row.type] ?? {};
    const checkOpen = params.checkOpen ?? false;
    const items = [];
    let r = 0;
    for (const key of Object.keys(rows)
        .sort((a, b) => Number(a) - Number(b))) {
      const l = rows[key];
      const open = Array.isArray(checkOpen)
        ? !!checkOpen[r] : !!checkOpen;
      items.push(open
        ? { type: row.type, id: l.id, idx: r,
            tips: l.tips }
        : null);
      r++;
    }
    st.items = items;
    st.itemViews = items.map((d) => itemView(d, ctx));
    setPart("playList", {});
    eff(`playList.dataProvider:${items.length}透出`);
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    st.branch = `${meta.host}.initUI`;
    st.title = CRYSTAL_TITLE;
    setPart("dragDropUI", {});
    eff("playList.itemRenderer=CrystalIdentifyItemView透出");
    eff("dragDropUI.setParent透出");
    eff(`dragDropUI.setTitle:${CRYSTAL_TITLE}透出`);
  } else if (event === "open") {
    st.branch = `${meta.host}.open`;
    st.closed = false;
    for (const m of ["postCrytaldentifyResult",
        "post_25_3", "post_25_4", "post_8_1",
        "post_8_3", "post_8_4"])
      eff(`listen:${m}透出`);
    if (params.actID) st.actID = params.actID;
    updateList();
  } else if (event === "updateList") {
    st.branch = `${meta.host}.updateList`;
    updateList();
  } else if (event === "appResult") {
    st.branch = `${meta.host}.appResult`;
    if (params.result && params.result.issure === 0) {
      eff(`send_25_2:${st.actID}透出`);
      eff("payResultMC:1,中心透出");
    } else {
      eff("提示:language_Tips52鉴定失败透出");
    }
  } else if (event === "close") {
    st.branch = `${meta.host}.close`;
    eff("superClose透出");
    eff("$onClose透出");
    eff("post_gaimItemView:10000透出");
    if (st.dragDropUINull) {
      st.threw = true;
      st.throwStage = "dragDropUI.destroy";
    } else {
      eff("dragDropUI.destroy透出");
      st.dragDropUINull = true;
      st.playListNull = true;
      st.closed = true;
    }
  } else if (event === "childrenCreated") {
    st.branch = `${meta.host}.childrenCreated`;
    eff("bindSuitBtn透出");
  } else if (event === "removeFromStage") {
    st.branch = `${meta.host}.$onRemoveFromStage`;
    eff("suitBtn.removeEventListener透出");
  } else if (event === "dataChanged") {
    st.branch = `${meta.host}.dataChanged`;
    st.data = params.data ?? null;
    const v = itemView(st.data, ctx);
    st.view = v;
    st.txtGetBinds += v.txtGetBinds;
    if (v.threw) {
      st.threw = true;
      st.throwStage = v.throwStage;
    }
    applyViewToParts(v);
    if (v.txtGetBinds)
      eff(`getPropsTxt:txt_get,${CRYSTAL_ITEM_ID}透出`);
    if (v.redImg != null)
      eff(`redPoint.setRedImg:${v.redImg}透出`);
  } else if (event === "getProps") {
    st.branch = `${meta.host}.onGetProps`;
    const route = params.route === undefined
      ? { itemid: CRYSTAL_ITEM_ID } : params.route;
    const win = params.winExists ?? true;
    if (win) {
      if (!route) {
        st.threw = true;
        st.throwStage = "route.itemid";
      } else if (!(params.gaimOpen ?? false)) {
        eff(`open:GaimItemWin,${route.itemid},10000透出`);
      }
    }
  } else if (event === "click") {
    st.branch = `${meta.host}.onClick`;
    const data = params.data ?? st.data;
    const rows = ctx.rows?.[data?.type] ?? null;
    const player = params.player === undefined
      ? { multipleExp: 0, circle: 0, level: 20 }
      : params.player;
    if (player && rows) {
      const infoItems = ctx.infoItems;
      let returned = false;
      if (data.id !== 4 && infoItems) {
        const o = infoItems[data.id - 1];
        if (o && o.allNum === 0) {
          eff("提示:language_Tips53鉴定次数不足透出");
          returned = true;
        }
      }
      const row = rows[data.id] ?? null;
      if (!returned && row) {
        if (player.multipleExp >= row.mexp) {
          eff(`提示:language_Tips56多倍经验超过${
            params.overLengthText ?? row.mexp}透出`);
        } else {
          const circle = params.circleLevel === undefined
            ? { levelblock: 999 } : params.circleLevel;
          if (!circle || player.level >= circle.levelblock) {
            eff("提示:language_Tips55转生级别上限透出");
          } else {
            const hold = ctx.itemHold;
            const send = () => eff(
              `send_25_1:${data.type},4,[${data.id}]透出`);
            const lackItem = () => {
              eff("onGetProps透出");
              eff("提示:language_Tips54鉴定材料不足透出");
            };
            if (data.id !== 1) {
              if (hold >= row.number[0].count) send();
              else lackItem();
            } else if (infoItems) {
              const o = infoItems[data.id - 1];
              if (o && o.useNum >= 5) {
                if (row.gold && row.gold[0]) {
                  if (hold >= row.number[0].count
                      && ctx.moneyBalance
                        >= row.gold[0].count) send();
                  else if (hold < row.number[0].count)
                    lackItem();
                  else if (ctx.moneyName != null) {
                    eff("onGetProps透出");
                    eff(`提示:language_Tips58${
                      ctx.moneyName}不足透出`);
                  }
                }
              } else if (hold >= row.number[0].count) {
                send();
              } else lackItem();
            }
          }
        }
      }
    }
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  st.redDots = isWin(skin)
    ? (st.itemViews ?? [])
        .filter((v) => v.redPointVisible).length
    : (st.parts.redPoint?.visible ? 1 : 0);
  return st;
}

export function crystalIdentifyListItemsFor(data) {
  return (info) => {
    if (info.tag === "List"
        && info.itemRendererSkinName
          === "CrystalIdentifyItemSkin") {
      return (data?.items ?? [])
        .map((d) => ({ data: d }));
    }
    return null;
  };
}

export function crystalIdentifySkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyCrystalIdentifySkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    redDots: data.redDots ?? 0,
    unassigned: data.unassigned ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  const childOf = (hostItem, id) => list.items.find(
    (i) => i.id === id
      && (i.path.startsWith(`${hostItem.path}@`)
        || i.path.startsWith(`${hostItem.path}/`)))
    ?? null;
  const setImage = (item, source) => {
    const resolved = resIndex
      ? resolveSource(resIndex, source) : null;
    item.image = { source, resolved,
      missing: resIndex
        ? source !== "" && !resolved : null,
      sourceEmpty: source === "" };
    item.source = source;
  };
  // Win 列表展开项按 itemViews 赋值
  // (ItemView.dataChanged 口径)
  for (const item of list.items) {
    const m = item.path.match(/\/item\[(\d+)\][@/]/);
    if (!m) continue;
    const v = (data.itemViews ?? [])[Number(m[1])];
    if (!v) continue;
    if (item.id === "allGrp"
        && v.allGrpVisible != null)
      item.visible = v.allGrpVisible;
    if (item.id === "consumeGrp"
        && v.consumeGrpVisible != null)
      item.visible = v.consumeGrpVisible;
    if (item.id === "redPoint"
        && v.redPointVisible != null)
      item.visible = v.redPointVisible;
    if (item.id === "txt_get"
        && v.txtGetVisible != null)
      item.visible = v.txtGetVisible;
    const texts = {
      titleName: v.titleName,
      itemCount: v.itemCount,
      surplusNum: v.surplusNum,
      expLabel: v.expLabel,
      moneyNum: v.moneyNum,
    };
    if (texts[item.id] != null && item.label)
      item.label = { ...item.label,
        text: texts[item.id] };
    if (item.id === "moneyNum" && item.label
        && v.moneyNumColor != null)
      item.label = { ...item.label,
        textColor: v.moneyNumColor };
    if (item.id === "itemIcon" && v.itemIcon != null)
      setImage(item, v.itemIcon);
    if (item.id === "moneyImg" && v.moneyImg != null)
      setImage(item, v.moneyImg);
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      branch: data.branch, view: v };
  }
  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image")
      setImage(item, p.source);
    if (p.text != null && item.label)
      item.label = { ...item.label, text: p.text };
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      visible: item.visible,
      branch: data.branch,
      actID: data.actID,
      title: data.title,
      items: data.items,
      closed: data.closed };
  }
  // moneyNum 颜色 (Item 直挂)
  const moneyNum = byId("moneyNum");
  if (moneyNum?.label && data.view?.moneyNumColor != null)
    moneyNum.label = { ...moneyNum.label,
      textColor: data.view.moneyNumColor };
  // dragDropUI.setTitle -> txt_name (存在才赋值)
  const frame = byId("dragDropUI");
  if (frame && data.title != null) {
    const txt = childOf(frame, "txt_name");
    if (txt?.label)
      txt.label = { ...txt.label, text: data.title };
    if (txt)
      txt.runtimeData = {
        ...(txt.runtimeData ?? {}), text: data.title };
  }
  // suitBtn label -> labelDisplay
  const btn = byId("suitBtn");
  if (btn) {
    const ld = childOf(btn, "labelDisplay");
    const label = btn.button?.label
      ?? data.parts.suitBtn?.text;
    if (ld?.label && label != null)
      ld.label = { ...ld.label, text: label };
    if (ld && label != null)
      ld.runtimeData = {
        ...(ld.runtimeData ?? {}), text: label };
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
        const host = p.slice(0, at);
        if (byPath.has(host)) return host;
        p = host;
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
