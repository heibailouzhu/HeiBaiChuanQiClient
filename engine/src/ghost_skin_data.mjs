// 神魔面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第三十三步, 系统面板): 把
// 神魔等级/祝福 (31/1 GhostStore) +
// demonsbody/demonslevel/demonsconst/
// DemonsReplace 四表 + 转生/背包结晶数/
// 余额/开服天数按旧 view 赋值规则喂给
// GhostSkin 绘制清单; 四页签 optTab
// (TradeLineTabSkin, 渲染器旧 open 代码
// 指定 TradeLineTabView)、神魔行
// info1_List (ResonateItemSkin, 渲染器
// ResonateItemRender)、消耗 listCost
// (FourImagesCostItemSkin, 渲染器旧代码
// 指定 FourImagesCostItem)、共鸣行
// info2_list/称号属性行 info3_list
// (ResonateItem2Skin, 渲染器
// ResonateItem2Render) 本层 listItemsFor
// 展开。主入口是 GhostView/GhostSkin
// 四页签 (神魔之体/共鸣/说明/保险),
// RoleGhostView/RoleGhostSkin 是角色页
// 神魔节 (Lv1-5+总等级+前往升级钮),
// 非本面板, 只在头注标注不赋值。
// 规则核旧 main.min.js 原文件 GhostView
// (initUI/open/updateView/updatelistCost/
// onBarItemTap/onGetProps/getCostObj/
// clickFunction/upPost/upPost2/autoUpPost/
// post_31_2) / ResonateItemRender.
// dataChanged·isAuto / ResonateItem2Render.
// dataChanged / TradeLineTabView.dataChanged
// / FourImagesCostItem.dataChanged /
// ItemBase.dataChanged / GetPropsView.
// getPropsTxt / GhostMgr.getRed (ghost.mjs
// 已复刻) / AttributeData.
// getItemAttStrByType (无参 n=0, 复用
// meridian 层 meridianAttrLine) /
// CommonUtils.overLength·overLengthChange
// (复用 strengthen 层) / CrmPU 语言串
// (Ghost_TITLE「神魔」/TABl「神魔之体」
// (拼写怪癖)/TAB2「神魔共鸣」/TAB3
// 「神魔说明」/TAB4「神魔保险」/DESC/
// DESC2/DESC3「Lv.%s」/DESC4/DESC5/
// DESC6/DESC7/DESC8/DESC9/DESC10/
// DESC11「当前成功率：」/DESC13/Btn
// 「修 炼」/Btn2「前往领取」/Btn4
// 「自动修炼」/Btn5「取消自动」/
// Common_155「获取道具」/Omission_txt103
// 「吸血」->txt104「吸血效果」):
// - open: selectIdx=0, checkYes.selected
//   先假; DemonsReplaceConfig 遍历取末行,
//   lbMoney=「使用元宝代替{name}，{price}
//   元宝/个」 (StdItems 缺行旧解引用抛错,
//   本层 missingConf 计数不赋); 静态文案
//   info1_desc1=DESC、info1_desc3=DESC4、
//   txt_get=「获取道具」(后被 getPropsTxt
//   覆盖)、info2_desc1=DESC5、info3_desc
//   =DESC6、info3_desc2=DESC7、info3_desc4
//   =DESC8、info3_desc5=DESC9、info4_desc
//   =DESC10 富文本、info4_desc1=
//   demonspoints 富文本、receiveBtn=
//   「前往领取」; optTab 四项 {id1-4,
//   name 页签名}, TradeLineTabView 只赋
//   label=data.name。info2_list 逐
//   demonslevelConfig[0] 行 (等级升序)
//   拼 text0+「，」(0xe5ddcf)+text1
//   (kind1 同级行缺失旧 o.text 抛错中断
//   open, 本层 missingConf 计数、该行只
//   出 kind0 段); info3_list=titleattr
//   字符串表原样。ResonateItem2Render:
//   label.textFlow=qYVI(data) 富文本。
//   配置未喂时静态文案/页签仍赋 (旧 open
//   恒赋), 行/共鸣/说明列表不喂计数。
// - updateView: group1-4 显隐=selectIdx
//   0-3; dotImage 先隐; 遍历
//   demonsbodyConfig pos 升序: 有 info 且
//   nLv 真值取 body[pos][nLv] 行、isRed
//   恒假, 否则 nLv=0、nBless 取 info 或
//   0、取 body[pos][0] 行、isRed=getRed
//   (pos) 且真时 dotImage 显。attr=
//   getItemAttStrByType(attr[0],attr),
//   type79 时「吸血」替换「吸血效果」
//   (只首处); 行缺失/attr 空旧 i.name/
//   attr[0].type 解引用抛错中断, 本层
//   missingConf 计数、attr 空串 name
//   不赋。转生/结晶数未喂时 isRed 未知
//   透出 null 计数、红点按假显形 (旧恒
//   有属性/背包)。共鸣 l=各 pos 最小
//   nLv (任一未激活 l=0; 全激活才 min;
//   l 初值 999 配置为空/行全缺时残留
//   怪癖照录)、p=最大 nLv, 加成=
//   (l?level[0][l].attr[0].value:0)+
//   (p?level[1][p].attr[0].value:0)
//   行缺失该项 0; info1_desc2/
//   info2_desc2/info3_desc1 同赋 DESC2
//   富文本 (l/p/加成 0x28ee01)。
// - group4 保险页逐 pos (getChildByName):
//   img{pos}.source=「t_shenmo_」+pos
//   (皮肤默认同值照赋)、bar{pos}.value=
//   nBless/maximum=10000 (thumb 宽按
//   Egret ProgressBar 公式比例缩放清单
//   矩形, labelDisplay 文案公式未核
//   unassigned 计数)、lab{pos}=
//   「当前成功率：」+d+「%」, d=
//   nBless>=10000?100:40+0.1*floor
//   (nBless/100) (浮点拼串照录)。
// - 消耗区 (updateView 尾, i 为循环末行
//   泄漏的最后一 pos 当前行怪癖照录):
//   info1_Item 皮肤 visible=false 且旧
//   从不显形 (item0/item1 与 itemName0/1
//   赋值后仍隐, 照录); 逐 cfgCur.cost
//   下标 f: item{f}.data=cost 项
//   (ItemBase: type0 StdItems 品质底
//   quality_{showQuality}/icon/count>1
//   overLength 数量/iseffect yan_ 图,
//   其余 type NumericalIcon[type] 图标
//   +quality_0 底, itemEff 特效不复刻
//   计数); type 真值时 cfgCur=i、
//   itemName=sztgR(type)[0] 名 (本层
//   costNameIcon(type,id).name, 其余
//   type 忽略 id) 色 GOODS_COLOR[0];
//   type0 时 itemId=cost.id、itemName=
//   StdItems 名色 GOODS_COLOR
//   [showQuality]、txt_get 走
//   getPropsTxt(itemId): GetItemRoute
//   Config 无行隐, openParam 且开服
//   天数<openDay 隐 (开服天数未喂未知
//   计数不冒充), Route 且 itemstr 真
//   显且文案 itemstr 下划线链接, 否则
//   隐。cfgCur 只在遇 type 真值 cost
//   时才赋值 (全 type0 时 listCost 不
//   更新怪癖照录, 本层 costs 空+
//   cfgCurStale 显形); listCost=
//   cfgCur.cost 全表, FourImagesCostItem:
//   txtCost=overLengthChange(余额)+「/」
//   +overLengthChange(count) 色够
//   0x28ee01/不够 0xe50000 尾 0xe0ae75,
//   iconGoods=convertItemIcon 图标+"" 
//   (costNameIcon.icon), 余额 balanceFor
//   (type,id) 注入未知记 0+计数显形。
// - 神魔行 ResonateItemRender: button=
//   「修 炼」, button2=自动中本 pos
//   「取消自动」否则「自动修炼」
//   (autoPos 注入), nameImage.source=
//   「sm_t」+id, totallyImage.visible=
//   nBless>=10000, lvLabel=「Lv.」+nLv,
//   attrLabel=attr, dotImage.visible=
//   isRed (未知 null 按假显形计数)。
// - checkYes.selected=open 复位假, 切片
//   以 ghostUi.useYuanbao 注入; 勾选态
//   CheckBox3 down 态 forge_gou2/up 态
//   forge_gou1 换图 (同仓库层口径)。
// 副作用不复刻 (交互层): 修炼/自动修炼
// 发 31/2 与 150ms 定时、GhostAutoView
// 自动目标窗、获取途径窗 GaimItemWin、
// receiveBtn 开 VipView、消耗/物品
// hover tips、post_31_2 payResultMC
// 成功失败特效、页签点击切换 (本层
// tabIndex 注入), 覆盖层只读赋值不发包。
// 未赋值计数: GhostAutoView 窗、获取
// 途径/VipView 窗、payResultMC 特效、
// ItemBase itemEff 特效、ProgressBar
// labelDisplay 文案。旧死代码/怪癖:
// TABl 拼写、info1_Item 永隐、cfgCur
// 末行泄漏、l=999 残留、DESC6 与
// DESC5 同文案照录。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数。
import { resolveSource } from "./exml.mjs";
import { meridianAttrLine }
  from "./meridian_skin_data.mjs";
