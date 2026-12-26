// 实体视图层纯逻辑: EntityStore 实体 -> 渲染层可直接消费的视图状态。
// 无 PixiJS 依赖, 切片页(slice/)与测试共用。
//
// 证据 (main.min beautified):
// - 格子尺寸 GameMapInfo._CELL_SIZE=64, grip2Point(g)=g*64+32,
//   point2Grip(p)=floor(p/64)。D711 瓦片 74x50 -> 像素 18944x12800
//   -> 格子 296x200, 与抓包出生坐标 (108,132) 量级自洽。
// - 方向编号与精灵动作同号: getPosRangeByDir 中 dir 0/1/7 向北、
//   1/2/3 向东、3/4/5 向南、5/6/7 向西, 与 scene.DIR_VECTORS 一致。
// - 非人类实体资源只有 0-4 方向: getResDir(dir>4)=8-dir,
//   且 scaleX=-1 镜像; 人类 body 文件含 8 方向不镜像。
// - 资源文件: 人类 res/body/body{时装或bodyId:3位}_{sex},
//   怪物/宠物 res/monster/monster{bodyId}_{resDir}{code} (每动作一文件),
//   NPC res/npc/npc{bodyId} (单动作, 动作名即文件名)。
import { PROP } from "./entity.mjs";

export const CELL_SIZE = 64;

// 格子坐标 -> 像素坐标 (格子中心, 实体脚下原点)
export const gridToPixel = (gx, gy) => ({
  x: gx * CELL_SIZE + CELL_SIZE / 2,
  y: gy * CELL_SIZE + CELL_SIZE / 2,
});
export const pixelToGrid = (x, y) => ({
  gx: Math.floor(x / CELL_SIZE),
  gy: Math.floor(y / CELL_SIZE),
});

// 协议 dir (0-7) -> 资源文件里的方向号; 人类 8 向齐全, 其余 5-7 借 3-1 镜像
export function resDirFor(dir, { human = false } = {}) {
  const d = ((dir % 8) + 8) % 8;
  return human || d <= 4 ? d : 8 - d;
}
export const mirrorXFor = (dir, { human = false } = {}) =>
  !human && ((dir % 8) + 8) % 8 > 4 ? -1 : 1;

const pad3 = (n) => String(n ?? 0).padStart(3, "0");

// 实体 -> 身体资源定位。human 时 base 即完整文件名前缀 (含全部动作);
// 非 human 时还需按 resDir+code 拼每动作文件 (见 actionFileFor)。
// BODY_SUIT 非 0 时旧 parseModel/initBody 改走
// RES_DIR_BODY_SUIT+"body"+suit+"_"+sex, 且该目录每动作一文件
// (body812_0_4s.json 内只有同名动作), perAction 标记之;
// 套装时武器/头发/身体特效/武器特效全部不叠 (setWeaponFileName/
// initHair/setBodyEff/setWeaponEff 均以 suit 非 0 移除)。
export function bodyResourceFor(entity) {
  const bodyId = entity.props.get(PROP.AP_BODY_ID) ?? 0;
  if (entity.kind === "self" || entity.kind === "player") {
    const fashion = entity.props.get(PROP.PROP_ACTOR_SOLDIERSOULAPPEARANCE);
    const sex = entity.props.get(PROP.AP_SEX) ?? 0;
    const suit = entity.props.get(PROP.BODY_SUIT) ?? 0;
    const appearance = {
      sex, suit,
      bodyStr: `body${pad3(fashion || bodyId)}`,
      face: entity.props.get(PROP.AP_FACE_ID) ?? 0,
      weapon: entity.props.get(PROP.AP_WEAPON) ?? 0,
      weaponDisplay: entity.props.get(PROP.ACTOR_WEAPON_DISPLAY) ?? 0,
      fashionDisplay: entity.props.get(PROP.ACTOR_FASHION_DISPLAY) ?? 0,
    };
    if (suit) {
      const base = `body${suit}_${sex}`;
      return { human: true, dir: "res/bodysuit/", base, prefix: base,
               perAction: true, ...appearance };
    }
    const base = `${appearance.bodyStr}_${sex}`;
    return { human: true, dir: "res/body/", base, prefix: base,
             ...appearance };
  }
  if (entity.kind === "npc") {
    const base = `npc${bodyId}`;
    return { human: false, dir: "res/npc/", base, prefix: base, suit: 0 };
  }
  // monster / pet
  const base = `monster${bodyId}`;
  return { human: false, dir: "res/monster/", base, prefix: base, suit: 0 };
}

