// 小地图面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第五十
// 九步, 系统面板): 把旧
// MapMiniView 赋值规则喂给
// MapMiniSkin (155x179, 右上
// 常驻小地图) 绘制清单。选型:
// map 目录剩 MapMini/Call, 本步
// 做小地图 (与上一步 MapMax
// 同源实体点/传送点)。
// 规则核旧 main.min.js
// MapMiniView (构造/initUIView/
// updateEntity/updateTarget/
// mouseMove/onClickBtn/
// updateMapSize/onDoubleDownClick/
// rightClick/updateMiniBg/
// udpatePlayer/onComplete/
// updateCharRect/updateXY/
// updateCharRectColor/
// updatePlayerXY/remDot/close)
// + GameMapInfo (CELL_SIZE=64,
// grip2Point=t*64+32) + ClwSVR
// (GREEN_COLOR=2682369, 名字色
// 同 MapMax):
// - 构造: right=0/top=0, 手机
//   scaleX=scaleY=.9; 字段拼写
//   nimiImageW/H、isMayrecog、
//   udpatePlayer 旧拼写照录。
//   无 open 方法: initUIView 挂
//   post_setTarget/updatePlayerXY/
//   remDot/updateCharRectColor/
//   updateCharRect/updateMiniBg,
//   立即 updateEntity 并挂 2 秒
//   定时器重复。nameLabel 皮肤
//   默认「测试」残留到首次
//   updateMiniBg 才赋 mapName;
//   xyLabel/areaName 默认空。
//   clickBtn id 从不引用 (整窗
//   点击切换 MapMax 开/关)。
// - updateMiniBg(e=[mapW,mapH,
//   mapFile]): scenes.ismini 真:
//   myRect 显, 每次新建 eui.Image
//   插 miniGroup 0 层 (旧 img
//   不移除累积怪癖), source=
//   MAP_DIR+mapFile+
//   "/small.jpg?v=1" 异步拉图;
//   假: onComplete(null) 清
//   rect/teleport/arrow 三组,
//   img/myRect 隐, 窗宽高写死
//   150x150 (皮肤 155x179 被
//   覆盖), rectGroup 显,
//   miniImage 宽高=nimiImageW/H
//   (初值 0), 关 MapMax。两支
//   末尾都 areaName.textColor=
//   GREEN_COLOR、nameLabel=
//   mapName (非 mini 图也赋名)。
// - onComplete (图到): 先清三组
//   + wipe teleportObj/arrowObj,
//   charRectObj 重置但保留
//   isMayrecog->myRect; 尺寸三档
//   写死: MAX_WIDTH>28032 时
//   宽高=MAX/40; >3840 时 /36,
//   高<150 则高=150 宽按比放大;
//   否则宽=150 高=MAX_HEIGHT/
//   (MAX_WIDTH/150)。nScale=
//   MAX_WIDTH/图宽, nimiImageW/H
//   =图宽高。尺寸/传送点整段被
//   scenes.teleport 真值门控:
//   teleport 假时 nScale 残留
//   旧值 (初值 0) 怪癖照录,
//   但 miniImage 仍换成新图、
//   myRect 闪烁 Tween 照挂
//   (500ms 隐/500ms 显循环)。
//   传送点: mapHide 跳过但下标
//   r 保留 (teleportObj 稀疏);
//   箭头 map_jiantou x=posx*64/
//   nScale-1 y=(posy*64-20)/
//   nScale-4; 名 Label 构造传
//   整个行对象 (new eui.Label(a)
//   怪癖) size14 居中, x=max(1,
//   箭头x+8), x+名宽>nimiImageW
//   时 x=箭头x-名宽-3 (MapMax
//   用 +300 写死, 此处用图宽),
//   y 夹 [1, nimiImageH-名高-1]。
//   updateMapSize 全仓无调用者
//   (死方法, 且其箭头 y 偏移
//   -3 与 onComplete -4 不一致)。
//   图到后 udpatePlayer 定时器
//   500msx10 并立即跑一次。
// - 实体点 updateCharRect: 门控
//   e&&propSet&&scenes.ismini,
//   但 areaName.text=areaName
//   在门控外每次调用都赋 (无
//   实体时 updateEntity 不调用
//   则不赋)。已有 recog 只
//   updateXY 不换色 (换色走
//   post_updateCharRectColor)。
//   新建顺序: isMy->myRect
//   (isMayrecog 记 recog);
//   isCharRole->空 Image 后按
//   getMapColor 赋色点 (同
//   MapMax 七色); isPet->
//   map_dian_6; isNpc->
//   map_dian_3; 否则怪:
//   Monster[actorId].monsterType
//   3/4/8/10->map_boss 否则
//   map_dian_5, Monster 缺行旧
//   读 .monsterType 抛错中断
//   updateEntity 后续, 本层截断
//   计数。点不写宽高/锚点
//   (图集自然尺寸)。图未到
//   nScale=0, 点坐标 x/0=
//   Infinity (MapMax 是 NaN,
//   此处初值 0 除零怪癖照录,
//   infPos 显形)。
// - updateXY: 点 x=e.x/nScale;
//   自己时 miniGroup 滚动居中:
//   x=max(min(-x+75,0),
//   -nimiImageW+150) (图宽<150
//   时下限为正, 怪癖照录),
//   y 同理; routeImage 可见时
//   rotation=getAngle(atan2(
//   自己-路线原点))、width=
//   两点距离 (单张 map_xian
//   拉伸, 非 MapMax 路线点串)。
// - updateTarget(e): e 真值即显
//   targetImage+routeImage 同位
//   (grip2Point/nScale, e.x=0
//   也显, 与 MapMax x/y 皆真
//   不同), e 假双隐; 不清路线
//   宽度/角度残留。
// - 坐标: mouseMove 全体被
//   scenes.ismini 门控; hover
//   postX=floor((localX-
//   miniGroup.x)*nScale/64)
//   夹 >=0; 非 hover
//   updatePlayerXY 显自己格;
//   双击用 hover 残留 postX/
//   postY 寻路 (初始 0,0)。
//   右键 ismini 时 alpha .5/1
//   切换。remDot: ismini 且
//   recog!=自己才删 (自己
//   recog 取 getPayer.recog,
//   无玩家旧抛错)。close:
//   img 误 addEventListener
//   COMPLETE (应 remove 怪癖),
//   teleportObj/arrowObj=null
//   但 charRectObj 不清。
//   交互层 (寻路/切换 MapMax/
//   hover/右键透明/闪烁 Tween)
//   不复刻, 只透出参数。
//   第三方外报审计: 本窗无
//   上报/外链。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。动态点
// apply 时合成绘制项 (同
// map_max 口径), 重复 apply
// 会重复合成。引擎尚无 GameMap
// 状态, mapName/尺寸/实体由
// 调用方直给 (合成样本), 不
// 冒充真实状态。
import { resolveSource }
  from "./exml.mjs";
