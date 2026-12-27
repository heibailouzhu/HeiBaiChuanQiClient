// 强化面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第二十七步, 角色子面板第二个,
// 仿 title/role/shop_skin_data.mjs 范式): 把
// StrengthenStore 装备强化 (type1 八部位) +
// EquipStrengthenConfig/AttrLookupConfig[1]
// 配置 + 余额查询按旧 view 赋值规则喂给
// StrengthenSkin 绘制清单; itemList/ListCost
// 的 itemRenderer 旧在 open 代码里指定
// (StrengthenAttrItemView/FourImagesCostItem),
// 本层 listItemsFor 以 entry.skinName 展开
// 对应皮肤 (StrengthenAttrItemSkin/
// FourImagesCostItemSkin)。
// 规则核旧 main.min.js 原文件 StrengthenView
// (活路径 open/updateData/updateConsume/
// onClick) / StrengthenItemSlot.setData /
// StrengthenAttrItemView.dataChanged /
// FourImagesCostItem.dataChanged /
// FourImagesData.convertItemIcon /
// CommonUtils.overLengthChange /
// ZAJw.MPDpiB 余额分发 / BagMgr.
// getItemCountById / CrmPU 语言串
// (Omission_txt43 八部位 icon+名、
// Omission_txt4「消耗」、Common_154「部位」、
// Common_155「获取道具」、Common_1「级」、
// Chine_Wan/Yi):
// - open 首次: txt_consume.text=「消耗」、
//   txt_get=下划线链接「获取道具」; 两者与
//   txt_consume2/img_money 在皮肤里 visible=
//   false 且活路径从不打开 (赋值了也看不见,
//   照录); txt_get 皮肤默认显, 满级时随
//   group2 一起隐。strengthen_name 活路径
//   从不赋值 (皮肤空 source 照旧)。
// - updateData: dic[Equip] 不存在整段跳过,
//   只剩 updateConsume 查 config[-1][1] 无行
//   无操作, 皮肤默认态 (txt_max 显「强化已达
//   最高等级」、部位槽皮肤默认「鞋子」)。
//   存在时先逐槽 setData(txt43[r] icon/名,
//   e[r].lv) -> txtAdd="+"+lv; 同时找最低 lv
//   (严格 <, 首个最低胜): selectPosLv=最低
//   lv, selectPos=其 pos (最低在首槽或全等
//   时保持初值 pos1), a=最低下标-1 (全等/
//   首槽最低时 a=7)。条目<8 旧在循环里解
//   引用 e[r].lv 抛错中断 (Store 对 Equip
//   补位到 8, 正常不可达), 本层照录部分
//   赋值+truncated 计数。空数组旧 e[0].lv
//   抛错, 同 truncated 口径。
// - 选中部位变化播特效: updatePos>-1 且 !=
//   selectPos 时旧只赋完八槽就 playMC 返回
//   (eff_qh, 播完 stopMC 再 updateData 全量),
//   其间 selectImg/描述/属性/消耗保持旧值。
//   本层 updatePos 参数模拟该瞬态
//   (mcPlaying 显形, 其余字段 null 不冒充);
//   缺省 -1 为播完/首次打开的稳态。
// - 八槽轮转定位: 槽 l=(selectPos-1+r)%8
//   移到 pointAry[r] (皮肤 icon_0..7 设计
//   坐标), 即选中槽恒到顶部 point0 的
//   qh_icon_xz 框下, 其余按序轮转。apply
//   按 icon_group 原点+point 移槽及子树。
// - AttrLookupConfig[1] (h) 存在才继续:
//   selectImg/selectName 取 h.name 中
//   +equipid==selectPos 首行 equippc;
//   txt_desc=部位名+「部位:」+最低lv+「级」,
//   txt_desc2=(最低lv+1)+「级」 (满级也赋,
//   随 group2 隐); 下一级行 c=config
//   [selectPos][最低lv+1] 缺失=满级:
//   txt_max.visible=!c, group2.visible=c
//   存在。当前行 u 取 e[a] (最低部位的
//   前一槽, 全等时尾槽 pos8) 的
//   config[n.pos][n.lv]——与选中部位不是
//   同一部位, 怪癖照录; lv0 无配置行 u
//   缺失。属性行逐 h.attrnew {des,att}:
//   u 在: desc1=des+":"+(双 att? min-max :
//   "+"+值), desc2=c 在时同式取 c 值否则
//   null; u 缺 c 在: desc1=des+":0";
//   u/c 双缺: desc1/desc2 沿用上一行
//   (旧 f/v 循环外声明不重置, 首行双缺
//   desc1=undefined) 照录。值取 attrnew
//   按 type 建表, 缺 type/值 0 记 0。
//   h 缺失时 selectImg/描述/属性/满级显隐
//   全不赋值 (皮肤默认), 只剩槽+消耗。
// - updateConsume (updateData 尾, MC 瞬态
//   除外): 下一级行在才赋 ListCost=其 cost
//   全表 + txt_consume2 只看 cost[0] 的
//   背包数量/需求 (getItemCountById 只查
//   背包不分 type, 色够 0x2eb52d/不够
//   0xe50000, 尾 0xE0AE75; 皮肤隐照录);
//   下一级行缺失 (满级) ListCost 与
//   txt_consume2 保持旧值不清空, 本层
//   costs 空+consumeStale 显形不冒充。
// - 消耗项 FourImagesCostItem: txtCost=
//   overLengthChange(余额)+"/"+
//   overLengthChange(count), 余额按
//   MPDpiB(type,id) 分发 (0 背包物品/1 非绑
//   金/2 绑金/3 绑元宝/4 非绑元宝/其余
//   属性, 调用方 balanceFor 注入, 未知
//   记 0+balanceKnown=false 显形), 色够
//   GREEN 0x28ee01/不够 NAME_RED 0xe50000,
//   尾 0xe0ae75; iconGoods=convertItemIcon
//   (type0 StdItems[id].icon, 其余
//   NumericalIcon[type].icon 忽略 id) + "";
//   缺行旧解引用抛错, 本层 missingConf
//   计数不赋图。overLengthChange: <1e4
//   floor 原样, >1e8 转亿, 其余转万
//   (均截一位小数, 恰 1e8 走万支)。
// - 属性项 StrengthenAttrItemView: desc1
//   真才赋 txt_cur, desc2 真赋 txt_next
//   否则 txt_next="" 且 arrow 隐 (arrow
//   显从不复位, 复用渲染器怪癖; 本层每轮
//   新建清单按 !!desc2 赋)。
// 副作用不复刻 (交互层): btn_strengthen
// 点击校验 limit/发 29/2、txt_get 打开
// 获取途径、消耗项 hover tips、eff_qh
// 特效帧、RedDotControl 红点机制
// (isSatisStrengthened 已在 Store, 控件
// 调用/显隐规则未核, redDotUnassigned
// 显形不赋值)。旧死代码不复刻:
// setStrengthenData/showConsume/setAttr/
// getItemVisible/refreshRedDot 一代引用
// 皮肤不存在的 iconArr/strengthen_icon 等,
// 活路径 open 不调用, 只在头注标注。
// 未核/不赋值: eff_qh 特效帧、红点控件、
// Btn9Skin 按钮 label (皮肤「强 化」照旧)。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数。
import { resolveSource } from "./exml.mjs";

