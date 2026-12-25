// 仓库 (warehouse) 消息解码与状态折叠
// (离线, 不连服务器)
// 证据: 旧客户端 app.WarehouseMgr
//   (sysId=Warehouse=23, 注册 post_23_1/2/
//   3/4/6, 发送 send_23_1/2/3/6, tidyItems/
//   sortFunction/createGezi/getBagTwoArr/
//   getLineXY) + app.WarehouseWin (五页签
//   cangku_tabt1_-5_, open 拉 23/1+同开背包,
//   getHaveGezi VIP 格数, finishingBtn
//   整理 23/6, saveCheck 存取勾选, 单击/
//   双击/拖拽取出, 锁格 viptips) +
//   app.WarehouseItemGrid (格子红点
//   itemRed/锁/极品标记) + 背包 BagView
//   存入侧 (saveSelect 单击/仓库开着双击
//   改存入/拖到仓库区存入, wareHouseBtn
//   入口校验) + app.BagWareHouseTipsView
//   (随身仓库未开通提示窗) + 属性
//   AP_STORAGE_GRID_COUNT(78) 变化触发
//   post_warehouseChange 刷新锁格。
// 配置: WarehouseConfig 扁平对象
//   {initial, warehouses[{vip,count}],
//   openprivilege{vip,level},
//   openprivilegewith{vip,level}, tips,
//   viptips1-4}。本地真实 config 核:
//   initial=4, warehouses vip1-7 格数
//   4/8/84/126/168/210/210 (上限 210=
//   5 页签 x42), openprivilege
//   {vip1,level1} (NPC 仓库),
//   openprivilegewith {vip4,level1}
//   (随身仓库, tips 文案紫卡开启/白卡
//   盟重 NPC【仓库】), viptips 仅 1-4
//   有文案。配置本体不入仓。
// 结构: Mgr 内部 7 页 x42 格
//   (_WarehouseInfo 按到达序分桶,
//   _itemInfo createGezi 补空占位,
//   geziIdx 全局 1-294); 视图只有
//   5 页签, 第 6/7 页 (geziIdx 211-294)
//   无入口不可见 (怪癖, 真实格数上限
//   210 恰为 5 页)。物品体 userItem
//   全字段同背包 (bag.mjs decodeUserItem,
//   series=f64 createTime)。
// 消息布局 (字段序/宽度逐 handler 核):
// - 23/1 仓库全量: count:i32, count x
//   userItem。折叠: 先 _WarehouseInfo=[]
//   整表清空, count>0 才读, 第 s 件入
//   页 floor(s/42) 尾部; count<=0 不读
//   后续 (清表后 createGezi 全空占位)。
//   随后页 0-6 逐页 tidyItems 排序,
//   createGezi 重建格子。count>294 时
//   第 8 页起只入 _WarehouseInfo,
//   tidy/createGezi 只管前 7 页, 超出
//   物品不可见 (怪癖原样透出 overflow)。
//   发送 send_23_1 空载荷: WarehouseWin
//   打开时发 (同开 BagView, saveCheck
//   复位未选, 页签复位 0); 进图不自动
//   发。入口 wareHouseBtn: 跨服中
//   (ubnV.ihUJ) 弹「跨服期间该系统暂
//   不开放」; openprivilegewith 特权
//   (isCheckOpen: level/vip 等) 不足
//   开 tips 提示窗不进仓库。
// - 23/2 存入回包: userItem 全量。折叠:
//   找第一个未满 42 的页尾部追加并写
//   _itemInfo 同位 (不 tidy 不重建
//   gezi, 新物品 geziIdx 未设为
//   undefined, 锁格判定 geziCount>=
//   undefined 为假恒显锁, 怪癖);
//   7 页全满时读完即丢弃无提示。
//   23/1 未到先来 23/2 时旧
//   _itemInfo[n] 未建直接赋值抛错,
//   本层不抛: 只入页并标 geziStale
//   (偏离标注)。发送 send_23_2
//   (series:f64, ItemSeries.
//   writeToBytes 只写 createTime):
//   背包侧三路——saveSelect 勾选且
//   仓库窗开着单击背包物品 / 仓库窗
//   开着双击背包物品 (改存入不使用) /
//   拖拽到仓库窗区域; 均只查
//   itemInfo && wItemId (双击另查
//   series 与 StdItems 行存在)。
// - 23/3 取出回包: series:f64。折叠:
//   页 0-6 顺序找首个 series 字符串
//   相等 (ItemSeries.toString=
//   createTime.toString) 者 splice
//   删除并 createGezi; 未找到静默
//   无操作 (不重建 gezi)。发送
//   send_23_3(series:f64): 仓库侧
//   三路——saveCheck 勾选单击格子 /
//   背包窗开着双击格子 (open 时同开
//   背包恒满足) / 拖拽到背包窗区域
//   (只查 series 真值, 空占位
//   series 为空 ItemSeries 对象亦
//   真值, 怪癖); 单击/双击查
//   wItemId。锁格物品同样可取
//   (锁只显图标+点锁弹 viptips,
//   不拦存取, 怪癖)。
// - 23/4 数量变化: series:f64,
//   count:u16 (readUnsignedShort,
//   新总数非增量)。折叠: 首个匹配
//   btCount=count, 不重建 gezi
//   (同对象引用格子同步可见);
//   未找到静默。无发送点。
// - 23/6 整理回包: 无载荷不读。折叠:
//   页 0-6 tidyItems 排序 +
//   createGezi。发送 send_23_6 空
//   载荷: finishingBtn 整理按钮
//   无校验直发。
// 排序 sortFunction: bagType 不同时
//   bagType==1 (装备) 在前, 其余
//   bagType 降序; 同 bagType 时
//   btQuality 降序 -> btStrong 降序
//   -> wItemId 降序, 全等 0 (稳定
//   排序保到达序)。注意 bagType
//   语义与背包页签 (0道具/1装备/
//   2材料) 同源。
// 格子 createGezi: 页 0-6 x 格 0-41,
//   geziIdx 自 1 全局递增每格 +1
//   (空占位亦占号); 页内该位有物品
//   且 wItemId 真值才入格并写
//   geziIdx, 否则空 userItem 占位
//   (wItemId/series 均 undefined)。
//   wItemId=0 的真物品被占位吞掉
//   不可见但仍占页内位置 (怪癖)。
// 可用格 getHaveGezi: 默认 6,
//   warehouses 首个 vip==自己 VIP
//   等级者 count 覆盖; VIP0 无匹配
//   行得 6 (比 vip1 的 4 还多, 怪癖);
//   warehouses 缺失亦 6。锁格:
//   geziIdx>可用格显锁。VIP 等级
//   (VipData.getMyVipLv) 未接线时
//   本层透出 null 不冒充 (偏离标注,
//   旧恒有玩家数据)。AP_STORAGE_
//   GRID_COUNT 属性变化只触发视图
//   重算锁格, 格数本身不读该属性
//   (怪癖)。
// 红点: WarehouseMgr 无红点逻辑;
//   格子 redPoint 读 item.itemRed,
//   userItem 构造默认 0 且只有背包
//   逻辑赋值 (forcetips/Redpointlimit),
//   仓库物品恒 0 不显红/橙点 (怪癖)。
// 安全: 旧 WarehouseMgr/WarehouseWin/
//   WarehouseItemGrid/BagWareHouse
//   TipsView 类及背包存入侧代码段
//   grep http/report/navigate/
//   window.open/ExternalInterface/
//   location/XMLHttpRequest 无命中,
//   无第三方上报/跳转; 本层只发
//   游戏包, tips/提示窗只透出文案
//   不复刻窗体。
//
// 未定性/旧客户端怪癖 (原样复刻或透出):
// - 7 页存储 vs 5 页签视图, 6/7 页
//   不可见; count>294 超出部分只
//   入存储不入格子 (overflow 透出)。
// - 23/2 追加不设 geziIdx 恒显锁、
//   全满静默丢弃、23/1 前到旧抛错
//   本层标 geziStale 不抛。
// - 23/3/23/4 未找到静默; series
//   字符串相等匹配 (NaN 恒不等,
//   -0 与 0 字符串同为 "0" 相等)。
// - VIP0 可用格 6 > VIP1 的 4;
//   锁格不拦存取; 拖拽取出空占位
//   series 真值亦发包 (会话校验
//   拦非有限数, 偏离标注)。
// - 页签图 cangku_tabt1_-5_ 为图片
//   资源名, 页签文字未核, 面板只
//   透出资源名+序号不编造。

