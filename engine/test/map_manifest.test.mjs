// 按图自动加载清单测试: 假 fetch, 不连服务器、不读真实资源。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  normalizeMapFile, manifestFileForMap, validateManifest, MapManifestLoader,
} from "../src/map_manifest.mjs";

const mkManifest = (name) => ({
  assetBase: "../assets/",
  map: { name, tileDir: `map/${name}/image/`, files: ["0_0.jpg", "0_1.jpg"] },
  body: { prefix: "body000_0", json: "res/body/body000_0.json",
          png: "res/body/body000_0.png" },
});
const okRes = (data) => ({ ok: true, status: 200, json: async () => data });

test("normalizeMapFile: 取 basename 去扩展名, 穿越/非法拒绝", () => {
  assert.equal(normalizeMapFile("D711"), "D711");
  assert.equal(normalizeMapFile(" map/D711.jpg "), "D711");
  assert.equal(normalizeMapFile("D001.json"), "D001");
  assert.equal(normalizeMapFile("../secret"), "secret"); // basename 后仍是单段名
  assert.equal(normalizeMapFile(".."), null);
  assert.equal(normalizeMapFile(""), null);
  assert.equal(normalizeMapFile(null), null);
  assert.equal(normalizeMapFile("图 D711"), null);
  assert.equal(manifestFileForMap("D711"), "manifest-d711.json");
  assert.equal(manifestFileForMap(".."), null);
});

test("validateManifest: 图名不一致/无瓦片/缺字段拒绝", () => {
  assert.equal(validateManifest(mkManifest("D711"), "d711").map.name, "D711");
  assert.throws(() => validateManifest(mkManifest("D001"), "D711"), /!= requested/);
  const noTiles = mkManifest("D711"); noTiles.map.files = ["small.jpg"];
  assert.throws(() => validateManifest(noTiles, "D711"), /no \{row\}/);
  const noBody = mkManifest("D711"); delete noBody.body;
  assert.throws(() => validateManifest(noBody, "D711"), /body/);
  assert.throws(() => validateManifest(null, "D711"), /not an object/);
});

test("ensure: 切图加载并 onSwitch, 同图不重拉, 切回走缓存", async () => {
  const fetched = [];
  const switched = [];
  const loader = new MapManifestLoader({
    baseUrl: "http://local/engine/slice/",
    initial: mkManifest("D001"),
    initialUrl: "http://local/engine/slice/manifest.json",
    fetchImpl: async (url) => {
      fetched.push(url);
      return okRes(mkManifest(url.includes("d711") ? "D711" : "D002"));
    },
    onSwitch: (m) => switched.push(m.map.name),
  });
  const r1 = await loader.ensure("D711");
  assert.equal(r1.ok, true); assert.equal(r1.switched, true);
  assert.equal(loader.currentMap, "D711");
  assert.deepEqual(fetched, ["http://local/engine/slice/manifest-d711.json"]);
  const r2 = await loader.ensure("d711");
  assert.equal(r2.switched, false); assert.equal(fetched.length, 1);
  const r3 = await loader.ensure("D001"); // 初始清单已入缓存
  assert.equal(r3.switched, true); assert.equal(fetched.length, 1);
  assert.deepEqual(switched, ["D711", "D001"]);
});

test("ensure: 404/坏清单保留当前图并报 onError, 可重试", async () => {
  let fail = true;
  const errors = [];
  const loader = new MapManifestLoader({
    baseUrl: "http://local/slice/",
    initial: mkManifest("D001"),
    fetchImpl: async () => fail
      ? { ok: false, status: 404, json: async () => ({}) }
      : okRes(mkManifest("D999")),
    onError: (e, map) => errors.push(`${map}:${e.message}`),
  });
  const r1 = await loader.ensure("D999");
  assert.equal(r1.ok, false); assert.equal(loader.currentMap, "D001");
  assert.match(errors[0], /D999:.*404/);
  fail = false; // 清单生成后切回可重试, 失败不缓存
  const r2 = await loader.ensure("D999");
  assert.equal(r2.ok, true); assert.equal(loader.currentMap, "D999");
  const r3 = await loader.ensure("..");
  assert.equal(r3.ok, false); assert.equal(loader.currentMap, "D999");
});

test("ensure: 快速切图只认最后一次, 迟到结果丢弃; 并发同图合并 fetch", async () => {
  const resolvers = new Map();
  let fetches = 0;
  const loader = new MapManifestLoader({
    baseUrl: "http://local/slice/",
    initial: mkManifest("D001"),
    fetchImpl: (url) => {
      fetches++;
      return new Promise((resolve) => resolvers.set(url, resolve));
    },
  });
  const pA = loader.ensure("D100");
  const pB = loader.ensure("D200");
  const pB2 = loader.ensure("D200"); // 并发同图: 不再发 fetch
  assert.equal(fetches, 2);
  resolvers.get("http://local/slice/manifest-d200.json")(okRes(mkManifest("D200")));
  assert.equal((await pB).switched, true);
  assert.equal((await pB2).ok, true);
  resolvers.get("http://local/slice/manifest-d100.json")(okRes(mkManifest("D100")));
  const rA = await pA;
  assert.equal(rA.stale, true);
  assert.equal(loader.currentMap, "D200"); // 迟到的 D100 不覆盖
});
