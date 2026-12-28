// 排行榜面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第四十八
// 步, 系统面板): 把旧 RankView/
// RankBtnListView/RankBtnItemView/
// RankListView/RankListItemView/
// RankTipsView 赋值规则喂给
// RankViewSkin (1189x693, btn_list
// RankBtnItemSkin + rank_list
// RankListItemSkin 524x45) 绘制
// 清单。规则核旧 main.min.js 原文件
// RankData/RankView (initUI/open/
// setRankListData/playerRankInfo/
// onChangeTab/callfunc/onPageData/
// onPageChange) + RankBtnListView
// (setRankByType/onItemTap) +
// RankListView.setRankByType +
// RankListItemView.dataChanged +
// FlipPage (maxLength=10) +
// VipData.getVipLv + 语言串 + 真实
// 配置。数据走 sys0/71 RankStore
// dicRank (src/rank.mjs), 非膜拜榜
// 26/65:
// - 页签: tabBar 皮肤 visible=false,
//   tabArr=["等级榜"] 只一项,
//   onChangeTab(0) 后 RankBtnListView
//   按 RankData.dicName[0] 拼按钮:
//   普通 [玛法英雄榜/战神榜/法神榜/
//   道尊榜], 单职业 gameMode=1
//   [玛法英雄榜/战神榜/物攻榜];
//   RankType 其余四类 (战力/英雄/
//   勋章/灵魂) 从未 registerBtn,
//   dicName 无此键 (切到即抛错,
//   tabBar 隐藏不可达死代码)。
//   按钮 label.text=iconRes (字段名
//   误用怪癖), isSelected=1 状态
//   down (rank_tab1 显) 否则 up。
//   init 每次开窗重置 select 首项。
// - 按钮下标 -> type 见 rank.mjs
//   rankTypeForBtn (普通 0-3 直达
//   等级四榜, 单职业物攻=5; 攻击
//   榜 6/7 不可达)。valueStr:
//   type5 物攻 (txt95)/6 魔法
//   (Attribute_Name_3)/7 道术
//   (txt96)/其余 等级 (Friend_Txt1);
//   表头组皮肤 visible=false 从不
//   显示, valueStr 赋值不可见怪癖
//   照录计数 hiddenHeader。
// - 榜单行 (RankListView 拼装 +
//   RankListItemView 赋值): levelDes
//   = circle>0 ? circle+"转"+level
//   : level+"" (language_Common_0
//   「转」); bg 按 index 奇偶
//   rank_bg2/rank_bg3; select 显=
//   isSelected (每页首行选中);
//   rank<4 名字色 colorRank[rank-1]
//   [16718530/16742144/1769471]
//   + rankImg
//   rank_pm{rank} 显、txt_rank 隐,
//   否则名字色 15064527 (0xE5DDCF)
//   + txt_rank=rank; txt_name=name,
//   txt_guild=guildName,
//   txt_level=levelDes。
// - imgTitle (称号图): visible=
//   type0 恒隐, 否则 rank<11 显;
//   source type1/2/3 时 rank1
//   rank_ch1 余 rank_ch2, 其它
//   type rank<4 rank_ch1 / <=10
//   rank_ch2 / >10 ""。悬停
//   RankTipsView 读 ranktitleconfig
//   [type][rank] pictips/tips
//   (真实 type1/2/3/5/6/7 各
//   1-10 行; type0 悬停守卫
//   0!=type 直接不赋值保持皮肤
//   默认 ch_show_0010/[属性加成]
//   怪癖), 本层逐行解析 tips 数据
//   计数, Tips 视图本身未接线。
// - imgVip: 仅 type0, VipData
//   .getVipLv(vipLv 字符串位图:
//   bit s+4 最高置位档, 上限
//   MonthCard superRightLV 折表
//   键数真实 7) >0 时 source=
//   vipStr[档-1] [rank_bk/lk/lk1/
//   zk/ck/cx/cy] 并显, 否则隐。
// - logo: 非 QQ 平台 visible=
//   superPL>0 (解码层非 QQ/YY 已
//   清零故恒隐, source 保持皮肤
//   logo_chaowan); QQ 平台按
//   superPL 位段拼 lz_pt/lz_hh+
//   (l+1) 与 isBlueYear (QQ 皮肤
//   RankQQListItemSkin, 本层数据
//   照算, 切片皮肤仍普通版计数
//   标注 qqSkinUnassigned)。
// - 分页 FlipPage: 每页 10,
//   totalPage=ceil(n/10), pageLab
//   = total ? cur+" / "+total :
//   "0 / 0"; toPage 钳制 page<1->1,
//   page>=total->total, total0->0。
//   btn_home 皮肤 visible=false
//   (首页钮隐藏怪癖), btn_pre/
//   btn_next 可见, btn_operation
//   「查  看」皮肤默认。
// - rank_no「暂时没有排名」:
//   initUI visible=sectionOpenDay
//   <2; 数据到达后 visible=榜空
//   (onPageChange 空页覆盖)。
//   rank_guild=所属行会：+(行会名
//   或 暂无 txt89), open 先赋暂无
//   再 playerRankInfo 覆盖。
//   rank_desc: 等级<RankConfig
//   .openlv(25) 我的排名：未开启
//   (txt22); openlv<=等级<loadlv
//   (30) 或无 myData 名次 我的
//   排名：未上榜 (txt23); 否则
//   我的排名：{myData.rank}
//   (FuBen_Text7)。
// - modelGroup 模型 (选中行 7/7
//   查装备后 RoleInnerModel.
//   setOtherData 四图) 与
//   menu_group 右键菜单
//   (RankRightMenuView 8 项:
//   私聊/查看/交易/好友/组队/
//   关注/黑名单, 动态子窗不在
//   皮肤闭包) 未接线计数显形。
// - 交互层不复刻: open 发 0/23
//   rtAllLevel (600s 缓存节流见
//   rank.mjs), 点按钮发 0/23
//   type/100, 点行/翻页首行发
//   7/7 查模型 (禁区弹 Tips118),
//   双击行弹右键菜单, 查看钮查
//   装备, 称号图悬停 Tips。
//   第三方外报审计: 本窗及右键
//   菜单无上报/外链 (交易行钮
//   仅开 PrivateDealsWin, 特殊服
//   弹 Tips163), 无需透出项。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。

