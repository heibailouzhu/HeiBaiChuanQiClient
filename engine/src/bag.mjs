// 背包消息解码层 (离线, 不连服务器)
// 证据: main.min app.ThgMu (BagMgr, post_8_1/2/3/4/6/7/10/11/12/13),
//   app.userItem 构造 (字段顺序), app.ItemSeries (createTime:f64 一项),
//   app.ComAttribute.isFloat (smith 浮点属性表), GameConst.MiniDateTimeBase。
// 三个页签 bagType: 0=道具 1=装备 2=材料 (post_8_2 按 bagType 分桶,
//   gridNumArr=[itemGridNum, equipGridNum, materialGridNum])。
// 注意: 零区两次抓包均未拉背包 (fixture 无 sys8), 本层为合成包验证,
//   真实字节待楼主批准零区实测时回放核对 (尤其 8/2 大包一帧一包)。
// 物品名/图标依赖 StdItems 配置表, 本层只透出 wItemId, 不猜名字。

export const BAG_TABS = ["item", "equip", "material"];
export const MINI_DATE_TIME_BASE_MS = 1262275200000; // 2010-01-01 UTC

// ComAttribute.isFloat 为真的属性类型 (值需 /1e4): main.min 静态提取。
const SMITH_FLOAT_TYPES = new Set([
  2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 33, 34, 35, 36,
  37, 38, 39, 40, 41, 42, 43, 44, 46, 48, 50, 52, 54, 59, 64, 66, 70,
  76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 109,
  118, 122, 135, 141, 143,
]);

// userItem.decodeSmith: u32 打包 type:u8 + 符号字节 + value:u16;
// 符号字节非 0 为负; 浮点属性 value/1e4。0 表示空槽 (构造时跳过)。
export function decodeSmith(raw) {
  const type = raw & 0xff;
  const sign = ((raw >> 8) & 0xff) ? -1 : 1;
  let value = sign * ((raw >> 16) & 0xffff);
  if (SMITH_FLOAT_TYPES.has(type)) value /= 1e4;
  return { type, value, raw };
}

// ItemSeries: 只有 createTime:f64 (wSeries/btServer/btReserve 是旧字段,
// 读包不读、写包不写, 仅聊天展示物品时另行出现, 见 codec.encodeChat)。
export const decodeItemSeries = (r) => r.f64();

// userItem 完整结构 (构造顺序即线序):
//   series:f64, wItemId:u16, btQuality:u8, btStrong:u8, btCount:u32,
//   nStrongMax:u8, inscriptLevel:u8, wIdentifySlotNum:u16, wStar:u16,
//   nDeadlineMini:u32 (MiniDateTime), smith:u32[5], scenesId:u32,
//   btFlag:u8, btLuck:i8, monsterId:u16, btDeportId:u8, btHandPos:i8,
//   btSharp:u8, bagType:u16, topLine/refining/killName:string
export function decodeUserItem(r) {
  const series = decodeItemSeries(r);
  const item = {
    series,
    wItemId: r.u16(),
    btQuality: r.u8(),
    btStrong: r.u8(),
    btCount: r.u32(),
    nStrongMax: r.u8(),
    inscriptLevel: r.u8(),
    wIdentifySlotNum: r.u16(),
    wStar: r.u16(),
    nDeadlineMini: r.u32(),
    smith: [],
    scenesId: 0, btFlag: 0, btLuck: 0, monsterId: 0,
    btDeportId: 0, btHandPos: 0, btSharp: 0, bagType: 0,
    topLine: "", refining: "", killName: "",
  };
  for (let i = 0; i < 5; i++) {
    const raw = r.u32();
    if (raw) item.smith.push(decodeSmith(raw));
  }
  item.scenesId = r.u32();
  item.btFlag = r.u8();
  item.btLuck = r.i8();
  item.monsterId = r.u16();
  item.btDeportId = r.u8();
  item.btHandPos = r.i8();
  item.btSharp = r.u8();
  item.bagType = r.u16();
  item.topLine = r.string();
  item.refining = r.string();
  item.killName = r.string();
  // 旧客户端 nDeadline = floor(formatMiniDateTime(mini)/1000) 秒;
  // mini=0 时即基准时刻, 是否表示"无期限"未实证, 原样透出两值。
  item.deadlineSec = Math.floor(
    (MINI_DATE_TIME_BASE_MS + (item.nDeadlineMini & 0x7fffffff) * 1000) / 1000);
  return item;
}

