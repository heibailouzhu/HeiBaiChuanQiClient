// 行会面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第二十一步, 系统面板第五个, 仿
// team_skin_data.mjs 范式): 把 GuildStore (+配置
// GuildBuildConfig/GuildLogConfig/GuildConfig)
// 按旧 view 赋值规则喂给 buildDrawList 的
// listItemsFor, 并对展开项/页内子树做字段赋值。
// 规则核旧 main.min.js 原文件 GuildInfoView/
// GuildMemberItemView/GuildApplyItemView/
// GuildItemView/GuildLogItemView/
// GuildOptTarBtnItemView/GuildTarBtnView 与
// bfhrJ.getConverContent/findPageIndex:
// - GuildInfoView.initUI: dragDropUI.setTitle(
//   language_System28「行会」), setBuildTxt:
//   三建筑升级钮 label=Language_Guild_Btn_Txt
//   「升  级」, allRejectBtn「全部拒绝」/setBtn
//   「设置条件」/allagreeBtn「全部同意」/
//   exitGuildBtn「退出行会」/optGuildBtn「操作」;
//   txtBuild0..12=language_Guild_Build_Txt0..12,
//   txtInfo0..2=Language_Guild_Info_Txt0..2
//   (循环 13 次, txtInfo3+ 皮肤无此节点旧判空
//   跳过); editGuildNoticeBtn/devoteBtn label
//   为皮肤值「编辑公告/捐献物资」, 切页签
//   onBarItemTap 恒重置编辑公告 label。
//   RuleTipsButton: ruleBtn ruleId=21 (切到页签
//   0 时旧再赋 21, 其余页签不改, 恒 21 怪癖),
//   ruleBtn0=22, gp_5 无 id 者=17, 旧不碰显隐。
// - 页签: tabBar (皮肤 visible=false) 数据
//   language_Guild_Tar_txt=["行会"],
//   GuildTarBtnView.barText=data (字符串);
//   optTab 数据 language_Guild_Opt_tar_txt 六项
//   {name} (行会信息/行会管理/成员列表/入会
//   审批/行会列表/行会商店),
//   GuildOptTarBtnItemView.labelDisplay=data.name,
//   redDot.param=itemIndex+1, 红点值
//   findPageIndex(param): redPos 存在且
//   param==redIndex 且 redState==1 时 redType
//   否则 0 (RedDotControl 显隐渲染未核, 本层
//   只 runtimeData 显形 red 值不猜 visible);
//   选中 down 态 draw list 未切换 (同 team 层
//   已知缺口, runtimeData.selected 显形)。
//   open 缺省 optTab.selectedIndex=0,
//   setCrrentGp(tab) (旧拼写) gp_0..5 只显当前
//   页 (皮肤默认 gp_0 与 gp_5 同显, open 后
//   gp_5 被隐, 本层照 setCrrentGp 全赋)。
// - showGuildInfo (info 非空才赋, 空时旧不碰
//   保持皮肤占位文案, 本层 infoLabels=null
//   显形不赋值): guildNameLb/guildPresident/
//   guildLevelLb=等级+「级」(language_Common_1)/
//   guildMoneyLb/guildMermerNumLb 与 memberNumLb
//   =memberNum+"/"+memberMaxNum (旧字段
//   mebmerMaxNum 拼写怪癖, Store 已正名)/
//   guildMyPostLb 与 myPostLB textFlow=
//   language_Guild_Jobs_txt[guildJob] (富文本
//   带色, 本层剥标记取纯文本+首色, 同 mail 层
//   口径)/noiceLb=guildNotice (旧拼写 noice)。
//   按钮显隐两处规则合并无冲突: showGuildInfo
//   editGuildNoticeBtn/三建筑升级钮显=职位>=3
//   (副会长/会长); updateApplyList
//   allReject/allagree/setBtn 显=职位>=2,
//   edit 显=职位>=3 (长老职位 2 时 edit 隐、
//   三钮显)。info 空时旧两处都不跑, 本层
//   buttons=null 不赋值保持皮肤默认显。
// - updateGuildCod: guildContributionLab/
//   guildMyDevoteLb/myDevoteLb=propSet.
//   getGuildDevote() (自己实体属性, 不是
//   info.memberDevote, 本层 myDevote 参数传入,
//   null 时三处不赋值并 devoteAssigned=false
//   显形, 不拿 memberDevote 冒充)。
// - updateBuild (gp_1 建筑): builds 按下标
//   e[0]/e[1]/e[2] 位置取 (不按 type 查, 旧
//   怪癖; 少于 3 条旧直接抛错, 本层缺条计数
//   missingBuilds 显形不抛); 下一级=level==
//   GuildConfig.buildMaxNum?level:level+1,
//   hall/lgf/assNeedMoneyLb=GuildBuildConfig
//   [1/2/3][下一级].cost, hallBuildLevelLb/
//   liangongBuildLevelLb/assemblyHallLb=
//   level+「级」; 三 ProgressBar maximum=cost、
//   value=info.guildMoney (info 空旧抛错, 本层
//   value=null 显形; ProgressBar thumb 宽/
//   labelDisplay 百分比口径未核, 只 runtimeData
//   显形 value/maximum 不猜渲染)。缺配置行
//   missingBuildConf 计数, 该建筑 cost/进度
//   不赋值。
// - GuildMemberItemView.dataChanged (gp_2):
//   txt0「贡献度：」/txt1「职位：」/txt2
//   「上次在线：」; roleNameLb=nickName,
//   rolePrensionLb=language_Role_Sex_<sex>+
//   language_Role_Name_<job> (男/女+职业),
//   roleLevelLb=turn>=1?turn+「转」+level+「级」
//   :level+「级」 (恒带级, 与 team 层不同),
//   job textFlow=Jobs_txt[post], devoteLb=
//   devote, onlineLb textFlow=online==1?
//   language_Common_29「|C:0x28ee01&T:在线|」
//   :DateUtils.getFormatBySecond(loginTime,
//   TIME_FORMAT_4) (format_4 按毫秒差拼
//   分钟/小时/天前, 入参 loginTime 被乘 1000
//   当毫秒差用, 照公式复刻); setSelected(t)
//   只切 bg.visible, dataChanged 恒
//   setSelected(true), 点选 onChange 把新选
//   setSelected(false) 露出 selectedBg (命名
//   反转怪癖, selectedBg 本身旧从不切)。
// - GuildApplyItemView.dataChanged (gp_3):
//   rejectBtn「拒绝」/agreeBtn「同意」,
//   roleNameLb/rolePrensionLb/roleLevelLb 同
//   成员项; 两钮显=自己职位>=2 (info 空旧
//   不碰, 本层 null 不赋值)。
// - GuildItemView.dataChanged (gp_4 行会列表,
//   非无行会页 GuildNoGuildItemView): txt0
//   「人数：」/txt1「等级要求：」/txt2「会长：」
//   (Language_Guild_ListItem_Txt0/1/3),
//   fightBtn「宣战」, xuanzhanLb「宣战中」;
//   guildNameLb="<"+guildName+">", 排名
//   itemIndex+1: <4 时 levelIcon 显 source=
//   "guild_pm_"+排名 (皮肤默认 guild_json.
//   guild_pm_1 带图集前缀, 旧赋值不带, 照旧)、
//   rankLb 隐, 否则 rankLb=排名、levelIcon 隐;
//   guildLevelLb=等级+「级」, roleLevelLb=
//   addGuildLevel, guildMemberNumLb=人数/上限,
//   rolePrensionLevelLb=guildLeader (节点名
//   与内容不符旧怪癖); xuanzhanState==1 时
//   xuanzhanLb 显/fightBtn 隐否则反之; 自己
//   职位==0 (只成员, 精英不算) 或本行会时
//   两者全隐 (myGuildInfo 旧在 item 构造时
//   捕获可能过期, 本层按当前 info 呈现并
//   注明)。
// - GuildLogItemView.dataChanged (gp_1 日志):
//   imgBg source=index%2==0?"bg_quyu_1":
//   "bg_quyu_2" (index 为读包原始序, 列表已
//   按时间降序, 斑马按原始序不按显示序,
//   旧怪癖); logInfoLb textFlow=
//   getFormatBySecond(logTime,TIME_FORMAT_2)
//   (本地时区 YYYY-MM-DD HH:MM) + " " +
//   GuildLogConfig[logType].logContent 模板
//   {{key}} 全局替换 getConverContent 参数
//   (name1/name2/guild 带 |C:0x0066ff&T:[..]|,
//   offcial 与 offical 两种拼写按 logType 分:
//   任命/免职用 offcial, 弹劾/职位提升用
//   offical, 照旧; 未知 logType 旧查表抛错,
//   本层 missingLogConf 计数+空串显形)。
// - gp_5 行会商店: guildShopList 数据源
//   ShopMgr shopType=2 (sendShopList(2,1),
//   updateShopList 只收 type==2), item
//   GuildShopItemView/ShopItemViewSkin 赋值
//   需 ShopConfData.findShopCnf/findItemIcon/
//   convertItemIcon/overLength 与 hot/buyBtn
//   子视图, 本步未核清, 明确不赋值:
//   shopItems=[]、shopAssigned=false, 只透出
//   shopStore 的 type/条数显形, 不编造商品。
//   guildContributionLab 见 updateGuildCod。
// 副作用不复刻 (交互层): 旧 open/切页签拉
// 数据发包、编辑公告/捐献/建筑升级/退会/操作
// 菜单/审批/设置/宣战/商店购买点击; 本层纯
// 赋值按 Store 现状呈现, 不改 Store 不发包。
// QQ 平台 GuildQQ*ItemSkin/blueImg 分支不
// 复刻 (同 team 层)。
// 未核/不赋值: optTab 选中 down 态、红点
// RedDotControl 渲染、ProgressBar thumb/label
// 渲染、Scroller 滚动偏移、gp_5 商品项、
// textFlow 富文本逐段颜色 (只取纯文本+首色)。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数显形。
import { resolveSource } from "./exml.mjs";

