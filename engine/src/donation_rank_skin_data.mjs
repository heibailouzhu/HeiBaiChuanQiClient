// 捐献榜面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第五十
// 二步, 系统面板): 把旧
// DonationRankWin/DonationRank-
// ItemRender 赋值规则喂给
// DonationRankWinSkin (912x646,
// tabList TradeLineTabSkin +
// itemList DonationRankItemSkin
// 701x59) 绘制清单。规则核旧
// main.min.js 原文件
// DonationRankWin (initUI/open/
// getActInfo/setOpenIndex/
// updateList/onClick/close) +
// DonationRankItemRender.dataChanged
// + TradeLineTabView.dataChanged
// (页签 label/选中 down 态, 同
// trade_line 口径) + TQkyOx
// getActivityInfo/getActivity-
// ConfigById/send_25_1/send_25_2 +
// Operate.cDonateRank=24 + 语言串
// Omission_txt86-94/FuBen_Text7 +
// 真实配置 ActivitiesConf[20]
// (ActivityType16) 与
// Activity16Config 扁平表:
// - _actID 硬编码 20 (open 无参
//   不覆盖), _curIndex/minNum/
//   curInputNum 视图复用残留:
//   open 不复位页签与输入数,
//   只隐 donaTionGrp; 点
//   donationBtn 才清零输入并
//   开捐献窗。closeBtn (「取消
//   捐献」)/btn_close 只隐捐献
//   窗不关主窗 (怪癖照录)。
// - 配置 getActivityConfigById(20)
//   整表回退命中扁平
//   Activity16Config 本体
//   {minValue10,ruleID43,name
//   捐献榜,rewards[6]} (详情行
//   activityDetailRow 为 null,
//   同 fuben 口径); rewards
//   reward=1,2,3,4,5,7 跳过 6
//   (第六行 rankImg=jxpm_7 怪癖
//   照录)。getActInfo 才拼
//   descInfo (for..in rewards)/
//   rankInfo, open 本身不赋值
//   列表/myDonation/myRank/
//   descLab (post 25_3/4/5 未到
//   皮肤默认空文案, 本层
//   actInfoArrived 区分显形)。
// - 状态 sys25 DonaTion 类型16
//   info {myDonaTion,myRanking,
//   item[{actorid,value,name,
//   playerReg,idx}]} (Activity-
//   Store 已解码, idx 解码序
//   i+1); getActInfo: minNum=
//   配置 minValue (配置缺失保
//   留旧值初值 10, minValue 缺
//   字段则 undefined 拼字面),
//   descLab 富文本 txt91 %s=
//   minNum; info 真值才赋
//   myDonation「我已捐献:
//   |C:0x28ee01&T:<数>|」与
//   myRank「我的排名：」+
//   (myRanking>0 纯数字无色段,
//   否则红段「未上榜」)。
// - rankInfo 空 (含 info 缺失)
//   填 6 行占位 actorid123/
//   value0/name「暂无」/idx1-6
//   (actorid 真值走排行分支:
//   moneyLab 显「捐献元宝:0」
//   怪癖照录)。updateList:
//   页签 0=descInfo 1=rankInfo,
//   其它下标两分支皆不赋值
//   (列表残留, 本层空+计数)。
// - ItemRender: data 假值不赋值
//   (皮肤默认 jxpm_1/属性奖励/
//   捐献元宝:22900 残留计数);
//   actorid 真值: moneyLab 显
//   「捐献元宝:<value>」, nameLab
//   富文本黄段 name, rankImg=
//   jxpm_<idx>; 否则 content 真值:
//   moneyLab 隐, rankImg=jxpm_
//   <reward>, nameLab=qYVI
//   (content); 两者皆假不赋值
//   残留计数。idx/reward 缺失
//   拼 jxpm_undefined 照录计数。
// - 捐献窗: inputNum 为 Label
//   不可手输, less/add 步进
//   minNum, jianYiBai/addYiBai
//   步进 100, 下钳 0 无上钳,
//   不强制倍数 (步进本身保
//   倍数, minNum 非 100 约数时
//   混按可非倍数怪癖照录);
//   sureBtn 无禁用态, 点击守卫
//   curInputNum!=0 && >=minNum
//   才发 25_1(20,24,[num])
//   (canDonate 透出)。
// - 交互层不复刻: open 发
//   send_25_2(20) 拉取、页签
//   ITEM_TAP、捐献窗按钮步进/
//   sureBtn 发包、dragDropUI
//   关闭/拖拽、入口
//   DonationRankRuleIcon
//   (post_26_28+等级监听, 点击
//   关 tips 开本窗)。第三方
//   外报审计: 本窗无上报/外链。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { ruleRichSegments }
  from "./rule_skin_data.mjs";
