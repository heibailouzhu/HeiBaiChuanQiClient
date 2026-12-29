// 锻造合成窗 1:1 界面数据赋值层
// (2026-12-29, 1:1 界面重写
// 第七十八步, forge 子面板
// 第六步): 把旧 SynthesisView
// 赋值规则喂 SynthesisViewSkin
// (869x558: 左 tabScroller>
// TabList SynthesisTabSkin
// 139x51 (equipName+redPoint+
// 展开 list SynthesisTab2Skin
// 130x41 itemName+redPoint) +
// 右 itemScroller1>itemList1
// TileLayout 两列
// SynthesisItem2Skin 338x183
// (itemData SynthesisItemBase+
// itemName+「材料:」+costList
// SynthesisItem2CostItemSkin
// 高20 iconImg+costName+
// syntheticBtn/1/2+limitLab+
// redPoint/1/2) 与
// itemScroller2>itemList2
// TileLayout 一列
// SynthesisItemSkin 700x119
// 状态 item4/3/2/1 (item1-4+
// name1-4 材料格 + itemData/
// itemName 产物 + sure +
// 无 id 隐钮「合  成」死节点 +
// limitLab+redPoint) +
// isVisible「该类型物品合成
// 即将开放，敬请期待」)。
// 父壳 RecycleWin
// (RecycleWinSkin 909x645,
// tab=[hc_tab_hs,hc_tab_hc]
// 回收/合成, pageGroup
// 869x558; 切合成页标题
// language_System32「合成坊」,
// 本窗 name=
// language_Common_34「合成」;
// 面板已建再切回只
// visible=true 不重 open
// 残留怪癖)。真实 config:
// MergeTotal 8 行 sort 序
// 合成装备/内功/材料/高阶
// 装备/神兵圣甲/活动/现金
// 红包/字诀, MergeConfig
// 8 组 33 行 (Uitype1 共
// 19 行走 Item2 卡片式,
// Uitype2 共 14 行走 Item
// 横条式), ItemMergeConfig
// 279 行 (table 长 1/2/3/4
// =37/140/64/38,
// mergebutton10 30 行,
// redpoint 143 行,
// clicklimit 7 行,
// mergelimit+limitTips
// 26 行, compose type0
// 270/2 型2/3 型4/4 型3,
// table type0 507/2 型153/
// 4 型1, text 合成/兑换,
// buttontxt10「合成10次」)。
// 规则核旧 main.min.js
// app.SynthesisView (构造/
// open/defaultSelect/
// post_19_1/moneyChange/
// updateRedView/setCurIndex/
// refreshScroller/updateView/
// unSelectTab/unSelectList/
// selectList/onClickMenu/
// close) + SynthesisTabView/
// Tab2View + SynthesisItem
// View/Item2View/Item2Item
// View + SynthesisItemBase
// + ForgeMgr.getMergeMenu/
// getMergeSecMenu/getItem
// Synthesis/isSynthesisItem/
// getShowTips/getForgeRed/
// getOneLvRed/getTwoLvRed/
// send_19_1 + RecycleWin
// .setOpenIndex + isCheckOpen
// + isRedDot/MPDpiB/sztgR +
// GOODS_COLOR/GREEN_COLOR/
// NAME_RED + overLength/
// overLengthChange +
// language_Common_34/37/38/
// Tips21/Omission_txt101/
// 102/System25/System32:
// - 构造 selectedIndex=0,
//   tadIdx=1, tabListIdx=1。
//   open(tadIdx,tabListIdx):
//   三 List 绑 renderer+空
//   ArrayCollection, 观察
//   postMoneyChange (2 秒
//   防抖 updateRedView)/
//   post_19_1 (刷新+成功
//   动画 payResultMC(1) 位置
//   按 itemScroller1 算,
//   Uitype2 也照此)/
//   post_updateItem; 菜单
//   getMergeMenu 喂 TabList,
//   unSelectTab/List 全
//   clickUp+子选 -1, 100ms
//   后 defaultSelect:
//   selectList(tadIdx,
//   tabListIdx,tabListIdx-1)。
//   getMergeMenu: MergeTotal
//   openLv<=等级 && openZs
//   <=转生 && openserverDay
//   <=开服天数, sort 升序
//   (无玩家等级/转生按 0
//   菜单空)。selectList:
//   按 id 找 tadIdx, 找不到
//   n=0 兜底展开首个页签
//   (怪癖), 该项 clickDown,
//   子 list selectedIndex=i,
//   取子行 [tabListIdx-1]
//   有才 updateView (子菜单
//   已被门槛过滤变短时取
//   不到: updateView 不调,
//   两 scroller 保持皮肤
//   默认双显空列、isVisible
//   恒隐残留怪癖)。
//   updateView(sec): 两
//   scroller+isVisible 先
//   全隐, getItemSynthesis
//   (sec.id,sec.index) 行
//   circle/level/openserver
//   day 门槛 + second_index
//   1/3 按 gameMode 排除
//   Eid 段 (mode0 801-807/
//   105-111, mode1 80-85/
//   98-104); Uitype==1 喂
//   itemList1 显 scroller1,
//   否则 (含 Uitype 缺失)
//   喂 itemList2 显
//   scroller2; 行空显
//   isVisible。getMergeSec
//   Menu(id): rebornconds/
//   levelconds/dayconds
//   门槛, gameMode=1 且
//   id=4 只留 index1/3。
// - 页签条目 dataChanged:
//   redPoint=getOneLvRed(id)
//   (任一 redpoint 行
//   mergelimit 过+材料够+
//   redpointlimit 过才亮;
//   mergelimit 缺失旧
//   isCheckOpen(undefined)
//   有玩家 true), equipName
//   =btn_source, id 真才
//   子菜单喂 list (id 假
//   子列残留)。子页签:
//   itemName=name, redPoint
//   =getTwoLvRed(id,index)
//   (同口径限本组)。
//   onClickMenu: 点中父
//   Group 才切换 clickUp/
//   Down 且 tadIdx 赋
//   selectedIndex (下标非
//   菜单 id, 与 selectList
//   按 id 找口径不一致
//   怪癖), 不刷新右列;
//   子项点击 onClickBoss:
//   refreshScroller 只滚
//   itemScroller2 (Uitype1
//   的 scroller1 不滚
//   怪癖)+updateView+
//   unSelectList+setCurIndex
//   (父 id, 子下标+1)。
// - Item2 条目 dataChanged:
//   limitLab 先隐; compose
//   有才 itemData.data=
//   compose, type0 itemName
//   富文本 GOODS_COLOR
//   [showQuality] 色名
//   (缺行残留「炎之黄金
//   裁决」, count 不显),
//   type 非0 itemName=
//   count+NumericalIcon.name
//   纯文本 (缺行残留);
//   table 有才 costList
//   provider (无 table
//   材料列残留); 三钮三
//   红点先全隐; mergelimit
//   isCheckOpen 过:
//   mergebutton10 真显
//   btn1 (单次)+btn2 (10
//   次), 假只显居中
//   syntheticBtn; 钮文案
//   材料够 (isRedDot table
//   ×times) =row.text/
//   buttontxt10 alpha1 色
//   15779990, 不够=
//   language_Omission_txt102
//   「材料不足」alpha0.7
//   色 8420211, enabled
//   恒 true (材料不足
//   照样可点弹 Tips21);
//   redpoint 真才红点
//   getForgeRed(table,
//   redpointlimit,times)
//   &&mergelimit 过,
//   setRedImg(redpoint)。
//   mergelimit 不过: 三钮
//   全隐, limitLab 显
//   limitTips 富文本
//   (limitTips 缺失旧
//   qYVI(undefined) 显形)。
// - Item 条目 dataChanged:
//   data.table 缺失整段
//   不赋残留 (limitLab
//   已先隐); currentState=
//   "item"+table.length
//   (真实 1-4, 超 4 状态
//   不存在且 item5 抛错
//   显形); 逐材料 itemN
//   .data=table[i], nameN
//   type0 富文本「品质色
//   名|\n|够绿2682369/
//   不够红15007744&T:
//   overLengthChange(拥有)
//   |/count」(count 原样
//   不折算, 缺行残留
//   「两仪魔器」), type
//   非0「NumericalIcon.name
//   \n|色&T:拥有折算/
//   count 折算」(无名色,
//   分隔无竖线, (3!=type
//   ||4!=type) 恒真死
//   条件 count 恒 over
//   Length 折算怪癖);
//   compose type0 itemName
//   品质色名 count>1 追加
//   「\nxcount」, type 非0
//   「name\nxcount」恒带
//   x (与 Item2 拼法不同);
//   sure 先无条件赋
//   text/enabled/visible/
//   色 15779990, mergelimit
//   过材料不够才改「材料
//   不足」alpha0.7 色
//   8420211 (够 alpha 不
//   复位残留怪癖), 不过
//   sure 隐+limitLab 显
//   limitTips; redPoint
//   同 Item2 单次口径。
//   无 id 隐钮「合  成」
//   全类不赋值恒隐死节点。
// - 材料行 (Item2Cost):
//   iconImg 先隐; type0
//   costName 富文本「品质
//   色名| (|够绿/不够红
//   &T:overLength(拥有)|
//   /count)」(拥有 over
//   Length 非 Change,
//   缺行残留「炎之赤月
//   凭证 (1/3)」+iconImg
//   隐), type 非0 iconImg
//   显 NumericalIcon.icon,
//   名 type2 恒「绑金」
//   (language_Omission
//   _txt101, 非表名绑定
//   金币) 余表名, 色恒
//   白 15064527, 拥有
//   overLengthChange,
//   count 死条件恒 over
//   Length。mouseMove
//   只 type0 弹装备 tips,
//   type 非0 无 tips
//   (与 ItemBase 不同)。
// - SynthesisItemBase
//   dataChanged: itemCount
//   /imgNuBg 先恒隐,
//   itemBg=quality_0;
//   type0 缺行只剩 bg
//   换 quality_0 图标/
//   数量残留, 有行 bg=
//   quality_showQuality,
//   icon, itemCount.text=
//   count>1?count 原样:""
//   但 visible 恒 false
//   从不置 true (数量
//   恒隐怪癖), imgNuBg
//   iseffect yan_N 显;
//   type 非0 只换
//   NumericalIcon.icon
//   (bg 恒 quality_0,
//   数量残留)。compareImg/
//   bestEquip/starLabel
//   全类不赋值恒隐。
// - 点击只透出意图:
//   Item2 btn/btn1 单次、
//   btn2 十次, Item sure
//   单次; 门槛链: 材料
//   isSynthesisItem(table,
//   times) 不够弹
//   language_Tips21
//   「|C:0xff7700&T:材料
//   不足|」; 够查背包
//   BagRemainConfig[6|19]
//   (单次 6/十次 19)
//   bagremain 余量, 不足
//   弹 bagtips (配置行
//   缺失 a=false 且 s 假
//   静默无事怪癖); 够拼
//   确认文 getShowTips
//   (「即将消耗\n」逐材料
//   count*times+「个」名
//   /货币 language_System
//   25[type-1] 名+死条件
//   折算, 缺行跳过不补
//   换行) +「\n合成
//   count*times 个产物名」
//   (Item 版产物名恒
//   sztgR, Item2 type0
//   StdItems 名), click
//   limit 真直发 19/1
//   (Eid,times) 不弹框,
//   假弹 CautionView
//   COMPOSE 确认后发。
// - close: 解绑 TabList/
//   三 scroller/定时,
//   TabList/selectedIndex/
//   selData/_tabListData/
//   itemList2/isVisible
//   置 null, itemList1/
//   itemScroller1/2/
//   tabScroller 不置 null
//   (怪癖)。
// - 安全: Synthesis* 全类
//   + SynthesisItemBase +
//   ForgeMgr grep 无 http/
//   report/navigate/window
//   .open/location/External
//   Interface/XMLHttpRequest,
//   无第三方上报/外链。
// 本层纯逻辑: 配置/资源不
// 入仓, 缺失/残留/未赋值
// 计数显形; 清单状态恒
// 皮肤默认 (Tab clickUp/
//   Item item4), 赋值层按
// 旧 currentState 语义
// 显隐照录。