// CrmPU.language_Omission_txt43 (旧 main.min
// 原文件抽取, 槽序=部位 pos1..8)
export const STRENGTHEN_SLOTS = [
  ["qh_icon_wuqi", "武器"], ["qh_icon_yifu", "衣服"],
  ["qh_icon_yaodai", "腰带"], ["qh_icon_xiezi", "鞋子"],
  ["qh_icon_jiezhi", "戒指"], ["qh_icon_huwan", "护腕"],
  ["qh_icon_xianglian", "项链"], ["qh_icon_toukui", "头盔"],
];
// 皮肤 icon_0..7 设计坐标 (icon_group 内,
// 旧 open 读 getChildByName("icon_"+s).x/y)
export const STRENGTHEN_POINTS = [
  [154, 1], [79, 26], [45, 102], [79, 178],
  [154, 206], [229, 178], [263, 102], [229, 26],
];
const ENOUGH = "0x2eb52d";
const LACK = "0xe50000";
const TAIL = "0xE0AE75";
const COST_GREEN = "0x28ee01";
const COST_TAIL = "0xe0ae75";

// CommonUtils.overLengthChange 照录
export function strengthenOverLength(e) {
  if (e < 1e4) return `${Math.floor(e)}`;
  if (e > 1e8)
    return `${Math.floor(10 * (e / 1e8)) / 10}亿`;
  return `${Math.floor(10 * (e / 1e4)) / 10}万`;
}

