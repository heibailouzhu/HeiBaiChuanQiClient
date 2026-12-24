// 角色/装备面板纯逻辑 (离线, 不连服务器): 自己实体属性 +
// EquipStore + ConfigTables -> 面板渲染状态, 切片页只负责 DOM。
// 数据来源均已解码: 属性 0/3 全量+0/7 变化 (entity.mjs PROP),
// 装备 sys7 (equip.mjs), 物品名/图标资源名走 config_tables。
// 职业编号 1战士/2法师/3道士 (旧客户端 jobAry 与建角按钮一致)。
// 固定展示槽位 0-15 (主槽+斗笠面甲披风盾牌+宝玉佩饰), 16+ 扩展槽
// 有装备才追加展示, 不丢件; 空槽明示, 不冒充已穿。
import { PROP } from "./entity.mjs";
import { barFor, expBarFor } from "./hud.mjs";
import { equipSlotLabel, isSuitPos } from "./equip.mjs";

export const JOB_LABELS = ["", "战士", "法师", "道士"];
export const jobLabel = (job) => JOB_LABELS[job] ?? `职业${job ?? "?"}`;
export const ROLE_PANEL_FIXED_SLOTS = 16; // nPos 0..15

const rangeText = (props, minId, maxId) => {
  const lo = props.get(minId), hi = props.get(maxId);
  if (lo == null && hi == null) return null;
  return `${lo ?? "?"}-${hi ?? "?"}`;
};
const valText = (props, id) => {
  const v = props.get(id);
  return v == null ? null : String(v);
};

// 属性行: 标签核旧客户端 RoleBasePanel propName/attrArr
// (物攻/魔法/道术/物防/魔御为 min-max, 其余单值)。
export function roleStatsFor(self) {
  if (!self) return [];
  const p = self.props;
  const rows = [
    ["物攻", rangeText(p, PROP.AP_PHYSICAL_ATTACK_MIN, PROP.AP_PHYSICAL_ATTACK_MAX)],
    ["魔法", rangeText(p, PROP.AP_MAGIC_ATTACK_MIN, PROP.AP_MAGIC_ATTACK_MAX)],
    ["道术", rangeText(p, PROP.AP_WIZARD_ATTACK_MIN, PROP.AP_WIZARD_ATTACK_MAX)],
    ["物防", rangeText(p, PROP.AP_PHYSICAL_DEFENCE_MIN, PROP.AP_PHYSICAL_DEFENCE_MAX)],
    ["魔御", rangeText(p, PROP.AP_MAGIC_DEFENCE_MIN, PROP.AP_MAGIC_DEFENCE_MAX)],
    ["物理命中", valText(p, PROP.AP_HIT_RATE)],
    ["物理闪避", valText(p, PROP.AP_DOGE_RATE)],
    ["魔法命中", valText(p, PROP.AP_MAGIC_HIT_RATE)],
    ["魔法闪避", valText(p, PROP.AP_MAGIC_DOGERATE)],
    ["幸运", valText(p, PROP.AP_LUCK)],
    ["诅咒", valText(p, PROP.AP_CURSE)],
    ["生命回复", valText(p, PROP.AP_HP_RENEW)],
    ["魔法回复", valText(p, PROP.AP_MP_RENEW)],
    ["攻击速度", valText(p, PROP.AP_ATTACK_SPEED)],
    ["移动速度", valText(p, PROP.AP_MOVE_SPEED)],
    ["PK值", valText(p, PROP.AP_PK_VALUE)],
  ];
  return rows.filter(([, v]) => v != null)
    .map(([label, value]) => ({ label, value }));
}

function slotView(pos, item, tables, selectedPos) {
  const base = { pos, label: equipSlotLabel(pos), suit: isSuitPos(pos),
                 selected: selectedPos != null && pos === selectedPos };
  if (!item) return { ...base, empty: true, series: null, name: "" };
  const view = tables?.itemView(item.wItemId) ?? null;
  return {
    ...base, empty: false,
    series: item.series, wItemId: item.wItemId,
    unknown: !view,
    name: view?.name || `物品${item.wItemId}`,
    iconName: view?.iconName ?? "",
    quality: view?.quality ?? 0,
    qualityBg: view?.qualityBg ?? "quality_0",
    starText: item.wStar > 0 ? `+${item.wStar}` : "",
    strong: item.btStrong ?? 0,
    bestEquip: !!item.topLine,
  };
}