import { strengthenOverLength }
  from "./strengthen_skin_data.mjs";
import { GOODS_COLOR } from "./drop.mjs";
import { ghostSuccessPct, GHOST_BLESS_MAX }
  from "./ghost.mjs";

export const GHOST_TABS = ["神魔之体", "神魔共鸣",
  "神魔说明", "神魔保险"];
const DESC = "神魔之体满级10级，成功率40%，"
  + "成功+1，失败清零！";
const DESC4 = "神魔之体修炼每级消耗均为一颗";
const DESC5 = "所有神魔条目达标、单个神魔提升"
  + "更高级，都可获额外攻魔道上限！";
const DESC7 = "五个神魔全部10级会得到稀有称号！"
  + "（邮件发放）";
const DESC10 = "|C:0xeee104&T:神魔原几率为40%，"
  + "为了防止玩家脸黑设定保险机制！|\n"
  + "每修炼|C:0x28ee01&T:1|次增加"
  + "|C:0x28ee01&T:5|点祝福值，"
  + "|C:0x28ee01&T:100|点祝福值提高"
  + "|C:0x28ee01&T:0.1%|几率！\n"
  + "积累|C:0x28ee01&T:10000|祝福值则每次"
  + "升级必定|C:0x28ee01&T:100%|成功！"
  + "祝福值只增不减";

