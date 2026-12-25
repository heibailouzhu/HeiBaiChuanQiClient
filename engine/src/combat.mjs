// 战斗消息解码层 (离线, 不连服务器)
// 证据: main.min app.Nzfh (g_0_18/19/20/25/26/27/30/32/35/54/55/66),
//   app.NGcJ 技能 (postg_5_2/5_5, post_g_5_6, g_5_7, g_5_18/19),
//   app.BuffMgr (g_4_1..5, post_4_6), app.CharStatus.read/read2, app.UserSkill。
// 旧客户端多处在实体不存在时提前返回、剩余字节不读; 一帧一包下无碍,
// 新引擎一律按完整布局读完 (帧对齐 + 事件不丢), 语义标注见各函数。
// 真实样本回归: fixtures/capture-combat-zero-20261223.json (2026-12-23
// 楼主批准零区战斗抓包, 18 杀; 0/19/20/24/26/35、4/1·4/4、5/2·5/7 实证,
// 0/18/25/27/30/32/54/55/66、5/5、4/2·4/3·4/5·4/6 仍为合成验证)。
import { PROP, decodeBuff } from "./entity.mjs";

// CharStatus.read2 = read (id/remainSec/value) + endTime2:i32 (绝对到期, 0=无)
// 出生包 buff 列表用 read, 4/1 与 4/4 用 read2, 差这 4 字节, 别混。
export function decodeBuff2(r) {
  return { ...decodeBuff(r), endTime2: r.i32() };
}

// 0/18 施法广播: recog:u64, skillId:i16, level:u8, dir:u8,
//   hitRecog:u64, targetX:i16, targetY:i16
// 旧客户端 skillId==54 时提前返回不读尾部 (布局按其余技能推定一致);
// 自己施法时只记 hitRecog 不播动作, 他人播 SAM_SPELL。
export function decodeCast(r) {
  return { recog: r.u64(), skillId: r.i16(), level: r.u8(), dir: r.u8(),
           hitRecog: r.u64(), targetX: r.i16(), targetY: r.i16() };
}
// 0/19 命中特效/飘字: sourceRecog:u64, targetRecog:u64, effId:u16, damage:u32
// effId 113/121/125 为暴击类飘字 (旧客户端特判), 其余为命中特效 id。
export function decodeHit(r) {
  return { sourceRecog: r.u64(), targetRecog: r.u64(),
           effId: r.u16(), damage: r.u32() };
}
// 0/24 动作确认/拒绝 (自己发普攻锁定 5/6 或施法 5/2 后服务端回):
//   flag:bool, unk:u8, code:i8 (0=接受), hasExtra:bool, [extra:u32]
// 旧客户端: code==0 或 flag 为真 -> actionAccepted; 否则锁转身+拒绝下一动作。
export function decodeActionAck(r) {
  const flag = r.u8() !== 0, unk = r.u8(), code = r.i8(), hasExtra = r.u8() !== 0;
  return { flag, unk, code, accepted: code === 0 || flag,
           extra: hasExtra ? r.u32() : null };
}
// 0/20 受击动作: recog:u64 (自己不播, 由本地预测)
export const decodeUnderAttack = (r) => ({ recog: r.u64() });
// 0/25 站立/待机: recog:u64, dir:u8
export const decodeIdle = (r) => ({ recog: r.u64(), dir: r.u8() });
// 0/26 普攻动作: recog:u64, act:u8, dir:u8, unk:u16, unk2:i32
// 技能 id/等级不在包里, 取实体属性 NEXT_ACK_SKILLID 展开值 (见 entity.mjs);
// 旧客户端仅对他人读尾部, 自己普攻本地预测。
export function decodeNormalHit(r) {
  return { recog: r.u64(), act: r.u8(), dir: r.u8(), unk: r.u16(), unk2: r.i32() };
}
// 0/27 传送/闪现落点: recog:u64, x:u16, y:u16, dir:u8,
//   translateType:u32, effId:u32 (type==TRANSLATE_MOVIE 且 effId 非 0 播特效)
export function decodeTeleporting(r) {
  return { recog: r.u64(), x: r.u16(), y: r.u16(), dir: r.u8(),
           translateType: r.u32(), effId: r.u32() };
}
// 0/30 位移+受击 (击退/冲撞类, 语义推断): recog:u64,
//   fromX/fromY:u16 (旧客户端读后丢弃), x/y:u16 落点
export function decodeDisplace(r) {
  return { recog: r.u64(), fromX: r.u16(), fromY: r.u16(), x: r.u16(), y: r.u16() };
}
// 0/32 地面/坐标特效: sourceRecog:u64, effId:u16, x:u16, y:u16
export function decodeGroundEff(r) {
  return { sourceRecog: r.u64(), effId: r.u16(), x: r.u16(), y: r.u16() };
}
// 0/35 死亡: recog:u64, killerRecog:u64, flag:i8
// flag>0 且 killer 为自己时旧客户端置 700ms 攻击 CD; flag 全义未定。
// 实体不立即删除 (播死亡动作), 后续 0/5 才移除。
export function decodeDeath(r) {
  return { recog: r.u64(), killerRecog: r.u64(), flag: r.i8() };
}
// 0/54 特殊移动 / 0/55 传送+受击: recog:u64, x:i16, y:i16,
//   unk:u16 (读后丢弃), dir:i8, flag:i8 (0=true, 读后丢弃)
export function decodeSpecialMove(r) {
  return { recog: r.u64(), x: r.i16(), y: r.i16(), unk: r.u16(),
           dir: r.i8(), flag: r.i8() };
}
// 0/66 出场特效: recog:u64, effId:i16
export const decodeAppearEff = (r) => ({ recog: r.u64(), effId: r.i16() });

