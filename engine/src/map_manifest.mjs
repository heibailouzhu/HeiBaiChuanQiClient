// 按图自动加载资源清单: 服务器 0/13 下发 mapFile (如 D711), 渲染层据此
// 切到同目录 manifest-<map 小写>.json (tools/make_slice_manifest.mjs 生成,
// 含本地资源路径不入仓)。纯逻辑无 DOM/Pixi 依赖, fetch 可注入便于测试。
//
// 约定与安全:
// - mapFile 只接受 [A-Za-z0-9_-] 单段名 (可带路径前缀/扩展名, 取 basename
//   去扩展名); 含 .. 或其它字符一律拒绝, 防拼 URL 时目录穿越。
// - 清单必须自证: map.name 与请求的 mapFile 大小写不敏感一致、瓦片文件
//   列表非空且含 {行}_{列}.jpg、assetBase/body 字段齐全, 否则不切换。
// - 切换失败 (404/坏 JSON/不一致) 保留当前清单继续渲染, 只报 onError,
//   不让一张没生成清单的图把已在玩的画面打崩。
// - 竞态: 快速切图 A->B 时只认最后一次请求, 迟到的 A 结果丢弃 (stale);
//   同图并发请求合并为一次 fetch, 成功结果进缓存 (切回旧图不再拉)。

const MAP_NAME_RE = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
const TILE_FILE_RE = /^\d+_\d+\.jpg$/;

export function normalizeMapFile(mapFile) {
  if (typeof mapFile !== "string") return null;
  const base = mapFile.trim().split(/[\\/]/).pop() ?? "";
  const name = base.replace(/\.(jpg|json)$/i, "");
  return MAP_NAME_RE.test(name) ? name : null;
}

export function manifestFileForMap(mapFile) {
  const name = normalizeMapFile(mapFile);
  return name ? `manifest-${name.toLowerCase()}.json` : null;
}

export function validateManifest(data, expectedMap) {
  const want = normalizeMapFile(expectedMap);
  if (!want) throw new TypeError(`invalid mapFile: ${expectedMap}`);
  if (!data || typeof data !== "object") throw new TypeError("manifest not an object");
  if (typeof data.assetBase !== "string" || !data.assetBase)
    throw new TypeError("manifest.assetBase missing");
  const map = data.map;
  if (!map || typeof map !== "object") throw new TypeError("manifest.map missing");
  if (normalizeMapFile(map.name)?.toLowerCase() !== want.toLowerCase())
    throw new TypeError(`manifest map ${map.name} != requested ${want}`);
  if (typeof map.tileDir !== "string" || !map.tileDir)
    throw new TypeError("manifest.map.tileDir missing");
  if (!Array.isArray(map.files) || !map.files.some((f) => TILE_FILE_RE.test(f)))
    throw new TypeError("manifest.map.files has no {row}_{col}.jpg tiles");
  const body = data.body;
  if (!body || typeof body.prefix !== "string" || !body.prefix
      || typeof body.json !== "string" || !body.json
      || typeof body.png !== "string" || !body.png)
    throw new TypeError("manifest.body prefix/json/png missing");
  return data;
}

export class MapManifestLoader {
  // fetchImpl(url) -> Response-like {ok,status,json()} 或直接清单对象。
  // baseUrl: 清单所在目录的基准 URL (manifest-<map>.json 相对它解析)。
  // initial: 启动时已加载的清单 (含其 url), 作为当前清单并入缓存。
  constructor({ fetchImpl, baseUrl, initial = null, initialUrl = null,
                onSwitch = null, onError = null } = {}) {
    if (typeof fetchImpl !== "function") throw new TypeError("fetchImpl required");
    this._fetch = fetchImpl;
    this._baseUrl = baseUrl;
    this._onSwitch = onSwitch;
    this._onError = onError;
    this.current = initial;
    this.currentUrl = initialUrl;
    this._cache = new Map(); // 小写图名 -> {manifest, url}
    this._pending = new Map(); // 小写图名 -> Promise<{manifest,url}>
    this._wanting = null; // {key, promise} 最近一次 ensure, 同图并发合并
    this._seq = 0;
    const name = normalizeMapFile(initial?.map?.name);
    if (name) this._cache.set(name.toLowerCase(),
      { manifest: initial, url: initialUrl });
  }

  get currentMap() { return this.current?.map?.name ?? null; }

  async _load(name) {
    const key = name.toLowerCase();
    if (this._cache.has(key)) return this._cache.get(key);
    if (!this._pending.has(key)) {
      const url = new URL(manifestFileForMap(name), this._baseUrl).href;
      const p = (async () => {
        const res = await this._fetch(url);
        let data = res;
        if (res && typeof res.json === "function") {
          if (res.ok === false)
            throw new Error(`manifest ${url} HTTP ${res.status ?? "?"}`);
          data = await res.json();
        }
        validateManifest(data, name);
        const entry = { manifest: data, url };
        this._cache.set(key, entry);
        return entry;
      })();
      this._pending.set(key, p);
      // 失败不留 pending, 下次切回该图可重试 (清单可能刚生成)。
      p.catch(() => {}).finally(() => {
        if (this._pending.get(key) === p) this._pending.delete(key);
      });
    }
    return this._pending.get(key);
  }

  // 切到 mapFile 的清单。返回 {ok, switched, stale?, manifest, url, error?};
  // 失败/过期时 manifest 仍为当前清单, 调用方无需回滚。
  async ensure(mapFile) {
    const name = normalizeMapFile(mapFile);
    if (!name) {
      const error = new TypeError(`invalid mapFile: ${mapFile}`);
      this._onError?.(error, mapFile);
      return { ok: false, switched: false, error,
               manifest: this.current, url: this.currentUrl };
    }
    if (this.currentMap?.toLowerCase() === name.toLowerCase())
      return { ok: true, switched: false,
               manifest: this.current, url: this.currentUrl };
    if (this._wanting?.key === name.toLowerCase())
      return this._wanting.promise; // 同图并发: 共用同一次切换, 不互判过期
    const promise = this._ensure(name);
    this._wanting = { key: name.toLowerCase(), promise };
    promise.finally(() => {
      if (this._wanting?.promise === promise) this._wanting = null;
    });
    return promise;
  }

  async _ensure(name) {
    const seq = ++this._seq;
    try {
      const { manifest, url } = await this._load(name);
      if (seq !== this._seq)
        return { ok: false, switched: false, stale: true,
                 manifest: this.current, url: this.currentUrl };
      this.current = manifest;
      this.currentUrl = url;
      this._onSwitch?.(manifest, url);
      return { ok: true, switched: true, manifest, url };
    } catch (error) {
      if (seq !== this._seq)
        return { ok: false, switched: false, stale: true,
                 manifest: this.current, url: this.currentUrl };
      this._onError?.(error, name);
      return { ok: false, switched: false, error,
               manifest: this.current, url: this.currentUrl };
    }
  }
}
