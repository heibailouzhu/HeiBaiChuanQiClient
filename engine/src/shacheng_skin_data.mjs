// scStarcraft 目录一皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百四十二步):
// ShaChengStarcraftWinSkin (web/scStarcraft
// 目录全部皮肤, 此前无独立赋值层; 本体沙城
// 争霸窗, 非跨服入口本身: actID 按开服天数/
// 跨服标志在 41/26/13 间切换)。
// 盘点: EXML 共 615, 类名未在现有 src/tools/
// slice/test/README 提及者 234 (含
// allPlatformFuli 渠道只登记不推进, 提及法
// 高估剩余); 本目录一皮肤为剩余最小完整
// 本体目录之一。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName 精确引用, 不含自身 class):
// - ShaChengStarcraftWinSkin (912x646, 宿主
//   app.ShaChengStarcraftWin extends gIRYTi,
//   EXML 引用 0/JS skinName 1, reg 层
//   yCIt.CtcxUT, 构造 _actID=13/isHaveGuild=
//   false/cdTime=0/OPENVIEW_CENTER2/
//   touchEnabled=false):
//   dragDropUI UIViewFrame ViewBgWin7Skin,
//   tabList itemRendererSkinName=
//   TradeLineTabSkin (trade_line 步已核),
//   tabGrp0: sbk_bg_png 底/Act_mobai_biaotibg,
//   guildName「沙城行会:一刀带走」皮肤旧文,
//   actTimeLab 空文, 三组城主位 imgModel0
//   sbk_czp1/imgModel1-2 sbk_czp2 + sbk_czch
//   1/2 框, appoint1/2「暂未任命」(城主位
//   无 appoint0), modelGroup0-2 空四图
//   bg/cloth/arm/helmet (RoleInnerModel
//   运行时填), name0-2 皮肤旧名;
//   tabGrp1 默认隐: actTimeLab2/actDescLab
//   「活动时间：」皮肤旧文, actReward/
//   dukeRewadr (拼写照录) itemRendererSkin
//   Name=ItemBaseSkin, receliveBtn「领  取」
//   (拼写照录) Btn9Skin; goBtn「前往沙城」
//   Btn9Skin。
//   initUI: super 后 tabList 渲染器
//   TradeLineTabView, actReward/dukeRewadr
//   渲染器 ItemBase, dragDropUI.setParent
//   + setTitle(language_System90「沙城争霸」)。
//   open(...args 全忽略, 不调 super.open):
//   _actID = sectionOpenDay<=3 ? 41
//   : ubnV.ihUJ (跨服标志) ? 26 : 13;
//   新建 roleInnerModel0-2 绑 modelGroup0-2
//   (重开覆盖旧引用不销毁照录), 两钮挂
//   onClick, tabList=[{name:System90},
//   {name:System91「活动说明」}] selected=0,
//   订阅 post_10_26 updateName/post_26_66
//   updateTab1Info (global 步已核 26/66
//   条目 type/isHave/OtherPlayerInfos),
//   appoint1/2+name0-2 visible=false
//   (imgModel 不碰残留), send_10_25 只透出,
//   setActTimeCD(), send_26_66 只透出,
//   setTabGrp2Info(), updateList(0)。
//   updateName(e): e[1]=="" guildName
//   textFlow=txt109「沙城行会:」+红
//   txt89「暂无」(isHaveGuild 不重置残留
//   照录); 否则 isHaveGuild=true + 黄 e[1]。
//   updateTab1Info(list): isHaveGuild 先
//   appoint1/2 显; 逐条 type4 且 otherInfo
//   城主 imgModel0 隐/name0 显+名/model0
//   setOtherData(equips, otherInfo) 只透出;
//   type3 且 otherInfo 计数 e++ 后副位
//   imgModel<e> 隐/name<e> 名+显/
//   appoint<e> 隐 (覆盖先显)/model<e>
//   setOtherData; 第三个 type3 落
//   imgModel3 undefined 旧抛错中断照录;
//   无 otherInfo/其他 type 跳过不计数。
//   setActTimeCD: notice=ActivityNotice
//   Config[1][actID]; !notice 或 isCheckOpen
//   (isOpenNeed) 时: activityInfo.redDot
//   真摘定时器 + actTimeLab 绿
//   language_Common_172「活动进行中」;
//   否则遍历 notice.TimeDetail:
//   type 真值 StartTime「时:分」今日未到
//   算 cdTime=差+egret.getTimer 立即
//   updateCDTime + 1 秒定时器 break,
//   已过摘定时器+actTimeLab.text=""
//   不 break 继续遍历照录; type 假值
//   StartTime「周-时:分」: 周日且非周7
//   硬编码「3天」break (怪癖), 当日
//   (周日按周7) 未到算 CD break, 当日
//   已过按周三3/周六4/周日7/其余空串
//   拼「N天」break (分钟相等两支皆不
//   入照录), 目标周>今周拼差「N天」
//   break, 目标周<今周不赋值续遍历。
//   isCheckOpen 假且 isOpenNeed.openDay
//   真值: txt110 拼 openDay-sectionOpenDay
//   「N天」。文案模板 txt110=「沙城争霸
//   将在|C:0x28ee01&T:%s|后开启」。
//   updateCDTime: 剩余=cdTime-getTimer,
//   getShaBaKeCD=时/分 floor 两段
//   formatTimeNum 补零「HH小时MM分钟」
//   (秒丢弃), 拼 txt110; 剩余<=0 摘
//   定时器 + actTimeLab.text="" (先赋
//   textFlow 后清 text 照录)。
//   setTabGrp2Info: detail=
//   getActivityConfigById(actID) 真值才
//   actTimeLab2=Ntipstext_2/actDescLab=
//   Ntipstext_3 textFlow, actReward=
//   rewards/dukeRewadr=czrewards
//   dataProvider; 无行整段不动残留。
//   onChange: selectedIndex=itemIndex +
//   updateList: 0 tabGrp0 显/1 隐, 1 反之,
//   其他下标两组全残留照录。
//   onClick: receliveBtn send_10_24 只
//   透出 (不查资格); goBtn 恒 CautionView
//   .show「确定前往沙巴克？」(if(true)
//   死分支照录), 回调 detail.toflyid
//   真值才 s_1_6(FlyTable, Flyid)+关窗
//   只透出, 无 toflyid 回调无动作。
//   close: super.close(arguments 数组)+
//   $onClose+三 model destory (拼写照录;
//   未 open 过 undefined 旧抛错照录)+
//   解绑两钮+摘定时器+摘 tabList 监听,
//   其余全残留。
// 真实配置 (config.xml): act13 沙巴克
// (周三/六 20:10, notice openDay4/level60,
// rewards 6/czrewards 3, toflyid 5/69),
// act41 首沙 (notice type1 每日 20:10,
// openDay3/level60, 奖励同 13), act26
// 跨服沙巴克 (周日, notice openDay25,
// rewards 5/czrewards 1, 无 toflyid)。
// qYVI 同 gonggao 步: 原文透出 + 纯文本
// 粗提取, 解析细节记 pending 不冒充。
// 发包/关窗/模型/定时器只透出不真执行。
// 未核清: qYVI 分段语法/RoleInnerModel
// setOtherData 内部/post_10_26 完整布局
// (只核 e[1])/activityInfo redDot 来源。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

