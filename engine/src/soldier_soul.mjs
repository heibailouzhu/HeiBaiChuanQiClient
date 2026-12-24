// 兵魂消息解码与状态折叠 (离线, 不连服务器)
// 证据: 旧客户端 app.SoldierSoulMgr (sysId=58, 注册
//   post_58_1..4 / 发送 send_58_1..4) + SoldierSoulData +
//   SoldierSoulWin/OrderView/LevelView/UpStarView/
//   UpRefineView。4 把兵魂 pos 1-4。配置七表:
//   soulWptableConfig[type]{type,tabImg,wpeff,ruleid,
//   wpname(图片名非文字)}; soulWeaponLorderConfig[pos][lv]
//   {pos,lv,attr[{type,value}],cost,buffid?};
//   soulWeaponLvConfig[pos][lv]{pos,lv,attr,cost,limit?,
//   limitMsg?}; soulWeaponstarConfig[pos][level]{pos,level,
//   attribute,consume,rate,limit?,limitMsg?,reducestar?};
//   soulWpRefiningConfig[pos]{type,consume,limit,
//   attribute(标量),limitMsg}; soulWpReplaceConfig
//   [1=升星/2=洗炼][pos][itemid]{idx,type,price,itemid,pos};
//   soulWpViewConfig[type]{type,view,icon,showLimit?}。
//   本地真实 config 核: 阶 lv0-20/级 lv0-50/星 level0-12
//   (每 pos 21/51/13 行连续), wpname 只是图片名无文字名,
//   limitMsg 含名字 (1救主灵刃/2剧毒裁决/3霜之哀伤/
//   4血饮狂刀) 但本层不解析 limitMsg 编造名字, 面板标
//   「兵魂<id>」; soulWeaponLvConfig 真实表无 limitMsg 行
//   (err=7 查不到文案, 旧客户端也不弹), 星表 limitMsg
//   48 行、洗炼表每 pos 一条 (配置本体不入仓)。
// 消息布局 (readByte/writeByte 有符号 i8 为主, readInt i32,
//   readString 字符串, 同邮件/时装先例):
// - 58/1 列表: 先清 _weaponInfo, 再 discarded:i8,
//   count:i8, 条目 SoldierSoulData {soulID:i8,
//   soulOrder:i32, soulStar:i32, soulLv:i32,
//   soulTopLine:string, soulRefine:string}[count],
//   按 soulID 存 (同 id 后写覆盖)。发送 send_58_1(1)
//   (SoldierSoulWin 打开调)。
// - 58/2 升阶/星/级回包: err:i8, discarded:i8,
//   weaponID:i8, kind:i8, value:i8。err 0 或 11 时若
//   weaponInfo[weaponID] 存在按 kind 1/2/3 分别写
//   soulOrder/soulStar/soulLv=value; err=1 弹
//   language_Common_229; err=7 查
//   soulWeaponLvConfig[weaponID][value+1].limitMsg 弹;
//   err=8 查 soulWeaponstarConfig[weaponID][value+1]
//   .limitMsg 弹。发送 send_58_2(1,weaponID,kind,cur,
//   selectMask=0): kind 1=升阶/2=升星/3=升级, cur 为
//   当前阶/星/级, selectMask 仅升星带 (替代材料勾选
//   位掩码 1<<idx)。
// - 58/3 洗炼回包: err:i8, discarded:i8, weaponID:i8,
//   replace:i8, currAttr:string, newAttr:string; err=9
//   查 soulWpRefiningConfig[weaponID].limitMsg 弹。
//   Mgr 本身不折叠, UpRefineView.updateInfo 在 err=0 时
//   把 weaponInfo[weaponID].soulTopLine=currAttr、
//   soulRefine=newAttr; 本层折叠进 Store (与旧分工的
//   差异, 同邮件先例)。replace=1 表示已自动替换,
//   newAttr 空表示洗炼失败 (视图逻辑)。
//   发送 send_58_3(1,weaponID,selectMask)。
// - 58/4 确认替换洗炼回包: err:i8, discarded:i8,
//   weaponID:i8, currAttr:string, newAttr:string; 视图
//   err=0 同样折叠 soulTopLine/soulRefine。
//   发送 send_58_4(1,weaponID)。
// - 洗炼属性字符串格式 "type,value|type,value" (视图
//   split("|") 再 split(",") Number 化);
//   soulTopLine==soulRefine 时视图 updateViewInfo 把
//   soulRefine 清空 (本层在面板派生待替换状态, 不改
//   Store 原值)。
// 真实字节: 零区两份 fixture 均无 sys58 帧, 本层合成包
//   验证, 真实字节待楼主批准零区实测核对。
// 安全: 旧 SoldierSoul* 全部类文件 grep http/report/
//   navigate 均 0 命中, 无第三方上报/跳转, 本层只发
//   游戏包。
//
// 未定性/旧客户端怪癖 (原样复刻或透出, 不编造):
// - 发送首字节恒 1 (send_58_1..4 调用方全传 1), 语义
//   未定性 (疑区服/类型标记), 编码层写死 1 并标注。
// - 58/1 count 为 i8: 负数时循环不执行但表已清空
//   (复刻: 清表后空表, 事件透出原始 count); 清表在
//   读 discarded/count 之前 (旧代码首行清表, 包截断
//   也已清, 复刻)。
// - 58/2 err=11 与 err=0 同样更新数值 (复刻), 11 的
//   语义未定性, 事件透出 err 与 updated 分开看。
// - 58/2 value 为 i8: 配置阶/星/级上限 20/12/50 均
//   <127, 真实配置下不截断; 若配置扩到 >127 回包会
//   截断 (标注, 本层原样存 i8 值)。
// - 58/2/3/4 未知 weaponID: 旧 Mgr 58/2 有守卫不建
//   条目 (复刻透出 unknown); 58/3/4 视图折叠后无守卫
//   读 weaponInfo[weaponID].soulTopLine 会抛 TypeError,
//   本层不崩会话, 透出 unknown 且不建条目 (偏离标注)。
// - 58/2 kind 非 1/2/3: 旧代码静默不写, 本层透出
//   unknownKind。
// - limitMsg 依赖配置 (limitMsgFor 经 setConfProviders
//   注入, 同称号/时装先例): 未注入或配置无此行时透出
//   limitMsg:null, 不冒充文案。