import { resolveSource }
  from "./exml.mjs";

export const DONATION_ACT_ID = 20;
export const DONATION_OPERATE = 24; // cDonateRank
export const DONATION_TITLE = "捐献排行榜";
export const DONATION_TABS = ["捐献说明", "捐献排行"];
export const DONATION_EMPTY_NAME = "暂无";
export const DONATION_NOT_RANKED = "未上榜";
export const DONATION_DESC_RICH =
  "每次捐献元宝数量需要为"
  + "|C:0x28ee01&T:%s|的倍数";
export const DONATION_TITLE_RICH =
  "每月1号或合区会重置榜单"
  + "|C:0xe50000&T:（属性奖励重新登录后生效）|";
export const DONATION_MY_PREFIX = "我已捐献";
export const DONATION_MONEY_PREFIX = "捐献元宝";
export const DONATION_MY_RANK_PREFIX = "我的排名：";
export const DONATION_NAME_COLOR = 0xeee104;
export const DONATION_PLACEHOLDER_COUNT = 6;
export const DONATION_DEFAULT_MIN = 10;

// 单行赋值派生 (旧 ItemRender.
// dataChanged 两分支 + 残留分支)
function itemAssign(row, index, kind) {
  const base = {
    kind, index,
    actorid: row?.actorid ?? null,
    value: row?.value ?? null,
    name: row?.name ?? null,
    idx: row?.idx ?? null,
    reward: row?.reward ?? null,
    content: row?.content ?? null,
    branch: "stale", // rank|desc|stale
    rankImgSource: null,
    nameText: null, nameRich: null,
    nameSegments: null,
    moneyVisible: null, moneyText: null,
    placeholder: !!row?.placeholder,
    sourceFieldMissing: 0,
  };
  if (!row || typeof row !== "object")
    return base;
  if (row.actorid) {
    const rich = `|C:0xeee104&T:${row.name}|`;
    const seg = ruleRichSegments(rich);
    return { ...base, branch: "rank",
      rankImgSource: `jxpm_${row.idx}`,
      sourceFieldMissing:
        row.idx == null ? 1 : 0,
      nameText: seg.text, nameRich: rich,
      nameSegments: seg.segments,
      moneyVisible: true,
      moneyText:
        `${DONATION_MONEY_PREFIX}:${row.value}` };
  }
  if (row.content) {
    const seg = ruleRichSegments(row.content);
    return { ...base, branch: "desc",
      rankImgSource: `jxpm_${row.reward}`,
      sourceFieldMissing:
        row.reward == null ? 1 : 0,
      nameText: seg.text,
      nameRich: row.content,
      nameSegments: seg.segments,
      moneyVisible: false,
      moneyText: null };
  }
  return base;
}

