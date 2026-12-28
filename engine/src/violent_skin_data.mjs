// 狂暴状态面板 1:1 界面数据赋值层
// (2026-12-29, 1:1 界面重写第六十
// 一步, 系统面板): 把旧
// ViolentStateWin 赋值规则喂给
// ViolentStateWinSkin (912x646 单
// 皮肤, tabList TradeLineTabSkin +
// strList ResonateItem2Skin 779x32,
// violentState 目录仅此一皮肤, 为
// 剩余目录中最小完整系统窗;
// npc 5/recharge 8/forge 23 皮肤
// 更大, caution/gonggao 静态文案,
// microterms 微端下载不做)。规则
// 核旧 main.min.js ViolentStateWin
// (构造/initUI/open/setMoneyCost/
// updateStateTips/updateCurState/
// onChange/updateList/onClick/close)
// + TradeLineTabView.dataChanged +
// ResonateItem2Render.dataChanged +
// ZAJw.sztgR/MPDpiB + VipData.
// getMyVipLv/getVipLv/getMaxLv +
// PropertySet.getViolent
// (AP_ACTOR_VIP_POINT=99) +
// edHC.send_26_64 + 语言串
// Omission_txt4/72-79 + 真实配置
// RageconstConfig:
// - initUI: tabList 渲染器
//   TradeLineTabView, strList 渲染器
//   ResonateItem2Render, dragDropUI
//   (ViewBgWin7Skin) setTitle
//   txt76「狂暴状态」。open 无参
//   (入参全忽略): tabList 恒两项
//   [{name:txt74 开启狂暴},
//   {name:txt75 狂暴介绍}],
//   selectedIndex=0, setMoneyCost,
//   绑 openViolen/payBtn/openBtn,
//   监听 post_playerViolentChange
//   (AP_ACTOR_VIP_POINT 变更触发,
//   updateStateTips) 与
//   postMoneyChange (货币属性变更,
//   setMoneyCost), updateCurState,
//   updateList(0)。入口主界面
//   violentGuideTipsGrp 点击
//   (CLOSE_VIOLENT_TIPS 事件后
//   open, 两处同形)。
// - updateList(e) 松比较: 0==e
//   moneyGrp/payBtn 显 openBtn 隐,
//   titleLab=qYVI(conf.title1),
//   strList=conf.text1; 1==e 反之
//   (moneyGrp/payBtn 隐 openBtn
//   显, title2/text2); 其余下标
//   两分支皆不赋值 (显隐/标题/
//   列表残留, 本层计数)。怪癖:
//   页签 0 名「开启狂暴」却显
//   title1 毁灭文案+text1 五条
//   规则 (真实), 页签 1 名「狂暴
//   介绍」显 title2「开启狂暴」+
//   text2 六条收益; 开启钮两颗
//   分居两页签 (moneyGrp 内
//   openViolen「开启狂暴」/页签1
//   openBtn「我要开启」) 同
//   onClick。conf 假值时显隐照
//   切、标题/列表不赋值 (update-
//   List 有 i && 守卫); title
//   缺失 qYVI(undefined) 赋空
//   流标题变空, text 缺失/非数组
//   本层空列表+计数 (旧喂
//   ArrayCollection)。
// - setMoneyCost: conf 缺失旧读
//   undefined.RagePrice 抛错中断
//   open (页签已赋值, 按钮绑定/
//   updateCurState/updateList 均
//   未跑, 本层 openThrew 显形);
//   RagePrice 缺失/空/[0] 假值
//   不赋值 (expendMoney 皮肤默认
//   「消耗元宝:3758/2000」残留,
//   costMoney/curMoney 保旧值
//   初值 0)。只用 RagePrice[0]
//   {type,id,count} (真实仅一档
//   type4/id4/count150 元宝),
//   其余档忽略。名字 sztgR(type,
//   id): 无 payer 返 "" 假值不
//   赋值, type==0 松比较走
//   StdItems[id] (\"0\" 亦装备),
//   其余 NumericalIcon[type]
//   忽略 id, 缺行返 undefined 不
//   赋值; 行在但 name 缺失拼字面
//   "undefined" 照录。余额
//   MPDpiB(type,id) 按 type 分发
//   (1 非绑金币/2 绑金币/3 绑
//   元宝/4 非绑元宝/0 背包物品数
//   等, 未知 type 恒 0), n 真值
//   才 costMoney=count/curMoney=
//   余额并赋 expendMoney 富文本:
//   RageCardLv>0 前缀「会员条件:
//   |C:<色>&T:<卡名>|   」(三
//   空格, 卡名表 ['','白卡','绿
//   卡','蓝卡','紫卡','橙卡'],
//   真实 Lv2 绿卡, >=6 拼字面
//   undefined, 色 vipLv>=Lv 绿
//   0x28ee01 否则红 0xe50000
//   字符串), 后接 txt4「消耗」+
//   名+": |C:"+色+"&T:"+余额+
//   "|/"+count (半角冒号空格,
//   色为十进制 GREEN_COLOR
//   2682369 余额够/NAME_RED
//   15007744 不够)。vipLv 走
//   getMyVipLv: AP_VIP_TYPE 位图
//   第 s+4 位最高置位 (s<maxLv,
//   maxLv=VipData 折表键数非最高
//   档, 真实 7), vipState 假值/
//   无 payer 返 0。
// - updateCurState: 无 payer/
//   propSet 不赋值 (curState 皮肤
//   默认「当前狂暴状态:已开启」
//   残留, curstate 保旧值);
//   curstate=getViolent() 属性 99
//   原值, 1==curstate 松比较显
//   绿段 txt77「已开启」, 其余
//   一切值 (含 2) 红段 txt78
//   「未开启」, 前缀 txt79「当前
//   狂暴状态:」半角冒号。
//   updateStateTips 每次属性变更
//   都 updateCurState 且
//   1==curstate 弹 txt73「开启
//   成功」(已开启时再变更也弹)。
// - onClick: openViolen/openBtn
//   同路: costMoney==0 静默无事
//   (配置缺失/无 payer/count0
//   时连已开启提示也不弹);
//   0==curstate 且 curMoney>=
//   costMoney 发 send_26_64
//   (sys26 msg64 无载荷), 不够
//   开 TipsInsuffResourcesView
//   传 qatYuanbao=4 写死 (价格
//   type 非元宝也报元宝不足);
//   curstate 非 0 弹 txt72「您已
//   开启狂暴状态」。payBtn
//   「我要充值」开的却是首充窗
//   ActvityFirstChargeView (未开
//   才 open) 非充值窗。curMoney/
//   costMoney 在 setMoneyCost 未
//   赋值分支保持旧值 (postMoney-
//   Change 重跑也一样), 点击按
//   旧值判定照录。
// - 项渲染: TradeLineTabView
//   data 真值才 label=data.name,
//   选中 down 态 tab_01_1 显
//   (同 donation 口径);
//   ResonateItem2Render 无守卫
//   label=qYVI(data) (data 为
//   text 行字符串, 假值赋空,
//   非字符串真值 qYVI 读
//   indexOf 抛错, 本层计数行
//   文本 null, 皮肤默认「最小\n
//   最大」残留)。
// - close 解绑页签与三钮, 不清
//   costMoney/curMoney/curstate
//   (重开 open 重跑三赋值, 守卫
//   分支残留照录)。
// 交互层不复刻: 页签 ITEM_TAP、
// 三钮点击发包/开窗/提示、
// post 监听重赋、入口 tips 组。
// 第三方外报审计: 本窗无上报/
// 外链 (payBtn 只开首充窗)。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { ruleRichSegments }
  from "./rule_skin_data.mjs";
