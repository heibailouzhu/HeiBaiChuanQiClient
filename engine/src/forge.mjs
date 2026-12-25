// 锻造 (Forge) 消息解码与状态折叠
// (离线, 不连服务器)
// 证据: 旧客户端 app.ForgeMgr
//   (sysId=Forge=19, 注册
//   post_19_1..8, 发送
//   send_19_1..8) + app.RewardData
//   (type:i8,id:i32,count:i32)
//   + app.ItemSeries.writeToBytes
//   (只写 createTime:f64, 故
//   send_19_4/5/8 的 series 是
//   f64 不是 registry 摘要的
//   writeByte) + 调用方
//   SynthesisView/SynthesisItem*
//   (19/1 合成), ForgeView
//   (19/3 拉概率档/19/2 锻造
//   1|10 次), ForgeRefiningView
//   (19/4 洗炼/19/5 替换),
//   ForgeUpStarView (19/8 升星),
//   ForgeRecycleView/ItemView
//   (19/7 拉回收状态/19/6 回收
//   一项, CD 到期自动重拉 19/7),
//   ForgeRecordView (history)。
// 配置: MergeTotal/MergeConfig/
//   ItemMergeConfig/ForgeBase
//   Config/ForgeConfig/YBrecover
//   Config/Refiningmaterials
//   Config/RefiningReplace
//   Config/RefiningBaseConfig/
//   UpstarConfig/UpstarPrice
//   Config/StdItems 经
//   config_tables 注入, 未注入
//   派生透出 null 不编造。
//   本地真实 config 核 (只读,
//   本体不入仓): 242 表,
//   MergeTotal 8 行/MergeConfig
//   8 组 33 行/ItemMergeConfig
//   8 组 33 子组 279 行 (Eid
//   1-807)/ForgeBaseConfig 扁平
//   10 键/ForgeConfig 3 档
//   (showRewards 19/22/25)/
//   YBrecoverConfig 9 行 (id
//   1-6,11-13)/Refiningmaterials
//   Config 223 件/RefiningReplace
//   Config 6 行 (id1-6)/
//   RefiningBaseConfig 15 行/
//   UpstarConfig 391 件×13 星
//   =5083 行/UpstarPriceConfig
//   2 行 (id1-2)。
// 消息布局 (逐 handler 核):
// - 19/1 合成结果: 空 handler
//   不读任何字节, 只作通知
//   (SynthesisView 刷新菜单/
//   红点); remaining 原样透出。
// - 19/2 锻造奖励: count:i8 +
//   count×RewardData。逐件若
//   StdItems[id] 存在才
//   historyIdx+1 并在
//   history<200 时 push
//   {desc,idx} (desc=本地时间
//   TIME_FORMAT_8 串 + " " +
//   language_Common_33 +
//   " |C:0x2eb52d&T:<名>|";
//   时间格式与语言文案未核,
//   本层存 at 毫秒 + itemName
//   + desc 占位拼法标注);
//   配置缺失/物品不存在不记
//   历史但奖励照常透出。
//   count<=0 不读 (i8 负数同)。
// - 19/3 概率档: probabilityID
//   :i8, >0 才返回该值, <=0
//   旧返回 undefined (视图
//   probabilityID 被写成
//   undefined, ruleArr[-1]
//   取不到); 本层照实:
//   probabilityID 存原值,
//   applied=值>0, 档配置
//   ForgeConfig[id] 注入时
//   透出 showRewards。
// - 19/4 洗炼结果: errcode:i8
//   + goodId:readNumber(u64)
//   + replace:i8 + currAttr:
//   string + newAttr:string
//   (顺序 replace 在两串前,
//   对象字段序不同勿混)。
//   无条件覆盖 refiningRuslt
//   (旧拼写 Ruslt 照留别名)。
//   视图 errcode=0 才用:
//   replace 真->已替换态
//   (newAttrBind(curr,curr)),
//   newAttr 非空->待替换,
//   否则失败。属性串
//   "type,value|..." 解析
//   派生 parseRefiningAttrs,
//   新旧对比 sort 1升/2降/
//   0平 (同 type 后到覆盖
//   对比基准, 照旧循环)。
// - 19/5 替换结果: errcode:i8;
//   仅 errcode<=0 才继续读
//   goodId:u64+currAttr:string
//   +newAttr:string 并覆盖
//   refiningReplaceRuslt;
//   errcode>0 旧不读余下
//   (remaining 透出, 怪癖)。
//   视图 post_19_5 只刷新当前
//   装备, 不看结果对象。
// - 19/6 回收一项结果:
//   errcode:i8; =0 读 id:i32
//   + num:i16, num>-1 且
//   _recycleInfo[id] 存在才
//   写 num 并 postItemUpdated
//   (id) (旧 _recycleInfo[n]
//   缺失会抛错, 本层不抛,
//   透出 applied=false 标注
//   偏离防崩); !=0 时旧弹
//   errCode[errcode-1] 文案,
//   errcode=7 静默不弹
//   (怪癖), 越界 errcode
//   文案 undefined。本层
//   透出 errText/quiet 不弹窗。
// - 19/7 回收状态全量: 先清
//   _recycleInfo, count:i32 +
//   count×{id:i32,cd:i32,
//   num:i16}; 同 id 后到覆盖。
//   cd 为剩余秒 (视图
//   cdTimer=1000*cd+getTimer,
//   到期重拉 19/7); num=-1
//   视图隐藏次数。getRecycle
//   Arr: YBrecoverConfig 逐行
//   displaylimit 过
//   isCheckOpen 且非
//   (recycleInfo[id] 存在且
//   cd==0) 才入列 (怪癖:
//   cd 归零的行反而消失,
//   无状态行保留)。
// - 19/8 升星结果: errcode:i8
//   原样返回; 0 成功动画,
//   4 失败动画, 1/2/3 弹
//   language_Tips97/
//   Omission_txt68/_txt69
//   (文案未核只透出键名),
//   其余值旧无动作。本层
//   透出 outcome 分类。
// 发送语义 (调用方前置):
// - 19/1 合成: Eid:u16 +
//   times:i8 (1|10); 前置
//   材料够 isSynthesisItem
//   + 背包余量 BagRemain
//   Config[6|19] + clicklimit
//   为假先弹确认框。
// - 19/2 锻造: times:i8
//   (1|10); 前置等级>=
//   ForgeBaseConfig.forge
//   onelevel/forgetenlevel,
//   材料 itemID 数量>=one/ten,
//   背包余量 [8|9] (真实
//   config 两 level 均为 999,
//   one=10/ten=100, 照实)。
// - 19/3 拉概率档: 空载荷
//   (ForgeView.open)。
// - 19/4 洗炼: tab:i8
//   (页签+1: 1 身上装备/
//   2 背包装备, 页签文案
//   language_Refining_Text1
//   未核) + series:f64 +
//   seletePos:i8 (锁定属性
//   位图: RefiningReplace
//   Config 行 id 位 1<<id
//   异或累积, 勾选付费替换
//   材料); 前置消耗缺口
//   getItemIDByCost2 为 0。
// - 19/5 替换: tab:i8 +
//   series:f64 (确认框后)。
// - 19/6 回收: id:i32
//   (YBrecoverConfig 行 id,
//   行按钮无前置直发, 门槛
//   只在行显示 rect 遮罩)。
// - 19/7 拉回收状态: 空载荷
//   (ForgeRecycleView.open +
//   CD 到期)。
// - 19/8 升星: series:f64 +
//   seletePos:i8 (UpstarPrice
//   Config 行 id 位图同上);
//   前置同 19/4 消耗缺口 0,
//   当前星行 UpstarConfig
//   [itemId][wStar] 须存在
//   (满星视图不发)。
// 派生 (旧 ForgeMgr/Refining
//   Data/UpstarData):
// - getMergeMenu: MergeTotal
//   行 openLv<=等级 &&
//   openZs<=转生 &&
//   openserverDay<=开服天数,
//   按 sort 升序。
// - getMergeSecMenu(id):
//   MergeConfig[id] 行
//   rebornconds/levelconds/
//   dayconds 门槛; gameMode
//   =1 且 id=4 只留 index
//   1/3 (怪癖)。
// - getItemSynthesis(id,index):
//   ItemMergeConfig[id][index]
//   行 circle/level/
//   openserverday 门槛;
//   second_index=1 时
//   gameMode0 排除 Eid
//   801-807/mode1 排除
//   80-85, second_index=3
//   时 mode0 排除 105-111/
//   mode1 排除 98-104
//   (怪癖照实)。
// - isSynthesisItem/getForge
//   Red/getOneLvRed/getTwo
//   LvRed/getForgeRed2: 材料
//   拥有量 ownedCount(type,
//   id) 与开放判定 checkOpen
//   (cond) 经注入, 缺任一
//   返回 null; 红点逻辑照旧
//   (mergelimit 不过无红点,
//   redpointlimit 不过无
//   红点, 任一材料不足无)。
// - sortEquip/sortEquipXiLian:
//   只留 Refiningmaterials
//   Config 有行的装备, 按
//   StdItems.type 映射 sortId
//   (洗炼版多 11->10/12->11/
//   13->12/14->13) 再
//   itemlevel 降序; 配置
//   缺失返回 null。
// 安全: ForgeMgr/Forge*/
//   Synthesis*/RefiningData/
//   UpstarData 类 grep http/
//   report/navigate/window.
//   open/ExternalInterface/
//   location/XMLHttpRequest
//   无命中, 无第三方上报/
//   跳转; GaimItemWin 材料
//   获取窗为游戏内视图,
//   本层只透出不打开。
//
// 未定性: 19/1 通知语义
//   (成功/失败不区分)、
//   19/3 <=0 档、19/6 errcode
//   7 静默原因与各 errCode
//   服务端触发条件、19/8
//   1/2/3 文案、tab 页签
//   文案、TIME_FORMAT_8 与
//   language_Common_33 文案、
//   gameMode 取值来源、
//   ownedCount 货币 (type>0)
//   余额映射未接 (注入方
//   返回 null 时红点未知)。