import { mapMaxCharRectSource,
  MAP_MAX_BOSS_TYPES,
  mapMaxGrip2Point }
  from "./map_max_skin_data.mjs";

export const MAP_MINI_CELL_SIZE = 64;
export const MAP_MINI_VIEW_SIZE = 150;
export const MAP_MINI_GREEN_COLOR = 2682369;
export const MAP_MINI_PHONE_SCALE = 0.9;
export const mapMiniCharRectSource =
  mapMaxCharRectSource;
export const MAP_MINI_BOSS_TYPES =
  MAP_MAX_BOSS_TYPES;
export const MAP_MINI_DEAD_NODES = [
  "clickBtn",
];
// 旧 onComplete 三档尺寸
export function mapMiniImageSize(
    maxWidth, maxHeight) {
  if (maxWidth > 28032)
    return { width: maxWidth / 40,
      height: maxHeight / 40, tier: 40 };
  if (maxWidth > 3840) {
    let width = maxWidth / 36;
    let height = maxHeight / 36;
    if (height < 150) {
      height = 150;
      width = maxWidth / (maxHeight / 150);
    }
    return { width, height, tier: 36 };
  }
  const s = maxWidth / 150;
  return { width: 150,
    height: maxHeight / s, tier: 150 };
}

// tables: ConfigTables 形
// (monsterRow); mapName/
// areaName/mapFile: GameMap
// 当前图; maxWidth/maxHeight:
// MAX_WIDTH/MAX_HEIGHT;
// ismini: scenes.ismini, null=
// 未收到 updateMiniBg (初始态);
// imageLoaded: small.jpg 已到
// (onComplete 已跑); teleport:
// scenes.teleport 行, null=
// scenes.teleport 假 (尺寸段
// 跳过); self/entities: 实体
// [{recog,x,y,isMy,isCharRole,
// isPet,isNpc,mapColor,actorId,
// hasPropSet}]; target:
// post_setTarget 入参 {x,y}
// 或 null; hover {localX,
// localY}; osMove; isPhone;
// isRightClick: 右键透明态;
// prevNimiW/H: 上张图尺寸。
export function mapMiniSkinData({
  tables = null,
  mapName = "", areaName = "",
  mapFile = "", maxWidth = null,
  maxHeight = null, ismini = null,
  imageLoaded = false,
  teleport = [], self = null,
  entities = [], target = null,
  hover = null, osMove = false,
  isPhone = false,
  isRightClick = false,
  prevNimiW = 0, prevNimiH = 0,
} = {}) {
  const phase = ismini == null
    ? "initial"
    : !ismini ? "nonmini"
    : imageLoaded ? "loaded" : "loading";
  const mapSource = phase === "initial"
    ? null : `map/${mapFile}/small.jpg?v=1`;
  // 尺寸/nScale (teleport 假时
  // 尺寸段跳过, nScale 残留 0)
  let imageWidth = null, imageHeight = null;
  let tier = null, nScale = 0;
  if (phase === "loaded" && teleport
      && maxWidth != null
      && maxHeight != null) {
    const size = mapMiniImageSize(
      maxWidth, maxHeight);
    imageWidth = size.width;
    imageHeight = size.height;
    tier = size.tier;
    nScale = maxWidth / imageWidth;
  }
  const nimiImageW = imageWidth ?? prevNimiW;
  const nimiImageH = imageHeight ?? prevNimiH;
  const div = (v) => nScale ? v / nScale
    : v / 0; // 旧除零 Infinity/NaN
  // 传送点 (onComplete 才建)
  const teleports = [];
  let teleportHidden = 0;
  if (phase === "loaded" && teleport
      && nScale) {
    teleport.forEach((o, r) => {
      if (!o || o.mapHide) {
        teleportHidden++;
        return;
      }
      const ax = o.posx * MAP_MINI_CELL_SIZE
        / nScale - 1;
      const ay = (o.posy * MAP_MINI_CELL_SIZE
        - 20) / nScale - 4;
      const nameWidth = o.nameWidth
        ?? `${o.name}`.length * 14;
      const nameHeight = o.nameHeight ?? 14;
      let lx = Math.max(1, ax + 8);
      if (lx + nameWidth > nimiImageW)
        lx = ax - nameWidth - 3;
      const ly = Math.min(
        Math.max(1, ay),
        nimiImageH - nameHeight - 1);
      teleports.push({
        index: r, name: o.name, size: 14,
        arrowSource: "map_jiantou",
        arrowX: ax, arrowY: ay,
        labelX: lx, labelY: ly,
        nameWidth,
        widthEstimated: o.nameWidth == null,
      });
    });
  }
  // 实体点 (ismini 门控)
  const dots = [];
  let monsterMissing = 0;
  let dotsTruncated = 0;
  let isMayrecog = null;
  const seen = new Set();
  const all = self
    ? [self, ...entities.filter(
        (e) => e.recog !== self.recog)]
    : entities;
  if (ismini) {
    for (const e of all) {
      if (e.hasPropSet === false) continue;
      if (seen.has(e.recog)) continue;
      seen.add(e.recog);
      let source = null;
      if (e.isMy) {
        isMayrecog = e.recog;
        continue; // myRect 代替
      } else if (e.isCharRole) {
        source = mapMiniCharRectSource(
          e.mapColor);
      } else if (e.isPet) {
        source = "map_dian_6";
      } else if (e.isNpc) {
        source = "map_dian_3";
      } else {
        const row = tables?.monsterRow
          ?.call(tables, e.actorId) ?? null;
        if (!row) {
          monsterMissing++;
          dotsTruncated = 1;
          break; // 旧抛错中断
        }
        source = MAP_MINI_BOSS_TYPES
          .includes(row.monsterType)
          ? "map_boss" : "map_dian_5";
      }
      const x = div(e.x), y = div(e.y);
      dots.push({
        recog: e.recog, source, x, y,
        infPos: !Number.isFinite(x)
          || !Number.isFinite(y),
      });
    }
  }
  // 自己点 + miniGroup 滚动
  const selfDot = self && ismini
    ? { x: div(self.x), y: div(self.y) }
    : null;
  const myRect = {
    source: "map_dian_7",
    visible: phase === "loading"
      || phase === "loaded",
    x: selfDot?.x ?? null,
    y: selfDot?.y ?? null,
    infPos: selfDot
      ? !Number.isFinite(selfDot.x)
        || !Number.isFinite(selfDot.y)
      : false,
    blink: phase === "loaded",
  };
  const miniGroup = selfDot
    && Number.isFinite(selfDot.x)
    ? {
      x: Math.max(Math.min(
        -selfDot.x + 75, 0),
        -nimiImageW + 150),
      y: Math.max(Math.min(
        -selfDot.y + 75, 0),
        -nimiImageH + 150),
    } : { x: 0, y: 0 };
  // 目标/路线 (e 真值即显)
  const targetVisible = !!target;
  const targetPos = targetVisible ? {
    x: div(mapMaxGrip2Point(target.x)),
    y: div(mapMaxGrip2Point(target.y)),
  } : null;
  let route = null;
  if (targetVisible) {
    route = { source: "map_xian",
      x: targetPos.x, y: targetPos.y,
      width: 20, rotation: 0 };
    if (selfDot
        && Number.isFinite(selfDot.x)
        && Number.isFinite(targetPos.x)) {
      route.rotation = 180
        * Math.atan2(
          selfDot.y - targetPos.y,
          selfDot.x - targetPos.x)
        / Math.PI;
      route.width = Math.hypot(
        selfDot.x - targetPos.x,
        selfDot.y - targetPos.y);
    }
  }
  // 坐标标签
  let postX = 0, postY = 0;
  let xyText = null;
  if (ismini && hover && nScale) {
    postX = Math.max(Math.floor(
      (hover.localX - miniGroup.x)
      * nScale / MAP_MINI_CELL_SIZE), 0);
    postY = Math.max(Math.floor(
      (hover.localY - miniGroup.y)
      * nScale / MAP_MINI_CELL_SIZE), 0);
    xyText = `${postX}:${postY}`;
  } else if (!osMove && self) {
    xyText = `${self.currentX}`
      + `:${self.currentY}`;
  }
  const nameLabel = phase === "initial"
    ? null : mapName;
  const areaAssigned = phase === "loaded"
    || phase === "nonmini"
    || all.length > 0;
  const unassigned = monsterMissing
    + dotsTruncated
    + (nameLabel == null ? 1 : 0)
    + (phase === "loading" ? 1 : 0);
  return {
    phase, mapSource, ismini,
    nameLabel,
    areaName: areaAssigned ? areaName : null,
    areaColor: phase === "initial"
      ? null : MAP_MINI_GREEN_COLOR,
    xyText, postX, postY,
    scale: isPhone ? MAP_MINI_PHONE_SCALE : 1,
    alpha: isRightClick ? 0.5 : 1,
    windowWidth: phase === "nonmini"
      ? MAP_MINI_VIEW_SIZE : null,
    windowHeight: phase === "nonmini"
      ? MAP_MINI_VIEW_SIZE : null,
    imageWidth, imageHeight, tier,
    nimiImageW, nimiImageH, nScale,
    teleports, teleportHidden,
    dots, dotsTruncated, monsterMissing,
    isMayrecog, myRect, miniGroup,
    targetVisible, targetPos, route,
    deadNodes: [...MAP_MINI_DEAD_NODES],
    unassigned,
  };
}