import { getValueAtBit }
  from "./global.mjs";
import { resolveSource }
  from "./exml.mjs";

export const VIOLENT_TITLE = "狂暴状态";
export const VIOLENT_TABS =
  ["开启狂暴", "狂暴介绍"];
export const VIOLENT_CARD_NAMES =
  ["", "白卡", "绿卡", "蓝卡", "紫卡", "橙卡"];
export const VIOLENT_GREEN = 2682369;
export const VIOLENT_RED = 15007744;
export const VIOLENT_EXPEND_DEFAULT =
  "消耗元宝:3758/2000";
export const VIOLENT_STATE_DEFAULT =
  "当前狂暴状态:已开启";
export const VIOLENT_TITLE_DEFAULT =
  "狂暴状态，气血倒流，激发潜能，带来一切毁灭";

// 旧 VipData.getMyVipLv/getVipLv:
// vipState 假值返 0; 否则 s<maxLv
// 逐位查 s+4 最高置位 s+1。
// maxLv null (折表未知) 返 null。
export function violentVipLv(vipState, maxLv) {
  if (!vipState) return 0;
  if (maxLv == null) return null;
  let lv = 0;
  for (let s = 0; s < maxLv; s++)
    if (getValueAtBit(vipState, s + 4))
      lv = s + 1;
  return lv;
}

