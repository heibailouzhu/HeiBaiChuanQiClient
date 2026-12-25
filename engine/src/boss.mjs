// Boss 消息解码与状态折叠 (离线, 不连服务器)
// 证据: 旧客户端 app.UyfaJ (sysId=Boss=49,
//   注册 post_49_1/2/3/4/6, 发送 send_49_1/2,
//   isShowRed/getRedDimensionBoss/addBoss 静态
//   刷新提示) + app.BossData (bossModel:
//   bossList/isSuccess/tabBarDic/bossTimesDic/
//   getListByTab/getRankTab/getMagicBossCfgList/
//   getDimensionBossInfo/getDimensionBossCfgList)
//   + app.BossView/BossListView/BossItemView/
//   BossDropView (页签/列表/掉落/立即前往) +
//   app.MagicBossView/MagicBossInfoShowView
//   (mold1 神装 Boss 与归属玩家窗) +
//   app.PersonalBossView (mold6 个人) +
//   app.DimensionBossView/DimensionBossRoleInfo
//   (mold7 次元) + app.BossRuleIcon/
//   DimensionBossRuleIcon (红点) + app.ChatMgr
//   type14 公告 -> UyfaJ.addBoss + app.TipsView
//   刷新提示点击前往 + app.NWRFmB.yNovAn
//   (进图初始化自动 send_49_1)。注意与 equip
//   sys7/15 Boss 归属查询是两套, 不混淆:
//   本系统 49/3 是 Boss 归属玩家下发。
// 配置: BossConfig[Serial]{Serial,mold,
//   entityid,endmap,describe,dropId[{type,id,
//   count}],consume,delivery,vip,openday,
//   levellimit,berebornlimit,reborn,showwindow,
//   showlimit,timeslot[{StartTime,EndTime}],
//   showascription/showbrave/showpartake,
//   defineshow*/chanceshow*/ascription/brave/
//   partake,firstprize,...} +
//   ShenZhuangBossConfig 扁平对象 {number,level,
//   pidlevel} + Monster[entityid]{name,modelid,
//   propid} + Props[propid]{nMaxHpAdd} +
//   Scenes[endmap]{scencename}。本地真实
//   config 核: BossConfig 51 行 Serial1-51
//   连续且键=Serial, mold 分布 1:6/2:11/3:6/
//   4:19/5:4/6:4/7:1, entityid 全在 Monster
//   (466 行) 内、endmap 全在 Scenes (356 行)
//   内、Monster.propid 全在 Props (445 行) 内;
//   delivery 恒 1 (51/51, 旧 btn_go2 飞鞋分支
//   真实配置不触发), vip 仅 mold2 五行 1-5,
//   showwindow 1 共12行/2 共6行/其余无,
//   limittimes -1 共35/21 共12/3 共4;
//   ShenZhuangBossConfig {number:10000,
//   level:1,pidlevel:999} (pidlevel=999 使
//   mold6 页签/红点按旧等级门槛实际恒隐藏,
//   照实复刻不改); mold7 仅 Serial31
//   entityid386, timeslot 三段
//   37800-39000/52200-53400/73800-75000
//   (秒-of-day)。配置本体不入仓。
// 消息布局 (字段序/宽度逐 handler 核):
// - 49/1 Boss 列表: count:i32, count x
//   {serial:i32, refreshRaw:i32 (旧
//   DateUtils.formatMiniDateTime 转毫秒:
//   MINI_DATE_TIME_BASE + (0x7fffffff & raw)
//   *1000, BASE=Date.UTC(2010,0)+本地时区
//   偏移分钟*60000, 高位被掩掉是旧怪癖),
//   deliveryTime:i32, hpMaxCount:i32,
//   hpCurrent:i32}。折叠: 仅当
//   BossConfig[serial] 存在才写
//   bossList[serial]={mold:cfg.mold,bossVo},
//   无配置行整条丢弃 (旧怪癖, 本层计数
//   droppedNoConfig 透出); bossList 不清空
//   整表, 逐 serial 覆盖, 本次未下发的旧
//   条目残留 (旧怪癖); count 负数旧循环不
//   执行。BoosVo (旧拼写) 空 VO 类。
// - 49/2 前往结果: isSuccess:i8 (旧命名
//   isSuccess 但 0 才是成功: BossView/
//   DimensionBossView onEnterMap 均
//   0==isSuccess 时关窗, mold5/6 另以
//   actTime>0 发 TimerEvent 倒计时),
//   actTimeRaw:u32, actTime=actTimeRaw-
//   serverTime/1000 (秒, 可为负/小数; 本层
//   serverTime 未接线用注入 now 近似并标注)。
//   返回 {actTime} 给视图, bossModel.
//   isSuccess 存原值。发送 send_49_2
//   (bossId:i32, entityid:i32): 先写
//   bossModel.bossId=bossId 再发包; 调用方
//   BossView/PersonalBossView/MagicBossView/
//   DimensionBossView 前往按钮与 TipsView
//   showwindow=1 提示, entityid 恒取
//   BossConfig[bossId].entityid (BossView
//   onGoto 先算 s=entityid?entityid:0 却仍
//   发 n.entityid, 死变量怪癖)。
// - 49/3 Boss 归属: unknown:i8 (旧 readByte
//   丢弃无命名), nBossid:i32, isBelong:i8;
//   仅 isBelong==1 时继续 {playerId:u32,
//   job:i8, sex:i8, playerName:string,
//   guildName:string, isSbk:i8, maxHp:i32,
//   currentHp:i32, recog:number(u64)}。
//   isBelong!=1 (含 2 等) 后续字段旧不读,
//   bossBelongVo 整体替换为新 VO (旧字段
//   不残留); MagicBossInfoShowView
//   updatePlayerData: isBelong==0 隐藏玩家
//   区, 否则按 recog 找实体/自己判 PK 色,
//   guildName 非空显示 <名> 且 isSbk==0
//   时无后缀、否则加 language_FuBen_Text16
//   后缀 (文案未核只透出 isSbk)。
// - 49/4 次数: type:i8, bossTimes:i32。
//   type0 -> bossTimesDic[7]={bossTimes,
//   levelLimt:ShenZhuangBossConfig.level};
//   type1 -> bossTimesDic[16]={bossTimes,
//   levelLimt:pidlevel}; 其他 type 旧
//   s=0/a=0 仍写 bossTimesDic[0]={bossTimes,
//   levelLimt:0} (怪癖照实)。levelLimt 为
//   旧拼写。消费方 VrAZQ.getActTaskDataArr
//   type2 活动提示按 ActivityId 查
//   bossTimesDic, bossTimes<=0 或等级<
//   levelLimt 不提示。零区 fixture 有真实
//   49/4 一帧 (type0, bossTimes4638),
//   本门该消息为真实帧验证, 其余合成。
// - 49/6 战斗结果: name:string,
//   count:i8, count x {type:u32,id:u32,
//   count:u32}, 旧直接 open FightResultWin2
//   {name,list} (标题/描述文案
//   language_Common_238/239/240 未核只透
//   出 name/list; count 为 i8 负数旧循环
//   不执行)。本层存 lastFightResult 并
//   计数, 不冒充已弹窗。
// - post_49_5 存在但未注册 (构造只注册
//   1/2/3/4/6): 旧方法体 roleNum:u32 ->
//   dimensionBossRoleInfo 并开
//   DimensionBossRoleInfo; 未注册意味着
//   服务端发 49/5 旧客户端无 handler,
//   本层 apply(49,5) 返回 null 照实,
//   不实现解码冒充已接入。
// 发送: send_49_1 空载荷拉列表 (进图
//   初始化自动发一次, BossView/
//   DimensionBossView 打开各发一次,
//   DimensionBossView 存活时每 2s 重拉、
//   倒计时归零再拉; 本层 live 打开面板
//   拉一次同 BossView, 不做 2s 轮询)。
// 页签派生 (旧 BossData): tabBarDic
//   1=language_System3「神装」/2=
//   "boss_tab_classic"/3="boss_tab_reinstall"/
//   4="boss_tab_Lord" (后三为资源键未核文案
//   只透出键)/5=language_System79「禁地」/
//   6=language_System80「个人」; getRankTab
//   按 tabBarDic 键序, bossList 中有该
//   mold 才出页签 (mold6 还需等级>=
//   pidlevel, 真实 999 恒不出), tabBarArr
//   存的是该 mold 首个条目 (不是页签
//   对象, getListByTab(tabIndex) 靠
//   tabBarArr[tabIndex].mold 反查, 怪癖);
//   getListByTab 只收 mold 真值且相等条目。
//   mold7 次元不在 tabBarDic 无页签, 走
//   DimensionBossView 单独入口。
// 列表行派生 (旧 BossListView.creatItem):
//   mold!=1: name=Monster[entityid].name,
//   icon=modelid, hp=Props[propid].nMaxHpAdd;
//   mold1: name=Scenes[endmap].scencename,
//   icon=Monster modelid, monsterName 取
//   配置 monsterName (真实 mold1 行无此
//   字段为 undefined)。getNoRepeat 按
//   entityid 去重: 同 entityid 两行比较
//   refreshTime, 较小者 entityid 置 null
//   后 splice 删除 (保留刷新较晚者; 相等
//   时删前者 e[e] 保留后者, 怪癖); mold1
//   行无 entityid 字段 (undefined===
//   undefined 恒真且删除判 null==entityid
//   对 undefined 亦真, mold1 行经此函数
//   全被删; 旧 mold1 走 MagicBossView
//   自有 creatItem 不经此函数, 照实标注,
//   本层 dedupeRows 复刻)。BossItemView:
//   mold2/3 显示刷新倒计时 (refreshTime-
//   serverTime>0 未刷新, <=0 已刷新),
//   mold4/5/6 显示 hp, mold1 显示
//   monsterName; vip>0 显示 bs_tq_<vip>。
// 红点派生: isShowRed 遍历 bossList,
//   mold6 且 deliveryTime>0 且等级>=
//   pidlevel 时返回 2 (不是 1, 怪癖),
//   否则 0; getRedDimensionBoss 按
//   serverTime 当地时分秒-of-day 落入任一
//   mold7 配置 timeslot [StartTime,EndTime]
//   (含端点) 返回 1 否则 0 (不查 bossList
//   是否有 mold7 条目, 只查配置)。
// 刷新提示 (旧 UyfaJ.addBoss, ChatMgr
//   type14 公告参数为 bossId): isShowTip
//   开且配置 showwindow 真值才提示;
//   showwindow=2 且已有 showwindow=2
//   提示在队列则跳过; showlimit
//   {lv,openday,zslv,viplv} 经 isCheckOpen
//   校验 (规则在 sys26/视图层未核, 本层
//   只透出 showlimit 不判定); bossSouce
//   (旧拼写) 按 bossId 存 {bossId,entityid,
//   showwindow,mold,AutoFly}, TipsView
//   点击 showwindow1 直接 send_49_2、
//   2 打开 BossView[mold,bossId]。本层
//   noteBossTip 复刻队列与去重, 提示窗
//   UI 不复刻。
// 安全: 旧 UyfaJ/Boss*/MagicBoss*/
//   PersonalBossView/DimensionBoss*/
//   FightResultWin2/BoosVo 类 grep
//   http/window.open/navigate/report/
//   ExternalInterface/location 无命中,
//   无第三方上报/跳转; onGetProps 内部
//   GaimItemWin 获取途径窗、FlyShoesView
//   飞鞋窗不复刻只标注。本层只发游戏包。
//
// 未定性/旧客户端怪癖 (原样复刻或透出):
// - 49/2 isSuccess 0=成功反直觉; actTime
//   仅 mold5/6 视图消费, 其余 mold 忽略。
// - 49/3 首字节无命名; isBelong 非 0/1
//   时视图按有归属处理但字段未读 (旧
//   updatePlayerData 只判 ==0)。
// - 49/4 其他 type 写 dic[0]; 真实帧
//   bossTimes4638 量级与「次数」命名不符
//   (或为剩余秒/积分), 语义待零区实测,
//   只透出原值。
// - post_49_5 未注册死方法; bossList
//   不整表清空残留; 无配置 serial 丢弃。
// - getNoRepeat mold1 undefined entityid
//   互删; PersonalBossView sortByOpenDay
//   比较器永不返回 0 且降序 (openday 大
//   在前) 与 setData 取首行+1 探下一行
//   算进度, 本层只透出 openday 不复刻
//   进度条公式 (皮肤层)。
// - MagicBossView.sort2 先算 berebornlimit
//   比较又被 refreshTime/等级条件覆盖
//   (死赋值), 本层不复刻排序只透出字段。

