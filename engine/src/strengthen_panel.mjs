// 强化面板纯逻辑 (离线, 不连服务器):
// StrengthenStore 五类 dic (Equip 装备/Four
// 四象/Special 特戒/RingJob 职业戒/WordFormu
// 字诀) + 配置六表视图 (当前/下一级/消耗名)
// -> 分节行列表 (部位 lv/下一级消耗/满级标记)
// + Equip 下一目标 + 选中详情 + 最近 29/2
// 结果/tip 透出。切片页只负责 DOM、打开拉包
// (旧各视图打开 sendStrengthenInit 本类,
// 合并面板打开拉全部五类) 与行按钮发包
// 29/2。数据未到节显示未加载不冒充 0 级;
// 配置未注入消耗透出 null 不编造; attrs
// 文案规则未核只透出 {type,value}。红点需
// 余额/系统开放注入, 缺省透出 null。

import { STRENGTHEN_TYPE_NAME } from "./strengthen.mjs";

const SECTION_LABEL = {
  1: "装备强化", 2: "四象", 3: "特戒",
  4: "职业戒", 5: "字诀",
};

export function strengthenPanelStateFor({
    strengthen = null, tables = null, open = false,
    job = null, selected = null,
    balance = null, playerLevel = null } = {}) {
  const store = strengthen;
  const costText = (cost) => cost?.length
    ? cost.map((c) => `${c.name ?? `type${c.type}/${c.id}`}`
        + `x${c.count}`).join(" ")
    : null;
  const sections = [1, 2, 3, 4, 5].map((type) => {
    const entries = store?.entries(type) ?? null;
    const rows = (entries ?? []).map((e) => {
      const view = tables?.strengthenView(
        type, e.pos, e.lv, job) ?? null;
      const nextCost = view?.next?.cost ?? null;
      const isMax = view?.isMax ?? null;
      return {
        type, pos: e.pos, lv: e.lv,
        maxLv: view?.maxLv ?? null, isMax,
        nextCost, nextCostText: costText(nextCost),
        endname: view?.cur?.endname ?? null,
        display: `${SECTION_LABEL[type]} pos${e.pos}`
          + ` lv${e.lv}`
          + (view?.maxLv != null ? `/${view.maxLv}` : "")
          + (isMax ? " 已满级"
             : nextCost?.length
               ? ` 下一级耗 ${costText(nextCost)}` : ""),
      };
    });
    return { type, name: STRENGTHEN_TYPE_NAME[type],
             label: SECTION_LABEL[type],
             loaded: entries != null, rows };
  });
  const target = store?.curTarget() ?? null;
  const targetText = target
    ? `下一目标 pos${target[1]} lv${target[0]}` : null;
  // 选中详情: 默认 Equip 下一目标部位
  const sel = selected ?? (target
    ? { type: 1, pos: target[1] } : null);
  const selEntry = sel
    ? store?.entry(sel.type, sel.pos) ?? null : null;
  const selView = sel && selEntry
    ? tables?.strengthenView(sel.type, sel.pos,
        selEntry.lv, job) ?? null : null;
  const attrText = (attrs) => attrs?.length
    ? attrs.map((a) => `type${a.type}=${a.value}`).join(" ")
    : "无";
  const detailText = selEntry
    ? `${SECTION_LABEL[sel.type]} pos${sel.pos}`
      + ` lv${selEntry.lv}`
      + ` 属性 ${attrText(selView?.cur?.attrs)}`
      + (selView?.next
        ? ` -> lv${selView.next.lv} 属性`
          + ` ${attrText(selView.next.attrs)}`
          + (selView.next.cost?.length
            ? ` 耗 ${costText(selView.next.cost)}` : "")
        : selView?.isMax ? " 已满级" : "")
    : "强化数据未加载";
  const ctx = { balance, job, playerLevel };
  const red = {
    equip: store?.findItemFromBag(1, ctx) ?? null,
    special: store?.findItemFromBag(3, ctx) ?? null,
    ringJob: store?.findItemFromBag(4, ctx) ?? null,
    four: store?.fourImageRed(balance) ?? null,
  };
  const loadedCount = sections.filter((s) => s.loaded).length;
  const summaryText = loadedCount
    ? `已加载${loadedCount}/5类`
      + (targetText ? ` ${targetText}` : "")
    : "强化数据未加载";
  const last = store?.lastUpdate ?? null;
  const lastText = last
    ? `上次 29/2 result=${last.result}`
      + ` type=${last.strengthenType} pos=${last.pos}`
      + ` lv=${last.lv}`
      + (last.tip ? ` tip=${last.tip}`
          + (last.tipParam != null
            ? `(${last.tipParam})` : "") : "")
      + (last.getPropsEvent
        ? ` 获取途径=${last.getPropsEvent}` : "")
    : null;
  const signature = JSON.stringify(
    [open, sections, target, sel, detailText,
     red, lastText, job]);
  return { open, sections, target, targetText,
           selected: sel, detailText, red,
           summaryText, lastText, lastUpdate: last,
           signature };
}