import { decodeUserItem } from "./bag.mjs";

export const WAREHOUSE_PAGES = 7; // Mgr 页数
export const WAREHOUSE_PAGE_SIZE = 42;
export const WAREHOUSE_TABS = 5; // 视图页签
export const WAREHOUSE_COLS = 6; // 每行格数
export const WAREHOUSE_DEFAULT_GEZI = 6;
export const WAREHOUSE_TAB_IMGS = [
  "cangku_tabt1_", "cangku_tabt2_",
  "cangku_tabt3_", "cangku_tabt4_",
  "cangku_tabt5_",
];

// 旧 sortFunction 原样: 返回负数 t 在前。
export function warehouseSortCompare(t, e) {
  if (t.bagType === e.bagType) {
    if (t.btQuality < e.btQuality) return 1;
    if (t.btQuality > e.btQuality) return -1;
    if (t.btStrong < e.btStrong) return 1;
    if (t.btStrong > e.btStrong) return -1;
    if (t.wItemId < e.wItemId) return 1;
    if (t.wItemId > e.wItemId) return -1;
    return 0;
  }
  if (t.bagType === 1 && e.bagType !== 1) return -1;
  if (t.bagType !== 1 && e.bagType === 1) return 1;
  if (t.bagType < e.bagType) return 1;
  if (t.bagType > e.bagType) return -1;
  if (t.btQuality < e.btQuality) return 1;
  if (t.btQuality > e.btQuality) return -1;
  if (t.btStrong < e.btStrong) return 1;
  if (t.btStrong > e.btStrong) return -1;
  if (t.wItemId < e.wItemId) return 1;
  if (t.wItemId > e.wItemId) return -1;
  return 0;
}

