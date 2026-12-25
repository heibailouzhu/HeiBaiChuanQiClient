// 宠物设置 (PetSetting) 消息
// 解码与状态折叠 (离线, 不连
// 服务器)
// 证据: 旧客户端
//   app.PetSettingMgr (sysId=
//   petSetting=34, 注册 msg1
//   postPetNum; 发送 send_34_1
//   (state)/send_34_2 空/
//   send_34_3 空) +
//   app.PetSettingTwoMgr
//   (sysId=petSetting2=35,
//   注册 msg1-4 post_35_1..4;
//   发送 send_35_1 空/
//   send_35_2(id)) + 调用方
//   MainTopLeftView/
//   MainTopLeftPhoneView/
//   PhoneMainView (petGrp
//   宠物攻/休切换+召回跟随,
//   updatePet 读 PETSTATE
//   属性126) + RolePetView/
//   OtherRolePetView (圣宠
//   页, 打开 send_35_1,
//   btn_goOut 展示切换
//   send_35_2) + 技能释放
//   守卫 (召唤神兽/圣兽时
//   petNum>0 弹
//   language_Common_99
//   「只能召唤一只宠物」)
//   + 自动挂机 AI (召唤技能
//   条件含 petNum==0) +
//   实体 isShowPetId (拾取
//   圣宠 AP_PICKUPPET 属性
//   75 查 lootPetConfig 取
//   icon/nDropPetLoot
//   Distance, AP_PICKUPPET_
//   RANGE 属性91)。
// 配置: lootPetConfig 经
//   config_tables 注入
//   (lootPetRows/lootPetRow)。
//   本地真实 config 核 (只读,
//   本体不入仓): 242 表,
//   lootPetConfig 4 类
//   type1-4 (多角虫/雪狼/
//   大眼鹰/小火灵) 每类
//   5 行 id 步长4 (1/5/9/13/
//   17 等), 同类仅 id 与
//   PetTime (3600/10800/
//   86400/259200/604800 秒)
//   不同, attr/icon/nameIcon/
//   PetStr「自动拾取范围：
//   7*7」/nDropPetLoot
//   Distance=3 全同。
// 消息布局 (逐 handler 核):
// - 34/1 宠物数量: petNum:
//   i8 (readByte 有符号)。
//   零区 fixture 真实一帧
//   payload 0 (无宠物)。
// - 35/1 圣宠全量: 先 wipe
//   peiTypeList, count:i32
//   (readInt 有符号) +
//   count×{id:u16, type:u16,
//   timeRaw:i32}, 以 type
//   为键存 {id,type,time},
//   time=DateUtils.format
//   MiniDateTime(timeRaw)
//   毫秒 (基 Date.UTC(2010,0)
//   +本地时区偏移, 高位掩
//   0x7fffffff, 同 boss.mjs)。
//   同 type 后到覆盖。
// - 35/2 与 35/4 单条更新:
//   {id:u16, type:u16,
//   timeRaw:i32} 同上 upsert
//   peiTypeList[type]。两条
//   handler 代码逐字相同,
//   语义区别 (激活/续期?)
//   旧无命名, 只透出 msg
//   不编造。
// - 35/3 删除: id:u16 (读后
//   丢弃) + type:u16, delete
//   peiTypeList[type]。注意
//   删的是第二字段 type,
//   与 35/1/2/4 键一致。
// 发送 (逐 send 核):
// - 34/1 宠物状态: state:i8
//   (writeByte; 1 休息/
//   2 攻击, 按钮文案
//   language_Common_136
//   「休息中」/135「攻击
//   中」, 切换发 1==state?
//   2:1)。
// - 34/2 召回跟随: 空载荷
//   (petFollow 按钮, 旧
//   followCd 100 帧冷却+
//   language_Tips105
//   「状态切换冷却中，请
//   稍后再试！」; 攻/休
//   切换另有 1 秒冷却)。
// - 34/3: 空载荷, 旧无任何
//   调用点 (死发送), 语义
//   未命名只透出编码。
// - 35/1 拉圣宠列表: 空
//   (RolePetView 与
//   OtherRolePetView 打开
//   都发; 后者展示他人
//   peiInfo 却仍拉自己
//   列表, 怪癖照实)。
// - 35/2 展示切换:
//   id:u32 (writeUnsigned
//   Int; 展示发 peiTypeList
//   条目 id, 不展示发 0;
//   判定 id==AP_PICKUPPET
//   属性值, 按钮文案
//   language_Omission_
//   txt36「展 示」/txt37
//   「不展示」)。
// 派生 (旧视图逻辑照实):
// - updatePet: petNum>0 才
//   显示宠物组; PETSTATE>0
//   时本地 petState 取属性
//   值并按 1/2 设文案 (其它
//   值文案不变); 本地
//   petState<=0 时自动发
//   34/1(2) 并设「攻击中」
//   (注意: 属性>0 但本地
//   初值 0 的首帧也会走
//   自动发分支, 因旧判断
//   用本地值; 手机版
//   PhoneMainView 变体:
//   道士且 petNum>0, 本地
//   petState 真值取属性,
//   假值置 2 并发 34/1(2))。
//   本层 petPanelState 透出
//   autoSend 由会话/切片
//   决定是否真发, 不在解码
//   层发包。
// - 圣宠行 (getPetDataList):
//   lootPetConfig 每类取
//   objectToArray(group)[0]
//   (整数键升序即最小 id
//   行, 真实表 id==type),
//   按 type 升序。激活判定
//   条目 time>0 且 time>
//   GlobalData.serverTime
//   (毫秒), 剩余秒 floor
//   ((time-serverTime)/1e3),
//   文案 language_Common_65
//   「剩余时间：」; 未激活
//   language_System72
//   「激活后属性加成」+
//   btn_goOut 隐藏。标题
//   language_System101
//   「圣宠」。
// - OtherRolePetView 怪癖:
//   peiInfo 以 type 为键
//   (他人数据解码同布局),
//   视图却查 peiInfo[配置
//   代表行 id]; 真实表代表
//   id==type 故恰好命中,
//   配置漂移即查不到, 照实
//   标注 (本层 other 派生
//   按旧查法复刻)。
// - PetSettingTwoMgr.petNum
//   字段旧从不写 (恒 0 死
//   字段), 照实保留透出。
// 安全: PetSettingMgr/
//   PetSettingTwoMgr/
//   RolePetView/OtherRole
//   PetView/RolePetItem 与
//   宠物按钮调用点 grep
//   http/report/navigate/
//   window.open/External
//   Interface/location/
//   XMLHttpRequest 无命中,
//   无第三方上报/跳转; 本层
//   只发游戏包。
//
// 未定性/怪癖汇总见上:
//   34/3 语义与无调用点、
//   35/2 与 35/4 语义区别、
//   petNum 负值/大于 1 含义、
//   PETSTATE 1/2 外取值、
//   圣宠 attr 属性类型名
//   (走 AttributeData 本层
//   未接入只透出 type/value)。