// 5/2 技能学会/升级: UserSkill {skillId:u16, level:u8,
//   resumeTickDelta:u32, isOpen:i8==1, isDisable:i8==1}
export function decodeSkillUpdate(r) {
  return { skillId: r.u16(), level: r.u8(), resumeTickDelta: r.u32(),
           isOpen: r.i8() === 1, isDisable: r.i8() === 1 };
}
// 5/5 技能 CD: skillId:u16, cdMs:u32 (距可再放的毫秒数)
export const decodeSkillCd = (r) => ({ skillId: r.u16(), cdMs: r.u32() });
// 5/7 伤害结算: recog:u64, hp:i32, unk:i32 (读后丢弃),
//   bong:i32 (护盾吸收类, 旧字段名), nowHp:i32
export function decodeDamage(r) {
  return { recog: r.u64(), hp: r.i32(), unk: r.i32(), bong: r.i32(), nowHp: r.i32() };
}
// 5/6、5/18、5/19: recog:u64; 旧客户端仅在该实体存在时让自己播受击动作,
// 精确语义未定 (疑似被锁定/被攻击提示), 先原样透出不猜。
export const decodeSkillNotice = (r) => ({ recog: r.u64() });

// 4/1 buff 增加: recog:u64 + CharStatus.read2
export const decodeBuffAdd = (r) => ({ recog: r.u64(), buff: decodeBuff2(r) });
// 4/2 按 type+group 删 buff: recog:u64, type:u8, group:u8
export const decodeBuffRemove = (r) => ({ recog: r.u64(), type: r.u8(), group: r.u8() });
// 4/3 按 type 删 buff: recog:u64, type:u8
export const decodeBuffRemoveType = (r) => ({ recog: r.u64(), type: r.u8() });
// 4/4 自己 buff 全量: count:u8 + CharStatus.read2[count]
export function decodeSelfBuffs(r) {
  const count = r.u8();
  return { buffs: Array.from({ length: count }, () => decodeBuff2(r)) };
}
// 4/5 buff 值更新: recog:u64, buffId:u16, value:u32
// (旧客户端经 BuffConf 把 id 映射 type/group 再定位, 新引擎按 id 直达)
export const decodeBuffValue = (r) =>
  ({ recog: r.u64(), buffId: r.u16(), value: r.u32() });
// 4/6 buff CD: buffId:u16, cdSec:i32
export const decodeBuffCd = (r) => ({ buffId: r.u16(), cdSec: r.i32() });