// 旧 getHaveGezi: warehouses 首个 vip
// 匹配行 count, 无匹配/缺表默认 6。
export function warehouseHaveGezi(vipLv,
                                  warehouses) {
  let n = WAREHOUSE_DEFAULT_GEZI;
  if (warehouses) {
    for (const row of warehouses) {
      if (row?.vip === vipLv) {
        n = row.count;
        break;
      }
    }
  }
  return n;
}

// 旧 isCheckOpen 子集 (openprivilege/
// openprivilegewith 实际字段 level/vip,
// 兼 openDay/zsLevel): ctx 缺项透出
// null 不冒充, 条件缺失视为不限。
export function warehouseCheckOpen(cond,
    { vipLv = null, level = null,
      zsLevel = null, openDay = null } = {}) {
  if (!cond) return null;
  if (cond.level) {
    if (level == null) return null;
    if (level < cond.level) return false;
  }
  if (cond.openDay) {
    if (openDay == null) return null;
    if (openDay < cond.openDay) return false;
  }
  if (cond.zsLevel) {
    if (zsLevel == null) return null;
    if (zsLevel < cond.zsLevel) return false;
  }
  if (cond.vip) {
    if (vipLv == null) return null;
    if (vipLv < cond.vip) return false;
  }
  return true;
}