import { formatMiniDateTime }
  from "./boss.mjs";

export { formatMiniDateTime };

export const PET_STATE = {
  Rest: 1, Attack: 2,
};
// language_Common_136/135
// (已核语言包原文)
export const PET_STATE_LABEL = {
  1: "休息中", 2: "攻击中",
};
// language_Omission_txt36/37
export const PET_GO_OUT_LABEL = {
  show: "展 示", hide: "不展示",
};
export const PET_TITLE = "圣宠";
// language_System101
export const PET_SUMMON_TIP_KEY =
  "language_Common_99";
export const PET_SUMMON_TIP =
  "只能召唤一只宠物";
// language_Tips105
export const PET_CD_TIP =
  "状态切换冷却中，请稍后再试！";
// language_Common_65 /
// language_System72
export const PET_REMAIN_LABEL =
  "剩余时间：";
export const PET_INACTIVE_LABEL =
  "激活后属性加成";

// 旧攻/休切换: 1==state?2:1
// (state 0/其它一律发 1)
export const nextPetState = (state) =>
  1 === state ? 2 : 1;
export const petStateLabel = (state) =>
  PET_STATE_LABEL[state] ?? null;

// 旧 updatePet 派生 (桌面版
// MainTopLeftView): 输入
// petNum/PETSTATE 属性值/
// 本地 petState, 输出可见性/
// 新本地值/文案/autoSend
// (须发 34/1 的 state, 无
// 则 null)。petNum<=0 旧
// 整组隐藏且不改本地值。
export function petGroupState({
    petNum = 0, propPetState = 0,
    localPetState = 0 } = {}) {
  if (!(petNum > 0))
    return { visible: false,
             petState: localPetState,
             label: petStateLabel(
               localPetState),
             autoSend: null };
  let petState = localPetState;
  let label = petStateLabel(petState);
  if (propPetState > 0) {
    petState = propPetState;
    // 旧只对 1/2 设文案,
    // 其它值文案保持旧值
    if (PET_STATE_LABEL[propPetState])
      label = PET_STATE_LABEL[
        propPetState];
  }
  let autoSend = null;
  if (petState <= 0) {
    autoSend = PET_STATE.Attack;
    label = PET_STATE_LABEL[
      PET_STATE.Attack];
  }
  return { visible: true, petState,
           label, autoSend };
}