// 8/2 背包全量: itemGrid/equipGrid/materialGrid:i32, count:i16, userItem[count]
export function decodeBagFull(r) {
  const gridNums = [r.i32(), r.i32(), r.i32()];
  const count = r.i16(), items = [];
  for (let i = 0; i < count; i++) items.push(decodeUserItem(r));
  return { gridNums, items };
}
// 8/1 新增物品: result:i8 (0=成功), 成功时 userItem + needShowBatchPanel:u8
//   + showTips:u8; 1/2 为失败提示 (旧客户端 language_Tips4/5), 无物品体。
export function decodeBagAdd(r) {
  const result = r.i8();
  if (result !== 0) return { result, item: null };
  const item = decodeUserItem(r);
  item.needShowBatchPanel = r.u8();
  return { result, item, showTips: r.u8() === 1 };
}
// 8/3 删除物品: series:f64
export const decodeBagDelete = (r) => ({ series: decodeItemSeries(r) });
// 8/4 数量变化: series:f64, count:i16 (新总数, 非增量), flag:bool, unk:u8
//   旧客户端读 flag/unk 后未用, 原样透出。
export function decodeBagCount(r) {
  return { series: decodeItemSeries(r), count: r.i16(),
           flag: r.bool(), unk: r.u8() };
}
// 8/6 物品更新: userItem 全量, 旧客户端只取 topLine/refining 覆盖
export const decodeBagUpdate = (r) => ({ item: decodeUserItem(r) });
// 8/7 使用物品结果: itemId:i16, isSuccess:i8 (旧客户端构造后未消费)
export function decodeBagUseResult(r) {
  return { itemId: r.i16(), isSuccess: r.i8() };
}
// 8/11: isSuccess:bool, type:i8 (语义未定, 旧客户端构造后未消费)
export function decodeBagNotice11(r) {
  return { isSuccess: r.bool(), type: r.i8() };
}
// 8/12 使用次数剩余全量: count:i32, {itemId:i32, surplus:i32}[count]
//   (UseLimit 物品; 旧客户端 surplusUseCount 表)
export function decodeSurplusUseFull(r) {
  const count = r.i32(), surplus = new Map();
  for (let i = 0; i < count; i++) surplus.set(r.i32(), r.i32());
  return { surplus };
}
// 8/13 单个使用次数剩余: itemId:i32, surplus:i32
export function decodeSurplusUseOne(r) {
  return { itemId: r.i32(), surplus: r.i32() };
}

// 背包状态折叠: 三页签物品 (按 series 索引) + 格子数 + 使用次数表。
// 与旧客户端一致: 8/2 全量重置, 8/1 追加, 8/3 按 series 删除,
// 8/4 改数量 (count 为新总数), 8/6 只覆盖 topLine/refining。
// bagType 超出 0-2 的物品旧客户端会崩 (下标越界), 这里收进 overflow
// 并计数透出, 不丢帧。
export class BagStore {
  constructor() {
    this.gridNums = [0, 0, 0];
    this.tabs = [[], [], []];       // 每页签物品数组 (到达顺序)
    this.bySeries = new Map();      // series -> item
    this.countByItemId = new Map(); // wItemId -> 总数量
    this.surplusUse = new Map();    // itemId -> 剩余使用次数
    this.overflow = [];
    this.loaded = false;            // 收到过 8/2
  }
  _recount() {
    this.countByItemId.clear();
    for (const it of this.bySeries.values()) {
      this.countByItemId.set(it.wItemId,
        (this.countByItemId.get(it.wItemId) ?? 0) + it.btCount);
    }
  }
  _add(item) {
    if (item.bagType >= 0 && item.bagType < 3) this.tabs[item.bagType].push(item);
    else this.overflow.push(item);
    this.bySeries.set(item.series, item);
  }
  _remove(series) {
    const item = this.bySeries.get(series);
    if (!item) return null;
    this.bySeries.delete(series);
    const list = (item.bagType >= 0 && item.bagType < 3)
      ? this.tabs[item.bagType] : this.overflow;
    const i = list.indexOf(item);
    if (i >= 0) list.splice(i, 1);
    return item;
  }
  applyFull({ gridNums, items }) {
    this.gridNums = gridNums;
    this.tabs = [[], [], []];
    this.bySeries.clear();
    this.overflow = [];
    for (const it of items) this._add(it);
    this.loaded = true;
    this._recount();
  }
  // 派发 sys8 消息; 返回事件对象, 未知 msg 返回 null (调用方计数)。
  apply(sys, msg, r) {
    if (sys !== 8) return null;
    switch (msg) {
      case 2: {
        const full = decodeBagFull(r);
        this.applyFull(full);
        return { type: "bag-full", gridNums: this.gridNums,
                 count: full.items.length, overflow: this.overflow.length };
      }
      case 1: {
        const { result, item, showTips } = decodeBagAdd(r);
        if (!item) return { type: "bag-add-failed", result };
        if (this.bySeries.has(item.series)) this._remove(item.series);
        this._add(item);
        this._recount();
        return { type: "bag-add", item, showTips: !!showTips };
      }
      case 3: {
        const { series } = decodeBagDelete(r);
        const removed = this._remove(series);
        this._recount();
        return { type: "bag-delete", series, item: removed };
      }
      case 4: {
        const m = decodeBagCount(r);
        const item = this.bySeries.get(m.series) ?? null;
        const increased = item ? m.count > item.btCount : false;
        if (item) item.btCount = m.count;
        this._recount();
        return { type: "bag-count", ...m, item, increased };
      }
      case 6: {
        const { item: fresh } = decodeBagUpdate(r);
        const item = this.bySeries.get(fresh.series) ?? null;
        if (item) { item.topLine = fresh.topLine; item.refining = fresh.refining; }
        return { type: "bag-update", item, fresh };
      }
      case 7: return { type: "bag-use-result", ...decodeBagUseResult(r) };
      case 10: return { type: "bag-tidy" }; // 空包: 旧客户端本地整理重排
      case 11: return { type: "bag-notice-11", ...decodeBagNotice11(r) };
      case 12: {
        const { surplus } = decodeSurplusUseFull(r);
        this.surplusUse = surplus;
        return { type: "bag-surplus-full", count: surplus.size };
      }
      case 13: {
        const m = decodeSurplusUseOne(r);
        this.surplusUse.set(m.itemId, m.surplus);
        return { type: "bag-surplus", ...m };
      }
      default: return null;
    }
  }
  // 页签占用/容量视图 (渲染层直接用): used 为物品件数 (非堆叠数)。
  tabSummary() {
    return BAG_TABS.map((name, i) => ({
      tab: i, name, used: this.tabs[i].length,
      gridNum: this.gridNums[i] ?? 0,
      totalCount: this.tabs[i].reduce((n, it) => n + it.btCount, 0),
    }));
  }
}
