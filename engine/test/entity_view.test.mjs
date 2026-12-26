// 实体视图层测试: 格/像素换算、方向镜像、资源文件定位、视图差分,
// 以及两份真实抓包 fixture 全程回放 -> 视图状态自洽。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../src/codec.mjs";
import { EntityStore, PROP } from "../src/entity.mjs";
import { applyServerMessage } from "../src/combat.mjs";
import {
  CELL_SIZE, gridToPixel, pixelToGrid, resDirFor, mirrorXFor,
  bodyResourceFor, actionFileFor, layersFor, viewStateFor,
  actionCodeForEvent, eventRecog, diffEntityViews,
  STANDARD_ACTION_TIME_MS, MOVE_TIME_MS, createMoveMotion,
  motionAdvance, motionMoveTo, motionSetXY,
  ackRateFor, actionDurationMs, castActionCode,
  createActionQueue, enqueueAction, advanceActionQueue,
} from "../src/entity_view.mjs";

const load = (name) => JSON.parse(fs.readFileSync(
  new URL(`../fixtures/${name}`, import.meta.url), "utf8"));

function replay(frames, onEvent) {
  const store = new EntityStore();
  for (const f of frames.filter((x) => x.dir === "S" && x.sys != null)) {
    const buf = Buffer.from(f.hex, "hex");
    const d = C.decodeServerPacket(buf, buf.readUInt16LE(0));
    const ev = applyServerMessage(store, d.sys, d.msg, d.payload);
    if (ev && onEvent) onEvent(ev, store);
  }
  return store;
}

test("格/像素: CELL_SIZE=64, grip2Point 中心对位, 往返一致", () => {
  assert.equal(CELL_SIZE, 64);
  assert.deepEqual(gridToPixel(108, 132), { x: 108 * 64 + 32, y: 132 * 64 + 32 });
  assert.deepEqual(gridToGridCheck(108, 132), { gx: 108, gy: 132 });
  function gridToGridCheck(gx, gy) {
    const p = gridToPixel(gx, gy);
    return pixelToGrid(p.x, p.y);
  }
  // D711 瓦片 74x50 (256px) -> 格子 296x200, 出生点 (108,132) 在图内
  assert.equal(74 * 256 / CELL_SIZE, 296);
  assert.equal(50 * 256 / CELL_SIZE, 200);
});

test("方向: 人类 8 向不镜像, 怪物 5-7 借 3-1 并镜像", () => {
  for (let d = 0; d < 8; d++) {
    assert.equal(resDirFor(d, { human: true }), d);
    assert.equal(mirrorXFor(d, { human: true }), 1);
  }
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map((d) => resDirFor(d)),
    [0, 1, 2, 3, 4, 3, 2, 1]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map((d) => mirrorXFor(d)),
    [1, 1, 1, 1, 1, -1, -1, -1]);
  assert.equal(resDirFor(-1), 1); // -1 -> dir7 -> resDir1
  assert.equal(mirrorXFor(9), 1); // 9 -> dir1
});

test("资源定位: 人类 body 三位补零+sex, 怪物 monster{bodyId}, NPC 单文件", () => {
  const mk = (kind, props) => ({ kind, name: "x", recog: 1n, props: new Map(props) });
  const self = mk("self", [[PROP.AP_BODY_ID, 9], [PROP.AP_SEX, 0],
    [PROP.PROP_ACTOR_SOLDIERSOULAPPEARANCE, 9], [PROP.BODY_SUIT, 812]]);
  // suit 812 非 0: 旧客户端改走 bodysuit 每动作一文件
  assert.deepEqual(bodyResourceFor(self),
    { human: true, dir: "res/bodysuit/", base: "body812_0", prefix: "body812_0",
      perAction: true, sex: 0, suit: 812, bodyStr: "body009",
      face: 0, weapon: 0, weaponDisplay: 0, fashionDisplay: 0 });
  const player = mk("player", [[PROP.AP_BODY_ID, 2], [PROP.AP_SEX, 1]]);
  assert.equal(bodyResourceFor(player).base, "body002_1");
  const pig = mk("monster", [[PROP.AP_BODY_ID, 30046]]);
  assert.equal(bodyResourceFor(pig).base, "monster30046");
  const npc = mk("npc", [[PROP.AP_BODY_ID, 1000]]);
  assert.equal(bodyResourceFor(npc).base, "npc1000");

  const pigView = viewStateFor({ ...pig, props: new Map([
    [PROP.AP_BODY_ID, 30046], [PROP.AP_X, 106], [PROP.AP_Y, 138],
    [PROP.AP_DIR, 6], [PROP.AP_HP, 200], [PROP.AP_MAX_HP, 400]]) });
  assert.equal(pigView.resDir, 2);
  assert.equal(pigView.mirrorX, -1);
  assert.equal(pigView.hpRatio, 0.5);
  assert.deepEqual(actionFileFor(pigView, "a"),
    { file: "res/monster/monster30046_2a", action: "monster30046_2a" });

  const selfView = viewStateFor({ ...self, props: new Map([
    ...self.props, [PROP.AP_X, 108], [PROP.AP_Y, 132], [PROP.AP_DIR, 3]]) });
  assert.deepEqual(actionFileFor(selfView, "s"),
    { file: "res/bodysuit/body812_0_3s", action: "body812_0_3s" });
  const npcView = viewStateFor({ ...npc, props: new Map([[PROP.AP_BODY_ID, 1000]]) });
  assert.deepEqual(actionFileFor(npcView, "s"),
    { file: "res/npc/npc1000", action: "npc1000" });
});