export const BOSS_TAB_LABELS = {
  1: "神装", // language_System3
  2: "boss_tab_classic", // 资源键, 文案未核
  3: "boss_tab_reinstall",
  4: "boss_tab_Lord",
  5: "禁地", // language_System79
  6: "个人", // language_System80
};

// 旧 DateUtils.formatMiniDateTime: 高位掩掉,
// BASE 含本地时区偏移 (tzOffsetMin 为
// getTimezoneOffset() 分钟, 测试可注入)。
export function formatMiniDateTime(raw,
    tzOffsetMin = new Date().getTimezoneOffset()) {
  const base = Date.UTC(2010, 0) + tzOffsetMin * 60000;
  return base + (0x7fffffff & raw) * 1000;
}

// 旧 BossListView.getNoRepeat: 同 entityid
// 保留 refreshTime 较大者 (相等删前者);
// mold1 行 entityid undefined 经此全删
// (旧 mold1 不走此函数, 见头注)。
export function dedupeBossRows(rows) {
  const out = rows.map((r) => ({ ...r }));
  for (let e = 0; e < out.length - 1; e++)
    for (let i = e + 1; i < out.length; i++)
      if (out[e].entityid === out[i].entityid) {
        if (out[e].refreshTime > out[i].refreshTime)
          out[i].entityid = null;
        else out[e].entityid = null;
      }
  for (let n = 0; n < out.length; n++)
    if (out[n].entityid == null) { out.splice(n, 1); n--; }
  return out;
}

