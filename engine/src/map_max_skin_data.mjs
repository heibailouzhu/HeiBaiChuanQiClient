// 大地图面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第五十
// 八步, 系统面板): 把旧
// MapMaxView 赋值规则喂给
// MapMaxSkin (912x646, mapGroup
// 动态点/传送名/路线) 绘制清单。
// 选型: map 目录仅 3 皮肤
// (Call/MapMax/MapMini), 本步做
// 主窗 MapMax, MapMini/Call 后续。
// 规则核旧 main.min.js
// MapMaxView (构造/initUI/open/
// onClick/updateSkill/
// updateSkillCD/skillCD/
// playSkillKeyEff/updateTarget/
// clearRoute/addChar/updateMaxMap/
// updateAreaName/onComplete/
// mouseMove/onDoubleDownClick/
// updatePlayerXY/remDot/updateXY/
// addRead/getCharRectColor/
// updateMapStarPatch/close)
// + GameMapInfo (CELL_SIZE=64,
// MAX_WIDTH=pixWidth, grip2Point
// =t*64+32, point2Grip=floor/64)
// + ClwSVR 名字色常量 + Nzfh
// s_0_26 (writeByte type):
// - initUI: tipsLabel=
//   language_System69「单击目标点
//   可以自动寻路」; txt_name 旧
//   从不赋值 (皮肤默认「地图」
//   残留), routeImage 从不赋值
//   (皮肤默认隐 map_xian 死节点)。
// - open 入参 e[0] 真值作
//   mapSource, 否则
//   MAP_DIR("map/")+getFileName()
//   +"/small.jpg?v=1" 异步拉图;
//   areaName=GameMap.areaName
//   立即赋 (0/41 后亦刷);
//   tipsGroup 每开先隐, descLabel
//   残留皮肤默认「是否消耗\n
//   测试」直到点召集图标。
//   引擎尚无 GameMap 状态, 本层
//   mapName/areaName/尺寸/实体
//   由调用方直给 (合成样本),
//   不冒充真实状态。
// - onComplete (图到且 url 与
//   mapSource 一致才算, 陈旧图
//   忽略): nameLabel=mapName
//   (此前残留), nScale=
//   MAX_WIDTH/800, mapImage 宽
//   写死 800 高=800/图宽*图高,
//   mapGroup 同宽高, 窗宽=800+
//   left27+right29=856 窗高=
//   高+top61+bottom112 (皮肤
//   912x646 被覆盖)。传送点:
//   scenes.teleport 逐项, mapHide
//   真跳过; 箭头 map_jiantou
//   x=posx*64/nScale y=(posy*64
//   -20)/nScale; 名 Label size14
//   居中, x=max(1,箭头x+8),
//   x+300>800 时 x=箭头x-名宽-3
//   (名宽旧实测, 本层入参或
//   14*字数估算显形), y 夹
//   [1, 高-名高-1] (名高入参或
//   估算 14)。charRectObj 先
//   wipe 清空, rectGroup 清子,
//   myRect 挂自己 recog 并
//   updateXY (x/nScale,y/nScale,
//   像素坐标), 再 addChar 全量
//   重建点。图未到时 addChar 已
//   在 open 跑过一遍: nScale 未
//   定义, 点坐标 NaN 怪癖照录
//   (本层 nanPos 显形, 图到后
//   wipe 重建才正常)。
// - 实体点 addRead: 已有 recog
//   跳过; NPC (sxkGBT) map_dian_3;
//   自己 isMy 直接 return 不建点
//   (myRect 代替); 玩家按
//   getMapColor: NAME_BLUE
//   3642619->map_dian_1/ORANGE
//   15107398->2/GREEN 37127->3/
//   pinkGreen 65435->8/14549407
//   ->9/4513277->10/7873229->11/
//   其它->4; 宠物 map_dian_6;
//   怪 Monster[actorId].
//   monsterType 3/4/8/10 (真实
//   467 行分布含之) ->map_boss
//   否则 map_dian_5; Monster 缺
//   行旧读 .monsterType 抛错
//   中断 addChar 后续实体, 本层
//   截断计数。点 anchorOffsetX
//   =3 写两遍、anchorOffsetY
//   从不写 (怪癖), 宽高 6x6。
//   remDot: 自己 recog 不删,
//   他人删点; updateXY 无点时
//   转 addRead。
// - 目标/路线: updateTarget
//   (pathXY 或 post_setTarget)
//   x/y 皆真才显 targetImage
//   (grip2Point/nScale, 锚
//   12/32 皮肤默认), 否则隐并
//   clearRoute。路线点: 目标显
//   且 aStarPatch 长度>2 才画,
//   步长 o=floor(nScale/4) 或 1,
//   每 o 个取一, source 写死
//   "mpa_way" (与 map_ 前缀不
//   一致的旧拼写照录), 坐标
//   grip2Point/nScale-4。目标隐
//   时 updateMapStarPatch 只清
//   路线不画。
// - 技能格 skillKeyArr 写死
//   [55,58] (回城/随机传送):
//   updateSkill 直读
//   SkillsLevelConf[key][1]
//   (真实 55 skillicon_ty2 CD
//   40000/58 skillicon_ty5 CD
//   1000), 行真才 setSkillImg
//   (skillName)/keyIndex/ID=
//   row.id/TYPES=1/建 skillMC
//   (ADD 混合, 隐), 并 push
//   skillArr —— skillArr 从不
//   清空, 每 open 累加重复项
//   怪癖照录 (prevSkillArr 入
//   参)。缺行格子残留皮肤默认
//   且不入 skillArr; close 循环
//   skillArr.length 逐个
//   skillMC[s].destroy(), 首格
//   缺行次格有行时 skillMC0 未
//   定义抛错怪癖照录
//   (closeThrows 显形)。
//   updateSkillCD: 10ms 定时器
//   (open 先 remove 再挂并立即
//   跑一次), 逐格 stopTween,
//   已学技能剩余=dwResumeTick-
//   now>0 才 playTween3(该级
//   cooldownTime, 剩余, true);
//   计数 e 从 -1 起每冷却格
//   +1, e==-1 (无冷却) 才停
//   定时器 (故 open 无冷却立即
//   停, 5/5 skillCD 再挂)。
//   hover 文案: skill0
//   Common_180「点击后回城」/
//   skill1 Common_179「点击后
//   消耗飞鞋进行随机传送」/
//   guild Common_181/troops
//   Common_182 (mouseMove 整
//   体被 scenes.ismini 门控,
//   ismini 假时 hover/坐标全不
//   动怪癖照录)。
// - 召集: troopsImage 点击
//   type=1 descLabel=Common_164
//   「是否消耗 队伍召集令x1
//   召唤队友 召唤位置:%s
//   (%s:%s)」%s 依次 mapName/
//   currentX/currentY 显
//   tipsGroup; guildImage
//   type=2 Common_165 行会版;
//   okButton 隐组并发 0/26
//   (type:u8), cancel/btn_close2
//   只隐组, btn_close 关窗。
//   type 构造 0 且跨开残留。
// - 坐标: xyLabel hover 时
//   postX=floor(localX*nScale/
//   64) 夹 >=0 显示「x:y」;
//   非 hover (osMove 假)
//   updatePlayerXY 显自己格;
//   桌面双击寻路用 hover 残留
//   postX/postY (初始 0,0 怪癖),
//   移动端 stage-25/-60 换算。
//   交互层 (寻路/发包/hover
//   tips/技能特效) 不复刻, 只
//   透出参数。第三方外报审计:
//   本窗无上报/外链。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。动态点
// apply 时合成绘制项 (同
// auto_revive 口径), 重复 apply
// 会重复合成。
import { resolveSource }
  from "./exml.mjs";

