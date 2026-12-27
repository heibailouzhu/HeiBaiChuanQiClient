// 私人交易面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第四十步,
// 系统面板): 把 PrivateDealsStore
// (sys13 邀请/双方 5 格/货币/锁定) +
// StdItems/NumericalIcon/taxconfig
// 配置按旧 view 赋值规则喂给
// PrivateDealsWinSkin (主窗) 与
// IsAgreeTransPanel (邀请同意窗)
// 绘制清单。选它因剩余面板里最小:
// drop 旧无面板皮肤、pk_kuafu 只有
// KuanFuView 加载屏、activity 多
// 系统多皮肤; 本面板仅两张皮肤。
// 规则核旧 main.min.js 原文件
// PrivateDealsWin (open/agreeTrade/
// updateMyData/updateOtherData/
// changeMoney/changeOtherMoney/
// changeLock/getPlayerRoleInfo/
// setMyMoneyCount/setOtherMoneyCount/
// onFocusIn/onFocusOut) /
// IsAgreeTransView.open / ItemBase.
// dataChanged / moneyPanel.setData/
// setCount / RuleTipsButton.ruleDesc /
// CommonUtils.zhuanhuan /
// ClwSVR.getMoneyColor / CrmPU 语言串:
// - 主窗 open: trading 隐、myLock 显、
//   双方 5 格 data=null、货币面板
//   setData(元宝4/金币1,false) 后
//   setOther/MyMoneyCount(0,0)、
//   wing/goldInput.text="" (皮肤默认
//   "0" 被覆盖)、myName=自己
//   「名  N转M级」(两空格, 无自己
//   信息时 ""), other/myIsLock 隐、
//   otherLockBtn.touchEnabled=false、
//   myLock.touchEnabled=true、
//   ruleTips.ruleDesc=taxconfig.rule2
//   (taxconfig 缺失旧解引用抛错中断
//   open 后续, 本层计数不冒充)。
//   playerName 三态: 有 otherInfo
//   (13/3 开窗/agreeTrade) 赋
//   「名 N转M级」(一名后一空格);
//   无 otherInfo 但 open 参数真值
//   (sendName 发起) 赋 Common_44
//   「交易请求已发出，请等待对方
//   同意」; 无参数赋 Common_215
//   「请点击右侧按钮选择交易对象」。
//   标题 title「私人交易」皮肤静态
//   值旧代码不赋值。search 组旧不
//   赋值只挂点击。closeBtn label ""
//   皮肤静态。
// - 状态派生 (无状态层按 Store 现状
//   呈现新开窗+已到达推送): isDeals
//   才呈现格子/货币/锁定, 否则按
//   open 重置态 (空格/货币 0/未锁),
//   Store 残留格子货币计数显形
//   (旧关窗不清格、重开才清)。
//   myLock/trading 显隐旧由点击锁定
//   本地切换 (不等 13/8), 本层按
//   isLock 派生: 已锁 myLock 隐+
//   trading 显+myLock.touchEnabled
//   =false+myIsLock 显; 点击后
//   13/8 未到窗口期不可见标注。
//   changeLock 只置真不复位:
//   isOtherLock 真时 otherLockBtn.
//   label=Common_45「已锁定」+
//   otherIsLock 显, 假时 label 不动
//   (皮肤「未锁定」; 重开窗 label
//   也不复位, 上一局已锁定残留
//   怪癖无状态不可见标注)。
// - 格子 ItemBase.dataChanged: 空格
//   itemBg=quality_0/itemIcon=""/
//   itemCount=""/bestEquip/starLabel/
//   imgNuBg 隐 (star 文案不动)。
//   有物品: starLabel.visible=wStar>0
//   且 text="+"+wStar (隐藏也赋),
//   bestEquip.visible=topLine 非空
//   且非 undefined; StdItems 有行
//   才赋 itemBg=quality_<showQuality>
//   /itemIcon=icon/itemCount=
//   btCount>1?overLength(btCount):""
//   /imgNuBg.source=iseffect?
//   "yan_"+iseffect:"" 且 visible=
//   !!iseffect; 缺行时 bg/icon/count
//   保持皮肤默认 (quality_1/11000/
//   "30") 不赋值计数显形。itemEff
//   MovieClip 特效不在皮肤树计数
//   未赋值。wItemId 假值的格旧
//   updateMy/OtherData 守卫不赋值
//   (保留上一件视觉), 本层按空格
//   呈现并计数。compareImg 旧
//   dataChanged 不碰恒隐。
// - 货币 moneyPanel: setData(type,
//   false) 查 NumericalIcon[type],
//   有行且 1<=type<5 时 icon.source=
//   iconArr[row.id-1] (iconArr=
//   [icon_jinbi,icon_bangding,
//   icon_yinliang,icon_yuanbao],
//   用行 id 不是 type 照录), 缺行
//   icon 保持皮肤默认 icon_jinbi
//   (元宝格也显金币图怪癖) 计数。
//   setCount 富文本「|C:<色>&T:
//   <zhuanhuan(num)>|」: open 初值
//   色恒 0xe5ddcf, 13/6·13/7 到达
//   后色=getMoneyColor(num) 分档
//   (0-500 e5ddcf/501-2000 28ee01/
//   2001-5000 0066ff/5001-20000
//   ff1ac2/20001-99999 ff7700/
//   其余含负数 e50000)。zhuanhuan
//   千分位逗号 (只处理首个数字串)。
//   wing=元宝 (qatYuanbao=4)、
//   gold=金币 (qatMoney=1) 照录
//   命名。输入框聚焦旧清对应
//   moneyPanel count、失焦钳余额
//   发 13/4 后清输入与 count (等
//   13/6 回填), 属交互层不复刻;
//   本层输入框恒 "" 同 open 态。
// - 同意窗 IsAgreeTransView.open:
//   dragDropUI.setTitle(System44
//   「邀请交易」), 取邀请表第一条
//   并删之 (本层只读不删, 取首条
//   呈现), tradingLab=InitiateName
//   +Common_46「邀请与您交易，
//   是否同意」; 无邀请或名假值时
//   tradingLab 不赋值保持皮肤 ""
//   计数。sureBtn「确 定」/closeBtn
//   「取 消」皮肤 label 静态旧不改。
// 副作用不复刻 (交互层): open 带
// sendName 发 13/1、search 开好友
// 列表、锁定发 13/5、交易发 13/7、
// 关窗回发 13/6、拖拽格子发 13/3、
// 同意/拒绝发 13/2、ruleTips 点击
// 开 RuleView。覆盖层只读不发包。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { resolveSource } from "./exml.mjs";
import { mailCountText }
  from "./mail_skin_data.mjs";
