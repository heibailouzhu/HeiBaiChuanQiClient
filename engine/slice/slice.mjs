// 垂直切片:单图(D001)+单角色(body000_0)PixiJS 渲染页。
// 验证三件事:瓦片视口流式加载帧率、anchor 注册点对位、动作时钟播放。
// 资源不入仓:先跑 tools/make_slice_manifest.mjs 生成 manifest.json
// (默认同目录,可 ?manifest= 指定),assetBase 指向本地真实资源。
// 操作:WASD/方向键移动(跑,Shift 走),1-6 播 a/c/h/d/s/s1,空格开关 300 分身压测。
// 回放模式:?replay=zero|combat[&speed=帧/秒,默认20] 把脱敏抓包 fixture
// 经 EntityStore+applyServerMessage 折叠后按真实出生格渲染(石墓一层 D711,
// 须先用 make_slice_manifest 生成 D711 清单并 ?manifest= 指定)。
import { Application, Assets, Container, Graphics, Sprite, Spritesheet, Text } from "pixi.js";
import { egretToPixiSpritesheet, parseMapTiles, visibleTiles } from "../src/assets.mjs";
import {
  dirFromVector, pickAction, frameAt, cameraFor, tileWindowDiff,
} from "../src/scene.mjs";
import { decodeServerPacket } from "../src/codec.mjs";
import { EntityStore } from "../src/entity.mjs";
import { applyServerMessage } from "../src/combat.mjs";
import {
  actionFileFor, actionCodeForEvent, eventRecog, diffEntityViews,
} from "../src/entity_view.mjs";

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
    // 不 Assets.unload: 相机快速移动时与在途加载竞态会让纹理 source 变
    // null 崩渲染 (alphaMode); 瓦片留缓存, 回访直接命中。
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

// ---- 回放模式: fixture 帧 -> EntityStore -> 视图精灵 ----
const replayName = params.get("replay");
const replay = replayName ? {
  name: replayName,
  speed: Number(params.get("speed") || 20),
  frames: [], index: 0, acc: 0, done: false,
  store: new EntityStore(), prevViews: new Map(), views: new Map(),
  sheets: new Map(), // file -> Promise<{sheet, sheetData}|null>
} : null;
if (replay) {
  const file = replayName === "combat"
    ? "../fixtures/capture-combat-zero-20261223.json"
    : "../fixtures/capture-zero-20261222.json";
  const data = await (await fetch(new URL(file, location.href))).json();
  replay.frames = (data.frames || data.fixtureA)
    .filter((f) => f.dir === "S" && f.sys != null);
  hero.sprite.visible = false;
}
const hexBytes = (hex) => Uint8Array.from(
  { length: hex.length / 2 }, (_, i) => parseInt(hex.substr(i * 2, 2), 16));

function loadSheet(file) {
  if (!replay.sheets.has(file)) {
    replay.sheets.set(file, (async () => {
      try {
        const mc = await (await fetch(assetUrl(file + ".json"))).json();
        const data = egretToPixiSpritesheet(mc, { image: assetUrl(file + ".png") });
        const tex = await Assets.load(assetUrl(file + ".png"));
        const sh = new Spritesheet(tex, data);
        await sh.parse();
        return { sheet: sh, sheetData: data };
      } catch { return null; } // 资源缺失只留名牌/血条, 不崩回放
    })());
  }
  return replay.sheets.get(file);
}