export const SHACHENG_TITLE = "沙城争霸";
export const SHACHENG_TAB_NAMES =
  ["沙城争霸", "活动说明"];
export const SHACHENG_ONGOING_FLOW =
  "|C:0x28ee01&T:活动进行中|";
export const SHACHENG_CD_TPL =
  "沙城争霸将在|C:0x28ee01&T:%s|后开启";
export const SHACHENG_GUILD_PREFIX = "沙城行会:";
export const SHACHENG_GO_CONFIRM = "确定前往沙巴克？";

// 真实活动行兜底 (config_tables 有则优先,
// 切片未加载配置时用此真实值, 非合成;
// Ntipstext_3 全文以真实表为准, 兜底只
// 带页签二所需字段原样)
const REWARDS_13 = [
  { id: 1059, type: 0, count: 0 },
  { id: 1060, type: 0, count: 0 },
  { id: 300, type: 0, count: 0 },
  { id: 997, type: 0, count: 0 },
  { id: 0, type: 5, count: 1 },
  { id: 0, type: 2, count: 1 },
];
const CZ_13 = [
  { id: 950, type: 0, count: 1 },
  { id: 1031, type: 0, count: 1 },
  { id: 1032, type: 0, count: 1 },
];
export const SHACHENG_DETAIL_FALLBACK = {
  13: {
    Id: 13, name: "沙巴克",
    Ntipstext_2: "|C:0xf56f00&T:活动时间：|"
      + "|C:0x2eb52d&T:开服第3天首沙，"
      + "每周周三，周六20:10-20:40|",
    rewards: REWARDS_13, czrewards: CZ_13,
    toflyid: { FlyTable: 5, Flyid: 69 },
  },
  41: {
    Id: 41, name: "沙巴克",
    Ntipstext_2: "|C:0xf56f00&T:活动时间：|"
      + "|C:0x2eb52d&T:开服第3天首沙 "
      + "每周三、周六20:10-20:40|",
    rewards: REWARDS_13, czrewards: CZ_13,
    toflyid: { FlyTable: 5, Flyid: 69 },
  },
  26: {
    Id: 26, name: "跨服沙巴克",
    Ntipstext_2: "|C:0xf56f00&T:活动时间：|"
      + "|C:0x2eb52d&T:开服第25天起，"
      + "每周日20:10-20:40跨服|",
    rewards: [
      { id: 1112, type: 0, count: 0 },
      { id: 1113, type: 0, count: 0 },
      { id: 302, type: 0, count: 0 },
      { id: 1071, type: 0, count: 0 },
      { id: 368, type: 0, count: 0 },
    ],
    czrewards: [{ id: 1111, type: 0, count: 1 }],
    toflyid: null,
  },
};
export const SHACHENG_NOTICE_FALLBACK = {
  13: { actId: 13,
    TimeDetail: [
      { StartTime: "3-20:10", EndTime: "3-20:40" },
      { StartTime: "6-20:10", EndTime: "6-20:40" },
    ],
    isOpenNeed: { openDay: 4, level: 60 } },
  41: { actId: 41,
    TimeDetail: [
      { type: 1, StartTime: "20:10",
        EndTime: "20:40" },
    ],
    isOpenNeed: { openDay: 3, level: 60 } },
  26: { actId: 26,
    TimeDetail: [
      { StartTime: "7-20:10", EndTime: "7-20:40" },
    ],
    isOpenNeed: { openDay: 25, level: 1 } },
};