import { TRADE_SLOTS, TRADE_MONEY_GOLD,
         TRADE_MONEY_YUANBAO }
  from "./private_deals.mjs";

export const PRIVATE_DEALS_TEXT = {
  title: "私人交易", // 皮肤静态, 旧不赋值
  agreeTitle: "邀请交易", // language_System44
  waiting: "交易请求已发出，请等待对方同意",
  // language_Common_44
  choose: "请点击右侧按钮选择交易对象",
  // language_Common_215
  locked: "已锁定", // language_Common_45
  unlocked: "未锁定", // 皮肤 label 静态
  inviteSuffix: "邀请与您交易，是否同意",
  // language_Common_46
  circle: "转", // language_Common_0
  level: "级", // language_Common_1
};
export const PRIVATE_DEALS_MONEY_ICONS = [
  "icon_jinbi", "icon_bangding",
  "icon_yinliang", "icon_yuanbao",
]; // moneyPanel.iconArr, 按 NumericalIcon 行 id-1 取

// CommonUtils.zhuanhuan: 首个数字串千分位
export function dealsZhuanhuan(num) {
  return String(num).replace(/\d+/,
    (t) => t.replace(/(\d)(?=(\d{3})+$)/g, "$1,"));
}
// ClwSVR.getMoneyColor 分档 (负数落红档照录)
export function dealsMoneyColor(num) {
  const i = +num;
  return i >= 0 && i <= 500 ? "0xe5ddcf"
    : i > 500 && i <= 2000 ? "0x28ee01"
    : i > 2000 && i <= 5000 ? "0x0066ff"
    : i > 5000 && i <= 20000 ? "0xff1ac2"
    : i > 20000 && i <= 99999 ? "0xff7700"
    : "0xe50000";
}