// 手机版 PhoneMainView 变体:
// 道士 (job==DaoShi) 且
// petNum>0 才显示; 本地真值
// 取属性, 假值置 2 并发
// 34/1(2)。job 判定由调用
// 方注入 isDaoShi。
export function petGroupStatePhone({
    petNum = 0, propPetState = 0,
    localPetState = 0,
    isDaoShi = false } = {}) {
  if (!isDaoShi || !(petNum > 0))
    return { visible: false,
             petState: localPetState,
             label: petStateLabel(
               localPetState),
             autoSend: null };
  if (localPetState)
    return { visible: true,
             petState: propPetState,
             label: petStateLabel(
               propPetState),
             autoSend: null };
  return { visible: true,
           petState: PET_STATE.Attack,
           label: PET_STATE_LABEL[
             PET_STATE.Attack],
           autoSend: PET_STATE.Attack };
}

// 召唤守卫: petNum>0 时旧
// 弹 Common_99 并拦截召唤
// 神兽/圣兽; AI 召唤条件
// 含 petNum==0。
export const canSummonPet = (petNum) =>
  !(petNum > 0);

// 圣宠条目激活判定 (旧
// RolePetView.updateData):
// time>0 且 time>serverTime
// (毫秒); 剩余秒向下取整。
export function petEntryState(entry,
                              serverTimeMs) {
  if (!entry || !(entry.time > 0)
      || serverTimeMs == null
      || !(entry.time > serverTimeMs))
    return { active: false,
             remainSec: null };
  return { active: true,
           remainSec: Math.floor(
             (entry.time - serverTimeMs)
             / 1000) };
}

// 展示按钮派生 (旧
// updateGoOut/onTouch):
// 条目 id==AP_PICKUPPET 时
// 正在展示, 按钮「不展示」,
// 点击发 35/2(0); 否则
// 「展 示」, 点击发条目 id。
// 无条目旧 onTouch 空转,
// 按钮隐藏 (未激活时)。
export function petGoOutState(entry,
                              pickUpPet) {
  if (!entry)
    return { shown: false,
             label: PET_GO_OUT_LABEL.show,
             sendId: null };
  const shown = entry.id === pickUpPet;
  return { shown,
           label: shown
             ? PET_GO_OUT_LABEL.hide
             : PET_GO_OUT_LABEL.show,
           sendId: shown ? 0 : entry.id };
}