import { resolveSource } from "./exml.mjs";
import { rankTypeForBtn, RANK_PF_QQGAME }
  from "./rank.mjs";

export const RANK_TAB_LABEL = "等级榜";
export const RANK_BTNS_NORMAL = [
  "玛法英雄榜", "战神榜", "法神榜",
  "道尊榜"];
export const RANK_BTNS_SINGLE = [
  "玛法英雄榜", "战神榜", "物攻榜"];
export const RANK_PAGE_SIZE = 10;
export const RANK_COLORS = [
  16718530, 16742144, 1769471];
export const RANK_NAME_COLOR = 15064527;
export const RANK_VIP_SOURCES = [
  "rank_bk", "rank_lk", "rank_lk1",
  "rank_zk", "rank_ck", "rank_cx",
  "rank_cy"];
export const RANK_VALUE_TEXTS = {
  5: "物攻", 6: "魔法", 7: "道术" };
export const RANK_VALUE_DEFAULT = "等级";
export const RANK_GUILD_PREFIX = "所属行会：";
export const RANK_GUILD_NONE = "暂无";
export const RANK_DESC_CLOSED =
  "我的排名：未开启";
export const RANK_DESC_UNRANKED =
  "我的排名：未上榜";
export const RANK_DESC_PREFIX = "我的排名：";

// 旧 VipData.getVipLv: vipLv 位图
// (字符串数值强制), bit s+4 最高
// 置位档; maxLv 缺失返 null 未知。
export function rankVipLvFor(
    vipLv, maxLv) {
  if (maxLv == null) return null;
  let lv = 0;
  for (let s = 0; s < maxLv; s++) {
    if ((vipLv >> (s + 3)) & 1) lv = s + 1;
  }
  return lv;
}

