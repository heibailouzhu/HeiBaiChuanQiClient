// 真实字节回归: 2026-12-22 零区抓包 (楼主批准, 只连零区9001)。
// fixture 已脱敏: token/账号/角色名/行会名等长替换为 'X'(0x58)。
// 运行: node --test client-lab/test/
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as C from "../src/codec.mjs";

const r = JSON.parse(fs.readFileSync(new URL("../fixtures/capture-zero-20261222.json", import.meta.url), "utf8"));
const frames = r.fixtureA;
const salt = r.groups.A.salt;

test("fixture 完整且已脱敏", () => {
  assert.equal(r.stage, "all-done");
  assert.ok(frames.length > 200);
  const allHex = frames.map(f => f.hex).join("");
  assert.ok(allHex.includes(Buffer.from("XXXX").toString("hex")), "fixture 应含脱敏占位 X");
});

test("服务端帧 salt 一致、sys/msg 可解码", () => {
  const sFrames = frames.filter(f => f.dir === "S" && f.sys !== null);
  assert.ok(sFrames.length > 200);
  for (const f of sFrames) {
    const d = C.decodeServerPacket(Buffer.from(f.hex, "hex"), salt);
    assert.deepEqual([d.sys, d.msg], [f.sys, f.msg]);
  }
});

test("255/2 角色列表可解码 (名字已脱敏)", () => {
  const f = frames.find(f => f.dir === "S" && f.sys === 255 && f.msg === 2);
  const d = C.decodeServerPacket(Buffer.from(f.hex, "hex"), salt);
  const rl = C.decodeRoleList(d.payload);
  assert.equal(rl.roles.length, 1);
  assert.ok(/^X+$/.test(rl.roles[0].name));
  // 实测: 角色列表尾部有 6 字节旧客户端未读的尾随字段 (docs/30c),
  // 本层透出 tail 原样记录, 语义未定性
  assert.deepEqual(rl.tail, [0, 2, 1, 0, 1, 0]);
  assert.equal(d.payload.remaining, 0);
});

test("客户端帧 pid/sys/msg 可解码", () => {
  const cFrames = frames.filter(f => f.dir === "C" && f.sys !== null);
  assert.ok(cFrames.length >= 3);
  for (const f of cFrames) {
    const d = C.decodeClientPacket(Buffer.from(f.hex, "hex"));
    assert.deepEqual([d.sys, d.msg], [f.sys, f.msg]);
    assert.equal(d.salt, salt);
  }
});
