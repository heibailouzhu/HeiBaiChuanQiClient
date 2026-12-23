// HUD 视图层纯逻辑: EntityStore 自己/目标 + 技能列表 -> 底部 HUD 可直接
// 渲染的状态。无 DOM/PixiJS 依赖, 切片页(slice/)与测试共用。
//
// 数据来源 (均已解码, 本层不猜协议):
// - 自己属性: 0/3 全属性 + 0/7 自身属性变化 (entity.mjs PROP 表)。
//   经验 AP_EXP_L/H 与上限 AP_MAX_EXP_L/H 是 64 位拆两 u32, 用 BigInt
//   合并, 避免 Number 在大经验值时丢精度; ratio 用 BigInt 定点算。
// - 技能: 登录后技能列表 (codec.decodeSkillList) 与 5/2 学会/升级
//   更新 (combat.decodeSkillUpdate, 折叠在 self.skills Map) 合并,
//   后者覆盖同 skillId。5/5 CD 把剩余毫秒写进 resumeTickDelta
//   (combat.applyCombat), 这里按"快照剩余毫秒"透出, 不自行倒计时
//   (无下发时间戳, 倒计时须渲染层拿到事件时刻后另行推算)。
// - 目标: 调用方给的实体 (live 锁定目标 / 回放最近怪), 本层只做
//   名牌+血条视图, 不决定选谁。
import { PROP } from "./entity.mjs";

export const SKILL_SLOT_COUNT = 6; // 切片页数字键 1-6 与技能栏格数

const clamp01 = (n) => Math.max(0, Math.min(1, n));

// 普通数值条: max 缺失/为 0 时 ratio=null (渲染层显示空条+原值),
// cur 超上限/为负时 ratio 夹到 [0,1] 但 cur 原样透出。
export function barFor(cur, max) {
  const c = cur ?? null, m = max ?? null;
  return {
    cur: c, max: m,
    ratio: c != null && m ? clamp01(c / m) : null,
    text: c == null ? "" : m == null ? String(c) : `${c}/${m}`,
  };
}

// 64 位拆分属性 (L/H 两 u32) -> BigInt; 任一缺失按 0 处理,
// 两者都缺失返回 null (还没下发)。
export function u64FromProps(props, lowId, highId) {
  const lo = props.get(lowId), hi = props.get(highId);
  if (lo == null && hi == null) return null;
  return (BigInt(hi ?? 0) << 32n) | BigInt(lo ?? 0);
}

// 经验条: cur/max 为 BigInt (或 null), text 为十进制字符串,
// ratio 用千分之一定点避免大数转 Number 溢出/丢精度。
export function expBarFor(props) {
  const cur = u64FromProps(props, PROP.AP_EXP_L, PROP.AP_EXP_H);
  const max = u64FromProps(props, PROP.AP_MAX_EXP_L, PROP.AP_MAX_EXP_H);
  return {
    cur: cur?.toString() ?? null,
    max: max?.toString() ?? null,
    ratio: cur != null && max ? clamp01(Number((cur * 1000n) / max) / 1000) : null,
    text: cur == null ? "" : max == null ? cur.toString()
      : `${cur}/${max}`,
  };
}

// 技能列表 (数组) + self.skills 更新 Map -> 按 skillId 合并的数组,
// 保持列表原顺序, 更新中新学的技能追加在尾部。
export function mergeSkills(list = [], updates) {
  const byId = new Map();
  for (const s of list ?? []) if (s?.skillId) byId.set(s.skillId, { ...s });
  if (updates) {
    for (const s of updates.values()) {
      if (s?.skillId) byId.set(s.skillId, { ...byId.get(s.skillId), ...s });
    }
  }
  return [...byId.values()];
}

// 技能栏格: 前 SKILL_SLOT_COUNT 个已学技能依次入格 (与切片页 1-6
// 键位一致), 不足补空格。ready=已开启且未禁用且 CD 快照已归零;
// skillId=0 不入格 (普攻走 5/6 锁定, 不是技能, 见 session.useSkill)。
export function skillSlotsFor(skills = [], count = SKILL_SLOT_COUNT, tables = null) {
  const learned = (skills ?? []).filter((s) => s?.skillId);
  return Array.from({ length: count }, (_, i) => {
    const s = learned[i];
    if (!s) return { slot: i + 1, key: String(i + 1), empty: true,
                     skillId: null, level: null, ready: false, cdMs: 0,
                     name: "", iconName: "" };
    const cdMs = Math.max(0, s.resumeTickDelta ?? 0);
    // tables 为 ConfigTables (可选): 补技能名/图标资源名,
    // 未传或表内无此技能时 name 回退占位, 不猜名字。
    const view = tables?.skillView(s.skillId, s.level ?? 1) ?? null;
    return {
      slot: i + 1, key: String(i + 1), empty: false,
      skillId: s.skillId, level: s.level ?? null,
      name: view?.displayName ?? `技能${s.skillId}`,
      iconName: view?.iconName ?? "",
      isOpen: !!s.isOpen, isDisable: !!s.isDisable,
      cdMs, ready: !!s.isOpen && !s.isDisable && cdMs === 0,
    };
  });
}

const entityBar = (e) => barFor(
  e.props.get(PROP.AP_HP), e.props.get(PROP.AP_MAX_HP));

// 目标名牌: 无目标返回 null; 怪物上限血可能未下发, ratio 可为 null。
export function targetHudFor(target) {
  if (!target) return null;
  return {
    recog: String(target.recog), kind: target.kind,
    name: target.name ?? "",
    level: target.props.get(PROP.AP_LEVEL) ?? null,
    dead: !!target.dead, hp: entityBar(target),
  };
}

// 主入口: { self, skills, target } -> HUD 状态。self 未下发时
// visible=false (登录/选角阶段不显示底部 HUD), 其余字段给空值,
// 渲染层可无条件读。货币/背包格数透出供背包页下一步使用。
export function hudStateFor({ self = null, skills = [], target = null, tables = null } = {}) {
  const slots = skillSlotsFor(mergeSkills(skills, self?.skills),
    SKILL_SLOT_COUNT, tables);
  if (!self) {
    return { visible: false, name: "", level: null, job: null, circle: null,
             hp: barFor(null, null), mp: barFor(null, null),
             exp: { cur: null, max: null, ratio: null, text: "" },
             currencies: null, bagGridCount: null,
             skillSlots: slots, target: targetHudFor(target) };
  }
  const p = self.props;
  return {
    visible: true,
    name: self.name ?? "",
    level: p.get(PROP.AP_LEVEL) ?? null,
    job: p.get(PROP.AP_JOB) ?? null,
    circle: p.get(PROP.AP_ACTOR_CIRCLE) ?? null, // 转生数
    dead: !!self.dead,
    hp: entityBar(self),
    mp: barFor(p.get(PROP.AP_MP), p.get(PROP.AP_MAX_MP)),
    exp: expBarFor(p),
    currencies: {
      bindCoin: p.get(PROP.AP_BIND_COIN) ?? null,
      coin: p.get(PROP.AP_NOT_BIND_COIN) ?? null,
      bindYuanbao: p.get(PROP.AP_BIND_YUANBAO) ?? null,
      yuanbao: p.get(PROP.AP_NOT_BIND_YUANBAO) ?? null,
    },
    bagGridCount: p.get(PROP.AP_BAG_GRID_COUNT) ?? null,
    skillSlots: slots,
    target: targetHudFor(target),
  };
}