// ---- 把战斗消息折叠进 EntityStore ----
// 返回事件对象 (渲染层消费), 未知消息返回 null 并计入 store.unknownCount。
// opts.buffConf: 可选 (buffId)=>({type,group}|undefined), 供 4/2、4/3
// 按 type/group 定位; 无配置时这两条只透出事件、applied=false。
export function applyCombat(store, sys, msg, r, opts = {}) {
  const put = (e, x, y, dir) => {
    if (!e) return;
    if (x !== undefined) e.props.set(PROP.AP_X, x);
    if (y !== undefined) e.props.set(PROP.AP_Y, y);
    if (dir !== undefined) e.props.set(PROP.AP_DIR, dir);
  };
  if (sys === 0) {
    switch (msg) {
      case 18: { const m = decodeCast(r);
        put(store.get(m.recog), undefined, undefined, m.dir);
        return { type: "cast", ...m, applied: !!store.get(m.recog) }; }
      case 19: { const m = decodeHit(r);
        return { type: "hit", ...m, applied: !!store.get(m.targetRecog) }; }
      case 24: { const m = decodeActionAck(r);
        return { type: "action-ack", ...m, applied: true }; }
      case 20: { const m = decodeUnderAttack(r);
        return { type: "under-attack", ...m, applied: !!store.get(m.recog) }; }
      case 25: { const m = decodeIdle(r);
        put(store.get(m.recog), undefined, undefined, m.dir);
        return { type: "idle", ...m, applied: !!store.get(m.recog) }; }
      case 26: { const m = decodeNormalHit(r);
        const e = store.get(m.recog);
        put(e, undefined, undefined, m.dir);
        return { type: "normal-hit", ...m,
                 skillId: e?.props.get(PROP.ACK_SKILLID),
                 skillLevel: e?.props.get(PROP.ACK_SKILLLEVEL),
                 applied: !!e }; }
      case 27: { const m = decodeTeleporting(r);
        put(store.get(m.recog), m.x, m.y, m.dir);
        return { type: "teleporting", ...m, applied: !!store.get(m.recog) }; }
      case 30: { const m = decodeDisplace(r);
        put(store.get(m.recog), m.x, m.y);
        return { type: "displace", ...m, applied: !!store.get(m.recog) }; }
      case 32: { const m = decodeGroundEff(r);
        return { type: "ground-eff", ...m, applied: true }; }
      case 35: { const m = decodeDeath(r);
        const e = store.get(m.recog);
        if (e) { e.dead = true; e.props.set(PROP.AP_HP, 0); }
        return { type: "death", ...m, applied: !!e,
                 killedBySelf: store.selfRecog != null &&
                   String(m.killerRecog) === String(store.selfRecog) }; }
      case 54: case 55: { const m = decodeSpecialMove(r);
        put(store.get(m.recog), m.x, m.y, m.dir);
        return { type: msg === 54 ? "special-move" : "teleport-hit", ...m,
                 applied: !!store.get(m.recog) }; }
      case 66: { const m = decodeAppearEff(r);
        return { type: "appear-eff", ...m, applied: !!store.get(m.recog) }; }
    }
  }
  if (sys === 5) {
    switch (msg) {
      case 2: { const m = decodeSkillUpdate(r);
        const e = store.self;
        if (e) (e.skills ??= new Map()).set(m.skillId, m);
        return { type: "skill-update", ...m, applied: !!e }; }
      case 5: { const m = decodeSkillCd(r);
        const s = store.self?.skills?.get(m.skillId);
        if (s) s.resumeTickDelta = m.cdMs;
        return { type: "skill-cd", ...m, applied: !!s }; }
      case 6: case 18: case 19: { const m = decodeSkillNotice(r);
        return { type: "skill-notice", msg, ...m, applied: !!store.get(m.recog) }; }
      case 7: { const m = decodeDamage(r);
        const e = store.get(m.recog);
        if (e) e.props.set(PROP.AP_HP, m.nowHp);
        return { type: "damage", ...m, applied: !!e }; }
    }
  }
  if (sys === 4) {
    switch (msg) {
      case 1: { const m = decodeBuffAdd(r);
        const e = store.get(m.recog);
        if (e) { e.buffs = e.buffs.filter(b => b.id !== m.buff.id); e.buffs.push(m.buff); }
        return { type: "buff-add", ...m, applied: !!e }; }
      case 2: case 3: {
        const m = msg === 2 ? decodeBuffRemove(r) : decodeBuffRemoveType(r);
        const e = store.get(m.recog);
        let removed = 0;
        if (e && opts.buffConf) {
          const before = e.buffs.length;
          e.buffs = e.buffs.filter(b => {
            const c = opts.buffConf(b.id);
            return !c || c.type !== m.type ||
              (msg === 2 && c.group !== m.group);
          });
          removed = before - e.buffs.length;
        }
        return { type: msg === 2 ? "buff-remove" : "buff-remove-type", ...m,
                 removed, applied: !!e && !!opts.buffConf }; }
      case 4: { const m = decodeSelfBuffs(r);
        const e = store.self;
        if (e) e.buffs = m.buffs;
        return { type: "self-buffs", ...m, applied: !!e }; }
      case 5: { const m = decodeBuffValue(r);
        const b = store.get(m.recog)?.buffs.find(x => x.id === m.buffId);
        if (b) b.value = m.value;
        return { type: "buff-value", ...m, applied: !!b }; }
      case 6: { const m = decodeBuffCd(r);
        return { type: "buff-cd", ...m, applied: true }; }
    }
  }
  store.unknownCount++;
  return null;
}

// ---- 统一派发: 实体类消息走 EntityStore.apply, 其余走 applyCombat ----
// 渲染层/回放只需调这一个入口, 不必自己维护消息分类表。
const ENTITY_MSGS = new Set([3, 4, 5, 6, 7, 9, 14, 15, 37, 40, 41, 52, 67, 68, 69, 75]);
export function applyServerMessage(store, sys, msg, r, opts = {}) {
  if (sys === 0 && ENTITY_MSGS.has(msg)) return store.apply(sys, msg, r);
  return applyCombat(store, sys, msg, r, opts);
}