export class WarehouseStore {
  constructor() {
    this._conf = null;
    this.clear();
  }
  // 注入配置查询: warehouseConfig()
  // -> WarehouseConfig 扁平对象或 null,
  // 见 config_tables。
  setConfProviders(conf) { this._conf = conf; }
  warehouseConfig() {
    return this._conf?.warehouseConfig?.() ?? null;
  }
  clear() {
    this.pages = []; // _WarehouseInfo 稀疏页
    this.itemInfo = null; // createGezi 后 7x42
    this.saveSelect = false; // 存取勾选
    this.loaded = false; // 收到过 23/1
    this.geziStale = false; // 23/2 先于 23/1
    this.droppedFull = 0; // 23/2 全满丢弃数
  }
  // 前 7 页物品总数 (含 wItemId=0 被
  // 占位吞掉者); overflow 为第 8 页起。
  totalCount() {
    let n = 0;
    for (let p = 0; p < WAREHOUSE_PAGES; p++)
      n += this.pages[p]?.length ?? 0;
    return n;
  }
  overflowCount() {
    let n = 0;
    for (let p = WAREHOUSE_PAGES;
         p < this.pages.length; p++)
      n += this.pages[p]?.length ?? 0;
    return n;
  }
  pageCounts() {
    const out = [];
    for (let p = 0; p < WAREHOUSE_PAGES; p++)
      out.push(this.pages[p]?.length ?? 0);
    return out;
  }
  // series 字符串相等首个匹配 (旧
  // ItemSeries.toString 比较)。
  findBySeries(series) {
    const key = String(series);
    for (let p = 0; p < WAREHOUSE_PAGES; p++) {
      const page = this.pages[p];
      if (!page) continue;
      for (let i = 0; i < page.length; i++)
        if (String(page[i].series) === key)
          return { page: p, index: i,
                   item: page[i] };
    }
    return null;
  }
  tidyItems(page) {
    if (page) page.sort(warehouseSortCompare);
    return page;
  }
  _tidyAll() {
    for (let p = 0; p < WAREHOUSE_PAGES; p++)
      if (this.pages[p]) this.tidyItems(this.pages[p]);
  }
  // 旧 createGezi: 7x42 格子 + geziIdx
  // 全局 1-294, 空位占位。
  createGezi() {
    let idx = 0;
    this.itemInfo = [];
    for (let p = 0; p < WAREHOUSE_PAGES; p++) {
      this.itemInfo[p] = [];
      const page = this.pages[p];
      for (let s = 0; s < WAREHOUSE_PAGE_SIZE;
           s++) {
        idx += 1;
        const item = page?.[s];
        if (item && item.wItemId) {
          item.geziIdx = idx;
          this.itemInfo[p].push(item);
        } else {
          this.itemInfo[p].push(
            { empty: true, geziIdx: idx });
        }
      }
    }
    this.geziStale = false;
    return this.itemInfo;
  }
  // 旧 getBagTwoArr: 页签 42 格切 7 行
  // x6; itemInfo 未建透出 null (旧抛错)。
  getBagTwoArr(tab) {
    const cells = this.itemInfo?.[tab];
    if (!cells) return null;
    const rows = [];
    for (let i = 0; i < cells.length; i++) {
      const r = Math.floor(i / WAREHOUSE_COLS);
      rows[r] ??= [];
      rows[r].push(cells[i]);
    }
    return rows;
  }
  // 旧 getLineXY: 行 y 偏移 (行高 60+
  // 间距 5.8), x 恒 0。
  getLineXY(rows) {
    const out = {};
    let y = 0;
    for (let n = 0; n < rows.length; n++) {
      if (n === 0) { out[n] = { x: 0, y: 0 }; y = 0; }
      else { out[n] = { x: 0, y: 60 + y + 5.8 };
             y = out[n].y; }
    }
    return out;
  }
  // 可用格: VIP 未注入透出 null; 配置
  // 未注入亦 null (旧默认 6 只在
  // warehouses 缺失时, 见
  // warehouseHaveGezi 纯函数)。
  haveGezi(vipLv) {
    const conf = this.warehouseConfig();
    if (vipLv == null || !conf) return null;
    return warehouseHaveGezi(vipLv,
                             conf.warehouses);
  }
  // 派发 sys23; 未注册 msg 返回 null。
  apply(sys, msg, r) {
    if (sys !== 23) return null;
    if (msg === 1) {
      this.pages = []; // 旧整表清空
      const count = r.i32();
      if (count > 0) {
        for (let s = 0; s < count; s++) {
          const item = decodeUserItem(r);
          const p = Math.floor(
            s / WAREHOUSE_PAGE_SIZE);
          this.pages[p] ??= [];
          this.pages[p].push(item);
        }
      }
      this._tidyAll();
      this.createGezi();
      this.loaded = true;
      return { type: "warehouse-list", count,
               total: this.totalCount(),
               overflow: this.overflowCount(),
               pageCounts: this.pageCounts(),
               remaining: r.remaining };
    }
    if (msg === 2) {
      const item = decodeUserItem(r);
      for (let p = 0; p < WAREHOUSE_PAGES; p++) {
        if (!(this.pages[p]
              && this.pages[p].length
                 >= WAREHOUSE_PAGE_SIZE)) {
          this.pages[p] ??= [];
          this.pages[p].push(item);
          // 旧写 _itemInfo 同位但不设
          // geziIdx; 未建格子旧抛错,
          // 本层标 stale 不抛。
          if (this.itemInfo?.[p])
            this.itemInfo[p][
              this.pages[p].length - 1] = item;
          else this.geziStale = true;
          return { type: "warehouse-save",
                   applied: true, page: p,
                   index: this.pages[p].length - 1,
                   item, total: this.totalCount(),
                   remaining: r.remaining };
        }
      }
      this.droppedFull++; // 7 页全满静默丢弃
      return { type: "warehouse-save",
               applied: false, page: null,
               index: null, item,
               total: this.totalCount(),
               remaining: r.remaining };
    }
    if (msg === 3) {
      const series = r.f64();
      const hit = this.findBySeries(series);
      if (!hit)
        return { type: "warehouse-take",
                 found: false, series,
                 total: this.totalCount(),
                 remaining: r.remaining };
      this.pages[hit.page].splice(hit.index, 1);
      this.createGezi();
      return { type: "warehouse-take",
               found: true, series,
               page: hit.page, index: hit.index,
               item: hit.item,
               total: this.totalCount(),
               remaining: r.remaining };
    }
    if (msg === 4) {
      const series = r.f64();
      const count = r.u16();
      const hit = this.findBySeries(series);
      if (hit) hit.item.btCount = count;
      return { type: "warehouse-count",
               found: !!hit, series, count,
               page: hit?.page ?? null,
               index: hit?.index ?? null,
               remaining: r.remaining };
    }
    if (msg === 6) {
      this._tidyAll();
      this.createGezi();
      return { type: "warehouse-tidy",
               total: this.totalCount(),
               pageCounts: this.pageCounts(),
               remaining: r.remaining };
    }
    return null;
  }
}
