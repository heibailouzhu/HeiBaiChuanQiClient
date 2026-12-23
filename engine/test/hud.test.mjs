// HUD 视图层测试: 合成实体 + 零区 fixture 真实回放 (脱敏)。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../src/codec.mjs";
import { PROP, EntityStore } from "../src/entity.mjs";
import { applyServerMessage } from "../src/combat.mjs";
import {
  barFor, expBarFor, mergeSkills, skillSlotsFor, hudStateFor,
} from "../src/hud.mjs";

const mkSelf = (props = {}) => ({
  kind: "self", recog: 1n, name: "测试侠客",
  props: new Map(Object.entries(props).map(([k, v]) => [PROP[k], v])),
});

test("barFor: ratio 夹取, 上限缺失/为0 时 null, 原值透出", () => {
  assert.deepEqual(barFor(50, 100), { cur: 50, max: 100, ratio: 0.5, text: "50/100" });
  assert.equal(barFor(150, 100).ratio, 1);
  assert.equal(barFor(-5, 100).ratio, 0);
  assert.equal(barFor(50, 0).ratio, null);
  assert.equal(barFor(50, undefined).text, "50");
  assert.deepEqual(barFor(undefined, undefined),
    { cur: null, max: null, ratio: null, text: "" });
});

test("expBarFor: L/H 64 位合并, 大数不丢精度", () => {
  const props = new Map([
    [PROP.AP_EXP_L, 0], [PROP.AP_EXP_H, 1], // 2^32
    [PROP.AP_MAX_EXP_L, 0], [PROP.AP_MAX_EXP_H, 2], // 2^33
  ]);
  const exp = expBarFor(props);
  assert.equal(exp.cur, "4294967296");
  assert.equal(exp.max, "8589934592");
  assert.equal(exp.ratio, 0.5);
  assert.equal(expBarFor(new Map()).cur, null);
  assert.equal(expBarFor(new Map([[PROP.AP_EXP_L, 7]])).text, "7");
});

test("mergeSkills+skillSlotsFor: 5/2 更新覆盖/追加, 空格补齐, CD/禁用判 ready", () => {
  const list = [
    { skillId: 11, level: 1, resumeTickDelta: 0, isOpen: true, isDisable: false },
    { skillId: 12, level: 2, resumeTickDelta: 3000, isOpen: true, isDisable: false },
    { skillId: 0, level: 0, resumeTickDelta: 0, isOpen: true, isDisable: false },
  ];
  const updates = new Map([
    [11, { skillId: 11, level: 3, resumeTickDelta: 0, isOpen: true, isDisable: true }],
    [13, { skillId: 13, level: 1, resumeTickDelta: 0, isOpen: false, isDisable: false }],
  ]);
  const slots = skillSlotsFor(mergeSkills(list, updates));
  assert.equal(slots.length, 6);
  assert.deepEqual(slots.map((s) => s.skillId), [11, 12, 13, null, null, null]);
  assert.equal(slots[0].level, 3); // 更新覆盖
  assert.equal(slots[0].ready, false); // 已禁用
  assert.equal(slots[1].cdMs, 3000);
  assert.equal(slots[1].ready, false); // CD 中
  assert.equal(slots[2].ready, false); // 未开启
  assert.equal(slots[3].empty, true);
  assert.equal(slots[3].key, "4");
});

test("hudStateFor: 无 self 不可见但字段齐全; 有 self 出血蓝/等级/货币/目标", () => {
  const empty = hudStateFor();
  assert.equal(empty.visible, false);
  assert.equal(empty.skillSlots.length, 6);
  assert.equal(empty.target, null);

  const self = mkSelf({
    AP_LEVEL: 80, AP_JOB: 1, AP_ACTOR_CIRCLE: 2,
    AP_HP: 900, AP_MAX_HP: 1000, AP_MP: 100, AP_MAX_MP: 400,
    AP_EXP_L: 250, AP_EXP_H: 0, AP_MAX_EXP_L: 1000, AP_MAX_EXP_H: 0,
    AP_BIND_COIN: 5, AP_NOT_BIND_COIN: 6,
    AP_BIND_YUANBAO: 7, AP_NOT_BIND_YUANBAO: 8, AP_BAG_GRID_COUNT: 60,
  });
  const target = { kind: "monster", recog: 99n, name: "白野猪", dead: false,
    props: new Map([[PROP.AP_LEVEL, 30], [PROP.AP_HP, 40], [PROP.AP_MAX_HP, 80]]) };
  const hud = hudStateFor({ self, target,
    skills: [{ skillId: 11, level: 1, resumeTickDelta: 0, isOpen: true, isDisable: false }] });
  assert.equal(hud.visible, true);
  assert.equal(hud.name, "测试侠客");
  assert.deepEqual([hud.level, hud.job, hud.circle], [80, 1, 2]);
  assert.equal(hud.hp.ratio, 0.9);
  assert.equal(hud.mp.ratio, 0.25);
  assert.equal(hud.exp.ratio, 0.25);
  assert.deepEqual(hud.currencies,
    { bindCoin: 5, coin: 6, bindYuanbao: 7, yuanbao: 8 });
  assert.equal(hud.bagGridCount, 60);
  assert.equal(hud.skillSlots[0].ready, true);
  assert.equal(hud.target.name, "白野猪");
  assert.equal(hud.target.hp.ratio, 0.5);
});

test("零区 fixture 回放: HUD 从真实下发折叠出自己状态与技能栏", () => {
  const r = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-zero-20261222.json", import.meta.url), "utf8"));
  const store = new EntityStore();
  let skills = [];
  for (const f of r.fixtureA) {
    if (f.dir !== "S" || f.sys === null) continue;
    const d = C.decodeServerPacket(Buffer.from(f.hex, "hex"), r.groups.A.salt);
    if (d.sys === 5 && d.msg === 1) { skills = C.decodeSkillList(d.payload); continue; }
    try { applyServerMessage(store, d.sys, d.msg, d.payload); } catch { /* 未解码消息跳过 */ }
  }
  const hud = hudStateFor({ self: store.self, skills });
  assert.equal(hud.visible, true);
  assert.ok(hud.level > 0, `level=${hud.level}`);
  assert.ok(hud.hp.max > 0 && hud.hp.ratio >= 0 && hud.hp.ratio <= 1);
  assert.ok(hud.exp.cur !== null);
  assert.equal(hud.skillSlots.length, 6);
  // 技能栏入格数与下发技能数一致 (上限 6)
  assert.equal(hud.skillSlots.filter((s) => !s.empty).length,
    Math.min(6, skills.filter((s) => s.skillId).length));
});