export const FORGE_ERR_CODE = [
  "配置错误", "等级，转生未到",
  "开放时间未到", "时间已结束",
  "回收次数不足", "特权等级不足",
  "物品不存在", "数据异常",
  "数据异常",
];
export const FORGE_HISTORY_MAX = 200;

// 洗炼属性串 "type,value|..."
// -> [{type,value}]; 空串 []
// (旧 refiningBind 空串清列)。
export function parseRefiningAttrs(s) {
  if (!s) return [];
  return s.split("|").map((part) => {
    const r = part.split(",");
    return { type: Number(r[0]),
             value: Number(r[1]) };
  });
}
// 新属性对比旧: sort 1升/2降/
// 0平; 旧串同 type 多行时
// 后行覆盖判定 (照旧循环)。
export function refiningAttrCompare(
    currAttr, newAttr) {
  const curr = currAttr
    ? currAttr.split("|") : [];
  return parseRefiningAttrs(newAttr)
    .map((a) => {
      let sort = 0;
      for (const part of curr) {
        const h = part.split(",");
        if (h[0] == a.type)
          sort = a.value > h[1] ? 1
            : a.value < h[1] ? 2 : 0;
      }
      return { ...a, sort };
    });
}
// 锁定/付费替换位图: 选中
// itemid 集合 -> 1<<行id
// 异或累积 (旧 refreshReplace)。
export function forgeSelectPos(
    rows, selectedItemIds) {
  let pos = 0;
  for (const row of rows ?? [])
    if (selectedItemIds
        .includes(row.itemid))
      pos ^= 1 << row.id;
  return pos;
}