const emptySlot = (side, pos) => ({
  side, pos, empty: true, wItemId: null,
  btCount: null, bgSource: "quality_0",
  iconSource: "", countText: "",
  bestVisible: false, starVisible: false,
  starText: null, imgNuSource: null,
  imgNuVisible: false, missingConf: false,
  zeroItemId: false, itemEff: false,
});

// 单格赋值派生 (旧 ItemBase.dataChanged
// userItem 分支; 缺配置行 bg/icon/count
// 不赋值保持皮肤默认, 以 null 显形)。
function slotFor(side, pos, item, tables) {
  if (!item) return emptySlot(side, pos);
  if (!item.wItemId)
    return { ...emptySlot(side, pos),
      wItemId: item.wItemId ?? null,
      btCount: item.btCount ?? null,
      zeroItemId: true };
  const conf = tables?.itemView(item.wItemId)
    ?? null;
  const base = {
    side, pos, empty: false,
    wItemId: item.wItemId,
    btCount: item.btCount ?? 0,
    // 旧 ""!=topLine && void0!=topLine (松比较)
    bestVisible: item.topLine != ""
      && item.topLine != null,
    starVisible: (item.wStar ?? 0) > 0,
    starText: `+${item.wStar ?? 0}`,
    missingConf: !conf,
    zeroItemId: false,
    itemEff: !!conf?.itemEff,
  };
  if (!conf)
    return { ...base, bgSource: null,
      iconSource: null, countText: null,
      imgNuSource: null, imgNuVisible: false };
  return { ...base,
    bgSource: `quality_${conf.quality ?? 0}`,
    iconSource: conf.icon != null
      ? String(conf.icon) : "",
    countText: (item.btCount ?? 0) > 1
      ? mailCountText(item.btCount) : "",
    imgNuSource: conf.iseffect
      ? `yan_${conf.iseffect}` : "",
    imgNuVisible: !!conf.iseffect };
}

// 单货币面板派生 (旧 moneyPanel.setData
// + setCount; 缺 NumericalIcon 行 icon
// 不赋值保持皮肤默认 icon_jinbi)。
function moneyFor(id, type, num, tables,
                  arrived) {
  const row = tables?.numericalIcon(type)
    ?? null;
  const iconSource = row && type >= 1
      && type < 5
    ? PRIVATE_DEALS_MONEY_ICONS[row.id - 1]
      ?? null
    : null;
  const color = arrived
    ? dealsMoneyColor(num) : "0xe5ddcf";
  const text = dealsZhuanhuan(num);
  return { id, type, num, iconSource,
    missingConf: !row,
    countText: text, countColor: color,
    richText: `|C:${color}&T:${text}|` };
}