// 本窗无 List (动态点 apply 合成),
// 同形导出供接线
export function mapMiniListItemsFor() {
  return () => null;
}

export function mapMiniSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 静态
// 节点原地改 label/visible,
// 传送箭头/名、实体点合成进
// 对应 Group (坐标为 miniGroup
// 内偏移 + 宿主 rect), 最后按
// 父链重算 effectiveVisible。
// miniImage 为 URL 外部图, 只记
// runtimeData 不冒充 resIndex
// 命中。
export function applyMapMiniSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    teleports: 0, dots: 0,
    synthImages: 0, synthLabels: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible,
                      extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const imageOf = (source) => {
    if (resIndex) {
      const resolved =
        resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "")
        stats.sourceMissing++;
      return { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    }
    return { source, resolved: null,
      missing: null, sourceEmpty: source === "" };
  };
  for (const id of ["nameLabel", "mapGroup",
      "miniGroup", "miniImage",
      "teleportGroup", "arrowGroup",
      "rectGroup", "myRect",
      "targetImage", "routeImage",
      "xyLabel", "areaName",
      ...MAP_MINI_DEAD_NODES])
    need(id);
  setLabel(byId("nameLabel"), data.nameLabel);
  setLabel(byId("areaName"), data.areaName,
    { textColor: data.areaColor });
  setLabel(byId("xyLabel"), data.xyText,
    { postX: data.postX, postY: data.postY });
  const miniImage = byId("miniImage");
  if (miniImage) miniImage.runtimeData = {
    ...(miniImage.runtimeData ?? {}),
    mapSource: data.mapSource,
    phase: data.phase,
    externalImage: true,
    imageWidth: data.imageWidth,
    imageHeight: data.imageHeight,
    nScale: data.nScale, tier: data.tier };
  const miniGroup = byId("miniGroup");
  if (miniGroup) miniGroup.runtimeData = {
    ...(miniGroup.runtimeData ?? {}),
    offset: data.miniGroup,
    alpha: data.alpha, scale: data.scale,
    windowWidth: data.windowWidth,
    windowHeight: data.windowHeight };
  setVisible(byId("myRect"),
    data.myRect.visible,
    { ...data.myRect });
  setVisible(byId("targetImage"),
    data.targetVisible,
    { targetPos: data.targetPos });
  setVisible(byId("routeImage"),
    data.targetVisible,
    { route: data.route });
  for (const id of MAP_MINI_DEAD_NODES) {
    const item = byId(id);
    if (item) item.runtimeData = {
      ...(item.runtimeData ?? {}),
      deadNode: true };
  }
  const synthInto = (hostId, entries) => {
    const host = byId(hostId);
    if (!host) return;
    const synth = entries.map((en, i) => {
      const item = {
        path: `${host.path}/${en.id}[${i}]`,
        id: en.id, ns: host.ns, tag: en.tag,
        depth: host.depth + 1,
        rect: {
          x: host.rect.x + (en.x ?? 0),
          y: host.rect.y + (en.y ?? 0),
          width: en.width ?? 6,
          height: en.height ?? 6 },
        visible: true, effectiveVisible: true,
        sizeKnown: false, layoutPlaced: false,
        measured: null, renderable: true,
        attrs: {}, stateAttrs: {},
        bindings: [],
        clip: host.clip ?? null,
        transform: { scaleX: null,
          scaleY: null, rotation: null,
          alpha: null },
        runtimeData: en.runtimeData ?? {},
      };
      if (en.source) {
        item.image = imageOf(en.source);
        stats.synthImages++;
      }
      if (en.text != null) {
        item.label = { text: en.text,
          size: en.size ?? 14,
          textColor: null, stroke: null,
          strokeColor: null,
          fontFamily: "Microsoft YaHei",
          textAlign: "center",
          verticalAlign: null, bold: false,
          italic: false, lineSpacing: 0,
          wordWrap: false, measured: null };
        stats.synthLabels++;
      }
      return item;
    });
    list.items.push(...synth);
  };
  stats.teleports = data.teleports.length;
  synthInto("arrowGroup",
    data.teleports.map((t) => ({
      id: "teleportArrow", tag: "Image",
      source: t.arrowSource,
      x: t.arrowX, y: t.arrowY,
      width: 16, height: 16,
      runtimeData: { name: t.name,
        index: t.index } })));
  synthInto("teleportGroup",
    data.teleports.map((t) => ({
      id: "teleportName", tag: "Label",
      text: t.name, size: t.size,
      x: t.labelX, y: t.labelY,
      width: t.nameWidth, height: 14,
      runtimeData: {
        widthEstimated: t.widthEstimated,
        index: t.index } })));
  stats.dots = data.dots.length;
  synthInto("rectGroup",
    data.dots.map((d) => ({
      id: "charDot", tag: "Image",
      source: d.source,
      x: Number.isFinite(d.x) ? d.x : 0,
      y: Number.isFinite(d.y) ? d.y : 0,
      width: 6, height: 6,
      runtimeData: { recog: d.recog,
        infPos: d.infPos } })));
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentOf = (item) => {
    let p = item.path;
    while (true) {
      const idx = Math.max(p.lastIndexOf("/"),
        p.lastIndexOf("@"));
      if (idx <= 0) return null;
      p = p.slice(0, idx);
      const parent = byPath.get(p);
      if (parent && parent !== item)
        return parent;
    }
  };
  for (const item of list.items) {
    const parent = parentOf(item);
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