export const MAP_MAX_CELL_SIZE = 64;
export const MAP_MAX_IMAGE_WIDTH = 800;
export const MAP_MAX_TIPS_LABEL =
  "单击目标点可以自动寻路"; // System69
export const MAP_MAX_SKILL_KEYS = [55, 58];
export const MAP_MAX_HOVER_TIPS = {
  troopsImage:
    "所有队伍成员点击后可进行队伍召集\n"
    + "队伍召集令可在补给商城购买", // 182
  guildImage:
    "会长/副会长点击后可进行行会召集\n"
    + "行会召集令可在补给商城购买", // 181
  skill0: "点击后回城", // Common_180
  skill1:
    "点击后消耗飞鞋进行随机传送", // 179
};
export const MAP_MAX_SUMMON_DESC = {
  1: "是否消耗 |C:0xe50000&T:队伍召集令x1| "
    + "召唤队友\n召唤位置：|C:0xff7700&T:"
    + "%s（%s：%s）|", // Common_164
  2: "是否消耗 |C:0xe50000&T:行会召集令x1| "
    + "召唤行会成员\n召唤位置：|C:0xff7700&T:"
    + "%s（%s：%s）|", // Common_165
};
// 旧 getCharRectColor: ClwSVR 常量
// NAME_BLUE/ORANGE/GREEN/pinkGreen
export function mapMaxCharRectSource(color) {
  switch (color) {
  case 3642619: return "map_dian_1";
  case 15107398: return "map_dian_2";
  case 37127: return "map_dian_3";
  case 65435: return "map_dian_8";
  case 14549407: return "map_dian_9";
  case 4513277: return "map_dian_10";
  case 7873229: return "map_dian_11";
  default: return "map_dian_4";
  }
}
export const MAP_MAX_BOSS_TYPES = [3, 4, 8, 10];
export const MAP_MAX_DEAD_NODES = [
  "txt_name", "routeImage",
];
// 旧 grip2Point / point2Grip
export const mapMaxGrip2Point = (t) =>
  t * MAP_MAX_CELL_SIZE
  + (MAP_MAX_CELL_SIZE >> 1);