// store: PrivateDealsStore 形; tables:
// ConfigTables 形 (itemView/numericalIcon/
// taxConfig)。view="win" 主窗 / "agree"
// 同意窗。selfInfo={name,circle,level}
// 自己信息 (旧 getPlayerRoleInfo, 缺省
// myName="")。sendName 为 open 发起参数
// (真值且未交易时 playerName 等待文案)。
export function privateDealsSkinData({
  store = null, tables = null, view = "win",
  selfInfo = null, sendName = "",
} = {}) {
  const isDeals = !!store?.isDeals;
  const otherInfo = isDeals
    ? store?.otherInfo ?? null : null;
  const slotsFor = (items, side) =>
    Array.from({ length: TRADE_SLOTS },
      (_, pos) => slotFor(side, pos,
        isDeals ? items?.[pos] ?? null : null,
        tables));
  const mySlots = slotsFor(store?.myItems, "my");
  const otherSlots =
    slotsFor(store?.otherItems, "other");
  const allSlots = [...mySlots, ...otherSlots];
  const moneyOf = (m, type) =>
    isDeals ? m?.[type] ?? 0 : 0;
  const money = [
    moneyFor("otherWing", TRADE_MONEY_YUANBAO,
      moneyOf(store?.otherMoney,
        TRADE_MONEY_YUANBAO), tables, isDeals),
    moneyFor("otherGold", TRADE_MONEY_GOLD,
      moneyOf(store?.otherMoney,
        TRADE_MONEY_GOLD), tables, isDeals),
    moneyFor("myWing", TRADE_MONEY_YUANBAO,
      moneyOf(store?.myMoney,
        TRADE_MONEY_YUANBAO), tables, isDeals),
    moneyFor("myGold", TRADE_MONEY_GOLD,
      moneyOf(store?.myMoney,
        TRADE_MONEY_GOLD), tables, isDeals),
  ];
  const isLock = isDeals && !!store?.isLock;
  const isOtherLock =
    isDeals && !!store?.isOtherLock;
  const tax = tables?.taxConfig() ?? null;
  const firstInvite = store
    ? [...store.invites.values()][0] ?? null
    : null;
  const staleSlots = !isDeals && store
    ? [...(store.myItems ?? []),
       ...(store.otherItems ?? [])]
        .filter(Boolean).length : 0;
  const staleMoney = !isDeals && store
    ? [store.myMoney, store.otherMoney]
        .some((m) => m
          && (m[TRADE_MONEY_GOLD]
            || m[TRADE_MONEY_YUANBAO])) : false;
  const unassigned =
    allSlots.filter((s) => s.missingConf
      || s.zeroItemId || s.itemEff).length
    + money.filter((m) => m.missingConf).length
    + (tax?.rule2 == null ? 1 : 0)
    + (view === "agree"
      && !firstInvite?.InitiateName ? 1 : 0);
  return {
    view, loaded: !!store?.loaded, isDeals,
    title: PRIVATE_DEALS_TEXT.title,
    playerNameText: otherInfo?.playerName
      ? `${otherInfo.playerName} `
        + `${otherInfo.playerZsLevel}`
        + PRIVATE_DEALS_TEXT.circle
        + `${otherInfo.playerLevel}`
        + PRIVATE_DEALS_TEXT.level
      : sendName ? PRIVATE_DEALS_TEXT.waiting
      : PRIVATE_DEALS_TEXT.choose,
    myNameText: selfInfo?.name
      ? `${selfInfo.name}  `
        + `${selfInfo.circle ?? 0}`
        + PRIVATE_DEALS_TEXT.circle
        + `${selfInfo.level ?? 0}`
        + PRIVATE_DEALS_TEXT.level
      : "",
    selfMissing: !selfInfo?.name,
    mySlots, otherSlots, money,
    isLock, isOtherLock,
    myLockVisible: !isLock,
    tradingVisible: isLock,
    myLockTouchEnabled: !isLock,
    otherLockLabel: isOtherLock
      ? PRIVATE_DEALS_TEXT.locked
      : PRIVATE_DEALS_TEXT.unlocked,
    ruleDesc: tax?.rule2 ?? null,
    inviteCount: store?.invites.size ?? 0,
    agreeTitle: PRIVATE_DEALS_TEXT.agreeTitle,
    tradingLabText: firstInvite?.InitiateName
      ? firstInvite.InitiateName
        + PRIVATE_DEALS_TEXT.inviteSuffix
      : null,
    staleSlots, staleMoney: !!staleMoney,
    missingConf:
      allSlots.filter((s) => s.missingConf)
        .length
      + money.filter((m) => m.missingConf)
        .length,
    unassigned,
  };
}

// 主窗/同意窗均无 List, 恒返回 null
// (同 boss 无列表宿主口径保留签名)。
export function privateDealsListItemsFor() {
  return () => null;
}