function makeViewSprite(view) {
  const container = new Container();
  const sprite = new Sprite();
  const name = new Text({
    text: view.name,
    style: { fontSize: 14, fill: "#ffffff", stroke: { color: "#000000", width: 3 } },
  });
  name.anchor.set(0.5, 1);
  name.position.set(0, -104);
  const hpBar = new Graphics();
  container.addChild(sprite, hpBar, name);
  entityLayer.addChild(container);
  return { container, sprite, name, hpBar, view, code: view.code,
           codeUntil: 0, file: null, action: null, actionStart: 0,
           frame: -1, entry: null };
}
function drawHpBar(vs) {
  const { hpBar, view } = vs;
  hpBar.clear();
  if (view.hpRatio == null) return;
  hpBar.rect(-24, -100, 48, 5).fill({ color: 0x222222, alpha: 0.7 });
  hpBar.rect(-24, -100, 48 * view.hpRatio, 5)
    .fill(view.hpRatio > 0.3 ? 0x33cc33 : 0xcc3333);
}
function syncReplayViews() {
  const diff = diffEntityViews(replay.prevViews, replay.store);
  replay.prevViews = diff.next;
  for (const view of diff.create) {
    const vs = makeViewSprite(view);
    replay.views.set(view.recog, vs);
    drawHpBar(vs);
  }
  for (const view of diff.update) {
    const vs = replay.views.get(view.recog);
    if (vs) { vs.view = view; vs.name.text = view.name; drawHpBar(vs); }
  }
  for (const recog of diff.remove) {
    const vs = replay.views.get(recog);
    if (vs) { vs.container.destroy({ children: true }); replay.views.delete(recog); }
  }
}
function stepReplay(dt, now) {
  replay.acc += dt * replay.speed;
  while (replay.acc >= 1 && replay.index < replay.frames.length) {
    replay.acc -= 1;
    const f = replay.frames[replay.index++];
    const buf = hexBytes(f.hex);
    const d = decodeServerPacket(buf, buf[0] | (buf[1] << 8));
    const ev = applyServerMessage(replay.store, d.sys, d.msg, d.payload);
    const code = actionCodeForEvent(ev);
    const recog = eventRecog(ev);
    if (code && recog) {
      syncReplayViews();
      const vs = replay.views.get(recog);
      if (vs && code !== "d") { vs.code = code; vs.codeUntil = now + 700; }
    }
  }
  replay.done = replay.index >= replay.frames.length;
  syncReplayViews();
  for (const vs of replay.views.values()) {
    const { view } = vs;
    const code = view.dead ? "d"
      : (now < vs.codeUntil ? vs.code : view.code);
    const { file, action } = actionFileFor(view, code);
    if (file !== vs.file || action !== vs.action) {
      vs.file = file; vs.action = action; vs.actionStart = now;
      vs.frame = -1; vs.entry = null;
      loadSheet(file).then((entry) => {
        if (vs.file === file) vs.entry = entry;
      });
    }
    if (vs.entry) {
      const frames = vs.entry.sheetData.animations[action] || [];
      const { index } = frameAt(now - vs.actionStart,
        vs.entry.sheetData.meta.frameRates[action], frames.length,
        { loop: LOOP_CODES.has(code) });
      if (index >= 0 && index !== vs.frame) {
        vs.frame = index;
        const frameName = frames[index];
        vs.sprite.texture = vs.entry.sheet.textures[frameName];
        const anchor = vs.entry.sheetData.frames[frameName].anchor;
        vs.sprite.anchor.set(anchor.x, anchor.y);
      }
    }
    vs.sprite.scale.x = view.mirrorX;
    vs.container.position.set(view.x, view.y);
    vs.container.zIndex = view.y;
  }
}
function replayFocus() {
  const self = replay.store.self;
  const vs = (self && replay.views.get(String(self.recog)))
    || replay.views.values().next().value;
  return vs ? vs.view : hero;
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
if (!replay && params.get("clones") === "300") setClones(true);

let fpsAvg = 0;
let hudAt = 0;
app.ticker.add((ticker) => {
  const now = performance.now();
  const dt = Math.min(ticker.deltaMS, 100) / 1000;
  fpsAvg = fpsAvg ? fpsAvg * 0.95 + ticker.FPS * 0.05 : ticker.FPS;

  if (replay) {
    stepReplay(dt, now);
  } else {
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
  }

  const cam = cameraFor(replay ? replayFocus() : hero, { w: app.screen.width, h: app.screen.height },
    { w: grid.widthPx, h: grid.heightPx });
  world.position.set(-cam.x, -cam.y);
  syncTiles(cam);

  if (now - hudAt > 250) {
    hudAt = now;
    hud.textContent = replay
      ? `FPS ${fpsAvg.toFixed(1)}  瓦片 ${loadedTiles.size}(加载中 ${tilesLoading})  实体 ${replay.views.size}\n`
        + `回放 ${replay.name} ${replay.index}/${replay.frames.length}${replay.done ? " 完成" : ""}  地图 ${manifest.map.name}\n`
        + [...replay.views.values()].slice(0, 8)
            .map((vs) => `${vs.view.name} (${vs.view.gx},${vs.view.gy}) dir${vs.view.dir} ${vs.action || ""}`).join("\n")
      : `FPS ${fpsAvg.toFixed(1)}  瓦片 ${loadedTiles.size}(加载中 ${tilesLoading})  实体 ${1 + clones.length}\n`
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
    ...(replay ? {
      replay: replay.name, replayIndex: replay.index,
      replayTotal: replay.frames.length, replayDone: replay.done,
      entities: replay.views.size,
      viewList: [...replay.views.values()].map((vs) => ({
        name: vs.view.name, kind: vs.view.kind, gx: vs.view.gx, gy: vs.view.gy,
        x: vs.view.x, y: vs.view.y, dir: vs.view.dir, dead: vs.view.dead,
        action: vs.action, hasTexture: !!vs.sprite.texture && vs.frame >= 0,
      })),
    } : {}),
  };
});
playAction(hero, "s", performance.now());