import { resolveSource }
  from "./exml.mjs";
import { forgeRefiningOverLength }
  from "./forge_refining_skin_data.mjs";

export const FORGE_SYNTHESIS_TITLE =
  "合成坊";
export const FORGE_SYNTHESIS_NAME =
  "合成";
export const FORGE_SYNTHESIS_GOODS_COLOR =
  [15064527, 2682369, 26367,
   16718530, 16742144, 15007744];
export const FORGE_SYNTHESIS_GREEN =
  2682369;
export const FORGE_SYNTHESIS_RED =
  15007744;
export const FORGE_SYNTHESIS_WHITE =
  15064527;
export const FORGE_SYNTHESIS_BTN_LIT =
  15779990;
export const FORGE_SYNTHESIS_BTN_DIM =
  8420211;
export const FORGE_SYNTHESIS_SYSTEM25 =
  ["金币", "绑定金币", "银两",
   "元宝", "经验值", "转生修为",
   "飞鞋点数", "喇叭次数",
   "回收积分", "行会贡献", "声望",
   "活跃度", "多倍经验"];

// CommonUtils.overLengthChange 照录
export function
    forgeSynthesisOverLengthChange(e) {
  if (e < 1e4) return `${Math.floor(e)}`;
  if (e > 1e8)
    return `${Math.floor(10 * (e / 1e8)) / 10}亿`;
  return `${Math.floor(10 * (e / 1e4)) / 10}万`;
}
const overLength = forgeRefiningOverLength;
const overChange =
  forgeSynthesisOverLengthChange;