// 给定视图状态与动作码, 返回要加载的资源文件 (相对 assetBase, 无扩展名)
// 与文件内动作名。人类: 一个文件含 {prefix}_{dir}{code} 全部动作;
// 怪物: 每动作一文件 {base}_{resDir}{code}, 动作名同文件名;
// NPC: 单文件单动作, 忽略 dir/code。
export function actionFileFor(view, code) {
  const { body } = view;
  if (body.human && body.perAction) {
    const name = `${body.base}_${view.dir}${code}`;
    return { file: body.dir + name, action: name };
  }
  if (body.human) {
    return { file: body.dir + body.base, action: `${body.prefix}_${view.dir}${code}` };
  }
  if (view.kind === "npc") {
    return { file: body.dir + body.base, action: body.base };
  }
  const name = `${body.base}_${view.resDir}${code}`;
  return { file: body.dir + name, action: name };
}

// 人物多层叠加 (旧 CharMcOrder: BODY=1 WEAPON=2 HAIR=9 BODYEFF=10
// WEAPONEFF=11 SPECIAL=12; hasDir 含 body/weapon/hair/bodyeff/
// weaponeff, 即各层动作名同为 {prefix}_{dir}{code})。
// 命名证据 (PropertySet): getWeaponStr=weapon{AP_WEAPON:3}_{sex},
// getFacteStr=hair{AP_FACE_ID:3} 再拼 _{sex},
// getBodyEFFStr=bodyeff_{ACTOR_FASHION_DISPLAY}_{sex} (不补零),
// getWeaponEffStr=weaponeff{ACTOR_WEAPON_DISPLAY:3}_{sex} 且
// setWeaponEff 设 BlendMode.ADD。bodyStr==body020 时 addSpecialMC
// 叠 res/body/bodyeff_20_3 (单动作同名, 无方向), 且 setBodyEff
// 对 bodyeff_20_ 前缀恒移除 BODYEFF 层。套装时只剩 BODY 一层。
// WING=3/FOUR=4/MEDAL=5/HEIR=6/SOUL=7/ZHANLING=8 在旧客户端
// 只有枚举 (WING/SOUL/ZHANLING 另在 hasDir 名单), 全文无任何
// 添加点, 属死层不接 (2026-12-26 核)。
// 叠放顺序不是 CharMcOrder 数值序: CharEffect.sortEffect 按
// FRAME_ODER[dir] 逐方向重排 (武器朝北在身后、朝南在身前等),
// dir3 表中还有一个空洞元素 (旧表原样, 跳过)。layersFor 返回
// 数组即自下而上的显示序, z 为该序下标, order 仍是层 id。
export const CHAR_MC_ORDER = Object.freeze({
  body: 1, weapon: 2, hair: 9, bodyeff: 10, weaponeff: 11, special: 12,
});
const { body: B, weapon: W, hair: H, bodyeff: BE, weaponeff: WE,
        special: SP } = CHAR_MC_ORDER;
