// boss 目录剩余三皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百四十九步):
// MagicBossInfoShowSkin + MagicBossInfoShowSkin2
// + MagicBossInfoShowSkin3 (web/boss 目录剩余
// 三皮肤, 本步后 boss 目录收官; 本体神装/归属
// Boss 血条窗, 非外部渠道)。
// 盘点: EXML 共 615, 类名未在现有
// src/tools/slice/test/README 提及者
// 本步前 220 (含 allPlatformFuli 渠道 64
// 只登记不推进, 提及法高估剩余), 本步后
// 217 (boss 未提及 3 -> 0, 目录收官)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName/itemRendererSkinName 精确
// 引用, 不含自身 class; JS 皮肤名精确词次):
// - MagicBossInfoShowSkin (605x216, 宿主
//   app.MagicBossInfoShowView extends gIRYTi,
//   EXML 引用 0, JS 皮肤名 1/宿主类名 5):
//   gpBoss 603x148 (boss_k_1 底图、
//   bossAvatar 默认 monster_json.monhead30001
//   scale1.2、bossName「白野猪」20 色0xd2c493、
//   bossHpBar 420 bloodBarSkin5 value100);
//   gpPlayer 307x85 x298y128 touchEnabled=true
//   touchChildren=false (与另两皮肤不同)
//   (boss_json.boss_k_2、「归属者：」、
//   playerName/playerGuild 空、playerAvatar
//   source="" touchEnabled=true、playerHpBar
//   196 bloodBarSkin4 value100)。
//   无 playerHpLabel/btnBOSS/btnPlayer 三部件
//   (宿主却引用, 见 open/updatePlayerData
//   抛错怪癖)。
// - MagicBossInfoShowSkin2 (645x600, 同宿主
//   MagicBossInfoShowView, EXML 引用 0,
//   JS 皮肤名 1): gpBoss horizontalCenter0
//   top60 (kf_cyboss_hp1、bossAvatar 无默认
//   source、bossName 空 20 色0xff7700 stroke2、
//   bossHpBar 422x20 bloodBarSkin6 value0);
//   gpPlayer horizontalCenter254 top170
//   (m_m_lock_bg/m_m_lockname_bg、
//   playerAvatar 60x60 source=""、
//   playerHpBar bloodBarSkin2 value0、
//   playerName/playerGuild 空、playerHpLabel
//   空 235 居中); btnBOSS/btnPlayer 两 Group
//   (horizontalCenter -180/180 bottom250,
//   内嵌 Button 99x78 内联 Skin icon_gjsl/
//   icon_qgs, down 0.95)。
// - MagicBossInfoShowSkin3 (605x180, 宿主
//   app.MagicBossInfoShowView2 extends gIRYTi,
//   EXML 引用 0, JS 皮肤名 1/宿主类名 4):
//   gpBoss (m_m_lock_bg 84x84 scale9、
//   m_m_lockname_bg 350 scale9、bossAvatar
//   默认 m_m_lock_2 80x80、bossHpBar 350
//   bloodBarSkin2 value50、bossName「白野猪」、
//   bossHpLabel「58/199」占位); gpPlayer
//   313x66 x97y108 (同锁底图、playerAvatar
//   60x60 source=""、playerHpBar 240
//   bloodBarSkin2 value50、「归属者：」、
//   playerName/playerGuild 空、playerHpLabel
//   「58/199」占位)。无 btnBOSS/btnPlayer。
// 宿主选择 (构造时一次定死, 照录):
// - MagicBossInfoShowView 构造:
//   lockSkillId=0 (全类再未用)/isPlayMc=false/
//   snatchPlayer=false; GameMap.fubenID==23
//   才 Skin2 + percentWidth/Height=100, 否则
//   Skin + horizontalCenter=80/top=10;
//   touchEnabled=false。构造后 fubenID 变化
//   不换皮肤照录。reg yCIt.CtcxUT, 无 name。
// - MagicBossInfoShowView2 构造: 恒 Skin3,
//   horizontalCenter=0/top=100,
//   touchEnabled=false, reg 同上。
// 调用方: View 由副本进入逻辑在
// fubenID 7..13 或 23 时 ZbzdY 未开才 open,
// 否则 close; View2 由地图切换逻辑
// ZbzdY 未开才 open (秘境宝藏同段)。
// MagicBossInfoShowView 逻辑:
// - initUI: 父类 initUI + gpBoss/gpPlayer
//   visible=false (旧文不重置)。
// - open(...args 全忽略): 首行
//   btnPlayer.filters=ARRAY_GRAY_FILTER,
//   Skin 无 btnPlayer 部件 -> 抛 TypeError,
//   后续 playBossMc(btnBOSS)/四路 HFTK
//   (post_49_3 updatePlayerData、post_g_0_6
//   updateBossInfo、post_g_0_5
//   updateBossDead、post_g_0_4
//   updateSetNameColor)/PLAYER_PK_MODE 事件/
//   两钮 vKruVZ 绑定全不执行照录 (fubenID
//   7..13 走 Skin 时 open 即抛, 本层显形
//   threw/throwStage, 不「修好」)。
//   Skin2 正常序: 灰 btnPlayer、
//   playBossMc、绑四路+PK 事件+两钮
//   (每次 open 重绑照录)。
// - updateBossInfo/updateBossDead 共用扫
//   实体表 YUwhM(): 逐个取 Monster[actorId],
//   有配置且非 CharPet 者覆盖 e (最后命中
//   者胜, 非最近/非归属怪照录); Info: e 真
//   才 bossRecog=e.recog/gpBoss 显示+
//   touchEnabled/touchChildren=false/
//   bossHpBar.labelFunction=overLength 形/
//   maximum=maxHp/value=min(hp,maxHp)/
//   bossName=charName/bossAvatar=
//   "monhead"+modelid (无下划线)/bossName
//   色: nameQuality>1 时 GOODS_COLOR
//   [nameQuality-1] 真取之否则 NAME_WHITE,
//   nameQuality<=1/缺失 NAME_WHITE
//   (15856626); e 假整段不动旧值残留。
//   Dead: e 假才 gpBoss 隐藏, e 真什么都不
//   做 (不刷新血条照录)。
// - updatePlayerData: 先 btnPlayer 置灰
//   (Skin 无此部件首行即抛, 整段不执行);
//   bossBelongVo.isBelong==0 -> recog=0 +
//   gpPlayer 隐藏后 return (旧名/旧血残留)。
//   否则 recog=belong.recog; 本人归属:
//   本人 propSet 缺失直接 return (gpPlayer
//   visible 不动照录), 有则 propSet=本人 +
//   pkTextColor, btnPlayer 保持灰、不播
//   playerMc; 他人且在场景有 propSet:
//   propSet=其 + setNameTxtColor +
//   btnPlayer.filters=null + !isPlayMc 才
//   playPlayerMc; 他人不在场景/无 propSet:
//   两分支都不走 (颜色/灰/Mc 全残留) 但
//   下段照常赋。末段: gpPlayer 显示、
//   playerHpBar.labelFunction=原样 "t/e" 形
//   (与 boss 的 overLength 形不同照录)、
//   maximum=maxHp、value=currentHp
//   (不取 min, 可超 maximum 照录)、
//   playerHpLabel=currentHp+"/"+maxHp
//   (Skin 无此部件在此抛, 已赋的 visible/
//   血条保留, playerName/playerAvatar/
//   playerGuild 不赋照录)、playerName、
//   playerAvatar="name_"+job+"_"+sex、
//   playerGuild: guildName 空 -> "",
//   非空 isSbk==0 -> "<名>", 否则
//   "<名>(沙巴克)" (language_FuBen_Text16)。
// - updateSetNameColor: recog 角色在场才
//   propSet=其 + setNameTxtColor +
//   btnPlayer 去灰 + !isPlayMc 播 Mc;
//   不在场整段不动。
// - setNameTxtColor: getAACamp 真按 ZYId
//   同异 NAME_BLUE(3642619)/NAME_ORANGE
//   (15107398); 否则关注好友真取其色
//   return; 安全区 pkTextColor; 双方有
//   guildId: 同会 (getAAZY 或宣战表非空
//   -> 蓝, 否则 pk), 异会 (getAAZY 或对
//   其宣战 -> 橙, 否则 pk); 任一无会:
//   getAAZY -> GREEN_COLOR(2682369),
//   否则 pk。playerName/playerGuild 同色。
// - pkTextColor: propSet 假不动; PKState
//   真 NAME_GREY(10066329), PKValue<=50
//   NAME_WHITE, 51..100 NAME_YELLOW
//   (15066368), >100 NAME_RED(15007744)。
// - onClick: btnBOSS -> qTVCL.edcwsp()
//   (自动打 Boss 透出) + stopBossMc +
//   stopPlayerMc; btnPlayer ->
//   snatchPlayer=true 后 onClickPK; 其它
//   currentTarget 不动。onClickPK:
//   recog 假 -> 提示 language_Tips147
//   「暂时没有归属者，请攻击首领」
//   (snatchPlayer 保持 true 照录);
//   recog==本人 -> Tips146「本人是归属者
//   无法攻击」return (snatchPlayer 同样
//   保持); 否则 m_Move_Char=null +
//   postUpdateTarget(recog) + 本人
//   lockTarget=recog + post_pk() +
//   stop 两 Mc (发包只透出)。
// - updatePkMode(mode): mode==5 且
//   snatchPlayer 才再 onClickPK, 末尾恒
//   snatchPlayer=false (任何 mode 都清)。
// - playBossMc(btn): btnBOSSMc 无才
//   ObjectPool.pop MovieClip scale1
//   x48y37 touchEnabled=false addChild,
//   每次 playFileEff(RES_DIR_EFF+"xsyd",-1);
//   stopBossMc destroy+null (可重播)。
//   playPlayerMc: isPlayMc 真整段跳过,
//   假才置 true 后同法建 btnPlayerMc 播
//   xsyd; stopPlayerMc 误置 isPlayMc=true
//   (非 false 照录) + destroy+null ->
//   playerMc 全实例只播一次, 停后永不
//   重播, close 也不重置 isPlayMc。
// - close: destroy 两 Mc 并置 null, 再
//   vKruVZ(btnBOSS/onClick)+vKruVZ
//   (btnPlayer/onClick) (是重绑非 fEHj
//   解绑照录, Skin 无部件时传 undefined
//   封装行为未核 pending), removeEvent
//   PLAYER_PK_MODE, $onClose; 不重置
//   recog/bossRecog/propSet/isPlayMc/
//   snatchPlayer/旧文旧血, 重开残留。
// MagicBossInfoShowView2 逻辑:
// - initUI 同 View (两组隐藏)。
// - open: 绑六路 HFTK (post_g_0_13
//   seekShowBossInfo、post_g_0_67
//   onMonsterShow、post_g_0_5
//   onMonsterDisappear、post_g_0_6
//   onMonsterUpdate、post_g_0_7
//   onMonsterUpdate2、post_7_15
//   updatePlayerData) 后立即
//   seekShowBossInfo()。无 close 覆盖
//   (不解绑/不重置照录)。onInit 仅
//   currBossRecog=null (currBelongRecog/
//   currBossId/currBelongId 初始 undefined)。
// - seekShowBossInfo: currBossRecog=
//   getNearestMonster_magicBOSS() (范围内
//   race=Monster 且 ascriptionopen==1 的
//   最近者 recog 键, 无则 undefined),
//   currBossId/currBelongRecog/
//   currBelongId 全置 0; 有怪
//   updateBossInfo, 无怪两组隐藏
//   (旧文残留)。
// - onMonsterShow(recog): currBossRecog
//   已有整段跳过; 实体+propSet+Monster
//   配置 ascriptionopen==1 才认领并
//   updateBossInfo。onMonsterDisappear:
//   recog==currBossRecog 才重 seek。
//   onMonsterUpdate(recog): ==currBoss
//   Recog 刷 Boss, ==currBelongRecog 刷
//   玩家血 (两判独立)。onMonsterUpdate2:
//   本人 recog==currBelongRecog 才刷
//   玩家血 (getPayer 缺失会抛照录显形)。
// - updateBossInfo: 实体/propSet 缺失
//   整段不动 (gpBoss 残留); 有则
//   currBossId=actorId、bossName=charName、
//   bossHpBar value=min(hp,maxHp)/
//   maximum=maxHp、bossHpLabel=
//   overLength(hp)+"/"+overLength(maxHp)、
//   gpBoss 显示; bossAvatar/bossName 色
//   从不赋值 (恒皮肤默认 m_m_lock_2/
//   0xd2c493 照录)。Monster 配置
//   ascriptionopen==1 才看归属 id:
//   currBelongId!=a 才更新并 (a 真
//   send_7_15(a,currBossId) 发包透出,
//   a 假 gpPlayer 隐藏); a 与旧值相同
//   不重发不隐藏 (a=0 且旧值 0 时
//   gpPlayer 残留显示照录); 配置缺失/
//   ascriptionopen!=1 时 gpPlayer 全不动。
// - updatePlayerData(e): currBossRecog
//   真且 e.nBossid==currBossId 且
//   e.isBelong!=0 才整段赋 (否则全忽略,
//   isBelong=0 也不隐藏照录):
//   currBelongRecog=e.recog、playerName、
//   playerAvatar="name_"+job+"_"+sex、
//   playerGuild 同 View 沙巴克形、
//   playerHpBar value=min/maximum、
//   playerHpLabel overLength 形、gpPlayer
//   显示; 名字颜色从不赋值。
// - updatePlayerHp: currBelongRecog 角色
//   +propSet 在场才刷 playerHpBar/
//   playerHpLabel (min+overLength),
//   不在场旧血残留。
// 现行真实配置 (config.xml 本地核对,
// 不入仓; check 注入真实 Monster 表):
// Monster 共 467 行, ascriptionopen=1
// 共 11 行 (nameQuality 5 共 8/6 共 1/
// 缺失 2), modelid 全有值; 全表
// nameQuality 分布 2:98/4:33/5:28/6:33/
// 缺失 275 (无 1/3, GOODS_COLOR 下标
// nameQuality-1 现行命中 1/3/4/5)。
// check 样本取真实 ascriptionopen 行
// 合成实体喂两宿主。发包 (post_pk/
// postUpdateTarget/send_7_15) 与开窗/
// 提示/Mc/绑定只透出。
// 未核清: vKruVZ/fEHj/$onClose/HFTK
// 封装细节 (含 Skin 缺部件传 undefined
// 行为)、YUwhM 实体表键序、isRange
// 范围口径、overLength 大数格式
// (复用 forge 已核实现)、bloodBarSkin
// 2/4/5/6 展开细节 (check 展开核对)、
// CharPet 判定、concernIsFriend 颜色源。
import { resolveSource } from "./exml.mjs";
import { forgeRefiningOverLength }
  from "./forge_refining_skin_data.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null,
  extra = {}) => ({ source, text, visible, ...extra });