// SynthesisItemBase 赋值
const itemBaseData = (tables, data) => {
  const base = {
    bgSource: "quality_1",
    iconSource: "11000",
    countText: "30",
    countVisible: false,
    imgNuSource: "yan_1",
    imgNuVisible: false,
    assigned: false, missingConf: false,
  };
  if (!data) return base;
  base.bgSource = "quality_0";
  base.imgNuVisible = false;
  base.countVisible = false;
  if (data.type === 0) {
    const row = tables?.stdItemRow
      ? tables.stdItemRow(data.id) : null;
    if (!row) {
      base.missingConf = true;
      return base;
    }
    return { ...base, assigned: true,
      bgSource: `quality_${row.showQuality}`,
      iconSource: `${row.icon}`,
      countText: data.count > 1
        ? `${data.count}` : "",
      imgNuSource: row.iseffect
        ? `yan_${row.iseffect}` : "",
      imgNuVisible: !!row.iseffect };
  }
  const num = tables?.numericalIcon
    ? tables.numericalIcon(data.type)
    : null;
  if (!num) {
    base.missingConf = true;
    return base;
  }
  return { ...base, assigned: true,
    iconSource: `${num.icon}` };
};

// 材料拥有量判定三态:
// true 够/false 不够/null 未知
const enoughOf = (ownedCount, table,
    times = 1) => {
  if (!table) return null;
  let unknown = false;
  for (const c of table) {
    const have = ownedCount
      ? ownedCount(c.type, c.id) : null;
    if (have == null) unknown = true;
    else if (have < c.count * times)
      return false;
  }
  return unknown ? null : true;
};
// getForgeRed(table, limit, times)
// + mergelimit 外层 && 由调用方
const forgeRedOf = (ownedCount,
    checkOpen, table, limit, times = 1) => {
  const enough = enoughOf(
    ownedCount, table, times);
  if (enough === false) return false;
  if (limit) {
    const open = checkOpen
      ? checkOpen(limit) : null;
    if (open === false) return false;
    if (open == null || enough == null)
      return null;
  }
  return enough;
};
// getOneLvRed/getTwoLvRed 共用行判定
const lvRedOf = (ownedCount, checkOpen,
    rows) => {
  let any = false;
  let unknown = false;
  for (const r of rows ?? []) {
    if (!r.redpoint) continue;
    any = true;
    let bad = false;
    let unk = false;
    const mergeOpen = checkOpen
      ? checkOpen(r.mergelimit ?? null)
      : null;
    if (mergeOpen === false) bad = true;
    else if (mergeOpen == null) unk = true;
    const enough = enoughOf(
      ownedCount, r.table, 1);
    if (enough === false) bad = true;
    else if (enough == null) unk = true;
    if (r.redpointlimit) {
      const open = checkOpen
        ? checkOpen(r.redpointlimit)
        : null;
      if (open === false) bad = true;
      else if (open == null) unk = true;
    }
    if (!bad && !unk) return true;
    if (!bad && unk) unknown = true;
  }
  if (!any) return false;
  return unknown ? null : false;
};

const btnState = (visible, lit, label) => ({
  visible, enabled: true,
  label: lit === false ? "材料不足" : label,
  alpha: lit === false ? 0.7 : 1,
  textColor: lit === false
    ? FORGE_SYNTHESIS_BTN_DIM
    : FORGE_SYNTHESIS_BTN_LIT,
  assigned: lit != null,
});
const btnDefault = (label) => ({
  visible: true, enabled: true, label,
  alpha: 1, textColor: null,
  assigned: false,
});

