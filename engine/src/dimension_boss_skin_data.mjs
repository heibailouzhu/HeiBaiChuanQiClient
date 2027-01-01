// dimensionBoss 目录三皮肤 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百五十一步):
// DimensionBossSkin + DimensionBossListItemSkin
// + DimensionBossRoleInfoSkin (web/dimensionBoss
// 目录三皮肤, 本步后目录收官; 本体次元首领
// 跨服 Boss 窗+奖励项+场内人数牌, 非外部渠道)。
// 盘点: EXML 共 615, 类名未在现有
// src/tools/slice/test/README 提及者
// 本步前 215 (含 allPlatformFuli 渠道 64
// 只登记不推进, 提及法高估剩余), 本步后
// 212 (dimensionBoss 未提及 3 -> 0, 目录收官)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=\
// EXML skinName/itemRendererSkinName 精确
// 引用, 不含自身 class; JS 皮肤名精确词次):
// - DimensionBossSkin (984x676, 宿主
//   app.DimensionBossView extends gIRYTi,
//   EXML 引用 0, JS 皮肤名 1/宿主类名 3):
//   dragDropUI kf_bg1_png、bg_boss
//   kf_cy_bg1_png、imgBossName kf_cy_cysl
//   (宿主从不赋值恒皮肤图)、btn_go「参与」
//   Btn9Skin、redPoint RedDotControl、
//   actTime「活动时间：12:00:00-12:30:00」
//   20 色0x28ee01、actTime2 三行时段 16、
//   txt_refresh「剩余时间：15：30」16、
//   labTips「所有奖励回到原服时邮件发放」
//   16 色0xff7700、hpBar bloodBarSkin3
//   value0 宽396、imgDead kf_cy_bg4、
//   rewardItem1/2/3 DimensionBossListItem
//   (skinName DimensionBossListItemSkin
//   270x182 y0/186/372)、helpBtn
//   RuleTipsButton ruleId96 label「Button」
//   (宿主从不赋值)、closeBtn 内联 Skin
//   apay_x2 label 空。构造 OPENVIEW_CENTER,
//   name=DimensionBossView, reg yCIt.CtcxUT;
//   bossConfig/countdownTime/timeStr 构造
//   未初始化 (undefined)。
// - DimensionBossListItemSkin (270x182, 宿主
//   app.DimensionBossListItem extends
//   BaseItemRender, EXML 引用 3 (全在
//   DimensionBossSkin rewardItem1/2/3),
//   JS 皮肤名 1/宿主类名 3): imgTitle
//   kf_cy_gsj、itemScroller 内 list1 y3/
//   list2 y68 (EXML itemRendererSkinName
//   ItemBaseSkin 各 4 占位 Object, 宿主
//   childrenCreated 改 renderer 类
//   DimensionBossItem/DimensionBossItem2)。
// - DimensionBossRoleInfoSkin (225x300, 宿主
//   app.DimensionBossRoleInfo extends gIRYTi,
//   EXML 引用 0, JS 皮肤名 1/宿主类名 10):
//   静态三标题图 kf_cy_gsj/ydj/cyj、
//   labRoleNum「当前玩家数量：100」20
//   色0x28EE01、list1/2/3 ItemBaseSkin
//   x120 y10/90/170 各 1 占位。构造
//   skinName/name/touchEnabled=false,
//   KdbLz.qOtrbE.iFbP 真 left0/top60,
//   假 right0/verticalCenter-100
//   (平台判定未核 pending), reg CtcxUT。
// DimensionBossView 逻辑:
// - open(...args): n=getDimensionBossCfgList
//   (BossConfig 中 mold==7 行按表序);
//   args[0] 真才按 Serial==args[0] 找行赋
//   bossConfig (找不到不赋); 随后
//   bossConfig||(bossConfig=n[0]) (重开
//   找不到/无参残留旧 bossConfig 照录,
//   首开表空 bossConfig=undefined);
//   btn_go.label=language_Common_234
//   「立即参与」先赋; 再 for..in
//   bossConfig.timeslot (bossConfig 缺失
//   在此抛, btn_go 已赋、其余全不赋照录;
//   timeslot 缺失 for..in undefined 不抛,
//   actTime 空/actTime2 只有表头)。
//   r=服务器时分秒; o 初始 ""、l=
//   language_Common_203「刷新时间段」+"\n";
//   每时段 r 在 [StartTime,EndTime] 闭区间
//   才 o=language_Common_236「活动时间」
//   +" "+format1(Start)+"-"+format1(End)
//   +"   " (多段命中后段覆盖, 非活动时段
//   actTime 空文照录); l 每段 +=
//   "\n"+format22(Start)+"-"+format22(End)
//   (format1=HH:MM:SS, format22=HH:MM,
//   getFormatBySecond 秒入参)。
//   actTime/actTime2 textFlow=qYVI(o/l),
//   labTips=qYVI(language_Tips141
//   「所有奖励回到原服时邮件发放」);
//   rewardItem1.data={title kf_cy_gsj,
//   list1 defineshowascription, list2
//   chanceshowascription}, rewardItem2
//   kf_cy_ydj/defineshowbrave/
//   chanceshowbrave, rewardItem3
//   kf_cy_cyj/defineshowpartake/
//   chanceshowpartake (现行真实行
//   chanceshowbrave 缺失 undefined,
//   ListItem replaceAll(undefined) 按
//   eui 实现 t||(t=[]) 清空不抛照录)。
//   vKruVZ closeBtn/btn_go、HFTK
//   post_49_1 onRefreshData/post_49_2
//   onEnterMap (每次 open 重绑照录),
//   send_49_1() 后立即 onRefreshData()
//   (先用旧 bossInfo 刷一遍照录)。
// - onRefreshData: 先无条件 redPoint
//   visible=false、bg_boss=kf_cy_bg1_png、
//   imgDead=kf_cy_bg6、txt_refresh
//   visible=false、KHNO.remove
//   (onReqBossData) (倒计时定时器不摘
//   照录); e=getDimensionBossInfo
//   (bossList 中首个 mold7, 无则 null):
//   e 假到此为止 (hpBar 旧值残留、
//   redPoint 恒隐、无定时器照录)。
//   i=e.bossVo (bossVo 缺失在此抛,
//   上面四重置已生效照录);
//   hpMaxCount>0 hpBar.maximum=hpMaxCount,
//   否则 Monster[bossConfig.entityid]
//   .propid -> Props[propid].nMaxHpAdd
//   (Monster/Props 行缺失在此抛, maximum/
//   value/redPoint 全不赋照录);
//   hpBar.value=hpCurrent、
//   labelDisplay.visible=true、
//   redPoint.visible=getRedDimensionBoss
//   ()>0 (任一 mold7 时段内为 1)。
//   hpCurrent<=0: countdownTime=floor
//   ((refreshTime-serverTime)/1000)、
//   timeStr="|C:0xff0000&T:"+
//   language_Omission_txt52「倒计时：」
//   +"%s|", bg_boss=kf_cy_bg5_png、
//   imgDead=kf_cy_bg4、txt_refresh
//   visible=true, updateCountdownTime()
//   立即跑 (见下, 内含 countdownTime--),
//   其后 countdownTime>0 才 remove+
//   tBiJo(1000,0,updateCountdownTime)
//   (初始 countdownTime=1 时 update 后
//   变 0 不挂定时器且未发 send_49_1,
//   停在 0 照录); hpCurrent>0:
//   tBiJo(2000,0,onReqBossData) 每 2 秒
//   重拉 (旧倒计时定时器仍在照录)。
// - updateCountdownTime: e=countdownTime
//   >=3600?format1:format3 (MM:SS),
//   txt_refresh textFlow=qYVI(zlkp.
//   replace(timeStr,e)); countdownTime
//   <=0 时 remove 定时器+send_49_1();
//   末尾 countdownTime-- (已 <=0 仍再减
//   照录; 负数格式按旧 format_1 算法
//   原样拼 "0-5" 类怪文照录)。
// - onEnterMap: n=BossConfig[bossId];
//   7==n.mold && n && 0==isSuccess 才
//   mAYZL.close(DimensionBossView 类,
//   CtcxUT) (n 缺失首判 n.mold 即抛,
//   &&n 为死判空照录; 关的是类非 this)。
// - onClick: closeBtn mAYZL.close(this);
//   btn_go send_49_2(bossConfig.Serial,
//   bossConfig.entityid) 只透出 (不查
//   活动时段/血量/转生, bossConfig 缺失
//   抛错照录); 其它不动。
// - close: 父类 close+$onClose+fEHj 两钮
//   +Naoc+KHNO.removeAll(this) 只透出;
//   不重置 bossConfig/countdownTime/
//   hpBar/旧文, 重开残留显形照录。
// DimensionBossListItem 逻辑:
// - childrenCreated: listDataArr1/2 新
//   ArrayCollection, list1.itemRenderer=
//   DimensionBossItem (ItemBase 子类,
//   dataChanged 先 super 后无条件
//   imgNuBg=yan_121 visible=true)、
//   list2.itemRenderer=DimensionBossItem2
//   (同形 yan_122), 两 list dataProvider
//   绑两集合 (EXML ItemBaseSkin 占位
//   renderer 被类 renderer 取代照录)。
// - dataChanged: data 真才 imgTitle.
//   source=data.title、listDataArr1.
//   replaceAll(data.list1)、listDataArr2.
//   replaceAll(data.list2) (undefined
//   清空见上; data 假全残留照录)。
// - $onRemoveFromStage: 父类+两集合
//   removeAll (imgTitle 不重置残留照录)。
// DimensionBossRoleInfo 逻辑:
// - open: n=getDimensionBossCfgList()[0]
//   (恒首行, 不看 DimensionBossView
//   选的 Serial 照录); list1/2/3.
//   itemRenderer=ItemBase 后 dataProvider
//   =ArrayCollection(n.ascription/brave/
//   partake) (实际奖励表, 非 show 表;
//   n 缺失在 n.ascription 抛, renderer
//   已赋、labRoleNum 不赋照录); HFTK
//   post_g_0_3/4/5 updateView 后
//   updateView()。
// - updateView: 数 YUwhM() 实体表中
//   isCharRole 真者, labRoleNum textFlow
//   =qYVI(zlkp.replace(language_Common_
//   237「当前剩余人数：%s」, 计数))
//   (皮肤默认文「当前玩家数量：100」
//   与实赋文不一致照录; 实体表 null
//   for..in 不抛计数 0)。
// - close: 父类+$onClose+Naoc 只透出,
//   不重置三 list/labRoleNum。
// 内层 ItemBase.dataChanged 同
// shop_batch_buy 口径 (type0 查 StdItems
// 行真才 quality_/icon/count/yan_iseffect,
// 行缺失残留皮肤默认; type 非 0 走 sztgR
// NumericalIcon), DimensionBossItem/2
// 在其后无条件覆盖 imgNuBg yan_121/122
// visible=true (行缺失/本人不存在时
// super 全残留但角标照样覆盖照录)。
// 现行真实配置 (config.xml 本地核对,
// 不入仓; check 注入真实表): BossConfig
// 51 行, mold7 仅 1 行 Serial31
// entityid386 isopen0, timeslot 3 段
// 37800-39000/52200-53400/73800-75000
// (describe 文案称每天 2 段与配置 3 段
// 不一致照录), defineshowascription 4/
// chanceshowascription 1/defineshowbrave
// 4/chanceshowbrave 缺失/defineshowpartake
// 3/chanceshowpartake 1, ascription/
// brave/partake 各 1; Monster[386]
// propid369, Props[369].nMaxHpAdd
// 2800000。check 样本取真实 mold7 行
// open (活动时段内合成服务器时刻+
// 合成 bossInfo, 配置本体不入仓)。
// 发包/绑定/定时器只透出, 不连服务器。
// 未核清: vKruVZ/fEHj/HFTK/Naoc/$onClose
// 封装、qYVI 与 ruleRichSegments 差异、
// KdbLz.qOtrbE.iFbP 平台判定、YUwhM
// 实体表键序、ItemBaseSkin 展开细节、
// RedDotControl/RuleTipsButton 内层、
// overLength 大数格式。
import { resolveSource } from "./exml.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

