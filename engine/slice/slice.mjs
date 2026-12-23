// 垂直切片:单图(D001)+单角色(body000_0)PixiJS 渲染页。
// 验证三件事:瓦片视口流式加载帧率、anchor 注册点对位、动作时钟播放。
// 资源不入仓:先跑 tools/make_slice_manifest.mjs 生成 manifest.json
// (默认同目录,可 ?manifest= 指定),assetBase 指向本地真实资源。
// 操作:WASD/方向键移动(跑,Shift 走),1-6 播 a/c/h/d/s/s1,空格开关 300 分身压测。
import { Application, Assets, Container, Sprite, Spritesheet } from "pixi.js";
import { egretToPixiSpritesheet, parseMapTiles, visibleTiles } from "../src/assets.mjs";
import {
  dirFromVector, pickAction, frameAt, cameraFor, tileWindowDiff,
} from "../src/scene.mjs";

const hud = document.getElementById("hud");
const params = new URLSearchParams(location.search);
const manifestUrl = new URL(params.get("manifest") || "./manifest.json", location.href);
const manifest = await (await fetch(manifestUrl)).json();
const assetUrl = (rel) => new URL(manifest.assetBase + rel, manifestUrl).href;

const grid = parseMapTiles(manifest.map.files);
const mcJson = await (await fetch(assetUrl(manifest.body.json))).json();
const sheetData = egretToPixiSpritesheet(mcJson, { image: assetUrl(manifest.body.png) });

const app = new Application();
await app.init({ resizeTo: window, background: "#1a1a1a", antialias: true });
document.body.appendChild(app.canvas);

const baseTexture = await Assets.load(assetUrl(manifest.body.png));
const sheet = new Spritesheet(baseTexture, sheetData);
await sheet.parse();
const actionNames = new Set(Object.keys(sheetData.animations));
const prefix = manifest.body.prefix;

const world = new Container();
const tileLayer = new Container();
const entityLayer = new Container();
entityLayer.sortableChildren = true;
world.addChild(tileLayer, entityLayer);
app.stage.addChild(world);

function makeEntity(x, y) {
  const sprite = new Sprite();
  sprite.position.set(x, y);
  entityLayer.addChild(sprite);
  return { sprite, x, y, dir: 0, code: "s", action: null, actionStart: 0, frame: -1 };
}

const hero = makeEntity(grid.widthPx / 2, grid.heightPx / 2);
let clones = [];
function setClones(on) {
  for (const c of clones) c.sprite.destroy();
  clones = [];
  if (!on) return;
  // 确定性伪随机散布在主角周围 1600x1000 内,压测同屏实体数
  let seed = 42;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 300; i++) {
    const c = makeEntity(
      hero.x + (rnd() - 0.5) * 1600, hero.y + (rnd() - 0.5) * 1000,
    );
    c.dir = i % 8;
    c.code = ["s", "w", "r", "a"][i % 4];
    playAction(c, c.code, -rnd() * 1000);
    clones.push(c);
  }
}

function playAction(e, code, now, { restart = false } = {}) {
  const action = pickAction(actionNames, prefix, e.dir, code);
  if (action && (restart || action !== e.action)) {
    e.action = action;
    e.actionStart = now;
    e.frame = -1;
  }
  e.code = code;
}

const LOOP_CODES = new Set(["s", "s1", "w", "r"]);
function stepEntity(e, now) {
  const frames = sheetData.animations[e.action] || [];
  const { index, done } = frameAt(
    now - e.actionStart, sheetData.meta.frameRates[e.action],
    frames.length, { loop: LOOP_CODES.has(e.code) },
  );
  if (index >= 0 && index !== e.frame) {
    e.frame = index;
    const name = frames[index];
    e.sprite.texture = sheet.textures[name];
    const anchor = sheetData.frames[name].anchor;
    e.sprite.anchor.set(anchor.x, anchor.y); // 注册点(脚下)对位
  }
  e.sprite.position.set(e.x, e.y);
  e.sprite.zIndex = e.y;
  return done;
}