// 富文本 |C:0x..&T:..| 解析: 纯文本+分段
// (旧 hETx.qYVI; 无标记段色 null)
export function ghostRichSegments(raw) {
  if (raw == null) return { text: null, segments: [] };
  const segments = [];
  const re = /\|C:(0x[0-9a-fA-F]+)&T:([^|]*)\|/g;
  let last = 0, m;
  const s = String(raw);
  while ((m = re.exec(s))) {
    if (m.index > last)
      segments.push({ text: s.slice(last, m.index),
        color: null });
    segments.push({ text: m[2], color: m[1] });
    last = m.index + m[0].length;
  }
  if (last < s.length)
    segments.push({ text: s.slice(last), color: null });
  return { text: segments.map((x) => x.text).join(""),
           segments };
}

// CommonUtils.overLength 照录 (ItemBase 数量)
export function ghostOverLength(e) {
  if (e < 1e5) return `${Math.floor(e)}`;
  if (e > 1e8)
    return `${Math.floor(10 * (e / 1e8)) / 10}亿`;
  return `${Math.floor(10 * (e / 1e4)) / 10}万`;
}

const colorHex = (n) => n == null ? null
  : `0x${n.toString(16)}`;

// store: GhostStore 形 (entry/getRed/loaded,
// 须已注入配置供 getRed); tables:
// ConfigTables 形 (ghostPosList/ghostBodyRow/
// ghostLevelRow/ghostLevelRows/
// ghostConstConfig/ghostReplaceConfig/
// costNameIcon/itemView/getItemRouteRow);
// tabIndex 页签 0-3; circle 转生;
// itemCount 背包神魔结晶数; balanceFor
// (type,id)->余额|null; sectionOpenDay
// 开服天数; checkYes 元宝代替勾选;
// autoPos 自动修炼中 pos
export function ghostSkinData({
  store = null, tables = null, tabIndex = 0,
  circle = null, itemCount = null,
  balanceFor = null, sectionOpenDay = null,
  checkYes = false, autoPos = null,
} = {}) {
  const tab = tabIndex >= 0 && tabIndex <= 3
    ? tabIndex : 0;
  const data = {
    loaded: !!store?.loaded, tabIndex: tab,
    title: "神魔",
    tabs: GHOST_TABS.map((name, i) => ({
      kind: "ghostTab", id: i + 1, name })),
    groupVisible: [0, 1, 2, 3].map((i) => i === tab),
    desc1: DESC, desc3: DESC4,
    info2Desc1: DESC5, info3Desc: DESC5,
    info3Desc2: DESC7, info3Desc4: "激活称号：",
    info3Desc5: "称号激活属性奖励：",
    info4Desc: ghostRichSegments(DESC10),
    info4Desc1: null, receiveLabel: "前往领取",
    lbMoney: null, checkYes: !!checkYes,
    rows: [], resonance: null, desc2: null,
    dotVisible: false, redUnknown: 0,
    info2Items: [], info3Items: [],
    costs: [], cfgCurPos: null, cfgCurStale: false,
    itemSlots: [], itemId: 0,
    txtGet: { text: "获取道具", visible: true,
              underline: false },
    txtGetUnknown: 0, balanceUnknown: 0,
    missingConf: 0,
    // GhostAutoView 窗/获取途径·VipView 窗/
    // payResultMC 特效/ItemBase itemEff 特效/
    // ProgressBar labelDisplay 文案
    unassigned: 5,
  };
  if (!tables?.ghostPosList) return data;
  // 元宝代替文案 (open, 末行)
  const replace = tables.ghostReplaceConfig?.()
    ?? null;
  if (replace?.itemName != null
      && replace.price != null)
    data.lbMoney = `使用元宝代替${replace.itemName}`
      + `，${replace.price}元宝/个`;
  else if (replace) data.missingConf++;
  const gconst = tables.ghostConstConfig?.() ?? {};
  data.info4Desc1 = gconst.demonspoints != null
    ? ghostRichSegments(gconst.demonspoints) : null;
  // 共鸣说明行 (open, kind0 逐级拼 kind1)
  const levelRows = tables.ghostLevelRows?.(0) ?? [];
  data.info2Items = levelRows.map((row, index) => {
    const other = tables.ghostLevelRow(1, row.level);
    if (!other) data.missingConf++;
    const raw = `${row.text ?? ""}`
      + "|C:0xe5ddcf&T:，|"
      + (other ? `${other.text ?? ""}` : "");
    const rich = ghostRichSegments(raw);
    return { kind: "ghostResonate", index,
             level: row.level, raw,
             text: rich.text, segments: rich.segments };
  });
  data.info3Items = (gconst.titleattr ?? [])
    .map((raw, index) => {
      const rich = ghostRichSegments(raw);
      return { kind: "ghostTitleAttr", index,
               raw: `${raw}`, text: rich.text,
               segments: rich.segments };
    });
  // 神魔行 + 共鸣派生 (updateView)
  const ctx = { circle, itemCount };
  let l = 999, p = 0, lastRow = null, lastPos = null;
  for (const pos of tables.ghostPosList()) {
    const info = store?.entry?.(pos) ?? null;
    const owned = !!info?.nLv;
    const nLv = owned ? info.nLv : 0;
    const nBless = info?.nBless ?? 0;
    const row = tables.ghostBodyRow(pos, nLv);
    let attr = "", name = null;
    if (!row?.attr?.[0]) data.missingConf++;
    else {
      attr = meridianAttrLine(row.attr[0], row.attr,
        false);
      if (row.attr[0].type === 79)
        attr = attr.replace("吸血", "吸血效果");
      name = row.name ?? null;
    }
    if (owned) {
      if (row) {
        if (nLv < l) l = nLv;
        if (nLv > p) p = nLv;
      }
    } else l = 0;
    let isRed = false;
    if (!owned) {
      isRed = store?.getRed?.(pos, ctx) ?? null;
      if (isRed == null) data.redUnknown++;
      if (isRed) data.dotVisible = true;
    }
    lastRow = row; lastPos = pos;
    data.rows.push({
      kind: "ghostItem", id: pos, pos, name,
      nLv, nBless, attr, isRed,
      nameSource: `sm_t${pos}`,
      totallyVisible: nBless >= GHOST_BLESS_MAX,
      lvText: `Lv.${nLv}`,
      buttonLabel: "修 炼",
      button2Label: autoPos === pos
        ? "取消自动" : "自动修炼",
      auto: autoPos === pos,
      imgSource: `t_shenmo_${pos}`,
      barValue: nBless, barMaximum: GHOST_BLESS_MAX,
      successText: `当前成功率：`
        + `${ghostSuccessPct(nBless)}%`,
    });
  }
  const bonusMin = l
    ? tables.ghostLevelRow(0, l)?.attr?.[0]?.value
      ?? 0 : 0;
  const bonusMax = p
    ? tables.ghostLevelRow(1, p)?.attr?.[0]?.value
      ?? 0 : 0;
  data.resonance = { minLv: l, maxLv: p,
    bonusMin, bonusMax, bonus: bonusMin + bonusMax };
  const desc2Raw = "当前所有神魔均达"
    + `|C:0x28ee01&T:${l}|级，最高`
    + `|C:0x28ee01&T:${p}|级，额外获得攻魔道上限：`
    + `|C:0x28ee01&T:+${bonusMin + bonusMax}|`;
  data.desc2 = ghostRichSegments(desc2Raw);
  // 消耗区: cfgCur 为末 pos 当前行 (泄漏怪癖)
  if (lastRow) {
    data.cfgCurPos = lastPos;
    const cost = lastRow.cost ?? [];
    let cfgCurAssigned = false;
    cost.forEach((c, f) => {
      const nameIcon = tables.costNameIcon?.(
        c.type, c.id) ?? { name: null, icon: null };
      const slot = {
        index: f, type: c.type, id: c.id,
        count: c.count, name: null, nameColor: null,
        bgSource: null, iconSource: null,
        countText: c.count > 1
          ? ghostOverLength(c.count) : "",
        nuSource: "", nuVisible: false,
        missingConf: false,
      };
      if (c.type) {
        cfgCurAssigned = true;
        slot.name = nameIcon.name;
        slot.nameColor = colorHex(GOODS_COLOR[0]);
        slot.bgSource = "quality_0";
        slot.iconSource = nameIcon.icon != null
          ? `${nameIcon.icon}` : null;
        if (nameIcon.name == null
            || nameIcon.icon == null) {
          slot.missingConf = true;
          data.missingConf++;
        }
      } else {
        data.itemId = c.id;
        const view = tables.itemView?.(c.id) ?? null;
        if (view) {
          slot.name = view.name;
          slot.nameColor = colorHex(
            GOODS_COLOR[view.quality] ?? GOODS_COLOR[0]);
          slot.bgSource = `quality_${view.quality}`;
          slot.iconSource = view.icon != null
            ? `${view.icon}` : null;
          slot.nuSource = view.iseffect
            ? `yan_${view.iseffect}` : "";
          slot.nuVisible = !!view.iseffect;
          // txt_get (GetPropsView.getPropsTxt)
          const route = tables.getItemRouteRow?.(c.id)
            ?? null;
          if (!route) {
            data.txtGet = { text: null, visible: false,
                            underline: false };
          } else if (route.openParam?.openDay) {
            if (sectionOpenDay == null) {
              data.txtGetUnknown++;
              data.txtGet = { text: null,
                visible: null, underline: false };
            } else if (sectionOpenDay
                < route.openParam.openDay) {
              data.txtGet = { text: null,
                visible: false, underline: false };
            } else if (route.Route && route.itemstr) {
              data.txtGet = { text: route.itemstr,
                visible: true, underline: true };
            } else {
              data.txtGet = { text: null,
                visible: false, underline: false };
            }
          } else if (route.Route && route.itemstr) {
            data.txtGet = { text: route.itemstr,
              visible: true, underline: true };
          } else {
            data.txtGet = { text: null,
              visible: false, underline: false };
          }
        } else {
          slot.missingConf = true;
          data.missingConf++;
        }
      }
      if (f < 2) data.itemSlots.push(slot);
    });
    if (cfgCurAssigned) {
      data.costs = cost.map((c) => {
        const rawHave = balanceFor
          ? balanceFor(c.type, c.id) : null;
        const haveKnown = rawHave != null;
        if (!haveKnown) data.balanceUnknown++;
        const have = haveKnown ? rawHave : 0;
        const enough = have >= c.count;
        const icon = tables.costNameIcon?.(
          c.type, c.id)?.icon ?? null;
        if (icon == null) data.missingConf++;
        const haveText = strengthenOverLength(have);
        const needText = strengthenOverLength(c.count);
        return {
          kind: "ghostCost", type: c.type, id: c.id,
          count: c.count, have, haveKnown, enough,
          text: `${haveText}/${needText}`,
          segments: [
            { text: haveText,
              color: enough ? "0x28ee01" : "0xe50000" },
            { text: `/${needText}`, color: "0xe0ae75" }],
          iconSource: icon != null ? `${icon}` : null,
          missingConf: icon == null,
        };
      });
    } else data.cfgCurStale = true;
  }
  return data;
}

