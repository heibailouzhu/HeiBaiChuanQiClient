// 4366 福利窗 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第四十三步,
// 系统面板): 把 Platform4366Store
// gift4366 (sys32/1) + Platform4366-
// Config/Login4366Config 按旧 view
// 赋值规则喂给 FuLi4366WinSkin
// (1027x690) 绘制清单。候选五面板
// 中最小完整窗: forge 多子视图、
// global 无单一皮肤、trade_line
// 四子视图、fuben 主皮肤 6994B/36
// id, 本窗皮肤 4262B 约十赋值点。
// 规则核旧 main.min.js 原文件
// FuLi4366Win (initUI/open/update-
// ActorInfo/setTabInfo/updateView/
// onTabTouch/setOpenIndex/onClick/
// mouseMove/close) / FuLi4366Mgr.
// getRedPoint / FuLi4366TabItemView·
// FuLi4366ItemView·FuLi4366GiftItem-
// View.dataChanged / ItemBase.
// dataChanged {type,id,count} 分支 /
// ZAJw.sztgR / zlkp.replace /
// hETx.qYVI / CrmPU 语言串:
// - initUI: tabBar/loginItemList/
//   phoneItemList/cardItemList 渲染器
//   类 (皮肤 itemRendererSkinName
//   内定 YYLobbyPrivilegesTabSkin/
//   YYLobbyPrivilegesGiftItemSkin/
//   FuLi4366ItemSkin), loginArr 空
//   集合先绑 loginItemList; 其余
//   列表/wxItemData/tabBar 数据源
//   initUI 不设 (皮肤默认呈现)。
// - open: _curIndex=0, 绑事件,
//   send_32_1 拉礼包 (副作用不
//   复刻, 覆盖层只读不发包);
//   post_32_1 到达 updateActorInfo:
//   giftInfo=Mgr.giftInfo 后
//   setTabInfo+setOpenIndex+
//   updateView。postRuleIconRed 只
//   重跑 setTabInfo (页签红点刷新,
//   不重跑 updateView)。
// - setTabInfo: giftInfo 真值才拼
//   页签 [{0 微信礼包 txt116},
//   isPhoneGift==0 时 {1 手机礼包
//   txt117}, isCardGift==0 时
//   {2 认证礼包 txt118},
//   isLoginGift<127 时 {3 登录礼包
//   txt119}, {4 加群福利 txt141}];
//   giftInfo 假值页签为空数组。
//   tabBar.selectedIndex=_curIndex
//   <=len-1 ? _curIndex : 0 (照录:
//   负值原样透出, 空页签时 0 越界
//   透出)。页签项 dataChanged:
//   redPoint 先隐, data.txt 真值才
//   labelDisplay.text=txt+"" 并
//   redPoint.visible=getRedPoint
//   (index) 真值; getRedPoint 只认
//   1/2/3, 0/4 返 undefined 恒隐。
//   1/2 红点须 Main.vZzwB.userInfo
//   真值 (渠道注入, 本层 userInfo
//   入参 null 时恒 0 不冒充), 公式
//   复用 fuli4366Red (含 phone-
//   Select/cardSelect 已看过页签
//   免红, setOpenIndex 打开 1/2
//   页签时置位属交互层入参);
//   3 红点须手机+认证都已领且有
//   登录行 day<=loginDayNum 未领位。
// - setOpenIndex: 取选中页签项,
//   有则 grp0-4 只显 index 对应组;
//   无选中项 (空页签/越界) 整段
//   跳过, 组显隐不动皮肤默认
//   (grp0 显其余隐) 照录计数。
// - updateView: Platform4366Config
//   真值时 reward1[0] 真值才
//   wxItemData.data=reward1[0],
//   reward2 真值才 phoneItemList
//   数据源, reward3 同 cardItem-
//   List (缺字段不动旧数据源,
//   本层无状态按未赋值计数);
//   Login4366Config for..in 行
//   loginArr.replaceAll (缺表/
//   空表都赋空列表, 与 reward
//   不对称照录)。真实 config
//   两表均为空对象 {} (渠道配置
//   已清), 真实样本三奖励列表
//   恒空/未赋值, 赋值路径靠单测
//   合成行 + check 合成样本覆盖。
//   redPoint1.visible=redPoint1.
//   visible=false (原文双写,
//   redPoint2 从不复位怪癖照录:
//   条件消失后旧红点残留, 本层
//   无状态按新算呈现并计数
//   red2Stale); giftInfo+userInfo
//   且未领手机/认证且已绑
//   (isBingPhone/isBingcard==1)
//   才显 redPoint1/2。
// - 物品项 (phone/card FuLi4366-
//   ItemView): ItemData.data=data
//   (ItemBase 赋值见下), sztgR
//   (type,id) 真值才 itemName.text
//   =名+"" (type0 StdItems[id].name,
//   其余 NumericalIcon[type].name
//   忽略 id; 缺行不动皮肤
//   「道具名称」计数)。
// - ItemBase {type,id,count} 分支:
//   bestEquip/starLabel/imgNuBg
//   先恒隐; type==0 (松比较) 查
//   StdItems[id] 有行才 itemBg=
//   quality_<showQuality>/itemIcon
//   =icon+""/itemCount=count>1?
//   overLength(count):""/imgNuBg
//   =iseffect?yan_<iseffect>:""
//   且可见随 iseffect, itemEff
//   特效 MovieClip 不在皮肤树
//   计数; type!=0 sztgR(type)
//   有行才 itemBg=quality_0/
//   itemIcon=图标+""/itemCount
//   同上 (imgNuBg 源不动只隐);
//   缺行 bg/icon/count 全不动
//   皮肤默认计数。compareImg
//   旧不碰恒隐。
// - 登录项 (FuLi4366GiftItemView):
//   receiveBtn.enabled=true,
//   receiveImg/redPoint 先隐,
//   curDay 富文本 txt127
//   「|C:0xDCB789&T:累计登录第|
//   |C:0x1EC605&T:%s||C:0xDCB789
//   &T:天领取」%s 顺序替换 day
//   后 qYVI 解析 (复用 ruleRich-
//   Segments), rewards 数据源=
//   data.reward (ItemBase 项);
//   giftInfo 真值时: 手机或认证
//   未领或 loginDayNum<day ->
//   receiveBtn.currentState=
//   "disabled" 且可见; 否则
//   isLoginGift 第 day 位已领 ->
//   receiveImg 显/按钮隐, 未领
//   -> 按钮显 state="" + redPoint
//   显。giftInfo 假值按钮状态
//   不动 (本层 loginItems 只在
//   gift 到达后填充, 同旧
//   updateView 时序)。
// - onClick/mouseMove/close 属
//   交互层不复刻: wxBuyBtn 激活码
//   send_26_63、phone/cardBuyBtn
//   send_32_3/4 或 window.Bind-
//   PhoneFunction/ActorInfo-
//   Function 渠道注入、addGroupBtn
//   复制 QQ 群号 (硬编码串不入
//   仓)、giftTips 悬停 reward4[0]
//   物品 Tips、登录项点击
//   send_32_2(day)。渠道外链/
//   注入函数只透出不调用。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { resolveSource } from "./exml.mjs";
import { fuli4366Red, valueAtBit }
  from "./platform4366.mjs";