export function privateDealsSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改 label/
// image/visible 并加 runtimeData 标注),
// 最后按父链重算 effectiveVisible。
export function applyPrivateDealsSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    myItems: 0, otherItems: 0, moneyPanels: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    missingConf: data.missingConf ?? 0,
    staleSlots: data.staleSlots ?? 0,
    loaded: data.loaded, view: data.view,
    isDeals: data.isDeals,
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => list.items.find(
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
  const setButton = (item, label) => {
    if (!item || label == null) return;
    setLabel(childOf(item, "labelDisplay"),
      label);
    if (item.button)
      item.button = { ...item.button, label };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      label };
  };

  if (data.view === "agree") {
    for (const id of ["dragDropUI",
        "tradingLab", "sureBtn", "closeBtn"])
      if (!byId(id)) stats.hostMissing.push(id);
    const frame = byId("dragDropUI");
    if (frame) {
      frame.runtimeData = {
        ...(frame.runtimeData ?? {}),
        title: data.agreeTitle };
      const txtName = childOf(frame, "txt_name");
      if (!txtName)
        stats.hostMissing.push(
          "dragDropUI/txt_name");
      else setLabel(txtName, data.agreeTitle);
    }
    // 无邀请名旧不赋值, 保持皮肤 ""
    if (data.tradingLabText != null)
      setLabel(byId("tradingLab"),
        data.tradingLabText);
    // sureBtn/closeBtn label 皮肤静态,
    // 传播 labelDisplay 同 eui Button
    for (const id of ["sureBtn", "closeBtn"]) {
      const btn = byId(id);
      if (btn?.button?.label != null)
        setButton(btn, btn.button.label);
    }
  } else {
    const hosts = ["title", "playerName",
      "myName", "otherLockBtn", "otherIsLock",
      "myIsLock", "myLock", "trading",
      "wingInput", "goldInput", "ruleTips",
      "search", "closeBtn",
      ...data.mySlots.map((s) => `myItem${s.pos}`),
      ...data.otherSlots.map(
        (s) => `otherItem${s.pos}`),
      ...data.money.map((m) => m.id)];
    for (const id of hosts)
      if (!byId(id)) stats.hostMissing.push(id);
    setLabel(byId("playerName"),
      data.playerNameText);
    setLabel(byId("myName"), data.myNameText);
    setVisible(byId("otherIsLock"),
      data.isOtherLock);
    setVisible(byId("myIsLock"), data.isLock);
    setButton(byId("otherLockBtn"),
      data.otherLockLabel);
    const otherLockBtn = byId("otherLockBtn");
    if (otherLockBtn) otherLockBtn.runtimeData = {
      ...(otherLockBtn.runtimeData ?? {}),
      touchEnabled: false };
    setVisible(byId("myLock"),
      data.myLockVisible);
    setVisible(byId("trading"),
      data.tradingVisible);
    const myLock = byId("myLock");
    if (myLock) myLock.runtimeData = {
      ...(myLock.runtimeData ?? {}),
      touchEnabled: data.myLockTouchEnabled };
    // myLock/trading label 皮肤静态传播
    for (const id of ["myLock", "trading"]) {
      const btn = byId(id);
      if (btn?.button?.label != null)
        setButton(btn, btn.button.label);
    }
    setLabel(byId("wingInput"), "");
    setLabel(byId("goldInput"), "");
    const ruleTips = byId("ruleTips");
    if (ruleTips) ruleTips.runtimeData = {
      ...(ruleTips.runtimeData ?? {}),
      ruleDesc: data.ruleDesc };
    for (const slot of [...data.mySlots,
        ...data.otherSlots]) {
      const host = byId(
        `${slot.side}Item${slot.pos}`);
      if (!host) continue;
      if (!slot.empty) {
        if (slot.side === "my")
          stats.myItems++;
        else stats.otherItems++;
      }
      host.runtimeData = {
        ...(host.runtimeData ?? {}),
        slot: { wItemId: slot.wItemId,
          btCount: slot.btCount,
          empty: slot.empty,
          missingConf: slot.missingConf,
          zeroItemId: slot.zeroItemId } };
      setImage(childOf(host, "itemBg"),
        slot.bgSource);
      setImage(childOf(host, "itemIcon"),
        slot.iconSource);
      setLabel(childOf(host, "itemCount"),
        slot.countText);
      setVisible(childOf(host, "bestEquip"),
        slot.bestVisible);
      const star = childOf(host, "starLabel");
      if (slot.starText != null)
        setLabel(star, slot.starText);
      setVisible(star, slot.starVisible);
      setImage(childOf(host, "imgNuBg"),
        slot.imgNuSource);
      setVisible(childOf(host, "imgNuBg"),
        slot.imgNuVisible);
      // compareImg 旧不碰恒隐
      setVisible(childOf(host, "compareImg"),
        false);
    }
    for (const m of data.money) {
      const host = byId(m.id);
      if (!host) continue;
      stats.moneyPanels++;
      host.runtimeData = {
        ...(host.runtimeData ?? {}),
        moneyType: m.type, num: m.num,
        missingConf: m.missingConf };
      setImage(childOf(host, "icon"),
        m.iconSource);
      setLabel(childOf(host, "count"),
        m.countText,
        { richText: m.richText,
          textColor: m.countColor });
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
