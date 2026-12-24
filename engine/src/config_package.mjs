// 配置包加载层 (离线/浏览器, 不连游戏服务器): 前端 config.xml 实为
// zip 包, 内含单个 config.json (deflate, 实测 532KB -> 5.9MB,
// 242 表, docs/06)。本层在浏览器/Node 共用同一代码解 zip ->
// JSON -> ConfigTables, 供 HUD 技能名与背包面板消费; 配置本体
// 不入仓 (公开仓), 调用方给 URL (切片页默认 assetBase 下
// resource_Publish/cfg/config.xml, ?config= 可覆盖)。
//
// 只做内存提取, 不落盘: 条目名只用于挑选 config.json, 不拼路径。
// 支持 store(0)/deflate(8, DecompressionStream deflate-raw);
// 加密条目与 zip64 直接报错 (真实包均无)。解压有字节上限防
// zip bomb, 且校验 central directory 声明的 CRC32 与解压大小。
import { ConfigTables } from "./config_tables.mjs";

export const MAX_CONFIG_BYTES = 64 * 1024 * 1024; // 解压后上限
export const MAX_ZIP_ENTRIES = 1024;

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(bytes) {
  let c = 0xffffffff;
  for (const b of bytes) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const u16 = (v, o) => v.getUint16(o, true);
const u32 = (v, o) => v.getUint32(o, true);

// 解析 central directory -> 条目清单。不解压, 只读目录;
// 找不到 EOCD / 目录越界 / 条目过多都抛错 (坏包不猜)。
export function listZipEntries(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // EOCD 在文件尾, 注释最长 64KiB, 从尾向前找签名 0x06054b50。
  let eocd = -1;
  const floor = Math.max(0, bytes.length - 22 - 0xffff);
  for (let i = bytes.length - 22; i >= floor; i--) {
    if (u32(v, i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("zip: 找不到 EOCD, 不是完整 zip 包");
  const count = u16(v, eocd + 10);
  const dirSize = u32(v, eocd + 12);
  const dirOffset = u32(v, eocd + 16);
  if (count > MAX_ZIP_ENTRIES) throw new Error(`zip: 条目数 ${count} 超上限`);
  if (dirOffset + dirSize > bytes.length) throw new Error("zip: central directory 越界");
  const dec = new TextDecoder();
  const entries = [];
  let o = dirOffset;
  for (let i = 0; i < count; i++) {
    if (o + 46 > bytes.length || u32(v, o) !== 0x02014b50) {
      throw new Error("zip: central directory 条目损坏");
    }
    const nameLen = u16(v, o + 28);
    const extraLen = u16(v, o + 30);
    const commentLen = u16(v, o + 32);
    entries.push({
      name: dec.decode(bytes.subarray(o + 46, o + 46 + nameLen)),
      flags: u16(v, o + 8),
      method: u16(v, o + 10),
      crc: u32(v, o + 16),
      compressedSize: u32(v, o + 20),
      uncompressedSize: u32(v, o + 24),
      localHeaderOffset: u32(v, o + 42),
    });
    o += 46 + nameLen + extraLen + commentLen;
  }
  return entries;
}

async function inflateRaw(data, maxBytes) {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("当前环境无 DecompressionStream, 无法解 deflate");
  }
  const stream = new Blob([data]).stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
  const reader = stream.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error(`zip: 解压超过上限 ${maxBytes} 字节`);
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.length; }
  return out;
}

// 提取单个条目字节 (内存)。local header 的 name/extra 长度与
// central directory 可能不同, 数据偏移必须按 local header 算。
export async function extractZipEntry(bytes, entry,
                                      { maxBytes = MAX_CONFIG_BYTES } = {}) {
  if (entry.flags & 0x1) throw new Error(`zip: 条目 ${entry.name} 已加密, 不支持`);
  if (entry.compressedSize === 0xffffffff
      || entry.uncompressedSize === 0xffffffff
      || entry.localHeaderOffset === 0xffffffff) {
    throw new Error("zip: zip64 不支持 (真实 config 包非 zip64)");
  }
  if (entry.uncompressedSize > maxBytes) {
    throw new Error(`zip: ${entry.name} 解压后 ${entry.uncompressedSize} 超上限 ${maxBytes}`);
  }
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const o = entry.localHeaderOffset;
  if (o + 30 > bytes.length || u32(v, o) !== 0x04034b50) {
    throw new Error(`zip: ${entry.name} local header 损坏`);
  }
  const dataStart = o + 30 + u16(v, o + 26) + u16(v, o + 28);
  const dataEnd = dataStart + entry.compressedSize;
  if (dataEnd > bytes.length) throw new Error(`zip: ${entry.name} 数据越界`);
  const data = bytes.subarray(dataStart, dataEnd);
  let out;
  if (entry.method === 0) out = new Uint8Array(data);
  else if (entry.method === 8) out = await inflateRaw(data, maxBytes);
  else throw new Error(`zip: ${entry.name} 压缩方法 ${entry.method} 不支持`);
  if (out.length !== entry.uncompressedSize) {
    throw new Error(`zip: ${entry.name} 解压大小 ${out.length} != 声明 ${entry.uncompressedSize}`);
  }
  if (crc32(out) !== entry.crc) throw new Error(`zip: ${entry.name} CRC32 不符, 包已损坏`);
  return out;
}

const basename = (name) => name.split("/").pop();

// 字节 -> { raw, tables, format, entryName, tableCount, counts,
//           compressedBytes, uncompressedBytes }
// 接受 zip 包 (挑 basename=config.json, 无则唯一 .json 条目)
// 或裸 JSON 字节 (本地调试直接给 config.json)。
export async function parseConfigPackage(bytes,
                                           { maxBytes = MAX_CONFIG_BYTES } = {}) {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let jsonBytes, format, entryName = null;
  if (buf[0] === 0x50 && buf[1] === 0x4b) { // "PK"
    format = "zip";
    const entries = listZipEntries(buf)
      .filter((e) => !e.name.endsWith("/"));
    const entry = entries.find((e) => basename(e.name) === "config.json")
      ?? (entries.filter((e) => e.name.endsWith(".json")).length === 1
        ? entries.find((e) => e.name.endsWith(".json")) : null);
    if (!entry) {
      throw new Error("zip: 包内无 config.json (条目: "
        + entries.slice(0, 8).map((e) => e.name).join(", ") + ")");
    }
    entryName = entry.name;
    jsonBytes = await extractZipEntry(buf, entry, { maxBytes });
  } else {
    format = "json";
    if (buf.length > maxBytes) throw new Error(`config.json 超上限 ${maxBytes}`);
    jsonBytes = buf;
  }
  let raw;
  try {
    raw = JSON.parse(new TextDecoder().decode(jsonBytes));
  } catch (e) {
    throw new Error(`config.json 解析失败: ${e.message}`);
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("config.json 顶层不是表对象");
  }
  const countOf = (t) => (raw[t] && typeof raw[t] === "object"
    ? Object.keys(raw[t]).length : 0);
  return {
    raw,
    tables: new ConfigTables(raw),
    format,
    entryName,
    tableCount: Object.keys(raw).length,
    counts: {
      StdItems: countOf("StdItems"),
      SkillConf: countOf("SkillConf"),
      SkillsLevelConf: countOf("SkillsLevelConf"),
      TaskDisplayConfig: countOf("TaskDisplayConfig"),
    },
    compressedBytes: buf.length,
    uncompressedBytes: jsonBytes.length,
  };
}

// URL -> 配置包。fetchImpl 可注入 (测试/切片页共用);
// HTTP 非 2xx 直接抛错, 调用方决定降级 (切片页不崩、HUD 占位名)。
export async function loadConfigPackage(url, { fetchImpl = fetch, ...opts } = {}) {
  const res = await fetchImpl(url);
  if (!res.ok) throw new Error(`配置包下载失败 HTTP ${res.status}: ${url}`);
  return parseConfigPackage(new Uint8Array(await res.arrayBuffer()), opts);
}
