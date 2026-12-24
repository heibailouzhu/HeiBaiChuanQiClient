// 配置包加载测试: 合成 zip (真实 config.xml 不入仓,
// 本地另以真实包核对 242 表/1379 物品, 见 README 记录)。
import { test } from "node:test";
import assert from "node:assert/strict";
import { deflateRawSync } from "node:zlib";
import {
  crc32, listZipEntries, extractZipEntry,
  parseConfigPackage, loadConfigPackage,
} from "../src/config_package.mjs";

// 最小 zip 构造器: entries=[{name, data:Uint8Array, method}]
function makeZip(entries, { comment = "" } = {}) {
  const enc = new TextEncoder();
  const parts = [], central = [];
  let offset = 0;
  for (const e of entries) {
    const name = enc.encode(e.name);
    const method = e.method ?? 8;
    const comp = method === 8 ? deflateRawSync(e.data) : e.data;
    const crc = e.crc ?? crc32(e.data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true);
    local.setUint16(4, 20, true);
    local.setUint16(8, method, true);
    local.setUint32(14, crc, true);
    local.setUint32(18, comp.length, true);
    local.setUint32(22, e.data.length, true);
    local.setUint16(26, name.length, true);
    parts.push(new Uint8Array(local.buffer), name, comp);
    const cen = new DataView(new ArrayBuffer(46));
    cen.setUint32(0, 0x02014b50, true);
    cen.setUint16(8, e.flags ?? 0, true);
    cen.setUint16(10, method, true);
    cen.setUint32(16, crc, true);
    cen.setUint32(20, comp.length, true);
    cen.setUint32(24, e.data.length, true);
    cen.setUint16(28, name.length, true);
    cen.setUint32(42, offset, true);
    central.push(new Uint8Array(cen.buffer), name);
    offset += 30 + name.length + comp.length;
  }
  const dirSize = central.reduce((n, p) => n + p.length, 0);
  const commentBytes = enc.encode(comment);
  const eocd = new DataView(new ArrayBuffer(22));
  eocd.setUint32(0, 0x06054b50, true);
  eocd.setUint16(8, entries.length, true);
  eocd.setUint16(10, entries.length, true);
  eocd.setUint32(12, dirSize, true);
  eocd.setUint32(16, offset, true);
  eocd.setUint16(20, commentBytes.length, true);
  const all = [...parts, ...central, new Uint8Array(eocd.buffer), commentBytes];
  const out = new Uint8Array(all.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of all) { out.set(p, o); o += p.length; }
  return out;
}

const enc = new TextEncoder();
const configJson = enc.encode(JSON.stringify({
  StdItems: { 1: { id: 1, name: "木剑", icon: 10000 } },
  SkillConf: { 7: { id: 7, name: "狮子吼" } },
  SkillsLevelConf: { 7: { 1: { id: 7, level: 1, skillName: "skillicon_zs7" } } },
}));

test("deflate zip: 挑 config.json 解包 -> ConfigTables 可查名", async () => {
  const zip = makeZip([
    { name: "readme.txt", data: enc.encode("hi"), method: 0 },
    { name: "cfg/config.json", data: configJson },
  ], { comment: "tableVersion-test" });
  const pkg = await parseConfigPackage(zip);
  assert.equal(pkg.format, "zip");
  assert.equal(pkg.entryName, "cfg/config.json");
  assert.equal(pkg.tableCount, 3);
  assert.deepEqual(pkg.counts,
    { StdItems: 1, SkillConf: 1, SkillsLevelConf: 1,
      TaskDisplayConfig: 0 });
  assert.equal(pkg.tables.itemView(1).name, "木剑");
  assert.equal(pkg.tables.skillView(7, 1).iconName, "skillicon_zs7");
  assert.equal(pkg.uncompressedBytes, configJson.length);
});

test("store 方法 + 无 config.json 时唯一 .json 条目", async () => {
  const zip = makeZip([{ name: "data.json", data: configJson, method: 0 }]);
  const pkg = await parseConfigPackage(zip);
  assert.equal(pkg.entryName, "data.json");
  assert.equal(pkg.tables.itemView(1).name, "木剑");
});

test("裸 JSON 字节直通; 顶层非对象/坏 JSON 报错", async () => {
  const pkg = await parseConfigPackage(configJson);
  assert.equal(pkg.format, "json");
  assert.equal(pkg.entryName, null);
  await assert.rejects(parseConfigPackage(enc.encode("[1,2]")), /顶层不是表对象/);
  await assert.rejects(parseConfigPackage(enc.encode("{bad")), /解析失败/);
});

test("坏包不猜: 无 config.json / 截断 / CRC 不符 / 加密 / 方法不支持", async () => {
  await assert.rejects(
    parseConfigPackage(makeZip([
      { name: "a.json", data: configJson },
      { name: "b.json", data: configJson },
    ])), /无 config\.json/);
  const zip = makeZip([{ name: "config.json", data: configJson }]);
  await assert.rejects(parseConfigPackage(zip.subarray(0, 20)), /EOCD|损坏|越界/);
  await assert.rejects(
    parseConfigPackage(makeZip([
      { name: "config.json", data: configJson, crc: 0xdeadbeef },
    ])), /CRC32 不符/);
  await assert.rejects(
    parseConfigPackage(makeZip([
      { name: "config.json", data: configJson, flags: 0x1 },
    ])), /已加密/);
  const entries = listZipEntries(makeZip([
    { name: "config.json", data: configJson, method: 0 },
  ]));
  entries[0].method = 99;
  await assert.rejects(
    extractZipEntry(makeZip([
      { name: "config.json", data: configJson, method: 0 },
    ]), entries[0]), /压缩方法 99 不支持/);
});

test("解压上限: 声明大小超限直接拒 (zip bomb 防线)", async () => {
  const big = enc.encode(JSON.stringify({ StdItems: { 1: { id: 1, name: "x".repeat(5000) } } }));
  const zip = makeZip([{ name: "config.json", data: big }]);
  await assert.rejects(parseConfigPackage(zip, { maxBytes: 1024 }), /超上限/);
  await assert.rejects(parseConfigPackage(big, { maxBytes: 1024 }), /超上限/);
});

test("loadConfigPackage: fetch 注入, HTTP 错误抛错带状态码", async () => {
  const zip = makeZip([{ name: "config.json", data: configJson }]);
  const ok = await loadConfigPackage("http://x/config.xml", {
    fetchImpl: async () => ({
      ok: true, status: 200,
      arrayBuffer: async () => zip.buffer.slice(
        zip.byteOffset, zip.byteOffset + zip.byteLength),
    }),
  });
  assert.equal(ok.tables.skillView(7).name, "狮子吼");
  await assert.rejects(loadConfigPackage("http://x/config.xml", {
    fetchImpl: async () => ({ ok: false, status: 404 }),
  }), /HTTP 404/);
});