// tables: ConfigTables 形
// (mergeTotalRows/mergeSecRows/
// itemMergeRows/itemMergeGroups/
// stdItemRow/numericalIcon/
// bagRemainRow); opened=false
// 未 open 皮肤默认; level/
// circle/openDay 任一 null
// 菜单未知; gameMode null
// Eid 排除段未知计数不排除;
// tadIdx/tabListIdx 旧 open
// 参数 (默认 1/1); ownedCount
// (type,id)->数|null; checkOpen
// (cond)->bool|null (cond null
// 旧有玩家 true); prev 残留。
export function forgeSynthesisSkinData({
  tables = null, opened = true,
  level = null, circle = null,
  openDay = null, gameMode = null,
  tadIdx = 1, tabListIdx = 1,
  ownedCount = null, checkOpen = null,
  prev = null,
} = {}) {
  const data = {
    opened,
    title: FORGE_SYNTHESIS_TITLE,
    name: FORGE_SYNTHESIS_NAME,
    tadIdx, tabListIdx,
    menuUnknown: false,
    gameModeUnknown: gameMode == null,
    tabs: prev?.tabs ?? [],
    selectedTabId: null,
    selectedSec: null,
    selectMissed: false,
    uiType: null,
    itemScroller1Visible: true,
    itemScroller2Visible: true,
    isVisibleVisible: false,
    isVisibleText:
      "该类型物品合成即将开放，敬请期待",
    items: prev?.items ?? [],
    itemsUnknown: false,
    threwStage: null,
    unassigned: 0,
  };
  if (!opened) {
    data.tabs = [];
    data.items = [];
    data.unassigned = 3;
    return data;
  }
  const mergeOpenOf = (cond) =>
    checkOpen ? checkOpen(cond ?? null)
      : null;
  // getMergeMenu
  let menu = null;
  if (tables?.mergeTotalRows
      && level != null && circle != null
      && openDay != null) {
    menu = tables.mergeTotalRows()
      .filter((r) => r.openLv <= level
        && r.openZs <= circle
        && r.openserverDay <= openDay)
      .sort((a, b) => a.sort < b.sort
        ? -1 : a.sort > b.sort ? 1 : 0);
  }
  if (!menu) {
    data.menuUnknown = true;
    data.tabs = prev?.tabs ?? [];
    data.items = prev?.items ?? [];
    data.unassigned = 1
      + (data.gameModeUnknown ? 1 : 0);
    return data;
  }
  // 页签 + 子菜单 (getMergeSecMenu)
  data.tabs = menu.map((r) => {
    const secRows = (tables.mergeSecRows
      ? tables.mergeSecRows(r.id) : [])
      .filter((s) => {
        if (gameMode === 1 && r.id === 4
            && s.index !== 1
            && s.index !== 3)
          return false;
        return (s.rebornconds || 0) <= circle
          && (s.levelconds || 0) <= level
          && s.dayconds <= openDay;
      });
    const groups = tables.itemMergeGroups
      ? tables.itemMergeGroups(r.id) : [];
    const red = lvRedOf(ownedCount,
      checkOpen, groups.flat());
    return {
      kind: "forgeSynthesisTab",
      id: r.id, sort: r.sort,
      btnSource: r.btn_source ?? "",
      equipNameText: r.btn_source ?? "魔龙装备",
      equipNameAssigned: r.btn_source != null,
      expanded: false,
      redVisible: red === true,
      redUnknown: red == null,
      secItems: secRows.map((s) => {
        const sRed = lvRedOf(ownedCount,
          checkOpen,
          tables.itemMergeRows
            ? tables.itemMergeRows(
                r.id, s.index) : []);
        return {
          kind: "forgeSynthesisSec",
          id: r.id, index: s.index,
          name: s.name ?? "",
          nameText: s.name ?? "魔龙装备",
          nameAssigned: s.name != null,
          Uitype: s.Uitype ?? null,
          selected: false,
          redVisible: sRed === true,
          redUnknown: sRed == null,
        };
      }),
    };
  });
  // selectList(tadIdx, tabListIdx,
  // tabListIdx-1): id 找不到 n=0
  let tabPos = data.tabs.findIndex(
    (t) => t.id === tadIdx);
  if (tabPos < 0) tabPos = 0;
  const tab = data.tabs[tabPos] ?? null;
  if (tab) {
    tab.expanded = true;
    data.selectedTabId = tab.id;
    const sec = tab.secItems[tabListIdx - 1]
      ?? null;
    if (sec) {
      sec.selected = true;
      data.selectedSec = {
        id: sec.id, index: sec.index,
        Uitype: sec.Uitype };
    } else {
      data.selectMissed = true;
    }
  } else {
    data.selectMissed = true;
  }
  if (!data.selectedSec) {
    // updateView 不调: 双 scroller
    // 皮肤默认双显, items 残留
    data.items = prev?.items ?? [];
    data.unassigned = countUnassigned(data);
    return data;
  }
  // updateView + getItemSynthesis
  const sec = data.selectedSec;
  const rows = (tables.itemMergeRows
    ? tables.itemMergeRows(sec.id,
        sec.index) : [])
    .filter((b) => {
      if (b.second_index === 1
          && ((gameMode === 0
               && b.Eid >= 801
               && b.Eid <= 807)
              || (gameMode === 1
                  && b.Eid >= 80
                  && b.Eid <= 85)))
        return false;
      if (b.second_index === 3
          && ((gameMode === 0
               && b.Eid >= 105
               && b.Eid <= 111)
              || (gameMode === 1
                  && b.Eid >= 98
                  && b.Eid <= 104)))
        return false;
      return (b.circle || 0) <= circle
        && (b.level || 0) <= level
        && b.openserverday <= openDay;
    });
  data.uiType = sec.Uitype === 1 ? 1 : 2;
  data.itemScroller1Visible =
    data.uiType === 1 && rows.length > 0;
  data.itemScroller2Visible =
    data.uiType === 2 && rows.length > 0;
  data.isVisibleVisible = rows.length === 0;
  data.items = rows.map((r) =>
    data.uiType === 1
      ? item2Data(tables, r,
          ownedCount, mergeOpenOf,
          checkOpen)
      : itemData(tables, r,
          ownedCount, mergeOpenOf,
          checkOpen));
  data.unassigned = countUnassigned(data);
  return data;
}