export const GUILD_TEXT = {
  title: "行会", // language_System28
  tarTxt: ["行会"], // language_Guild_Tar_txt
  optTabs: ["行会信息", "行会管理", "成员列表",
    "入会审批", "行会列表", "行会商店"],
  buildTxt: ["等级：", "决定行会等级",
    "决定其他建筑最高级", "增加行会人数上限",
    "需资金：", "等级：", "敬请期待", "需资金：",
    "等级：", "增加行会捐献次数", "加强行会商店功能",
    "需资金：", "行会日志"],
  infoTxt: ["我的职位：", "我的贡献：", "成员数量："],
  memberTxt: ["贡献度：", "职位：", "上次在线："],
  listItemTxt: { txt0: "人数：", txt1: "等级要求：",
    txt2: "会长：", fightBtn: "宣战",
    xuanzhanLb: "宣战中" },
  buttons: {
    lgfLvBtn: "升  级", assemblyHallLvBtn: "升  级",
    mgrHallLvBtn: "升  级",
    allRejectBtn: "全部拒绝", setBtn: "设置条件",
    allagreeBtn: "全部同意", exitGuildBtn: "退出行会",
    optGuildBtn: "操作", editGuildNoticeBtn: "编辑公告",
  },
  applyButtons: { rejectBtn: "拒绝", agreeBtn: "同意" },
  // language_Guild_Jobs_txt (富文本原文)
  jobs: ["成员", "|C:0x0fee27&T:精英|",
    "|C:0x3389ff&T:长老|", "|C:0xff22ed&T:副会长|",
    "|C:0xf1ed02&T:会长|"],
  jobsLog: ["成员", "精英", "长老", "副会长", "会长"],
  online: "|C:0x28ee01&T:在线|", // language_Common_29
  level: "级", turn: "转",
};
const SEX = { 0: "男", 1: "女" };
const ROLE_NAME = { 0: "通用", 1: "战士", 2: "法师", 3: "道士" };

