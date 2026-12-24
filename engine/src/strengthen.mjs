// 强化消息解码与状态折叠 (离线, 不连服务器)
// 证据: 旧客户端 app.StrengthenMgr (sysId=29,
//   注册 post_StrengthenData/post_StrengthenUpdate,
//   发送 sendStrengthenInit/sendStrengthenInfo,
//   红点 isSatisStrengthened/isEnoughStrengthened/
//   isTreasure/findItemFromBag/getRedById/
//   getSpecialRedById/getRingJobRedById/
//   getFourRedById/isCanJobRing/
//   isCanStrengthenRing/isSatisLv/isMaxLevel/
//   fourImageRed/getFourImagesData) +
//   app.StrengthenType 枚举 + RoleData.
//   getCurStrengthenData/getRingLiveState +
//   FourImagesData/WordFormulaData (配置查询) +
//   各视图调用点 (StrengthenView/FourImagesView/
//   NewRingView/RingView/WordFormulaView 等)。
// StrengthenType: 1=Equip 装备强化 (8 部位),
//   2=Four 四象, 3=Special 特戒, 4=RingJob
//   职业戒, 5=WordFormu 字诀 (旧拼写 WordFormu)。
// 配置六表: EquipStrengthenConfig[pos][lv]
//   {pos,lv,id,attr,attrnew,cost,limit?};
//   FourStarsConfig[pos][lv]{pos,lv,fsname,
//   endname,attr,cost,limit?};
//   SpecialRingConfig[pos][lv]{pos,lv,attr,
//   cost?,LVlimit?}; RingBuyJobConfig[pos][lv]
//   [job]{pos,lv,job,attr,cost};
//   RingTabConfig[id]{id,type,index,ringname,
//   showLimit?,openDay?,ringLimit?};
//   WordFormulaConfig[pos][lv]{pos,lv,endname,
//   colorid,attr,cost}。本地真实 config 核:
//   Equip 8 部位 x lv1-125 (limit 仅 pos4
//   lv38/63/88/113 与 pos8 lv25/50/75/100 共
//   8 行), Four 4 部位 x lv0-40 (无 limit 行),
//   Special pos1 lv0-380/pos4 0-55/pos5 0-70/
//   pos6 0-50 (pos6 无 cost 字段, 无 LVlimit
//   行), RingBuyJob pos2/3 x lv1 x job1-3,
//   RingTab 6 行 id1-6 (type1=Special/
//   type2=RingJob), WordFormula 4 部位 x
//   lv0-50。配置本体不入仓。
// 消息布局:
// - 29/1 post_StrengthenData: type:i8,
//   count:i8, count x {pos:i8, lv:i32}。
//   strengthenArr 被原始条目整表覆盖 (不含
//   补位); type=Equip 且条目<8 时按 pos=
//   条目数+1..8 补 lv0 条目 (不看已有 pos,
//   已有 pos 非 1..n 时会补出重复 pos, 怪癖
//   照实复刻); 按 pos 升序 (旧 mysort 永不
//   返回 0, 等 pos 序未定) 存入
//   strengthenDic[type] 整表替换。
// - 29/2 post_StrengthenUpdate: result:i8,
//   type:i8, pos:i8, lv:i32。result=0 成功
//   折叠: dic[type] 中 pos 相同条目 lv 全改
//   为新值, 无匹配则尾部追加新条目, 再按
//   pos 排序; 随后按 type 调空钩子
//   postResult (Special/RingJob)/
//   postFourResult (Four)/postWordFormuResult
//   (WordFormu), Equip 无钩子 (三钩子旧为空
//   函数, 视图靠监听 post_StrengthenUpdate
//   本身刷新)。dic[type] 不存在时旧代码
//   解引用 length/sort 抛 TypeError, 本层
//   建表容忍并标注偏离。
//   result=1/2/3/4/5 为失败提示 (文案走
//   language_Tips83-89 语言包未核, 只透出
//   tip 键与参数不编造文案): 1=Equip
//   Tips83; 2=Equip Tips84; 3=Equip/Special
//   Tips85; 4=type1 Tips86 / type2 Four
//   下一级 limit 满 4 条时 Tips 填
//   FourImages_Text0 (名取 limit[0].lv 行
//   fsname+endname, fsname 为 null 时只
//   endname; 真实配置 Four 无 limit 行,
//   此分支真实配置下不触发, 且旧代码
//   c 为 undefined 时 c.limit 抛错, 本层
//   容忍透出 null); 5=Equip 时取 dic 最大
//   lv 行 EquipStrengthenConfig[pos][maxLv]
//   .limit[0].lv 填 Tips88 / Special 时取
//   当前 lv+1 行 LVlimit 开系统提示
//   (真实配置 Special 无 LVlimit 行不触发;
//   dic 缺失旧抛错本层容忍)。result=5 有
//   两个 case, 第二个 (Equip Tips89) 永不
//   可达是旧怪癖, 照实标注不复刻为活分支。
//   result=6 材料不足开获取途径: 按 type
//   发 CompEvent.GET_PROPS_STRENGTHEN_*
//   (Equip/Four 各一, Special/RingJob/
//   WordFormu 共用 SPECIAL), 本层透出事件
//   名不复刻获取窗。其余 result/type 组合
//   旧无动作, 透出原值。
// - 发送 sendStrengthenInit(type) 29/1
//   writeByte(type): 登录进图后旧自动发
//   Equip/Special/RingJob/Four (不含
//   WordFormu); 各视图打开再发本类
//   (StrengthenView 相关页/FourImagesView
//   发 2/NewRingView 与 RingView 发
//   Special+RingJob/WordFormulaView 发 5)。
// - 发送 sendStrengthenInfo(type,pos) 29/2
//   writeByte x2: 强化按钮发。Equip 发
//   selectPos (当前目标部位), Four/
//   WordFormu 发 tabIndex+1, Special/
//   RingJob 发选中行 id/pos (RingView 按
//   pos==1 判 Special 否则 RingJob, 与
//   NewRingView 按行 type==1 判 Special
//   否则 RingJob 两处口径不同, 怪癖标注;
//   本层 API 由调用方给 type 不替判)。
//   发包前旧视图校验不一: Equip 查材料数
//   与 limit 等级不足弹 Tips88 不发、
//   Four/WordFormu 查 getItemIDByCost
//   缺材料开获取窗不发, 特戒页按钮无校验
//   直发; 本层只发包, 校验派生透出供面板。
// 派生 (旧 Mgr/RoleData):
// - getCurStrengthenData (Equip 下一目标
//   [目标lv,目标pos]): 取 dic 尾条 lv/pos,
//   逆序找首个 lv 不同的条目, 目标 pos=
//   该条 pos+1 (pos>=8 时先折 1 再 +1),
//   超 8 则 pos=1 且目标 lv=尾条 lv+1,
//   否则目标 lv=该条 lv; 全同 lv 则 pos
//   尾+1 超 8 折 1 且 lv+1 (125 封顶不
//   再加)。dic 空/缺失返回 null。另一份
//   OtherPlayerInfos 同名函数无 125 封顶,
//   本层用 RoleData 版 (Mgr 红点所用)。
// - isMaxLevel(type) 返回值反直觉: 1=未满
//   (可继续), 0=已满。Equip: 8 条且尾条
//   lv125 pos8 才 0 (125 硬编码), 其余 1
//   (dic 缺失也 1); Special: 条数=配置
//   部位数且每条 lv=该部位最大 lv 才 0;
//   其余 type 旧返回 undefined, 本层 null。
// - isSatisLv: 当前目标行 limit[0].lv >
//   玩家等级则 0 否则 1 (旧条件重复写两遍
//   同一比较); 无 limit 恒 1; 玩家等级/
//   配置未注入透出 null (旧无玩家抛错)。
// - findItemFromBag(type) 红点材料判定:
//   isRedDot(cost) = 每条 cost 余额
//   (ZAJw.MPDpiB(type,id)) >= count, cost
//   为空/缺失恒 1。Equip 查当前目标行
//   cost (无目标查 [1][1]); Special 两遍
//   (已有条目下一级 + 全部位候选行, 含
//   RingTab showLimit 与 LVlimit 系统开放
//   判定 isCheckOpen, 未注入开放判定透出
//   null); RingJob 需 dic 存在, 候选行
//   pos>1 且已激活 (dic 有该 pos) 跳过。
//   余额函数未注入/返回 null 透出 null。
// - fourImageRed: 四象任一部位下一级 cost
//   可负担且未满级则 true。
// - getRedById(itemId): 材料 id 命中
//   Special/RingJob/Four 任一候选 cost 且
//   可负担返回 1 (旧按此序短路)。
// - isSatisStrengthened: 系统开放
//   (SystemOpenEnum.Strengthen) 且 Equip
//   材料够+等级够+未满级; 未开放旧返回
//   undefined, 本层 null。isEnoughStrengthened
//   与 isTreasure 两函数旧代码完全相同
//   (Special 材料够且未满 或 RingJob 材料
//   够, 需 Special 系统开放), 照实保留。
// - isCanJobRing(row)/isCanStrengthenRing:
//   只查 cost 一条余额 (后者怪癖: 用
//   cost 尾条 type/id 查余额却与 cost[1]
//   .count 比较, cost 不足 2 条旧抛错,
//   本层容忍透出 null)。
// 安全: 旧 Strengthen*/Ring*/FourImages*/
//   WordFormula* 类 grep http://、https://、
//   window.open、navigate、report, 均无命中
//   落在强化相关类内 (全文件 http 0 处),
//   无第三方上报/跳转; result=6 获取途径
//   窗为内部事件不复刻。本层只发游戏包。
//
// 未定性/旧客户端怪癖 (原样复刻或透出):
// - result 1-5 提示文案语言包未核, 只透出
//   tip 键; result 语义按旧分支命名
//   (0 成功折叠/6 获取途径) 其余只透出。
// - Equip 补位不看已有 pos 可补重复 pos;
//   mysort 永不返回 0; result=5 重复 case
//   Tips89 不可达; isMaxLevel 1=未满反直觉
//   且 125 硬编码; isSatisLv 条件重复两遍;
//   isEnoughStrengthened 与 isTreasure 同码;
//   isCanStrengthenRing 余额/count 取不同
//   cost 条; RingView/NewRingView 判
//   Special 口径不同 (pos==1 vs type==1)。
// - attrs/attrnew 文案走 AttributeData 规则
//   未核, 只透出 {type,value}。
// - 系统开放判定 (SystemOpen/isCheckOpen)
//   走 sys26 未接入, 注入函数缺省透出 null。

