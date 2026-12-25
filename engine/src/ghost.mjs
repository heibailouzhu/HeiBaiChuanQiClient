// 神魔之体 (ghost) 消息解码与状态折叠 (离线,
// 不连服务器)
// 证据: 旧客户端 app.GhostMgr (sysId=ghost=31,
//   注册 post_31_1/2, 发送 send_31_1/2,
//   ghostInfo/getRed/getRedById) +
//   app.GhostView (四页签神魔之体/共鸣/说明/
//   保险, updateView 行派生/成功率/共鸣加成,
//   upPost 单次/upPost2+autoUpPost 自动修炼,
//   checkYes 元宝代替) + app.GhostAutoView
//   (自动目标等级选择, 默认当前+1 上限 10) +
//   app.ResonateItemRender (行按钮修炼/自动,
//   nBless>=10000 满保险标记, 满级拦截) +
//   app.RoleGhostView (角色页神魔节 Lv1-5 与
//   总等级) + app.NWRFmB.yNovAn (进图初始化
//   自动 send_31_1)。文案 language_Ghost_*
//   核 RoleBasePanel 语言表。
// 配置: demonsbodyConfig[pos][level]{pos,
//   level,name,text,attr[{type,value}],
//   cost[{type,id,count}],probability} +
//   demonslevelConfig[kind][level]{pos,level,
//   text,attr} (kind0 所有均达/kind1 最高) +
//   demonsconstConfig 扁平对象 {maxlevel,
//   titleattr[],demonspoints} +
//   DemonsReplaceConfig[id]{id,itemid,price}
//   (元宝代替价)。本地真实 config 核:
//   body 5 pos (1嗜血/2穿杨/3怒斩/4激斗/
//   5强身) x lv0-10 连续, attr 恒单条
//   (type79/82/75/136/6), cost 恒
//   [{type0,id970 神魔结晶,count1},
//   {type2,id2 绑定金币,count100}],
//   probability lv1=10000 其余 4000 (40%,
//   旧视图不读此字段, 成功率文案公式见下);
//   level 两 kind 均 lv1-10 (无 lv0 行),
//   attr 恒单条 type77; const maxlevel=10,
//   titleattr 6 条; replace 仅一行
//   {id0,itemid970,price50}。配置本体不入仓。
// 消息布局 (字段序/宽度逐 handler 核):
// - 31/1 神魔列表: count:i8, count x
//   {id:i8, nLv:i32, nBless:i32}。折叠:
//   先 ObjectPool.wipe 整表清空再逐条写
//   ghostInfo[id]={nLv,nBless}, 同 id 后写
//   覆盖; count 负数旧循环不执行但表已清
//   (怪癖)。发送 send_31_1 空载荷: 进图
//   初始化自动发一次, GhostView 打开再发。
// - 31/2 修炼回包: result:i8; result 非 0
//   且非 4 时旧只弹 language_Ghost_result
//   [result-1] 提示 (1最大等级/2时间未到/
//   3等级转生未到) 并 return null, 后续
//   字段不读 (服务端此类回包应只有 result
//   一字节, 多余字节旧留 unread); result
//   =0 成功/4 失败 (result 文案表 [3]=
//   「失败」, GhostView post_31_2 以
//   result 真值判 payResultMC 动画) 时继续
//   {id:i8, nLv:i32, nBless:i32} 并写
//   ghostInfo[id]。失败清零等级/祝福值
//   只增 (DESC/DESC10) 均由服务端新值
//   体现, 本层只折叠下发值。result>4 或
//   负数旧查文案表越界得 undefined 提示,
//   本层 tip 透出 null 标注。发送
//   send_31_2(id:i8, useYuanbao:i8): 第二
//   字节为 GhostView checkYes.selected
//   (元宝代替神魔结晶开关 0/1)。
// 行派生 (旧 GhostView.updateView): 遍历
//   demonsbodyConfig pos; 有 info 且 nLv
//   真值取 body[pos][nLv] 行 name/attr,
//   否则 nLv 显示 0、nBless 取 info 值或
//   0、取 body[pos][0] 行, isRed=getRed
//   (pos)。保险条 value=nBless/max=10000,
//   成功率% = nBless>=10000 ? 100 :
//   40+0.1*floor(nBless/100) (DESC11)。
//   共鸣: l=各 pos 最小 nLv (任一未激活
//   l=0, 全激活才为 min; l 初值 999 仅
//   配置为空时残留怪癖), p=最大 nLv;
//   加成 = (l?demonslevelConfig[0][l]
//   .attr[0].value:0) + (p?demonslevel
//   Config[1][p].attr[0].value:0), 行缺失
//   该项 0 (DESC2)。总等级 RoleGhostView
//   只加总 pos1-5 已有条目 nLv。
// 红点 (旧 getRed/getRedById): 自己转生
//   (propSet.MzYki=AP_ACTOR_CIRCLE)>=4 且
//   背包神魔结晶 970 数量>0 时, 指定 pos
//   未激活 (无条目或 nLv=0) 返回 1; 不
//   指定时 pos1-5 任一未激活返回 1; 否则
//   0。getRedById(itemId) 只查每 pos 的
//   lv1 行 cost 是否含该 id (怪癖: 不查
//   其他等级行, 真实配置各等级 cost 相同
//   故无差), 命中返回 getRed() 否则 0。
//   转生/结晶数/配置未注入时本层透出
//   null 不冒充 (旧无玩家直接返回 0,
//   偏离标注)。
// 修炼拦截 (视图层, 会话不拦): 行按钮
//   nLv>=maxlevel 弹已达最大等级不发;
//   upPost 先查消耗 (getCostObj 用
//   cfgCur.cost, cfgCur 是 updateView
//   循环末行泄漏的最后一 pos 当前行,
//   怪癖, 真实配置各 pos cost 相同故
//   无差), 材料不足开 GaimItemWin 获取
//   途径窗不发包, 足够才 send_31_2。
//   自动修炼 150ms 定时, autoLock 一次
//   一发 (updateView 时解锁), 达目标
//   等级停, 材料不足停+开获取窗; 元宝
//   代替且元宝<price 时停自动但当次仍
//   发包 (逗号表达式怪癖)。本层切片
//   只复刻结晶不足拦截与满级拦截, 绑定
//   金币/元宝余额未接线不拦标注, 获取
//   途径窗/VipView (receiveBtn) 内部窗
//   不复刻。
// 安全: 旧 GhostMgr/GhostView/GhostAuto
//   View/RoleGhostView/ResonateItemRender
//   类 grep http/report/navigate/
//   window.open/ExternalInterface/
//   location 无命中, 无第三方上报/跳转;
//   onGetProps/clickFunction 内部
//   GaimItemWin/VipView 不复刻。本层只
//   发游戏包。
//
// 未定性/旧客户端怪癖 (原样复刻或透出):
// - 31/2 result 1-3 后续字段不读; 4 是
//   失败却带新值折叠, 与 0 成功同路。
// - 31/1 count 负数清表后不读; id 不查
//   配置范围, 任意 i8 都入表 (面板只
//   显示配置 pos)。
// - cfgCur 末行泄漏/自动停仍发一次/
//   getRedById 只查 lv1 行 cost, 见上。
// - attr type79 时旧把文案
//   language_Omission_txt103 替换为 104
//   (AttributeData 文案规则未核, 本层
//   只透出 {type,value} 不编造)。

