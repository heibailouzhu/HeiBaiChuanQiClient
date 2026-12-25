// 实体/属性解码层 (离线, 不连服务器)
// 证据: main.min app.Nzfh (post_g_0_3 / post_g_0_4 / post_g_0_5 / post_g_0_6 /
//   g_0_7 / g_0_9 / g_0_14 / g_0_15 / g_0_40 / post_g_0_41 / g_0_67 /
//   g_0_68 / g_0_69 / post_0_75),
//   app.PropertySet.readProperty/readMultiProperty/getDataType,
//   app.nRDo 属性枚举 (numProperties=160), app.CharStatus.read,
//   lib app.xAFLf.readNumeric (DT_* 类型码)。
// 真实样本回归: fixtures/capture-zero-20261222.json (零区进图下发, 已脱敏)。

export const NUM_PROPERTIES = 160;

// app.nRDo 0..159 属性名 (下标即属性 id)
export const PROP_NAMES = [
  "AP_ACTOR_ID", "AP_X", "AP_Y", "AP_BODY_ID", "AP_FACE_ID", "AP_DIR",
  "AP_LEVEL", "AP_HP", "AP_MP", "AP_STATE", "AP_BODY_COLOR", "AP_MAX_HP",
  "AP_MAX_MP", "AP_PHYSICAL_ATTACK_MIN", "AP_PHYSICAL_ATTACK_MAX",
  "AP_MAGIC_ATTACK_MIN", "AP_MAGIC_ATTACK_MAX", "AP_WIZARD_ATTACK_MIN",
  "AP_WIZARD_ATTACK_MAX", "AP_PHYSICAL_DEFENCE_MIN", "AP_PHYSICAL_DEFENCE_MAX",
  "AP_MAGIC_DEFENCE_MIN", "AP_MAGIC_DEFENCE_MAX", "AP_HIT_RATE",
  "AP_DOGE_RATE", "AP_MAGIC_HIT_RATE", "AP_MAGIC_DOGERATE", "AP_HP_RENEW",
  "AP_MP_RENEW", "AP_MOVE_SPEED", "AP_ATTACK_SPEED", "AP_LUCK", "AP_CURSE",
  "AP_TOXIC_DOGERATE", "PETRIFICATION", "PROP_ACTOR_MONSTER_BODY",
  "PROP_ACTOR_TEAMFUBEN_OUTPUT", "PROP_ACTOR_TEAMFUBEN_TEAMID",
  "PROP_ACTOR_TEAMFUBEN_FBID", "PROP_ACTOR_DEDUCT_DAMAGE",
  "PROP_MONSTER_ASCRIPTIONID", "AP_WEAPON", "BODY_SUIT",
  "PROP_ACTOR_SOLDIERSOULAPPEARANCE", "PROP_ACTOR_WEAPON_ID", "AP_PK_MODE",
  "AP_SEX", "AP_JOB", "AP_EXP_L", "AP_EXP_H", "AP_PK_VALUE",
  "AP_BAG_GRID_COUNT", "AP_VIP_YELLOW_TIME", "AP_ACTOR_FORCE",
  "AP_BIND_COIN", "AP_NOT_BIND_COIN", "AP_BIND_YUANBAO",
  "AP_NOT_BIND_YUANBAO", "AP_MALICE_STATE", "AP_GUILD_ID", "AP_TEAM_ID",
  "AP_SOCIAL_MASK", "AP_GUILD_CON", "AP_GM_LEVEL", "AP_DEFAULT_SKILL_ID",
  "AP_MAX_EXP_L", "AP_MAX_EXP_H", "AP_EXPLOIT_VALUE",
  "PROP_ACTOR_CURCUSTOMTITLE", "AP_EXPLOIT_TODAY_VALUE", "AP_VIP_TYPE",
  "AP_VALUE", "AP_DRAW_YB_COUNT", "AP_POWER_VALUE", "AP_ACTOR_RECOVERSTATE",
  "AP_PICKUPPET", "PROP_ACTOR_DRAGONSOUL_VALIE",
  "PROP_ACTOR_PERSONBOSS_JIFEN", "AP_STORAGE_GRID_COUNT", "AP_ACTOR_CIRCLE",
  "AP_ACTOR_CIRCLE_SOUL", "AP_XP_VALUE", "AP_SIGN_IN", "AP_POPULARITY",
  "AP_ZJ_VALUE", "PROP_ACTOR_CIRCLEPOTENTIALPOINT", "PROP_ACTOR_JADEEXP",
  "AP_ACTOR_WINGPOINT", "AP_ACTOR_HEAD_TITLE", "AP_DIMENSION_KEY",
  "AP_WORK_DAY_1_H", "AP_PICKUPPET_RANGE", "AP_WORK_DAY_2_H",
  "AP_WORK_DAY_3_L", "AP_WORK_DAY_3_H", "AP_ACTOR_SIGNIN",
  "OFFICIAL_POSITION", "AP_PROP_ACTOR_DEPOT_COIN", "AP_ACTOR_VIP_GRADE",
  "AP_ACTOR_VIP_POINT", "PROP_ACTOR_XIUWEI", "PROP_ACTOR_MARRY_INTIMACY_VALUE",
  "PROP_ACTOR_FLYSHOES", "PROP_ACTOR_BORATNUM", "PROP_RECYCLE_INTEGRAL",
  "PROP_MERIDIANS_LEVEL", "PROP_TRADING_QUOTA", "NEXT_ACK_SKILLID",
  "AP_ZY_ID", "PROP_ACTOR_CRIT_DAMAGE", "PROP_ACTOR_CRIT_RATE",
  "PROP_ACTOR_CRIT_POWER", "PROP_ACTOR_DEDUCT_CRIT",
  "PROP_ACTOR_SPEED_MEDICINE", "PROP_AREASTATE1", "PROP_AREASTATE2",
  "PROP_ACTOR_GOLDEQ_ATTR1", "PROP_ACTOR_GOLDEQ_ATTR2",
  "PROP_ACTOR_GOLDEQ_ATTR3", "PROP_ACTOR_GOLDEQ_ATTR4",
  "PROP_ACTOR_GOLDEQ_ATTR5", "PROP_ACTOR_GOLDEQ_ATTR6",
  "PROP_ACTOR_GOLDEQ_ATTR7", "PROP_ACTOR_GOLDEQ_ATTR8",
  "PROP_ACTOR_CRIT_MUTRATE", "FORBIDEN_TIME", "PETSTATE",
  "PROP_ACTOR_DAMAGEBONUS", "PROP_ACTOR_IGNORDEFENCE",
  "PROP_ACTOR_SUCKBLOOD", "PROP_ACTOR_EXP_POWER", "PROP_ACTOR_LOOTBINDCOIN",
  "PROP_ACTOR_CUT", "ACK_RATE", "HP_bonus", "PK_DAMAGE_REDUCTION",
  "PROP_PROTECTION", "WAR_CURRENCY", "RESURRECTION_VIP",
  "PROP_ACTOR_HALFMONTHS_INCREASEDAMAGE", "PROP_ACTOR_FIRE_INCREASEDAMAGE",
  "PROP_ACTOR_DAYBYDAY_INCREASEDAMAGE", "PROP_ACTOR_ICESTORM_INCREASEDAMAGE",
  "PROP_ACTOR_FIRERAIN_INCREASEDAMAGE", "PROP_ACTOR_THUNDER_INCREASEDAMAGE",
  "PROP_ACTOR_BLOODBITE_INCREASEDAMAGE", "PROP_ACTOR_FIRESIGN_INCREASEDAMAGE",
  "PROP_ACTOR_HALFMONTHS_REDUCEDAMAGE", "PROP_ACTOR_FIRE_REDUCEDAMAGE",
  "PROP_ACTOR_DAYBYDAY_REDUCEDAMAGE", "PROP_ACTOR_ICESTORM_REDUCEDAMAGE",
  "PROP_ACTOR_FIRERAIN_REDUCEDAMAGE", "PROP_ACTOR_THUNDER_REDUCEDAMAGE",
  "PROP_ACTOR_BLOODBITE_REDUCEDAMAGE", "PROP_ACTOR_FIRESIGN_REDUCEDAMAGE",
  "PROP_ACTOR_ROLE_CREATETIME", "PROP_TRADING_QUOTA_L",
  "PROP_TRADING_QUOTA_H", "PROP_GUILD_LEVEL", "PROP_ACTOR_CURCUSTOMTITLE2",
];
export const PROP = Object.fromEntries(PROP_NAMES.map((n, i) => [n, i]));
// 线外合成属性 (不占线 id, 由特殊属性展开或出生包字段填充)
Object.assign(PROP, {
  ACTOR_NAME: 800000, ACTOR_NAME_COLOR: 800001, ACTOR_RACE: 800004,
  ACTOR_GUILD_NAME: 800009, MONSTER_LIVETIMEOUT: 800011,
  ACK_SKILLID: 900000, ACK_SKILLLEVEL: 900001, ACTOR_HANDLER: 900002,
  ACTOR_HANDLER_NAME: 900003, ACTOR_FASHION_DISPLAY: 900004,
  ACTOR_WEAPON_DISPLAY: 900005,
});
export const propName = (id) =>
  PROP_NAMES[id] ??
  Object.keys(PROP).find((k) => PROP[k] === id) ??
  `PROP_${id}`;