// 合成样本配置 (结构仿真实表, 非真实
// 配置; 真实表只在 check 本地注入)
export const DIMENSION_BOSS_SAMPLE_CFG_LIST = [{
  Serial: 7, mold: 7, entityid: 900,
  timeslot: [
    { StartTime: 37800, EndTime: 39000 },
    { StartTime: 52200, EndTime: 53400 },
  ],
  defineshowascription: [
    { type: 0, id: 9001, count: 1 },
    { type: 2, id: 2, count: 5000 }],
  chanceshowascription: [
    { type: 0, id: 9002, count: 1 }],
  defineshowbrave: [
    { type: 0, id: 9001, count: 2 }],
  // chanceshowbrave 缺失仿真实行
  defineshowpartake: [
    { type: 3, id: 3, count: 100 }],
  chanceshowpartake: [
    { type: 0, id: 9002, count: 1 }],
  ascription: [{ type: 0, id: 9001, count: 1 }],
  brave: [{ type: 0, id: 9002, count: 1 }],
  partake: [{ type: 2, id: 2, count: 10 }],
}];
export const DIMENSION_BOSS_SAMPLE_STD_ITEMS = {
  9001: { name: "合成归属物", icon: 12001,
    desc: "合成说明", showQuality: 2 },
  9002: { name: "合成机会物", icon: 12002,
    desc: "合成说明", showQuality: 1 },
};
export const DIMENSION_BOSS_SAMPLE_NUMERICAL_ICON = {
  2: { name: "合成绑金", icon: 13124,
    description: "合成绑金说明" },
  3: { name: "合成银两", icon: 13123,
    description: "合成银两说明" },
};
export const DIMENSION_BOSS_SAMPLE_MONSTER = {
  900: { entityid: 900, propid: 901 },
};
export const DIMENSION_BOSS_SAMPLE_PROPS = {
  901: { nMaxHpAdd: 123456 },
};