export const MAGIC_BOSS_INFO_COLORS = {
  NAME_WHITE: 15856626, NAME_GREY: 10066329,
  NAME_YELLOW: 15066368, NAME_RED: 15007744,
  NAME_ORANGE: 15107398, NAME_BLUE: 3642619,
  GREEN_COLOR: 2682369,
  GOODS_COLOR: [15064527, 2682369, 26367,
    16718530, 16742144, 15007744],
};
export const MAGIC_BOSS_INFO_TIPS = {
  language_Tips146: "|C:0xff7700&T:本人是归属者无法攻击|",
  language_Tips147: "|C:0xff7700&T:暂时没有归属者，请攻击首领|",
  language_FuBen_Text16: "沙巴克",
};

// 合成样本 (结构仿真实实体/配置, 非真实
// 配置; 真实 Monster 表只在 check 本地注入)
export const MAGIC_BOSS_INFO_SAMPLE_MONSTER = {
  9001: { name: "合成教主", modelid: 30098,
    nameQuality: 5, ascriptionopen: 1 },
  9002: { name: "合成小怪", modelid: 30001,
    ascriptionopen: 0 },
  9003: { name: "合成宠物", modelid: 30002,
    nameQuality: 6, ascriptionopen: 1 },
};
export const MAGIC_BOSS_INFO_SAMPLE_ENTITIES = [
  { recog: 101, charName: "合成教主", actorId: 9001,
    hp: 123456, maxHp: 200000 },
  { recog: 102, charName: "合成小怪", actorId: 9002,
    hp: 10, maxHp: 100 },
  { recog: 103, charName: "合成宠物", actorId: 9003,
    hp: 10, maxHp: 100, isPet: true },
];
export const MAGIC_BOSS_INFO_SAMPLE_BELONG = {
  isBelong: 1, recog: 201, playerName: "合成归属者",
  guildName: "合成行会", isSbk: 1, job: 1, sex: 0,
  currentHp: 8888, maxHp: 9999, nBossid: 9001,
};
export const MAGIC_BOSS_INFO_SAMPLE_SELF = {
  recog: 999,
  propSet: { actorId: 999, hp: 5000, maxHp: 6000,
    zyId: 1, guildId: 7, pkState: 0, pkValue: 0 },
};
export const MAGIC_BOSS_INFO_SAMPLE_CHAR_ROLES = {
  201: { recog: 201,
    propSet: { actorId: 201, hp: 8888, maxHp: 9999,
      zyId: 2, guildId: 8, pkState: 0, pkValue: 0 } },
};