// tables: ConfigTables 形
// (donationRankConf(actId)/
// donationConfMissing); activity:
// ActivityStore 形
// (getActivityInfo(20)); info 直给
// 优先于 activity (合成样本);
// actInfoArrived 缺省按 info 有无
// (旧 getActInfo 由 post 25_3/4/5
// 触发, info 缺失时仍拼占位榜);
// tabIndex=_curIndex 残留值;
// donateOpen/curInputNum 捐献窗
// 状态 (open 后默认 false/残留值);
// prevMinNum 配置缺失时保留旧值。
export function donationRankSkinData({
  tables = null, activity = null,
  info = undefined, actInfoArrived = null,
  tabIndex = 0, donateOpen = false,
  curInputNum = 0,
  prevMinNum = DONATION_DEFAULT_MIN,
} = {}) {
  const actData = info !== undefined
    ? info
    : activity?.getActivityInfo?.(
        DONATION_ACT_ID) ?? null;
  const actInfo = actData?.info ?? null;
  const arrived = actInfoArrived
    ?? !!actData;
  const conf = tables?.donationRankConf?.(
    DONATION_ACT_ID) ?? null;
  const confMissing = tables
    ? (tables.donationConfMissing?.(
        DONATION_ACT_ID) ?? !conf)
    : true;
  // getActInfo 内才更新 minNum/拼表;
  // 未到达保旧值且列表未赋值
  const minNum = arrived && conf
    ? (conf.minValue ?? undefined)
    : prevMinNum;
  const minFieldMissing =
    arrived && conf && conf.minValue == null
      ? 1 : 0;
  const descRows = arrived && conf
    && Array.isArray(conf.rewards)
    ? conf.rewards : [];
  const descItems = descRows.map(
    (r, i) => itemAssign(r, i, "donationItem"));
  let rankRows = [];
  let placeholderCount = 0;
  if (arrived) {
    const item = actInfo?.item;
    if (Array.isArray(item))
      rankRows = [...item];
    else if (item && typeof item === "object")
      rankRows = Object.values(item);
    if (rankRows.length === 0) {
      placeholderCount =
        DONATION_PLACEHOLDER_COUNT;
      rankRows = Array.from(
        { length: placeholderCount },
        (_, n) => ({ actorid: 123, value: 0,
          name: DONATION_EMPTY_NAME,
          idx: n + 1, placeholder: true }));
    }
  }
  const rankItems = rankRows.map(
    (r, i) => itemAssign(r, i, "donationItem"));
  const tabValid = tabIndex === 0
    || tabIndex === 1;
  const items = !arrived || !tabValid ? []
    : tabIndex === 0 ? descItems : rankItems;
  const tabs = DONATION_TABS.map(
    (name, i) => ({ kind: "donationTab",
      index: i, name,
      selected: i === tabIndex }));
  const titleRich = DONATION_TITLE_RICH;
  const titleSeg = ruleRichSegments(titleRich);
  const descRich = arrived
    ? DONATION_DESC_RICH.replace(
        "%s", String(minNum))
    : null;
  const descSeg = descRich
    ? ruleRichSegments(descRich) : null;
  let myDonationText = null;
  let myDonationRich = null;
  let myRankText = null;
  let myRankRich = null;
  let myFieldMissing = 0;
  if (actInfo) {
    if (actInfo.myDonaTion == null)
      myFieldMissing++;
    myDonationRich =
      `${DONATION_MY_PREFIX}:`
      + `|C:0x28ee01&T:${actInfo.myDonaTion}|`;
    myDonationText =
      ruleRichSegments(myDonationRich).text;
    const ranked = actInfo.myRanking > 0;
    myRankRich = DONATION_MY_RANK_PREFIX
      + (ranked ? String(actInfo.myRanking)
        : `|C:0xe50000&T:${DONATION_NOT_RANKED}|`);
    myRankText =
      ruleRichSegments(myRankRich).text;
  }
  const staleItems = [...descItems, ...rankItems]
    .filter((i) => i.branch === "stale").length;
  const sourceFieldMissing =
    [...descItems, ...rankItems]
      .reduce((n, i) =>
        n + i.sourceFieldMissing, 0);
  const stateMissing = arrived ? 0 : 1;
  const infoMissing = arrived && !actInfo ? 1 : 0;
  const canDonate = curInputNum !== 0
    && curInputNum >= minNum;
  const unassigned = stateMissing
    + infoMissing
    + (confMissing ? 1 : 0)
    + minFieldMissing + myFieldMissing
    + staleItems + sourceFieldMissing
    + (tabValid ? 0 : 1)
    + (myDonationText == null ? 1 : 0)
    + (myRankText == null ? 1 : 0)
    + (descRich == null ? 1 : 0);
  return {
    actID: DONATION_ACT_ID,
    operate: DONATION_OPERATE,
    title: DONATION_TITLE,
    titleText: titleSeg.text,
    titleRich, titleSegments: titleSeg.segments,
    tabIndex, tabValid, tabs,
    loaded: arrived,
    hasInfo: !!actInfo,
    stateMissing, infoMissing,
    confMissing: confMissing ? 1 : 0,
    confName: conf?.name ?? null,
    ruleID: conf?.ruleID ?? null,
    minNum: minNum ?? null,
    minFieldMissing,
    descText: descSeg?.text ?? null,
    descRich,
    descSegments: descSeg?.segments ?? null,
    descItems, rankItems, items,
    placeholderCount,
    myDonaTion: actInfo?.myDonaTion ?? null,
    myRanking: actInfo?.myRanking ?? null,
    myDonationText, myDonationRich,
    myRankText, myRankRich,
    myFieldMissing,
    donateOpen: !!donateOpen,
    curInputNum,
    inputText: String(curInputNum),
    canDonate,
    staleItems, sourceFieldMissing,
    unassigned,
  };
}