function countUnassigned(data) {
  let n = data.gameModeUnknown ? 1 : 0;
  for (const t of data.tabs) {
    if (t.redUnknown) n++;
    if (!t.equipNameAssigned) n++;
    for (const s of t.secItems) {
      if (s.redUnknown) n++;
      if (!s.nameAssigned) n++;
    }
  }
  for (const it of data.items) {
    if (it.kind === "forgeSynthesisItem")
      n++; // 无 id 隐钮死节点
    if (it.mergeOpen == null) n++;
    if (!it.itemNameAssigned) n++;
    if (it.item.missingConf) n++;
    for (const b of Object.values(
        it.buttons ?? {}))
      if (b.visible && !b.assigned) n++;
    for (const rp of Object.values(
        it.redPoints ?? {}))
      if (rp.unknown) n++;
    for (const c of it.costItems ?? []) {
      if (c.missingConf) n++;
      if (c.have == null) n++;
    }
    for (const m of it.materials ?? []) {
      if (m.missingConf) n++;
      if (m.have == null) n++;
      if (m.item.missingConf) n++;
    }
  }
  return n;
}

// SynthesisItem2View 条目
function item2Data(tables, r, ownedCount,
    mergeOpenOf, checkOpen) {
  const it = {
    kind: "forgeSynthesisItem2",
    Eid: r.Eid, row: r,
    item: itemBaseData(tables,
      r.compose ?? null),
    itemNameText: "炎之黄金裁决",
    itemNameRich: null,
    itemNameAssigned: false,
    costItems: (r.table ?? []).map((c) =>
      costData(tables, c, ownedCount)),
    buttons: {
      syntheticBtn: btnDefault("第88天开放"),
      syntheticBtn1: btnDefault("第88天开放"),
      syntheticBtn2: btnDefault("第88天开放"),
    },
    redPoints: {
      redPoint: { visible: false,
        redImg: null, unknown: false },
      redPoint1: { visible: false,
        redImg: null, unknown: false },
      redPoint2: { visible: false,
        redImg: null, unknown: false },
    },
    limitLabVisible: false,
    limitLabText: "20转开放",
    limitLabRich: null,
    mergeOpen: mergeOpenOf(r.mergelimit),
  };
  if (r.compose) {
    if (r.compose.type === 0) {
      const std = tables?.stdItemRow
        ? tables.stdItemRow(r.compose.id)
        : null;
      if (std) {
        const color =
          FORGE_SYNTHESIS_GOODS_COLOR[
            std.showQuality];
        it.itemNameRich =
          `|C:${color}&T:${std.name}|`;
        it.itemNameText = std.name;
        it.itemNameAssigned = true;
      }
    } else {
      const num = tables?.numericalIcon
        ? tables.numericalIcon(
            r.compose.type) : null;
      if (num) {
        it.itemNameText =
          `${r.compose.count}${num.name}`;
        it.itemNameAssigned = true;
      }
    }
  }
  for (const b of Object.values(it.buttons))
    b.visible = false;
  if (it.mergeOpen) {
    const lit1 = enoughOf(
      ownedCount, r.table, 1);
    if (r.mergebutton10) {
      it.buttons.syntheticBtn1 =
        btnState(true, lit1, r.text);
      it.buttons.syntheticBtn2 =
        btnState(true,
          enoughOf(ownedCount, r.table, 10),
          r.buttontxt10);
      if (r.redpoint) {
        it.redPoints.redPoint1 =
          redPointOf(ownedCount, checkOpen,
            r, 1, it.mergeOpen);
        it.redPoints.redPoint2 =
          redPointOf(ownedCount, checkOpen,
            r, 10, it.mergeOpen);
      }
    } else {
      it.buttons.syntheticBtn =
        btnState(true, lit1, r.text);
      if (r.redpoint)
        it.redPoints.redPoint =
          redPointOf(ownedCount, checkOpen,
            r, 1, it.mergeOpen);
    }
  } else if (it.mergeOpen === false) {
    it.limitLabVisible = true;
    it.limitLabRich = r.limitTips ?? null;
    it.limitLabText = r.limitTips
      ?? it.limitLabText;
  }
  return it;
}

function redPointOf(ownedCount, checkOpen,
    r, times, mergeOpen) {
  const red = forgeRedOf(ownedCount,
    checkOpen, r.table,
    r.redpointlimit, times);
  return {
    visible: red === true
      && mergeOpen === true,
    redImg: r.redpoint,
    unknown: red == null
      || mergeOpen == null,
  };
}