export const DIMENSION_BOSS_SKINS = {
  DimensionBossSkin: S(984, 676,
    "app.DimensionBossView", 0, 1, {
      dragDropUI: P("kf_bg1_png"),
      bg_boss: P("kf_cy_bg1_png"),
      imgBossName: P("kf_cy_cysl"),
      btn_go: P(null, "参与"),
      redPoint: P(),
      actTime: P(null,
        "活动时间：12:00:00-12:30:00"),
      actTime2: P(null,
        "活动时间：\n\n12:00:00-12:30:00"
        + "\n12:00:00-12:30:00"
        + "\n12:00:00-12:30:00"),
      txt_refresh: P(null, "剩余时间：15：30"),
      labTips: P(null, "所有奖励回到原服时邮件发放"),
      hpBar: P(),
      imgDead: P("kf_cy_bg4"),
      rewardItem1: P(),
      rewardItem2: P(),
      rewardItem3: P(),
      helpBtn: P(null, "Button"),
      closeBtn: P(null, ""),
    }),
  DimensionBossListItemSkin: S(270, 182,
    "app.DimensionBossListItem", 3, 1, {
      imgTitle: P("kf_cy_gsj"),
      itemScroller: P(),
      list1: P(),
      list2: P(),
    }),
  DimensionBossRoleInfoSkin: S(225, 300,
    "app.DimensionBossRoleInfo", 0, 1, {
      labRoleNum: P(null, "当前玩家数量：100"),
      list1: P(),
      list2: P(),
      list3: P(),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(DIMENSION_BOSS_SKINS))
  WANT[name] = Object.keys(meta.parts);

const ctxOf = (params) => ({
  cfgList: params.cfgList === undefined
    ? DIMENSION_BOSS_SAMPLE_CFG_LIST
    : params.cfgList,
  stdItems: params.stdItems === undefined
    ? DIMENSION_BOSS_SAMPLE_STD_ITEMS
    : params.stdItems,
  numericalIcon: params.numericalIcon === undefined
    ? DIMENSION_BOSS_SAMPLE_NUMERICAL_ICON
    : params.numericalIcon,
  monster: params.monster === undefined
    ? DIMENSION_BOSS_SAMPLE_MONSTER
    : params.monster,
  props: params.props === undefined
    ? DIMENSION_BOSS_SAMPLE_PROPS : params.props,
  hasPayer: params.hasPayer !== false,
});

function overLength(count) {
  const n = count ?? 0;
  if (n < 1e5) return `${Math.floor(n)}`;
  if (n > 1e8) return `${Math.floor((n / 1e8) * 10) / 10}亿`;
  return `${Math.floor((n / 1e4) * 10) / 10}万`;
}

// ZAJw.sztgR(type, id=0) 同 shop 口径
function sztgR(type, id, ctx) {
  if (!ctx.hasPayer) return "";
  if (0 == type) {
    const s = ctx.stdItems?.[id];
    if (s) return [s.name, s.icon, s.desc, s.showQuality];
  } else {
    const a = ctx.numericalIcon?.[type];
    if (a) return [a.name, a.icon, a.description];
  }
  return undefined;
}

// ItemBase 单格派生; badge 非空为
// DimensionBossItem/2 无条件角标覆盖
function itemBaseView(entry, ctx, pend, badge = null) {
  const v = {
    kind: "dimensionBossItemBase", entry: entry ?? null,
    itemBgSource: "quality_1",
    itemIconSource: "11000",
    itemCountText: "30",
    imgNuBgSource: "yan_1",
    imgNuBgVisible: false,
    bestEquipVisible: false,
    starLabelVisible: false,
    stdMissing: false, pending: null,
    badge,
  };
  if (entry && typeof entry === "object") {
    if (0 == entry.type) {
      const row = ctx.stdItems?.[entry.id] ?? null;
      if (!row) v.stdMissing = true;
      else {
        v.itemBgSource = "quality_" + (row.showQuality ?? 0);
        v.itemIconSource = `${row.icon}`;
        v.itemCountText = entry.count > 1
          ? overLength(entry.count) : "";
        v.imgNuBgSource = row.iseffect
          ? `yan_${row.iseffect}` : "";
        v.imgNuBgVisible = !!row.iseffect;
        if (row.itemEff) {
          v.pending = "itemEff";
          pend("itemEff");
        }
      }
    } else {
      const s = sztgR(entry.type, 0, ctx);
      if (s) {
        v.itemBgSource = "quality_0";
        v.itemIconSource = `${s[1]}`;
        v.itemCountText = entry.count > 1
          ? overLength(entry.count) : "";
      }
    }
  }
  if (badge) {
    v.imgNuBgSource = badge;
    v.imgNuBgVisible = true;
  }
  return v;
}

// DateUtils.getFormatBySecond 原算法
function formatTimeNum(t) {
  return t >= 10 ? `${t}` : `0${t}`;
}
function format1(sec) {
  let t = 1000 * sec;
  let n = "##:##:##";
  let e = Math.floor(t / 3600000);
  n = n.replace("##", formatTimeNum(e));
  if (e) t -= e * 3600000;
  e = Math.floor(t / 60000);
  n = n.replace("##", formatTimeNum(e));
  if (e) t -= e * 60000;
  e = Math.floor(t / 1000);
  return n.replace("##", formatTimeNum(e));
}
const format22 = (sec) => {
  const i = format1(sec).split(":");
  return `${i[0]}:${i[1]}`;
};
const format3 = (sec) => {
  const i = format1(sec).split(":");
  return `${i[1]}:${i[2]}`;
};

export function dimensionBossSkinData({
  skin = "DimensionBossSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = DIMENSION_BOSS_SKINS[skin]
    ?? DIMENSION_BOSS_SKINS.DimensionBossSkin;
  const isList = skin === "DimensionBossListItemSkin";
  const isRole = skin === "DimensionBossRoleInfoSkin";
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true, closed: false,
    bossConfig: null, countdownTime: null,
    timeStr: null, hpMaximum: null, hpValue: null,
    hpLabelVisible: null, redVisible: null,
    rewardData: null, roleLists: null,
    listData: null, roleCount: null,
    bindCount: 0, touchEnabled: isRole ? false : null,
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
  const throwAt = (stage) => {
    st.threw = true;
    st.throwStage = stage;
  };
  const serverSecOfDay = params.serverSecOfDay
    ?? 0;
  const serverTimeMs = params.serverTimeMs ?? 0;

  const rewardViews = (title, list1, list2) => ({
    title,
    list1: (list1 ?? []).map((e) =>
      itemBaseView(e, ctx, pend, "yan_121")),
    list2: (list2 ?? []).map((e) =>
      itemBaseView(e, ctx, pend, "yan_122")),
    list1Raw: list1 ?? null,
    list2Raw: list2 ?? null,
  });

  const updateCountdownTime = () => {
    const e = st.countdownTime >= 3600
      ? format1(st.countdownTime)
      : format3(st.countdownTime);
    const raw = (st.timeStr ?? "")
      .replace("%s", e);
    setPart("txt_refresh", {
      text: ruleRichSegments(raw).text,
      textFlow: raw });
    if (st.countdownTime <= 0) {
      eff("KHNO.remove(updateCountdownTime)透出");
      eff("send_49_1()透出");
    }
    st.countdownTime--;
  };

  const onRefreshData = () => {
    setPart("redPoint", { visible: false });
    st.redVisible = false;
    setPart("bg_boss", { source: "kf_cy_bg1_png" });
    setPart("imgDead", { source: "kf_cy_bg6" });
    setPart("txt_refresh", { visible: false });
    eff("KHNO.remove(onReqBossData)透出");
    const info = params.bossInfo === undefined
      ? null : params.bossInfo;
    if (!info) return;
    const i = info.bossVo;
    if (!i) { throwAt("onRefreshData:e.bossVo"); return; }
    if (i.hpMaxCount > 0) {
      st.hpMaximum = i.hpMaxCount;
    } else {
      const n = ctx.monster?.[st.bossConfig?.entityid];
      if (!n) {
        throwAt("onRefreshData:Monster[entityid].propid");
        return;
      }
      const s = ctx.props?.[n.propid];
      if (!s) {
        throwAt("onRefreshData:Props[propid].nMaxHpAdd");
        return;
      }
      st.hpMaximum = s.nMaxHpAdd;
    }
    st.hpValue = i.hpCurrent;
    st.hpLabelVisible = true;
    setPart("hpBar", {});
    const red = (ctx.cfgList ?? []).some((row) =>
      (row.timeslot ?? []).some((h) =>
        serverSecOfDay >= h.StartTime
        && serverSecOfDay <= h.EndTime)) ? 1 : 0;
    st.redVisible = red > 0;
    setPart("redPoint", { visible: st.redVisible });
    if (i.hpCurrent <= 0) {
      st.countdownTime = Math.floor(
        ((i.refreshTime ?? 0) - serverTimeMs) / 1000);
      st.timeStr = "|C:0xff0000&T:倒计时：%s|";
      setPart("bg_boss", { source: "kf_cy_bg5_png" });
      setPart("imgDead", { source: "kf_cy_bg4" });
      setPart("txt_refresh", { visible: true });
      updateCountdownTime();
      if (st.countdownTime > 0) {
        eff("KHNO.remove(updateCountdownTime)透出");
        eff("KHNO.tBiJo(1000,0,updateCountdownTime)透出");
      }
    } else {
      eff("KHNO.tBiJo(2000,0,onReqBossData)透出");
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (isList) {
    if (event === "childrenCreated") {
      st.branch = "DimensionBossListItem.childrenCreated";
      eff("list1.itemRenderer=DimensionBossItem透出");
      eff("list2.itemRenderer=DimensionBossItem2透出");
      setPart("list1", {});
      setPart("list2", {});
    } else if (event === "dataChanged") {
      st.branch = "DimensionBossListItem.dataChanged";
      const data = params.data ?? null;
      if (data) {
        setPart("imgTitle", { source: data.title });
        st.listData = rewardViews(
          data.title, data.list1, data.list2);
        setPart("list1", {});
        setPart("list2", {});
      }
    } else if (event === "$onRemoveFromStage") {
      st.branch = "DimensionBossListItem.$onRemoveFromStage";
      eff("listDataArr1.removeAll()透出");
      eff("listDataArr2.removeAll()透出");
      if (st.listData) {
        st.listData = { ...st.listData,
          list1: [], list2: [],
          list1Raw: [], list2Raw: [] };
      }
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (isRole) {
    if (event === "open") {
      st.branch = "DimensionBossRoleInfo.open";
      st.closed = false;
      pend("platformPosition");
      setPart("list1", {});
      setPart("list2", {});
      setPart("list3", {});
      eff("list1/2/3.itemRenderer=ItemBase透出");
      const n = (ctx.cfgList ?? [])[0];
      if (!n) {
        throwAt("DimensionBossRoleInfo.open:n.ascription");
        return finish(st, skin);
      }
      st.roleLists = {
        list1: (n.ascription ?? []).map((e) =>
          itemBaseView(e, ctx, pend)),
        list2: (n.brave ?? []).map((e) =>
          itemBaseView(e, ctx, pend)),
        list3: (n.partake ?? []).map((e) =>
          itemBaseView(e, ctx, pend)),
      };
      st.bindCount++;
      eff("HFTK post_g_0_3/4/5 updateView透出");
      updateRoleView();
    } else if (event === "updateView") {
      st.branch = "DimensionBossRoleInfo.updateView";
      updateRoleView();
    } else if (event === "close") {
      st.branch = "DimensionBossRoleInfo.close";
      eff("superClose透出");
      eff("$onClose透出");
      eff("Naoc透出");
      st.closed = true;
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (event === "open") {
    st.branch = "DimensionBossView.open";
    st.closed = false;
    const args = params.args ?? [params.serial];
    const list = ctx.cfgList ?? [];
    if (args[0]) {
      for (const row of list)
        if (row.Serial == args[0])
          st.bossConfig = row;
    }
    if (!st.bossConfig) st.bossConfig = list[0] ?? null;
    setPart("btn_go", { text: "立即参与" });
    if (!st.bossConfig) {
      throwAt("DimensionBossView.open:bossConfig.timeslot");
      return finish(st, skin);
    }
    let o = "";
    let l = "刷新时间段\n";
    for (const h of st.bossConfig.timeslot ?? []) {
      if (serverSecOfDay >= h.StartTime
          && serverSecOfDay <= h.EndTime)
        o = `活动时间 ${format1(h.StartTime)}`
          + `-${format1(h.EndTime)}   `;
      l += `\n${format22(h.StartTime)}`
        + `-${format22(h.EndTime)}`;
    }
    setPart("actTime", {
      text: ruleRichSegments(o).text, textFlow: o });
    setPart("actTime2", {
      text: ruleRichSegments(l).text, textFlow: l });
    setPart("labTips", {
      text: "所有奖励回到原服时邮件发放",
      textFlow: "所有奖励回到原服时邮件发放" });
    const c = st.bossConfig;
    st.rewardData = {
      rewardItem1: rewardViews("kf_cy_gsj",
        c.defineshowascription,
        c.chanceshowascription),
      rewardItem2: rewardViews("kf_cy_ydj",
        c.defineshowbrave, c.chanceshowbrave),
      rewardItem3: rewardViews("kf_cy_cyj",
        c.defineshowpartake, c.chanceshowpartake),
    };
    setPart("rewardItem1", {});
    setPart("rewardItem2", {});
    setPart("rewardItem3", {});
    st.bindCount++;
    eff("bind:closeBtn,btn_go透出");
    eff("HFTK post_49_1 onRefreshData透出");
    eff("HFTK post_49_2 onEnterMap透出");
    eff("send_49_1()透出");
    onRefreshData();
  } else if (event === "onRefreshData") {
    st.branch = "DimensionBossView.onRefreshData";
    onRefreshData();
  } else if (event === "updateCountdownTime") {
    st.branch = "DimensionBossView.updateCountdownTime";
    updateCountdownTime();
  } else if (event === "onReqBossData") {
    st.branch = "DimensionBossView.onReqBossData";
    eff("send_49_1()透出");
  } else if (event === "onEnterMap") {
    st.branch = "DimensionBossView.onEnterMap";
    const n = params.bossRow ?? null;
    if (!n) {
      throwAt("DimensionBossView.onEnterMap:n.mold");
    } else if (7 == n.mold
        && 0 == (params.isSuccess ?? 0)) {
      eff("mAYZL.close(DimensionBossView,CtcxUT)透出");
      st.closed = true;
    }
  } else if (event === "onClick") {
    st.branch = "DimensionBossView.onClick";
    if (params.which === "closeBtn") {
      eff("mAYZL.close(this):closeBtn透出");
      st.closed = true;
    } else if (params.which === "btn_go") {
      if (!st.bossConfig) {
        throwAt("DimensionBossView.onClick:bossConfig.Serial");
      } else {
        eff(`send_49_2(${st.bossConfig.Serial},`
          + `${st.bossConfig.entityid})透出`);
      }
    } else {
      eff(`onClick其它:${params.which ?? "无"}不动透出`);
    }
  } else if (event === "close") {
    st.branch = "DimensionBossView.close";
    eff("superClose透出");
    eff("$onClose透出");
    eff("unbind:closeBtn,btn_go透出");
    eff("Naoc透出");
    eff("KHNO.removeAll(this)透出");
    st.closed = true;
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  return finish(st, skin);

  function updateRoleView() {
    const entities = params.entities ?? null;
    let count = 0;
    if (entities)
      for (const k of Object.keys(entities))
        if (entities[k]?.isCharRole) count++;
    st.roleCount = count;
    const raw = `当前剩余人数：${count}`;
    setPart("labRoleNum", {
      text: ruleRichSegments(raw).text,
      textFlow: raw });
  }
  function finish(s, skinName) {
    const want = WANT[skinName] ?? [];
    s.unassigned = want.filter(
      (id) => !s.assigned.includes(id)).length;
    s.redDots = s.redVisible ? 1 : 0;
    return s;
  }
}

export function dimensionBossListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List"
        || info.itemRendererSkinName
          !== "ItemBaseSkin")
      return null;
    const path = info.path ?? "";
    let views = null;
    const reward = /rewardItem([123])/.exec(path);
    if (reward && data?.rewardData) {
      const r = data.rewardData[`rewardItem${reward[1]}`];
      views = info.id === "list2" ? r?.list2 : r?.list1;
    } else if (data?.skinName
        === "DimensionBossListItemSkin"
        && data?.listData) {
      views = info.id === "list2"
        ? data.listData.list2 : data.listData.list1;
    } else if (data?.skinName
        === "DimensionBossRoleInfoSkin"
        && data?.roleLists) {
      views = data.roleLists[info.id] ?? null;
    }
    if (!views) return null;
    return views.map((view) => ({ data: view }));
  };
}

export function dimensionBossSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyDimensionBossSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [], rewardItems: 0,
    itemBaseItems: 0, redDots: data.redDots ?? 0,
    unassigned: data.unassigned ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  const childOf = (hostItem, id) => hostItem
    ? list.items.find(
      (i) => i.id === id
        && (i.path.startsWith(`${hostItem.path}@`)
          || i.path.startsWith(`${hostItem.path}/`)))
      ?? null
    : null;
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
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text, ...extra };
    item.runtimeData = {
      ...(item.runtimeData ?? {}), text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
  };

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data
        && i.data.kind === "dimensionBossItemBase")) {
    const d = r.data;
    stats.itemBaseItems++;
    setVisible(r, true,
      { entry: d.entry, pending: d.pending,
        badge: d.badge });
    setImage(childOf(r, "itemBg"), d.itemBgSource);
    setImage(childOf(r, "itemIcon"), d.itemIconSource);
    setLabel(childOf(r, "itemCount"), d.itemCountText);
    setImage(childOf(r, "imgNuBg"), d.imgNuBgSource);
    setVisible(childOf(r, "imgNuBg"), d.imgNuBgVisible);
    setVisible(childOf(r, "bestEquip"), false);
    setVisible(childOf(r, "starLabel"), false);
  }

  // rewardItem 内层 imgTitle
  if (data.rewardData)
    for (const id of ["rewardItem1",
        "rewardItem2", "rewardItem3"]) {
      const host = byId(id);
      const r = data.rewardData[id];
      if (host && r) {
        stats.rewardItems++;
        setImage(childOf(host, "imgTitle"), r.title);
        host.runtimeData = {
          ...(host.runtimeData ?? {}),
          title: r.title,
          list1: r.list1.length,
          list2: r.list2.length };
      }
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
      textFlow: p.textFlow ?? null,
      visible: item.visible,
      branch: data.branch,
      hpMaximum: data.hpMaximum,
      hpValue: data.hpValue,
      countdownTime: data.countdownTime,
      roleCount: data.roleCount,
      closed: data.closed };
    if (item.tag === "Button" && p.text != null)
      setLabel(childOf(item, "labelDisplay"), p.text);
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