// tables: ConfigTables 形
// (rageConf/rageConfMissing/
// numericalIcon/itemView/
// vipConfigRows); tab 页签下标
// (open 恒 0, 点页签后 0/1);
// payer 是否有自己角色 (false
// 旧 sztgR 返 ""/updateCurState
// 不赋值, null 未知计数);
// violent 属性 99 原值 (payer
// 真值时用, null 未知计数);
// balance MPDpiB(price.type,
// price.id) 已有数 (null 未知
// 计数, 旧 payer 在必有数);
// vipState AP_VIP_TYPE 位图
// (null 未知, 旧假值返 lv0);
// prev 视图复用残留
// {costMoney,curMoney,curstate}。
export function violentSkinData({
  tables = null, tab = 0,
  payer = null, violent = null,
  balance = null, vipState = null,
  prev = null,
} = {}) {
  const conf = tables?.rageConf?.() ?? null;
  const confMissing = !conf;
  let costMoney = prev?.costMoney ?? 0;
  let curMoney = prev?.curMoney ?? 0;
  let curstate = prev?.curstate ?? 0;

  // setMoneyCost (open 第二步,
  // conf 缺失抛错中断 open)
  const openThrew = confMissing;
  let price = null;
  let priceName = null;
  let priceNameMissing = 0;
  let expendFlow = null;
  let expendUnassigned = 0;
  let vipLv = null;
  let cardLv = null;
  let cardName = null;
  let cardNameMissing = 0;
  if (!openThrew) {
    const prices = conf.RagePrice;
    const first = Array.isArray(prices)
      ? prices[0] : null;
    if (!first) {
      expendUnassigned = 1;
    } else {
      price = {
        type: first.type ?? null,
        id: first.id ?? null,
        count: first.count ?? null,
      };
      // sztgR: 无 payer 返 "" 假值;
      // type==0 松比较走 StdItems
      let row = null;
      if (payer) {
        row = first.type == 0
          ? tables?.itemView?.(first.id)
            ?? null
          : tables?.numericalIcon?.(
              first.type) ?? null;
      }
      if (!payer || !row
          || balance == null) {
        expendUnassigned = 1;
      } else {
        priceName = row.name ?? null;
        if (priceName == null)
          priceNameMissing = 1;
        costMoney = first.count;
        curMoney = balance;
        cardLv = conf.RageCardLv ?? null;
        const rows = tables
          ?.vipConfigRows?.() ?? null;
        vipLv = violentVipLv(vipState,
          rows ? rows.length : null);
        let prefix = "";
        if (0 < cardLv) {
          cardName =
            VIOLENT_CARD_NAMES[cardLv]
            ?? null;
          if (cardName == null)
            cardNameMissing = 1;
          const lc = vipLv != null
              && vipLv >= cardLv
            ? "0x28ee01" : "0xe50000";
          prefix = "会员条件: |C:" + lc
            + "&T:" + (cardName
              ?? "undefined") + "|   ";
        }
        const color = balance >= first.count
          ? VIOLENT_GREEN : VIOLENT_RED;
        expendFlow = prefix + "消耗"
          + (priceName ?? "undefined")
          + ": |C:" + color
          + "&T:" + balance + "|/"
          + (first.count ?? "undefined");
      }
    }
  } else {
    expendUnassigned = 1;
  }
  const expendRich = expendFlow != null
    ? ruleRichSegments(expendFlow) : null;

  // updateCurState (openThrew 时
  // 未跑到, 与无 payer 同不赋值)
  let curStateFlow = null;
  let curStateUnassigned = 0;
  if (openThrew || !payer
      || violent == null) {
    curStateUnassigned = 1;
  } else {
    curstate = violent;
    curStateFlow = "当前狂暴状态:"
      + (1 == curstate
        ? "|C:0x28ee01&T:已开启|"
        : "|C:0xe50000&T:未开启|");
  }
  const curStateRich = curStateFlow != null
    ? ruleRichSegments(curStateFlow)
    : null;

  // updateList(tab) (openThrew 时
  // 未跑到: 显隐皮肤默认全显,
  // 标题/列表不赋值)
  const isTab0 = 0 == tab;
  const isTab1 = 1 == tab;
  const tabKnown = isTab0 || isTab1;
  let moneyGrpVisible = true;
  let payBtnVisible = true;
  let openBtnVisible = true;
  let titleFlow = null;
  let titleUnassigned = 0;
  let rows = [];
  let listUnassigned = 0;
  let textNonArray = 0;
  let rowThrew = 0;
  if (openThrew || !tabKnown) {
    titleUnassigned = 1;
    listUnassigned = 1;
    if (!openThrew && !tabKnown) {
      // 其余下标显隐残留: 本层按
      // 皮肤默认全显透出并计数
      moneyGrpVisible = null;
      payBtnVisible = null;
      openBtnVisible = null;
    }
  } else {
    moneyGrpVisible = isTab0;
    payBtnVisible = isTab0;
    openBtnVisible = isTab1;
    if (!conf) {
      titleUnassigned = 1;
      listUnassigned = 1;
    } else {
      const titleRaw = isTab0
        ? conf.title1 : conf.title2;
      // qYVI(假值) 赋空流, 非字符串
      // 真值读 indexOf 抛错不赋值
      if (titleRaw
          && typeof titleRaw !== "string")
        titleUnassigned = 1;
      else titleFlow = titleRaw ?? "";
      const textRaw = isTab0
        ? conf.text1 : conf.text2;
      let list = null;
      if (Array.isArray(textRaw))
        list = textRaw;
      else if (typeof textRaw === "string") {
        textNonArray = 1;
        list = [...textRaw];
      } else {
        textNonArray = textRaw == null
          ? 0 : 1;
        list = [];
        listUnassigned = 1;
      }
      rows = list.map((raw, index) => {
        if (raw && typeof raw !== "string") {
          rowThrew++;
          return {
            kind: "violentRow", index,
            flow: null, text: null,
            segments: null, threw: true,
          };
        }
        const rich = ruleRichSegments(
          raw ?? "");
        return {
          kind: "violentRow", index,
          flow: raw ?? "",
          text: rich.text,
          segments: rich.segments,
          threw: false,
        };
      });
    }
  }
  const titleRich = titleFlow != null
    ? ruleRichSegments(titleFlow) : null;

  const tabs = VIOLENT_TABS.map(
    (name, index) => ({
      kind: "violentTab", index, name,
      selected: index === tab,
    }));

  // onClick 判定透出 (交互层)
  const openAction = costMoney == 0
    ? "silent"
    : 0 == curstate
      ? (costMoney != null
          && curMoney >= costMoney
        ? "send_26_64" : "insuff_yuanbao")
      : "already_open_tip";

  const unassigned = expendUnassigned
    + curStateUnassigned
    + titleUnassigned + listUnassigned
    + rowThrew + priceNameMissing
    + cardNameMissing
    + (vipLv == null && 0 < (cardLv ?? 0)
      && expendFlow != null ? 1 : 0);

  return {
    title: VIOLENT_TITLE,
    tab, tabKnown, tabs, rows,
    confMissing, openThrew,
    price, priceName, priceNameMissing,
    costMoney, curMoney, curstate,
    cardLv, cardName, cardNameMissing,
    vipLv,
    expendFlow,
    expendText: expendRich?.text ?? null,
    expendSegments:
      expendRich?.segments ?? null,
    expendUnassigned,
    expendDefault: VIOLENT_EXPEND_DEFAULT,
    curStateFlow,
    curStateText: curStateRich?.text
      ?? null,
    curStateSegments:
      curStateRich?.segments ?? null,
    curStateUnassigned,
    curStateDefault:
      VIOLENT_STATE_DEFAULT,
    titleFlow,
    titleText: titleRich?.text ?? null,
    titleSegments:
      titleRich?.segments ?? null,
    titleUnassigned,
    titleDefault: VIOLENT_TITLE_DEFAULT,
    moneyGrpVisible, payBtnVisible,
    openBtnVisible,
    listUnassigned, textNonArray,
    rowThrew,
    openAction,
    openSend: openAction === "send_26_64"
      ? { sys: 26, msg: 64 } : null,
    insuffType: openAction
        === "insuff_yuanbao" ? 4 : null,
    payOpens: "ActvityFirstChargeView",
    unassigned,
  };
}