test("事件动作码映射", () => {
  assert.equal(actionCodeForEvent({ type: "cast" }), "c");
  assert.equal(actionCodeForEvent({ type: "normal-hit" }), "a");
  assert.equal(actionCodeForEvent({ type: "under-attack" }), "h");
  assert.equal(actionCodeForEvent({ type: "death" }), "d");
  assert.equal(actionCodeForEvent({ type: "walk" }), "w");
  assert.equal(actionCodeForEvent({ type: "run" }), "r");
  assert.equal(actionCodeForEvent({ type: "damage" }), null);
  assert.equal(eventRecog({ recog: 42n }), "42");
  assert.equal(eventRecog({ type: "spawn", entity: { recog: 7n } }), "7");
  assert.equal(eventRecog({ type: "action-ack" }), null);
});

test("进图 fixture 回放: 自己+5 野猪视图落在真实出生格, 资源文件对得上", () => {
  const store = replay(load("capture-zero-20261222.json").fixtureA);
  const { create, next } = diffEntityViews(new Map(), store);
  assert.equal(create.length, 6);
  const self = [...next.values()].find((v) => v.kind === "self");
  assert.deepEqual([self.gx, self.gy, self.dir], [108, 132, 3]);
  assert.deepEqual([self.x, self.y], [108 * 64 + 32, 132 * 64 + 32]);
  assert.equal(self.body.base, "body812_0"); // suit 812 覆盖 bodyId 9
  assert.deepEqual(layersFor(self, "s").map((l) => l.file),
    ["res/bodysuit/body812_0_3s"]); // 套装时武器37/头发1 均不叠
  const pigs = [...next.values()].filter((v) => v.kind === "monster");
  assert.equal(pigs.length, 5);
  assert.deepEqual(pigs.map((v) => [v.name, v.gx, v.gy]).sort(),
    [["红野猪", 102, 140], ["红野猪", 108, 141], ["红野猪", 98, 138],
     ["黑野猪", 106, 138], ["黑野猪", 111, 138]].sort());
  assert.ok(pigs.every((v) => v.hpRatio === 1 && v.code === "s"));
  // 无变化再差分: 不产生 create/update/remove
  const again = diffEntityViews(next, store);
  assert.deepEqual([again.create.length, again.update.length, again.remove.length],
    [0, 0, 0]);
});

test("战斗 fixture 回放: 死亡视图 code=d, 消失进 remove, 差分全程可用", () => {
  const frames = load("capture-combat-zero-20261223.json").frames;
  const store = new EntityStore();
  let prev = new Map();
  let created = 0, removed = 0, sawDeadView = 0;
  for (const f of frames.filter((x) => x.dir === "S")) {
    const buf = Buffer.from(f.hex, "hex");
    const d = C.decodeServerPacket(buf, buf.readUInt16LE(0));
    applyServerMessage(store, d.sys, d.msg, d.payload);
    const diff = diffEntityViews(prev, store);
    created += diff.create.length;
    removed += diff.remove.length;
    sawDeadView += diff.update.filter((v) => v.dead && v.code === "d").length;
    prev = diff.next;
  }
  assert.ok(created >= 48, `出生 ${created}`); // 49 次出生含 1 次同 recog 重发替换
  assert.ok(removed >= 15, `消失 ${removed}`);
  assert.ok(sawDeadView >= 15, `死亡视图 ${sawDeadView}`);
  // 回放结束仍在场的实体视图坐标都在 D711 格子范围内 (296x200)
  for (const v of prev.values()) {
    assert.ok(v.gx >= 0 && v.gx < 296 && v.gy >= 0 && v.gy < 200,
      `${v.name} (${v.gx},${v.gy}) 越界`);
  }
});