export const FRAME_ORDER = Object.freeze([
  [W, WE, B, H, BE, SP], [B, H, W, WE, BE, SP],
  [B, H, W, WE, BE, SP], [BE, B, H, W, WE, SP],
  [BE, W, WE, B, H, SP], [W, WE, B, H, BE, SP],
  [W, WE, B, H, BE, SP], [W, WE, B, H, BE, SP],
].map((row) => Object.freeze(row)));
export function layersFor(view, code) {
  const { body } = view;
  const bodyLayer = { order: CHAR_MC_ORDER.body, kind: "body",
                      ...actionFileFor(view, code) };
  if (!body.human || body.suit) return [{ ...bodyLayer, z: 0 }];
  const layers = [bodyLayer];
  const at = (order, kind, dir, base, extra = {}) => layers.push({
    order, kind, file: dir + base,
    action: `${base}_${view.dir}${code}`, ...extra });
  if (body.weapon)
    at(CHAR_MC_ORDER.weapon, "weapon", "res/weapon/",
       `weapon${pad3(body.weapon)}_${body.sex}`);
  if (body.face)
    at(CHAR_MC_ORDER.hair, "hair", "res/hair/",
       `hair${pad3(body.face)}_${body.sex}`);
  if (body.fashionDisplay && body.fashionDisplay !== 20)
    at(CHAR_MC_ORDER.bodyeff, "bodyeff", "res/bodyeff/",
       `bodyeff_${body.fashionDisplay}_${body.sex}`, { loop: true });
  if (body.weaponDisplay)
    at(CHAR_MC_ORDER.weaponeff, "weaponeff", "res/weaponeff/",
       `weaponeff${pad3(body.weaponDisplay)}_${body.sex}`,
       { loop: true, blend: "add" });
  if (body.bodyStr === "body020")
    layers.push({ order: CHAR_MC_ORDER.special, kind: "special",
                  file: "res/body/bodyeff_20_3", action: "bodyeff_20_3",
                  loop: true });
  const frame = FRAME_ORDER[((view.dir % 8) + 8) % 8];
  return layers
    .sort((a, b) => frame.indexOf(a.order) - frame.indexOf(b.order))
    .map((layer, z) => ({ ...layer, z }));
}

// 实体 -> 视图状态。code 为当前应播动作码 (站立 s / 死亡 d);
//  transient 动作 (攻击/受击/移动) 由渲染层按事件临时覆盖, 见
// actionCodeForEvent。hpRatio 无上限信息时为 null。
export function viewStateFor(entity) {
  const gx = entity.props.get(PROP.AP_X) ?? 0;
  const gy = entity.props.get(PROP.AP_Y) ?? 0;
  const dir = ((entity.props.get(PROP.AP_DIR) ?? 0) % 8 + 8) % 8;
  const body = bodyResourceFor(entity);
  const hp = entity.props.get(PROP.AP_HP);
  const maxHp = entity.props.get(PROP.AP_MAX_HP);
  const { x, y } = gridToPixel(gx, gy);
  return {
    recog: String(entity.recog),
    kind: entity.kind,
    human: body.human,
    ackRate: ackRateFor(entity),
    name: entity.name ?? "",
    gx, gy, x, y, dir,
    resDir: resDirFor(dir, body),
    mirrorX: mirrorXFor(dir, body),
    code: entity.dead ? "d" : "s",
    dead: !!entity.dead,
    hp: hp ?? null,
    maxHp: maxHp ?? null,
    hpRatio: hp != null && maxHp ? Math.max(0, Math.min(1, hp / maxHp)) : null,
    body,
  };
}

// 渲染事件 -> 临时动作码; 无动作语义的事件返回 null。
// 旧客户端: 施法播 c、普攻播 a、受击播 h、死亡播 d、走 w、跑 r、待机 s。
export function actionCodeForEvent(ev) {
  switch (ev?.type) {
    case "cast": return "c";
    case "normal-hit": return "a";
    case "under-attack": return "h";
    case "death": return "d";
    case "walk": return "w";
    case "run": return "r";
    case "idle": return "s";
    default: return null;
  }
}
// 事件动作应作用的实体 recog (字符串); 无则 null。
export function eventRecog(ev) {
  const r = ev?.recog ?? ev?.entity?.recog;
  return r == null ? null : String(r);
}

const viewKey = (v) => JSON.stringify([
  v.kind, v.name, v.gx, v.gy, v.dir, v.code, v.hp, v.maxHp, v.body.base,
  v.body.suit, v.body.face, v.body.weapon, v.body.weaponDisplay,
  v.body.fashionDisplay,
]);