export class ForgeStore {
  constructor({ now = () => Date.now() }
              = {}) {
    this._now = now;
    this._conf = null;
    this.clear();
  }
  // 注入配置查询 (config_tables
  // forge* 方法 + itemView +
  // ownedCount/checkOpen 上下文),
  // 见 session.setForgeTables。
  setConfProviders(conf) {
    this._conf = conf;
  }
  _p(name, ...args) {
    return this._conf?.[name]?.(...args)
      ?? null;
  }
  itemView(id) {
    return this._p("itemView", id);
  }
  clear() {
    this.history = []; // {desc,idx,at,id,name}
    this.historyIdx = -1;
    this.recycleInfo = {}; // id->{id,cd,num}
    this.refiningResult = null;
    this.refiningReplaceResult = null;
    this.probabilityID = 1; // 旧 ForgeView 初值
    this.lastRewards = [];
    this.lastUpStar = null;
    this.loaded = false; // 收到过 sys19
    this.recycleLoaded = false;
  }
  // 旧拼写别名 (refiningRuslt)
  get refiningRuslt() {
    return this.refiningResult;
  }
  get refiningReplaceRuslt() {
    return this.refiningReplaceResult;
  }

  // ---- 派生: 合成菜单/红点 ----
  mergeMenu({ level = null,
              circle = null,
              openDay = null } = {}) {
    const rows = this._p("mergeTotalRows");
    if (!rows || level == null
        || circle == null
        || openDay == null) return null;
    return rows
      .filter((r) => r.openLv <= level
        && r.openZs <= circle
        && r.openserverDay <= openDay)
      .sort((a, b) => a.sort < b.sort
        ? -1 : a.sort > b.sort ? 1 : 0);
  }
  mergeSecMenu(id, { level = null,
                     circle = null,
                     openDay = null,
                     gameMode = null } = {}) {
    const rows = this._p(
      "mergeSecRows", id);
    if (!rows || level == null
        || circle == null
        || openDay == null
        || gameMode == null) return null;
    return rows.filter((r) => {
      if (gameMode === 1 && id === 4
          && r.index !== 1
          && r.index !== 3) return false;
      return (r.rebornconds || 0) <= circle
        && (r.levelconds || 0) <= level
        && r.dayconds <= openDay;
    });
  }
  itemSynthesis(id, index,
                { level = null,
                  circle = null,
                  openDay = null,
                  gameMode = null } = {}) {
    const rows = this._p(
      "itemMergeRows", id, index);
    if (!rows || level == null
        || circle == null
        || openDay == null
        || gameMode == null) return null;
    return rows.filter((b) => {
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
  }
  // 材料是否够 (旧 isSynthesisItem);
  // ownedCount 未注入/返回 null
  // 时整体 null 不编造。
  isSynthesisItem(table, times = 1) {
    if (!table) return null;
    for (const row of table) {
      const have = this._p(
        "ownedCount", row.type, row.id);
      if (have == null) return null;
      if (have < row.count * times)
        return false;
    }
    return true;
  }
  // 旧 getForgeRed(table, limit, times)
  forgeRed(table, limit = null,
           times = 1) {
    const enough = this.isSynthesisItem(
      table, times);
    if (enough == null) return null;
    if (!enough) return false;
    if (limit) {
      const open = this._p(
        "checkOpen", limit);
      if (open == null) return null;
      if (!open) return false;
    }
    return true;
  }
  _lvRed(rows) {
    // rows: ItemMerge 行数组
    let any = false;
    for (const r of rows) {
      if (!r.redpoint) continue;
      any = true;
      let n = 0;
      const mergeOpen = r.mergelimit
        ? this._p("checkOpen",
                  r.mergelimit)
        : true;
      if (mergeOpen == null) return null;
      n = mergeOpen ? 0 : 1;
      for (const c of r.table ?? []) {
        const have = this._p(
          "ownedCount", c.type, c.id);
        if (have == null) return null;
        if (have < c.count) {
          n = 1; break;
        }
      }
      if (r.redpointlimit) {
        const open = this._p(
          "checkOpen", r.redpointlimit);
        if (open == null) return null;
        if (!open) n = 1;
      }
      if (n === 0) return true;
    }
    return any ? false : false;
  }
  // 旧 getTwoLvRed(id, index)
  twoLvRed(id, index) {
    const rows = this._p(
      "itemMergeRows", id, index);
    if (!rows) return null;
    return this._lvRed(rows);
  }
  // 旧 getOneLvRed(id): 全子组
  oneLvRed(id) {
    const groups = this._p(
      "itemMergeGroups", id);
    if (!groups) return null;
    for (const rows of groups) {
      const red = this._lvRed(rows);
      if (red == null) return null;
      if (red) return true;
    }
    return false;
  }
  // 旧 getForgeRed2: 任一一级
  // 菜单红点 -> 1, 否则 0;
  // 未知透出 null。
  forgeRed2() {
    const rows = this._p("mergeTotalRows");
    if (!rows) return null;
    for (const r of rows) {
      const red = this.oneLvRed(r.id);
      if (red == null) return null;
      if (red) return 1;
    }
    return 0;
  }
  // 旧 getRecycleArr (见头注怪癖);
  // checkOpen 未注入 -> null。
  recycleArr() {
    const rows = this._p("ybRecoverRows");
    if (!rows) return null;
    const out = [];
    for (const s of rows) {
      const open = this._p(
        "checkOpen", s.displaylimit);
      if (open == null) return null;
      if (!open) continue;
      const info = this.recycleInfo[s.id];
      if (info && info.cd === 0) continue;
      out.push(s.id);
    }
    return out;
  }
  // 旧 RefiningData.sortEquip /
  // UpstarData.sortEquipXiLian:
  // items 为 [{wItemId,...}]。
  sortEquip(items, { xiLian = false }
            = {}) {
    if (!items
        || !this._conf
             ?.refiningMaterials)
      return null;
    const out = [];
    for (const item of items) {
      const mat = this._p(
        "refiningMaterials",
        item.wItemId);
      if (mat === undefined) return null;
      if (!mat) continue;
      const view = this.itemView(
        item.wItemId);
      if (!view) return null;
      const t = view.type;
      let sortId = t === 4 ? 3
        : t === 7 ? 4 : t === 6 ? 5
        : t === 3 ? 6 : t === 8 ? 7
        : t === 9 ? 8 : t;
      if (xiLian)
        sortId = t === 11 ? 10
          : t === 12 ? 11
          : t === 13 ? 12
          : t === 14 ? 13 : sortId;
      out.push({ items: view, item,
                 sortId });
    }
    out.sort((a, b) =>
      a.sortId < b.sortId ? -1
      : a.sortId > b.sortId ? 1
      : a.items.itemlevel
          > b.items.itemlevel ? -1
      : a.items.itemlevel
          < b.items.itemlevel ? 1
      : undefined);
    return out;
  }

  // 派发 sys19; 未注册 msg 返回 null。
  apply(sys, msg, r) {
    if (sys !== 19) return null;
    this.loaded = true;
    if (msg === 1) {
      // 空 handler: 不读字节
      return { type: "forge-merge-notice",
               msg,
               remaining: r.remaining };
    }
    if (msg === 2) {
      const count = r.i8();
      const rewards = [];
      if (count > 0)
        for (let a = 0; a < count; a++) {
          const reward = {
            type: r.i8(), id: r.i32(),
            count: r.i32() };
          rewards.push(reward);
          const view = this.itemView(
            reward.id);
          if (view) {
            this.historyIdx += 1;
            if (this.history.length
                < FORGE_HISTORY_MAX) {
              const at = this._now();
              this.history.push({
                // desc 拼法同旧, 时间/
                // 语言文案未核占位
                desc: `${at} `
                  + `language_Common_33 `
                  + `|C:0x2eb52d&T:`
                  + `${view.name}|`,
                idx: this.historyIdx,
                at, id: reward.id,
                name: view.name,
              });
            }
          }
        }
      this.lastRewards = rewards;
      return { type: "forge-rewards", msg,
               count, rewards,
               historyLength:
                 this.history.length,
               historyIdx: this.historyIdx,
               remaining: r.remaining };
    }
    if (msg === 3) {
      const probabilityID = r.i8();
      this.probabilityID = probabilityID;
      const conf = probabilityID > 0
        ? this._p("forgeConfigRow",
                  probabilityID)
        : null;
      return { type: "forge-probability",
               msg, probabilityID,
               applied: probabilityID > 0,
               showRewards:
                 conf?.showRewards ?? null,
               confMissing:
                 probabilityID > 0
                 && !conf,
               remaining: r.remaining };
    }
    if (msg === 4) {
      const errcode = r.i8();
      const goodId = r.u64();
      const replace = r.i8();
      const currAttr = r.string();
      const newAttr = r.string();
      this.refiningResult = {
        errcode, goodId, currAttr,
        newAttr, replace };
      return { type: "forge-refining",
               msg, ...this.refiningResult,
               outcome: errcode !== 0
                 ? "error"
                 : replace ? "replaced"
                 : newAttr ? "pending-replace"
                 : "failed",
               currAttrs:
                 parseRefiningAttrs(currAttr),
               newAttrs:
                 refiningAttrCompare(
                   currAttr, newAttr),
               remaining: r.remaining };
    }
    if (msg === 5) {
      const errcode = r.i8();
      if (errcode > 0)
        // 旧不读余下 (怪癖)
        return { type:
                   "forge-refining-replace",
                 msg, errcode,
                 applied: false,
                 remaining: r.remaining };
      const goodId = r.u64();
      const currAttr = r.string();
      const newAttr = r.string();
      this.refiningReplaceResult = {
        errcode, goodId, currAttr,
        newAttr };
      return { type:
                 "forge-refining-replace",
               msg, errcode, applied: true,
               ...this
                 .refiningReplaceResult,
               remaining: r.remaining };
    }
    if (msg === 6) {
      const errcode = r.i8();
      if (errcode !== 0)
        return { type: "forge-recycle",
                 msg, errcode,
                 applied: false,
                 quiet: errcode === 7,
                 errText: errcode === 7
                   ? null
                   : FORGE_ERR_CODE
                       [errcode - 1] ?? null,
                 remaining: r.remaining };
      const id = r.i32(), num = r.i16();
      const info = this.recycleInfo[id];
      const applied = num > -1 && !!info;
      if (applied) info.num = num;
      return { type: "forge-recycle", msg,
               errcode, id, num, applied,
               // 旧缺 info 会抛错, 本层
               // 不抛透出 (防崩偏离)
               missingInfo: !info,
               itemUpdated: applied
                 ? id : null,
               remaining: r.remaining };
    }
    if (msg === 7) {
      this.recycleInfo = {};
      const count = r.i32();
      const entries = [];
      for (let n = 0; n < count; n++) {
        const e = { id: r.i32(),
                    cd: r.i32(),
                    num: r.i16() };
        this.recycleInfo[e.id] = e;
        entries.push(e);
      }
      this.recycleLoaded = true;
      return { type: "forge-recycle-list",
               msg, count, entries,
               remaining: r.remaining };
    }
    if (msg === 8) {
      const errcode = r.i8();
      const outcome = errcode === 0
        ? "success"
        : errcode === 4 ? "failed"
        : errcode === 1 ? "tips97"
        : errcode === 2
          ? "omission-txt68"
        : errcode === 3
          ? "omission-txt69"
        : "unknown";
      this.lastUpStar = { errcode,
                          outcome };
      return { type: "forge-upstar", msg,
               errcode, outcome,
               tipKey: errcode === 1
                 ? "language_Tips97"
                 : errcode === 2
                   ? "language_Omission_txt68"
                   : errcode === 3
                     ? "language_Omission_txt69"
                     : null,
               remaining: r.remaining };
    }
    return null;
  }
}