// tables: ConfigTables 形 (rankConf/
// rankTitleRow/rankVipMaxLv/
// rankConfMissing); entry:
// RankStore.dicRank[type] 形
// {list,myData} 或 null (未到达);
// btnIndex 选中按钮下标 (旧开窗
// 重置 0); page 页码 (FlipPage
// 钳制); typeOverride 服务器推送
// type 直达 (setRankListData 入参,
// 按钮不可达 6/7 公式保留);
// gameMode Main.gameMode (1 单职业,
// null 未知按普通并计数); pfID
// 平台 (QQGame=10006 走 QQ 行
// 规则, null 未知按非 QQ 计数);
// level 自己等级 (AP_LEVEL);
// guildName 自己行会名 ("" 无);
// sectionOpenDay 开服天数。
export function rankSkinData({
  tables = null, entry = null,
  btnIndex = 0, page = 1,
  typeOverride = null, gameMode = null,
  pfID = null, level = null,
  guildName = null, sectionOpenDay = null,
} = {}) {
  const singleJob = gameMode === 1;
  const gameModeUnknown = gameMode == null;
  const pfUnknown = pfID == null;
  const isQQ = pfID === RANK_PF_QQGAME;
  const btnLabels = singleJob
    ? RANK_BTNS_SINGLE : RANK_BTNS_NORMAL;
  let invalidBtn = 0;
  let selectedBtn = btnIndex;
  if (!Number.isInteger(selectedBtn)
      || selectedBtn < 0
      || selectedBtn >= btnLabels.length) {
    invalidBtn = 1;
    selectedBtn = 0;
  }
  const type = typeOverride != null
    ? typeOverride
    : rankTypeForBtn(selectedBtn, gameMode);
  const btns = btnLabels.map((label, i) => ({
    kind: "rankBtn", index: i, label,
    isSelected: i === selectedBtn ? 1 : 0,
    state: i === selectedBtn ? "down" : "up",
  }));
  const list = entry?.list ?? null;
  const total = list?.length ?? 0;
  const totalPage = Math.ceil(
    total / RANK_PAGE_SIZE);
  // FlipPage.toPage 钳制原样
  let curPage = page;
  if (curPage < 1) curPage = 1;
  if (curPage >= totalPage)
    curPage = totalPage;
  if (totalPage === 0) curPage = 0;
  const pageText = totalPage
    ? `${curPage} / ${totalPage}` : "0 / 0";
  const start = totalPage
    ? (curPage - 1) * RANK_PAGE_SIZE : 0;
  const vipMaxLv = tables?.rankVipMaxLv?.()
    ?? null;
  let vipUnknown = 0;
  let vipOverflow = 0;
  let titleTipMissing = 0;
  let invalidRank = 0;
  const rows = (list ?? [])
    .slice(start, start + RANK_PAGE_SIZE)
    .map((s, j) => {
      const index = start + j;
      const rank = s.rank;
      if (!Number.isInteger(rank) || rank < 1)
        invalidRank++;
      const levelDes = s.circle > 0
        ? `${s.circle}转${s.level}`
        : `${s.level}`;
      const imgTitleVisible = type === 0
        ? false : rank < 11;
      const imgTitleSource =
        (type === 1 || type === 2
          || type === 3)
          ? (rank === 1
            ? "rank_ch1" : "rank_ch2")
          : (rank < 4 ? "rank_ch1"
            : rank <= 10 ? "rank_ch2" : "");
      // 悬停 Tips 数据 (type0 守卫不查)
      let titleTip = null;
      if (type !== 0 && rank < 11) {
        titleTip = tables?.rankTitleRow?.(
          type, rank) ?? null;
        if (!titleTip) titleTipMissing++;
      }
      let imgVipVisible = false;
      let imgVipSource = null;
      let vipLv = null;
      if (type === 0) {
        vipLv = rankVipLvFor(
          s.vipLv, vipMaxLv);
        if (vipLv == null) vipUnknown++;
        else if (vipLv > 0) {
          imgVipSource =
            RANK_VIP_SOURCES[vipLv - 1]
            ?? null;
          if (imgVipSource == null)
            vipOverflow++;
          else imgVipVisible = true;
        }
      }
      // logo: QQ 位段 / 非 QQ superPL>0
      let logoVisible = false;
      let logoSource = null;
      let isBlueYearVisible = null;
      if (isQQ) {
        const a = s.superPL >> 16;
        const r = a >> 8;
        const o = 255 & a;
        const l = 65535 & s.superPL;
        logoVisible = !!(r && l > 0);
        logoSource = logoVisible
          ? (r === 1
            ? `lz_pt${l + 1}` : `lz_hh${l + 1}`)
          : "";
        isBlueYearVisible = o === 1;
      } else {
        logoVisible = s.superPL > 0;
      }
      return {
        kind: "rankRow", index, rank,
        playerId: s.playerId ?? null,
        name: s.name ?? null,
        levelDes,
        guildName: s.guildName ?? null,
        sexjob: s.sexjob ?? null,
        isSelected: j === 0 ? 1 : 0,
        bgSource: index % 2 === 0
          ? "rank_bg2" : "rank_bg3",
        selectVisible: j === 0,
        nameColor: rank < 4
          ? (RANK_COLORS[rank - 1] ?? null)
          : RANK_NAME_COLOR,
        rankImgVisible: rank < 4,
        rankImgSource: rank < 4
          ? `rank_pm${rank}` : null,
        txtRankVisible: !(rank < 4),
        txtRankText: rank < 4
          ? null : `${rank}`,
        imgTitleVisible, imgTitleSource,
        titleTip,
        imgVipVisible, imgVipSource, vipLv,
        logoVisible, logoSource,
        isBlueYearVisible,
      };
    });
  // rank_no: 数据到达看榜空, 未到达
  // 看开服天数 (未知 null 未赋值)
  let rankNoVisible = null;
  if (entry) rankNoVisible = total === 0;
  else if (sectionOpenDay != null)
    rankNoVisible = sectionOpenDay < 2;
  // rank_guild / rank_desc
  const guildText = guildName == null
    ? null
    : RANK_GUILD_PREFIX
      + (guildName === ""
        ? RANK_GUILD_NONE : guildName);
  const conf = tables?.rankConf?.() ?? null;
  let descText = null;
  let descUnknown = 0;
  if (level == null || !conf
      || conf.openlv == null
      || conf.loadlv == null) {
    descUnknown = 1;
  } else if (conf.openlv > level) {
    descText = RANK_DESC_CLOSED;
  } else if (level >= conf.openlv
      && conf.loadlv > level) {
    descText = RANK_DESC_UNRANKED;
  } else if (entry?.myData?.rank > 0) {
    descText = RANK_DESC_PREFIX
      + entry.myData.rank;
  } else {
    descText = RANK_DESC_UNRANKED;
  }
  const missing = tables?.rankConfMissing?.()
    ?? { rank: !tables, title: !tables,
         monthCard: !tables };
  const modelUnassigned = rows.length ? 1 : 0;
  const menuUnassigned = 1;
  const tipsViewUnassigned = rows.some(
    (r) => r.imgTitleVisible) ? 1 : 0;
  const qqSkinUnassigned = isQQ ? 1 : 0;
  const unassigned = modelUnassigned
    + menuUnassigned + tipsViewUnassigned
    + qqSkinUnassigned + vipUnknown
    + vipOverflow + titleTipMissing
    + descUnknown
    + (guildText == null ? 1 : 0)
    + (rankNoVisible == null ? 1 : 0)
    + (gameModeUnknown ? 1 : 0)
    + (pfUnknown ? 1 : 0);
  return {
    tabLabel: RANK_TAB_LABEL,
    btns, selectedBtn, invalidBtn,
    type, singleJob,
    gameModeUnknown: gameModeUnknown ? 1 : 0,
    pfUnknown: pfUnknown ? 1 : 0,
    isQQ,
    loaded: !!entry,
    total, totalPage, curPage, pageText,
    rows,
    selectedPlayerId:
      rows[0]?.playerId ?? null,
    valueText: RANK_VALUE_TEXTS[type]
      ?? RANK_VALUE_DEFAULT,
    hiddenHeader: 1,
    rankNoVisible, guildText, descText,
    myRank: entry?.myData?.rank ?? null,
    myValue: entry?.myData?.value ?? null,
    confMissing: missing,
    vipUnknown, vipOverflow,
    titleTipMissing, invalidRank,
    descUnknown,
    modelUnassigned, menuUnassigned,
    tipsViewUnassigned, qqSkinUnassigned,
    unassigned,
  };
}