export const mapMaxPoint2Grip = (t) =>
  Math.floor(t / MAP_MAX_CELL_SIZE);

// tables: ConfigTables 形
// (skillLevelRow/monsterRow);
// mapName/areaName/mapFile:
// GameMap 当前图; maxWidth:
// MAX_WIDTH=pixWidth;
// smallImage: {textureWidth,
// textureHeight,url} 图已到,
// null=未到 (onComplete 未跑);
// openArg: open 入参 e[0];
// self: {recog,x,y,currentX,
// currentY,pathXY,aStarPatch};
// npcs/chars: getNpcList/YUwhM
// 实体 [{recog,x,y,isMy,
// isCharRole,isPet,mapColor,
// actorId}]; teleport:
// scenes.teleport 行;
// ismini: scenes.ismini;
// userSkills: {55:{nLevel,
// dwResumeTick}}; nowMs:
// egret.getTimer(); prevSkillArr:
// 上次 skillArr 长度 (累加);
// summonClick: 0 无/1 队伍/
// 2 行会 (本次点击); prevType:
// 残留 type; hover: {localX,
// localY} 或 null; osMove。
export function mapMaxSkinData({
  tables = null,
  mapName = "", areaName = "",
  mapFile = "", maxWidth = null,
  smallImage = null, openArg = null,
  self = null, npcs = [], chars = [],
  teleport = [], ismini = false,
  userSkills = {}, nowMs = 0,
  prevSkillArr = 0,
  summonClick = 0, prevType = 0,
  hover = null, osMove = false,
} = {}) {
  const mapSource = openArg
    ? openArg
    : `map/${mapFile}/small.jpg?v=1`;
  const loaded = !!(smallImage
    && smallImage.url === mapSource);
  const staleImage = !!(smallImage
    && smallImage.url !== mapSource);
  const nScale = loaded && maxWidth != null
    ? maxWidth / MAP_MAX_IMAGE_WIDTH
    : null;
  const imageHeight = loaded
    ? MAP_MAX_IMAGE_WIDTH
      / smallImage.textureWidth
      * smallImage.textureHeight
    : null;
  // 技能格 updateSkill + CD
  const skills = MAP_MAX_SKILL_KEYS.map(
    (key, index) => {
      const row = tables?.skillLevelRow
        ?.call(tables, key, 1) ?? null;
      const learned = userSkills[key]
        ?? null;
      let cd = null;
      if (learned) {
        const lvRow = tables?.skillLevelRow
          ?.call(tables, key,
            learned.nLevel) ?? null;
        const remain = learned.dwResumeTick
          - nowMs;
        if (lvRow && remain > 0)
          cd = {
            cooldownTime:
              lvRow.cooldownTime ?? null,
            remainMs: remain,
          };
      }
      return {
        index, key,
        assigned: !!row,
        icon: row ? `${row.skillName}` : null,
        id: row?.id ?? null,
        types: row ? 1 : null,
        keyIndex: row ? index : null,
        hoverTip: MAP_MAX_HOVER_TIPS[
          `skill${index}`],
        learned: !!learned,
        cd,
      };
    });
  const skillArrLen = prevSkillArr
    + skills.filter((s) => s.assigned).length;
  const cooling = skills.filter(
    (s) => s.cd).length;
  // e 从 -1 起每冷却格 +1
  const cdTimerRunning = cooling > 0;
  const closeThrows = skillArrLen > 0
    && !skills[0].assigned
    && skills.some((s) => s.assigned);
  // 目标/路线
  const pathXY = self?.pathXY ?? null;
  const targetVisible = !!(pathXY
    && pathXY.x && pathXY.y);
  const target = targetVisible && nScale
    ? {
      x: mapMaxGrip2Point(pathXY.x) / nScale,
      y: mapMaxGrip2Point(pathXY.y) / nScale,
    } : null;
  const route = [];
  if (loaded && targetVisible
      && Array.isArray(self?.aStarPatch)
      && self.aStarPatch.length > 2) {
    let step = Math.floor(nScale / 4);
    step = step ? step : 1;
    self.aStarPatch.forEach((p, i) => {
      if (i % step === 0) route.push({
        source: "mpa_way", // 旧拼写照录
        x: mapMaxGrip2Point(p.X) / nScale - 4,
        y: mapMaxGrip2Point(p.Y) / nScale - 4,
      });
    });
  }
  // 传送点 (onComplete 才建)
  const teleports = [];
  let teleportHidden = 0;
  if (loaded) {
    for (const o of teleport) {
      if (!o || o.mapHide) {
        teleportHidden++;
        continue;
      }
      const ax = o.posx * MAP_MAX_CELL_SIZE
        / nScale;
      const ay = (o.posy * MAP_MAX_CELL_SIZE
        - 20) / nScale;
      const nameWidth = o.nameWidth
        ?? `${o.name}`.length * 14;
      const nameHeight = o.nameHeight ?? 14;
      let lx = Math.max(1, ax + 8);
      if (lx + 300 > MAP_MAX_IMAGE_WIDTH)
        lx = ax - nameWidth - 3;
      const ly = Math.min(
        Math.max(1, ay),
        imageHeight - nameHeight - 1);
      teleports.push({
        name: o.name, size: 14,
        arrowSource: "map_jiantou",
        arrowX: ax, arrowY: ay,
        labelX: lx, labelY: ly,
        nameWidth,
        widthEstimated: o.nameWidth == null,
      });
    }
  }
  // 实体点: 图到 wipe 后重建,
  // 未到为 open 时 NaN 坐标态
  const dots = [];
  let dotsTruncated = 0;
  let monsterMissing = 0;
  const seen = new Set();
  const addRead = (e, kind) => {
    if (seen.has(e.recog)) return true;
    seen.add(e.recog);
    let source = null;
    if (kind === "npc") {
      source = "map_dian_3";
    } else if (e.isMy) {
      return true; // 自己不建点
    } else if (e.isCharRole) {
      source = mapMaxCharRectSource(
        e.mapColor);
    } else if (e.isPet) {
      source = "map_dian_6";
    } else {
      const row = tables?.monsterRow
        ?.call(tables, e.actorId) ?? null;
      if (!row) {
        monsterMissing++;
        return false; // 旧抛错中断
      }
      source = MAP_MAX_BOSS_TYPES.includes(
        row.monsterType)
        ? "map_boss" : "map_dian_5";
    }
    dots.push({
      recog: e.recog, kind, source,
      x: nScale ? e.x / nScale : null,
      y: nScale ? e.y / nScale : null,
      nanPos: !nScale,
      anchorOffsetX: 3,
      anchorOffsetY: null, // 从不写
      width: 6, height: 6,
    });
    return true;
  };
  let charTruncated = false;
  for (const e of npcs)
    if (!addRead(e, "npc")) {
      charTruncated = true;
      break;
    }
  if (!charTruncated)
    for (const e of chars)
      if (!addRead(e, "char")) {
        charTruncated = true;
        dotsTruncated = 1;
        break;
      }
  const myRect = self ? {
    recog: self.recog, source: "map_my",
    x: nScale ? self.x / nScale : null,
    y: nScale ? self.y / nScale : null,
    nanPos: !nScale,
  } : null;
  // 坐标标签
  let postX = 0, postY = 0;
  let xyText = null;
  if (ismini && hover && nScale) {
    postX = Math.max(Math.floor(
      hover.localX * nScale
      / MAP_MAX_CELL_SIZE), 0);
    postY = Math.max(Math.floor(
      hover.localY * nScale
      / MAP_MAX_CELL_SIZE), 0);
    xyText = `${postX}:${postY}`;
  } else if (!osMove && self) {
    xyText = `${self.currentX}`
      + `:${self.currentY}`;
  }
  // 召集 tips
  const type = summonClick || prevType;
  let descFlow = null;
  let descText = null;
  if (summonClick === 1
      || summonClick === 2) {
    descFlow = MAP_MAX_SUMMON_DESC[summonClick]
      .replace("%s", mapName)
      .replace("%s", self?.currentX)
      .replace("%s", self?.currentY);
    descText = descFlow
      .replace(/\|C:[^&]*&T:/g, "")
      .replace(/\|/g, "");
  }
  const skillMissing = skills.filter(
    (s) => !s.assigned).length;
  const unassigned = skillMissing
    + monsterMissing + dotsTruncated
    + (loaded ? 0 : 1);
  return {
    tipsLabel: MAP_MAX_TIPS_LABEL,
    mapSource, loaded, staleImage,
    nScale,
    imageWidth: loaded
      ? MAP_MAX_IMAGE_WIDTH : null,
    imageHeight,
    windowWidth: loaded
      ? MAP_MAX_IMAGE_WIDTH + 27 + 29
      : null,
    windowHeight: loaded
      ? imageHeight + 61 + 112 : null,
    nameLabel: loaded ? mapName : null,
    areaName,
    skills, skillArrLen, cooling,
    cdTimerRunning, closeThrows,
    targetVisible, target, route,
    teleports, teleportHidden,
    dots, dotsTruncated, monsterMissing,
    myRect, postX, postY, xyText,
    type,
    tipsGroupVisible: !!summonClick,
    descFlow, descText,
    summonSend: { sys: 0, msg: 26, type },
    hoverTips: { ...MAP_MAX_HOVER_TIPS },
    deadNodes: [...MAP_MAX_DEAD_NODES],
    unassigned,
  };
}