function costItemFor(cost, ctx) {
  const rawHave = ctx.balanceFor
    ? ctx.balanceFor(cost.type, cost.id) : null;
  const haveKnown = rawHave != null;
  const have = haveKnown ? rawHave : 0;
  const enough = have >= cost.count;
  const icon = ctx.tables?.costNameIcon(
    cost.type, cost.id)?.icon ?? null;
  const haveText = strengthenOverLength(have);
  const needText = strengthenOverLength(cost.count);
  return {
    kind: "strengthenCost", type: cost.type,
    id: cost.id, count: cost.count, have,
    haveKnown, enough,
    text: `${haveText}/${needText}`,
    segments: [
      { text: haveText,
        color: enough ? COST_GREEN : LACK },
      { text: `/${needText}`, color: COST_TAIL }],
    iconSource: icon == null ? null : `${icon}`,
    missingConf: icon == null,
  };
}

// store: StrengthenStore 形 (entries(1));
// tables: ConfigTables 形 (strengthenRow/
// attrLookup/costNameIcon); balanceFor(type,
// id)->余额|null (旧 MPDpiB); updatePos 上轮
// 选中部位 (旧 this.updatePos, 缺省 -1 稳态)
export function strengthenSkinData({
  store = null, tables = null, balanceFor = null,
  updatePos = -1,
} = {}) {
  const entries = store?.entries?.(1)
    ?? store?.dic?.[1] ?? null;
  const loaded = Array.isArray(entries)
    && entries.length > 0;
  const slots = STRENGTHEN_SLOTS.map(
    ([icon, name], i) => ({
      kind: "strengthenSlot", index: i, pos: i + 1,
      icon, name, lv: null, addText: null,
      assigned: false, pointIndex: null,
    }));
  const data = {
    loaded, entryCount: entries?.length ?? 0,
    truncated: 0, mcPlaying: false,
    selectPos: null, selectPosLv: null,
    minIndex: null, curEntryPos: null,
    curEntryLv: null, curRowExists: null,
    nextRowExists: null, nextLimitLv: null,
    attrLookupExists: null, slots,
    selectImgSource: null, selectNameSource: null,
    descText: null, desc2Text: null,
    txtMaxVisible: null, group2Visible: null,
    attrRows: [], attrAssigned: false,
    costs: [], consumeAssigned: false,
    consumeStale: false, consume2: null,
    txtConsumeText: "消耗", txtConsumeVisible: false,
    txtGetText: "获取道具", txtGetVisible: true,
    redDotUnassigned: 1, missingConf: 0,
    balanceUnknown: 0,
  };
  if (!loaded) {
    // dic 不存在旧整段跳过; 空数组旧 e[0].lv
    // 抛错中断, truncated 显形
    if (Array.isArray(entries)) data.truncated = 8;
    return data;
  }
  // 逐槽赋值 + 找最低 (条目<8 旧抛错中断)
  let s = entries[0].lv, selectPos = 1, a = 7;
  const n = Math.min(8, entries.length);
  for (let r = 0; r < n; r++) {
    const slot = slots[r];
    slot.lv = entries[r].lv;
    slot.addText = `+${entries[r].lv}`;
    slot.assigned = true;
    if (entries[r].lv < s) {
      s = entries[r].lv;
      selectPos = entries[r].pos;
      a = r - 1;
    }
  }
  data.selectPos = selectPos;
  data.selectPosLv = s;
  data.minIndex = a === 7 && selectPos === 1
    ? 0 : a + 1;
  if (entries.length < 8) {
    data.truncated = 8 - entries.length;
    return data;
  }
  if (updatePos > -1 && updatePos !== selectPos) {
    // 旧 playMC 返回, 其余保持旧值不赋值
    data.mcPlaying = true;
    return data;
  }
  // 八槽轮转: 槽 i 到 point (i-(selectPos-1))%8
  for (const slot of slots)
    slot.pointIndex =
      (slot.index - (selectPos - 1) + 8) % 8;
  const h = tables?.attrLookup?.(1) ?? null;
  data.attrLookupExists = !!h;
  let c = null;
  if (h) {
    const nameRow = (h.name ?? []).find(
      (row) => +row.equipid === selectPos);
    data.selectImgSource =
      nameRow?.equippc?.equippcid ?? null;
    data.selectNameSource =
      nameRow?.equippc?.equipname ?? null;
    if (!nameRow) data.missingConf++;
    const cur = entries[a < 0 ? 7 : a];
    data.curEntryPos = cur.pos;
    data.curEntryLv = cur.lv;
    const u = tables.strengthenRow(
      "equip", cur.pos, cur.lv);
    c = tables.strengthenRow("equip", selectPos, s + 1);
    data.curRowExists = !!u;
    data.nextRowExists = !!c;
    data.nextLimitLv = c?.limit?.[0]?.lv ?? null;
    data.descText =
      `${STRENGTHEN_SLOTS[selectPos - 1][1]}部位:${s}级`;
    data.desc2Text = `${s + 1}级`;
    data.txtMaxVisible = !c;
    data.group2Visible = !!c;
    const d = {}, g = {};
    if (u) for (const at of u.attrnew ?? [])
      d[at.type] = at.value;
    if (c) for (const at of c.attrnew ?? [])
      g[at.type] = at.value;
    // 旧 f/v 循环外声明, 双缺沿用上一行照录
    let f = undefined, v = null;
    const fmt = (des, att, map) => att.length > 1
      ? `${des}:${map[att[0]] || 0}-${map[att[1]] || 0}`
      : `${des}:+${map[att[0]] || 0}`;
    for (const row of h.attrnew ?? []) {
      if (u) {
        v = null;
        f = fmt(row.des, row.att, d);
        if (c) v = fmt(row.des, row.att, g);
      } else if (c) {
        f = `${row.des}:0`;
        v = fmt(row.des, row.att, g);
      }
      data.attrRows.push({
        kind: "strengthenAttr", des: row.des,
        desc1: f ?? null, desc2: v ?? null,
        arrowVisible: !!v,
      });
    }
    data.attrAssigned = true;
  } else {
    data.missingConf++;
    c = tables?.strengthenRow?.(
      "equip", selectPos, s + 1) ?? null;
    data.nextRowExists = !!c;
  }
  // updateConsume: 下一级行在才赋消耗
  if (c) {
    const ctx = { tables, balanceFor };
    data.costs = (c.cost ?? []).map(
      (cost) => costItemFor(cost, ctx));
    data.missingConf += data.costs.filter(
      (x) => x.missingConf).length;
    data.balanceUnknown = data.costs.filter(
      (x) => !x.haveKnown).length;
    data.consumeAssigned = true;
    const first = (c.cost ?? [])[0];
    if (first) {
      const rawHave = balanceFor
        ? balanceFor(0, first.id) : null;
      const have = rawHave ?? 0;
      const enough = have >= first.count;
      data.consume2 = {
        have, haveKnown: rawHave != null,
        need: first.count, enough,
        text: `${have}/${first.count}`,
        segments: [
          { text: `${have}`,
            color: enough ? ENOUGH : LACK },
          { text: `/${first.count}`, color: TAIL }],
        visible: false, // 皮肤隐, 旧从不打开
      };
    }
  } else {
    // 满级旧不清空 ListCost/txt_consume2
    data.consumeStale = true;
  }
  return data;
}

