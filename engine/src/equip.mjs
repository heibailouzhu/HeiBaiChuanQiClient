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
// 查看他人 7/5/7/7/7/8 (OtherPlayerInfos) 与 7/15 Boss 归属
// (BossBelongVo) 已解码 (2026-12-24); sys7 注册消息至此全覆盖。
// 注意: 零区两次抓包均无 sys7, 本层为合成包验证, 真实字节待楼主
// 批准零区实测时回放核对 (尤其 7/3 count 为 readByte 有符号)。
import { decodeUserItem } from "./bag.mjs";
import { readAllProperties, PROP } from "./entity.mjs";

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

// ---- 查看他人 (app.OtherPlayerInfos / OtherPlayerSkill /
// OtherPlayerPropertySet, post_7_5/7/8 共用同一结构) ----
// 注意装备条目顺序与 7/3 相反: 先 nPos:i8 再 userItem。
// 布局: id:u32 name:string job:i8 circle:i8 level:u32 sex:i8,
//   equipCount:i8 {nPos:i8, userItem}, skillCount:i8
//   {skillId:u16, skillLevel:i8, isOpen:i8==1},
//   propCountRaw:u16 (旧客户端读后丢弃, 恒按 160 属性读),
//   全属性 160 (OtherPlayerPropertySet.readProperty 与
//   PropertySet 同规则, 复用 readAllProperties), guildName:string,
//   strengthenGroupCount:i8 {type:i8, count:i8, {pos:i8, lv:i32}}
//   (StrengthenType 1Equip/2Four/3Special/4RingJob/5WordFormu;
//   Equip 组不足 8 条按旧客户端补 pos=条数+1..8 lv0 再按 pos 排序),
//   titleCount:i32 {titleId:u32, timer:u32},
//   title2Count:i32 {titleId:u32, timer:u32}
//   (旧客户端按 TitleConfig/CustomisedTitleConfig 存在与
//   displayType 过滤展示, 本层保留全量不丢数据),
//   fashionCount:i8 {id:i32, state:i8, lv:i32},
//   ghostCount:i8 {key:i8, nLv:i32, nBless:i32},
//   weaponSoulCount:i8 {key:i8, soulOrder:i32, soulStar:i32,
//     soulLv:i32, soulTopLine:string},
//   peiCount:i32 {id:u16, type:u16, timeMini:i32}
//   (构造第二参默认 true 时才有 pei 段, post_7_5/7/8 均默认)。
export const STRENGTHEN_TYPE = { Equip: 1, Four: 2, Special: 3,
                                 RingJob: 4, WordFormu: 5 };
export function decodeOtherPlayerInfos(r) {
  const id = r.u32(), name = r.string(), job = r.i8(),
        circle = r.i8(), level = r.u32(), sex = r.i8();
  const equips = [], suitEquips = [];
  const equipCount = r.i8();
  for (let i = 0; i < equipCount; i++) {
    const nPos = r.i8();
    const item = decodeUserItem(r);
    item.nPos = nPos;
    (isSuitPos(nPos) ? suitEquips : equips).push(item);
  }
  const skills = [];
  const skillCount = r.i8();
  for (let i = 0; i < skillCount; i++) {
    skills.push({ skillId: r.u16(), skillLevel: r.i8(),
                  isOpen: r.i8() === 1 });
  }
  const propCountRaw = r.u16();
  const props = readAllProperties(r);
  // 头部字段与属性表应一致; 以头部为准回填, 面板只读 props 时不丢
  props.set(PROP.AP_LEVEL, level);
  props.set(PROP.AP_ACTOR_CIRCLE, circle);
  props.set(PROP.AP_JOB, job);
  props.set(PROP.AP_SEX, sex);
  const guildName = r.string();
  const strengthen = new Map();
  const groupCount = r.i8();
  for (let i = 0; i < groupCount; i++) {
    const type = r.i8(), count = r.i8(), entries = [];
    for (let j = 0; j < count; j++)
      entries.push({ pos: r.i8(), lv: r.i32() });
    if (type === STRENGTHEN_TYPE.Equip)
      for (let k = entries.length; k < 8; k++)
        entries.push({ pos: k + 1, lv: 0 });
    entries.sort((a, b) => a.pos - b.pos);
    strengthen.set(type, entries);
  }
  const readTitles = () => {
    const count = r.i32(), out = [];
    for (let i = 0; i < count; i++)
      out.push({ titleId: r.u32(), timer: r.u32() });
    return out;
  };
  const titles = readTitles(), titles2 = readTitles();
  const fashions = [];
  const fashionCount = r.i8();
  for (let i = 0; i < fashionCount; i++)
    fashions.push({ id: r.i32(), state: r.i8(), lv: r.i32() });
  const ghost = {};
  const ghostCount = r.i8();
  for (let i = 0; i < ghostCount; i++) {
    const key = r.i8();
    ghost[key] = { nLv: r.i32(), nBless: r.i32() };
  }
  const weaponSoul = {};
  const soulCount = r.i8();
  for (let i = 0; i < soulCount; i++) {
    const key = r.i8();
    weaponSoul[key] = { soulID: key, soulOrder: r.i32(),
      soulStar: r.i32(), soulLv: r.i32(), soulTopLine: r.string() };
  }
  const pei = {};
  const peiCount = r.i32();
  for (let i = 0; i < peiCount; i++) {
    const pid = r.u16(), type = r.u16(), timeMini = r.i32();
    pei[type] = { id: pid, type, timeMini };
  }
  const info = { id, name, job, circle, level, sex, guildName,
    equips, suitEquips, skills, propCountRaw, props, strengthen,
    titles, titles2, fashions, ghost, weaponSoul, pei,
    loaded: true,
    all() { return [...equips, ...suitEquips]
      .sort((a, b) => a.nPos - b.nPos); },
    byPos(pos) { return this.all().find((it) => it.nPos === pos) ?? null; },
  };
  return info;
}

// 7/15 Boss 归属 (app.BossBelongVo, 与 49/3 同结构):
// unk:i8, nBossid:i32, isBelong:i8; ==1 时 playerId:u32 job:i8
// sex:i8 playerName:string guildName:string isSbk:i8 maxHp:i32
// currentHp:i32 recog:u64(readNumber)。isBelong!=1 无后续字段。
export function decodeBossBelong(r) {
  const unknown = r.i8(), nBossid = r.i32(), isBelong = r.i8();
  const base = { unknown, nBossid, isBelong };
  if (isBelong !== 1) return base;
  return { ...base, playerId: r.u32(), job: r.i8(), sex: r.i8(),
    playerName: r.string(), guildName: r.string(), isSbk: r.i8(),
    maxHp: r.i32(), currentHp: r.i32(), recog: r.u64() };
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
    this.other = null;         // 7/5 查看他人 (打开他人面板)
    this.otherPreview = null;  // 7/7/7/8 排行榜预览 (不打开面板)
    this.bossBelong = null;    // 7/15 最近一次 Boss 归属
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
      case 5: {
        this.other = decodeOtherPlayerInfos(r);
        return { type: "other-player", source: 5, other: this.other };
      }
      case 7: case 8: {
        this.otherPreview = decodeOtherPlayerInfos(r);
        return { type: "other-player-preview", source: msg,
                 other: this.otherPreview };
      }
      case 15: {
        this.bossBelong = decodeBossBelong(r);
        return { type: "boss-belong", ...this.bossBelong };
      }
      default: return null;
    }
  }
}