export const GHOST_ITEM_ID = 970; // 神魔结晶
export const GHOST_BLESS_MAX = 10000;
export const GHOST_AUTO_INTERVAL_MS = 150;
export const GHOST_RESULT_TEXTS = {
  1: "最大等级", 2: "时间未到",
  3: "等级转生未到", 4: "失败",
};

// 旧 GhostView 成功率公式 (DESC11)。
export function ghostSuccessPct(nBless) {
  return nBless >= GHOST_BLESS_MAX ? 100
    : 40 + 0.1 * Math.floor(nBless / 100);
}

export class GhostStore {
  constructor() {
    this._conf = null;
    this.clear();
  }
  // 注入配置查询: bodyRow(pos,lv)/bodyPosList()
  // /levelRow(kind,lv)/constConfig()/
  // replaceConfig(), 见 config_tables。
  setConfProviders(conf) { this._conf = conf; }
  bodyRow(pos, lv) {
    return this._conf?.bodyRow?.(pos, lv) ?? null;
  }
  bodyPosList() {
    return this._conf?.bodyPosList?.() ?? null;
  }
  levelRow(kind, lv) {
    return this._conf?.levelRow?.(kind, lv) ?? null;
  }
  constConfig() {
    return this._conf?.constConfig?.() ?? null;
  }
  replaceConfig() {
    return this._conf?.replaceConfig?.() ?? null;
  }
  clear() {
    this.ghostInfo = {}; // pos -> {nLv, nBless}
    this.loaded = false; // 收到过 31/1
    this.lastResult = null; // 31/2 result 原值
    this.resultCount = 0;
  }
  entry(pos) { return this.ghostInfo[pos] ?? null; }
  // 旧 RoleGhostView 总等级: 只加总 pos1-5
  // 已有条目 (缺失按 Lv0 不计)。
  totalLevel() {
    let n = 0;
    for (let pos = 1; pos <= 5; pos++)
      if (this.ghostInfo[pos]) n += this.ghostInfo[pos].nLv;
    return n;
  }
  // 旧 GhostView 共鸣派生: {minLv,maxLv,
  // bonusMin,bonusMax,bonus}; 配置未注入时
  // pos 取 1-5 (getRed/RoleGhost 硬编码域),
  // bonus 透出 null 不冒充。
  resonance() {
    const posList = this.bodyPosList() ?? [1, 2, 3, 4, 5];
    let l = 999, p = 0;
    for (const pos of posList) {
      const info = this.ghostInfo[pos];
      if (info?.nLv) {
        if (this.bodyRow(pos, info.nLv)) {
          if (info.nLv < l) l = info.nLv;
          if (info.nLv > p) p = info.nLv;
        }
      } else l = 0;
    }
    if (!this._conf)
      return { minLv: l, maxLv: p, bonusMin: null,
               bonusMax: null, bonus: null };
    const bonusMin = l
      ? this.levelRow(0, l)?.attr?.[0]?.value ?? 0 : 0;
    const bonusMax = p
      ? this.levelRow(1, p)?.attr?.[0]?.value ?? 0 : 0;
    return { minLv: l, maxLv: p, bonusMin, bonusMax,
             bonus: bonusMin + bonusMax };
  }
  // 旧 getRed(id): ctx {circle 转生,
  // itemCount 结晶数}; 未注入透出 null。
  getRed(id = 0, { circle = null,
                   itemCount = null } = {}) {
    if (circle == null || itemCount == null)
      return null;
    if (circle >= 4 && itemCount > 0) {
      if (id) {
        const info = this.ghostInfo[id];
        if (!info || !info.nLv) return 1;
      } else {
        for (let pos = 1; pos <= 5; pos++) {
          const info = this.ghostInfo[pos];
          if (!info || !info.nLv) return 1;
        }
      }
    }
    return 0;
  }
  // 旧 getRedById: 只查各 pos lv1 行 cost
  // (怪癖); 配置未注入透出 null。
  getRedById(itemId, ctx = {}) {
    const posList = this.bodyPosList();
    if (!posList) return null;
    for (const pos of posList) {
      const row = this.bodyRow(pos, 1);
      if (row?.cost?.some((c) => c.id === itemId))
        return this.getRed(0, ctx);
    }
    return 0;
  }
  // 派发 sys31; 未注册 msg 返回 null。
  apply(sys, msg, r) {
    if (sys !== 31) return null;
    if (msg === 1) {
      this.ghostInfo = {}; // 旧 wipe 整表清空
      const count = r.i8();
      const entries = [];
      for (let a = 0; a < count; a++) {
        const id = r.i8();
        const entry = { nLv: r.i32(), nBless: r.i32() };
        this.ghostInfo[id] = entry; // 同 id 后写覆盖
        entries.push({ id, ...entry });
      }
      this.loaded = true;
      return { type: "ghost-list", count, entries,
               total: Object.keys(this.ghostInfo).length,
               remaining: r.remaining };
    }
    if (msg === 2) {
      const result = r.i8();
      this.lastResult = result;
      this.resultCount++;
      if (result !== 0 && result !== 4) {
        // 旧只弹提示 return null, 后续不读
        return { type: "ghost-up-result", result,
                 tip: GHOST_RESULT_TEXTS[result] ?? null,
                 applied: false, success: false,
                 remaining: r.remaining };
      }
      const id = r.i8();
      const entry = { nLv: r.i32(), nBless: r.i32() };
      this.ghostInfo[id] = entry;
      return { type: "ghost-up-result", result,
               tip: GHOST_RESULT_TEXTS[result] ?? null,
               applied: true, success: result === 0,
               id, ...entry, remaining: r.remaining };
    }
    return null;
  }
}