test("移动插值: 走1格/跑2格同为750ms线性, 到时吸附终点", () => {
  assert.equal(MOVE_TIME_MS, 750);
  assert.equal(STANDARD_ACTION_TIME_MS.run, 750);
  assert.equal(STANDARD_ACTION_TIME_MS.teleport, 3);
  const start = gridToPixel(10, 10);
  const m = createMoveMotion(start.x, start.y);
  motionMoveTo(m, 11, 10, 1000); // 走 1 格 = 64px / 750ms
  assert.equal(m.moving, true);
  let pos = motionAdvance(m, 1375); // 半程
  assert.deepEqual([pos.x, pos.y, pos.moving], [start.x + 32, start.y, true]);
  pos = motionAdvance(m, 1749);
  assert.equal(pos.moving, true);
  assert.ok(pos.x < start.x + 64);
  pos = motionAdvance(m, 1750); // 到时吸附
  assert.deepEqual([pos.x, pos.y, pos.moving], [start.x + 64, start.y, false]);
  // 跑 2 格同 750ms: 速度翻倍, 半程走完 1 格
  motionMoveTo(m, 13, 10, 2000);
  pos = motionAdvance(m, 2375);
  assert.deepEqual([pos.x, pos.moving], [start.x + 128, true]);
  pos = motionAdvance(m, 2750);
  assert.deepEqual([pos.x, pos.moving], [start.x + 192, false]);
  // 对角走: x/y 同步线性
  motionMoveTo(m, 14, 11, 3000);
  pos = motionAdvance(m, 3375);
  assert.deepEqual([pos.x, pos.y], [start.x + 224, start.y + 32]);
});

test("移动插值: 中途改向从当前渲染位置重算, 吸附清 moving", () => {
  const start = gridToPixel(10, 10);
  const m = createMoveMotion(start.x, start.y);
  motionMoveTo(m, 12, 10, 0); // 跑向 (12,10)
  motionAdvance(m, 375); // 渲染到 (11,10) 中心
  assert.equal(m.x, start.x + 64);
  motionMoveTo(m, 11, 12, 375); // 改向南跑 2 格, 仍 750ms
  let pos = motionAdvance(m, 750);
  assert.deepEqual([pos.x, pos.y, pos.moving],
    [start.x + 64, start.y + 64, true]);
  pos = motionAdvance(m, 1125);
  assert.deepEqual([pos.x, pos.y, pos.moving],
    [start.x + 64, start.y + 128, false]);
  // 传送/纠正吸附: 不插值
  motionMoveTo(m, 20, 20, 2000);
  motionAdvance(m, 2100);
  motionSetXY(m, 50, 60, 2100);
  const p = gridToPixel(50, 60);
  assert.deepEqual([m.x, m.y, m.moving], [p.x, p.y, false]);
  assert.deepEqual(motionAdvance(m, 9999), { x: p.x, y: p.y, moving: false });
  // 原地 moveTo 不 moving; 时间倒退不回退位置
  motionMoveTo(m, 50, 60, 10000);
  assert.equal(m.moving, false);
  motionMoveTo(m, 51, 60, 10000);
  motionAdvance(m, 10375);
  const xBefore = m.x;
  motionAdvance(m, 10100); // dt<0 钳 0
  assert.equal(m.x, xBefore);
});

test("战斗动作时长: 普攻900/攻速, 施法1000, 受击人类750怪物1", () => {
  assert.equal(actionDurationMs("w"), 750);
  assert.equal(actionDurationMs("r"), 750);
  assert.equal(actionDurationMs("a"), 900);
  assert.equal(actionDurationMs("a", { ackRate: 2 }), 450);
  assert.equal(actionDurationMs("a", { ackRate: 0 }), 900);
  assert.equal(actionDurationMs("c"), 1000);
  // skillId==5 旧怪癖: m_dwNextActionTime=100 绝对值, 时长记 0
  assert.equal(actionDurationMs("c", { skillId: 5 }), 0);
  assert.equal(actionDurationMs("h", { human: true }), 750);
  assert.equal(actionDurationMs("h", { human: false }), 1);
  assert.equal(actionDurationMs("x"), null);
  // ACK_RATE raw/10000+1, 0/缺失为 1 (旧 getAckRate)
  const e = { props: new Map([[PROP.ACK_RATE, 5000]]) };
  assert.equal(ackRateFor(e), 1.5);
  assert.equal(ackRateFor({ props: new Map() }), 1);
  assert.equal(ackRateFor({ props: new Map([[PROP.ACK_RATE, 0]]) }), 1);
  // 施法动作码: SkillConf.action 1=a 2=c, 行缺失=a, 其余不播
  assert.equal(castActionCode({ action: 1 }), "a");
  assert.equal(castActionCode({ action: 2 }), "c");
  assert.equal(castActionCode(undefined), "a");
  assert.equal(castActionCode({ action: 0 }), null);
});