// SynthesisItem2ItemView 材料行
function costData(tables, c, ownedCount) {
  const have = ownedCount
    ? ownedCount(c.type, c.id) : null;
  const enough = have == null
    ? null : have >= c.count;
  const color = enough
    ? FORGE_SYNTHESIS_GREEN
    : FORGE_SYNTHESIS_RED;
  const out = {
    kind: "forgeSynthesisCost",
    type: c.type, id: c.id,
    count: c.count, have, enough,
    iconVisible: false,
    iconSource: "13009",
    costNameText: "炎之赤月凭证 (1/3)",
    costNameRich: null,
    costNameAssigned: false,
    missingConf: false,
  };
  if (c.type === 0) {
    const std = tables?.stdItemRow
      ? tables.stdItemRow(c.id) : null;
    if (!std) {
      out.missingConf = true;
      return out;
    }
    const nameColor =
      FORGE_SYNTHESIS_GOODS_COLOR[
        std.showQuality];
    out.costNameRich =
      `|C:${nameColor}&T:${std.name}|`
      + ` (|C:${color}&T:`
      + `${overLength(have ?? 0)}|`
      + `/${c.count})`;
    out.costNameText = std.name;
    out.costNameAssigned = true;
    return out;
  }
  out.iconVisible = true;
  const num = tables?.numericalIcon
    ? tables.numericalIcon(c.type) : null;
  if (!num) {
    out.missingConf = true;
    return out;
  }
  const name = c.type === 2
    ? "绑金" : `${num.name}`;
  out.iconSource = `${num.icon}`;
  out.costNameRich =
    `|C:${FORGE_SYNTHESIS_WHITE}&T:${name}|`
    + ` (|C:${color}&T:`
    + `${overChange(have ?? 0)}|`
    + `/${overLength(c.count)})`;
  out.costNameText = name;
  out.costNameAssigned = true;
  return out;
}

// SynthesisItemView 条目
function itemData(tables, r, ownedCount,
    mergeOpenOf, checkOpen) {
  const table = r.table ?? [];
  const it = {
    kind: "forgeSynthesisItem",
    Eid: r.Eid, row: r,
    currentState: `item${table.length}`,
    tableMissing: !r.table,
    materials: table.map((c) => {
      const have = ownedCount
        ? ownedCount(c.type, c.id) : null;
      const enough = have == null
        ? null : have >= c.count;
      const color = enough
        ? FORGE_SYNTHESIS_GREEN
        : FORGE_SYNTHESIS_RED;
      const m = {
        type: c.type, id: c.id,
        count: c.count, have, enough,
        item: itemBaseData(tables, c),
        nameText: "两仪魔器",
        nameRich: null,
        nameAssigned: false,
        missingConf: false,
      };
      if (c.type === 0) {
        const std = tables?.stdItemRow
          ? tables.stdItemRow(c.id)
          : null;
        if (!std) {
          m.missingConf = true;
          return m;
        }
        const nameColor =
          FORGE_SYNTHESIS_GOODS_COLOR[
            std.showQuality];
        m.nameRich =
          `|C:${nameColor}&T:${std.name}|`
          + `\n|C:${color}&T:`
          + `${overChange(have ?? 0)}|`
          + `/${c.count}`;
        m.nameText = std.name;
        m.nameAssigned = true;
      } else {
        const num = tables?.numericalIcon
          ? tables.numericalIcon(c.type)
          : null;
        if (!num) {
          m.missingConf = true;
          return m;
        }
        m.nameRich = `${num.name}\n`
          + `|C:${color}&T:`
          + `${overChange(have ?? 0)}`
          + `/${overLength(c.count)}`;
        m.nameText = num.name;
        m.nameAssigned = true;
      }
      return m;
    }),
    item: itemBaseData(tables,
      r.compose ?? null),
    itemNameText: "两仪魔器",
    itemNameRich: null,
    itemNameAssigned: false,
    buttons: {
      sure: btnDefault("第88天开放"),
    },
    redPoints: {
      redPoint: { visible: false,
        redImg: null, unknown: false },
    },
    limitLabVisible: false,
    limitLabText: "",
    limitLabRich: null,
    mergeOpen: mergeOpenOf(r.mergelimit),
  };
  if (r.compose) {
    if (r.compose.type === 0) {
      const std = tables?.stdItemRow
        ? tables.stdItemRow(r.compose.id)
        : null;
      if (std) {
        const color =
          FORGE_SYNTHESIS_GOODS_COLOR[
            std.showQuality];
        it.itemNameRich =
          `|C:${color}&T:${std.name}|`
          + (r.compose.count > 1
            ? `\nx${r.compose.count}` : "");
        it.itemNameText = std.name;
        it.itemNameAssigned = true;
      }
    } else {
      const num = tables?.numericalIcon
        ? tables.numericalIcon(
            r.compose.type) : null;
      if (num) {
        it.itemNameText =
          `${num.name}\nx${r.compose.count}`;
        it.itemNameAssigned = true;
      }
    }
  }
  // sure 先无条件赋值
  it.buttons.sure = {
    visible: true, enabled: true,
    label: r.text, alpha: 1,
    textColor: FORGE_SYNTHESIS_BTN_LIT,
    assigned: true,
  };
  if (it.mergeOpen) {
    const lit = enoughOf(
      ownedCount, r.table, 1);
    if (lit === false) {
      it.buttons.sure = btnState(
        true, false, r.text);
    } else if (lit == null) {
      it.buttons.sure.assigned = false;
    }
  } else if (it.mergeOpen === false) {
    it.buttons.sure.visible = false;
    it.limitLabVisible = true;
    it.limitLabRich = r.limitTips ?? null;
    it.limitLabText = r.limitTips ?? "";
  }
  if (r.redpoint)
    it.redPoints.redPoint =
      redPointOf(ownedCount, checkOpen,
        r, 1, it.mergeOpen);
  return it;
}

// getShowTips(table, times) 照录
export function forgeSynthesisShowTips(
    tables, table, times = 1) {
  let s = "即将消耗\n";
  (table ?? []).forEach((c, i) => {
    if (c.type === 0) {
      const std = tables?.stdItemRow
        ? tables.stdItemRow(c.id) : null;
      if (std) {
        s += `${c.count * times}个`
          + std.name;
        if (i !== table.length - 1)
          s += "\n";
      }
    } else {
      s += overLength(c.count * times)
        + FORGE_SYNTHESIS_SYSTEM25[
            c.type - 1];
      if (i !== table.length - 1)
        s += "\n";
    }
  });
  return s;
}