export class PetSettingStore {
  constructor({ now = () => Date.now(),
                tzOffsetMin = null } = {}) {
    this._now = now;
    this._tzOffsetMin = tzOffsetMin;
    this._conf = null;
    this.clear();
  }
  // 注入配置查询: lootPetRows()
  // (每类代表行, type 升序),
  // lootPetRow(id) (任意行),
  // 见 config_tables。
  setConfProviders(conf) {
    this._conf = conf;
  }
  lootPetRows() {
    return this._conf?.lootPetRows?.()
      ?? null;
  }
  lootPetRow(id) {
    return this._conf?.lootPetRow?.(id)
      ?? null;
  }
  clear() {
    this.petNum = 0; // sys34
    this.petNumLoaded = false;
    this.peiTypeList = {}; // sys35
    // 旧 PetSettingTwoMgr.petNum
    // 死字段恒 0 (照实透出)
    this.twoPetNum = 0;
    this.loaded = false; // 任一 sys
    this.listLoaded = false; // 35/1
  }
  _timeMs(raw) {
    return this._tzOffsetMin == null
      ? formatMiniDateTime(raw)
      : formatMiniDateTime(
          raw, this._tzOffsetMin);
  }
  _readEntry(r) {
    const id = r.u16(), type = r.u16();
    const timeRaw = r.i32();
    return { id, type, timeRaw,
             time: this._timeMs(timeRaw) };
  }
  // 条目列表 (type 升序, 旧
  // 对象整数键迭代序)
  entries() {
    return Object.keys(this.peiTypeList)
      .sort((a, b) => Number(a)
        - Number(b))
      .map((k) => this.peiTypeList[k]);
  }
  entryOfType(type) {
    return this.peiTypeList[type] ?? null;
  }
  // 圣宠配置行 + 条目合并
  // (旧 RolePetView 行):
  // 配置缺失返回 null。
  petRows(serverTimeMs = null,
          pickUpPet = null) {
    const rows = this.lootPetRows();
    if (!rows) return null;
    return rows.map((cfg) => {
      const entry =
        this.entryOfType(cfg.type);
      const st = petEntryState(
        entry, serverTimeMs);
      const go = petGoOutState(
        entry, pickUpPet);
      return { cfg, entry,
               active: st.active,
               remainSec: st.remainSec,
               shown: go.shown,
               goOutLabel: go.label,
               goOutSendId: go.sendId,
               // 旧未激活隐藏按钮
               goOutVisible: st.active };
    });
  }
  // 拾取圣宠展示派生 (旧实体
  // isShowPetId): AP_PICKUPPET
  // 值查配置行 icon/距离;
  // 0/查不到返回 null。
  pickUpPetView(pickUpPet) {
    if (!pickUpPet) return null;
    const row = this.lootPetRow(pickUpPet);
    if (!row) return null;
    return { id: row.id, type: row.type,
             icon: row.icon,
             range: row.nDropPetLootDistance
               ?? null,
             name: row.PetName ?? null };
  }
  // 派发 sys34/35; 未注册
  // msg 返回 null。
  apply(sys, msg, r) {
    if (sys === 34) {
      if (msg !== 1) return null;
      this.loaded = true;
      this.petNumLoaded = true;
      this.petNum = r.i8();
      return { type: "pet-num", sys, msg,
               petNum: this.petNum,
               canSummon: canSummonPet(
                 this.petNum),
               remaining: r.remaining };
    }
    if (sys !== 35) return null;
    if (msg === 1) {
      this.loaded = true;
      this.listLoaded = true;
      this.peiTypeList = {};
      const count = r.i32();
      const entries = [];
      for (let n = 0; count > n; n++) {
        const e = this._readEntry(r);
        this.peiTypeList[e.type] = e;
        entries.push(e);
      }
      return { type: "pet-list", sys, msg,
               count, entries,
               remaining: r.remaining };
    }
    if (msg === 2 || msg === 4) {
      this.loaded = true;
      const entry = this._readEntry(r);
      this.peiTypeList[entry.type]
        = entry;
      return { type: "pet-entry", sys, msg,
               entry,
               remaining: r.remaining };
    }
    if (msg === 3) {
      this.loaded = true;
      const id = r.u16(); // 旧读后丢弃
      const type = r.u16();
      const existed = type
        in this.peiTypeList;
      delete this.peiTypeList[type];
      return { type: "pet-entry-delete",
               sys, msg, discardedId: id,
               petType: type, existed,
               remaining: r.remaining };
    }
    return null;
  }
}