export const SHACHENG_SKINS = {
  ShaChengStarcraftWinSkin: S(912, 646,
    "app.ShaChengStarcraftWin", 0, 1, {
      dragDropUI: P(),
      tabList: P(),
      tabGrp0: P(),
      guildName: P(null, "沙城行会:一刀带走"),
      actTimeLab: P(null, ""),
      imgModel0: P("sbk_czp1"),
      imgModel1: P("sbk_czp2"),
      appoint1: P(null, "暂未任命"),
      imgModel2: P("sbk_czp2"),
      appoint2: P(null, "暂未任命"),
      modelGroup0: P(),
      modelGroup1: P(),
      modelGroup2: P(),
      name0: P(null, "斩你个娃儿"),
      name1: P(null, "斩你个娃儿"),
      name2: P(null, "斩你个娃儿"),
      tabGrp1: P(null, null, false),
      actTimeLab2: P(null, "活动时间："),
      actDescLab: P(null, "活动时间："),
      actReward: P(),
      dukeRewadr: P(),
      receliveBtn: P(null, "领  取"),
      goBtn: P(null, "前往沙城"),
    }),
};

export function shachengPlainText(raw) {
  if (!raw) return "";
  if (Array.isArray(raw))
    return raw.map((seg) =>
      typeof seg === "string" ? seg
        : (seg?.text ?? "")).join("");
  return String(raw)
    .replace(/\|[^|]*?&T:/g, "")
    .replace(/\|/g, "")
    .replace(/<[^>]*>/g, "");
}