// 点击透出: 不弹框不发包,
// 门槛链照旧 onTouch/
// onSynthetic。item 为
// data.items 中条目, button
// syntheticBtn/1/2/sure,
// bagCapacity(remain)->bool
// |null 背包余量判定。
export function forgeSynthesisClickIntent(
    data, item, button, { tables = null,
      ownedCount = null,
      bagCapacity = null } = {}) {
  if (!data?.opened || !item) return null;
  const times = button === "syntheticBtn2"
    ? 10 : 1;
  if (!["syntheticBtn", "syntheticBtn1",
       "syntheticBtn2", "sure"]
      .includes(button)) return null;
  const r = item.row;
  const enough = enoughOf(
    ownedCount, r.table, times);
  if (enough == null)
    return { kind: "unknown", times,
      Eid: r.Eid, reproduced: false };
  if (!enough)
    return { kind: "tip", times,
      Eid: r.Eid,
      tip: "|C:0xff7700&T:材料不足|",
      reproduced: false };
  const remainRow = tables?.bagRemainRow
    ? tables.bagRemainRow(
        times === 1 ? 6 : 19) : null;
  if (!remainRow)
    return { kind: "silent", times,
      Eid: r.Eid, reproduced: false };
  const cap = bagCapacity
    ? bagCapacity(remainRow.bagremain)
    : null;
  if (cap == null)
    return { kind: "unknown", times,
      Eid: r.Eid, reproduced: false };
  if (!cap)
    return { kind: "tip", times,
      Eid: r.Eid, tip: remainRow.bagtips,
      reproduced: false };
  let tips = forgeSynthesisShowTips(
    tables, r.table, times);
  if (item.kind === "forgeSynthesisItem2"
      && r.compose.type === 0) {
    const std = tables?.stdItemRow
      ? tables.stdItemRow(r.compose.id)
      : null;
    if (std)
      tips += `\n合成${r.compose.count * times}`
        + `个${std.name}`;
  } else {
    // sztgR(type,id)[0] 名
    const name = r.compose.type === 0
      ? tables?.stdItemRow
          ?.call(tables, r.compose.id)?.name
      : tables?.numericalIcon
          ?.call(tables, r.compose.type)
          ?.name;
    if (name)
      tips += `\n合成${r.compose.count * times}`
        + `个${name}`;
  }
  if (r.clicklimit)
    return { kind: "sendSynthesis",
      Eid: r.Eid, times, tips,
      reproduced: false };
  return { kind: "confirmSynthesis",
    Eid: r.Eid, times, tips,
    reproduced: false };
}

export function forgeSynthesisListItemsFor(
    data) {
  return (info) => {
    const id = info.attrs?.id
      ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    if (id === "TabList")
      return (data?.tabs ?? []).map((d) => ({
        data: d,
        skinName: "SynthesisTabSkin" }));
    if (id === "list") {
      const m =
        /item\[(\d+)\]@SynthesisTabSkin/
        .exec(info.path ?? "");
      if (m) {
        const tab = (data?.tabs ?? [])
          [Number(m[1])];
        return (tab?.secItems ?? []).map(
          (d) => ({ data: d,
            skinName: "SynthesisTab2Skin" }));
      }
      return [];
    }
    if (id === "itemList1")
      return data?.uiType === 1
        ? (data.items ?? []).map((d) => ({
            data: d,
            skinName: "SynthesisItem2Skin" }))
        : [];
    if (id === "itemList2")
      return data?.uiType === 2
        ? (data.items ?? []).map((d) => ({
            data: d,
            skinName: "SynthesisItemSkin" }))
        : [];
    if (id === "costList") {
      const m =
        /item\[(\d+)\]@SynthesisItem2Skin/
        .exec(info.path ?? "");
      if (m && data?.uiType === 1) {
        const it = (data.items ?? [])
          [Number(m[1])];
        return (it?.costItems ?? []).map(
          (d) => ({ data: d,
            skinName:
              "SynthesisItem2CostItemSkin" }));
      }
      return [];
    }
    return null;
  };
}

export function forgeSynthesisSkinSignature(
    data) {
  return data ? JSON.stringify(data,
    (k, v) => k === "row" ? undefined : v)
    : "none";
}

