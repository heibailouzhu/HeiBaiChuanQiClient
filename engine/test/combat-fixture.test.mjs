// 真实战斗字节回归: 2026-12-23 零区战斗抓包 (楼主批准, 只连零区9001,
// 普攻锁定 5/6 + 技能施法 5/2 打石墓一层野猪, 两轮共 18 杀)。
// fixture 已脱敏: 不含账号/token/角色名 (0/3 自己创建未收录)。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../src/codec.mjs";
import { EntityStore, PROP } from "../src/entity.mjs";
import { applyCombat } from "../src/combat.mjs";

const r = JSON.parse(fs.readFileSync(
  new URL("../fixtures/capture-combat-zero-20261223.json", import.meta.url), "utf8"));
const frames = r.frames;

test("战斗 fixture 覆盖种类", () => {
  const kinds = new Set(frames.filter(f => f.dir === "S").map(f => `${f.sys}/${f.msg}`));
  for (const k of ["0/19", "0/20", "0/24", "0/26", "0/35", "0/5", "0/6", "0/67",
                   "4/1", "4/4", "5/2", "5/7"])
    assert.ok(kinds.has(k), `缺 ${k}`);
  const cKinds = new Set(frames.filter(f => f.dir === "C").map(f => `${f.sys}/${f.msg}`));
  assert.deepEqual([...cKinds].sort(), ["1/2", "5/2", "5/6"]);
});

test("全部服务端帧解码恰好读完无残留", () => {
  const store = new EntityStore();
  let checked = 0;
  for (const f of frames.filter(f => f.dir === "S")) {
    const buf = Buffer.from(f.hex, "hex");
    const d = C.decodeServerPacket(buf, buf.readUInt16LE(0));
    assert.deepEqual([d.sys, d.msg], [f.sys, f.msg]);
    const ev = (f.sys === 0 && [5, 6, 67].includes(f.msg))
      ? store.apply(f.sys, f.msg, d.payload)
      : applyCombat(store, f.sys, f.msg, d.payload);
    assert.ok(ev, `${f.sys}/${f.msg} 应有事件`);
    assert.equal(d.payload.remaining, 0, `${f.sys}/${f.msg} 残留 ${d.payload.remaining}`);
    checked++;
  }
  assert.ok(checked > 300);
});

test("伤害/死亡/消失自洽: 5/7 nowHp=0 后跟 0/35, killer 为同一自己 recog", () => {
  const store = new EntityStore();
  const deaths = [], damages = [];
  for (const f of frames.filter(f => f.dir === "S")) {
    const buf = Buffer.from(f.hex, "hex");
    const d = C.decodeServerPacket(buf, buf.readUInt16LE(0));
    const ev = (f.sys === 0 && [5, 6, 67].includes(f.msg))
      ? store.apply(f.sys, f.msg, d.payload)
      : applyCombat(store, f.sys, f.msg, d.payload);
    if (ev?.type === "damage") damages.push(ev);
    if (ev?.type === "death") deaths.push(ev);
  }
  assert.ok(deaths.length >= 15);
  assert.equal(damages.length, deaths.length);
  for (const dm of damages) {
    assert.equal(dm.nowHp, 0); // 一刀秒杀野猪 (108 级打 400 血)
    assert.ok(dm.hp > 1000, "hp 字段为伤害量");
    assert.ok(deaths.some(x => String(x.recog) === String(dm.recog)));
  }
  const killers = new Set(deaths.map(x => String(x.killerRecog)));
  assert.equal(killers.size, 2); // 两轮会话各一个自己 recog
  for (const x of deaths) assert.ok([0, 1].includes(x.flag));
});

test("0/24 动作确认: 接受与拒绝两种形态都在", () => {
  const acks = [];
  for (const f of frames.filter(f => f.dir === "S" && f.sys === 0 && f.msg === 24)) {
    const buf = Buffer.from(f.hex, "hex");
    const d = C.decodeServerPacket(buf, buf.readUInt16LE(0));
    acks.push(applyCombat(new EntityStore(), 0, 24, d.payload));
    assert.equal(d.payload.remaining, 0);
  }
  assert.ok(acks.some(a => a.accepted && a.flag && a.unk === 1)); // 走位确认
  assert.ok(acks.some(a => a.accepted && a.flag && a.unk === 0)); // 锁定确认
  assert.ok(acks.some(a => a.accepted && !a.flag && a.code === 0)); // 施法确认
});

test("自己攻击请求形状: 普攻=5/6 锁定, 施法=5/2, 走位=1/2 当前坐标", () => {
  for (const f of frames.filter(f => f.dir === "C")) {
    const d = C.decodeClientPacket(Buffer.from(f.hex, "hex"));
    assert.deepEqual([d.sys, d.msg], [f.sys, f.msg]);
    if (f.sys === 5 && f.msg === 6) assert.equal(f.len, 17); // salt+pid+sys/msg+recog u64+dir u8
    if (f.sys === 5 && f.msg === 2) assert.equal(f.len, 23); // +skillId i16+recog+x/y+dir
    if (f.sys === 1 && f.msg === 2) assert.equal(f.len, 18); // +x/y/dir i16+timer u32
  }
});