const bossParts = (avatar, name, barValue) => ({
  gpBoss: P(),
  bossAvatar: P(avatar),
  bossName: P(null, name),
  bossHpBar: P(null, null, null,
    { value: barValue, maximum: 100 }),
});
const playerParts = (barValue, hpLabel) => ({
  gpPlayer: P(),
  playerAvatar: P(""),
  playerHpBar: P(null, null, null,
    { value: barValue, maximum: 100 }),
  playerName: P(null, ""),
  playerGuild: P(null, ""),
  ...(hpLabel === undefined ? {}
    : { playerHpLabel: P(null, hpLabel) }),
});

export const MAGIC_BOSS_INFO_SKINS = {
  MagicBossInfoShowSkin: S(605, 216,
    "app.MagicBossInfoShowView", 0, 1, {
      ...bossParts("monster_json.monhead30001",
        "白野猪", 100),
      ...playerParts(100),
    }),
  MagicBossInfoShowSkin2: S(645, 600,
    "app.MagicBossInfoShowView", 0, 1, {
      ...bossParts(null, "", 0),
      ...playerParts(0, ""),
      btnBOSS: P(),
      btnPlayer: P(),
    }),
  MagicBossInfoShowSkin3: S(605, 180,
    "app.MagicBossInfoShowView2", 0, 1, {
      ...bossParts("m_m_lock_2", "白野猪", 50),
      bossHpLabel: P(null, "58/199"),
      ...playerParts(50, "58/199"),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(MAGIC_BOSS_INFO_SKINS))
  WANT[name] = Object.keys(meta.parts);

const ctxOf = (params) => ({
  monster: params.monster === undefined
    ? MAGIC_BOSS_INFO_SAMPLE_MONSTER : params.monster,
  entities: params.entities === undefined
    ? MAGIC_BOSS_INFO_SAMPLE_ENTITIES : params.entities,
  belong: params.belong === undefined
    ? MAGIC_BOSS_INFO_SAMPLE_BELONG : params.belong,
  self: params.self === undefined
    ? MAGIC_BOSS_INFO_SAMPLE_SELF : params.self,
  charRoles: params.charRoles === undefined
    ? MAGIC_BOSS_INFO_SAMPLE_CHAR_ROLES
    : params.charRoles,
  context: params.context ?? {},
});

export function magicBossInfoSkinData({
  skin = "MagicBossInfoShowSkin2",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = MAGIC_BOSS_INFO_SKINS[skin]
    ?? MAGIC_BOSS_INFO_SKINS.MagicBossInfoShowSkin2;
  const isView2 = skin === "MagicBossInfoShowSkin3";
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true, drawState: null,
    // View 字段
    lockSkillId: 0, isPlayMc: false,
    snatchPlayer: false,
    recog: undefined, bossRecog: undefined,
    propSet: null,
    btnBossMc: false, btnPlayerMc: false,
    btnPlayerGray: null, lockTarget: null,
    // View2 字段
    currBossRecog: undefined, currBossId: undefined,
    currBelongRecog: undefined,
    currBelongId: undefined,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        textColor: null,
        value: d.value ?? null,
        maximum: d.maximum ?? null,
        labelText: null, labelFunction: null,
        filters: null };
  }
  st.skinName = skin;
  st.host = host ?? meta.host;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id)) st.assigned.push(id);
  };
  const eff = (s) => st.effects.push(s);
  const part = (id) =>
    (hosts[id] ?? true) && st.parts[id]
      ? st.parts[id] : null;
  // 宿主直引部件: 皮肤缺部件即旧版抛错点,
  // 显形 threw 并中断本事件后续赋值
  const need = (id, stage) => {
    const p = part(id);
    if (!p) {
      st.threw = true;
      st.throwStage = stage;
      eff(`抛错:${stage}部件${id}缺失透出`);
    }
    return p;
  };
  const setPart = (id, patch) => {
    const p = part(id);
    if (p) { Object.assign(p, patch); mark(id); }
    return p;
  };
  const ctx = ctxOf(params);
  const C = MAGIC_BOSS_INFO_COLORS;
  const over = forgeRefiningOverLength;
  const entityList = () => Array.isArray(ctx.entities)
    ? ctx.entities
    : Object.values(ctx.entities ?? {});
  const entityByRecog = (recog) => entityList()
    .find((e) => e && e.recog == recog) ?? null;
  const monsterRow = (actorId) =>
    ctx.monster?.[actorId] ?? null;
  const guildText = (e) => "" != e.guildName
    ? 0 == e.isSbk ? `<${e.guildName}>`
      : `<${e.guildName}>(`
        + `${MAGIC_BOSS_INFO_TIPS.language_FuBen_Text16})`
    : "";

  const pkTextColor = () => {
    if (!st.propSet) return;
    const color = st.propSet.pkState
      ? C.NAME_GREY
      : st.propSet.pkValue <= 50 ? C.NAME_WHITE
      : st.propSet.pkValue > 50
        && st.propSet.pkValue <= 100
        ? C.NAME_YELLOW : C.NAME_RED;
    setPart("playerName", { textColor: color });
    setPart("playerGuild", { textColor: color });
  };
  const setNameTxtColor = () => {
    const self = ctx.self;
    const cx = ctx.context;
    const both = (color) => {
      setPart("playerName", { textColor: color });
      setPart("playerGuild", { textColor: color });
    };
    if (cx.getAACamp) {
      both(self.propSet.zyId == st.propSet.zyId
        ? C.NAME_BLUE : C.NAME_ORANGE);
      return;
    }
    if (cx.concernFriend) {
      both(cx.concernFriend.color);
      return;
    }
    if (cx.getIsSafe) { pkTextColor(); return; }
    if (st.propSet.guildId && self.propSet.guildId) {
      if (st.propSet.guildId == self.propSet.guildId) {
        if (cx.getAAZY || cx.declareWarCount)
          both(C.NAME_BLUE);
        else pkTextColor();
      } else if (cx.getAAZY || cx.isDeclareWar)
        both(C.NAME_ORANGE);
      else pkTextColor();
    } else if (cx.getAAZY) both(C.GREEN_COLOR);
    else pkTextColor();
  };
  const playBossMc = () => {
    if (!st.btnBossMc) {
      st.btnBossMc = true;
      eff("btnBOSSMc新建addChild(btnBOSS)x48y37透出");
    }
    eff("btnBOSSMc.playFileEff(xsyd,-1)透出");
  };
  const stopBossMc = () => {
    if (st.btnBossMc) {
      st.btnBossMc = false;
      eff("btnBOSSMc.destroy透出");
    }
  };
  const playPlayerMc = () => {
    if (st.isPlayMc) {
      eff("playPlayerMc:isPlayMc真跳过透出");
      return;
    }
    st.isPlayMc = true;
    if (!st.btnPlayerMc) {
      st.btnPlayerMc = true;
      eff("btnPlayerMc新建addChild(btnPlayer)x48y37透出");
    }
    eff("btnPlayerMc.playFileEff(xsyd,-1)透出");
  };
  const stopPlayerMc = () => {
    // 旧版误置 true 非 false, 照录
    st.isPlayMc = true;
    if (st.btnPlayerMc) {
      st.btnPlayerMc = false;
      eff("btnPlayerMc.destroy透出");
    }
  };
  const setBtnPlayerGray = (gray, stage) => {
    const p = need("btnPlayer", stage);
    if (!p) return false;
    st.btnPlayerGray = gray;
    setPart("btnPlayer",
      { filters: gray ? "ARRAY_GRAY_FILTER" : null });
    return true;
  };
  const scanBoss = () => {
    let e = null;
    for (const a of entityList()) {
      if (!a) continue;
      const i = monsterRow(a.actorId);
      if (i && !a.isPet) e = a;
    }
    return e;
  };
  const onClickPK = () => {
    if (!st.recog) {
      eff(`提示:${MAGIC_BOSS_INFO_TIPS.language_Tips147}透出`);
      return;
    }
    const self = ctx.self;
    if (self && self.recog == st.recog) {
      eff(`提示:${MAGIC_BOSS_INFO_TIPS.language_Tips146}透出`);
      return;
    }
    eff("m_Move_Char=null透出");
    eff(`postUpdateTarget(${st.recog})透出`);
    st.lockTarget = st.recog;
    eff("post_pk()透出");
    stopBossMc();
    stopPlayerMc();
  };

  // ---- View2 共用段 ----
  const updatePlayerHp2 = () => {
    const e = ctx.charRoles?.[st.currBelongRecog]
      ?? entityByRecog(st.currBelongRecog);
    const ps = e?.propSet ?? e;
    if (e && ps && ps.hp !== undefined) {
      setPart("playerHpBar", {
        value: Math.min(ps.hp, ps.maxHp),
        maximum: ps.maxHp });
      setPart("playerHpLabel", {
        text: `${over(ps.hp)}/${over(ps.maxHp)}` });
    }
  };
  const updateBossInfo2 = () => {
    const e = entityByRecog(st.currBossRecog);
    if (!e || e.hp === undefined) return;
    st.currBossId = e.actorId;
    setPart("bossName", { text: e.charName });
    setPart("bossHpBar", {
      value: Math.min(e.hp, e.maxHp),
      maximum: e.maxHp });
    setPart("bossHpLabel", {
      text: `${over(e.hp)}/${over(e.maxHp)}` });
    setPart("gpBoss", { visible: true });
    const row = monsterRow(e.actorId);
    if (row && 1 == row.ascriptionopen) {
      const a = e.monsterAscriptionId ?? 0;
      if (st.currBelongId != a) {
        st.currBelongId = a;
        if (a)
          eff(`send_7_15(${a},${st.currBossId})透出`);
        else setPart("gpPlayer", { visible: false });
      }
    }
  };
  const seekShowBossInfo = () => {
    st.currBossRecog = params.nearestRecog
      ?? entityList().find((e) => e
        && 1 == monsterRow(e.actorId)?.ascriptionopen
        && !e.isPet)?.recog;
    st.currBossId = 0;
    st.currBelongRecog = 0;
    st.currBelongId = 0;
    if (st.currBossRecog) updateBossInfo2();
    else {
      setPart("gpBoss", { visible: false });
      setPart("gpPlayer", { visible: false });
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    st.branch = `${meta.host}.initUI`;
    setPart("gpBoss", { visible: false });
    setPart("gpPlayer", { visible: false });
  } else if (!isView2 && event === "open") {
    st.branch = `${meta.host}.open`;
    if (setBtnPlayerGray(true, "open.btnPlayer.filters")) {
      playBossMc();
      eff("bind:post_49_3->updatePlayerData透出");
      eff("bind:post_g_0_6->updateBossInfo透出");
      eff("bind:post_g_0_5->updateBossDead透出");
      eff("bind:post_g_0_4->updateSetNameColor透出");
      eff("addEvent:PLAYER_PK_MODE透出");
      eff("bind:btnBOSS,onClick透出");
      eff("bind:btnPlayer,onClick透出");
    }
  } else if (!isView2 && event === "updateBossInfo") {
    st.branch = `${meta.host}.updateBossInfo`;
    const e = scanBoss();
    if (e) {
      st.bossRecog = e.recog;
      setPart("gpBoss", { visible: true });
      const row = monsterRow(e.actorId);
      setPart("bossHpBar", {
        value: Math.min(e.hp, e.maxHp),
        maximum: e.maxHp,
        labelFunction: "overLength",
        labelText: `${over(Math.min(e.hp, e.maxHp))}`
          + `/${over(e.maxHp)}` });
      setPart("bossName", { text: e.charName });
      setPart("bossAvatar",
        { source: `monhead${row.modelid}` });
      const color = row.nameQuality
        && row.nameQuality > 1
        ? C.GOODS_COLOR[row.nameQuality - 1]
          ? C.GOODS_COLOR[row.nameQuality - 1]
          : C.NAME_WHITE
        : C.NAME_WHITE;
      setPart("bossName", { textColor: color });
    }
  } else if (!isView2 && event === "updateBossDead") {
    st.branch = `${meta.host}.updateBossDead`;
    if (!scanBoss())
      setPart("gpBoss", { visible: false });
  } else if (!isView2 && event === "updatePlayerData") {
    st.branch = `${meta.host}.updatePlayerData`;
    if (setBtnPlayerGray(true,
        "updatePlayerData.btnPlayer.filters")) {
      const e = ctx.belong;
      if (0 == e.isBelong) {
        st.recog = 0;
        setPart("gpPlayer", { visible: false });
      } else {
        st.recog = e.recog;
        const i = ctx.charRoles?.[e.recog] ?? null;
        const n = ctx.self;
        let earlyReturn = false;
        if (n && n.recog == e.recog) {
          if (!n.propSet) earlyReturn = true;
          else {
            st.propSet = n.propSet;
            pkTextColor();
          }
        } else if (i && i.propSet) {
          st.propSet = i.propSet;
          setNameTxtColor();
          setBtnPlayerGray(false,
            "updatePlayerData.btnPlayer.filters=null");
          if (!st.isPlayMc) playPlayerMc();
        }
        if (!earlyReturn) {
          setPart("gpPlayer", { visible: true });
          setPart("playerHpBar", {
            value: e.currentHp,
            maximum: e.maxHp,
            labelFunction: "plain",
            labelText: `${e.currentHp}/${e.maxHp}` });
          const label = need("playerHpLabel",
            "updatePlayerData.playerHpLabel.text");
          if (label) {
            setPart("playerHpLabel",
              { text: `${e.currentHp}/${e.maxHp}` });
            setPart("playerName", { text: e.playerName });
            setPart("playerAvatar",
              { source: `name_${e.job}_${e.sex}` });
            setPart("playerGuild", { text: guildText(e) });
          }
        }
      }
    }
  } else if (!isView2 && event === "updateSetNameColor") {
    st.branch = `${meta.host}.updateSetNameColor`;
    const e = ctx.charRoles?.[st.recog] ?? null;
    if (e) {
      st.propSet = e.propSet;
      setNameTxtColor();
      setBtnPlayerGray(false,
        "updateSetNameColor.btnPlayer.filters=null");
      if (!st.isPlayMc) playPlayerMc();
    }
  } else if (!isView2 && event === "onClick") {
    st.branch = `${meta.host}.onClick`;
    if (params.which === "btnBOSS") {
      eff("qTVCL.edcwsp()透出");
      stopBossMc();
      stopPlayerMc();
    } else if (params.which === "btnPlayer") {
      st.snatchPlayer = true;
      onClickPK();
    } else eff(`onClick其它:${params.which ?? "无"}不动透出`);
  } else if (!isView2 && event === "onClickPK") {
    st.branch = `${meta.host}.onClickPK`;
    onClickPK();
  } else if (!isView2 && event === "updatePkMode") {
    st.branch = `${meta.host}.updatePkMode`;
    if (5 == params.mode && st.snatchPlayer)
      onClickPK();
    st.snatchPlayer = false;
  } else if (!isView2 && event === "close") {
    st.branch = `${meta.host}.close`;
    if (st.btnBossMc) {
      st.btnBossMc = false;
      eff("btnBOSSMc.destroy透出");
    }
    if (st.btnPlayerMc) {
      st.btnPlayerMc = false;
      eff("btnPlayerMc.destroy透出");
    }
    // 旧版 close 再 vKruVZ 重绑而非解绑照录;
    // Skin 缺部件传 undefined 封装未核
    if (!part("btnBOSS") || !part("btnPlayer"))
      pend("closeRebindMissingPart");
    eff("vKruVZ(btnBOSS,onClick)重绑透出");
    eff("vKruVZ(btnPlayer,onClick)重绑透出");
    eff("removeEvent:PLAYER_PK_MODE透出");
    eff("$onClose透出");
  } else if (isView2 && event === "open") {
    st.branch = `${meta.host}.open`;
    eff("bind:post_g_0_13->seekShowBossInfo透出");
    eff("bind:post_g_0_67->onMonsterShow透出");
    eff("bind:post_g_0_5->onMonsterDisappear透出");
    eff("bind:post_g_0_6->onMonsterUpdate透出");
    eff("bind:post_g_0_7->onMonsterUpdate2透出");
    eff("bind:post_7_15->updatePlayerData透出");
    seekShowBossInfo();
  } else if (isView2 && event === "onInit") {
    st.branch = `${meta.host}.onInit`;
    st.currBossRecog = null;
  } else if (isView2 && event === "seekShowBossInfo") {
    st.branch = `${meta.host}.seekShowBossInfo`;
    seekShowBossInfo();
  } else if (isView2 && event === "onMonsterShow") {
    st.branch = `${meta.host}.onMonsterShow`;
    if (!st.currBossRecog) {
      const e = entityByRecog(params.recog);
      if (e && e.hp !== undefined) {
        const row = monsterRow(e.actorId);
        if (row && 1 == row.ascriptionopen) {
          st.currBossRecog = params.recog;
          updateBossInfo2();
        }
      }
    }
  } else if (isView2 && event === "onMonsterDisappear") {
    st.branch = `${meta.host}.onMonsterDisappear`;
    if (st.currBossRecog == params.recog)
      seekShowBossInfo();
  } else if (isView2 && event === "onMonsterUpdate") {
    st.branch = `${meta.host}.onMonsterUpdate`;
    if (st.currBossRecog == params.recog)
      updateBossInfo2();
    if (st.currBelongRecog == params.recog)
      updatePlayerHp2();
  } else if (isView2 && event === "onMonsterUpdate2") {
    st.branch = `${meta.host}.onMonsterUpdate2`;
    if (!ctx.self) {
      st.threw = true;
      st.throwStage = "onMonsterUpdate2.getPayer.recog";
      eff("抛错:getPayer缺失透出");
    } else if (st.currBelongRecog == ctx.self.recog)
      updatePlayerHp2();
  } else if (isView2 && event === "updateBossInfo") {
    st.branch = `${meta.host}.updateBossInfo`;
    updateBossInfo2();
  } else if (isView2 && event === "updatePlayerData") {
    st.branch = `${meta.host}.updatePlayerData`;
    const e = ctx.belong;
    if (st.currBossRecog && e.nBossid == st.currBossId
        && 0 != e.isBelong) {
      st.currBelongRecog = e.recog;
      setPart("playerName", { text: e.playerName });
      setPart("playerAvatar",
        { source: `name_${e.job}_${e.sex}` });
      setPart("playerGuild", { text: guildText(e) });
      setPart("playerHpBar", {
        value: Math.min(e.currentHp, e.maxHp),
        maximum: e.maxHp });
      setPart("playerHpLabel", {
        text: `${over(e.currentHp)}/${over(e.maxHp)}` });
      setPart("gpPlayer", { visible: true });
    }
  } else if (isView2 && event === "updatePlayerHp") {
    st.branch = `${meta.host}.updatePlayerHp`;
    updatePlayerHp2();
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  st.redDots = 0;
  return st;
}

export function magicBossInfoListItemsFor() {
  return () => null;
}

export function magicBossInfoSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyMagicBossInfoSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    redDots: 0,
    unassigned: data.unassigned ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  const childOf = (hostItem, id) => hostItem
    ? list.items.find(
      (i) => i.id === id
        && (i.path.startsWith(`${hostItem.path}@`)
          || i.path.startsWith(`${hostItem.path}/`)))
      ?? null
    : null;
  const setImage = (item, source) => {
    if (!item || source == null) return;
    const resolved = resIndex
      ? resolveSource(resIndex, source) : null;
    item.image = { source, resolved,
      missing: resIndex
        ? source !== "" && !resolved : null,
      sourceEmpty: source === "" };
    item.source = source;
  };
  const setBar = (bar, p) => {
    if (!bar || p.value == null) return;
    bar.runtimeData = { ...(bar.runtimeData ?? {}),
      value: p.value, maximum: p.maximum,
      labelText: p.labelText,
      labelFunction: p.labelFunction };
    const thumb = childOf(bar, "thumb");
    if (thumb && p.maximum) {
      const pct = Math.max(0, Math.min(1,
        p.value / p.maximum));
      thumb.rect = { ...thumb.rect,
        width: bar.rect.width * pct };
      thumb.runtimeData = {
        ...(thumb.runtimeData ?? {}),
        value: p.value, maximum: p.maximum, pct };
    }
    const label = childOf(bar, "labelDisplay");
    if (label && p.labelText != null && label.label)
      label.label = { ...label.label,
        text: p.labelText };
  };

  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image")
      setImage(item, p.source);
    if (p.text != null && item.label)
      item.label = { ...item.label, text: p.text,
        ...(p.textColor != null
          ? { textColor: p.textColor } : {}) };
    if (p.visible != null) item.visible = p.visible;
    if (item.tag === "ProgressBar") setBar(item, p);
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      textColor: p.textColor ?? null,
      value: p.value ?? null,
      maximum: p.maximum ?? null,
      labelText: p.labelText ?? null,
      filters: p.filters ?? null,
      visible: item.visible,
      branch: data.branch,
      threw: data.threw,
      isPlayMc: data.isPlayMc,
      btnPlayerGray: data.btnPlayerGray };
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source ?? item.source;
      if (item.tag !== "Image" || !source) continue;
      if (resolveSource(resIndex, source))
        stats.sourceHit++;
      else stats.sourceMissing++;
    }
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentPathOf = (path) => {
    let p = path;
    while (p.includes("/")) {
      p = p.slice(0, p.lastIndexOf("/"));
      if (byPath.has(p)) return p;
      const at = p.lastIndexOf("@");
      if (at > p.lastIndexOf("/")) {
        const host = p.slice(0, at);
        if (byPath.has(host)) return host;
        p = host;
      }
    }
    return null;
  };
  for (const item of list.items) {
    const parentPath = parentPathOf(item.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