// 把数据赋值到绘制清单:
// tabScroller/TabList+页签
// 条目 (equipName/redPoint/
// 展开 list+子页签) +
// itemScroller1/2 显隐 +
// Item2 条目 (itemData/
// itemName/costList 材料行/
// 三钮/limitLab/三红点) +
// Item 条目 (材料格按
// currentState 显隐/itemData/
// itemName/sure/limitLab/
// redPoint) + isVisible;
// 最后按父链重算
// effectiveVisible。
export function applyForgeSynthesisSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    tabItems: 0, secItems: 0,
    item2Items: 0, itemItems: 0,
    costItems: 0, redDots: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => !host
    ? null
    : list.items.find((i) => i.id === id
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
  const setVisible = (item, visible) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible };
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
        missing: source !== ""
          && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source,
        resolved: null, missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source };
  };
  const applyItemBase = (host, d) => {
    if (!host) return;
    setImage(childOf(host, "itemBg"),
      d.bgSource);
    setImage(childOf(host, "itemIcon"),
      d.iconSource);
    const count = childOf(host, "itemCount");
    setLabel(count, d.countText);
    setVisible(count, d.countVisible);
    setImage(childOf(host, "imgNuBg"),
      d.imgNuSource);
    setVisible(childOf(host, "imgNuBg"),
      d.imgNuVisible);
    setVisible(childOf(host, "compareImg"),
      false);
    setVisible(childOf(host, "bestEquip"),
      false);
    setVisible(childOf(host, "starLabel"),
      false);
    host.runtimeData = {
      ...(host.runtimeData ?? {}),
      assigned: d.assigned,
      missingConf: d.missingConf };
  };
  const applyButton = (host, id, b) => {
    const el = childOf(host, id);
    if (!el) {
      stats.hostMissing.push(id);
      return;
    }
    setVisible(el, b.visible);
    if (el.button)
      el.button = { ...el.button,
        label: b.label };
    el.runtimeData = {
      ...(el.runtimeData ?? {}),
      action: id, label: b.label,
      alpha: b.alpha,
      textColor: b.textColor,
      enabled: b.enabled,
      assigned: b.assigned };
    const labelDisplay =
      childOf(el, "labelDisplay");
    setLabel(labelDisplay, b.label,
      { textColor: b.textColor });
  };
  const applyRed = (host, id, rp) => {
    const el = childOf(host, id);
    if (!el) return;
    setVisible(el, rp.visible);
    if (rp.visible) stats.redDots++;
    el.runtimeData = {
      ...(el.runtimeData ?? {}),
      redImg: rp.redImg,
      unknown: rp.unknown };
  };
  need("tabScroller");
  need("TabList");
  setVisible(need("itemScroller1"),
    data.itemScroller1Visible);
  setVisible(need("itemScroller2"),
    data.itemScroller2Visible);
  need("itemList1");
  need("itemList2");
  const isVis = need("isVisible");
  setLabel(isVis, data.isVisibleText);
  setVisible(isVis, data.isVisibleVisible);
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    const d = r.data;
    setVisible(r, true);
    if (d.kind === "forgeSynthesisTab") {
      stats.tabItems++;
      setLabel(childOf(r, "equipName"),
        d.equipNameText,
        { assigned: d.equipNameAssigned });
      applyRed(r, "redPoint", {
        visible: d.redVisible,
        redImg: null,
        unknown: d.redUnknown });
      // 展开态: clickDown 底图
      // tab_01_3 + 子 list 显隐
      for (const img of list.items.filter(
          (i) => i.tag === "Image"
            && i.path.startsWith(
                `${r.path}@`)
            && i.image?.source
                === "tab_01_3"))
        setVisible(img, d.expanded);
      setVisible(childOf(r, "list"),
        d.expanded);
      r.runtimeData = {
        ...(r.runtimeData ?? {}),
        id: d.id, expanded: d.expanded,
        currentState: d.expanded
          ? "clickDown" : "clickUp" };
    } else if (
        d.kind === "forgeSynthesisSec") {
      stats.secItems++;
      setLabel(childOf(r, "itemName"),
        d.nameText,
        { assigned: d.nameAssigned });
      applyRed(r, "redPoint", {
        visible: d.redVisible,
        redImg: null,
        unknown: d.redUnknown });
      r.runtimeData = {
        ...(r.runtimeData ?? {}),
        id: d.id, index: d.index,
        Uitype: d.Uitype,
        selected: d.selected };
    } else if (
        d.kind === "forgeSynthesisItem2") {
      stats.item2Items++;
      applyItemBase(childOf(r, "itemData"),
        d.item);
      setLabel(childOf(r, "itemName"),
        d.itemNameText,
        { richText: d.itemNameRich,
          assigned: d.itemNameAssigned });
      if (!childOf(r, "costList"))
        stats.hostMissing.push("costList");
      for (const [id, b] of Object.entries(
          d.buttons))
        applyButton(r, id, b);
      const limit = childOf(r, "limitLab");
      setLabel(limit, d.limitLabText,
        { richText: d.limitLabRich });
      setVisible(limit, d.limitLabVisible);
      for (const [id, rp] of Object.entries(
          d.redPoints))
        applyRed(r, id, rp);
      r.runtimeData = {
        ...(r.runtimeData ?? {}),
        Eid: d.Eid,
        mergeOpen: d.mergeOpen };
    } else if (
        d.kind === "forgeSynthesisCost") {
      stats.costItems++;
      const icon = childOf(r, "iconImg");
      setImage(icon, d.iconSource);
      setVisible(icon, d.iconVisible);
      setLabel(childOf(r, "costName"),
        d.costNameText,
        { richText: d.costNameRich,
          assigned: d.costNameAssigned,
          have: d.have, enough: d.enough });
      r.runtimeData = {
        ...(r.runtimeData ?? {}),
        type: d.type, id: d.id,
        count: d.count,
        missingConf: d.missingConf };
    } else if (
        d.kind === "forgeSynthesisItem") {
      stats.itemItems++;
      d.materials.forEach((m, i) => {
        const host = childOf(
          r, `item${i + 1}`);
        applyItemBase(host, m.item);
        setLabel(childOf(r, `name${i + 1}`),
          m.nameText,
          { richText: m.nameRich,
            assigned: m.nameAssigned,
            have: m.have,
            enough: m.enough });
      });
      // currentState itemN: 超出
      // 材料数的格整组隐
      for (let n = d.materials.length + 1;
           n <= 4; n++) {
        const host = childOf(r, `item${n}`);
        if (!host) continue;
        const parentPath = host.path.slice(
          0, Math.max(
            host.path.lastIndexOf("/"),
            host.path.lastIndexOf("@")));
        for (const el of list.items.filter(
            (i) => i.path.startsWith(
              `${parentPath}/`)))
          setVisible(el, false);
      }
      applyItemBase(childOf(r, "itemData"),
        d.item);
      setLabel(childOf(r, "itemName"),
        d.itemNameText,
        { richText: d.itemNameRich,
          assigned: d.itemNameAssigned });
      applyButton(r, "sure",
        d.buttons.sure);
      const limit = childOf(r, "limitLab");
      setLabel(limit, d.limitLabText,
        { richText: d.limitLabRich });
      setVisible(limit, d.limitLabVisible);
      applyRed(r, "redPoint",
        d.redPoints.redPoint);
      r.runtimeData = {
        ...(r.runtimeData ?? {}),
        Eid: d.Eid,
        currentState: d.currentState,
        mergeOpen: d.mergeOpen };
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