import { mailCountText }
  from "./mail_skin_data.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

export const FULI4366_TAB_TEXT = {
  0: "微信礼包", // txt116
  1: "手机礼包", // txt117
  2: "认证礼包", // txt118
  3: "登录礼包", // txt119
  4: "加群福利", // txt141
};
// language_Omission_txt127
export const FULI4366_DAY_RICH =
  "|C:0xDCB789&T:累计登录第|"
  + "|C:0x1EC605&T:%s|"
  + "|C:0xDCB789&T:天领取";

// 单奖励行赋值派生 (旧 ItemBase.
// dataChanged {type,id,count} 分支
// + FuLi4366ItemView itemName)。
// row 假值/缺配置行字段 null 显形
// 不赋值。withName: phone/card 项
// 才有 itemName, wx/登录 rewards
// 无名标签。
function rewardAssign(row, tables,
    { withName = false } = {}) {
  const base = {
    type: row?.type ?? null,
    id: row?.id ?? null,
    count: row?.count ?? null,
    bgSource: null, iconSource: null,
    countText: null,
    imgNuSource: null, imgNuVisible: false,
    bestVisible: false, starVisible: false,
    itemName: null, missingConf: false,
    itemEff: false,
  };
  if (!row || typeof row !== "object")
    return { ...base, missingConf: true };
  const countText = row.count > 1
    ? mailCountText(row.count) : "";
  if (withName) {
    const ni = tables?.costNameIcon(
      row.type, row.id) ?? null;
    // sztgR 真值才赋名; 缺行不动默认
    if (ni && ni.name != null)
      base.itemName = ni.name + "";
    else base.missingConf = true;
  }
  if (row.type == 0) { // 旧松比较
    const conf = tables?.itemView(row.id)
      ?? null;
    if (!conf)
      return { ...base, missingConf: true };
    return { ...base,
      bgSource: `quality_${conf.quality ?? 0}`,
      iconSource: conf.icon != null
        ? String(conf.icon) : "",
      countText,
      imgNuSource: conf.iseffect
        ? `yan_${conf.iseffect}` : "",
      imgNuVisible: !!conf.iseffect,
      itemEff: !!conf.itemEff };
  }
  const ni = tables?.costNameIcon(
    row.type, row.id) ?? null;
  if (!ni || ni.icon == null)
    return { ...base, missingConf: true };
  return { ...base,
    bgSource: "quality_0",
    iconSource: String(ni.icon),
    countText };
}