// PropertySet.getDataType: 下列属性按 i32 读, 其余 u32
// (DT_FLOAT/DT_DOUBLE 分支在现客户端 getDataType 中永不返回, 为死分支)
const INT_PROPS = new Set([
  1, 2, 3, 5, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 31,
  32, 36, 37, 38, 39, 41, 42, 50, 53, 67, 82, 95, 107, 108, 111, 112, 113,
  138, 155,
]);
// 特殊属性: 一次读两个 u16, 第二个落到线外合成属性
const PAIR_PROPS = new Map([
  [PROP.NEXT_ACK_SKILLID, PROP.ACK_SKILLLEVEL], // 值本身存 ACK_SKILLID
  [PROP.PROP_ACTOR_SOLDIERSOULAPPEARANCE, PROP.ACTOR_FASHION_DISPLAY],
  [PROP.AP_WEAPON, PROP.ACTOR_WEAPON_DISPLAY],
]);

// 读单个属性值写入 props(Map<id, value>), 与 PropertySet.readProperty 等价
export function readProperty(r, id, props) {
  if (PAIR_PROPS.has(id)) {
    const first = r.u16();
    props.set(id === PROP.NEXT_ACK_SKILLID ? PROP.ACK_SKILLID : id, first);
    props.set(PAIR_PROPS.get(id), r.u16());
    return props;
  }
  props.set(id, INT_PROPS.has(id) ? r.i32() : r.u32());
  return props;
}
// 0/3 全属性: 按 id 0..159 顺序逐个读 (无 id 前缀)
export function readAllProperties(r) {
  const props = new Map();
  for (let id = 0; id < NUM_PROPERTIES; id++) readProperty(r, id, props);
  return props;
}
// readMultiProperty: count:u8, 然后每项 id:u8 + 值
export function readMultiProperty(r) {
  const count = r.u8();
  const props = new Map();
  for (let i = 0; i < count; i++) readProperty(r, r.u8(), props);
  return props;
}