// 给 buildDrawList 的 listItemsFor: itemList
// 喂属性行, ListCost 喂消耗项 (渲染器皮肤
// 旧 open 代码指定, 此处 entry.skinName)
export function strengthenListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List") return null;
    if (info.attrs?.id === "itemList")
      return (data?.attrRows ?? []).map((d) => ({
        data: d, skinName: "StrengthenAttrItemSkin" }));
    if (info.attrs?.id === "ListCost")
      return (data?.costs ?? []).map((d) => ({
        data: d, skinName: "FourImagesCostItemSkin" }));
    return null;
  };
}

export function strengthenSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 八槽 icon/名/+lv 与
// 轮转定位、selectImg/selectName、描述/满级
// 显隐、消耗文案 (皮肤隐照录)、展开项属性/
// 消耗赋值, 最后按父链重算 effectiveVisible。
// 重复 apply 同一清单会重复移槽, 调用方每轮
// buildDrawList 后只 apply 一次。
export function applyStrengthenSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    slotItems: 0, slotsMoved: 0, attrItems: 0,
    costItems: 0, sourceHit: 0, sourceMissing: 0,
    hostMissing: [], missingConf: data.missingConf ?? 0,
    truncated: data.truncated ?? 0,
    mcPlaying: data.mcPlaying, loaded: data.loaded,
    selectPos: data.selectPos,
    selectPosLv: data.selectPosLv,
    txtMaxVisible: data.txtMaxVisible,
    group2Visible: data.group2Visible,
    consumeStale: data.consumeStale,
    balanceUnknown: data.balanceUnknown ?? 0,
    redDotUnassigned: data.redDotUnassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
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
  const imageOf = (source) => {
    if (resIndex) {
      const resolved = resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "") stats.sourceMissing++;
      return { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    }
    return { source, resolved: null, missing: null,
      sourceEmpty: source === "" };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    item.image = imageOf(source);
    item.runtimeData = { ...(item.runtimeData ?? {}),
      source };
  };

  // 八槽: icon/txtName/txtAdd + 轮转定位
  const iconGroup = byId("icon_group");
  if (!iconGroup) stats.hostMissing.push("icon_group");
  for (const slot of data.slots) {
    const host = list.items.find(
      (i) => i.attrs?.name === `icon_${slot.index}`)
      ?? null;
    if (!host) {
      stats.hostMissing.push(`icon_${slot.index}`);
      continue;
    }
    if (slot.assigned) {
      stats.slotItems++;
      setImage(childOf(host, "icon"), slot.icon);
      setLabel(childOf(host, "txtName"), slot.name);
      setLabel(childOf(host, "txtAdd"), slot.addText);
      host.runtimeData = { ...(host.runtimeData ?? {}),
        pos: slot.pos, lv: slot.lv,
        pointIndex: slot.pointIndex };
    }
    if (slot.pointIndex != null && iconGroup) {
      const [px, py] = STRENGTHEN_POINTS[slot.pointIndex];
      const dx = iconGroup.rect.x + px - host.rect.x;
      const dy = iconGroup.rect.y + py - host.rect.y;
      if (dx || dy) {
        stats.slotsMoved++;
        for (const item of list.items) {
          if (item === host
              || item.path.startsWith(`${host.path}@`)
              || item.path.startsWith(`${host.path}/`)) {
            item.rect = { ...item.rect,
              x: item.rect.x + dx, y: item.rect.y + dy };
          }
        }
      }
    }
  }
  // 选中大图/名 (h 缺失/MC 瞬态不赋值)
  if (data.selectImgSource != null)
    setImage(byId("selectImg"), data.selectImgSource);
  if (data.selectNameSource != null)
    setImage(byId("selectName"), data.selectNameSource);
  // 描述与满级显隐
  if (data.descText != null)
    setLabel(byId("txt_desc"), data.descText);
  if (data.desc2Text != null)
    setLabel(byId("txt_desc2"), data.desc2Text);
  setVisible(byId("txt_max"), data.txtMaxVisible);
  setVisible(byId("group2"), data.group2Visible);
  // open 赋值: 消耗/获取道具 (显隐照皮肤+旧)
  const txtConsume = byId("txt_consume");
  if (!txtConsume) stats.hostMissing.push("txt_consume");
  else {
    setLabel(txtConsume, data.txtConsumeText);
    setVisible(txtConsume, data.txtConsumeVisible);
  }
  const txtGet = byId("txt_get");
  if (!txtGet) stats.hostMissing.push("txt_get");
  else {
    setLabel(txtGet, data.txtGetText,
      { link: true });
    setVisible(txtGet, data.txtGetVisible);
  }
  const txtConsume2 = byId("txt_consume2");
  if (data.consume2) {
    if (!txtConsume2)
      stats.hostMissing.push("txt_consume2");
    else {
      setLabel(txtConsume2, data.consume2.text,
        { segments: data.consume2.segments });
      setVisible(txtConsume2, data.consume2.visible);
    }
  }
  const imgMoney = byId("img_money");
  if (imgMoney) setVisible(imgMoney, false);
  const redDot = byId("redDot");
  if (redDot) {
    setVisible(redDot, false);
    redDot.runtimeData = { ...(redDot.runtimeData ?? {}),
      unassigned: true };
  }
  // 展开项: 属性行/消耗项
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "strengthenAttr") {
      stats.attrItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        des: d.des, desc1: d.desc1, desc2: d.desc2 };
      if (d.desc1) setLabel(childOf(r, "txt_cur"), d.desc1);
      const next = childOf(r, "txt_next");
      if (d.desc2) setLabel(next, d.desc2);
      else setLabel(next, "");
      setVisible(childOf(r, "arrow"), d.arrowVisible);
    } else if (d.kind === "strengthenCost") {
      stats.costItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, id: d.id, count: d.count,
        have: d.have, enough: d.enough,
        missingConf: d.missingConf };
      setLabel(childOf(r, "txtCost"), d.text,
        { segments: d.segments });
      if (d.iconSource != null)
        setImage(childOf(r, "iconGoods"), d.iconSource);
    }
  }
  // effectiveVisible 按父链重算 (同 title 层)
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