// prev: Map<recog, viewState>; store: EntityStore。
// 返回 { create, update, remove, next } —— next 为本轮全量视图 Map,
// 渲染层据 create/update/remove 增删改精灵, 无变化实体不进 update。
export function diffEntityViews(prev, store) {
  const next = new Map();
  for (const entity of store.entities.values()) {
    const v = viewStateFor(entity);
    next.set(v.recog, v);
  }
  const create = [], update = [], remove = [];
  for (const [recog, v] of next) {
    const old = prev.get(recog);
    if (!old) create.push(v);
    else if (viewKey(old) !== viewKey(v)) update.push(v);
  }
  for (const recog of prev.keys()) {
    if (!next.has(recog)) remove.push(recog);
  }
  return { create, update, remove, next };
}

// ---- 移动插值 (旧客户端 moveTo/advanceTime 语义) ----
// 证据 (main.min StandardActionsTime + CharRole.moveTo/advanceTime):
// - SAM_WALK_TIME=SAM_RUN_TIME=750ms: 走 1 格与跑 2 格同为 750ms,
//   vec=(目标像素-当前渲染像素)/750 (px/ms), 逐帧 x+=vec*dt,
//   到 m_dwNextActionTime (=动作开始+750) 直接吸附终点 endMove。
// - 中途新 moveTo: 从当前渲染位置重新算 vec 到新终点, 仍 750ms。
// - 传送/纠正走 setXY 直接吸附, 不插值 (SAM_TELEPORTING_TIME=3)。
// - 自己移动同样经 setHumanAction 动作队列, 下一动作须等
//   m_dwNextActionTime, 故发步节流亦为 750ms (走/跑相同)。
// 偏离标注: 旧客户端非自己实体消息排队超 750ms 时 correct() 吸附;
// 本层事件无入队时间戳, 不复刻该判定, 由调用方对大跳变
// (传送/纠正/切图, 格差 >2) 用 motionSetXY 吸附。
export const STANDARD_ACTION_TIME_MS = Object.freeze({
  walk: 750, run: 750, idle: 300, normHit: 900, spell: 1000,
  underAttack: 750, death: 750, specialMove: 750, teleport: 3,
  underRecruit: 3000,
});
export const MOVE_TIME_MS = STANDARD_ACTION_TIME_MS.walk;

// 渲染位置状态: x/y 为当前渲染像素, moving 时 vec 为 px/ms。
export function createMoveMotion(x, y) {
  return { x, y, endX: x, endY: y, vecX: 0, vecY: 0,
           lastAt: 0, endAt: 0, moving: false };
}

// 推进到 now (ms), 返回 {x, y, moving}。到时吸附终点同旧 endMove。
export function motionAdvance(m, now) {
  if (!m.moving) return { x: m.x, y: m.y, moving: false };
  if (now >= m.endAt) {
    m.x = m.endX; m.y = m.endY; m.moving = false; m.lastAt = now;
    return { x: m.x, y: m.y, moving: false };
  }
  const dt = Math.max(0, now - m.lastAt);
  m.x += m.vecX * dt;
  m.y += m.vecY * dt;
  m.lastAt = now;
  return { x: m.x, y: m.y, moving: true };
}

// 向格子 (gx, gy) 移动: 先推进到 now, 再按旧 moveTo 重算 vec。
export function motionMoveTo(m, gx, gy, now,
                             { durationMs = MOVE_TIME_MS } = {}) {
  motionAdvance(m, now);
  const end = gridToPixel(gx, gy);
  m.endX = end.x; m.endY = end.y;
  m.vecX = (end.x - m.x) / durationMs;
  m.vecY = (end.y - m.y) / durationMs;
  m.lastAt = now;
  m.endAt = now + durationMs;
  m.moving = m.vecX !== 0 || m.vecY !== 0;
  if (!m.moving) { m.x = end.x; m.y = end.y; }
  return m;
}

// 直接吸附到格子 (出生/传送/纠正/切图), 同旧 setXY。
export function motionSetXY(m, gx, gy, now = 0) {
  const p = gridToPixel(gx, gy);
  m.x = p.x; m.y = p.y; m.endX = p.x; m.endY = p.y;
  m.vecX = 0; m.vecY = 0; m.lastAt = now; m.endAt = now;
  m.moving = false;
  return m;
}

