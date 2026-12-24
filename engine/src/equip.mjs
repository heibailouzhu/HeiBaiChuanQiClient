// 装备消息解码层 (离线, 不连服务器)
// 证据: main.min app.bPGzk (EquipMgr post_7_1/2/3/4, send_7_1/2/3),
//   app.caJqU (EquipData initEquipItems/wearEquip/dropEquip/getEquipsByPos),
//   app.StdItemType (type 枚举), app.userItem/app.ItemSeries (见 bag.mjs)。
// 槽位 nPos = StdItems.type - 1 (getEquipsByPos(type-1) 全仓一致):
//   0武器 1衣服 2头盔 3项链 4勋章 5手镯 6戒指 7腰带 8鞋子 9魂玉
//   10斗笠 11面甲 12披风 13盾牌 14宝玉 15佩饰, 16+ 神盾/龙魂等扩展槽。
// 旧客户端怪癖原样保留: initEquipItems/wearEquip 用 type 常量
// (itEquipDiamond=10..itShield=14) 直接比 0 基 nPos, 故 nPos 10-13
// (斗笠/面甲/披风/盾牌) 进 suitEquips, 9 魂玉与 14/15 留主列表
// (EquipView/GodEquipView 的 equipArr 下标换算与此一致)。
// 本轮只做自己装备: 7/5/7/7/7/8 查看他人 (OtherPlayerInfos) 与
// 7/15 Boss 归属未解码, apply 返回 null 由调用方计数, 不冒充已支持。
// 注意: 零区两次抓包均无 sys7, 本层为合成包验证, 真实字节待楼主
// 批准零区实测时回放核对 (尤其 7/3 count 为 readByte 有符号)。
import { decodeUserItem } from "./bag.mjs";

// nPos -> 槽位标签 (按 StdItemType 枚举 + 真实 StdItems 样例核对:
// type5=勋章/type6=手套手镯/type10=魂玉/type15=宝玉/type16=佩饰)
export const EQUIP_SLOT_LABELS = [
  "武器", "衣服", "头盔", "项链", "勋章", "手镯", "戒指", "腰带",
  "鞋子", "魂玉", "斗笠", "面甲", "披风", "盾牌", "宝玉", "佩饰",
  "神盾", "龙魂", "灵珠", "血魂", "神盾2", "龙魂2", "灵珠2",
];
export const equipSlotLabel = (pos) =>
  EQUIP_SLOT_LABELS[pos] ?? `槽位${pos}`;
// 旧客户端 suitEquips 判定 (见文件头怪癖说明)
export const isSuitPos = (pos) => pos >= 10 && pos < 14;

// 7/3 装备全量: count:i8, {userItem, nPos:i8}[count]
export function decodeEquipFull(r) {
  const count = r.i8(), items = [];
  for (let i = 0; i < count; i++) {
    const item = decodeUserItem(r);
    item.nPos = r.i8();
    items.push(item);
  }
  return { items };
}
// 7/1 穿上/替换: userItem + nPos:i8
export function decodeEquipWear(r) {
  const item = decodeUserItem(r);
  item.nPos = r.i8();
  return { item, pos: item.nPos };
}
// 7/2 脱下: userItem 全量, 旧客户端只取 series 删槽
export const decodeEquipDrop = (r) => ({ item: decodeUserItem(r) });
// 7/4 槽位更新: nPos:i8 + userItem, 旧客户端只覆盖 topLine/wStar
export function decodeEquipUpdate(r) {
  const pos = r.i8();
  return { pos, item: decodeUserItem(r) };
}

// 装备状态折叠: 与旧客户端一致 7/3 全量重置并按 suit 判定分桶,
// 7/1 同槽替换/无槽追加, 7/2 按 series 删除 (两桶都查),
// 7/4 只覆盖已穿物品的 topLine/wStar (槽为空时旧客户端会崩,
// 这里透出 item=null 不丢帧、不凭空造槽)。
export class EquipStore {
  constructor() {
    this.equips = [];      // 主列表 (nPos 非 10-13)
    this.suitEquips = [];  // 斗笠/面甲/披风/盾牌 (旧客户端分桶)
    this.loaded = false;   // 收到过 7/3
  }
  _list(pos) { return isSuitPos(pos) ? this.suitEquips : this.equips; }
  all() { return [...this.equips, ...this.suitEquips]
    .sort((a, b) => a.nPos - b.nPos); }
  byPos(pos) {
    return this._list(pos).find((it) => it.nPos === pos) ?? null;
  }
  bySeries(series) {
    return this.all().find((it) => it.series === series) ?? null;
  }
  applyFull({ items }) {
    this.equips = [];
    this.suitEquips = [];
    for (const it of items) this._list(it.nPos).push(it);
    this.loaded = true;
  }
  wear(item) {
    const list = this._list(item.nPos);
    const i = list.findIndex((it) => it.nPos === item.nPos);
    const replaced = i >= 0 ? list[i] : null;
    if (i >= 0) list[i] = item; else list.push(item);
    return replaced;
  }
  drop(series) {
    for (const list of [this.equips, this.suitEquips]) {
      const i = list.findIndex((it) => it.series === series);
      if (i >= 0) return list.splice(i, 1)[0];
    }
    return null;
  }
  // 派发 sys7 自己装备消息; 未知/未做 msg 返回 null (调用方计数)。
  apply(sys, msg, r) {
    if (sys !== 7) return null;
    switch (msg) {
      case 3: {
        const full = decodeEquipFull(r);
        this.applyFull(full);
        return { type: "equip-full", count: full.items.length,
                 suitCount: this.suitEquips.length };
      }
      case 1: {
        const { item, pos } = decodeEquipWear(r);
        const replaced = this.wear(item);
        return { type: "equip-wear", item, pos, replaced };
      }
      case 2: {
        const { item } = decodeEquipDrop(r);
        const removed = this.drop(item.series);
        return { type: "equip-drop", series: item.series, item: removed };
      }
      case 4: {
        const { pos, item: fresh } = decodeEquipUpdate(r);
        const item = this.byPos(pos);
        if (item) { item.topLine = fresh.topLine; item.wStar = fresh.wStar; }
        return { type: "equip-update", pos, item, fresh };
      }
      default: return null;
    }
  }
}