test("动作队列: FIFO 排队, 受击被截断, 过期动作丢弃", () => {
  const q = createActionQueue();
  // 普攻 900ms 期间施法排队, 到时才启动
  assert.equal(enqueueAction(q, "a", 0, { durationMs: 900 }), "a");
  assert.equal(enqueueAction(q, "c", 100, { durationMs: 1000 }), "a");
  assert.equal(advanceActionQueue(q, 899), "a");
  assert.equal(advanceActionQueue(q, 900), "c");
  assert.equal(advanceActionQueue(q, 1900), null);
  // 受击当前动作被队首非受击截断; 受击接受击不截断
  assert.equal(enqueueAction(q, "h", 2000, { durationMs: 750 }), "h");
  assert.equal(enqueueAction(q, "h", 2100, { durationMs: 750 }), "h");
  assert.equal(advanceActionQueue(q, 2200), "h");
  // 队首仍是受击时不截断; 第二个受击启动后被队首普攻截断
  assert.equal(enqueueAction(q, "a", 2300, { durationMs: 900 }), "h");
  assert.equal(advanceActionQueue(q, 2750), "h");
  assert.equal(advanceActionQueue(q, 2751), "a");
  // 排队超过自身时长的动作丢弃 (旧 correct 吸附), 死亡除外
  const q2 = createActionQueue();
  enqueueAction(q2, "c", 0, { durationMs: 1000 });
  enqueueAction(q2, "w", 0, { durationMs: 750 });
  enqueueAction(q2, "r", 900, { durationMs: 750 });
  assert.equal(advanceActionQueue(q2, 1000), "r"); // w 已过期跳过
  assert.equal(enqueueAction(q2, null, 1100, {}), "r");
});

test("人物多层: 无套装五层按 FRAME_ODER[dir] 显示序 (dir4 bodyeff 在最下)", () => {
  const view = viewStateFor({ kind: "player", name: "x", recog: 2n,
    props: new Map([[PROP.AP_BODY_ID, 2], [PROP.AP_SEX, 1],
      [PROP.AP_DIR, 4], [PROP.AP_FACE_ID, 3], [PROP.AP_WEAPON, 37],
      [PROP.ACTOR_WEAPON_DISPLAY, 47], [PROP.ACTOR_FASHION_DISPLAY, 21]]) });
  // dir4 旧 FRAME_ODER: BODYEFF,WEAPON,WEAPONEFF,BODY,HAIR
  assert.deepEqual(layersFor(view, "a").map((l) => [l.z, l.order, l.file, l.action]), [
    [0, 10, "res/bodyeff/bodyeff_21_1", "bodyeff_21_1_4a"],
    [1, 2, "res/weapon/weapon037_1", "weapon037_1_4a"],
    [2, 11, "res/weaponeff/weaponeff047_1", "weaponeff047_1_4a"],
    [3, 1, "res/body/body002_1", "body002_1_4a"],
    [4, 9, "res/hair/hair003_1", "hair003_1_4a"],
  ]);
  assert.equal(layersFor(view, "a")[2].blend, "add");
  // 同一人物转方向只变叠放序: dir0 武器在身后, dir1 身体在最下
  const kindsAt = (dir) => layersFor(viewStateFor({ kind: "player",
    name: "x", recog: 2n, props: new Map([[PROP.AP_BODY_ID, 2],
      [PROP.AP_SEX, 1], [PROP.AP_DIR, dir], [PROP.AP_FACE_ID, 3],
      [PROP.AP_WEAPON, 37], [PROP.ACTOR_WEAPON_DISPLAY, 47],
      [PROP.ACTOR_FASHION_DISPLAY, 21]]) }), "s").map((l) => l.kind);
  assert.deepEqual(kindsAt(0),
    ["weapon", "weaponeff", "body", "hair", "bodyeff"]);
  assert.deepEqual(kindsAt(1),
    ["body", "hair", "weapon", "weaponeff", "bodyeff"]);
  assert.deepEqual(kindsAt(3),
    ["bodyeff", "body", "hair", "weapon", "weaponeff"]);
  // fashionDisplay=20 的 bodyeff 恒移除; body020 叠 special 单动作层
  const v20 = viewStateFor({ kind: "player", name: "x", recog: 3n,
    props: new Map([[PROP.AP_BODY_ID, 20], [PROP.AP_SEX, 0],
      [PROP.AP_DIR, 0], [PROP.ACTOR_FASHION_DISPLAY, 20]]) });
  assert.deepEqual(layersFor(v20, "s").map((l) => l.kind), ["body", "special"]);
  assert.equal(layersFor(v20, "s")[1].file, "res/body/bodyeff_20_3");
  // 怪物只有 body 层
  const pig = viewStateFor({ kind: "monster", name: "p", recog: 4n,
    props: new Map([[PROP.AP_BODY_ID, 30046], [PROP.AP_DIR, 6]]) });
  assert.deepEqual(layersFor(pig, "w").map((l) => l.file),
    ["res/monster/monster30046_2w"]);
});