// tabList (TradeLineTabSkin) +
// strList (ResonateItem2Skin)
// 按 id 区分 (皮肤 EXML 已内定
// itemRendererSkinName)
export function violentListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List") return null;
    const id = info.attrs?.id
      ?? info.attrs?.name;
    if (id === "tabList")
      return (data?.tabs ?? []).map(
        (d) => ({ data: d }));
    if (id === "strList")
      return (data?.rows ?? []).map(
        (d) => ({ data: d }));
    return null;
  };
}

export function violentSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单 (原地改
// label/visible 并加 runtimeData
// 标注), 最后按父链重算
// effectiveVisible。
export function applyViolentSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    tabItems: 0, rowItems: 0,
    sourceHit: 0, sourceMissing: 0,
    titleAssigned: false,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => !host
    ? null
    : list.items.find(
        (i) => i.id === id
          && (i.path.startsWith(
              `${host.path}@`)
            || i.path.startsWith(
              `${host.path}/`))) ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const setLabel = (item, text,
                    extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text };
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

  for (const id of ["dragDropUI",
      "tabList", "titleLab", "strList",
      "moneyGrp", "curState", "payBtn",
      "openBtn"])
    need(id);
  const frame = byId("dragDropUI");
  if (frame) {
    frame.runtimeData = {
      ...(frame.runtimeData ?? {}),
      title: data.title,
      openThrew: data.openThrew,
      confMissing: data.confMissing };
    const txtName = childOf(frame,
      "txt_name");
    if (!txtName)
      stats.hostMissing.push(
        "dragDropUI/txt_name");
    else {
      setLabel(txtName, data.title);
      stats.titleAssigned = true;
    }
  }
  setLabel(byId("titleLab"), data.titleText,
    { flow: data.titleFlow,
      segments: data.titleSegments });
  const grp = byId("moneyGrp");
  setVisible(grp, data.moneyGrpVisible,
    { costMoney: data.costMoney,
      curMoney: data.curMoney });
  if (grp) {
    if (!childOf(grp, "expendMoney"))
      stats.hostMissing.push(
        "moneyGrp/expendMoney");
    if (!childOf(grp, "openViolen"))
      stats.hostMissing.push(
        "moneyGrp/openViolen");
    setLabel(childOf(grp, "expendMoney"),
      data.expendText,
      { flow: data.expendFlow,
        segments: data.expendSegments,
        vipLv: data.vipLv,
        cardLv: data.cardLv });
    const openViolen = childOf(grp,
      "openViolen");
    if (openViolen)
      openViolen.runtimeData = {
        ...(openViolen.runtimeData ?? {}),
        action: data.openAction,
        send: data.openSend };
  }
  setLabel(byId("curState"),
    data.curStateText,
    { flow: data.curStateFlow,
      segments: data.curStateSegments,
      curstate: data.curstate });
  setVisible(byId("payBtn"),
    data.payBtnVisible,
    { opens: data.payOpens });
  setVisible(byId("openBtn"),
    data.openBtnVisible,
    { action: data.openAction,
      send: data.openSend });

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    const d = r.data;
    if (d.kind === "violentTab") {
      stats.tabItems++;
      setVisible(r, true,
        { selected: d.selected,
          index: d.index });
      setLabel(childOf(r, "label"),
        d.name,
        { textColor: d.selected
            ? 0xe5ddcf : 0xf0c896 });
      const selBg = list.items.find(
        (i) => i.path.startsWith(
            `${r.path}@`)
          && i.image?.source === "tab_01_1")
        ?? null;
      if (selBg)
        setVisible(selBg, d.selected);
    } else if (d.kind === "violentRow") {
      stats.rowItems++;
      setVisible(r, true,
        { index: d.index,
          threw: d.threw });
      if (!d.threw)
        setLabel(childOf(r, "label"),
          d.text,
          { flow: d.flow,
            segments: d.segments });
    }
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentOf = (item) => {
    let p = item.path;
    while (true) {
      const idx = Math.max(
        p.lastIndexOf("/"),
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
      (parent ? parent.effectiveVisible
        : true) && item.visible;
  }
  return stats;
}