// tabList (TradeLineTabSkin) +
// itemList (DonationRankItemSkin)
// 按 id 区分 (皮肤 EXML 已内定
// itemRendererSkinName)
export function donationRankListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List") return null;
    const id = info.attrs?.id ?? info.attrs?.name;
    if (id === "tabList")
      return (data?.tabs ?? []).map(
        (d) => ({ data: d }));
    if (id === "itemList")
      return (data?.items ?? []).map(
        (d) => ({ data: d }));
    return null;
  };
}

export function donationRankSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改
// label/visible/image 并加
// runtimeData 标注), 最后按父链
// 重算 effectiveVisible。
export function applyDonationRankSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    tabItems: 0, itemItems: 0,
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
      ...(item.runtimeData ?? {}),
      source };
  };

  for (const id of ["dragDropUI", "tabList",
      "titleLab", "itemList", "myDonation",
      "myRank", "donationBtn", "donaTionGrp"])
    need(id);
  // 标题 dragDropUI.setTitle(txt86):
  // 帧皮肤 txt_name 存在才赋值
  const frame = byId("dragDropUI");
  const txtName = childOf(frame, "txt_name");
  if (frame && !txtName)
    stats.hostMissing.push("dragDropUI/txt_name");
  setLabel(txtName, data.title);
  setLabel(byId("titleLab"), data.titleText,
    { richText: data.titleRich,
      segments: data.titleSegments });
  setLabel(byId("myDonation"),
    data.myDonationText,
    { richText: data.myDonationRich,
      myDonaTion: data.myDonaTion });
  setLabel(byId("myRank"), data.myRankText,
    { richText: data.myRankRich,
      myRanking: data.myRanking });
  const grp = byId("donaTionGrp");
  setVisible(grp, data.donateOpen,
    { curInputNum: data.curInputNum,
      canDonate: data.canDonate,
      minNum: data.minNum });
  if (grp) {
    for (const id of ["doanaTionDescLab",
        "inputNum", "sureBtn", "closeBtn",
        "lessBtn", "addBtn", "btn_close",
        "jianYiBai", "addYiBai"])
      if (!childOf(grp, id))
        stats.hostMissing.push(`donaTionGrp/${id}`);
    setLabel(childOf(grp, "doanaTionDescLab"),
      data.descText,
      { richText: data.descRich,
        segments: data.descSegments,
        minNum: data.minNum });
    setLabel(childOf(grp, "inputNum"),
      data.inputText,
      { curInputNum: data.curInputNum,
        canDonate: data.canDonate });
  }

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    const d = r.data;
    if (d.kind === "donationTab") {
      stats.tabItems++;
      setVisible(r, true,
        { selected: d.selected,
          index: d.index });
      setLabel(childOf(r, "label"), d.name,
        { textColor: d.selected
            ? 0xe5ddcf : 0xf0c896 });
      const selBg = list.items.find(
        (i) => i.path.startsWith(`${r.path}@`)
          && i.image?.source === "tab_01_1")
        ?? null;
      if (selBg) setVisible(selBg, d.selected);
    } else if (d.kind === "donationItem") {
      stats.itemItems++;
      setVisible(r, true,
        { index: d.index, branch: d.branch,
          placeholder: d.placeholder,
          actorid: d.actorid, idx: d.idx,
          reward: d.reward });
      if (d.branch !== "stale") {
        setImage(childOf(r, "rankImg"),
          d.rankImgSource);
        setLabel(childOf(r, "nameLab"),
          d.nameText,
          { richText: d.nameRich,
            segments: d.nameSegments });
        setVisible(childOf(r, "moneyLab"),
          d.moneyVisible);
        setLabel(childOf(r, "moneyLab"),
          d.moneyText);
      }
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
