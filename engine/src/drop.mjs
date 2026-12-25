// 地面掉落 (drop) 消息解码与状态折叠
// (离线, 不连服务器)
// 证据: 旧客户端 app.hADk (sysId=
//   Drop=15, 注册 g_15_10/g_15_11/
//   post_g_15_12/post_g_15_13, 发送
//   s_15_9/s_15_10) + app.DropEntity
//   (15/10 整包透传 initInfo 解码/
//   名字图标/悬停 showDrop/destroy
//   飞入背包判定) + app.NWRFmB 实体
//   管理 (addDropItem/delDropItem/
//   _dropList/dropKeyObj 按格索引,
//   dCGQ 切图清表) + app.PlayerRole
//   拾取逻辑 (pickUpFunction 手动/
//   pickUpALLFunction 300ms 自动/
//   pickUpPetRange 宠物范围) +
//   app.qTVCL 挂机 AI (chickDrop 选
//   目标/petChickDrop 宠物拾取,
//   本层只透出选集逻辑不做 AI) +
//   app.ZAJw getCoinIcon/getYBIcon。
//   掉落物不是 sys0 实体: 无 recog/
//   属性表, 独立 packId 索引, 出生
//   15/10/消失 15/11, 与 sys0 出生/
//   消失 (0/4/0/67/0/5) 无关。
// 配置: StdItems[packetId]{name,icon,
//   showQuality,packageType,dropEffect}
//   经 config_tables.itemView 注入
//   (已扩 packageType/dropEffect)。
//   本地真实 config 核: StdItems
//   1379 行 id1-1379, packageType
//   0:15/1:745/2:619, showQuality
//   缺省 663 行其余 1-5, dropEffect
//   非零 631 行, icon 无缺失; 哨兵
//   65533/65534/65535 不在表内。
//   配置本体不入仓。
// 消息布局 (字段序/宽度逐 handler 核):
// - 15/10 掉落出生 (g_15_10 整包给
//   DropEntity.initInfo): packId:u32,
//   packetId:u16 (物品 id; 65534=
//   金币 language_CURRENCY_NAME_1,
//   65535=元宝 _2), nX:u16, nY:u16,
//   pickDelaySec:u32 (0=立即可捡,
//   >0 时 timeRemaining=1000*sec+
//   getTimer 为可捡截止时刻, 未到
//   捡取提示 language_Tips44
//   「捡取时间未到!」), isBest:i8
//   (readByte 有符号, 真值名字加
//   「[极]」), amount:u16 (货币按
//   量选图标档 getCoinIcon: >=1000
//   13010/>=300 13009/>=100 13008/
//   >=30 13007/否则 13006;
//   getYBIcon >=12 565 否则 564;
//   物品分支旧不用此字段, 是否
//   数量未定性只透出)。名字色:
//   默认 10602993, showQuality>0
//   用 GOODS_COLOR[quality] (越界
//   回退 [0]), isBest 不改色走
//   updateNameColor 设置标记色
//   15991041 (sys17 未接入不判)。
//   posKey=nX*GameMap.ROW+nY (ROW=
//   当前图 maxY 动态值, 本层按
//   (nX,nY) 格索引等价)。
// - 15/11 掉落消失: packId:u32。
//   delDropItem: 存在才 destroy+
//   删表, 不存在静默。destroy 时
//   getPickUpById(packId) 命中
//   (15/12/13 名单) 才飞入背包
//   动画 post_pushImage 并消费
//   名单一条; 未命中只消失。
// - 15/12 拾取成功名单: count:i8
//   (readByte 有符号, 负数不读),
//   count×packId:u32 逐个 push 进
//   _pickUp (不去重、不删掉落物,
//   等 15/11 destroy 时消费)。
// - 15/13 宠物拾取成功名单: 同
//   15/12 布局; 读包前先
//   getPayer.payPickUpMc() 播宠物
//   拾取动画 (无宠物/无玩家时
//   PlayerRole.payPickUpMc 空转,
//   count=0 也播), 本层透出
//   petAnim 标记不播动画。
// 发送 (s_15_9/s_15_10 同构):
//   count:i8 (writeByte, 空数组旧
//   直接不发) + count×packId:u32。
//   注意同号 15/10 上下行布局完全
//   不同 (上行名单/下行出生)。
// - 15/9 本人拾取: pickUpFunction
//   (PlayerAction.PICKUP 到达格后)
//   只发脚下格第一个可捡 packId;
//   pickUpALLFunction (doTimer300)
//   发脚下格全部符合设置者。
// - 15/10 宠物拾取: petChickDrop
//   选宠物范围方格内符合设置者,
//   调用点 qTVCL.cdTime setter/
//   checkAI 锁怪分支/chickDrop。
//   pickUpPetRange 门槛: 死亡/无
//   宠物拾取范围属性/GameMap.
//   isNoPickUp/组队中 (myTeamList
//   非空) 均 0 不捡。
// 拾取判定 (三路共用, 本层复刻):
// - 保护期: getTimer()>=
//   timeRemaining 才可捡 (0 立即)。
// - 背包空位: 货币不查; 物品查
//   getBagTypeItemNum(packageType)
//   = gridNum-已占, packageType
//   非 0 再 -10 (预留 10 格), <1
//   跳过; 手动全被挡提示
//   language_Tips72「背包剩余
//   格数不足」。StdItems 无行时
//   旧 i 不赋值沿用上一轮值
//   (var i 循环外) 怪癖复刻。
// - 设置过滤 (自动/宠物, sys17
//   未接入由调用方注入): 全捡
//   SetUp_Item_All_Pick 开则全捡;
//   否则 getDataById(packetId).
//   isSelected1 或 (65533 行
//   isSelected1 且 isBest) 才捡。
//   自动拾取门槛: 挂机未开或
//   SetUp_AI_PickItem1 开才跑。
// 安全: 旧 hADk/DropEntity/NWRFmB/
//   qTVCL/PlayerRole/ZAJw 类 grep
//   http/report/navigate/window.open/
//   ExternalInterface/location/
//   XMLHttpRequest 无命中, 无第三方
//   上报/跳转; 本层只发游戏包。
//
// 未定性/旧客户端怪癖 (原样复刻或透出):
// - amount:u16 物品分支旧不用,
//   是否数量未定性; isBest 非 0/1
//   值照实透出 (真值判 [极])。
// - 15/12/13 名单与 15/11 顺序:
//   名单先到才飞入背包, 15/11
//   先到名单残留 (后续同 packId
//   掉落 destroy 会误飞), 切图
//   dCGQ destroy 全部掉落逐个
//   消费名单, 名单本身不清。
// - 同 packId 重复 15/10: 旧
//   _dropList 覆盖、旧实体不
//   destroy、格索引重复 push;
//   本层同 (drops 覆盖/cell 重复
//   条目, 15/11 只删一条格索引)。
// - 手动拾取只看脚下格: 首个
//   掉落未到保护期 (或格索引
//   指向已删实体) 立即 Tips44
//   返回不看其余; 背包满才继续
//   看下一个, 全满 Tips72。
// - 自动拾取选中分支旧对已删
//   实体 a.packetId 无守卫会抛;
//   本层跳过计数 stale 不崩
//   (标注偏离)。全捡分支有守卫,
//   已删/未到保护期且刚移动过
//   逐个 Tips44。
// - petChickDrop push 的是
//   _dropList 对象键 (字符串),
//   writeUnsignedInt 强转数值;
//   遍历序整数键升序, 本层按
//   packId 升序等价 (packId>
//   4294967294 的键序怪癖不复刻)。
// - count i8: 名单 >127 服务端
//   下发会变负不读 (尾随字节
//   透出 remaining); 上行 >255
//   writeByte 截断, 会话层校验
//   1-255 拒绝不截断误发。