export class BossStore {
  // now(): 毫秒时钟, 49/2 actTime 与次元红点
  // 的 serverTime 近似 (旧 GlobalData.
  // serverTime 未接线, 标注偏离)。
  constructor({ now = () => Date.now() } = {}) {
    this._now = now;
    this._conf = null;
    this.clear();
  }
  // 注入配置查询: bossRow(serial)->BossConfig
  // 行或 null; bossRows()->全部行;
  // shenZhuang()->{number,level,pidlevel}。
  setConfProviders(conf) { this._conf = conf; }
  bossRow(serial) {
    return this._conf?.bossRow?.(serial) ?? null;
  }
  bossRows() { return this._conf?.bossRows?.() ?? []; }
  shenZhuang() { return this._conf?.shenZhuang?.() ?? null; }
  clear() {
    this.bossList = {}; // serial -> {mold, bossVo}
    this.bossId = null; // send_49_2/视图选中
    this.isSuccess = 0; // 旧 BossData 初值 0
    this.lastActTime = null; // 49/2 actTime 秒
    this.bossBelongVo = null; // 49/3 整体替换
    this.bossTimesDic = {}; // 7/16/(0 怪癖)
    this.lastFightResult = null; // 49/6 {name,list}
    this.fightResultCount = 0;
    this.droppedNoConfig = 0; // 49/1 无配置丢弃计数
    this.bossSouce = {}; // 刷新提示队列 (旧拼写)
    this.isShowTip = true; // 旧 UyfaJ.isShowTip
  }
  // 旧 getListByTab(tabIndex): tabBarArr 由
  // rankTabs() 构建后按下标反查 mold。
  listByMold(mold) {
    const out = {};
    for (const [serial, entry] of Object.entries(this.bossList))
      if (entry.mold && entry.mold === mold)
        out[serial] = entry;
    return out;
  }
  // 旧 getRankTab: 返回 [{mold,label,first}]
  // 并缓存 tabBarArr (首条目数组, 旧怪癖);
  // mold6 需等级>=pidlevel, level 未知时
  // 该页签透出 gated:null 不冒充 (旧无玩家
  // 解引用抛错, 偏离标注)。
  rankTabs(level = null) {
    const pidlevel = this.shenZhuang()?.pidlevel ?? null;
    const tabs = [];
    this.tabBarArr = [];
    for (const moldKey of Object.keys(BOSS_TAB_LABELS)) {
      const mold = Number(moldKey);
      for (const entry of Object.values(this.bossList)) {
        if (entry.mold !== mold) continue;
        if (mold === 6) {
          if (level == null || pidlevel == null) {
            tabs.push({ mold, label: BOSS_TAB_LABELS[mold],
                        first: entry, gated: null });
            this.tabBarArr.push(entry);
            break;
          }
          if (pidlevel > level) continue;
        }
        tabs.push({ mold, label: BOSS_TAB_LABELS[mold],
                    first: entry, gated: false });
        this.tabBarArr.push(entry);
        break;
      }
    }
    return tabs;
  }
  listByTab(tabIndex) {
    const first = this.tabBarArr?.[tabIndex];
    if (!first) return {};
    return this.listByMold(first.mold);
  }
  // 旧 getMagicBossCfgList(serial, kind):
  // kind0 showascription/1 showbrave/其余
  // showpartake; 配置缺失旧返回 [] (s 初值)。
  magicBossCfgList(serial, kind) {
    const row = this.bossRows()
      .find((r) => r.Serial === serial) ?? null;
    if (!row) return [];
    return (kind === 0 ? row.showascription
      : kind === 1 ? row.showbrave
      : row.showpartake) ?? [];
  }
  dimensionBossInfo() {
    for (const entry of Object.values(this.bossList))
      if (entry.mold === 7) return entry;
    return null;
  }
  dimensionBossCfgList() {
    return this.bossRows().filter((r) => r.mold === 7);
  }
  // 旧 isShowRed: mold6 有可前往次数且等级
  // 达 pidlevel 返回 2; level/pidlevel 未知
  // 且存在候选时透出 null 不冒充。
  isShowRed(level = null) {
    const pidlevel = this.shenZhuang()?.pidlevel ?? null;
    let candidate = false;
    for (const entry of Object.values(this.bossList)) {
      if (entry.mold === 6 && entry.bossVo.deliveryTime > 0) {
        candidate = true;
        if (level != null && pidlevel != null
            && level >= pidlevel) return 2;
      }
    }
    if (candidate && (level == null || pidlevel == null))
      return null;
    return 0;
  }
  // 旧 getRedDimensionBoss: 当地秒-of-day
  // 落入 mold7 任一 timeslot 含端点返回 1。
  // atMs 可注入 (旧 serverTime)。
  redDimensionBoss(atMs = this._now()) {
    const d = new Date(atMs);
    const sec = d.getHours() * 3600
      + d.getMinutes() * 60 + d.getSeconds();
    for (const row of this.dimensionBossCfgList())
      for (const slot of row.timeslot ?? [])
        if (sec >= slot.StartTime && sec <= slot.EndTime)
          return 1;
    return 0;
  }
  // 旧 UyfaJ.addBoss(bossId): 刷新提示队列。
  // showlimit 校验规则未核只透出, 返回
  // {queued, reason, tip}。
  noteBossTip(bossId) {
    if (!this.isShowTip)
      return { queued: false, reason: "tip-off", tip: null };
    const cfg = this.bossRow(bossId);
    if (!cfg || !cfg.showwindow)
      return { queued: false, reason: "no-showwindow",
               tip: null };
    if (cfg.showwindow === 2) {
      for (const tip of Object.values(this.bossSouce))
        if (tip.showwindow === 2)
          return { queued: false,
                   reason: "showwindow2-exists", tip: null };
    }
    const tip = {
      bossId, entityid: cfg.entityid ?? null,
      showwindow: cfg.showwindow, mold: cfg.mold ?? null,
      AutoFly: cfg.AutoFly ?? null,
      showlimit: cfg.showlimit ?? null,
    };
    this.bossSouce[bossId] = tip;
    return { queued: true, reason: null, tip };
  }
  // 发送前本地记 bossId (旧 send_49_2 先写
  // bossModel.bossId 再发包)。
  noteGotoSent(bossId) { this.bossId = bossId; }
  // 派发 sys49; 未注册 msg (含 5) 返回 null。
  apply(sys, msg, r) {
    if (sys !== 49) return null;
    if (msg === 1) {
      const count = r.i32();
      const entries = [];
      let dropped = 0;
      for (let a = 0; a < count; a++) {
        const serial = r.i32();
        const refreshRaw = r.i32();
        const bossVo = {
          serial,
          refreshRaw,
          refreshTime: formatMiniDateTime(refreshRaw),
          deliveryTime: r.i32(),
          hpMaxCount: r.i32(),
          hpCurrent: r.i32(),
        };
        const cfg = this.bossRow(serial);
        if (cfg) {
          // 不整表清空: 逐 serial 覆盖, 旧条目残留
          this.bossList[serial] = { mold: cfg.mold, bossVo };
          entries.push(this.bossList[serial]);
        } else {
          dropped++; // 无配置整条丢弃 (旧怪癖)
          this.droppedNoConfig++;
        }
      }
      return { type: "boss-list", count, entries, dropped,
               total: Object.keys(this.bossList).length,
               remaining: r.remaining };
    }
    if (msg === 2) {
      const isSuccess = r.i8(); // 0=成功 (反直觉)
      const actTimeRaw = r.u32();
      const actTime = actTimeRaw - this._now() / 1000;
      this.isSuccess = isSuccess;
      this.lastActTime = actTime;
      return { type: "boss-goto-result", isSuccess,
               actTimeRaw, actTime,
               success: isSuccess === 0,
               remaining: r.remaining };
    }
    if (msg === 3) {
      const unknown = r.i8(); // 旧读弃无命名
      const vo = { unknown, nBossid: r.i32(),
                   isBelong: r.i8() };
      if (vo.isBelong === 1) {
        vo.playerId = r.u32();
        vo.job = r.i8();
        vo.sex = r.i8();
        vo.playerName = r.string();
        vo.guildName = r.string();
        vo.isSbk = r.i8();
        vo.maxHp = r.i32();
        vo.currentHp = r.i32();
        vo.recog = r.u64(); // readNumber
      }
      this.bossBelongVo = vo; // 整体替换不残留
      return { type: "boss-belong", belong: vo,
               remaining: r.remaining };
    }
    if (msg === 4) {
      const type = r.i8();
      const bossTimes = r.i32();
      const sz = this.shenZhuang();
      let key = 0, levelLimt = 0; // 其他 type 写 dic[0]
      if (type === 0) {
        key = 7; levelLimt = sz?.level ?? null;
      } else if (type === 1) {
        key = 16; levelLimt = sz?.pidlevel ?? null;
      }
      this.bossTimesDic[key] = { bossTimes, levelLimt };
      return { type: "boss-times", bossType: type, key,
               bossTimes, levelLimt,
               remaining: r.remaining };
    }
    if (msg === 6) {
      const name = r.string();
      const count = r.i8();
      const list = [];
      for (let a = 0; a < count; a++)
        list.push({ type: r.u32(), id: r.u32(),
                    count: r.u32() });
      this.lastFightResult = { name, list };
      this.fightResultCount++;
      return { type: "boss-fight-result", name, list,
               fightResultCount: this.fightResultCount,
               remaining: r.remaining };
    }
    return null; // 49/5 未注册照实
  }
}