export const SOUL_KIND = { 1: "order", 2: "star", 3: "level" };
const KIND_FIELD = { 1: "soulOrder", 2: "soulStar", 3: "soulLv" };

// 洗炼属性串 "type,value|type,value" -> {attrs, bad}。
// 空串/null -> 空; 坏段 (无逗号/非数字) 进 bad 原样透出
// 不丢弃也不编造; 多余字段旧视图只取前两个, 复刻。
export function parseSoulAttrString(str) {
  const attrs = [], bad = [];
  if (!str) return { attrs, bad };
  for (const seg of String(str).split("|")) {
    if (seg === "") { bad.push(seg); continue; }
    const parts = seg.split(",");
    const type = Number(parts[0]), value = Number(parts[1]);
    if (parts.length < 2 || Number.isNaN(type) || Number.isNaN(value))
      bad.push(seg);
    else attrs.push({ type, value });
  }
  return { attrs, bad };
}

// 兵魂状态: soulID -> {soulID,soulOrder,soulStar,soulLv,
// soulTopLine,soulRefine} (旧 _weaponInfo)。
export class SoldierSoulStore {
  constructor() {
    this.dic = new Map();
    this.loaded = false;
    this._limitMsgFor = null; // (kind,id,value) -> limitMsg|null
  }
  // 注入配置查询后 err 7/8/9 的 limitMsg 才透出 (见文件头)。
  // kind: "lv"(err7)/"star"(err8)/"refine"(err9)。
  setConfProviders({ limitMsgFor = null } = {}) {
    this._limitMsgFor = limitMsgFor;
  }
  _limitMsg(kind, id, value) {
    return this._limitMsgFor?.(kind, id, value) ?? null;
  }
  // 已有条目, soulID 升序 (旧 JS 对象整数键迭代即升序)。
  list() {
    return [...this.dic.values()].sort((a, b) => a.soulID - b.soulID);
  }
  getById(id) { return this.dic.get(id) ?? null; }
  get size() { return this.dic.size; }
  clear() {
    this.dic = new Map();
    this.loaded = false;
  }
  // 派发 sys58; 未知 msg 返回 null。
  apply(sys, msg, r) {
    if (sys !== 58) return null;
    if (msg === 1) {
      this.dic = new Map(); // 旧先清表 (count 负数/包截断也清)
      const discarded = r.i8(), count = r.i8();
      let duplicates = 0;
      for (let i = 0; i < count; i++) {
        const entry = {
          soulID: r.i8(), soulOrder: r.i32(), soulStar: r.i32(),
          soulLv: r.i32(), soulTopLine: r.string(),
          soulRefine: r.string(),
        };
        if (this.dic.has(entry.soulID)) duplicates++;
        this.dic.set(entry.soulID, entry);
      }
      this.loaded = true;
      return { type: "soldier-soul-list", discarded, count,
               duplicates, souls: this.list(), total: this.size };
    }
    if (msg === 2) {
      const err = r.i8(), discarded = r.i8(), weaponID = r.i8(),
            kind = r.i8(), value = r.i8();
      const entry = this.dic.get(weaponID) ?? null;
      let updated = false, unknownKind = false, tip = null,
          limitMsg = null;
      if (err === 0 || err === 11) {
        if (entry && KIND_FIELD[kind]) {
          entry[KIND_FIELD[kind]] = value;
          updated = true;
        } else if (!KIND_FIELD[kind]) unknownKind = true;
      } else if (err === 1) tip = "language_Common_229";
      else if (err === 7) limitMsg = this._limitMsg("lv", weaponID, value);
      else if (err === 8) limitMsg = this._limitMsg("star", weaponID, value);
      return { type: "soldier-soul-upgrade", err, ok: err === 0,
               discarded, weaponID, kind,
               kindName: SOUL_KIND[kind] ?? null, value,
               updated, unknown: !entry, unknownKind,
               tip, limitMsg };
    }
    if (msg === 3 || msg === 4) {
      const err = r.i8(), discarded = r.i8(), weaponID = r.i8();
      const replace = msg === 3 ? r.i8() : null;
      const currAttr = r.string(), newAttr = r.string();
      const entry = this.dic.get(weaponID) ?? null;
      let updated = false, limitMsg = null;
      if (err === 0 && entry) {
        // 旧视图折叠 (Mgr 不折叠, 本层折叠见文件头)
        entry.soulTopLine = currAttr;
        entry.soulRefine = newAttr;
        updated = true;
      }
      if (msg === 3 && err === 9)
        limitMsg = this._limitMsg("refine", weaponID, null);
      return { type: msg === 3 ? "soldier-soul-refine"
                               : "soldier-soul-refine-replace",
               err, ok: err === 0, discarded, weaponID, replace,
               currAttr, newAttr,
               currAttrs: parseSoulAttrString(currAttr),
               newAttrs: parseSoulAttrString(newAttr),
               autoReplaced: replace === 1,
               refineFailed: msg === 3 && err === 0
                 && replace !== 1 && !newAttr,
               updated, unknown: !entry, limitMsg };
    }
    return null;
  }
}