// store: Platform4366Store 形
// (gift4366); gift 直给优先于
// store。tables: ConfigTables 形
// (platform4366Rewards/login4366-
// Rows/itemView/costNameIcon)。
// curIndex 页签位置 (旧 open 置 0,
// onTabTouch 改); userInfo 渠道
// 注入 {isBingPhone,isBingcard}
// (null=未注入红点恒 0 计数);
// phoneSelect/cardSelect 已看过
// 对应页签标志 (Mgr 字段)。
export function fuli4366SkinData({
  store = null, gift = null,
  tables = null, curIndex = 0,
  userInfo = null,
  phoneSelect = false, cardSelect = false,
} = {}) {
  const g = gift ?? store?.gift4366 ?? null;
  const rewards = tables
    ?.platform4366Rewards?.() ?? null;
  const loginRows = tables
    ?.login4366Rows?.() ?? null;
  const platformConfMissing =
    rewards == null ? 1 : 0;
  const loginConfMissing =
    loginRows == null ? 1 : 0;

  // setTabInfo 页签拼装
  const tabDefs = [];
  if (g) {
    tabDefs.push(0);
    if (g.isPhoneGift == 0) tabDefs.push(1);
    if (g.isCardGift == 0) tabDefs.push(2);
    if (g.isLoginGift < 127) tabDefs.push(3);
    tabDefs.push(4);
  }
  const red = fuli4366Red(g, {
    isBingPhone: userInfo?.isBingPhone ?? 0,
    isBingcard: userInfo?.isBingcard ?? 0,
    phoneSelect, cardSelect,
    loginConfig: loginRows,
  });
  // getRedPoint 1/2 须 userInfo 真值
  if (!userInfo) { red[1] = 0; red[2] = 0; }
  const tabs = tabDefs.map((index, pos) => ({
    kind: "fuliTab", pos, index,
    txt: FULI4366_TAB_TEXT[index],
    red: index >= 1 && index <= 3
      ? !!red[index] : false,
    selected: false,
  }));
  // selectedIndex 公式照录
  const selectedIndex =
    curIndex <= tabs.length - 1 ? curIndex : 0;
  const selectedTab =
    tabs[selectedIndex] ?? null;
  if (selectedTab) selectedTab.selected = true;
  // setOpenIndex: 无选中项组显隐不动
  const grpVisible = selectedTab
    ? [0, 1, 2, 3, 4].map(
        (i) => i === selectedTab.index)
    : null;

  // updateView 奖励赋值 (gift 到达后)
  const wxRow = g ? rewards?.reward1?.[0]
    ?? null : null;
  const wxItem = wxRow
    ? rewardAssign(wxRow, tables) : null;
  const phoneItems = g && rewards?.reward2
    ? rewards.reward2.map((row, index) => ({
        kind: "fuliItem", list: "phone",
        index,
        ...rewardAssign(row, tables,
          { withName: true }) }))
    : null;
  const cardItems = g && rewards?.reward3
    ? rewards.reward3.map((row, index) => ({
        kind: "fuliItem", list: "card",
        index,
        ...rewardAssign(row, tables,
          { withName: true }) }))
    : null;
  // loginArr.replaceAll: gift 到达后
  // 恒赋值 (缺表/空表空列表)
  const loginItems = g
    ? (loginRows ?? []).map((row, index) => {
        const day = row.day;
        const raw = FULI4366_DAY_RICH
          .replace("%s", day + "");
        const rich = ruleRichSegments(raw);
        const blocked = g.isPhoneGift == 0
          || g.isCardGift == 0
          || g.loginDayNum < day;
        const claimed = !blocked
          && !!valueAtBit(g.isLoginGift, day);
        return {
          kind: "fuliLogin", index, day,
          curDayRaw: raw,
          curDayText: rich.text,
          curDaySegments: rich.segments,
          rewards: (row.reward ?? []).map(
            (r, ri) => ({
              kind: "fuliReward",
              loginIndex: index, index: ri,
              ...rewardAssign(r, tables) })),
          receiveBtnVisible: !claimed,
          receiveBtnState: blocked
            ? "disabled" : "",
          receiveImgVisible: claimed,
          redVisible: !blocked && !claimed,
          blocked, claimed,
        };
      })
    : [];

  // redPoint1/2 (updateView; red2
  // 不复位怪癖: 条件假时旧值残留
  // 未知, 本层按 false 呈现计数)
  const redPoint1Visible = !!(g && userInfo
    && g.isPhoneGift == 0
    && userInfo.isBingPhone == 1);
  const redPoint2Visible = !!(g && userInfo
    && g.isCardGift == 0
    && userInfo.isBingcard == 1);
  const red2Stale = g && !redPoint2Visible
    ? 1 : 0;

  const itemMissing = [
    ...(wxItem ? [wxItem] : []),
    ...(phoneItems ?? []),
    ...(cardItems ?? []),
    ...loginItems.flatMap((x) => x.rewards),
  ].filter((x) => x.missingConf).length;
  const itemEffCount = [
    ...(wxItem ? [wxItem] : []),
    ...(phoneItems ?? []),
    ...(cardItems ?? []),
    ...loginItems.flatMap((x) => x.rewards),
  ].filter((x) => x.itemEff).length;
  const unassigned =
    (wxItem ? 0 : 1) // wxItemData 未赋值
    + (phoneItems ? 0 : 1)
    + (cardItems ? 0 : 1)
    + red2Stale
    + itemMissing + itemEffCount
    + (g && platformConfMissing ? 1 : 0)
    + (g && loginConfMissing ? 1 : 0)
    + (selectedTab ? 0 : 1); // 组显隐未赋值
  return {
    loaded: !!g,
    gift: g ? { ...g } : null,
    tabs, selectedIndex,
    selectedTabIndex:
      selectedTab?.index ?? null,
    grpVisible,
    wxItem, phoneItems, cardItems,
    loginItems,
    redPoint1Visible, redPoint2Visible,
    red2Stale,
    userInfoKnown: !!userInfo,
    platformConfMissing, loginConfMissing,
    itemMissing, itemEffCount,
    unassigned,
  };
}