// DateUtils.getShaBaKeCD: 时/分 floor,
// formatTimeNum 补零, 秒丢弃
export function shachengCdText(ms) {
  const pad = (n) =>
    n >= 10 ? String(n) : "0" + n;
  let t = ms;
  const h = Math.floor(t / 3600000);
  t -= h * 3600000;
  const m = Math.floor(t / 60000);
  return pad(h) + "小时" + pad(m) + "分钟";
}

const WANT = {};
for (const [name, meta]
    of Object.entries(SHACHENG_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function shachengSkinData({
  skin = "ShaChengStarcraftWinSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = SHACHENG_SKINS[skin]
    ?? SHACHENG_SKINS.ShaChengStarcraftWinSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true,
    actID: 13, isHaveGuild: false,
    cdRemainMs: null, cdFlow: null,
    tabIndex: null, tabItems: [],
    rewards: [], czRewards: [],
    modelGeneration: 0, modelsSet: [],
    title: null, closed: false,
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
  const detail = () =>
    params.tables?.activityConfigById?.(st.actID)
    ?? params.detail
    ?? SHACHENG_DETAIL_FALLBACK[st.actID]
    ?? null;
  const notice = () =>
    params.tables?.activityNoticeRow?.(st.actID)
    ?? params.notice
    ?? SHACHENG_NOTICE_FALLBACK[st.actID]
    ?? null;
  const setFlow = (id, flow) => {
    setPart(id, {
      text: shachengPlainText(flow),
      textFlow: flow });
    pend("qYVIParseDetail");
  };
  const updateList = (idx) => {
    if (idx === 0) {
      setPart("tabGrp0", { visible: true });
      setPart("tabGrp1", { visible: false });
    } else if (idx === 1) {
      setPart("tabGrp0", { visible: false });
      setPart("tabGrp1", { visible: true });
    }
    // 其他下标两组残留照录
  };
  const updateCDTime = (remainMs) => {
    st.cdRemainMs = remainMs;
    const flow = SHACHENG_CD_TPL.replace(
      "%s", shachengCdText(remainMs));
    st.cdFlow = flow;
    setFlow("actTimeLab", flow);
    if (remainMs <= 0) {
      eff("cdTimerRemove");
      // 先赋 textFlow 后清 text 照录
      setPart("actTimeLab", { text: "" });
    }
  };
  const checkOpen = (cond) => {
    if (params.checkOpen != null)
      return params.checkOpen;
    if (!cond) return true;
    const ctx = {
      level: params.level ?? null,
      openDay: params.sectionOpenDay ?? null,
      zsLevel: params.zsLevel ?? null,
      vip: params.vipLv ?? null,
      office: params.office ?? null,
      smLevel: params.ghostTotalLevel ?? null,
      ngLevel: params.meridiansLevel ?? null,
    };
    for (const [k, v] of Object.entries(ctx)) {
      if (!cond[k]) continue;
      if (v == null) return null;
      if (v < cond[k]) return false;
    }
    return true;
  };
  const setActTimeCD = () => {
    const e = notice();
    const open = e ? checkOpen(e.isOpenNeed) : true;
    if (!e || open) {
      if (params.redDot) {
        eff("cdTimerRemove");
        st.cdFlow = SHACHENG_ONGOING_FLOW;
        setFlow("actTimeLab", SHACHENG_ONGOING_FLOW);
        return;
      }
      if (!e?.TimeDetail) return;
      if (params.serverTimeMs == null) {
        pend("serverTimeUnknown");
        return;
      }
      const r = new Date(params.serverTimeMs);
      const o = r.getHours(), l = r.getMinutes(),
        h = r.getSeconds(), p = r.getDay();
      const details = Array.isArray(e.TimeDetail)
        ? e.TimeDetail : Object.values(e.TimeDetail);
      for (const s of details) {
        const a = s.StartTime;
        if (s.type) {
          const g = String(a).split(":");
          if (+g[0] > o
              || (+g[0] === o && +g[1] > l)) {
            const u = o * 3600000 + l * 60000
              + 1000 * h;
            const c = +g[0] * 3600000
              + g[1] * 60000;
            let cd = c > u ? c - u
              : u > c ? 86400000 - (u - c) : 0;
            if (cd > 0) {
              updateCDTime(cd);
              eff("cdTimerStart");
              break;
            }
          } else {
            // 不 break 继续遍历照录
            eff("cdTimerRemove");
            setPart("actTimeLab", { text: "" });
          }
        } else {
          const d = String(a).split("-");
          const m = d[1].split(":");
          if (p === 0 && +d[0] !== 7) {
            const flow = SHACHENG_CD_TPL
              .replace("%s", "3天");
            st.cdFlow = flow;
            setFlow("actTimeLab", flow);
            break;
          }
          if ((+d[0] === p
                && (+m[0] > o
                  || (+m[0] === o && +m[1] > l)))
              || (p === 0 && +d[0] === 7
                && (+m[0] > o
                  || (+m[0] === o && +m[1] > l)))) {
            const u = o * 3600000 + l * 60000
              + 1000 * h;
            const c = +m[0] * 3600000
              + m[1] * 60000;
            let cd = c > u ? c - u
              : u > c ? 86400000 - (u - c) : 0;
            if (cd > 0) {
              updateCDTime(cd);
              eff("cdTimerStart");
              break;
            }
          } else if (+d[0] === p
              && (m[0] < o
                || (m[0] == o && +m[1] < l))) {
            const f = p === 3 ? "3"
              : p === 6 ? "4" : p === 0 ? "7" : "";
            const flow = SHACHENG_CD_TPL
              .replace("%s", f + "天");
            st.cdFlow = flow;
            setFlow("actTimeLab", flow);
            break;
          } else if (+d[0] > p) {
            const flow = SHACHENG_CD_TPL.replace(
              "%s", (+d[0] - p) + "天");
            st.cdFlow = flow;
            setFlow("actTimeLab", flow);
            break;
          }
          // 目标周<今周/分钟相等: 不赋值续遍历
        }
      }
    } else if (open === false
        && e.isOpenNeed?.openDay) {
      const v = e.isOpenNeed.openDay
        - (params.sectionOpenDay ?? 0);
      const flow = SHACHENG_CD_TPL
        .replace("%s", v + "天");
      st.cdFlow = flow;
      setFlow("actTimeLab", flow);
    } else {
      pend("checkOpenUnknown");
    }
  };
  const setTabGrp2Info = () => {
    const e = detail();
    if (!e) return;
    if (e.Ntipstext_2 != null)
      setFlow("actTimeLab2", e.Ntipstext_2);
    if (e.Ntipstext_3 != null)
      setFlow("actDescLab", e.Ntipstext_3);
    else pend("ntipstext3FallbackMissing");
    st.rewards = e.rewards ?? [];
    st.czRewards = e.czrewards ?? [];
    setPart("actReward", {});
    setPart("dukeRewadr", {});
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    st.branch = "ShaChengStarcraftWin.initUI";
    st.title = SHACHENG_TITLE;
    setPart("tabList", {});
    setPart("actReward", {});
    setPart("dukeRewadr", {});
    setPart("dragDropUI", { text: SHACHENG_TITLE });
    eff("renderers:TradeLineTabView/ItemBase");
  } else if (event === "open") {
    st.branch = "ShaChengStarcraftWin.open";
    st.actID = (params.sectionOpenDay ?? null) <= 3
      && params.sectionOpenDay != null
      ? 41 : params.isCross ? 26 : 13;
    // 重开覆盖旧 model 引用不销毁照录
    st.modelGeneration += 1;
    for (const id of ["modelGroup0", "modelGroup1",
        "modelGroup2", "receliveBtn", "goBtn",
        "tabList"])
      setPart(id, {});
    st.tabItems = SHACHENG_TAB_NAMES
      .map((name) => ({ name }));
    st.tabIndex = 0;
    eff("tapListen");
    for (const id of ["appoint1", "appoint2",
        "name0", "name1", "name2"])
      setPart(id, { visible: false });
    eff("send_10_25透出");
    setActTimeCD();
    eff("send_26_66透出");
    setTabGrp2Info();
    updateList(0);
  } else if (event === "updateName") {
    st.branch = "ShaChengStarcraftWin.updateName";
    const name = params.guildName ?? "";
    if (name === "") {
      // isHaveGuild 不重置残留照录
      setFlow("guildName", SHACHENG_GUILD_PREFIX
        + "|C:0xe50000&T:暂无|");
    } else {
      st.isHaveGuild = true;
      setFlow("guildName", SHACHENG_GUILD_PREFIX
        + "|C:0xeee104&T:" + name + "|");
    }
  } else if (event === "updateTab1Info") {
    st.branch =
      "ShaChengStarcraftWin.updateTab1Info";
    if (st.isHaveGuild) {
      setPart("appoint1", { visible: true });
      setPart("appoint2", { visible: true });
    }
    let e = 0;
    for (const n of params.entries ?? []) {
      if (n.type === 4 && n.otherInfo) {
        setPart("imgModel0", { visible: false });
        setPart("name0", {
          visible: true, text: n.otherInfo.name });
        st.modelsSet.push(0);
        eff("model0SetOtherData透出");
        pend("roleInnerModelInternal");
      } else if (n.type === 3 && n.otherInfo) {
        e++;
        if (e > 2) {
          // imgModel3 undefined 旧抛错中断
          st.threw = true;
          st.throwStage = `imgModel${e}.visible`;
          break;
        }
        setPart(`imgModel${e}`, { visible: false });
        setPart(`name${e}`, {
          visible: true, text: n.otherInfo.name });
        setPart(`appoint${e}`, { visible: false });
        st.modelsSet.push(e);
        eff(`model${e}SetOtherData透出`);
        pend("roleInnerModelInternal");
      }
      // 无 otherInfo/其他 type 跳过不计数
    }
  } else if (event === "updateCDTime") {
    st.branch =
      "ShaChengStarcraftWin.updateCDTime";
    updateCDTime(params.remainMs ?? 0);
  } else if (event === "onChange"
      || event === "updateList") {
    st.branch = `ShaChengStarcraftWin.${event}`;
    st.tabIndex = params.index;
    updateList(params.index);
  } else if (event === "tap") {
    st.branch = "ShaChengStarcraftWin.onClick";
    if (params.target === "receliveBtn") {
      eff("send_10_24透出");
    } else if (params.target === "goBtn") {
      eff(`cautionShow:${SHACHENG_GO_CONFIRM}透出`);
      const fly = detail()?.toflyid ?? null;
      if (fly) {
        eff(`s_1_6:${fly.FlyTable},${fly.Flyid}透出`);
        eff("closeThis透出");
      }
    } else {
      eff("tapNoop");
    }
  } else if (event === "close") {
    st.branch = "ShaChengStarcraftWin.close";
    st.closed = true;
    if (st.modelGeneration > 0) {
      eff("modelsDestory透出");
    } else {
      // 未 open 过 roleInnerModel0 undefined
      st.threw = true;
      st.throwStage = "roleInnerModel0.destory";
    }
    eff("unbindBtns");
    eff("cdTimerRemove");
    eff("tabListUnbind");
    // 其余全残留不清
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  st.redDots = 0;
  return st;
}

export function shachengListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    if (id === "tabList")
      return (data?.tabItems ?? []).map((d) => ({
        data: d, skinName: "TradeLineTabSkin" }));
    if (id === "actReward")
      return (data?.rewards ?? []).map((d) => ({
        data: d, skinName: "ItemBaseSkin" }));
    if (id === "dukeRewadr")
      return (data?.czRewards ?? []).map((d) => ({
        data: d, skinName: "ItemBaseSkin" }));
    return null;
  };
}

export function shachengSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyShachengSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    tabItems: data.tabItems?.length ?? 0,
    rewards: data.rewards?.length ?? 0,
    czRewards: data.czRewards?.length ?? 0,
    redDots: 0,
    unassigned: data.unassigned ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image") {
      const resolved = resIndex
        ? resolveSource(resIndex, p.source) : null;
      item.image = { source: p.source, resolved,
        missing: resIndex
          ? p.source !== "" && !resolved : null,
        sourceEmpty: p.source === "" };
      item.source = p.source;
    }
    if (p.text != null && item.label)
      item.label = { ...item.label, text: p.text };
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      visible: item.visible,
      textFlow: p.textFlow ?? null,
      actID: data.actID,
      isHaveGuild: data.isHaveGuild,
      cdRemainMs: data.cdRemainMs,
      tabIndex: data.tabIndex,
      title: data.title,
      closed: data.closed };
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