// CharStatus.read: id:u16, remainSec:i32 (<0 为永久), value: readNumeric(type:u8)
export function readNumeric(r, type) {
  switch (type) {
    case 1: return r.i8();   // DT_SMALL
    case 2: return r.u8();   // DT_USMALL
    case 3: return r.i16();  // DT_SHORT
    case 4: return r.u16();  // DT_USHORT
    case 5: return r.i32();  // DT_INT
    case 6: return r.u32();  // DT_UINT
    case 7: return r.f32();  // DT_FLOAT
    default: return 0;       // 未知类型不消费字节 (与旧客户端一致)
  }
}
export function decodeBuff(r) {
  const id = r.u16();
  const remainSec = r.i32();
  const value = readNumeric(r, r.u8());
  return { id, remainSec, value };
}
const decodeBuffList = (r) => {
  const count = r.u8();
  return Array.from({ length: count }, () => decodeBuff(r));
};

// 名字字段以 "\" 分段: 名\行会\职位 (怪物为 名\ )
const splitName = (s) => {
  const parts = s.split("\\");
  return { name: parts[0], guildName: parts[1] ?? "", guildTitle: parts[2] ?? "" };
};

// ---- 出生/创建 ----
// 0/3 自己创建: recog:u64, unk:i16, 全属性160, name:string, zhuanZhiCD:u32
export function decodeSelfCreate(r) {
  const recog = r.u64();
  const unknown = r.i16();
  const props = readAllProperties(r);
  const { name, guildName, guildTitle } = splitName(r.string());
  const zhuanZhiCD = r.u32();
  return { kind: "self", recog, unknown, name, guildName, guildTitle,
           race: 0, props, buffs: [], zhuanZhiCD };
}
// 0/4 其他玩家出现 (字段顺序照 post_g_0_4, 逐项落 props)
export function decodeOtherPlayer(r) {
  const recog = r.u64();
  const { name, guildName, guildTitle } = splitName(r.string());
  const props = new Map();
  const put = (id, v) => props.set(id, v);
  put(PROP.AP_X, r.i16()); put(PROP.AP_Y, r.i16());
  put(PROP.AP_BODY_ID, r.u32());
  put(PROP.AP_HP, r.u32()); put(PROP.AP_MP, r.u32());
  put(PROP.AP_MAX_HP, r.u32()); put(PROP.AP_MAX_MP, r.u32());
  put(PROP.AP_MOVE_SPEED, r.u16());
  put(PROP.AP_SEX, r.i8()); put(PROP.AP_JOB, r.i8());
  put(PROP.AP_LEVEL, r.u16());
  put(PROP.AP_ACTOR_CIRCLE, r.u32());
  put(PROP.AP_WEAPON, r.u16()); put(PROP.ACTOR_WEAPON_DISPLAY, r.u16());
  put(PROP.BODY_SUIT, r.i32()); put(PROP.AP_SOCIAL_MASK, r.i32());
  put(PROP.AP_FACE_ID, r.i16()); put(PROP.AP_ATTACK_SPEED, r.u16());
  put(PROP.AP_DIR, r.i8()); put(PROP.AP_STATE, r.u32());
  put(PROP.AP_VIP_TYPE, r.i32()); put(PROP.AP_TEAM_ID, r.u32());
  put(PROP.AP_ZY_ID, r.i8()); put(PROP.AP_ACTOR_HEAD_TITLE, r.u32());
  put(PROP.ACTOR_NAME_COLOR, r.u32()); put(PROP.AP_ACTOR_VIP_GRADE, r.i32());
  put(PROP.PROP_ACTOR_SOLDIERSOULAPPEARANCE, r.u16());
  put(PROP.ACTOR_FASHION_DISPLAY, r.u16());
  put(PROP.PROP_ACTOR_WEAPON_ID, r.i16()); put(PROP.AP_GUILD_ID, r.u32());
  put(PROP.PROP_ACTOR_MONSTER_BODY, r.u32());
  put(PROP.AP_EXPLOIT_VALUE, r.u32());
  put(PROP.ACK_SKILLID, r.u16()); put(PROP.ACK_SKILLLEVEL, r.u16());
  put(PROP.AP_MALICE_STATE, r.u32()); put(PROP.AP_PK_VALUE, r.u32());
  const buffs = decodeBuffList(r);
  put(PROP.AP_ACTOR_ID, r.u32());
  put(PROP.PROP_AREASTATE1, r.u32()); put(PROP.PROP_AREASTATE2, r.u32());
  put(PROP.ACK_RATE, r.u32()); put(PROP.AP_ACTOR_VIP_POINT, r.u32());
  put(PROP.OFFICIAL_POSITION, r.u32()); put(PROP.AP_PICKUPPET, r.i32());
  put(PROP.PROP_ACTOR_CURCUSTOMTITLE, r.u32());
  return { kind: "player", recog, name, guildName, guildTitle,
           race: 0, props, buffs };
}
// 0/67 怪物出现 / 0/68 宠物·召唤物出现 (带主人 handler)
// 两者差异: 67 的 level:u16 且尾部多 liveTimeout/ascription;
// 68 的 level:u8 且多 handler:u64 + handlerName
export function decodeMonster(r, withHandler = false) {
  const race = r.u8();
  const recog = r.u64();
  const { name, guildName } = splitName(r.string());
  const props = new Map();
  const put = (id, v) => props.set(id, v);
  put(PROP.AP_X, r.i16()); put(PROP.AP_Y, r.i16());
  put(PROP.AP_BODY_ID, r.u32());
  put(PROP.AP_DIR, r.i8());
  put(PROP.AP_LEVEL, withHandler ? r.u8() : r.u16());
  put(PROP.AP_HP, r.u32()); put(PROP.AP_MP, r.u32());
  put(PROP.AP_MAX_HP, r.u32()); put(PROP.AP_MAX_MP, r.u32());
  r.i16(); r.u16(); // 未命名保留字段
  put(PROP.AP_STATE, r.u32());
  r.u32(); // 未命名保留字段
  let handler = null;
  if (withHandler) {
    handler = r.u64();
    put(PROP.ACTOR_HANDLER, handler);
    if (guildName) put(PROP.ACTOR_HANDLER_NAME, guildName);
  }
  put(PROP.AP_ACTOR_ID, r.u16());
  if (!withHandler) put(PROP.MONSTER_LIVETIMEOUT, r.u32());
  const buffs = decodeBuffList(r);
  if (!withHandler) {
    r.i8(); // 未命名尾字节
    put(PROP.PROP_MONSTER_ASCRIPTIONID, r.u32());
  }
  return { kind: withHandler ? "pet" : "monster", recog, name,
           guildName: withHandler ? "" : guildName, race, props, buffs, handler };
}
// 0/69 NPC 出现: recog:u64, name, actorId:u16, x/y:i16, bodyId:u32, dir:i8
export function decodeNpc(r) {
  const recog = r.u64();
  const { name } = splitName(r.string());
  const props = new Map();
  props.set(PROP.AP_ACTOR_ID, r.u16());
  props.set(PROP.AP_X, r.i16()); props.set(PROP.AP_Y, r.i16());
  props.set(PROP.AP_BODY_ID, r.u32());
  props.set(PROP.AP_DIR, r.i8());
  return { kind: "npc", recog, name, guildName: "", race: 2, props, buffs: [] };
}
// 0/5 实体消失: recog:u64
export const decodeRemove = (r) => ({ recog: r.u64() });
// 0/6 某实体属性变化: recog:u64 + readMultiProperty
export const decodeEntityProps = (r) => ({ recog: r.u64(), props: readMultiProperty(r) });
// 0/7 自己属性变化: readMultiProperty
export const decodeSelfProps = (r) => ({ props: readMultiProperty(r) });
// 0/9 走 / 0/15 跑: recog:u64, x:i16, y:i16, dir:u8
export const decodeMove = (r) => ({ recog: r.u64(), x: r.i16(), y: r.i16(), dir: r.u8() });
// 0/14 瞬移/复位: recog:u64, x:i16, y:i16, dir:u8(旧客户端丢弃),
//   translateType:u32, translateEff:u32
export function decodeTeleport(r) {
  const recog = r.u64(), x = r.i16(), y = r.i16(), dir = r.u8();
  return { recog, x, y, dir, translateType: r.u32(), translateEff: r.u32() };
}