// tabBar/phoneItemList/cardItemList/
// loginItemList + 登录项内 rewards
// 嵌套列表展开 (项皮肤 EXML
// itemRendererSkinName 内定, 显式
// 给防渲染器类无 skinName)。
export function fuli4366ListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag === "TabBar" && id === "tabBar")
      return (data?.tabs ?? []).map((d) => ({
        data: d,
        skinName: "YYLobbyPrivilegesTabSkin" }));
    if (info.tag !== "List") return null;
    if (id === "phoneItemList")
      return (data?.phoneItems ?? []).map(
        (d) => ({ data: d,
          skinName: "FuLi4366ItemSkin" }));
    if (id === "cardItemList")
      return (data?.cardItems ?? []).map(
        (d) => ({ data: d,
          skinName: "FuLi4366ItemSkin" }));
    if (id === "loginItemList")
      return (data?.loginItems ?? []).map(
        (d) => ({ data: d,
          skinName:
            "YYLobbyPrivilegesGiftItemSkin" }));
    if (id === "rewards") {
      const m = /item\[(\d+)\]@YYLobbyPrivilegesGiftItemSkin/
        .exec(info.path ?? "");
      if (!m) return null;
      const host = (data?.loginItems ?? [])
        [Number(m[1])];
      return (host?.rewards ?? []).map(
        (d) => ({ data: d,
          skinName: "ItemBaseSkin" }));
    }
    return null;
  };
}