// 瓦片流式:视口外扩一圈预载,窗口外卸载
const loadedTiles = new Map();
let tilesLoading = 0;
async function syncTiles(cam) {
  const view = {
    x: cam.x - grid.tileSize, y: cam.y - grid.tileSize,
    w: app.screen.width + grid.tileSize * 2,
    h: app.screen.height + grid.tileSize * 2,
  };
  const wanted = visibleTiles(grid, view);
  const { load, unload } = tileWindowDiff(new Set(loadedTiles.keys()), wanted);
  for (const key of unload) {
    const s = loadedTiles.get(key);
    loadedTiles.delete(key);
    s?.destroy();
    Assets.unload(s?.__url).catch(() => {});
  }
  for (const t of load) {
    const key = `${t.row}_${t.col}`;
    const placeholder = new Sprite();
    placeholder.position.set(t.x, t.y);
    placeholder.__url = assetUrl(manifest.map.tileDir + t.file);
    loadedTiles.set(key, placeholder);
    tileLayer.addChild(placeholder);
    tilesLoading++;
    Assets.load(placeholder.__url).then((tex) => {
      tilesLoading--;
      if (loadedTiles.get(key) === placeholder) placeholder.texture = tex;
    }).catch(() => { tilesLoading--; });
  }
}

const keys = new Set();
let oneShotUntil = 0;
addEventListener("keydown", (ev) => {
  keys.add(ev.key.toLowerCase());
  const codes = { 1: "a", 2: "c", 3: "h", 4: "d", 5: "s", 6: "s1" };
  if (codes[ev.key]) {
    playAction(hero, codes[ev.key], performance.now(), { restart: true });
    oneShotUntil = performance.now() + 4000; // 单次动作播完由 step 回站立,这里给上限
  }
  if (ev.key === " ") { ev.preventDefault(); setClones(clones.length === 0); }
});
addEventListener("keyup", (ev) => keys.delete(ev.key.toLowerCase()));
if (params.get("clones") === "300") setClones(true);

let fpsAvg = 0;
let hudAt = 0;
app.ticker.add((ticker) => {
  const now = performance.now();
  const dt = Math.min(ticker.deltaMS, 100) / 1000;
  fpsAvg = fpsAvg ? fpsAvg * 0.95 + ticker.FPS * 0.05 : ticker.FPS;

  let vx = (keys.has("d") || keys.has("arrowright") ? 1 : 0)
    - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
  let vy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0)
    - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  // 注:字母 a/s/w/d 与动作码无关,仅移动;动作码走数字键
  if (vx || vy) {
    const len = Math.hypot(vx, vy);
    const walk = keys.has("shift");
    const speed = walk ? 140 : 320;
    hero.x = Math.min(Math.max(hero.x + (vx / len) * speed * dt, 0), grid.widthPx);
    hero.y = Math.min(Math.max(hero.y + (vy / len) * speed * dt, 0), grid.heightPx);
    hero.dir = dirFromVector(vx, vy);
    playAction(hero, walk ? "w" : "r", now);
    oneShotUntil = 0;
  } else if (!oneShotUntil || now > oneShotUntil) {
    if (!LOOP_CODES.has(hero.code) || hero.code === "w" || hero.code === "r") {
      playAction(hero, "s", now);
    }
    oneShotUntil = 0;
  }

  if (stepEntity(hero, now) && !LOOP_CODES.has(hero.code)) {
    playAction(hero, "s", now);
    oneShotUntil = 0;
  }
  for (const c of clones) stepEntity(c, now);

  const cam = cameraFor(hero, { w: app.screen.width, h: app.screen.height },
    { w: grid.widthPx, h: grid.heightPx });
  world.position.set(-cam.x, -cam.y);
  syncTiles(cam);

  if (now - hudAt > 250) {
    hudAt = now;
    hud.textContent =
      `FPS ${fpsAvg.toFixed(1)}  瓦片 ${loadedTiles.size}(加载中 ${tilesLoading})  实体 ${1 + clones.length}\n`
      + `地图 ${manifest.map.name} ${grid.cols}x${grid.rows}  位置 ${hero.x.toFixed(0)},${hero.y.toFixed(0)}\n`
      + `方向 ${hero.dir}  动作 ${hero.action}  帧 ${hero.frame}\n`
      + `WASD 移动(Shift 走)  1-6 动作 a/c/h/d/s/s1  空格 300 分身`;
  }
  window.__slice = {
    fps: fpsAvg, tiles: loadedTiles.size, tilesLoading,
    entities: 1 + clones.length, action: hero.action, frame: hero.frame,
    dir: hero.dir, x: hero.x, y: hero.y,
    map: manifest.map.name, cols: grid.cols, rows: grid.rows,
    actions: actionNames.size, backend: app.renderer.name,
  };
});
playAction(hero, "s", performance.now());