// 给 buildDrawList 的 listItemsFor: optTab
// 喂页签 (皮肤 EXML 写 TradeLineTabSkin)、
// info1_List 喂神魔行 (EXML 写
// ResonateItemSkin)、listCost 喂消耗项
// (渲染器旧代码指定 FourImagesCostItem)、
// info2_list/info3_list 喂共鸣/称号属性行
// (EXML 写 ResonateItem2Skin)
export function ghostListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag === "TabBar" && id === "optTab")
      return (data?.tabs ?? []).map((d) => ({
        data: d, skinName: "TradeLineTabSkin" }));
    if (info.tag !== "List") return null;
    if (id === "info1_List")
      return (data?.rows ?? []).map((d) => ({
        data: d, skinName: "ResonateItemSkin" }));
    if (id === "listCost")
      return (data?.costs ?? []).map((d) => ({
        data: d, skinName: "FourImagesCostItemSkin" }));
    if (id === "info2_list")
      return (data?.info2Items ?? []).map((d) => ({
        data: d, skinName: "ResonateItem2Skin" }));
    if (id === "info3_list")
      return (data?.info3Items ?? []).map((d) => ({
        data: d, skinName: "ResonateItem2Skin" }));
    return null;
  };
}

export function ghostSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 页签/四组显隐/
// 静态文案/共鸣文案/神魔行/消耗项与
// info1_Item 槽 (永隐照录)/保险页
// img·bar·lab/红点/勾选/领取钮,
// 最后按父链重算 effectiveVisible。
export function applyGhostSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    tabItems: 0, ghostItems: 0, costItems: 0,
    resonateItems: 0, titleAttrItems: 0,
    redDots: 0, barItems: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    missingConf: data.missingConf ?? 0,
    redUnknown: data.redUnknown ?? 0,
    balanceUnknown: data.balanceUnknown ?? 0,
    txtGetUnknown: data.txtGetUnknown ?? 0,
    loaded: data.loaded, tabIndex: data.tabIndex,
    cfgCurStale: data.cfgCurStale ?? false,
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const byName = (name) => list.items.find(
    (i) => i.attrs?.name === name) ?? null;
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id
      && (i.path.startsWith(`${host.path}@`)
        || i.path.startsWith(`${host.path}/`))) ?? null;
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
      if (resolved) stats.sourceHit++;
      else if (source !== "") stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source, resolved: null,
        missing: null, sourceEmpty: source === "" };
    }
    item.runtimeData = { ...(item.runtimeData ?? {}),
      source };
  };
  const setButton = (item, label) => {
    if (!item || label == null) return;
    setLabel(childOf(item, "labelDisplay"), label);
    if (item.button)
      item.button = { ...item.button, label };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      label };
  };

  // 展开项: 页签/神魔行/消耗/共鸣/称号属性
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "ghostTab") {
      stats.tabItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        id: d.id, selected: d.id - 1 === data.tabIndex };
      setLabel(childOf(r, "label"), d.name);
    } else if (d.kind === "ghostItem") {
      stats.ghostItems++;
      if (d.isRed) stats.redDots++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        id: d.id, nLv: d.nLv, nBless: d.nBless,
        name: d.name, isRed: d.isRed, auto: d.auto };
      setVisible(r, true);
      setImage(childOf(r, "nameImage"), d.nameSource);
      setLabel(childOf(r, "lvLabel"), d.lvText);
      setLabel(childOf(r, "attrLabel"), d.attr);
      setVisible(childOf(r, "totallyImage"),
        d.totallyVisible);
      setVisible(childOf(r, "dotImage"), !!d.isRed,
        { isRed: d.isRed });
      setButton(childOf(r, "button"), d.buttonLabel);
      setButton(childOf(r, "button2"),
        d.button2Label);
    } else if (d.kind === "ghostCost") {
      stats.costItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, id: d.id, count: d.count,
        have: d.have, haveKnown: d.haveKnown,
        enough: d.enough };
      setVisible(r, true);
      setLabel(childOf(r, "txtCost"), d.text,
        { segments: d.segments });
      setImage(childOf(r, "iconGoods"), d.iconSource);
    } else if (d.kind === "ghostResonate"
        || d.kind === "ghostTitleAttr") {
      if (d.kind === "ghostResonate")
        stats.resonateItems++;
      else stats.titleAttrItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        index: d.index, raw: d.raw };
      setVisible(r, true);
      setLabel(childOf(r, "label"), d.text,
        { segments: d.segments });
    }
  }
  // 四组显隐 + 页签选中 + 红点
  for (let i = 0; i < 4; i++) {
    const group = byId(`group${i + 1}`);
    if (!group) stats.hostMissing.push(`group${i + 1}`);
    else setVisible(group, data.groupVisible[i]);
  }
  const optTab = byId("optTab");
  if (!optTab) stats.hostMissing.push("optTab");
  else optTab.runtimeData = {
    ...(optTab.runtimeData ?? {}),
    selectedIndex: data.tabIndex };
  setVisible(byId("dotImage"), data.dotVisible,
    { redUnknown: data.redUnknown });
  // 静态/共鸣文案
  for (const [id, text, extra] of [
      ["info1_desc1", data.desc1, {}],
      ["info1_desc3", data.desc3, {}],
      ["info1_desc2", data.desc2?.text ?? null,
        { segments: data.desc2?.segments ?? null,
          resonance: data.resonance }],
      ["info2_desc1", data.info2Desc1, {}],
      ["info2_desc2", data.desc2?.text ?? null,
        { segments: data.desc2?.segments ?? null }],
      ["info3_desc", data.info3Desc, {}],
      ["info3_desc1", data.desc2?.text ?? null,
        { segments: data.desc2?.segments ?? null }],
      ["info3_desc2", data.info3Desc2, {}],
      ["info3_desc4", data.info3Desc4, {}],
      ["info3_desc5", data.info3Desc5, {}],
      ["info4_desc", data.info4Desc?.text ?? null,
        { segments: data.info4Desc?.segments ?? null }],
      ["info4_desc1", data.info4Desc1?.text ?? null,
        { segments: data.info4Desc1?.segments ?? null }],
      ["lbMoney", data.lbMoney, {}]]) {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    else setLabel(item, text, extra);
  }
  // txt_get (open 文案 + getPropsTxt 覆盖)
  const txtGet = byId("txt_get");
  if (!txtGet) stats.hostMissing.push("txt_get");
  else {
    setLabel(txtGet, data.txtGet?.text ?? null,
      { underline: data.txtGet?.underline ?? false,
        txtGetUnknown: data.txtGetUnknown });
    setVisible(txtGet, data.txtGet?.visible ?? null);
  }
  // 元宝代替勾选 (CheckBox3 down/up 换图)
  const checkYes = byId("checkYes");
  if (!checkYes) stats.hostMissing.push("checkYes");
  else {
    checkYes.runtimeData = {
      ...(checkYes.runtimeData ?? {}),
      selected: data.checkYes };
    const icon = childOf(checkYes, "iconDisplay");
    if (!icon) stats.hostMissing.push("checkYes/iconDisplay");
    else setImage(icon,
      data.checkYes ? "forge_gou2" : "forge_gou1");
  }
  setButton(byId("receiveBtn"), data.receiveLabel);
  // info1_Item 槽 (组永隐照录, 赋值仍做)
  const info1Item = byId("info1_Item");
  if (!info1Item) stats.hostMissing.push("info1_Item");
  else {
    info1Item.runtimeData = {
      ...(info1Item.runtimeData ?? {}),
      unassignedVisible: true,
      cfgCurPos: data.cfgCurPos,
      cfgCurStale: data.cfgCurStale };
    for (const slot of data.itemSlots) {
      const host = byName(`item${slot.index}`);
      const nameLabel = byName(`itemName${slot.index}`);
      if (!host) {
        stats.hostMissing.push(`item${slot.index}`);
        continue;
      }
      host.runtimeData = { ...(host.runtimeData ?? {}),
        type: slot.type, id: slot.id,
        count: slot.count,
        missingConf: slot.missingConf };
      setImage(childOf(host, "itemBg"), slot.bgSource);
      setImage(childOf(host, "itemIcon"),
        slot.iconSource);
      setLabel(childOf(host, "itemCount"),
        slot.countText);
      const nu = childOf(host, "imgNuBg");
      setImage(nu, slot.nuSource);
      setVisible(nu, slot.nuVisible);
      setVisible(childOf(host, "bestEquip"), false);
      setVisible(childOf(host, "starLabel"), false);
      setVisible(childOf(host, "compareImg"), false);
      if (nameLabel)
        setLabel(nameLabel, slot.name,
          { color: slot.nameColor });
    }
  }
  // 保险页 img/bar/lab (getChildByName)
  for (const row of data.rows) {
    const img = byName(`img${row.pos}`);
    const bar = byName(`bar${row.pos}`);
    const lab = byName(`lab${row.pos}`);
    if (!img || !bar || !lab) {
      stats.hostMissing.push(`group4:${row.pos}`);
      continue;
    }
    stats.barItems++;
    setImage(img, row.imgSource);
    setLabel(lab, row.successText);
    bar.runtimeData = { ...(bar.runtimeData ?? {}),
      value: row.barValue, maximum: row.barMaximum,
      unassignedLabel: true };
    const thumb = childOf(bar, "thumb");
    if (thumb) {
      const pct = Math.max(0, Math.min(1,
        row.barValue / row.barMaximum));
      thumb.rect = { ...thumb.rect,
        width: bar.rect.width * pct };
      thumb.runtimeData = {
        ...(thumb.runtimeData ?? {}),
        value: row.barValue,
        maximum: row.barMaximum, pct };
    }
  }
  // effectiveVisible 按父链重算 (同 skill 层)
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
      if (parent && parent !== item) return parent;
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