export const STRENGTHEN_TYPE = {
  Equip: 1, Four: 2, Special: 3, RingJob: 4,
  WordFormu: 5,
};
export const STRENGTHEN_TYPE_NAME = {
  1: "Equip", 2: "Four", 3: "Special",
  4: "RingJob", 5: "WordFormu",
};
// result=6 获取途径事件名 (旧 CompEvent)
export const STRENGTHEN_GET_PROPS_EVENT = {
  1: "GET_PROPS_STRENGTHEN_EQUIP",
  2: "GET_PROPS_STRENGTHEN_FOUR_IMAGE",
  3: "GET_PROPS_STRENGTHEN_SPECIAL",
  4: "GET_PROPS_STRENGTHEN_SPECIAL",
  5: "GET_PROPS_STRENGTHEN_SPECIAL",
};

const sortByPos = (rows) =>
  rows.sort((a, b) => (a.pos > b.pos ? 1 : -1));

// isRedDot(cost): 每条余额>=count; cost 空恒 1;
// 余额未知 (balance 返回 null/未注入) 透出 null。
export function costAffordable(cost, balance) {
  if (!cost?.length) return 1;
  if (typeof balance !== "function") return null;
  for (const c of cost) {
    const have = balance(c.type, c.id);
    if (have == null) return null;
    if (have < c.count) return 0;
  }
  return 1;
}