export function fuli4366SkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改
// label/image/visible 并加
// runtimeData 标注), 最后按父链
// 重算 effectiveVisible。
export function applyFuli4366SkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    tabItems: 0, phoneItems: 0,
    cardItems: 0, loginItems: 0,
    rewardItems: 0,
    selectedIndex: data.selectedIndex,
    selectedTabIndex: data.selectedTabIndex,
    loaded: data.loaded,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    platformConfMissing:
      data.platformConfMissing ?? 0,
    loginConfMissing:
      data.loginConfMissing ?? 0,
    itemMissing: data.itemMissing ?? 0,
    red2Stale: data.red2Stale ?? 0,
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => !host ? null
    : list.items.find(
        (i) => i.id === id
          && (i.path.startsWith(`${host.path}@`)
            || i.path.startsWith(`${host.path}/`)))
      ?? null;
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible,
                      extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = { ...(item.runtimeData ?? {}),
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
    item.runtimeData = { ...(item.runtimeData ?? {}),
      source };
  };
  // ItemBase 子件赋值 (host 为
  // ItemBase 节点/项; assign null
  // 时整格不动皮肤默认)
  const applyItemBase = (host, assign) => {
    if (!host || !assign) return;
    setImage(childOf(host, "itemBg"),
      assign.bgSource);
    setImage(childOf(host, "itemIcon"),
      assign.iconSource);
    setLabel(childOf(host, "itemCount"),
      assign.countText);
    setImage(childOf(host, "imgNuBg"),
      assign.imgNuSource);
    setVisible(childOf(host, "imgNuBg"),
      assign.imgNuVisible);
    setVisible(childOf(host, "bestEquip"),
      assign.bestVisible);
    setVisible(childOf(host, "starLabel"),
      assign.starVisible);
    // compareImg 旧不碰恒隐
    setVisible(childOf(host, "compareImg"),
      false);
    host.runtimeData = {
      ...(host.runtimeData ?? {}),
      type: assign.type, id: assign.id,
      count: assign.count,
      missingConf: assign.missingConf };
  };

  for (const id of ["tabBar", "grp0", "grp1",
      "grp2", "grp3", "grp4", "wxItemData",
      "phoneItemList", "cardItemList",
      "loginItemList", "redPoint1",
      "redPoint2"])
    if (!byId(id)) stats.hostMissing.push(id);
  if (data.grpVisible)
    data.grpVisible.forEach((v, i) =>
      setVisible(byId(`grp${i}`), v,
        { selectedTabIndex:
          data.selectedTabIndex }));
  applyItemBase(byId("wxItemData"), data.wxItem);
  setVisible(byId("redPoint1"),
    data.redPoint1Visible);
  setVisible(byId("redPoint2"),
    data.redPoint2Visible,
    { red2Stale: data.red2Stale });

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "fuliTab") {
      stats.tabItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        index: d.index, selected: d.selected };
      setVisible(r, true,
        { selected: d.selected });
      setLabel(childOf(r, "labelDisplay"),
        d.txt);
      setVisible(childOf(r, "redPoint"), d.red);
      if (d.selected) {
        // TabBar 选中项切 down 状态:
        // 底图 YY_yq_1->YY_yq_2,
        // 字色 down 0xdcd2be
        const frame = list.items.find(
          (i) => i.path.startsWith(`${r.path}@`)
            && i.image?.source === "YY_yq_1")
          ?? null;
        if (frame) setImage(frame, "YY_yq_2");
        else stats.hostMissing.push(
          `tab[${d.pos}]/YY_yq_1`);
        const lab = childOf(r, "labelDisplay");
        if (lab?.label)
          lab.label = { ...lab.label,
            textColor: 0xdcd2be };
      }
    } else if (d.kind === "fuliItem") {
      if (d.list === "phone") stats.phoneItems++;
      else stats.cardItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        list: d.list, index: d.index };
      setVisible(r, true);
      applyItemBase(childOf(r, "ItemData"), d);
      setLabel(childOf(r, "itemName"),
        d.itemName);
    } else if (d.kind === "fuliLogin") {
      stats.loginItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        day: d.day, blocked: d.blocked,
        claimed: d.claimed };
      setVisible(r, true);
      setLabel(childOf(r, "curDay"),
        d.curDayText,
        { richText: d.curDayRaw,
          segments: d.curDaySegments });
      const btn = childOf(r, "receiveBtn");
      setVisible(btn, d.receiveBtnVisible,
        { currentState: d.receiveBtnState,
          enabled: true });
      if (btn && d.receiveBtnState
          === "disabled") {
        // disabled 状态: 内联皮肤底图
        // btn_apay2 (button.inline.
        // byState.disabled, 清单无独立
        // 节点), 字色 0xb9b9b9
        if (btn.button)
          btn.button = { ...btn.button,
            currentState: "disabled" };
        const dis = btn.button?.inline
          ?.byState?.disabled;
        if (dis?.source === "btn_apay2") {
          if (resIndex && dis.resolved)
            stats.sourceHit++;
          else if (resIndex)
            stats.sourceMissing++;
        } else stats.hostMissing.push(
          `login[${d.index}]/btn_apay2`);
        const lab = childOf(btn, "labelDisplay");
        if (lab?.label)
          lab.label = { ...lab.label,
            textColor: 0xb9b9b9 };
      }
      setVisible(childOf(r, "receiveImg"),
        d.receiveImgVisible);
      setVisible(childOf(r, "redPoint"),
        d.redVisible);
    } else if (d.kind === "fuliReward") {
      stats.rewardItems++;
      setVisible(r, true);
      applyItemBase(r, d);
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