// 0/40 实体改名 (g_0_40): recog:u64(readNumber), name:string。
// 旧客户端实体不存在时不读 name 直接丢弃整帧; 本层照 combat.mjs
// 口径按完整布局读完, applied 标注是否落到实体。落点为
// PropertySet ACTOR_NAME (nRDo=8, 本层线外合成 id 见 PROP)。
export const decodeRename = (r) =>
  ({ recog: r.u64(), name: r.string() });
// 0/41 区域状态 (post_g_0_41): name:string, count:u8, values:i32[count]。
// 怪癖: 旧 GameMap.setAreaState(name, values) 只存 _areaName,
// values 读完即丢弃 (安全区位判定走实体 PROP_AREASTATE1/2 属性,
// 与本包无关); 本层 values 原样透出供核对, 不参与判定。
export function decodeAreaState(r) {
  const name = r.string(), count = r.u8();
  const values = Array.from({ length: count }, () => r.i32());
  return { name, count, values };
}
// 0/75 微端礼包领取状态 (post_0_75): value:i8 -> Nzfh.microReceive
// (旧默认 -1; ==1 已领取, ==0 未领取时微端入口显红点/图标)。
// 只存状态, 旧微端下载/上报流程不复刻 (见 platform4366 安全审计)。
export const decodeMicroReceive = (r) => ({ value: r.i8() });
// 未注册下行原样透出: 读完剩余字节 (旧客户端无 handler 整帧丢弃,
// 本层计数+末帧字节透出不猜语义, 同 pk 24/3 口径)。
export function readRawRemaining(r) {
  const bytes = Array.from(r.buf.subarray(r.pos));
  r.pos = r.buf.length;
  return bytes;
}