// Equip 下一目标 [lv,pos] (旧 RoleData.
// getCurStrengthenData, 125 封顶版)。
export function curEquipTarget(entries) {
  if (!entries?.length) return null;
  let lv = entries[entries.length - 1].lv;
  let pos = entries[entries.length - 1].pos;
  for (let s = entries.length - 1; s >= 0; s--) {
    const a = entries[s].lv;
    const o = entries[s].pos >= 8 ? 1 : entries[s].pos;
    if (lv > a || a > lv) {
      pos = o + 1;
      if (pos > 8) { pos = 1; lv = lv + 1; }
      else lv = a;
      return [lv, pos];
    }
  }
  pos++;
  if (pos > 8) { pos = 1; if (lv < 125) lv++; }
  return [lv, pos];
}

export class StrengthenStore {
  constructor() {
    this.dic = {}; // type -> [{pos,lv}] pos 升序
    this.arr = []; // 最近 29/1 原始条目 (未补位)
    this.lastUpdate = null; // 最近 29/2 原值+tip
    this._conf = null;
  }
  // 注入配置查询: row(kind,pos,lv) kind 为
  // equip/four/special/word; maxLv(kind,pos);
  // posList(kind); ringJobRow(pos,lv,job);
  // ringTabRow(id)。
  setConfProviders(conf) { this._conf = conf; }
  row(kind, pos, lv) {
    return this._conf?.row?.(kind, pos, lv) ?? null;
  }
  maxLv(kind, pos) {
    return this._conf?.maxLv?.(kind, pos) ?? null;
  }
  posList(kind) { return this._conf?.posList?.(kind) ?? null; }
  entries(type) { return this.dic[type] ?? null; }
  entry(type, pos) {
    return this.dic[type]?.find((e) => e.pos === pos)
      ?? null;
  }
  clear() {
    this.dic = {};
    this.arr = [];
    this.lastUpdate = null;
  }
  // 旧 getFourImagesData(pos): dic[2] 查 pos。
  fourEntry(pos) { return this.entry(2, pos); }
  curTarget() { return curEquipTarget(this.dic[1]); }
  // 旧 isMaxLevel: 1=未满 0=已满, 其余 type null。
  isMaxLevel(type) {
    const entries = this.dic[type];
    if (type === 1) {
      if (entries && entries.length === 8) {
        const last = entries[entries.length - 1];
        if (last.lv === 125 && last.pos === 8) return 0;
      }
      return 1;
    }
    if (type === 3) {
      if (!entries) return 1;
      const poses = this.posList("special");
      if (!poses) return null; // 配置未注入不冒充
      if (entries.length !== poses.length) return 1;
      let full = 0;
      for (const e of entries) {
        const max = this.maxLv("special", e.pos);
        if (max != null && e.lv === max) full++;
      }
      return full === poses.length ? 0 : 1;
    }
    return null;
  }
  // 旧 isSatisLv: 目标行 limit 等级门槛。
  isSatisLv(playerLevel) {
    const target = this.curTarget();
    const row = target
      ? this.row("equip", target[1], target[0])
      : this.row("equip", 1, 1);
    if (!row) return null;
    if (!row.limit?.length) return 1;
    if (playerLevel == null) return null;
    return playerLevel < row.limit[0].lv ? 0 : 1;
  }
  // 旧 findItemFromBag(type): 红点材料判定。
  // ctx: {balance(type,id), job, isCheckOpen(limit)}
  findItemFromBag(type, ctx = {}) {
    const { balance, job = null, isCheckOpen = null } = ctx;
    if (type === 1) {
      const target = this.curTarget();
      const row = target
        ? this.row("equip", target[1], target[0])
        : this.row("equip", 1, 1);
      if (!row) return null;
      return costAffordable(row.cost, balance);
    }
    if (type === 3) return this._specialRed(ctx);
    if (type === 4) return this._ringJobRed(ctx);
    return null; // 旧其余 type 返回 undefined
  }
  _specialRed({ balance, isCheckOpen }) {
    const poses = this.posList("special");
    if (!poses) return null;
    const entries = this.dic[3];
    // 第一遍: 已有条目下一级
    if (entries?.length) {
      for (const e of entries) {
        const next = this.row("special", e.pos, e.lv + 1);
        if (!next) continue;
        if (next.LVlimit) {
          if (typeof isCheckOpen !== "function") return null;
          if (!isCheckOpen(next.LVlimit)) continue;
        }
        const max = this.maxLv("special", e.pos);
        if (max != null && e.lv + 1 < max) {
          const a = costAffordable(next.cost, balance);
          if (a == null) return null;
          if (a) return 1;
        }
      }
    }
    // 第二遍: 全部位候选 (已有取下一级, 无取 lv1
    // 行; 旧取 SpecialRingConfig[pos][1], 注意
    // 不是 lv0 行)
    for (const pos of poses) {
      const first = this.row("special", pos, 1);
      if (!first) continue;
      const owned = entries?.find((e) => e.pos === first.pos);
      const cand = owned
        ? this.row("special", owned.pos, owned.lv + 1)
        : first;
      if (!cand) continue;
      const tab = this._conf?.ringTabRow?.(cand.pos) ?? null;
      if (tab?.showLimit) {
        if (typeof isCheckOpen !== "function") return null;
        if (!isCheckOpen(tab.showLimit)) continue;
      }
      const max = this.maxLv("special", cand.pos);
      const maxRow = max != null
        ? this.row("special", cand.pos, max) : null;
      if (maxRow?.LVlimit) {
        if (typeof isCheckOpen !== "function") return null;
        if (!isCheckOpen(maxRow.LVlimit)) continue;
      }
      if (max != null && cand.lv < max) {
        const a = costAffordable(cand.cost, balance);
        if (a == null) return null;
        if (a) return 1;
      }
    }
    return 0;
  }
  _ringJobRed({ balance, job }) {
    const entries = this.dic[4];
    if (!entries) return 0; // 旧无 dic 直接 0
    if (job == null) return null;
    const poses = this.posList("ringJob");
    if (!poses) return null;
    for (const pos of poses) {
      const first = this._conf?.ringJobRow?.(pos, 1, job);
      if (!first) continue;
      const owned = entries.find((e) => e.pos === first.pos);
      const cand = owned
        ? this._conf.ringJobRow(owned.pos, owned.lv, job)
        : first;
      if (!cand) continue;
      if (cand.pos > 1 && this.entry(4, cand.pos)) continue;
      const a = costAffordable(cand.cost, balance);
      if (a == null) return null;
      if (a) return 1;
    }
    return 0;
  }
  // 旧 fourImageRed。
  fourImageRed(balance) {
    const poses = this.posList("four");
    if (!poses) return null;
    for (const pos of poses) {
      const max = this.maxLv("four", pos);
      const owned = this.fourEntry(pos);
      const next = this.row("four", pos,
        owned == null ? 1 : owned.lv + 1);
      if (!next) continue;
      let r = costAffordable(next.cost, balance);
      if (r == null) return null;
      if (owned && max != null && owned.lv === max) r = 0;
      if (r) return true;
    }
    return false;
  }
  // 旧 getRedById: Special -> RingJob -> Four。
  redById(itemId, ctx = {}) {
    const s = this._redByIdSpecial(itemId, ctx);
    if (s == null || s > 0) return s;
    const r = this._redByIdRingJob(itemId, ctx);
    if (r == null || r > 0) return r;
    return this._redByIdFour(itemId, ctx);
  }
  _redByIdSpecial(itemId, { balance, isCheckOpen }) {
    const poses = this.posList("special");
    if (!poses) return null;
    for (const pos of poses) {
      const first = this.row("special", pos, 1);
      if (!first?.cost?.some((c) => c.id === itemId)) continue;
      const tab = this._conf?.ringTabRow?.(pos) ?? null;
      if (tab?.showLimit) {
        if (typeof isCheckOpen !== "function") return null;
        if (!isCheckOpen(tab.showLimit)) continue;
      }
      const owned = this.entry(3, first.pos);
      if (owned) {
        const next = this.row("special", pos, owned.lv + 1);
        if (!next) return 0; // 旧命中部位无下一级直接 0
        return costAffordable(next.cost, balance);
      }
      return costAffordable(first.cost, balance);
    }
    return 0;
  }
  _redByIdRingJob(itemId, { balance, job, isCheckOpen }) {
    const poses = this.posList("ringJob");
    if (!poses) return null;
    if (job == null) return null;
    for (const pos of poses) {
      const first = this._conf?.ringJobRow?.(pos, 1, job);
      if (!first?.cost?.some((c) => c.id === itemId)) continue;
      const tab = this._conf?.ringTabRow?.(pos) ?? null;
      if (tab?.showLimit) {
        if (typeof isCheckOpen !== "function") return null;
        if (!isCheckOpen(tab.showLimit)) continue;
      }
      const owned = this.entry(4, first.pos);
      if (owned) {
        if (this.entry(4, first.pos)) {
          // 旧 getRingLiveState(pos) 为真 continue
          // (owned 存在即为真, 此分支恒 continue,
          // 怪癖照实: 已激活职业戒不查红点)
          continue;
        }
      }
      return costAffordable(first.cost, balance);
    }
    return 0;
  }
  _redByIdFour(itemId, { balance }) {
    const poses = this.posList("four");
    if (!poses) return null;
    for (const pos of poses) {
      const max = this.maxLv("four", pos);
      const maxRow = max != null
        ? this.row("four", pos, max) : null;
      if (!maxRow?.cost?.some((c) => c.id === itemId)) continue;
      const owned = this.fourEntry(pos);
      if (owned && owned.lv === max) continue;
      const next = this.row("four", pos,
        owned == null ? 1 : owned.lv + 1);
      if (next) return costAffordable(next.cost, balance);
    }
    return 0;
  }
  // 旧 isSatisStrengthened / isEnoughStrengthened
  // / isTreasure (后两者同码)。ctx.systemOpen
  // (name)->bool|null 未注入透出 null。
  isSatisStrengthened(ctx = {}) {
    const open = ctx.systemOpen?.("Strengthen") ?? null;
    if (open == null) return null;
    if (!open) return null; // 旧返回 undefined
    const a = this.findItemFromBag(1, ctx);
    const b = this.isSatisLv(ctx.playerLevel ?? null);
    if (a == null || b == null) return null;
    return a === 1 && b === 1
      && this.isMaxLevel(1) === 1 ? 1 : 0;
  }
  isEnoughStrengthened(ctx = {}) {
    const open = ctx.systemOpen?.("Special") ?? null;
    if (open == null) return null;
    if (!open) return 0;
    const s = this.findItemFromBag(3, ctx);
    const max = this.isMaxLevel(3);
    if (s === 1 && max === 1) return 1;
    const r = this.findItemFromBag(4, ctx);
    if (r === 1) return 1;
    if (s == null || max == null || r == null) return null;
    return 0;
  }
  isTreasure(ctx = {}) { return this.isEnoughStrengthened(ctx); }
  // 旧 isCanJobRing(row): 只查 cost[0]。
  isCanJobRing(row, ctx = {}) {
    if (!row) return 0;
    if (row.pos > 1 && this.entry(4, row.pos)) return 0;
    const open = ctx.systemOpen?.("Special") ?? null;
    if (open == null) return null;
    if (!open) return 0;
    const c = row.cost?.[0];
    if (!c) return null; // 旧解引用抛错本层容忍
    if (typeof ctx.balance !== "function") return null;
    const have = ctx.balance(c.type, c.id);
    if (have == null) return null;
    return have >= c.count ? 1 : 0;
  }
  // 旧 isCanStrengthenRing: 余额查 cost 尾条,
  // 与 cost[1].count 比较 (怪癖)。
  isCanStrengthenRing(ringData, ctx = {}) {
    const open = ctx.systemOpen?.("Special") ?? null;
    if (open == null) return null;
    if (!open) return 0;
    if (!ringData) return 0;
    const cost = ringData.cost;
    if (!cost || cost.length < 2) return null;
    if (typeof ctx.balance !== "function") return null;
    const last = cost[cost.length - 1];
    const have = ctx.balance(last.type, last.id);
    if (have == null) return null;
    return have >= cost[1].count ? 1 : 0;
  }
  // 派发 sys29; 未知 msg 返回 null。
  apply(sys, msg, r) {
    if (sys !== 29) return null;
    if (msg === 1) {
      const type = r.i8();
      const count = r.i8();
      const raw = [];
      for (let i = 0; i < count; i++)
        raw.push({ pos: r.i8(), lv: r.i32() });
      this.arr = raw;
      const rows = [...raw];
      if (type === STRENGTHEN_TYPE.Equip && rows.length < 8)
        for (let o = rows.length; o < 8; o++)
          rows.push({ pos: o + 1, lv: 0 });
      sortByPos(rows);
      this.dic[type] = rows;
      return { type: "strengthen-data", strengthenType: type,
               typeName: STRENGTHEN_TYPE_NAME[type] ?? null,
               entries: rows.map((e) => ({ ...e })),
               rawCount: raw.length, remaining: r.remaining };
    }
    if (msg === 2) {
      const result = r.i8();
      const type = r.i8();
      const pos = r.i8();
      const lv = r.i32();
      const ev = { type: "strengthen-update", result,
        strengthenType: type,
        typeName: STRENGTHEN_TYPE_NAME[type] ?? null,
        pos, lv, tip: null, tipParam: null,
        hook: null, getPropsEvent: null,
        remaining: r.remaining };
      if (result === 0) {
        let rows = this.dic[type];
        const existed = !!rows;
        if (!rows) rows = this.dic[type] = [];
        let found = false;
        for (const e of rows)
          if (e.pos === pos) { e.lv = lv; found = true; }
        if (!found) rows.push({ pos, lv });
        sortByPos(rows);
        ev.hook = type === 3 || type === 4 ? "postResult"
          : type === 2 ? "postFourResult"
          : type === 5 ? "postWordFormuResult" : null;
        ev.createdDic = !existed; // 旧无 dic 抛错, 本层建表
      } else if (result === 1) {
        if (type === 1) ev.tip = "language_Tips83";
      } else if (result === 2) {
        if (type === 1) ev.tip = "language_Tips84";
      } else if (result === 3) {
        if (type === 1 || type === 3)
          ev.tip = "language_Tips85";
      } else if (result === 4) {
        if (type === 1) ev.tip = "language_Tips86";
        else if (type === 2) {
          const next = this.row("four", pos, lv + 1);
          if (next?.limit?.length === 4) {
            const g = this.row("four", pos,
              next.limit[0].lv);
            ev.tip = "language_FourImages_Text0";
            ev.tipParam = g
              ? (g.fsname == null ? g.endname
                 : g.fsname + g.endname) : null;
          }
        }
      } else if (result === 5) {
        // 旧第二个 case 5 (Tips89) 不可达, 不复刻
        if (type === 1) {
          const rows = this.dic[1];
          if (rows?.length) {
            const maxLv = Math.max(...rows.map((e) => e.lv));
            const row = this.row("equip", pos, maxLv);
            if (row?.limit?.length) {
              ev.tip = "language_Tips88";
              ev.tipParam = row.limit[0].lv;
            }
          }
        } else if (type === 3) {
          const owned = this.entry(3, pos);
          if (owned) {
            const next = this.row("special", pos,
              owned.lv + 1);
            if (next?.LVlimit) {
              ev.tip = "openSystemTips";
              ev.tipParam = next.LVlimit;
            }
          }
        }
      } else if (result === 6) {
        ev.getPropsEvent =
          STRENGTHEN_GET_PROPS_EVENT[type] ?? null;
      }
      this.lastUpdate = { result, strengthenType: type,
        pos, lv, tip: ev.tip, tipParam: ev.tipParam,
        getPropsEvent: ev.getPropsEvent };
      return ev;
    }
    return null;
  }
}