// 富文本 |C:0x..&T:..| 剥标记: 纯文本 + 首段颜色
export function guildRichPlain(raw) {
  if (raw == null) return { text: null, color: null };
  let color = null;
  const text = String(raw).replace(
    /\|C:(0x[0-9a-fA-F]+)&T:([^|]*)\|/g,
    (_, c, t) => { if (color == null) color = c; return t; });
  return { text, color };
}
// 成员/申请等级 (恒带级)
export function guildLevelText(entry) {
  return entry.turn >= 1
    ? `${entry.turn}${GUILD_TEXT.turn}${entry.level}`
      + GUILD_TEXT.level
    : `${entry.level}${GUILD_TEXT.level}`;
}
// DateUtils.format_4: 入参为毫秒差
export function guildOfflineText(loginTime) {
  const ms = 1000 * loginTime;
  if (ms < 36e5) return `${Math.floor(ms / 6e4)}分钟前`;
  if (ms < 864e5) return `${Math.floor(ms / 36e5)}小时前`;
  return `${Math.floor(ms / 864e5)}天前`;
}
// DateUtils.format_2: 本地时区 YYYY-MM-DD HH:MM
export function guildLogTimeText(logTime) {
  const d = new Date(1000 * logTime);
  const p = (n) => (n >= 10 ? `${n}` : `0${n}`);
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}`
    + `-${p(d.getDate())} ${p(d.getHours())}`
    + `:${p(d.getMinutes())}`;
}
// bfhrJ.getConverContent 参数 (拼写怪癖照旧)
export function guildLogParams(log) {
  const name = (n) => `|C:0x0066ff&T:[${n}]|`;
  switch (log.logType) {
    case 1: case 2: case 3:
      return { name1: name(log.name1) };
    case 4: case 5:
      return { name1: name(log.name1), name2: name(log.name2) };
    case 6: case 7:
      return { name1: name(log.name1),
        offcial: GUILD_TEXT.jobsLog[log.par1] };
    case 8: return { level: log.par1 };
    case 9:
      return { name1: name(log.name1),
        offical: GUILD_TEXT.jobsLog[log.par1] };
    case 10: case 11:
      return { guild: name(log.name1) };
    case 12: case 13:
      return { name1: name(log.name1), money: log.par1 };
    case 14:
      return { name1: name(log.name1),
        offical: GUILD_TEXT.jobsLog[log.par1] };
    default: return {};
  }
}

const personLabels = (entry, name) => [
  { id: "roleNameLb", text: name },
  { id: "rolePrensionLb",
    text: (SEX[entry.sex] ?? "") + (ROLE_NAME[entry.job] ?? "") },
  { id: "roleLevelLb", text: guildLevelText(entry) },
];

function memberItem(entry, index, selectedRoleId) {
  const job = guildRichPlain(GUILD_TEXT.jobs[entry.post]);
  const online = entry.online === 1;
  const on = guildRichPlain(online ? GUILD_TEXT.online
    : guildOfflineText(entry.loginTime));
  const selected = selectedRoleId != null
    && entry.roleId === selectedRoleId;
  return {
    kind: "guildMember", roleId: entry.roleId, index,
    selected, online,
    // setSelected 反转: 选中 bg 隐露 selectedBg
    bgVisible: !selected,
    labels: [
      ...personLabels(entry, entry.nickName),
      { id: "txt0", text: GUILD_TEXT.memberTxt[0] },
      { id: "txt1", text: GUILD_TEXT.memberTxt[1] },
      { id: "txt2", text: GUILD_TEXT.memberTxt[2] },
      { id: "job", text: job.text, color: job.color },
      { id: "devoteLb", text: `${entry.devote}` },
      { id: "onlineLb", text: on.text, color: on.color },
    ],
  };
}
function applyItem(entry, index, myPost) {
  return {
    kind: "guildApply", roleId: entry.roleId, index,
    buttonsVisible: myPost == null ? null : myPost >= 2,
    labels: personLabels(entry, entry.roleName),
    buttonLabels: GUILD_TEXT.applyButtons,
  };
}
function guildListItem(entry, index, info) {
  const rank = index + 1;
  const war = entry.xuanzhanState === 1;
  let xuanzhanVisible = war, fightVisible = !war;
  if ((info && info.guildJob === 0)
      || (info && entry.guildId === info.guildId)) {
    xuanzhanVisible = false; fightVisible = false;
  }
  return {
    kind: "guildList", guildId: entry.guildId, index, rank,
    rankLbVisible: rank >= 4, levelIconVisible: rank < 4,
    levelIconSource: rank < 4 ? `guild_pm_${rank}` : null,
    xuanzhanVisible, fightVisible,
    labels: [
      { id: "txt0", text: GUILD_TEXT.listItemTxt.txt0 },
      { id: "txt1", text: GUILD_TEXT.listItemTxt.txt1 },
      { id: "txt2", text: GUILD_TEXT.listItemTxt.txt2 },
      { id: "guildNameLb", text: `<${entry.guildName}>` },
      { id: "rankLb", text: rank >= 4 ? `${rank}` : null },
      { id: "guildLevelLb",
        text: `${entry.guildLevel}${GUILD_TEXT.level}` },
      { id: "roleLevelLb", text: `${entry.addGuildLevel}` },
      { id: "guildMemberNumLb",
        text: `${entry.guildNumber}/${entry.guildMaxNum}` },
      { id: "rolePrensionLevelLb", text: entry.guildLeader },
      { id: "xuanzhanLb",
        text: GUILD_TEXT.listItemTxt.xuanzhanLb },
    ],
    buttonLabels: { fightBtn: GUILD_TEXT.listItemTxt.fightBtn },
  };
}
function logItem(entry, index, tables) {
  const row = tables?.guildLogRow?.(entry.logType) ?? null;
  let text = null, color = null;
  if (row?.logContent != null) {
    let body = row.logContent;
    for (const [k, v] of Object.entries(guildLogParams(entry))) {
      body = body.replace(new RegExp(`\\{\\{${k}\\}\\}`, "g"),
        `${v}`);
    }
    const plain = guildRichPlain(
      `${guildLogTimeText(entry.logTime)} ${body}`);
    text = plain.text; color = plain.color;
  }
  return {
    kind: "guildLog", index, logType: entry.logType,
    logIndex: entry.index ?? index,
    imgBgSource: (entry.index ?? index) % 2 === 0
      ? "bg_quyu_1" : "bg_quyu_2",
    missingConf: !row,
    labels: [{ id: "logInfoLb", text, color }],
  };
}

// store: GuildStore 形; tables: ConfigTables 形
// (guildBuildRow/guildLogRow/guildBuildMaxNum);
// tabIndex 0..5 (旧 open 缺省 0); myDevote:
// propSet.getGuildDevote() 值 (null=未核不赋值);
// shopStore: ShopStore 形 (只透出显形, 商品项
// 未核不赋值); selectedRoleId: 成员点选。
export function guildSkinData({
  store = null, tables = null, tabIndex = 0,
  myDevote = null, shopStore = null,
  selectedRoleId = null,
} = {}) {
  const tab = tabIndex >= 0 && tabIndex < 6 ? tabIndex : 0;
  const info = store?.info ?? null;
  const myPost = info?.guildJob ?? null;
  const members = (store?.members ?? []).map(
    (m, i) => memberItem(m, i, selectedRoleId));
  const applications = (store?.applications ?? []).map(
    (a, i) => applyItem(a, i, myPost));
  const guilds = (store?.guildList ?? []).map(
    (g, i) => guildListItem(g, i, info));
  const logs = (store?.logs ?? []).map(
    (l, i) => logItem(l, i, tables));
  // 建筑: 位置取 e[0..2], type 固定 1/2/3 查表
  const buildMax = tables?.guildBuildMaxNum?.() ?? null;
  const builds = [0, 1, 2].map((i) => {
    const entry = store?.builds?.[i] ?? null;
    if (!entry) return { slot: i, type: i + 1, level: null,
      levelText: null, cost: null, maximum: null,
      value: null, missing: true, missingConf: false };
    const next = buildMax != null && entry.level === buildMax
      ? entry.level : entry.level + 1;
    const row = tables?.guildBuildRow?.(i + 1, next) ?? null;
    return {
      slot: i, type: i + 1, level: entry.level, nextLevel: next,
      levelText: `${entry.level}${GUILD_TEXT.level}`,
      cost: row?.cost ?? null,
      maximum: row?.cost ?? null,
      value: info?.guildMoney ?? null,
      missing: false, missingConf: !row,
    };
  });
  const post = guildRichPlain(
    myPost == null ? null : GUILD_TEXT.jobs[myPost]);
  const redPos = store?.redPos ?? null;
  return {
    title: GUILD_TEXT.title,
    loaded: !!store?.infoLoaded,
    inGuild: store?.inGuild ?? null,
    tabIndex: tab,
    groups: [0, 1, 2, 3, 4, 5].map((i) => i === tab),
    tarTabs: GUILD_TEXT.tarTxt.map((name, i) => ({
      kind: "guildTar", index: i, name,
      selected: i === 0 })),
    optTabs: GUILD_TEXT.optTabs.map((name, i) => ({
      kind: "guildOptTab", index: i, name,
      selected: i === tab,
      // findPageIndex(i+1)
      red: redPos && i + 1 === redPos.redIndex
        && redPos.redState === 1 ? redPos.redType : 0 })),
    counts: { members: members.length,
      applications: applications.length,
      guilds: guilds.length, logs: logs.length },
    members, applications, guilds, logs, builds,
    // showGuildInfo: info 空不赋值 (null 显形)
    infoLabels: info ? {
      guildNameLb: info.guildName,
      guildPresident: info.guildLeader,
      guildLevelLb: `${info.guildLevel}${GUILD_TEXT.level}`,
      guildMoneyLb: `${info.guildMoney}`,
      guildMermerNumLb: `${info.memberNum}/${info.memberMaxNum}`,
      memberNumLb: `${info.memberNum}/${info.memberMaxNum}`,
      guildMyPostLb: post.text, myPostLB: post.text,
      postColor: post.color,
      noiceLb: info.guildNotice,
    } : null,
    // 按钮显隐: info 空旧不跑 (null 不赋值)
    buttonVisible: myPost == null ? null : {
      editGuildNoticeBtn: myPost >= 3,
      mgrHallLvBtn: myPost >= 3, lgfLvBtn: myPost >= 3,
      assemblyHallLvBtn: myPost >= 3,
      allRejectBtn: myPost >= 2, allagreeBtn: myPost >= 2,
      setBtn: myPost >= 2,
    },
    buttonLabels: GUILD_TEXT.buttons,
    buildTxt: GUILD_TEXT.buildTxt,
    infoTxt: GUILD_TEXT.infoTxt,
    myDevote, devoteAssigned: myDevote != null,
    // gp_5 商店商品项未核不赋值 (见文件头)
    shopAssigned: false, shopItems: [],
    shopType: shopStore?.shopType ?? null,
    shopCount: shopStore?.shopList?.length ?? 0,
    ruleIds: { ruleBtn: 21, ruleBtn0: 22, shop: 17 },
    missingBuilds: builds.filter((b) => b.missing).length,
    missingBuildConf: builds.filter((b) => b.missingConf).length,
    missingLogConf: logs.filter((l) => l.missingConf).length,
  };
}

// 给 buildDrawList 的 listItemsFor: tabBar/optTab
// 页签 + 成员/申请/行会列表/日志四列表; 商店
// 列表未核喂空 (旧无数据时同样不展开)。
export function guildListItemsFor(data) {
  return (info) => {
    if (info.tag === "TabBar" && info.attrs?.id === "tabBar") {
      return (data?.tarTabs ?? []).map((d) => ({ data: d }));
    }
    if (info.tag === "TabBar" && info.attrs?.id === "optTab") {
      return (data?.optTabs ?? []).map((d) => ({ data: d }));
    }
    if (info.tag !== "List") return null;
    const byId = {
      memberList: data?.members,
      memberAppList: data?.applications,
      guildList: data?.guilds,
      guildLogList: data?.logs,
      guildShopList: data?.shopItems,
    };
    const rows = byId[info.attrs?.id];
    return rows ? rows.map((d) => ({ data: d })) : null;
  };
}

const BUTTON_IDS = new Set([...Object.keys(GUILD_TEXT.buttons),
  "devoteBtn", "rejectBtn", "agreeBtn", "fightBtn"]);
const BUILD_SLOTS = [
  { levelLb: "hallBuildLevelLb", needLb: "hallNeedMoneyLb",
    pb: "hallBuildpb" },
  { levelLb: "liangongBuildLevelLb", needLb: "lgfNeedMoneyLb",
    pb: "lgfBuildpb" },
  { levelLb: "assemblyHallLb", needLb: "assNeedMoneyLb",
    pb: "assemblyHallBuildpb" },
];

// 把数据赋值到绘制清单 (原地改 label/image/visible
// 并加 runtimeData 标注), 最后按父链重算
// effectiveVisible。返回统计。
export function applyGuildSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    tarItems: 0, optTabItems: 0, memberItems: 0,
    applyItems: 0, guildItems: 0, logItems: 0,
    missingBuilds: data.missingBuilds ?? 0,
    missingBuildConf: data.missingBuildConf ?? 0,
    missingLogConf: data.missingLogConf ?? 0,
    sourceHit: 0, sourceMissing: 0, hostMissing: [],
    titleAssigned: false,
    infoAssigned: !!data.infoLabels,
    devoteAssigned: data.devoteAssigned,
    shopAssigned: data.shopAssigned,
  };
  const byPath = new Map(list.items.map((i) => [i.path, i]));
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label) item.label = { ...item.label, text };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = { ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved = resolveSource(resIndex, source);
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
      if (resolved) stats.sourceHit++;
      else if (source !== "") stats.sourceMissing++;
    } else {
      item.image = { source, resolved: null, missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = { ...(item.runtimeData ?? {}), source };
  };
  const byId = (id) => list.items.find((i) => i.id === id) ?? null;
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id && (i.path.startsWith(`${host.path}@`)
      || i.path.startsWith(`${host.path}/`))) ?? null;
  const need = (id) => {
    const node = byId(id);
    if (!node) stats.hostMissing.push(id);
    return node;
  };

  // 标题 dragDropUI.setTitle(language_System28)
  const frame = need("dragDropUI");
  if (frame) {
    frame.runtimeData = { ...(frame.runtimeData ?? {}),
      title: data.title };
    const txtName = childOf(frame, "txt_name");
    if (!txtName) stats.hostMissing.push("dragDropUI/txt_name");
    else { setLabel(txtName, data.title);
           stats.titleAssigned = true; }
  }
  // setCrrentGp: gp_0..5 只显当前页
  data.groups.forEach((visible, i) => {
    setVisible(need(`gp_${i}`), visible);
  });
  // setBuildTxt: txtBuild0..12 / txtInfo0..2
  data.buildTxt.forEach((text, i) =>
    setLabel(need(`txtBuild${i}`), text));
  data.infoTxt.forEach((text, i) =>
    setLabel(need(`txtInfo${i}`), text));
  // showGuildInfo (info 空不赋值)
  if (data.infoLabels) {
    for (const [id, text] of Object.entries(data.infoLabels)) {
      if (id === "postColor") continue;
      const node = need(id);
      const color = (id === "guildMyPostLb" || id === "myPostLB")
        ? data.infoLabels.postColor : null;
      setLabel(node, text, color ? { textColor: color } : {});
      if (node?.label && color && text != null) {
        node.label = { ...node.label, textColor: color };
      }
    }
  }
  // updateGuildCod 三处贡献 (myDevote 空不赋值)
  if (data.devoteAssigned) {
    for (const id of ["guildContributionLab",
      "guildMyDevoteLb", "myDevoteLb"]) {
      setLabel(need(id), `${data.myDevote}`);
    }
  }
  // updateBuild 三建筑
  data.builds.forEach((b, i) => {
    const slot = BUILD_SLOTS[i];
    if (b.levelText != null) setLabel(need(slot.levelLb),
      b.levelText);
    if (b.cost != null) setLabel(need(slot.needLb), `${b.cost}`);
    const pb = need(slot.pb);
    if (pb) pb.runtimeData = { ...(pb.runtimeData ?? {}),
      value: b.value, maximum: b.maximum,
      buildLevel: b.level, missingConf: b.missingConf };
  });
  // 按钮显隐 (info 空旧不跑, null 不赋值)
  if (data.buttonVisible) {
    for (const [id, visible] of
         Object.entries(data.buttonVisible)) {
      setVisible(need(id), visible);
    }
  }
  // RuleTipsButton ruleId 显形 (旧不碰显隐)
  for (const [id, ruleId] of [["ruleBtn", data.ruleIds.ruleBtn],
    ["ruleBtn0", data.ruleIds.ruleBtn0]]) {
    const node = byId(id);
    if (node) node.runtimeData = { ...(node.runtimeData ?? {}),
      ruleId };
  }
  const shopRule = list.items.find((i) =>
    i.tag === "RuleTipsButton" && !i.id) ?? null;
  if (shopRule) shopRule.runtimeData = {
    ...(shopRule.runtimeData ?? {}), ruleId: data.ruleIds.shop };

  // 展开项: 页签 / 成员 / 申请 / 行会 / 日志
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "guildTar") {
      stats.tarItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        selected: d.selected };
      setLabel(childOf(r, "barText"), d.name);
      continue;
    }
    if (d.kind === "guildOptTab") {
      stats.optTabItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        selected: d.selected, red: d.red };
      setLabel(childOf(r, "labelDisplay"), d.name);
      const redDot = childOf(r, "redDot");
      if (redDot) redDot.runtimeData = {
        ...(redDot.runtimeData ?? {}), red: d.red };
      continue;
    }
    const counter = { guildMember: "memberItems",
      guildApply: "applyItems", guildList: "guildItems",
      guildLog: "logItems" }[d.kind];
    if (!counter) continue;
    stats[counter]++;
    r.runtimeData = { ...(r.runtimeData ?? {}),
      roleId: d.roleId ?? null, guildId: d.guildId ?? null,
      index: d.index, selected: d.selected ?? null };
    for (const { id, text, color } of d.labels ?? []) {
      const node = childOf(r, id);
      if (!node) { stats.hostMissing.push(`item/${id}`); continue; }
      setLabel(node, text, color ? { textColor: color } : {});
      if (node.label && color && text != null) {
        node.label = { ...node.label, textColor: color };
      }
    }
    if (d.kind === "guildMember") {
      setVisible(childOf(r, "bg"), d.bgVisible);
    } else if (d.kind === "guildApply") {
      setVisible(childOf(r, "rejectBtn"), d.buttonsVisible);
      setVisible(childOf(r, "agreeBtn"), d.buttonsVisible);
    } else if (d.kind === "guildList") {
      setVisible(childOf(r, "rankLb"), d.rankLbVisible);
      setVisible(childOf(r, "levelIcon"), d.levelIconVisible);
      if (d.levelIconSource) {
        setImage(childOf(r, "levelIcon"), d.levelIconSource);
      }
      setVisible(childOf(r, "xuanzhanLb"), d.xuanzhanVisible);
      setVisible(childOf(r, "fightBtn"), d.fightVisible);
    } else if (d.kind === "guildLog") {
      setImage(childOf(r, "imgBg"), d.imgBgSource);
    }
    // 项内按钮 label (旧 setText/dataChanged 赋值)
    for (const [id, label] of
         Object.entries(d.buttonLabels ?? {})) {
      const btn = childOf(r, id);
      if (btn) {
        btn.button = { ...(btn.button ?? {}), label };
        setLabel(childOf(btn, "labelDisplay"), label);
      }
    }
  }

  // Button label -> labelDisplay: 页内按钮旧赋值
  // (buttonLabels) 与皮肤值 (devoteBtn) 同步
  for (const item of list.items) {
    if (item.tag !== "Button" || !BUTTON_IDS.has(item.id)) {
      continue;
    }
    const label = data.buttonLabels[item.id]
      ?? item.button?.label ?? null;
    if (label == null) continue;
    item.button = { ...(item.button ?? {}), label };
    const display = childOf(item, "labelDisplay");
    if (display) setLabel(display, label);
  }

  // 按父链重算 effectiveVisible (清单为 DFS 序)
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
    const parent = parentPath ? byPath.get(parentPath) : null;
    item.effectiveVisible = (parent
      ? parent.effectiveVisible : true) && item.visible;
  }
  return stats;
}

// 覆盖层重建签名: 只含影响绘制的数据面。
export function guildSkinSignature(data) {
  if (!data) return "none";
  const itemSig = (items) => items.map((i) => [
    i.roleId ?? i.guildId ?? null, i.index,
    i.selected ?? null, i.bgVisible ?? null,
    i.buttonsVisible ?? null, i.rank ?? null,
    i.xuanzhanVisible ?? null, i.fightVisible ?? null,
    i.imgBgSource ?? null,
    (i.labels ?? []).map((l) => [l.id, l.text, l.color ?? null]),
  ]);
  return JSON.stringify({
    title: data.title, loaded: data.loaded,
    inGuild: data.inGuild, tabIndex: data.tabIndex,
    groups: data.groups,
    optTabs: data.optTabs.map((t) => [t.name, t.selected, t.red]),
    counts: data.counts,
    members: itemSig(data.members),
    applications: itemSig(data.applications),
    guilds: itemSig(data.guilds),
    logs: itemSig(data.logs),
    builds: data.builds.map((b) => [b.level, b.cost,
      b.maximum, b.value, b.missing, b.missingConf]),
    infoLabels: data.infoLabels,
    buttonVisible: data.buttonVisible,
    myDevote: data.myDevote,
    shopType: data.shopType, shopCount: data.shopCount,
  });
}