// ---- 实体仓: 把下发消息折叠成当前场景实体表 ----
// 未知消息返回 null 并计数 (旧客户端静默丢弃, 新引擎记录不崩, 见 docs/30c)
export class EntityStore {
  constructor() {
    this.entities = new Map(); // recog(String) -> entity
    this.selfRecog = null;
    this.unknownCount = 0;
    this.areaName = ""; // 0/41 GameMap._areaName
    this.areaValues = null; // 0/41 values 透出 (旧丢弃)
    this.microReceive = -1; // 0/75 Nzfh 默认 -1
    // 未注册下行 0/37、0/52 折叠 (旧 Nzfh 未注册, 整帧丢弃;
    // 2026-12-25 零区 live 实测出现, 语义未定性不猜)
    this.unknownDownlinks = {}; // msg -> {count, lastBytes}
  }
  get(recog) { return this.entities.get(String(recog)); }
  get self() { return this.selfRecog == null ? undefined : this.get(this.selfRecog); }
  apply(sys, msg, r) {
    if (sys !== 0) { this.unknownCount++; return null; }
    switch (msg) {
      case 3: {
        const e = decodeSelfCreate(r);
        this.selfRecog = e.recog;
        this.entities.set(String(e.recog), e);
        return { type: "self-create", entity: e };
      }
      case 4: case 67: case 68: case 69: {
        const e = msg === 4 ? decodeOtherPlayer(r)
          : msg === 69 ? decodeNpc(r)
          : decodeMonster(r, msg === 68);
        this.entities.set(String(e.recog), e); // 同 recog 重发 = 替换 (旧客户端先移除)
        return { type: "spawn", entity: e };
      }
      case 5: {
        const { recog } = decodeRemove(r);
        const existed = this.entities.delete(String(recog));
        return { type: "remove", recog, existed };
      }
      case 6: {
        const { recog, props } = decodeEntityProps(r);
        const e = this.get(recog);
        if (e) for (const [k, v] of props) e.props.set(k, v);
        return { type: "props", recog, props, applied: !!e };
      }
      case 7: {
        const { props } = decodeSelfProps(r);
        const e = this.self;
        if (e) for (const [k, v] of props) e.props.set(k, v);
        return { type: "self-props", props, applied: !!e };
      }
      case 9: case 15: case 14: {
        const m = msg === 14 ? decodeTeleport(r) : decodeMove(r);
        const e = this.get(m.recog);
        if (e) {
          e.props.set(PROP.AP_X, m.x);
          e.props.set(PROP.AP_Y, m.y);
          if (msg !== 14) e.props.set(PROP.AP_DIR, m.dir);
        }
        return { type: msg === 14 ? "teleport" : msg === 9 ? "walk" : "run",
                 ...m, applied: !!e };
      }
      case 40: {
        const m = decodeRename(r);
        const e = this.get(m.recog);
        if (e) {
          e.name = m.name;
          e.props.set(PROP.ACTOR_NAME, m.name);
        }
        return { type: "rename", ...m, applied: !!e };
      }
      case 41: {
        const m = decodeAreaState(r);
        this.areaName = m.name;
        this.areaValues = m.values;
        return { type: "area-state", ...m, applied: true };
      }
      case 75: {
        const m = decodeMicroReceive(r);
        this.microReceive = m.value;
        return { type: "micro-receive", ...m,
                 received: m.value === 1, applied: true };
      }
      case 37: case 52: {
        const bytes = readRawRemaining(r);
        const rec = this.unknownDownlinks[msg] ??=
          { count: 0, lastBytes: null };
        rec.count++;
        rec.lastBytes = bytes;
        return { type: "unknown-downlink", sys, msg,
                 bytes, count: rec.count,
                 unregistered: true, remaining: 0 };
      }
      default:
        this.unknownCount++;
        return null;
    }
  }
}