// 本窗无 List (动态点 apply 合成),
// 同形导出供接线
export function mapMaxListItemsFor() {
  return () => null;
}

export function mapMaxSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 静态
// 节点原地改 label/visible,
// 传送箭头/名、实体点、路线点
// 合成进对应 Group (坐标为
// mapGroup 内偏移 + 宿主 rect),
// 最后按父链重算
// effectiveVisible。mapImage
// 为 URL 外部图, 只记
// runtimeData 不冒充 resIndex
// 命中; skill 格图标经
// MainSkillIconItem 子件
// runtimeData 透出并计 source。
export function applyMapMaxSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    teleports: 0, dots: 0, routeDots: 0,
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
  for (const id of ["tipsLabel", "nameLabel",
      "areaName", "xyLabel", "mapImage",
      "mapGroup", "teleportNameGroup",
      "teleportImageGroup", "routeGroup",
      "rectGroup", "targetImage", "myRect",
      "tipsGroup", "descLabel",
      "troopsImage", "guildImage",
      "skill0", "skill1",
      ...MAP_MAX_DEAD_NODES])
    need(id);
  setLabel(byId("tipsLabel"), data.tipsLabel);
  setLabel(byId("nameLabel"), data.nameLabel);
  setLabel(byId("areaName"), data.areaName);
  setLabel(byId("xyLabel"), data.xyText,
    { postX: data.postX, postY: data.postY });
  const mapImage = byId("mapImage");
  if (mapImage) mapImage.runtimeData = {
    ...(mapImage.runtimeData ?? {}),
    mapSource: data.mapSource,
    loaded: data.loaded,
    externalImage: true,
    imageWidth: data.imageWidth,
    imageHeight: data.imageHeight,
    nScale: data.nScale };
  const mapGroup = byId("mapGroup");
  if (mapGroup) mapGroup.runtimeData = {
    ...(mapGroup.runtimeData ?? {}),
    windowWidth: data.windowWidth,
    windowHeight: data.windowHeight };
  setVisible(byId("targetImage"),
    data.targetVisible,
    { target: data.target });
  const myRect = byId("myRect");
  if (myRect && data.myRect)
    myRect.runtimeData = {
      ...(myRect.runtimeData ?? {}),
      ...data.myRect };
  setVisible(byId("tipsGroup"),
    data.tipsGroupVisible,
    { type: data.type,
      summonSend: data.summonSend });
  setLabel(byId("descLabel"), data.descText,
    { flow: data.descFlow });
  for (const id of ["troopsImage",
      "guildImage"]) {
    const item = byId(id);
    if (item) item.runtimeData = {
      ...(item.runtimeData ?? {}),
      hoverTip: data.hoverTips[id] };
  }
  data.skills.forEach((s) => {
    const item = byId(`skill${s.index}`);
    if (!item) return;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      skill: s };
    if (s.icon) imageOf(s.icon);
  });
  for (const id of MAP_MAX_DEAD_NODES) {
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
  synthInto("teleportImageGroup",
    data.teleports.map((t) => ({
      id: "teleportArrow", tag: "Image",
      source: t.arrowSource,
      x: t.arrowX, y: t.arrowY,
      width: 16, height: 16,
      runtimeData: { name: t.name } })));
  synthInto("teleportNameGroup",
    data.teleports.map((t) => ({
      id: "teleportName", tag: "Label",
      text: t.name, size: t.size,
      x: t.labelX, y: t.labelY,
      width: t.nameWidth, height: 14,
      runtimeData: {
        widthEstimated: t.widthEstimated } })));
  stats.dots = data.dots.length;
  synthInto("rectGroup",
    data.dots.map((d) => ({
      id: "charDot", tag: "Image",
      source: d.source,
      x: d.x ?? 0, y: d.y ?? 0,
      width: d.width, height: d.height,
      runtimeData: { recog: d.recog,
        kind: d.kind, nanPos: d.nanPos,
        anchorOffsetX: d.anchorOffsetX,
        anchorOffsetY: d.anchorOffsetY } })));
  stats.routeDots = data.route.length;
  synthInto("routeGroup",
    data.route.map((r) => ({
      id: "routeDot", tag: "Image",
      source: r.source, x: r.x, y: r.y,
      width: 8, height: 8,
      runtimeData: {} })));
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