// ---- 战斗动作时长与动作队列 (旧 eGgn.setHumanAction/updateTime) ----
// 证据 (main.min app.StandardActionsTime / CharEffect.getNormhitTime /
// PropertySet.getAckRate / eGgn.setHumanAction+updateTime):
// - 普攻 SAM_NORMHIT_TIME=900 除以攻速倍率 ackRate
//   (ACK_RATE 属性 raw/10000+1, raw=0 或缺失为 1)。
// - 施法 SAM_SPELL_TIME=1000; skillId==5 怪癖: 旧代码把
//   m_dwNextActionTime 写成绝对值 100 (非 now+100), 下一动作立即
//   可执行, 本层记时长 0 复刻该效果, 不猜其意图。
// - 受击 SAM_UNDER_ATTACK_TIME=750 只对人类 (isCharRole) 播 HIT;
//   怪物/宠物/NPC 不播受击动作, m_dwNextActionTime=now+1。
// - 施法动作码由 SkillConf.action 决定: 1=ATTACK(a), 2=CAST(c),
//   配置行缺失旧播 ATTACK, 其余值旧取消动作 (不播)。
// - 动作 FIFO 排队 (m_ActionMsgList): 当前动作未到
//   m_dwNextActionTime 不启动下一个; 当前为受击且队首不是受击时
//   受击被提前截断 (updateTime 把 nextActionTime 清 0)。
// - 非自己实体排队超过该动作时长才轮到时旧 correct() 吸附站立,
//   本层等价为丢弃过期动作 (死亡除外)。
// 偏离标注: 移动插值 (motion) 不受本队列门控, 位置变化即插值;
// 旧客户端 moveTo 在走/跑动作出队时才启动。站立 s 不入队
// (视图默认码), 死亡 d 由 view.dead 直达, 均不经队列。
export function ackRateFor(entity) {
  const raw = entity?.props?.get(PROP.ACK_RATE);
  return raw ? raw / 10000 + 1 : 1;
}

export function actionDurationMs(code,
    { ackRate = 1, human = true, skillId = null } = {}) {
  const T = STANDARD_ACTION_TIME_MS;
  switch (code) {
    case "w": return T.walk;
    case "r": return T.run;
    case "a": return T.normHit / (ackRate > 0 ? ackRate : 1);
    case "c": return skillId === 5 ? 0 : T.spell;
    case "h": return human ? T.underAttack : 1;
    case "s": return T.idle;
    case "d": return T.death;
    default: return null;
  }
}

// SkillConf 行 -> 施法动作码; 行缺失按旧播 a, action 非 1/2 不播。
export function castActionCode(skillConfRow) {
  if (!skillConfRow) return "a";
  if (skillConfRow.action === 1) return "a";
  if (skillConfRow.action === 2) return "c";
  return null;
}

export function createActionQueue() {
  return { current: null, until: 0, queue: [] };
}

// 推进队列到 now, 返回当前应播动作码 (无则 null, 渲染层回站立)。
export function advanceActionQueue(q, now) {
  // 受击可被队首的非受击动作提前截断 (旧 updateTime)
  if (q.current === "h" && q.queue.length &&
      q.queue[0].code !== "h") {
    q.current = null;
  }
  while (!q.current || now >= q.until) {
    const next = q.queue.shift();
    if (!next) { q.current = null; break; }
    // 排队超过自身时长: 旧 correct() 吸附, 本层丢弃 (死亡除外)
    if (next.code !== "d" && now - next.enqueuedAt > next.durationMs) {
      q.current = null;
      continue;
    }
    q.current = next.code;
    q.until = now + next.durationMs;
    break;
  }
  return q.current;
}

// 入队一个动作并立即推进 (空闲时当场启动, 受击截断亦当场生效)。
// code/durationMs 为 null 时不入队。返回当前应播动作码。
export function enqueueAction(q, code, now, { durationMs } = {}) {
  if (code == null || durationMs == null) {
    return advanceActionQueue(q, now);
  }
  q.queue.push({ code, enqueuedAt: now, durationMs });
  return advanceActionQueue(q, now);
}