export const DROP_COIN_ID = 65534;
export const DROP_YB_ID = 65535;
export const DROP_BEST_SELECT_ID = 65533;
export const DROP_NAME_COLOR = 10602993;
export const DROP_MARK_COLOR = 15991041;
export const GOODS_COLOR = [15064527,
  2682369, 26367, 16718530, 16742144,
  15007744];

// 旧 ZAJw.getCoinIcon/getYBIcon 档位。
export function coinIcon(amount) {
  return amount >= 1000 ? 13010
    : amount >= 300 ? 13009
    : amount >= 100 ? 13008
    : amount >= 30 ? 13007 : 13006;
}
export function ybIcon(amount) {
  return amount >= 12 ? 565 : 564;
}

const cellKey = (x, y) => `${x},${y}`;

export class DropStore {
  constructor({ now = () => Date.now() } = {}) {
    this._now = now;
    this._conf = null;
    this.clear();
  }
  // 注入配置查询: itemView(id),
  // 见 config_tables。
  setConfProviders(conf) { this._conf = conf; }
  itemView(id) {
    return this._conf?.itemView?.(id) ?? null;
  }
  clear() {
    this.drops = new Map(); // packId->drop
    this.cells = new Map(); // "x,y"->[packId]
    this.pickUp = []; // 15/12/13 名单
    this.added = 0;
    this.removed = 0;
    this.flown = 0; // destroy 命中名单
    this.petAnimCount = 0; // 15/13 次数
    this.loaded = false; // 收到过 15/10
  }
  // 旧 dCGQ 切图: destroy 全部掉落
  // (逐个消费 pickUp 名单), 清
  // _dropList/dropKeyObj, 名单不清。
  clearMap() {
    const flownIds = [];
    for (const packId of this.drops.keys())
      if (this.getPickUpById(packId)) {
        flownIds.push(packId);
        this.flown++;
      }
    this.drops.clear();
    this.cells.clear();
    return flownIds;
  }
  // 旧 hADk.getPickUpById: 命中消费
  // 一条返回 true。
  getPickUpById(packId) {
    const i = this.pickUp.indexOf(packId);
    if (i < 0) return false;
    this.pickUp.splice(i, 1);
    return true;
  }
  getDrop(packId) {
    return this.drops.get(packId) ?? null;
  }
  cellPackIds(x, y) {
    return [...(this.cells.get(cellKey(x, y))
      ?? [])];
  }
  dropsAt(x, y) {
    return this.cellPackIds(x, y)
      .map((id) => this.getDrop(id))
      .filter(Boolean);
  }
  // 掉落视图: 名/图标/色同旧
  // DropEntity.initInfo; 配置未
  // 注入物品名透出 null 不冒充。
  viewOf(drop, nowMs = this._now()) {
    if (!drop) return null;
    const base = { ...drop,
      pickable: nowMs >= drop.timeRemaining,
      protectRemainMs: Math.max(0,
        drop.timeRemaining - nowMs) };
    if (drop.packetId === DROP_COIN_ID)
      return { ...base, kind: "coin",
        name: "金币",
        icon: String(coinIcon(drop.amount)),
        nameColor: DROP_NAME_COLOR };
    if (drop.packetId === DROP_YB_ID)
      return { ...base, kind: "yuanbao",
        name: "元宝",
        icon: String(ybIcon(drop.amount)),
        nameColor: DROP_NAME_COLOR };
    const item = this.itemView(drop.packetId);
    if (!item)
      return { ...base, kind: "item",
        name: null, icon: null,
        nameColor: DROP_NAME_COLOR,
        item: null };
    const quality = item.quality ?? 0;
    return { ...base, kind: "item",
      name: item.name
        + (drop.isBest ? "[极]" : ""),
      icon: item.iconName || null,
      nameColor: quality > 0
        ? (GOODS_COLOR[quality]
           ?? GOODS_COLOR[0])
        : DROP_NAME_COLOR,
      item };
  }
  // 背包空位判定: 返回 {full, free}
  // free 沿用旧 i 跨轮残留语义由
  // 调用方传入/传出。bagFreeFor
  // (packageType) 未注入时不判满
  // (free 透出 undefined 不冒充)。
  _bagCheck(drop, free, bagFreeFor) {
    if (drop.packetId === DROP_COIN_ID
        || drop.packetId === DROP_YB_ID)
      return { full: false, free };
    const item = this.itemView(drop.packetId);
    if (item && bagFreeFor)
      free = bagFreeFor(item.packageType);
    return { full: free !== undefined
              && free < 1, free };
  }
  // 旧 pickUpFunction: 脚下格手动
  // 拾取一个。返回 {packId, tip}
  // tip: null/"not-yet"(Tips44)/
  // "bag-full"(Tips72)。
  manualPickup(x, y, { bagFreeFor = null,
      nowMs = this._now() } = {}) {
    const ids = this.cellPackIds(x, y);
    let free; // 旧 var i 循环外残留
    let bagFull = false;
    for (const packId of ids) {
      const drop = this.getDrop(packId);
      if (drop && nowMs >= drop.timeRemaining) {
        const chk = this._bagCheck(
          drop, free, bagFreeFor);
        free = chk.free;
        if (chk.full) { bagFull = true; continue; }
        return { packId, tip: null };
      }
      // 首个未到保护期/已删实体即
      // Tips44 返回, 不看其余 (同旧)
      return { packId: null, tip: "not-yet" };
    }
    return { packId: null,
             tip: bagFull ? "bag-full" : null };
  }
  // 设置过滤: allPick 全捡; 否则
  // selected(packetId) 或
  // bestSelected&&isBest。
  _selected(drop, { allPick, selected,
                     bestSelected }) {
    if (allPick) return true;
    return !!(selected?.(drop.packetId)
      || (bestSelected && drop.isBest));
  }
  // 旧 pickUpALLFunction 选集 (门槛
  // 挂机/设置由调用方判): 脚下格
  // 全部。moved=刚移动过 (Tips44
  // 条件), 返回 {packIds, tips44,
  // stale}。
  autoPickupIds(x, y, { allPick = false,
      selected = null, bestSelected = false,
      bagFreeFor = null, moved = false,
      nowMs = this._now() } = {}) {
    const packIds = [];
    let tips44 = 0, stale = 0, free;
    for (const packId of this.cellPackIds(x, y)) {
      const drop = this.getDrop(packId);
      if (!drop) {
        stale++;
        // 全捡分支旧 moved 时 Tips44;
        // 选中分支旧抛错, 本层跳过
        if (allPick && moved) tips44++;
        continue;
      }
      const chk = this._bagCheck(
        drop, free, bagFreeFor);
      free = chk.free;
      if (chk.full) continue;
      if (nowMs < drop.timeRemaining) {
        if (allPick && moved) tips44++;
        continue;
      }
      if (this._selected(drop,
          { allPick, selected, bestSelected }))
        packIds.push(packId);
    }
    return { packIds, tips44, stale };
  }
  // 旧 petChickDrop 选集: 中心
  // (cx,cy) 半径 range 方格
  // [cx-range,cx+range]×同 y,
  // blacklist 排除, packId 升序
  // (旧对象整数键序)。range<=0
  // 返回空 (pickUpPetRange 门槛)。
  petPickupIds(cx, cy, range, {
      allPick = false, selected = null,
      bestSelected = false,
      bagFreeFor = null, blacklist = null,
      nowMs = this._now() } = {}) {
    if (!(range > 0)) return [];
    const packIds = [];
    let free;
    const drops = [...this.drops.values()]
      .sort((a, b) => a.packId - b.packId);
    for (const drop of drops) {
      if (drop.nX < cx - range
          || drop.nX > cx + range
          || drop.nY < cy - range
          || drop.nY > cy + range) continue;
      if (blacklist?.includes(drop.packId))
        continue;
      const chk = this._bagCheck(
        drop, free, bagFreeFor);
      free = chk.free;
      if (chk.full) continue;
      if (nowMs < drop.timeRemaining) continue;
      if (this._selected(drop,
          { allPick, selected, bestSelected }))
        packIds.push(drop.packId);
    }
    return packIds;
  }
  // 派发 sys15; 未注册 msg 返回 null。
  apply(sys, msg, r) {
    if (sys !== 15) return null;
    if (msg === 10) {
      const packId = r.u32();
      const packetId = r.u16();
      const nX = r.u16();
      const nY = r.u16();
      const pickDelaySec = r.u32();
      const isBest = r.i8();
      const amount = r.u16();
      const drop = { packId, packetId,
        nX, nY, pickDelaySec, isBest,
        amount,
        timeRemaining: pickDelaySec
          ? 1000 * pickDelaySec + this._now()
          : 0 };
      const duplicate = this.drops.has(packId);
      this.drops.set(packId, drop);
      const key = cellKey(nX, nY);
      if (!this.cells.has(key))
        this.cells.set(key, []);
      this.cells.get(key).push(packId);
      this.added++;
      this.loaded = true;
      return { type: "drop-add",
               drop: this.viewOf(drop),
               duplicate,
               remaining: r.remaining };
    }
    if (msg === 11) {
      const packId = r.u32();
      const drop = this.getDrop(packId);
      let flown = false;
      if (drop) {
        flown = this.getPickUpById(packId);
        if (flown) this.flown++;
        const ids = this.cells.get(
          cellKey(drop.nX, drop.nY));
        const i = ids ? ids.indexOf(packId) : -1;
        if (i >= 0) ids.splice(i, 1);
        this.drops.delete(packId);
        this.removed++;
      }
      return { type: "drop-remove", packId,
               existed: !!drop, flown,
               drop: drop
                 ? this.viewOf(drop) : null,
               remaining: r.remaining };
    }
    if (msg === 12 || msg === 13) {
      // 15/13 读包前播宠物拾取动画
      const petAnim = msg === 13;
      if (petAnim) this.petAnimCount++;
      const count = r.i8();
      const packIds = [];
      for (let n = 0; n < count; n++) {
        const packId = r.u32();
        this.pickUp.push(packId);
        packIds.push(packId);
      }
      return { type: petAnim
                 ? "drop-pet-pickup"
                 : "drop-pickup",
               count, packIds, petAnim,
               pending: this.pickUp.length,
               remaining: r.remaining };
    }
    return null;
  }
}