// btn_list/rank_list 两 List 同名
// "list", 按 itemRendererSkinName
// 区分; tabBar 数据 ["等级榜"]
// 旧赋值但皮肤隐藏, 照展开计数。
export function rankListItemsFor(data) {
  return (info) => {
    if (info.tag === "TabBar")
      return [{ data: {
        kind: "rankTab",
        label: data?.tabLabel
          ?? RANK_TAB_LABEL } }];
    if (info.tag !== "List") return null;
    if (info.itemRendererSkinName
        === "RankBtnItemSkin")
      return (data?.btns ?? [])
        .map((d) => ({ data: d }));
    if (info.itemRendererSkinName
        === "RankListItemSkin")
      return (data?.rows ?? [])
        .map((d) => ({ data: d }));
    return null;
  };
}

export function rankSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改
// label/image/visible 并加
// runtimeData 标注), 最后按父链
// 重算 effectiveVisible。
export function applyRankSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    type: data.type,
    btnItems: 0, rowItems: 0, tabItems: 0,
    total: data.total,
    curPage: data.curPage,
    totalPage: data.totalPage,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => !host ? null
    : list.items.find(
        (i) => i.id === id
          && (i.path.startsWith(`${host.path}@`)
            || i.path.startsWith(
              `${host.path}/`))) ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text,
        ...(extra.textColor != null
          ? { textColor: extra.textColor }
          : {}) };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible,
                      extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved =
        resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "")
        stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source, resolved: null,
        missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}), source };
  };
  // tabBar 皮肤隐藏, 数据照赋计数
  setVisible(need("tabBar"), false, {
    tabLabel: data.tabLabel,
    unassignedVisible: true });
  need("btn_list");
  need("rank_list");
  // 表头组隐藏, valueStr 照赋
  setLabel(need("valueStr"), data.valueText,
    { hiddenHeader: true });
  // 模型组/右键菜单未接线显形
  const model = need("modelGroup");
  if (model)
    model.runtimeData = {
      ...(model.runtimeData ?? {}),
      unassignedModel:
        data.modelUnassigned > 0,
      selectedPlayerId:
        data.selectedPlayerId };
  setVisible(need("menu_group"), false, {
    unassignedMenu: true });
  setLabel(need("rank_desc"), data.descText);
  setLabel(need("rank_guild"), data.guildText);
  setVisible(need("rank_no"),
    data.rankNoVisible);
  setLabel(need("pageLab"), data.pageText);
  need("btn_home");
  need("btn_pre");
  need("btn_next");
  need("btn_operation");
  need("closeBtn");

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    const item = r.data;
    if (item.kind === "rankTab") {
      stats.tabItems++;
      setVisible(r, true,
        { label: item.label });
    } else if (item.kind === "rankBtn") {
      stats.btnItems++;
      setVisible(r, true, {
        index: item.index,
        state: item.state,
        isSelected: item.isSelected });
      setLabel(childOf(r, "label"),
        item.label);
      // down 态 rank_tab1 图显
      const selBg = list.items.find(
        (i) => i.path.startsWith(`${r.path}@`)
          && i.image?.source === "rank_tab1")
        ?? null;
      if (selBg)
        setVisible(selBg,
          item.isSelected === 1);
    } else if (item.kind === "rankRow") {
      stats.rowItems++;
      setVisible(r, true, {
        index: item.index, rank: item.rank,
        playerId: item.playerId,
        isSelected: item.isSelected });
      setImage(childOf(r, "bg"),
        item.bgSource);
      setVisible(childOf(r, "select"),
        item.selectVisible);
      setLabel(childOf(r, "txt_name"),
        item.name,
        { textColor: item.nameColor });
      setLabel(childOf(r, "txt_level"),
        item.levelDes);
      setLabel(childOf(r, "txt_guild"),
        item.guildName);
      const rankImg = childOf(r, "rankImg");
      setVisible(rankImg,
        item.rankImgVisible);
      if (item.rankImgSource)
        setImage(rankImg, item.rankImgSource);
      const txtRank = childOf(r, "txt_rank");
      setVisible(txtRank,
        item.txtRankVisible);
      if (item.txtRankText != null)
        setLabel(txtRank, item.txtRankText);
      const imgTitle = childOf(r, "imgTitle");
      setVisible(imgTitle,
        item.imgTitleVisible, {
          titleTip: item.titleTip
            ? { pictips:
                  item.titleTip.pictips }
            : null });
      setImage(imgTitle, item.imgTitleSource);
      const imgVip = childOf(r, "imgVip");
      setVisible(imgVip, item.imgVipVisible,
        { vipLv: item.vipLv });
      if (item.imgVipSource)
        setImage(imgVip, item.imgVipSource);
      const logo = childOf(r, "logo");
      setVisible(logo, item.logoVisible);
      if (item.logoSource != null)
        setImage(logo, item.logoSource);
    }
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentOf = (item) => {
    let p = item.path;
    while (true) {
      const idx = Math.max(p.lastIndexOf("/"),
        p.lastIndexOf("@"));
      if (idx <= 0) return null;
      p = p.slice(0, idx);
      const parent = byPath.get(p);
      if (parent && parent !== item)
        return parent;
    }
  };
  for (const item of list.items) {
    const parent = parentOf(item);
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