// self/equip 可为 null (未进图/回放无 sys7): 面板仍可打开显示
// 未加载, 不崩。selectedPos 指向空槽/不存在时 selected=null。
export function rolePanelStateFor({
  self = null, equip = null, tables = null, open = false,
  selectedPos = null,
} = {}) {
  const worn = equip?.all?.() ?? [];
  const extraPos = worn.map((it) => it.nPos)
    .filter((pos) => pos >= ROLE_PANEL_FIXED_SLOTS || pos < 0)
    .sort((a, b) => a - b);
  const positions = [
    ...Array.from({ length: ROLE_PANEL_FIXED_SLOTS }, (_, i) => i),
    ...extraPos,
  ];
  const slots = positions.map((pos) =>
    slotView(pos, equip?.byPos?.(pos) ?? worn.find((it) => it.nPos === pos) ?? null,
             tables, selectedPos));
  const selected = slots.find((s) => s.selected && !s.empty) ?? null;
  const loaded = !!equip?.loaded;
  const p = self?.props;
  const identity = self ? {
    name: self.name ?? "",
    level: p.get(PROP.AP_LEVEL) ?? null,
    circle: p.get(PROP.AP_ACTOR_CIRCLE) ?? null,
    job: p.get(PROP.AP_JOB) ?? null,
    jobLabel: jobLabel(p.get(PROP.AP_JOB)),
    sex: p.get(PROP.AP_SEX) ?? null,
    hp: barFor(p.get(PROP.AP_HP), p.get(PROP.AP_MAX_HP)),
    mp: barFor(p.get(PROP.AP_MP), p.get(PROP.AP_MAX_MP)),
    exp: expBarFor(p),
    currencies: {
      bindCoin: p.get(PROP.AP_BIND_COIN) ?? null,
      coin: p.get(PROP.AP_NOT_BIND_COIN) ?? null,
      bindYuanbao: p.get(PROP.AP_BIND_YUANBAO) ?? null,
      yuanbao: p.get(PROP.AP_NOT_BIND_YUANBAO) ?? null,
    },
  } : null;
  const stats = roleStatsFor(self);
  const signature = JSON.stringify([
    open, loaded, selected?.pos ?? null,
    identity && [identity.name, identity.level, identity.circle,
      identity.job, identity.hp.text, identity.mp.text, identity.exp.text],
    stats.map((s) => [s.label, s.value]),
    slots.map((s) => s.empty ? [s.pos, 0]
      : [s.pos, s.series, s.wItemId, s.name, s.starText, s.strong, s.bestEquip]),
  ]);
  return {
    open: !!open, loaded, identity, stats, slots, selected,
    wornCount: worn.length,
    summaryText: loaded
      ? `已穿 ${worn.length} 件`
      : "装备未加载 (进图后自动请求 7/3)",
    signature,
  };
}

// 选中装备详情一行文本 (切片页详情栏; 双击槽位 live 脱下)。
export function roleSlotDetailText(slot) {
  if (!slot || slot.empty)
    return "未选中装备 (单击槽位查看, live 双击脱下)";
  const parts = [`${slot.label}: ${slot.name}`];
  if (slot.starText) parts.push(slot.starText);
  if (slot.strong) parts.push(`强化+${slot.strong}`);
  if (slot.bestEquip) parts.push("极品");
  if (slot.unknown) parts.push(`(配置表无此物品 id=${slot.wItemId})`);
  else if (slot.iconName) parts.push(`图标资源 ${slot.iconName}`);
  return parts.join(" · ");
}

// 他人面板 (7/5 OtherPlayerInfos): 复用自己面板渲染状态,
// 身份/属性取 info.props (头部字段已回填), 装备取 info 本身
// (all/byPos/loaded 与 EquipStore 同形)。extra 透出技能/称号/
// 时装/强化组数等自己面板没有的段, 供切片标题行展示。
export function otherRolePanelStateFor({
  other = null, tables = null, open = false, selectedPos = null,
} = {}) {
  const state = rolePanelStateFor({
    self: other ? { name: other.name, props: other.props } : null,
    equip: other, tables, open, selectedPos,
  });
  const extra = other ? {
    id: other.id, guildName: other.guildName,
    skillCount: other.skills.length,
    openSkillCount: other.skills.filter((s) => s.isOpen).length,
    titleCount: other.titles.length + other.titles2.length,
    fashionCount: other.fashions.length,
    strengthenGroups: [...other.strengthen.keys()],
  } : null;
  return { ...state, other: extra,
    summaryText: other
      ? `已穿 ${state.wornCount} 件 · 技能 ${extra.openSkillCount}/${extra.skillCount}`
        + ` · 称号 ${extra.titleCount} · 时装 ${extra.fashionCount}`
        + (extra.guildName ? ` · 行会 ${extra.guildName}` : "")
      : "未查看他人 (live 发 7/5 后打开)",
    signature: state.signature + "|other|"
      + (extra ? JSON.stringify(extra) : "") };
}
