// 配置表消费层 (离线, 不连服务器): 前端 config.json (config.xml 内 zip)
// 的 StdItems / SkillConf / SkillsLevelConf / TaskDisplayConfig 四表
// + 活动三表 (ActivitiesConf/PActivitiesConf/ActivitiesShowConf 与
// Activity<type>Config 详情表) + 称号两表 (TitleConfig/
// CustomisedTitleConfig) + 时装三表 (FashionattributeConfig/
// FashionupgradeConfig/FashionsetConfig) + 兵魂七表
// (soulWptableConfig/soulWeaponLorderConfig/
// soulWeaponLvConfig/soulWeaponstarConfig/
// soulWpRefiningConfig/soulWpReplaceConfig/soulWpViewConfig)
// + 成就/勋章三表 (AchievePageConfig/AchieveConfig/MedalConfig)
// + 商店四表 (ShopConfig/ShopnameConfig/ShoptagConfig/
//   NumericalIcon) + SuitConfig (打宝页签套装名)
// + 转生/经脉四表 (ExchangCircleConfig/MeridiansConfig/
//   MeridiansSetConfig/CircleLevel) + 祝福两表
//   (BlessConfig/BlesseConstConfig) + 强化七表
//   (EquipStrengthenConfig/FourStarsConfig/
//   SpecialRingConfig/RingBuyJobConfig/
//   RingTabConfig/WordFormulaConfig/
//   AttrLookupConfig) + Boss 五表
//   (BossConfig/ShenZhuangBossConfig/Monster/
//   Scenes/Props) + 神魔四表
//   (demonsbodyConfig/demonslevelConfig/
//   demonsconstConfig/DemonsReplaceConfig)
//   + 仓库一表 (WarehouseConfig 扁平对象)
//   + 全局十表 (SystemOpen/SystemOpenMain/
//   LevelUpExp/OfficeConfig/PopupConfig/
//   GetItemRouteConfig/MoneytreeconstConfig/
//   OnlineTimeRewardConfig/LevelBlueDiamondConfig/
//   BlueDiamondDailyConfig)
//   + 副本四表 (StaticFubens/FubenType1Conf/
//   FubenType2Conf/FubenType3Conf)
//   + 设置两表 (ItemSettingConfig/
//   RecyclingSettingConfig)
//   + 锻造十一表 (MergeTotal/
//   MergeConfig/ItemMergeConfig/
//   ForgeBaseConfig/ForgeConfig/
//   YBrecoverConfig/Refining
//   materialsConfig/Refining
//   ReplaceConfig/RefiningBase
//   Config/UpstarConfig/Upstar
//   PriceConfig) + BagRemain
//   Config + 交易行两表
//   (TradeLineConfig/
//   editionConf, taxconfig
//   见私人交易) + 宠物一表
//   (lootPetConfig) + 规则一表
//   (RuleConf) + 4366 福利两表
//   (Platform4366Config/
//   Login4366Config)
// -> 物品/技能名与图标资源名、任务显示文案、活动类型/名/红点色、
// 称号名/描述/图标/有效期, 供背包面板、HUD 技能栏、任务/活动/
// 称号/兵魂/成就/商店/转生经脉/祝福/强化/Boss/神魔/仓库/全局/副本/设置/锻造/交易行/宠物 面板渲染。配置本体不入仓
// (公开仓), 调用方负责拿到
// config.json 对象后传入 (浏览器解 zip / 本地读文件)。
// TaskDisplayConfig[taskID][taskState] 行: name/task/description
// 富文本, tasktype 0 主线 1 支线, npcid/mark 任务 NPC 标记,
// flyshoes 飞鞋, award 奖励 (type 区分物品/货币)。
//
// 证据 (旧客户端 main.min):
// - app.ItemBase.dataChanged: StdItems[wItemId] 取 showQuality 拼
//   "quality_"+q 作格子底、icon+"" 作图标资源名、btCount>1 才显示
//   数量、wStar>0 显示 "+星数"、topLine 非空显示极品标记、
//   iseffect 拼 "yan_"+iseffect、itemEff 播 "eff_zb"+itemEff。
// - StdItems 表内 showQuality 缺省即 0 (app.StdItems getter 默认 0)。
// - SkillConf[id].name 为技能名 (部分怪技能 name 为空);
//   SkillsLevelConf[id][level].skillName 为图标资源名
//   (如 skillicon_zs7), cooldownTime 为该级 CD 毫秒。
// 图标资源名到实际文件的解析走资源清单 (后续资源分发层), 本层只
// 透出资源名, 与旧客户端 source 赋值一致, 不猜路径。

import { blessStarLevel } from "./bless.mjs";

export class ConfigTables {
  // raw: config.json 解析后的对象 (表名 -> {id字符串: 行});
  // 缺表按空表处理不崩 (旧表漂移时渲染层降级为未知物品)。
  constructor(raw = {}) {
    this.items = new Map();
    for (const row of Object.values(raw.StdItems ?? {})) {
      if (row?.id != null) this.items.set(row.id, row);
    }
    // StdItems 缺表与空表区分
    // (UseBossBoxView 读行缺失
    // 抛错, 第六十二步 stdItemRow)
    this.stdItemsMissing =
      !(raw.StdItems
        && typeof raw.StdItems === "object");
    // 交易配置: taxconfig 扁平对象
    // (私人交易 sys13 用 Jiaodemand/
    // rule2/tax; 交易行 sys27 用
    // rule1/cost/duty 等, 同表透出)。
    this.tax = (raw.taxconfig
      && typeof raw.taxconfig === "object")
      ? raw.taxconfig : null;
    // 交易行配置 (sys27):
    // TradeLineConfig[id]{id,name}
    // 购买分类页签 (真实 7 行
    // id0-6); editionConf 扁平
    // 对象 (Button 交易额度
    // 开关, 真实 Button0)。
    // 缺表存 null 与空表区分。
    // 真实 config 核见
    // trade_line.mjs 头注。
    this.tradeLineConf =
      (raw.TradeLineConfig
       && typeof raw.TradeLineConfig
          === "object")
        ? raw.TradeLineConfig : null;
    this.editionConf =
      (raw.editionConf
       && typeof raw.editionConf
          === "object")
        ? raw.editionConf : null;
    // 设置配置 (sys17): ItemSetting
    // Config[idx]{idx,type,itemid,
    // openday?,value1,value2} 724 行;
    // RecyclingSettingConfig[组][idx]
    // {id,idx,optionid,name,title,
    // tips,showQuality,itemlevel,
    // value,ShowLimit?,VipLV?,
    // Titletips?} 4 组 60 行。
    // 缺表存 null 与空表区分 (旧
    // getItems 配置缺失整组不写,
    // getRecycle 存空对象)。真实
    // config 核见 setting.mjs 头注。
    this.itemSettingConfRows =
      (raw.ItemSettingConfig
       && typeof raw.ItemSettingConfig
          === "object")
        ? Object.values(raw.ItemSettingConfig)
            .filter((r) => r
              && typeof r === "object"
              && r.idx != null)
            .sort((a, b) => a.idx - b.idx)
        : null;
    this.recyclingSettingConfRows =
      (raw.RecyclingSettingConfig
       && typeof raw.RecyclingSettingConfig
          === "object")
        ? Object.values(
            raw.RecyclingSettingConfig)
            .flatMap((g) => (g
              && typeof g === "object")
              ? Object.values(g) : [])
            .filter((r) => r
              && typeof r === "object"
              && r.optionid != null)
            .sort((a, b) =>
              a.optionid - b.optionid)
        : null;
    // 设置面板 1:1 另三表 (2026-12-27
    // 第三十六步): BasicsSettingmConfig
    // {1-8/showPet:{value,tips},
    // previlege:{name,pos,tips},
    // skills1/2/3:[{skillId,pos,tips}]}
    // (真实 13 键, skills 战3/法1/道1);
    // SystemSettingmConfig[1-12]
    // {value,tips?}; ItemTypeConfig
    // [0-6]{id,pagename} 物品下拉页。
    // Recycling 原始分组另存 (回收页
    // 按组首行 id/title/Titletips)。
    const objOrNull = (v) => (v
      && typeof v === "object") ? v : null;
    this.basicsSettingConf =
      objOrNull(raw.BasicsSettingmConfig);
    this.systemSettingConf =
      objOrNull(raw.SystemSettingmConfig);
    this.itemTypeConf =
      objOrNull(raw.ItemTypeConfig);
    this.recyclingSettingConf =
      objOrNull(raw.RecyclingSettingConfig);
    // 锻造配置 (sys19): 十一表 +
    // BagRemainConfig 原样存引用
    // (行字段透出在 forge* 方法),
    // 缺表存 null 与空表区分。
    // 真实 config 核见 forge.mjs
    // 头注 (MergeTotal 8/Merge
    // Config 33/ItemMerge 279/
    // YBrecover 9/Refining
    // materials 223/Upstar
    // 391x13 等)。
    this.forgeRaw = {};
    for (const name of [
      "MergeTotal", "MergeConfig",
      "ItemMergeConfig",
      "ForgeBaseConfig", "ForgeConfig",
      "YBrecoverConfig",
      "RefiningmaterialsConfig",
      "RefiningReplaceConfig",
      "RefiningBaseConfig",
      "UpstarConfig",
      "UpstarPriceConfig",
      "BagRemainConfig",
    ]) {
      const t = raw[name];
      this.forgeRaw[name] =
        (t && typeof t === "object")
          ? t : null;
    }
    // 宠物配置 (sys34/35):
    // lootPetConfig[type][id]
    // {id,type,attr,icon,
    // nameIcon,PetName,PetStr,
    // PetTime,nDropPetLoot
    // Distance} (真实 4 类
    // type1-4 每类 5 行)。
    // 缺表存 null 与空表区分。
    // 真实 config 核见
    // pet_setting.mjs 头注。
    this.lootPetConf =
      (raw.lootPetConfig
       && typeof raw.lootPetConfig
          === "object")
        ? raw.lootPetConfig : null;
    // 规则配置 (RuleView): RuleConf[id]
    // {id,ruleContent} (真实 112 行
    // id 1-112)。缺表存 null 与空表
    // 区分, 核见 rule_skin_data.mjs。
    this.ruleConf =
      (raw.RuleConf
       && typeof raw.RuleConf === "object")
        ? raw.RuleConf : null;
    // 自动复活配置 (AutoReviveWin):
    // ReliveConfig[idx] {idx,autoType,
    // limit,description,VipRevive,
    // expire,RecoverRatio,selectInfo
    // [{type,consume?{type,id,count},
    // hp,mp,limit}]} (真实 19 行
    // idx1-19)。缺表存 null 与空表
    // 区分, 核见
    // auto_revive_skin_data.mjs。
    this.reliveConf =
      (raw.ReliveConfig
       && typeof raw.ReliveConfig
          === "object")
        ? raw.ReliveConfig : null;
    // 狂暴配置 (ViolentStateWin):
    // RageconstConfig 扁平对象
    // {title1,title2,text1[],text2[],
    // RageCardLv,RagePrice[{type,id,
    // count}]} (真实 title1 毁灭文案/
    // title2 开启狂暴, text1 五条规则/
    // text2 六条收益, RageCardLv2
    // 绿卡, RagePrice 仅一档 type4
    // 元宝150)。缺表存 null 与空表
    // 区分, 核见
    // violent_skin_data.mjs。
    this.rageConfRaw =
      (raw.RageconstConfig
       && typeof raw.RageconstConfig
          === "object")
        ? raw.RageconstConfig : null;
    // NPC 功能配置 (WashRedNameView):
    // NpcFunctions[id] {id,funcType,
    // param1,param2,param3} (真实
    // 139 行, 仅 id15 param3 为洗红名
    // 两档 pkval/consume/limitday)。
    // 缺表存 null 与空表区分, 核见
    // wash_red_name_skin_data.mjs。
    this.npcFunctionsRaw =
      (raw.NpcFunctions
       && typeof raw.NpcFunctions
          === "object")
        ? raw.NpcFunctions : null;
    this.npcFunctionsMissing =
      !this.npcFunctionsRaw;
    // 沙巴克奖励配置 (ShabakRewards-
    // Win): NoticeConfig[id]
    // {showreward:[{type,id,count}],
    // ActivityID,position,noticetips}
    // (真实仅 id4 一行三件奖励)。
    // 缺表存 null 与空表区分, 核见
    // shabak_rewards_skin_data.mjs。
    this.noticeConfRaw =
      (raw.NoticeConfig
       && typeof raw.NoticeConfig
          === "object")
        ? raw.NoticeConfig : null;
    this.noticeConfigMissing =
      !this.noticeConfRaw;
    // NPC 主窗配置 (NpcView): Npc[id]
    // {name,talk,lookRewardStr,
    // lookRewardDesc,funcGroup[]}
    // (真实 227 行, talk138/look30/
    // funcGroup113, look 行 name 多
    // 为空串); FunExhibitionConfig
    // [id]{funName,view} (真实 28);
    // ShowActivityidConfig[id]
    // {btnName,actIDArr} (真实 6);
    // NpcTransConf[id]{sName,nLevel,
    // zsLevel,openDay,displayLevel,
    // displayZsLevel,displayDay,
    // random,Consumelist} (真实 238)。
    // 缺表存 null 与空表区分, 核见
    // npc_skin_data.mjs。
    const rawObj = (v) =>
      (v && typeof v === "object")
        ? v : null;
    this.npcConfRaw = rawObj(raw.Npc);
    this.npcConfigMissing =
      !this.npcConfRaw;
    this.funExhibitionConf =
      rawObj(raw.FunExhibitionConfig);
    this.showActivityConf =
      rawObj(raw.ShowActivityidConfig);
    this.npcTransConf =
      rawObj(raw.NpcTransConf);
    // 充值主窗配置 (RechargeView):
    // ProdItemMapConf[pfID] 为档位行
    // 对象 {ProdId,price,ItemName,
    // description,ItemId,currency}
    // (真实 31 组每组 8/10 行);
    // RechargeConf[ItemId]{Num,ItemId}
    // (真实 33 行)。缺表存 null 与
    // 空表区分, 核见
    // recharge_skin_data.mjs。
    this.prodItemMapConf =
      rawObj(raw.ProdItemMapConf);
    this.rechargeConf =
      rawObj(raw.RechargeConf);
    this.rechargeConfigMissing =
      !this.prodItemMapConf
      || !this.rechargeConf;
    // 膜拜配置 (WorshipWin): Worship-
    // MainConfig[id] {id,name,back-
    // ground,Reward} (真实 6 行 id
    // 1-6); WorshipCommonConfig[actID]
    // {id,rankid,rewards,cost1,cost2,n}
    // (真实 5/36 两行, 本窗不读)。
    // 缺表存 null 与空表区分, 核见
    // worship_skin_data.mjs。
    this.worshipMainConf =
      (raw.WorshipMainConfig
       && typeof raw.WorshipMainConfig
          === "object")
        ? raw.WorshipMainConfig : null;
    // 排行榜配置 (RankView): Rank-
    // Config 扁平 {openlv,loadlv}
    // (真实 openlv25/loadlv30);
    // ranktitleconfig[type][rank]
    // {pictips,tips,rank,enRankLevel}
    // (真实 type 1/2/3/5/6/7 各
    // rank 1-10 共 60 行, 无 type0/4);
    // MonthCardConfig[id]
    // {superRightLV,...} 供 VipData
    // .getVipConfig 折 vipConfig
    // (superRightLV>-1 入表, 真实
    // 13 行中 1-7 七档)。缺表存
    // null 与空表区分, 核见
    // rank_skin_data.mjs。
    this.rankConfRaw =
      (raw.RankConfig
       && typeof raw.RankConfig
          === "object")
        ? raw.RankConfig : null;
    this.rankTitleConf =
      (raw.ranktitleconfig
       && typeof raw.ranktitleconfig
          === "object")
        ? raw.ranktitleconfig : null;
    this.monthCardConf =
      (raw.MonthCardConfig
       && typeof raw.MonthCardConfig
          === "object")
        ? raw.MonthCardConfig : null;
    // 飞鞋配置 (FlyShoesView):
    // FlyTable[id]{id,name,cost,
    // hidden?,map:[{id}]} 页签
    // (真实 7 行, 5/7 hidden);
    // FlyLevel[id]{id,name,cost,
    // level/circle/day 显示门槛,
    // openlevel/opencircle/openday
    // 解锁门槛, yuanbao 充值门槛,
    // destination} 目的地 (真实
    // 82 行, 页签引用 37)。缺表
    // 存 null 与空表区分, 核见
    // flyshoes_skin_data.mjs。
    this.flyTableConf =
      (raw.FlyTable
       && typeof raw.FlyTable
          === "object")
        ? raw.FlyTable : null;
    this.flyLevelConf =
      (raw.FlyLevel
       && typeof raw.FlyLevel
          === "object")
        ? raw.FlyLevel : null;
    // VIP 特权详情配置 (VipView.
    // showVipList): privilegeLevel-
    // Config[idx]{idx,tequan,baika,
    // lvka,lanka,zika,chengka,tips}
    // 五卡对照行 (真实 23 行, 值
    // 数字 1/2 与字符串混排)。
    // MonthCardConfig 见上 (VipData
    // 折 superRightLV 1-7 七档)。
    // 缺表存 null 与空表区分, 核见
    // vip_skin_data.mjs。
    this.privilegeLevelConf =
      (raw.privilegeLevelConfig
       && typeof raw.privilegeLevelConfig
          === "object")
        ? raw.privilegeLevelConfig : null;
    // 4366 福利配置 (FuLi4366Win):
    // Platform4366Config 扁平对象
    // {reward1..4/rewardClient:
    // [{type,id,count}]} (reward1
    // 微信/reward2 手机/reward3
    // 认证/reward4 加群悬停/
    // rewardClient 微端窗),
    // Login4366Config[id]{day,
    // reward:[{type,id,count}]}
    // 登录礼行。真实 config 两表
    // 均为空对象 {} (渠道配置
    // 已清), 缺表存 null 与空表
    // 区分, 核见
    // fuli4366_skin_data.mjs。
    this.platform4366Conf =
      (raw.Platform4366Config
       && typeof raw.Platform4366Config
          === "object")
        ? raw.Platform4366Config : null;
    this.login4366Conf =
      (raw.Login4366Config
       && typeof raw.Login4366Config
          === "object")
        ? raw.Login4366Config : null;
    this.skills = new Map();
    for (const row of Object.values(raw.SkillConf ?? {})) {
      if (row?.id != null) this.skills.set(row.id, row);
    }
    // BuffConf: id -> 行 (icon/iconshow/name/type/group),
    // MainBottom buff 列表分流与图标用 (见 main_bottom_data)
    this.buffs = new Map();
    for (const row of Object.values(raw.BuffConf ?? {})) {
      if (row?.id != null) this.buffs.set(row.id, row);
    }
    this.skillLevels = new Map(); // skillId -> Map(level -> row)
    for (const [id, byLevel] of Object.entries(raw.SkillsLevelConf ?? {})) {
      const levels = new Map();
      for (const row of Object.values(byLevel ?? {})) {
        if (row?.level != null) levels.set(row.level, row);
      }
      if (levels.size) this.skillLevels.set(Number(id), levels);
    }
    this.taskDisplay = new Map(); // taskID -> Map(taskState -> row)
    for (const [id, byState] of
         Object.entries(raw.TaskDisplayConfig ?? {})) {
      const states = new Map();
      for (const row of Object.values(byState ?? {})) {
        if (row?.state != null) states.set(row.state, row);
      }
      if (states.size) this.taskDisplay.set(Number(id), states);
    }
    // 活动提示行 (旧 VrAZQ.getActTaskDataArr 遍历
    // ActivityPromptConfig, 整数键序即 for..in 序):
    // type1 活动次数/2 Boss 次数/3 直推/4 开放条件。
    this.activityPromptRows = Object.values(
      raw.ActivityPromptConfig ?? {})
      .filter((r) => r && typeof r === "object");
    // 活动入口页签 (旧 ActivityCopiesMgr.getFbTab 遍历
    // ActivityAscriptionConf, 整数键序即 for..in 序; 行含
    // name/sortact/timeType/source/activityid/actdesc/
    // closelimit) + 活动通知 (旧 ActivityTabView
    // getStateTxtByType type3 查 ActivityNoticeConfig[1]
    // [activityid].TimeDetail/isOpenNeed)。缺表 null
    // 与空表区分 (赋值层计数显形)。
    this.activityCopiesTabRows =
      raw.ActivityAscriptionConf
        && typeof raw.ActivityAscriptionConf
          === "object"
        ? Object.values(
            raw.ActivityAscriptionConf)
            .filter((r) => r
              && typeof r === "object")
        : null;
    this.activityNoticeRows =
      raw.ActivityNoticeConfig?.[1]
        && typeof raw.ActivityNoticeConfig[1]
          === "object"
        ? raw.ActivityNoticeConfig[1] : null;
    // 福利页签行 (旧
    // VlaoF.ActivityWelfareConf,
    // 行含 Id/actId/name/view;
    // OnlineRewardsManager.
    // checkCanShow 按 actId 找行);
    // 缺表 null 与空表区分。
    this.activityWelfareRows =
      raw.ActivityWelfareConf
        && typeof raw.ActivityWelfareConf
          === "object"
        ? Object.values(
            raw.ActivityWelfareConf)
            .filter((r) => r
              && typeof r === "object")
        : null;
    // 活动配置: 三表按旧 getActivitConf 顺序查 (Activities >
    // PActivities > ActivitiesShow), 行含 Id/ActivityType/
    // description/bg/isClosed; 详情表 Activity<type>Config[id]
    // 含 name/buttoncolor 等 (部分表为嵌套结构, 只取直行)。
    this.activityConfs = [raw.ActivitiesConf ?? {},
                          raw.PActivitiesConf ?? {},
                          raw.ActivitiesShowConf ?? {}]
      .map((t) => {
        const m = new Map();
        for (const row of Object.values(t)) {
          if (row?.Id != null) m.set(row.Id, row);
        }
        return m;
      });
    this.activityDetail = new Map(); // type -> Map(id -> row)
    // 详情表本体 (旧 getActivityConfig 整表回退用:
    // Activity21Config 为扁平表, phaseAward 在表上)
    this.activityDetailTables = new Map();
    for (const [name, table] of Object.entries(raw)) {
      const m = /^Activity(\d+)Config$/.exec(name);
      if (!m || !table || typeof table !== "object") continue;
      this.activityDetailTables.set(Number(m[1]), table);
      const rows = new Map();
      for (const [id, row] of Object.entries(table)) {
        if (row && typeof row === "object") rows.set(Number(id), row);
      }
      if (rows.size) this.activityDetail.set(Number(m[1]), rows);
    }
    // 称号配置: TitleConfig (普通) / CustomisedTitleConfig
    // (自定义), 行含 titleName/titleDesc/icon/titleTime
    // (0=永久)/displayType/effect/attr[{type,value}]。
    this.titleConfs = { title: new Map(), custom: new Map() };
    for (const [track, table] of [["title", raw.TitleConfig],
                                  ["custom", raw.CustomisedTitleConfig]]) {
      for (const row of Object.values(table ?? {})) {
        if (row?.id != null) this.titleConfs[track].set(row.id, row);
      }
    }
    // 时装配置: FashionattributeConfig[type][id] 行含
    // type/tabImg/name/con/display/wear/consume/itemId;
    // FashionupgradeConfig[id][lv] 行含 consume/attribute;
    // FashionsetConfig {cover,openlv,serveropenday}。
    this.fashionConfs = new Map(); // id -> row
    this.fashionByType = new Map(); // type -> [row] id 升序
    for (const byId of Object.values(
           raw.FashionattributeConfig ?? {})) {
      for (const row of Object.values(byId ?? {})) {
        if (row?.id == null) continue;
        this.fashionConfs.set(row.id, row);
        if (!this.fashionByType.has(row.type))
          this.fashionByType.set(row.type, []);
        this.fashionByType.get(row.type).push(row);
      }
    }
    for (const rows of this.fashionByType.values())
      rows.sort((a, b) => a.id - b.id);
    this.fashionUpgrades = new Map(); // id -> Map(lv -> row)
    for (const [id, byLv] of
         Object.entries(raw.FashionupgradeConfig ?? {})) {
      const levels = new Map();
      for (const row of Object.values(byLv ?? {})) {
        if (row?.lv != null) levels.set(row.lv, row);
      }
      if (levels.size) this.fashionUpgrades.set(Number(id), levels);
    }
    const fset = raw.FashionsetConfig ?? {};
    this.fashionCover = Array.isArray(fset.cover) ? fset.cover : null;
    this.fashionSet = { openlv: fset.openlv ?? null,
                        serveropenday: fset.serveropenday ?? null };
    // 兵魂配置: soulWptableConfig[type] 行含 type/tabImg/
    // wpeff/ruleid/wpname (图片名非文字); 阶/级/星三表
    // [pos][lv|level]; soulWpRefiningConfig[pos];
    // soulWpReplaceConfig[1升星/2洗炼][pos][itemid];
    // soulWpViewConfig[type] 页签视图行。
    this.soulTabs = new Map(); // type -> row
    for (const [type, row] of
         Object.entries(raw.soulWptableConfig ?? {})) {
      if (row && typeof row === "object")
        this.soulTabs.set(row.type ?? Number(type), row);
    }
    const soulLevels = (table, lvField) => {
      const byPos = new Map(); // pos -> Map(lv -> row)
      for (const [pos, byLv] of Object.entries(table ?? {})) {
        const levels = new Map();
        for (const row of Object.values(byLv ?? {})) {
          if (row?.[lvField] != null) levels.set(row[lvField], row);
        }
        if (levels.size) byPos.set(Number(pos), levels);
      }
      return byPos;
    };
    this.soulOrderRows = soulLevels(raw.soulWeaponLorderConfig, "lv");
    this.soulLevelRows = soulLevels(raw.soulWeaponLvConfig, "lv");
    this.soulStarRows = soulLevels(raw.soulWeaponstarConfig, "level");
    this.soulRefining = new Map(); // pos -> row
    for (const [pos, row] of
         Object.entries(raw.soulWpRefiningConfig ?? {})) {
      if (row && typeof row === "object")
        this.soulRefining.set(row.type ?? Number(pos), row);
    }
    this.soulReplace = new Map(); // kind -> Map(pos -> [row] idx 升序)
    for (const [kind, byPos] of
         Object.entries(raw.soulWpReplaceConfig ?? {})) {
      const posMap = new Map();
      for (const [pos, byItem] of Object.entries(byPos ?? {})) {
        const rows = Object.values(byItem ?? {})
          .filter((r) => r && typeof r === "object")
          .sort((a, b) => (a.idx ?? 0) - (b.idx ?? 0));
        if (rows.length) posMap.set(Number(pos), rows);
      }
      if (posMap.size) this.soulReplace.set(Number(kind), posMap);
    }
    this.soulTabViews = new Map(); // type -> row
    for (const [type, row] of
         Object.entries(raw.soulWpViewConfig ?? {})) {
      if (row && typeof row === "object")
        this.soulTabViews.set(row.type ?? Number(type), row);
    }
    // 成就/勋章配置: AchievePageConfig[id]{id,page};
    // AchieveConfig[page][id] 行含 name/achievement/
    // parameter1/preachievement/type1/award;
    // MedalConfig[level] 行含 medal/nextmedal/
    // nextlevel/openday/circle/popularity/needitem/
    // achievementid (满级行多字段缺省)。
    this.achievePages = new Map(); // id -> row
    for (const row of Object.values(raw.AchievePageConfig ?? {})) {
      if (row?.id != null) this.achievePages.set(row.id, row);
    }
    this.achieveByPage = new Map(); // page -> Map(id -> row)
    this.achieveById = new Map(); // id -> row (跨页首行)
    for (const [page, byId] of
         Object.entries(raw.AchieveConfig ?? {})
           .sort((a, b) => Number(a[0]) - Number(b[0]))) {
      const rows = new Map();
      for (const row of Object.values(byId ?? {})) {
        if (row?.id == null) continue;
        rows.set(row.id, row);
        // 旧 getAchieveConf 按页键升序迭代取首个命中
        if (!this.achieveById.has(row.id))
          this.achieveById.set(row.id, row);
      }
      if (rows.size) this.achieveByPage.set(Number(page), rows);
    }
    this.medalRows = new Map(); // level -> row
    for (const row of Object.values(raw.MedalConfig ?? {})) {
      if (row?.level != null) this.medalRows.set(row.level, row);
    }
    // 商店配置: ShopConfig[type][Tabshop][shopid] 行含
    // shop{type,id,count}/price{type,id,count}/
    // batchbuy?/Maxbatchbuy?/daylimit/guildLevel?;
    // ShopnameConfig[type]{shopname,costtype};
    // ShoptagConfig[type][Tabshop]{name,tabname,
    // title?,sctype,dealtype}; NumericalIcon[type]
    // {id,name,icon} 货币/数值物品名与图标;
    // SuitConfig[id]{name,equip{pos:{id}}} 打宝
    // 页签 (shopSmallType=6) 套装名查表用。
    this.shopRows = new Map(); // type -> Map(tab -> Map(id -> row))
    for (const [type, byTab] of Object.entries(raw.ShopConfig ?? {})) {
      const tabs = new Map();
      for (const [tab, byId] of Object.entries(byTab ?? {})) {
        const rows = new Map();
        for (const row of Object.values(byId ?? {})) {
          if (row?.shopid != null) rows.set(row.shopid, row);
        }
        if (rows.size) tabs.set(Number(tab), rows);
      }
      if (tabs.size) this.shopRows.set(Number(type), tabs);
    }
    this.shopNames = new Map(); // type -> row
    for (const [type, row] of
         Object.entries(raw.ShopnameConfig ?? {})) {
      if (row && typeof row === "object")
        this.shopNames.set(row.shoptype ?? Number(type), row);
    }
    this.shopTags = new Map(); // type -> [row] Tabshop 升序
    for (const [type, byTab] of
         Object.entries(raw.ShoptagConfig ?? {})) {
      const rows = Object.values(byTab ?? {})
        .filter((r) => r && typeof r === "object")
        .sort((a, b) => (a.Tabshop ?? 0) - (b.Tabshop ?? 0));
      if (rows.length) this.shopTags.set(Number(type), rows);
    }
    this.numericalIcons = new Map(); // type -> row
    for (const [type, row] of
         Object.entries(raw.NumericalIcon ?? {})) {
      if (row && typeof row === "object")
        this.numericalIcons.set(Number(type), row); // 按 type 键查 (旧 NumericalIcon[type])
    }
    this.suitRows = Object.values(raw.SuitConfig ?? {})
      .filter((r) => r && typeof r === "object");
    // 行会配置: GuildBuildConfig[type][level]
    // {guillvlimit,type,level,cost} (真实 3 类各
    // 1-5 级); GuildLogConfig[logType]{id,
    // logContent 模板 {{key}} + 富文本标记};
    // GuildConfig 扁平对象 (buildMaxNum=5 等)。
    // 缺表存 null 与空表区分 (行会面板赋值层
    // 缺行计数显形, 见 guild_skin_data.mjs)。
    this.guildBuildConf =
      (raw.GuildBuildConfig
       && typeof raw.GuildBuildConfig === "object")
        ? raw.GuildBuildConfig : null;
    this.guildLogConf =
      (raw.GuildLogConfig
       && typeof raw.GuildLogConfig === "object")
        ? raw.GuildLogConfig : null;
    this.guildConf =
      (raw.GuildConfig
       && typeof raw.GuildConfig === "object")
        ? raw.GuildConfig : null;
    // 转生/经脉配置: ExchangCircleConfig[type]
    // {type,value,useLimit,cost 标量}; MeridiansConfig
    // [level]{level,circle,attrs,cost?[{type,id,
    // count}]}; MeridiansSetConfig 扁平对象 {limit,
    // equipOpen{openDay},...} 非行表; CircleLevel
    // [level]{levellimit,openday,costlevel,item1/2/3
    // ({type,id,count} 或 []),attrs}。
    this.exchangeRows = new Map(); // type -> row
    for (const [type, row] of
         Object.entries(raw.ExchangCircleConfig ?? {})) {
      if (row && typeof row === "object")
        this.exchangeRows.set(row.type ?? Number(type), row);
    }
    this.meridiansRows = new Map(); // level -> row
    for (const row of Object.values(raw.MeridiansConfig ?? {})) {
      if (row?.level != null) this.meridiansRows.set(row.level, row);
    }
    const mset = raw.MeridiansSetConfig ?? {};
    this.meridiansSet = {
      limit: mset.limit ?? null,
      equipOpen: mset.equipOpen ?? null,
      equipOpenBS: mset.equipOpenBS ?? null,
      openLimit: mset.openLimit ?? null,
    };
    this.circleLevelRows = new Map(); // level -> row
    for (const row of Object.values(raw.CircleLevel ?? {})) {
      if (row?.level != null)
        this.circleLevelRows.set(row.level, row);
    }
    // 祝福配置: BlessConfig[level]{level,
    // needBlessValue,blessdown,attrs[{type,value}]};
    // BlesseConstConfig 扁平对象 {blessone,
    // blessten,itemid,openlv} 非行表。BlessLuck/
    // BlessLucklevel 是 VO 类不是配置表 (真实
    // config 无此二表)。
    this.blessRows = new Map(); // level -> row
    for (const row of Object.values(raw.BlessConfig ?? {})) {
      if (row?.level != null) this.blessRows.set(row.level, row);
    }
    const bconst = raw.BlesseConstConfig ?? {};
    this.blessConst = {
      blessone: bconst.blessone ?? null,
      blessten: bconst.blessten ?? null,
      itemid: bconst.itemid ?? null,
      openlv: bconst.openlv ?? null,
    };
    // 强化配置: 四表 [pos][lv] (Equip/Four/
    // Special/WordFormula), RingBuyJob
    // [pos][lv][job], RingTab[id] 扁平。
    // 真实 config 核见 strengthen.mjs 头注。
    const nestedLv = (table) => {
      const byPos = new Map();
      for (const [pos, byLv] of Object.entries(table ?? {})) {
        const levels = new Map();
        for (const row of Object.values(byLv ?? {})) {
          if (row?.lv != null) levels.set(row.lv, row);
        }
        if (levels.size) byPos.set(Number(pos), levels);
      }
      return byPos;
    };
    // 属性查表 AttrLookupConfig[id] 扁平对象
    // (旧 StrengthenView 活路径取 [1].name
    // [{equipid,equippc{equippcid,equipname}}]
    // 与 [1].attrnew [{des,att[type..]}];
    // [2].attr/[3].name 供四象/特戒, 本层只存
    // 原行不解释)。真实 config 核: 3 行。
    this.attrLookupRows = new Map(); // id -> row
    for (const [id, row] of
         Object.entries(raw.AttrLookupConfig ?? {})) {
      if (row && typeof row === "object")
        this.attrLookupRows.set(Number(id), row);
    }
    this.strengthenConfs = {
      equip: nestedLv(raw.EquipStrengthenConfig),
      four: nestedLv(raw.FourStarsConfig),
      special: nestedLv(raw.SpecialRingConfig),
      word: nestedLv(raw.WordFormulaConfig),
    };
    this.ringJobRows = new Map(); // pos -> Map(lv -> Map(job -> row))
    for (const [pos, byLv] of
         Object.entries(raw.RingBuyJobConfig ?? {})) {
      const levels = new Map();
      for (const [lv, byJob] of Object.entries(byLv ?? {})) {
        const jobs = new Map();
        for (const row of Object.values(byJob ?? {})) {
          if (row?.job != null) jobs.set(row.job, row);
        }
        if (jobs.size) levels.set(Number(lv), jobs);
      }
      if (levels.size) this.ringJobRows.set(Number(pos), levels);
    }
    this.ringTabRows = new Map(); // id -> row
    for (const row of Object.values(raw.RingTabConfig ?? {})) {
      if (row?.id != null) this.ringTabRows.set(row.id, row);
    }
    // Boss 配置: BossConfig[Serial] 行表 +
    // ShenZhuangBossConfig 扁平对象 {number,
    // level,pidlevel} + Monster[entityid]/
    // Scenes[sceneid]/Props[id] 供名/地图名/
    // 血量解析。真实 config 核见 boss.mjs 头注。
    this.bossRows = new Map(); // Serial -> row
    for (const row of Object.values(raw.BossConfig ?? {})) {
      if (row?.Serial != null)
        this.bossRows.set(row.Serial, row);
    }
    const sz = raw.ShenZhuangBossConfig ?? {};
    this.shenZhuang = {
      number: sz.number ?? null,
      level: sz.level ?? null,
      pidlevel: sz.pidlevel ?? null,
    };
    this.monsterRows = new Map(); // entityid -> row
    for (const row of Object.values(raw.Monster ?? {})) {
      if (row?.entityid != null)
        this.monsterRows.set(row.entityid, row);
    }
    this.sceneRows = new Map(); // sceneid -> row
    for (const [id, row] of Object.entries(raw.Scenes ?? {})) {
      if (row && typeof row === "object")
        this.sceneRows.set(row.sceneid ?? Number(id), row);
    }
    this.propsRows = new Map(); // id -> row
    for (const row of Object.values(raw.Props ?? {})) {
      if (row?.id != null) this.propsRows.set(row.id, row);
    }
    // 神魔配置: demonsbodyConfig[pos][level] +
    // demonslevelConfig[kind][level] (kind0
    // 所有均达/1 最高) + demonsconstConfig
    // 扁平对象 {maxlevel,titleattr,
    // demonspoints} + DemonsReplaceConfig
    // 行表 (旧 GhostView 遍历取末行)。
    // 真实 config 核见 ghost.mjs 头注。
    const nestedLevel = (table) => {
      const byPos = new Map();
      for (const [pos, byLv] of
           Object.entries(table ?? {})) {
        const levels = new Map();
        for (const row of Object.values(byLv ?? {})) {
          if (row?.level != null)
            levels.set(row.level, row);
        }
        if (levels.size) byPos.set(Number(pos), levels);
      }
      return byPos;
    };
    this.ghostBody = nestedLevel(raw.demonsbodyConfig);
    this.ghostLevels =
      nestedLevel(raw.demonslevelConfig);
    const gconst = raw.demonsconstConfig ?? {};
    this.ghostConst = {
      maxlevel: gconst.maxlevel ?? null,
      titleattr: gconst.titleattr ?? [],
      demonspoints: gconst.demonspoints ?? null,
    };
    this.ghostReplaceRows =
      Object.values(raw.DemonsReplaceConfig ?? {})
        .filter((r) => r && typeof r === "object");
    // 仓库配置: WarehouseConfig 扁平对象
    // {initial, warehouses[{vip,count}],
    // openprivilege/openprivilegewith
    // {vip,level}, tips, viptips1-4}。
    // 真实 config 核见 warehouse.mjs 头注;
    // 缺表为 null 不冒充。
    const wh = raw.WarehouseConfig;
    this.warehouseConf = wh
        && typeof wh === "object"
        && !Array.isArray(wh)
      ? {
          initial: wh.initial ?? null,
          warehouses: Array.isArray(wh.warehouses)
            ? wh.warehouses
                .filter((r) => r
                  && typeof r === "object")
                .map((r) => ({ vip: r.vip ?? null,
                               count: r.count
                                 ?? null }))
            : null,
          openprivilege:
            wh.openprivilege ?? null,
          openprivilegewith:
            wh.openprivilegewith ?? null,
          tips: wh.tips ?? null,
          viptips: Object.fromEntries(
            Object.entries(wh)
              .filter(([k]) =>
                /^viptips\d+$/.test(k))
              .map(([k, v]) =>
                [Number(k.slice(7)), v])),
        }
      : null;
    // 全局配置 (sys26 edHC 消费): SystemOpen
    // [id]{hierarchy,level,circle,day,openLevel,
    // openCircle,openDay,name?}; SystemOpenMain
    // [id]{id,sub[{id}]}; LevelUpExp[level]{value};
    // OfficeConfig[officelevel]{circle,levellimit,
    // consume,show,attribute}; PopupConfig[id]
    // {ConditionType,timelimit?,levellimit,
    // PopupType,opelimit}; GetItemRouteConfig
    // [itemid]{Route,itemdesc,itemstr,openParam?};
    // MoneytreeconstConfig 扁平 {limit,cost1,cost2,
    // times,ruledisplay}; OnlineTimeRewardConfig
    // [type][id]{type,id,onlineTimes?,LimitTxt,
    // reward}; 蓝钻两表 [level] 行 (真实为空表)。
    // 真实 config 核见 global.mjs 头注。行序按
    // id 数值升序 (旧 JS 整数键迭代序)。
    const rowsById = (table, key) =>
      Object.values(table ?? {})
        .filter((r) => r && typeof r === "object"
                       && r[key] != null)
        .sort((a, b) => a[key] - b[key]);
    this.systemOpenConfRows =
      rowsById(raw.SystemOpen, "id");
    this.systemOpenMainConfRows =
      rowsById(raw.SystemOpenMain, "id");
    // 角色属性面板 (AttrView.refreshData):
    // HumanAttrConfig[id]{id,attrName,attrID,
    // tips?,lv?} 31 行, 迭代序 id 升序。
    this.humanAttrConfRows =
      rowsById(raw.HumanAttrConfig, "id");
    this.levelUpExpRows = new Map();
    for (const row of rowsById(raw.LevelUpExp,
                               "level"))
      this.levelUpExpRows.set(row.level, row);
    this.officeRows = new Map();
    for (const row of rowsById(raw.OfficeConfig,
                               "officelevel"))
      this.officeRows.set(row.officelevel, row);
    this.popupConfRows =
      rowsById(raw.PopupConfig, "id");
    this.getItemRouteRows = new Map();
    for (const [id, row] of Object.entries(
        raw.GetItemRouteConfig ?? {})) {
      if (row && typeof row === "object")
        this.getItemRouteRows.set(
          row.itemid ?? Number(id), row);
    }
    const mt = raw.MoneytreeconstConfig;
    this.moneytreeConf = mt
        && typeof mt === "object"
        && !Array.isArray(mt)
      ? { limit: mt.limit ?? null,
          cost1: mt.cost1 ?? null,
          cost2: mt.cost2 ?? null,
          times: mt.times ?? null,
          ruledisplay: mt.ruledisplay ?? null,
          costdisplay: mt.costdisplay ?? null }
      : null;
    // 累计在线配置 (CumulativeOnline-
    // View): OnlineTimeRewardConfig
    // [type][key] (真实 type1 七行
    // id1-7/type2 一行 id10), 缺表
    // 存 null 与空表区分, 核见
    // cumulative_online_skin_data.mjs。
    this.onlineTimeConfRaw =
      (raw.OnlineTimeRewardConfig
       && typeof raw.OnlineTimeRewardConfig
          === "object")
        ? raw.OnlineTimeRewardConfig : null;
    this.onlineTimeConf = new Map(); // type -> Map(id->row)
    for (const [type, byId] of Object.entries(
        raw.OnlineTimeRewardConfig ?? {})) {
      const rows = new Map();
      for (const row of rowsById(byId, "id"))
        rows.set(row.id, row);
      if (rows.size)
        this.onlineTimeConf.set(Number(type), rows);
    }
    this.blueDiamondLevelConfRows =
      rowsById(raw.LevelBlueDiamondConfig,
               "level");
    this.blueDiamondDailyConfRows =
      rowsById(raw.BlueDiamondDailyConfig,
               "level");
    // 副本配置 (sys20): StaticFubens[fbid]
    // {fbname,fbConfType,destoryTime,
    // reliveConfId,enterType?,scenes?,
    // onHook?,delayOnHook?,warType?...};
    // FubenType1/2/3Conf[fbId]{fbRefresh?,
    // fbEnterLimit?,fbEnterPass?} 旧客户
    // 端无消费点只透出。真实 config 核
    // 见 fuben.mjs 头注 (fbConfType4 无
    // 类型表, Type3 fbId22 孤行)。
    this.staticFubenConfRows =
      rowsById(raw.StaticFubens, "fbid");
    this.staticFubenConf = new Map();
    for (const row of this.staticFubenConfRows)
      this.staticFubenConf.set(row.fbid, row);
    this.fubenTypeConf = new Map();
    for (const type of [1, 2, 3]) {
      const rows = new Map();
      for (const row of rowsById(
          raw[`FubenType${type}Conf`], "fbId"))
        rows.set(row.fbId, row);
      this.fubenTypeConf.set(type, rows);
    }
  }

  buff(id) { return this.buffs.get(id) ?? null; }

  // 兵魂配置行 (旧 VlaoF.soulWptableConfig[type]): 无返回
  // null。wpname 是图片名不是文字名, 面板不拿它当名字。
  soulRow(id) { return this.soulTabs.get(id) ?? null; }
  soulIds() { return [...this.soulTabs.keys()].sort((a, b) => a - b); }
  soulOrderRow(id, lv) {
    return this.soulOrderRows.get(id)?.get(lv) ?? null;
  }
  soulLevelRow(id, lv) {
    return this.soulLevelRows.get(id)?.get(lv) ?? null;
  }
  soulStarRow(id, level) {
    return this.soulStarRows.get(id)?.get(level) ?? null;
  }
  soulRefiningRow(id) { return this.soulRefining.get(id) ?? null; }
  // 替代材料行 (kind 1=升星/2=洗炼), idx 升序。
  soulReplaceRows(kind, id) {
    return this.soulReplace.get(kind)?.get(id) ?? [];
  }
  // 页签视图行 (soulWpViewConfig), type 升序。
  soulViewRows() {
    return [...this.soulTabViews.values()]
      .sort((a, b) => (a.type ?? 0) - (b.type ?? 0));
  }
  _soulMax(byPos, id) {
    const levels = byPos.get(id);
    return levels ? Math.max(...levels.keys()) : null;
  }
  soulMaxOrder(id) { return this._soulMax(this.soulOrderRows, id); }
  soulMaxLevel(id) { return this._soulMax(this.soulLevelRows, id); }
  soulMaxStar(id) { return this._soulMax(this.soulStarRows, id); }
  // err 7/8/9 的 limitMsg (旧 Mgr 查 [value+1] 行 /
  // 洗炼行): kind "lv"/"star"/"refine", 无行/无文案
  // 返回 null 不冒充 (真实级表无 limitMsg 行)。
  soulLimitMsg(kind, id, value) {
    if (kind === "lv")
      return this.soulLevelRow(id, value + 1)?.limitMsg ?? null;
    if (kind === "star")
      return this.soulStarRow(id, value + 1)?.limitMsg ?? null;
    if (kind === "refine")
      return this.soulRefiningRow(id)?.limitMsg ?? null;
    return null;
  }
  // 兵魂视图: 页签行 + 当前阶/星/级属性与下一阶/星/级
  // 行的 cost/consume/attr 原样透出 (属性文案规则未核,
  // 只透出 {type,value} 不编造文案; entry 为 null 时
  // 当前值取 0 阶/星/级行)。无页签行且三表皆无返回 null。
  soulView(id, entry = null) {
    const row = this.soulRow(id);
    if (!row && !this.soulOrderRows.has(id)
        && !this.soulLevelRows.has(id) && !this.soulStarRows.has(id))
      return null;
    const order = entry?.soulOrder ?? 0;
    const star = entry?.soulStar ?? 0;
    const lv = entry?.soulLv ?? 0;
    const nextOrder = this.soulOrderRow(id, order + 1);
    const nextStar = this.soulStarRow(id, star + 1);
    const nextLevel = this.soulLevelRow(id, lv + 1);
    const refining = this.soulRefiningRow(id);
    return {
      id, tabImg: row?.tabImg ?? null, wpname: row?.wpname ?? null,
      wpeff: row?.wpeff ?? null, ruleid: row?.ruleid ?? null,
      order, star, lv,
      maxOrder: this.soulMaxOrder(id),
      maxStar: this.soulMaxStar(id),
      maxLevel: this.soulMaxLevel(id),
      orderAttr: this.soulOrderRow(id, order)?.attr ?? [],
      starAttr: this.soulStarRow(id, star)?.attribute ?? [],
      levelAttr: this.soulLevelRow(id, lv)?.attr ?? [],
      nextOrder: nextOrder && {
        lv: nextOrder.lv, cost: nextOrder.cost ?? [],
        attr: nextOrder.attr ?? [],
        buffid: nextOrder.buffid ?? null },
      nextStar: nextStar && {
        level: nextStar.level, consume: nextStar.consume ?? [],
        rate: nextStar.rate ?? null,
        attr: nextStar.attribute ?? [],
        limit: nextStar.limit ?? null,
        limitMsg: nextStar.limitMsg ?? null,
        reducestar: nextStar.reducestar ?? null },
      nextLevel: nextLevel && {
        lv: nextLevel.lv, cost: nextLevel.cost ?? [],
        attr: nextLevel.attr ?? [],
        limit: nextLevel.limit ?? null,
        limitMsg: nextLevel.limitMsg ?? null },
      refining: refining && {
        consume: refining.consume ?? [],
        limit: refining.limit ?? null,
        attribute: refining.attribute ?? null,
        limitMsg: refining.limitMsg ?? null },
      replaceStar: this.soulReplaceRows(1, id),
      replaceRefine: this.soulReplaceRows(2, id),
    };
  }

  // 成就页签行 (旧 VlaoF.AchievePageConfig), id 升序。
  achievePageRows() {
    return [...this.achievePages.values()]
      .sort((a, b) => a.id - b.id);
  }
  // 成就配置行: 按页查 (旧 AchieveConfig[pageIndex][id])
  // 与跨页查 (旧 getAchieveConf), 无返回 null。
  achieveRow(page, id) {
    return this.achieveByPage.get(page)?.get(id) ?? null;
  }
  achieveConf(id) { return this.achieveById.get(id) ?? null; }
  // 成就视图: 名/目标文案/奖励原样透出 (奖励 type 区分
  // 物品/货币同任务 award, 本层不换算文案)。
  achievementView(page, id) {
    const row = this.achieveRow(page, id) ?? this.achieveConf(id);
    if (!row) return null;
    return {
      id: row.id, page: row.page ?? page ?? null,
      name: row.name ?? "", achievement: row.achievement ?? "",
      parameter1: row.parameter1 ?? null,
      preachievement: row.preachievement ?? null,
      type1: row.type1 ?? null, award: row.award ?? [],
    };
  }
  // 勋章配置行 (旧 VlaoF.MedalConfig[level]): 无返回 null。
  medalRow(level) { return this.medalRows.get(level) ?? null; }
  medalMaxLevel() {
    return this.medalRows.size
      ? Math.max(...this.medalRows.keys()) : null;
  }
  // 勋章视图: 当前/下一勋章物品名走 StdItems (旧
  // initMadel; medal=0 表示尚无勋章, 下一勋章为
  // nextmedal), 升级条件字段原样透出不判达成
  // (需玩家等级/转生/开服天数, 面板层标注)。
  medalView(level) {
    const row = this.medalRow(level);
    if (!row) return null;
    const itemName = (id) => (id
      ? this.items.get(id)?.name ?? null : null);
    return {
      level: row.level,
      medal: row.medal ?? 0, medalName: itemName(row.medal),
      nextmedal: row.nextmedal ?? 0,
      nextmedalName: itemName(row.nextmedal),
      isMax: !row.nextmedal,
      nextlevel: row.nextlevel ?? null,
      openday: row.openday ?? null,
      circle: row.circle ?? null,
      popularity: row.popularity ?? null,
      needitem: row.needitem ?? [],
      achievementid: row.achievementid ?? [],
      maxLevel: this.medalMaxLevel(),
    };
  }

  // 商店类型 (有 ShopConfig 行的 type, id 升序;
  // ShopnameConfig 独有 type 如 5 活跃商城无货
  // 不列, 死配置标注见 shop.mjs)。
  shopTypes() {
    return [...this.shopRows.keys()].sort((a, b) => a - b);
  }
  // 商店名行 (旧 VlaoF.ShopnameConfig[type]): 无返回 null。
  shopNameRow(type) { return this.shopNames.get(type) ?? null; }
  // 页签行 (旧 getShopTabList 的 ShoptagConfig[type];
  // 渠道服/openlimit 过滤不复刻, 见 shop.mjs)。
  shopTagRows(type) { return this.shopTags.get(type) ?? []; }
  // 商店配置行 (旧 ShopConfData.findShopCnf(id,type,tab)
  // 的 ShopConfig[type][tab][id]): 无返回 null。
  shopRow(type, tab, id) {
    return this.shopRows.get(type)?.get(tab)?.get(id) ?? null;
  }
  // 数值/货币行 (旧 VlaoF.NumericalIcon[type]): 无返回 null。
  numericalIcon(type) {
    return this.numericalIcons.get(type) ?? null;
  }
  // 行会建筑行 (旧 VlaoF.GuildBuildConfig[type][level]):
  // 无返回 null。
  guildBuildRow(type, level) {
    return this.guildBuildConf?.[type]?.[level] ?? null;
  }
  // 行会日志模板行 (旧 VlaoF.GuildLogConfig[logType]):
  // 无返回 null。
  guildLogRow(logType) {
    return this.guildLogConf?.[logType] ?? null;
  }
  // 建筑等级上限 (旧 VlaoF.GuildConfig.buildMaxNum):
  // 缺表/缺字段返回 null 不猜。
  guildBuildMaxNum() {
    return this.guildConf?.buildMaxNum ?? null;
  }
  // 套装名 (旧 ShopItemView 打宝页签: 遍历 SuitConfig
  // equip 查物品 id, 首个命中 name 把「套装」换
  // 「套」): 无返回 ""。
  suitNameForItem(itemId) {
    for (const suit of this.suitRows) {
      for (const eq of Object.values(suit.equip ?? {})) {
        if (eq?.id === itemId)
          return (suit.name ?? "").replace("套装", "套");
      }
    }
    return "";
  }
  // 商店视图: 商品名/图标 (旧 findItemIcon/
  // convertItemIcon: shop.type=0 走 StdItems[shop.id],
  // 其余走 NumericalIcon[shop.type] 忽略 id) +
  // 价格与货币名 (NumericalIcon[price.type].name,
  // 缺行旧代码抛错本层透出 null) + 批量/限购/
  // 行会等级门槛原样透出。无配置行返回 null。
  shopView(type, tab, id) {
    const row = this.shopRow(type, tab, id);
    if (!row) return null;
    const goods = row.shop ?? {};
    const goodsRow = goods.type === 0
      ? this.items.get(goods.id) ?? null
      : this.numericalIcon(goods.type);
    const price = row.price ?? {};
    const priceRow = price.type === 0
      ? this.items.get(price.id) ?? null
      : this.numericalIcon(price.type);
    return {
      shopid: row.shopid, shoptype: row.shoptype ?? type,
      Tabshop: row.Tabshop ?? tab,
      goodsType: goods.type ?? null, goodsId: goods.id ?? null,
      goodsCount: goods.count ?? null,
      name: goodsRow?.name ?? null,
      icon: goodsRow?.icon ?? null,
      priceType: price.type ?? null, priceId: price.id ?? null,
      priceCount: price.count ?? null,
      priceName: priceRow?.name ?? null,
      priceIcon: priceRow?.icon ?? null,
      batchbuy: !!row.batchbuy,
      maxBatchBuy: row.Maxbatchbuy ?? null,
      daylimit: row.daylimit ?? null,
      levellimit: row.levellimit ?? null,
      reincarnationlimit: row.reincarnationlimit ?? null,
      guildLevel: row.guildLevel ?? null,
      buytype: row.buytype ?? null,
      statictype: row.statictype ?? null,
    };
  }

  // 消耗名/图标 (旧 ZAJw.sztgR(type,id): type=0
  // qatEquipment 走 StdItems[id], 其余走
  // NumericalIcon[type] 忽略 id): 缺行返回 null
  // 字段 (旧返回 undefined, 调用方守卫)。
  costNameIcon(type, id) {
    const row = type === 0
      ? this.items.get(id) ?? null
      : this.numericalIcon(type);
    return { name: row?.name ?? null, icon: row?.icon ?? null };
  }
  // 兑换配置行 (旧 VlaoF.ExchangCircleConfig), type
  // 升序 (旧 RoleData for..in 整数键序即 idx 构建序)。
  exchangeConfRows() {
    return [...this.exchangeRows.values()]
      .sort((a, b) => a.type - b.type);
  }
  exchangeRow(type) { return this.exchangeRows.get(type) ?? null; }
  // 兑换行视图 (旧 RoleExchangItemView.dataChanged):
  // type1 消耗物品 id=259 硬编码 (RoleData 构建),
  // type2 消耗经验 (NumericalIcon[5]), 其余消耗
  // 回收积分 (NumericalIcon[9]); cost 为标量数量,
  // value 为兑换所得 (转生修为, 文案未核只透出)。
  exchangeView(type) {
    const row = this.exchangeRow(type);
    if (!row) return null;
    const kind = row.type === 1 ? "item"
      : row.type === 2 ? "exp" : "recycle";
    const itemId = kind === "item" ? 259 : null;
    const nameIcon = kind === "item"
      ? this.costNameIcon(0, itemId)
      : this.costNameIcon(kind === "exp" ? 5 : 9, 0);
    return {
      type: row.type, value: row.value ?? null,
      useLimit: row.useLimit ?? null, cost: row.cost ?? null,
      costKind: kind, itemId,
      costName: nameIcon.name, costIcon: nameIcon.icon,
    };
  }
  // 经脉配置行 (旧 VlaoF.MeridiansConfig[level]) 与
  // 上限 (MeridiansSetConfig.limit): 无返回 null。
  meridiansRow(level) {
    return this.meridiansRows.get(level) ?? null;
  }
  meridiansConfRows() {
    return [...this.meridiansRows.values()]
      .sort((a, b) => a.level - b.level);
  }
  meridiansLimit() { return this.meridiansSet.limit; }
  // 经脉视图: 当前/下一级行 (旧 MeridiansView 用
  // 属性105 当前等级渲染, 下一级 circle 转生门槛
  // + cost[0] 消耗名走 costNameIcon; level%10==9
  // 按钮突破文案; >=limit 满级隐藏升级)。attrs
  // 只透出 {type,value} 不编造文案。level 为 null
  // (属性未到) 时 cur/next 为 null 不冒充 0 级。
  meridiansView(level) {
    const limit = this.meridiansLimit();
    if (level == null)
      return { level: null, limit, isMax: null,
               breakthrough: null, cur: null, next: null };
    const cur = this.meridiansRow(level);
    const isMax = limit != null && level >= limit;
    const next = isMax ? null : this.meridiansRow(level + 1);
    const costView = (c) => c && {
      type: c.type, id: c.id, count: c.count,
      ...this.costNameIcon(c.type, c.id),
    };
    return {
      level, limit, isMax,
      breakthrough: level % 10 === 9,
      cur: cur && { level: cur.level, circle: cur.circle ?? null,
                    attrs: cur.attrs ?? [] },
      next: next && {
        level: next.level, circle: next.circle ?? null,
        attrs: next.attrs ?? [],
        cost: (next.cost ?? []).map(costView),
        levellimit: next.levellimit ?? null,
        serveropenday: next.serveropenday ?? null,
      },
    };
  }
  // 转生配置行 (旧 VlaoF.CircleLevel[level]): 无 null。
  circleLevelRow(level) {
    return this.circleLevelRows.get(level) ?? null;
  }
  circleMaxLevel() {
    return this.circleLevelRows.size
      ? Math.max(...this.circleLevelRows.keys()) : null;
  }
  // 转生视图: 当前/下一转行 (旧 RoleCircleView 用
  // 属性79 当前转渲染, 下一转 levellimit/openday/
  // costlevel/item1-3 条件; item 空数组 [] 视作无
  // 此项, 消耗名走 costNameIcon)。circle 为 null
  // 时 cur/next 为 null 不冒充 0 转。
  circleView(circle) {
    const maxLevel = this.circleMaxLevel();
    if (circle == null)
      return { circle: null, maxLevel, isMax: null,
               cur: null, next: null };
    const cur = this.circleLevelRow(circle);
    const next = this.circleLevelRow(circle + 1);
    const items = next ? ["item1", "item2", "item3"]
      .map((slot) => ({ slot, item: next[slot] }))
      .filter(({ item }) => item && !Array.isArray(item)
        && item.id != null)
      .map(({ slot, item }) => ({
        slot, type: item.type, id: item.id, count: item.count,
        ...this.costNameIcon(item.type, item.id),
      })) : [];
    return {
      circle, maxLevel, isMax: !next,
      cur: cur && { level: cur.level, attrs: cur.attrs ?? [] },
      next: next && {
        level: next.level,
        levellimit: next.levellimit ?? null,
        openday: next.openday ?? null,
        costlevel: next.costlevel ?? null,
        items, attrs: next.attrs ?? [],
      },
    };
  }

  // 祝福配置行 (旧 VlaoF.BlessConfig[level]) 与
  // 常量 (BlesseConstConfig 扁平对象): 无返回
  // null。blessConfRows level 升序 (旧 for..in
  // 整数键序即 blessDatas 构建序)。
  blessRow(level) { return this.blessRows.get(level) ?? null; }
  blessConfRows() {
    return [...this.blessRows.values()]
      .sort((a, b) => a.level - b.level);
  }
  blessMaxLevel() {
    return this.blessRows.size
      ? Math.max(...this.blessRows.keys()) : null;
  }
  blessConstConfig() { return { ...this.blessConst }; }
  // 祝福视图: 祝福值 (属性84) -> 星级 (旧
  // getStarLev, 负值落满星怪癖同 bless.mjs) +
  // 当前/下一星行 + 进度百分比 (旧 refreshData
  // floor 公式, 满星 100) + 消耗 (旧 updateCost
  // 用 const itemid/blessone, 名走 StdItems;
  // blessten 旧从不发送只透出)。attrs 只透出
  // {type,value} 不编造文案。value 为 null
  // (属性未到) 时 level/cur/next 为 null 不冒充
  // 0 星; 配置缺失不崩。
  blessView(value) {
    const maxLevel = this.blessMaxLevel();
    const cost = {
      itemId: this.blessConst.itemid,
      blessone: this.blessConst.blessone,
      blessten: this.blessConst.blessten,
      openlv: this.blessConst.openlv,
      ...this.costNameIcon(0, this.blessConst.itemid),
    };
    if (value == null)
      return { value: null, level: null, maxLevel,
               isMax: null, progressPct: null,
               cur: null, next: null, cost };
    const level = blessStarLevel(this.blessConfRows(), value);
    const curRow = level != null ? this.blessRow(level) : null;
    const nextRow = level != null
      ? this.blessRow(level + 1) : null;
    const rowView = (row) => row && {
      level: row.level,
      needBlessValue: row.needBlessValue ?? null,
      blessdown: row.blessdown ?? null,
      attrs: row.attrs ?? [],
    };
    return {
      value, level, maxLevel,
      isMax: curRow ? !nextRow : null,
      progressPct: curRow && nextRow
        ? Math.floor(100 * (value - curRow.needBlessValue)
            / (nextRow.needBlessValue
               - curRow.needBlessValue))
        : curRow ? 100 : null,
      cur: rowView(curRow), next: rowView(nextRow), cost,
    };
  }

  // 属性查表行 (旧 VlaoF.AttrLookupConfig[id]):
  // 无返回 null。
  attrLookup(id) {
    return this.attrLookupRows.get(id) ?? null;
  }
  // 强化配置行 (旧 VlaoF.<表>[pos][lv]): kind 为
  // equip/four/special/word; 无返回 null。
  strengthenRow(kind, pos, lv) {
    return this.strengthenConfs[kind]?.get(pos)?.get(lv)
      ?? null;
  }
  strengthenPosList(kind) {
    if (kind === "ringJob")
      return [...this.ringJobRows.keys()].sort((a, b) => a - b);
    const byPos = this.strengthenConfs[kind];
    return byPos ? [...byPos.keys()].sort((a, b) => a - b)
      : null;
  }
  strengthenMaxLv(kind, pos) {
    const levels = this.strengthenConfs[kind]?.get(pos);
    return levels ? Math.max(...levels.keys()) : null;
  }
  // 职业戒行 (旧 RingBuyJobConfig[pos][lv][job])。
  ringJobRow(pos, lv, job) {
    return this.ringJobRows.get(pos)?.get(lv)?.get(job)
      ?? null;
  }
  // 特戒页签行 (旧 RingTabConfig[id])。
  ringTabRow(id) { return this.ringTabRows.get(id) ?? null; }
  ringTabRowsList() {
    return [...this.ringTabRows.values()]
      .sort((a, b) => (a.index ?? a.id) - (b.index ?? b.id));
  }
  // 强化视图: type 1-5 + pos + 当前 lv (+job
  // 职业戒) -> 当前/下一级行 + 下一级消耗名
  // 解析 + 是否满级。lv 为 null (数据未到) 时
  // cur/next 为 null 不冒充 0 级; attrs 只透出
  // {type,value} 文案未核。下一级口径同旧视图:
  // Equip 目标行即下一级 (调用方传目标 lv-1?
  // 本层统一 cur=lv 行/next=lv+1 行, Equip
  // 配置无 lv0 行故 lv0 时 cur 为 null);
  // RingJob 只有 lv1 行, cur 为该行 next 为
  // null (激活型, 旧候选行即 lv1 行)。
  strengthenView(type, pos, lv, job = null) {
    const kind = { 1: "equip", 2: "four", 3: "special",
                   5: "word" }[type] ?? null;
    const maxLv = type === 4 ? 1
      : kind ? this.strengthenMaxLv(kind, pos) : null;
    if (lv == null)
      return { type, pos, lv: null, maxLv, isMax: null,
               cur: null, next: null };
    const rowView = (row) => row && {
      pos: row.pos ?? pos, lv: row.lv,
      attrs: row.attrs ?? row.attr ?? [],
      attrnew: row.attrnew ?? null,
      fsname: row.fsname ?? null,
      endname: row.endname ?? null,
      colorid: row.colorid ?? null,
      limit: row.limit ?? null,
      LVlimit: row.LVlimit ?? null,
      cost: (row.cost ?? []).map((c) => ({
        type: c.type, id: c.id, count: c.count,
        ...this.costNameIcon(c.type, c.id),
      })),
    };
    if (type === 4) {
      const cur = job != null
        ? this.ringJobRow(pos, 1, job) : null;
      return { type, pos, lv, maxLv,
               isMax: lv >= 1, cur: rowView(cur),
               next: null };
    }
    const cur = kind ? this.strengthenRow(kind, pos, lv)
      : null;
    const next = kind
      ? this.strengthenRow(kind, pos, lv + 1) : null;
    return { type, pos, lv, maxLv,
             isMax: maxLv != null ? lv >= maxLv : null,
             cur: rowView(cur), next: rowView(next) };
  }

  // Boss 配置行 (旧 VlaoF.BossConfig[Serial]):
  // 无返回 null。bossConfRows Serial 升序。
  bossRow(serial) { return this.bossRows.get(serial) ?? null; }
  bossConfRows() {
    return [...this.bossRows.values()]
      .sort((a, b) => a.Serial - b.Serial);
  }
  shenZhuangConfig() { return { ...this.shenZhuang }; }
  monsterRow(entityid) {
    return this.monsterRows.get(entityid) ?? null;
  }
  sceneRow(sceneid) {
    return this.sceneRows.get(sceneid) ?? null;
  }
  // Boss 视图: 配置行 + 怪名/图标 modelid/
  // 地图名 (mold1 列表名取 Scenes.scencename,
  // 其余取 Monster.name, 同 BossListView) +
  // 血量 Props[propid].nMaxHpAdd + 掉落/
  // 消耗名解析 (dropId/consume/firstprize
  // {type,id,count}, 名走 costNameIcon)。
  // 无配置行返回 null; 子表缺行字段透出
  // null 不编造 (旧解引用抛错, 偏离标注)。
  bossView(serial) {
    const row = this.bossRow(serial);
    if (!row) return null;
    const monster = this.monsterRow(row.entityid);
    const scene = row.endmap != null
      ? this.sceneRow(row.endmap) : null;
    const props = monster?.propid != null
      ? this.propsRows.get(monster.propid) ?? null : null;
    const named = (list) => (list ?? []).map((c) => ({
      type: c.type, id: c.id, count: c.count,
      ...this.costNameIcon(c.type, c.id),
    }));
    return {
      serial: row.Serial, mold: row.mold ?? null,
      entityid: row.entityid ?? null,
      name: row.mold === 1
        ? scene?.scencename ?? null
        : monster?.name ?? null,
      monsterName: row.monsterName ?? monster?.name ?? null,
      sceneName: scene?.scencename ?? null,
      endmap: row.endmap ?? null,
      icon: monster?.modelid ?? null,
      hp: props?.nMaxHpAdd ?? null,
      describe: row.describe ?? "",
      delivery: row.delivery ?? null,
      vip: row.vip ?? null,
      openday: row.openday ?? null,
      levellimit: row.levellimit ?? null,
      berebornlimit: row.berebornlimit ?? null,
      reborn: row.reborn ?? null,
      limittimes: row.limittimes ?? null,
      showwindow: row.showwindow ?? null,
      showlimit: row.showlimit ?? null,
      timeslot: row.timeslot ?? null,
      dropId: named(row.dropId),
      consume: named(row.consume),
      firstprize: named(row.firstprize),
      showascription: named(row.showascription),
      showbrave: named(row.showbrave),
      showpartake: named(row.showpartake),
    };
  }

  // 神魔配置行 (旧 VlaoF.demonsbodyConfig
  // [pos][level]/demonslevelConfig[kind]
  // [level]): 无返回 null。pos 升序。
  ghostPosList() {
    return [...this.ghostBody.keys()]
      .sort((a, b) => a - b);
  }
  ghostBodyRow(pos, lv) {
    return this.ghostBody.get(pos)?.get(lv) ?? null;
  }
  ghostLevelRow(kind, lv) {
    return this.ghostLevels.get(kind)?.get(lv) ?? null;
  }
  // 神魔共鸣行表 (旧 GhostView.open 遍历
  // demonslevelConfig[0] 逐级拼 kind1):
  // level 升序。
  ghostLevelRows(kind) {
    return [...(this.ghostLevels.get(kind)?.values()
      ?? [])].sort((a, b) => a.level - b.level);
  }
  ghostConstConfig() { return { ...this.ghostConst }; }
  // 元宝代替行 (旧 GhostView 遍历
  // DemonsReplaceConfig 取末行, price
  // parseInt, 物品名走 StdItems): 无行 null。
  ghostReplaceConfig() {
    const row = this.ghostReplaceRows.at(-1) ?? null;
    if (!row) return null;
    return {
      itemid: row.itemid ?? null,
      price: row.price != null
        ? parseInt(row.price) : null,
      itemName: this.items.get(row.itemid)?.name
        ?? null,
    };
  }
  // 神魔视图: pos 当前 lv 行 + 下一级行
  // (name/text/attr/probability/cost 名解析
  // 原样透出, attr 文案规则未核只给
  // {type,value})。无当前行返回 null。
  ghostView(pos, lv = 0) {
    const row = this.ghostBodyRow(pos, lv);
    if (!row) return null;
    const named = (list) => (list ?? []).map((c) => ({
      type: c.type, id: c.id, count: c.count,
      ...this.costNameIcon(c.type, c.id),
    }));
    const next = this.ghostBodyRow(pos, lv + 1);
    return {
      pos, level: lv,
      name: row.name ?? null,
      text: row.text ?? null,
      attr: row.attr ?? [],
      probability: row.probability ?? null,
      cost: named(row.cost),
      maxLevel: this.ghostConst.maxlevel,
      next: next ? {
        level: lv + 1,
        name: next.name ?? null,
        text: next.text ?? null,
        attr: next.attr ?? [],
        probability: next.probability ?? null,
        cost: named(next.cost),
      } : null,
    };
  }

  // 仓库配置 (旧 VlaoF.WarehouseConfig
  // 扁平对象): 缺表返回 null; viptips
  // 归一为 {vip等级: 文案}。
  warehouseConfig() {
    if (!this.warehouseConf) return null;
    const c = this.warehouseConf;
    return { ...c,
             warehouses: c.warehouses
               ? c.warehouses.map((r) => ({ ...r }))
               : null,
             viptips: { ...c.viptips } };
  }

  // 全局配置 (sys26): 行表返回 id 升序数组
  // (旧整数键迭代序); 缺表空数组/ null。
  systemOpenRows() {
    return [...this.systemOpenConfRows];
  }
  systemOpenMainRows() {
    return [...this.systemOpenMainConfRows];
  }
  humanAttrRows() {
    return [...this.humanAttrConfRows];
  }
  levelUpExpRow(level) {
    return this.levelUpExpRows.get(level) ?? null;
  }
  officeRow(officeLevel) {
    return this.officeRows.get(officeLevel)
      ?? null;
  }
  officeMaxLevel() {
    return this.officeRows.size
      ? Math.max(...this.officeRows.keys())
      : null;
  }
  popupRows() { return [...this.popupConfRows]; }
  getItemRouteRow(itemId) {
    return this.getItemRouteRows.get(itemId)
      ?? null;
  }
  moneytreeConfig() {
    return this.moneytreeConf
      ? { ...this.moneytreeConf } : null;
  }
  onlineTimeRow(type, id) {
    return this.onlineTimeConf.get(type)
      ?.get(id) ?? null;
  }
  onlineTimeRows(type) {
    const rows = this.onlineTimeConf.get(type);
    return rows ? [...rows.values()] : [];
  }
  blueDiamondLevelRows() {
    return [...this.blueDiamondLevelConfRows];
  }
  blueDiamondDailyRows() {
    return [...this.blueDiamondDailyConfRows];
  }

  // 副本配置 (sys20): 行表 fbid 升序;
  // 缺表空数组/null。fubenView 合并
  // StaticFubens 行 + fbConfType 对应
  // FubenType<type>Conf 行 (type4/0
  // 无表 typeConf=null, 字段原样透出
  // 不编造语义)。
  staticFubenRows() {
    return [...this.staticFubenConfRows];
  }
  staticFubenRow(fbid) {
    return this.staticFubenConf.get(fbid)
      ?? null;
  }
  fubenTypeRow(type, fbId) {
    return this.fubenTypeConf.get(type)
      ?.get(fbId) ?? null;
  }
  fubenView(fbid) {
    const row = this.staticFubenRow(fbid);
    if (!row) return null;
    return {
      fbid: row.fbid,
      fbname: row.fbname ?? "",
      fbConfType: row.fbConfType ?? null,
      destoryTime: row.destoryTime ?? null,
      reliveConfId: row.reliveConfId ?? null,
      enterType: row.enterType ?? null,
      scenes: row.scenes ?? null,
      defSceneID: row.defSceneID ?? null,
      onHook: row.onHook ?? null,
      delayOnHook: row.delayOnHook ?? null,
      warType: row.warType ?? null,
      kickTime: row.kickTime ?? null,
      timeOut: row.timeOut ?? null,
      consumeList: row.consumeList ?? null,
      typeConf: this.fubenTypeRow(
        row.fbConfType, row.fbid),
    };
  }

  // 时装配置行 (旧 VlaoF.FashionattributeConfig[type][id]
  // 展平按 id 查): 无返回 null, cover 清除/面板用。
  fashionRow(id) { return this.fashionConfs.get(id) ?? null; }
  fashionTypes() {
    return [...this.fashionByType.keys()].sort((a, b) => a - b);
  }
  fashionRowsByType(type) {
    return this.fashionByType.get(type) ?? [];
  }
  fashionUpgradeRow(id, lv) {
    return this.fashionUpgrades.get(id)?.get(lv) ?? null;
  }
  // 满级 (旧 Object.keys(upgrade[id]).length-1, 假设 lv 从
  // 0 连续; 本层取最大 lv 键, 真实配置两者一致)。
  fashionMaxLv(id) {
    const levels = this.fashionUpgrades.get(id);
    return levels ? Math.max(...levels.keys()) : null;
  }
  // 时装视图: 名/type/激活消耗 + 当前 lv 属性与下一级
  // 消耗/属性原样透出 (属性文案规则未核, 只透出
  // {type,value} 不编造文案; lv 为 null 时 attr 取 lv0 行)。
  fashionView(id, lv = null) {
    const row = this.fashionRow(id);
    if (!row) return null;
    const cur = this.fashionUpgradeRow(id, lv ?? 0);
    const next = lv == null ? null
      : this.fashionUpgradeRow(id, lv + 1);
    return {
      id: row.id, type: row.type ?? null,
      name: row.name ?? "", tabImg: row.tabImg ?? null,
      con: row.con ?? null, display: row.display ?? null,
      wear: row.wear ?? null, itemId: row.itemId ?? null,
      routeId: row.Routeid ?? null,
      consume: row.consume ?? [],
      maxLv: this.fashionMaxLv(id),
      attr: cur?.attribute ?? [],
      nextConsume: next?.consume ?? null,
      nextAttr: next?.attribute ?? null,
    };
  }

  // 称号配置行 (旧 VlaoF.TitleConfig[id]/
  // CustomisedTitleConfig[id]): 无返回 null, 列表过滤用。
  titleRow(id, track = "title") {
    return this.titleConfs[track]?.get(id) ?? null;
  }
  // 称号视图: 名/描述/图标资源名/有效期配置/属性原样透出
  // (属性文案旧 AttributeData.getItemAttStrByType 规则未核,
  // 只透出 {type,value} 不编造文案)。
  titleView(id, track = "title") {
    const row = this.titleRow(id, track);
    if (!row) return null;
    return {
      id: row.id,
      track,
      name: row.titleName ?? "",
      desc: row.titleDesc ?? "",
      icon: row.icon ?? null,
      titleTime: row.titleTime ?? null, // 0=永久
      displayType: row.displayType ?? null,
      effect: row.effect ?? null, // 非空播特效称号 (TitleItemView)
      broadcast: !!row.broadcast,
      attr: row.attr ?? [],
    };
  }

  // 活动配置行 (旧 getActivitConf): 三表按序, 无返回 null。
  activityConf(id) {
    for (const m of this.activityConfs) {
      const row = m.get(id);
      if (row) return row;
    }
    return null;
  }
  // 活动详情行 (旧 getActivityConfigById): 按类型查详情表。
  activityDetailRow(id) {
    const conf = this.activityConf(id);
    if (!conf) return null;
    return this.activityDetail.get(conf.ActivityType)?.get(id) ?? null;
  }
  // 旧 getActivityConfigById 原样: 详情表有该 id 行取行,
  // 无行但表存在回退整表 (Activity21Config 扁平表
  // phaseAward 靠此命中), 表缺失 null。副本宝箱
  // updateBoxSorce 用此口径, 与 activityDetailRow 区分。
  activityConfigById(id) {
    const conf = this.activityConf(id);
    if (!conf) return null;
    const table = this.activityDetailTables
      .get(conf.ActivityType) ?? null;
    if (!table) return null;
    return table[id] ?? table;
  }
  // 活动入口页签行 (旧 getFbTab 原始序, closelimit
  // 过滤与 tabSort 在赋值层): 缺表 null。
  activityCopiesTabs() {
    return this.activityCopiesTabRows
      ? [...this.activityCopiesTabRows] : null;
  }
  // 活动通知行 (ActivityNoticeConfig[1][id]):
  // 缺表/缺行 null。
  activityNoticeRow(id) {
    return this.activityNoticeRows?.[id] ?? null;
  }
  // 活动详情整表 (旧 Activity<type>Config 本体,
  // ActivityTabView 红点 0/19 分支遍历用): 缺表 null。
  activityDetailTable(type) {
    return this.activityDetailTables.get(type)
      ?? null;
  }
  // 活动视图: 名取详情表 name (缺失为 "" 由调用方占位),
  // buttoncolor 为红点色 (旧 pActRed/actRed 存此值)。
  activityView(id) {
    const conf = this.activityConf(id);
    if (!conf) return null;
    const detail = this.activityDetailRow(id);
    return {
      id: conf.Id,
      activityType: conf.ActivityType ?? null,
      name: detail?.name ?? "",
      description: conf.description ?? "",
      bg: conf.bg ?? detail?.bg ?? null,
      isClosed: !!conf.isClosed,
      buttoncolor: detail?.buttoncolor ?? null,
    };
  }

  // 交易配置视图: taxconfig 缺失
  // 返回 null (调用方透出未加载)。
  // Jiaodemand=[转生,VIP] 私人交易
  // 拖入 topLine 分支门槛; tax 为
  // 交易税百分比; rule2 私人交易
  // 规则文案原文 (富文本标记未剥)。
  taxConfig() {
    if (!this.tax) return null;
    const t = this.tax;
    return {
      openlv: t.openlv ?? null,
      Jiaodemand: Array.isArray(t.Jiaodemand)
        ? [...t.Jiaodemand] : null,
      Auctiondemand:
        Array.isArray(t.Auctiondemand)
          ? [...t.Auctiondemand] : null,
      tax: t.tax ?? null,
      duty: t.duty ?? null,
      dues: t.dues ?? null,
      cost: t.cost ?? null,
      rule1: t.rule1 ?? "",
      rule2: t.rule2 ?? "",
      maxSellPrice: t.maxSellPrice ?? null,
      minSellPrice: t.minSellPrice ?? null,
      sellTime: t.sellTime ?? null,
      sellTitleDesc:
        t.sellTitleDesc ?? "",
    };
  }

  // ---- 交易行 sys27 配置视图 ----
  // 购买分类页签行: 旧
  // getBuyTabList 按整数键
  // 升序、假值行跳过; 缺表
  // 返回 null (与空表 [] 区分)。
  tradeLineTabs() {
    const t = this.tradeLineConf;
    if (!t) return null;
    return Object.keys(t)
      .sort((a, b) => Number(a)
        - Number(b))
      .map((k) => t[k])
      .filter((r) => r
        && typeof r === "object")
      .map((r) => ({ id: r.id ?? null,
                     name: r.name ?? "" }));
  }
  // editionConf 扁平视图:
  // Button 真时购买查交易
  // 额度; 缺表返回 null。
  editionConfig() {
    const t = this.editionConf;
    if (!t) return null;
    return {
      Button: t.Button ?? null,
      suit: t.suit ?? null,
      proportion: t.proportion ?? null,
      nosetopenday:
        t.nosetopenday ?? null,
      JiaoYiEDuRate:
        t.JiaoYiEDuRate ?? null,
    };
  }

  // ---- 宠物 sys34/35 配置视图 ----
  // 圣宠代表行: 旧 getPet
  // DataList 每类取 objectTo
  // Array(group)[0] (整数键
  // 升序即最小 id 行), 按
  // type 升序; 缺表返回
  // null (与空表 [] 区分)。
  lootPetRows() {
    const t = this.lootPetConf;
    if (!t) return null;
    const rows = [];
    for (const typeKey of Object.keys(t)
        .sort((a, b) => Number(a)
          - Number(b))) {
      const group = t[typeKey];
      if (!group
          || typeof group !== "object")
        continue;
      const first = Object.keys(group)
        .sort((a, b) => Number(a)
          - Number(b))
        .map((k) => group[k])
        .find((r) => r
          && typeof r === "object");
      if (first) rows.push(
        this._lootPetView(first));
    }
    return rows.sort((a, b) =>
      a.type - b.type);
  }
  // 任意圣宠行 (旧 isShow
  // PetId 按 AP_PICKUPPET 值
  // 全表查 id): 缺表/查不到
  // 返回 null。
  lootPetRow(id) {
    const t = this.lootPetConf;
    if (!t) return null;
    for (const group of Object.values(t)) {
      if (!group
          || typeof group !== "object")
        continue;
      const row = group[id];
      if (row && typeof row === "object")
        return this._lootPetView(row);
    }
    return null;
  }
  _lootPetView(r) {
    return {
      id: r.id ?? null,
      type: r.type ?? null,
      attr: Array.isArray(r.attr)
        ? r.attr.map((a) => ({ ...a }))
        : [],
      icon: r.icon ?? null,
      nameIcon: r.nameIcon ?? null,
      PetName: r.PetName ?? "",
      PetStr: r.PetStr ?? "",
      PetTime: r.PetTime ?? null,
      nDropPetLootDistance:
        r.nDropPetLootDistance ?? null,
    };
  }

  // 设置物品行 (sys17 getItems):
  // idx 升序; 缺表返回 null (与
  // 空表 [] 区分, 旧整组不写)。
  // value1/value2 原样透出 (真实
  // 为布尔, 旧 1==value 判定)。
  itemSettingRows() {
    if (!this.itemSettingConfRows)
      return null;
    return this.itemSettingConfRows
      .map((r) => ({
        idx: r.idx,
        type: r.type ?? null,
        itemid: r.itemid ?? null,
        openday: r.openday ?? null,
        value1: r.value1 ?? null,
        value2: r.value2 ?? null,
      }));
  }
  itemSettingRow(idx) {
    return this.itemSettingRows()
      ?.find((r) => r.idx === idx)
      ?? null;
  }
  // 设置回收行 (sys17 getRecycle):
  // optionid 升序展平四组; 缺表
  // 返回 null。ShowLimit/VipLV 等
  // 门槛字段原样透出不判定。
  recyclingSettingRows() {
    if (!this.recyclingSettingConfRows)
      return null;
    return this.recyclingSettingConfRows
      .map((r) => ({
        id: r.id ?? null,
        idx: r.idx ?? null,
        optionid: r.optionid,
        name: r.name ?? "",
        title: r.title ?? "",
        tips: r.tips ?? "",
        showQuality: r.showQuality ?? null,
        itemlevel: r.itemlevel ?? null,
        value: r.value ?? null,
        ShowLimit: r.ShowLimit ?? null,
        VipLV: r.VipLV ?? null,
        Titletips: r.Titletips ?? null,
      }));
  }
  // 设置基础页配置视图: 数字键行
  // {value,tips} + showPet/previlege
  // + skills1/2/3 数组; 缺表 null。
  // 旧 dataObj 只用 tips (hover) 与
  // previlege.name/pos、skills 的
  // skillId/pos, value 不读。
  basicsSettingView() {
    const t = this.basicsSettingConf;
    if (!t) return null;
    const row = (r) => (r
      && typeof r === "object")
      ? { value: r.value ?? null,
          tips: r.tips ?? null,
          name: r.name ?? null,
          pos: r.pos ?? null } : null;
    const skills = (arr) => Array.isArray(arr)
      ? arr.map((r) => ({
          skillId: r.skillId ?? null,
          pos: r.pos ?? null,
          tips: r.tips ?? null,
          value: r.value ?? null }))
      : [];
    const rows = {};
    for (const k of Object.keys(t))
      if (/^\d+$/.test(k)) rows[k] = row(t[k]);
    return { rows, showPet: row(t.showPet),
      previlege: row(t.previlege),
      skills1: skills(t.skills1),
      skills2: skills(t.skills2),
      skills3: skills(t.skills3) };
  }
  // 设置系统页配置行 [1-12]
  // {value,tips}; 缺表/缺行 null。
  systemSettingRow(key) {
    const r = this.systemSettingConf?.[key];
    if (!r || typeof r !== "object")
      return null;
    return { value: r.value ?? null,
      tips: r.tips ?? null };
  }
  // 物品设置下拉页 ItemTypeConfig
  // id 升序 [{id,pagename}]; 缺表 null。
  itemTypeRows() {
    if (!this.itemTypeConf) return null;
    return Object.values(this.itemTypeConf)
      .filter((r) => r
        && typeof r === "object" && r.id != null)
      .sort((a, b) => a.id - b.id)
      .map((r) => ({ id: r.id,
        pagename: r.pagename ?? "" }));
  }
  // 回收分组 (旧 updatePrivilege 按
  // RecyclingSettingConfig 组序取首行
  // id/title/Titletips, RecycleItem 按
  // ID 查组行): [{ID,title,tips,rows}];
  // rows 字段同 recyclingSettingRows。
  // 缺表 null。
  recyclingSettingGroups() {
    const t = this.recyclingSettingConf;
    if (!t) return null;
    const flat = new Map(
      (this.recyclingSettingRows() ?? [])
        .map((r) => [r.optionid, r]));
    return Object.values(t).map((g) => {
      const rows = (g && typeof g === "object"
        ? Object.values(g) : [])
        .filter((r) => r
          && typeof r === "object"
          && r.optionid != null)
        .sort((a, b) => (a.idx ?? 0) - (b.idx ?? 0))
        .map((r) => flat.get(r.optionid)
          ?? { id: r.id ?? null,
               optionid: r.optionid,
               name: r.name ?? "" });
      const first = rows[0] ?? {};
      return { ID: first.id ?? null,
        title: first.title ?? "",
        tips: first.Titletips ?? null,
        rows };
    });
  }

  // ---- 锻造 sys19 配置视图 ----
  // 缺表返回 null (与空表 []/
  // 空对象区分); 行字段原样
  // 透出, 门槛判定在 forge.mjs。
  mergeTotalRows() {
    const t = this.forgeRaw.MergeTotal;
    if (!t) return null;
    return Object.values(t)
      .filter((r) => r
        && typeof r === "object")
      .map((r) => ({ ...r }));
  }
  mergeSecRows(id) {
    const t = this.forgeRaw.MergeConfig;
    if (!t) return null;
    const g = t[id];
    if (!g) return [];
    return Object.values(g)
      .filter((r) => r
        && typeof r === "object")
      .map((r) => ({ ...r }));
  }
  itemMergeRows(id, index) {
    const t =
      this.forgeRaw.ItemMergeConfig;
    if (!t) return null;
    const g = t[id]?.[index];
    if (!g) return [];
    return Object.values(g)
      .filter((r) => r
        && typeof r === "object")
      .map((r) => ({ ...r }));
  }
  itemMergeGroups(id) {
    const t =
      this.forgeRaw.ItemMergeConfig;
    if (!t) return null;
    const g = t[id];
    if (!g) return [];
    return Object.keys(g).map(
      (index) =>
        this.itemMergeRows(id, index));
  }
  forgeBaseConfig() {
    const t =
      this.forgeRaw.ForgeBaseConfig;
    return t ? { ...t } : null;
  }
  forgeConfigRow(id) {
    const t = this.forgeRaw.ForgeConfig;
    if (!t) return null;
    const r = t[id];
    return r ? { ...r } : null;
  }
  ybRecoverRows() {
    const t =
      this.forgeRaw.YBrecoverConfig;
    if (!t) return null;
    return Object.values(t)
      .filter((r) => r
        && typeof r === "object")
      .map((r) => ({ ...r }))
      .sort((a, b) => a.id - b.id);
  }
  ybRecoverRow(id) {
    return this.ybRecoverRows()
      ?.find((r) => r.id === id)
      ?? null;
  }
  // 洗炼材料行; 表缺失返回
  // undefined (与无此件 null
  // 区分, sortEquip 据此判
  // 配置未注入)。
  refiningMaterials(itemId) {
    const t = this.forgeRaw
      .RefiningmaterialsConfig;
    if (!t) return undefined;
    const r = t[itemId];
    return r ? { ...r } : null;
  }
  refiningReplaceRows() {
    const t = this.forgeRaw
      .RefiningReplaceConfig;
    if (!t) return null;
    return Object.values(t)
      .filter((r) => r
        && typeof r === "object"
        && Number(r.id))
      .map((r) => ({ ...r }))
      .sort((a, b) => a.id - b.id);
  }
  refiningBaseRow(refineId) {
    const t = this.forgeRaw
      .RefiningBaseConfig;
    if (!t) return null;
    const r = t[refineId];
    return r ? { ...r } : null;
  }
  upstarRows(itemId) {
    const t = this.forgeRaw.UpstarConfig;
    if (!t) return null;
    const g = t[itemId];
    if (!g) return null;
    const out = {};
    for (const [star, r]
         of Object.entries(g))
      if (r && typeof r === "object")
        out[star] = { ...r };
    return out;
  }
  upstarRow(itemId, star) {
    return this.upstarRows(itemId)
      ?.[star] ?? null;
  }
  upstarMaxStar(itemId) {
    const rows = this.upstarRows(itemId);
    if (!rows) return null;
    const stars = Object.keys(rows)
      .map(Number);
    return stars.length
      ? Math.max(...stars) : null;
  }
  upstarPriceRows() {
    const t = this.forgeRaw
      .UpstarPriceConfig;
    if (!t) return null;
    return Object.values(t)
      .filter((r) => r
        && typeof r === "object"
        && Number(r.id))
      .map((r) => ({ ...r }))
      .sort((a, b) => a.id - b.id);
  }
  bagRemainRow(idx) {
    const t =
      this.forgeRaw.BagRemainConfig;
    if (!t) return null;
    const r = t[idx];
    return r ? { ...r } : null;
  }

  // 物品视图: 表中无此 id 返回 null (调用方决定占位文案)。
  itemView(id) {
    const row = this.items.get(id);
    if (!row) return null;
    const quality = row.showQuality ?? 0;
    return {
      id: row.id,
      name: row.name ?? "",
      desc: row.desc ?? "",
      type: row.type ?? null,
      icon: row.icon ?? null,
      iconName: row.icon != null ? String(row.icon) : "",
      quality,
      qualityBg: `quality_${quality}`,
      dup: row.dup ?? null, // 堆叠上限 (0=不堆叠, 语义核 StdItems 表)
      packageType: row.packageType ?? null, // 背包页签 0道具/1装备/2材料 (掉落拾取空位判定)
      dropEffect: row.dropEffect ?? null, // 地面掉落特效 id (DropEntity addDropEff)
      denyDeal: row.denyDeal ?? null, // 私人交易禁止 (BagView 拖入 Tips43)
      trade: row.trade ?? null, // 交易行分类号 (27/1 分桶, 无/0 不入列)
      suggVocation: row.suggVocation ?? null, // 推荐职业 (交易行对比箭头判定)
      itemlevel: row.itemlevel ?? null, // 锻造 sortEquip 排序 (仅装备行有)
      iseffect: row.iseffect ?? null,
      itemEff: row.itemEff ?? null,
      imgeff: row.imgeff ?? null, // 角色模型武器/衣服特效 (RoleInnerModel)
      // 背包格红点/锁 (BbgItemGrid.dataChange +
      // BagView.updateBagRed): forcetips 1红2橙,
      // Redpointlimit 条件表, UseLimit 剩余次数红点,
      // openDaylimit 开服天数锁
      forcetips: row.forcetips ?? null,
      redpointLimit: row.Redpointlimit ?? null,
      useLimit: row.UseLimit ?? null,
      openDayLimit: row.openDaylimit ?? null,
    };
  }

  // 技能等级行原样 (旧 MapMaxView
  // 直读 SkillsLevelConf[key][1] 与
  // [nLevel], 无 skillView 的回退):
  // 缺技能/缺等级返 null。
  skillLevelRow(id, level = 1) {
    return this.skillLevels.get(id)
      ?.get(level) ?? null;
  }

  // 技能视图: name 可为空 (怪技能), displayName 给占位;
  // 图标/CD 取该等级行, 等级行缺失时取不高于该级的最高级,
  // 再缺取最低级 (升级未下发新行时不丢图标)。
  skillView(id, level = 1) {
    const conf = this.skills.get(id);
    const levels = this.skillLevels.get(id);
    if (!conf && !levels) return null;
    let row = levels?.get(level) ?? null;
    if (!row && levels) {
      const sorted = [...levels.keys()].sort((a, b) => a - b);
      const pick = [...sorted].reverse().find((l) => l <= level) ?? sorted[0];
      row = levels.get(pick);
    }
    const name = conf?.name ?? "";
    return {
      id,
      name,
      displayName: name || `技能${id}`,
      level: row?.level ?? level,
      iconName: row?.skillName ?? "",
      cooldownMs: row?.cooldownTime ?? null,
      commonCdMs: conf?.commonCd ?? null,
      vocation: conf?.vocation ?? null,
      isSwitch: !!conf?.isSwitch,
    };
  }

  // 任务显示视图: 表中无此 (taskID, taskState) 返回 null。
  // name/task/description 为富文本原文 (剥标记在 task_panel)。
  taskView(taskID, taskState) {
    const row = this.taskDisplay.get(taskID)?.get(taskState);
    if (!row) return null;
    return {
      id: row.id ?? taskID,
      state: row.state ?? taskState,
      tasktype: row.tasktype ?? null, // 0 主线 1 支线
      taskstate: row.taskstate ?? null,
      name: row.name ?? "",
      task: row.task ?? "",
      description: row.description ?? "",
      tips: row.tips ?? "",
      npcName: row.NpcName ?? "",
      npcid: row.npcid ?? null,
      mark: row.mark ?? null,
      flyshoes: !!row.flyshoes,
      completeSign: !!row.completeSign,
      award: row.award ?? [],
      taskname: row.taskname ?? null, // 点击行为 {type,param1..4}
      // 以下为 MainTaskItemView/TaskInfoWin 赋值字段
      schedule: !!row.schedule, // task 后拼进度
      levelTaskschedule: !!row.levelTaskschedule,
      needitems: row.needitems ?? null,
      teleport: row.teleport ?? null,
      acceptbutton: !!row.acceptbutton,
      completebutton: !!row.completebutton,
      taskbutton: !!row.taskbutton, // TaskInfo 完成/接受
      tasktarget: row.tasktarget ?? "",
      awarddisplay: row.awarddisplay ?? null,
    };
  }
  // 活动提示行全表 (旧 getActTaskDataArr 的
  // ActivityPromptConfig 遍历序)。
  activityPromptList() { return this.activityPromptRows; }
  // ---- 规则 RuleConf 配置视图 ----
  // 旧 RuleView.open 查 RuleConf[id]
  // .ruleContent; 缺表/查不到返 null
  // (ruleConfMissing 区分缺表)。
  ruleRow(id) {
    const row = this.ruleConf?.[id];
    if (!row || typeof row !== "object")
      return null;
    return { id: row.id ?? null,
             ruleContent: row.ruleContent };
  }
  ruleConfMissing() { return !this.ruleConf; }
  // ---- 膜拜 WorshipMainConfig 视图 ----
  // 旧 WorshipWin.open 读 [s+1] 行
  // name/background; 缺表/缺行 null
  // (worshipConfMissing 区分缺表)。
  worshipMainRow(id) {
    const row = this.worshipMainConf?.[id];
    if (!row || typeof row !== "object")
      return null;
    return { id: row.id ?? null,
             name: row.name ?? null,
             background: row.background ?? null,
             Reward: Array.isArray(row.Reward)
               ? row.Reward : null };
  }
  worshipConfMissing() {
    return !this.worshipMainConf;
  }
  // ---- 排行榜 RankConfig 视图 ----
  // 旧 RankView.playerRankInfo 读
  // RankConfig.openlv/loadlv 定
  // 我的排名文案分支; 缺表 null。
  rankConf() {
    if (!this.rankConfRaw) return null;
    return {
      openlv: this.rankConfRaw.openlv
        ?? null,
      loadlv: this.rankConfRaw.loadlv
        ?? null,
    };
  }
  // 旧 RankTipsView.updateStr 读
  // ranktitleconfig[type][rank]
  // pictips/tips; 缺表/缺行 null
  // (rankConfMissing 区分缺表)。
  rankTitleRow(type, rank) {
    const row =
      this.rankTitleConf?.[type]?.[rank];
    if (!row || typeof row !== "object")
      return null;
    return {
      pictips: row.pictips ?? null,
      tips: row.tips ?? null,
      rank: row.rank ?? null,
      enRankLevel: row.enRankLevel
        ?? null,
    };
  }
  // 旧 VipData.getMaxLv: MonthCard-
  // Config 中 superRightLV>-1 的
  // 行折 vipConfig 后计键数 (真实
  // 7); 缺表 null 与 0 档区分。
  rankVipMaxLv() {
    if (!this.monthCardConf) return null;
    const levels = new Set();
    for (const row of Object.values(
        this.monthCardConf)) {
      if (row && typeof row === "object"
          && row.superRightLV != null
          && row.superRightLV > -1)
        levels.add(row.superRightLV);
    }
    return levels.size;
  }
  rankConfMissing() {
    return {
      rank: !this.rankConfRaw,
      title: !this.rankTitleConf,
      monthCard: !this.monthCardConf,
    };
  }
  // ---- 飞鞋 FlyTable/FlyLevel 视图 ----
  // 旧 FlyShoesBtnListView.creatItem
  // for..in FlyTable (整数键升序)
  // 跳过 hidden 拼页签; getDataById
  // 按 map[].id 查 FlyLevel 行;
  // setBottom 直查 FlyTable[id].cost。
  // 行原样浅拷, 缺表 null/缺行 null
  // (flyConfMissing 区分缺表)。
  flyTableRows() {
    if (!this.flyTableConf) return null;
    return Object.values(this.flyTableConf)
      .filter((r) => r
        && typeof r === "object")
      .map((r) => ({
        id: r.id ?? null,
        name: r.name ?? null,
        cost: r.cost ?? null,
        hidden: r.hidden ?? null,
        map: Array.isArray(r.map)
          ? r.map.map((m) => ({
              id: m?.id ?? null }))
          : null,
      }));
  }
  flyTableRow(id) {
    const r = this.flyTableConf?.[id];
    if (!r || typeof r !== "object")
      return null;
    return {
      id: r.id ?? null,
      name: r.name ?? null,
      cost: r.cost ?? null,
      hidden: r.hidden ?? null,
      map: Array.isArray(r.map)
        ? r.map.map((m) => ({
            id: m?.id ?? null }))
        : null,
    };
  }
  flyLevelRow(id) {
    const r = this.flyLevelConf?.[id];
    if (!r || typeof r !== "object")
      return null;
    return {
      id: r.id ?? null,
      name: r.name ?? null,
      cost: r.cost ?? null,
      level: r.level ?? null,
      circle: r.circle ?? null,
      day: r.day ?? null,
      openlevel: r.openlevel ?? null,
      opencircle: r.opencircle ?? null,
      openday: r.openday ?? null,
      yuanbao: r.yuanbao ?? null,
    };
  }
  flyConfMissing() {
    return {
      table: !this.flyTableConf,
      level: !this.flyLevelConf,
    };
  }
  // ---- VIP MonthCard/privilege 视图 ----
  // 旧 VipData.getVipConfig 折
  // MonthCardConfig 中 superRightLV
  // 真值且 >-1 的行按等级键入表
  // (同级后行覆盖, 整数键迭代序);
  // showVipList for..in privilege-
  // LevelConfig 原序拼行。行浅拷
  // 字段, 缺表 null/缺行 null
  // (vipConfMissing 区分缺表)。
  vipConfigRows() {
    if (!this.monthCardConf) return null;
    const byLv = new Map();
    for (const r of Object.values(
        this.monthCardConf)) {
      if (r && typeof r === "object"
          && r.superRightLV
          && r.superRightLV > -1)
        byLv.set(r.superRightLV, r);
    }
    return [...byLv.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([, r]) => ({
        idx: r.idx ?? null,
        name: r.name ?? null,
        superRightLV: r.superRightLV,
        ViewType: r.ViewType ?? null,
        Ybprice: r.Ybprice ?? null,
        Ylprice: r.Ylprice ?? null,
        buyAward: Array.isArray(r.buyAward)
          ? r.buyAward.map((a) => ({
              type: a?.type ?? null,
              id: a?.id ?? null,
              count: a?.count ?? null }))
          : null,
        pictures: Array.isArray(r.pictures)
          ? [...r.pictures] : null,
        heraldid: r.heraldid ?? null,
        displaylimit: r.displaylimit
          && typeof r.displaylimit
            === "object"
          ? { ...r.displaylimit } : null,
        consume: r.consume
          && typeof r.consume === "object"
          ? { type: r.consume.type ?? null,
              id: r.consume.id ?? null,
              count: r.consume.count ?? null }
          : null,
      }));
  }
  vipRowByLv(lv) {
    const rows = this.vipConfigRows();
    return rows?.find(
      (r) => r.superRightLV === lv)
      ?? null;
  }
  privilegeLevelRows() {
    if (!this.privilegeLevelConf)
      return null;
    return Object.values(
        this.privilegeLevelConf)
      .filter((r) => r
        && typeof r === "object")
      .map((r) => ({
        idx: r.idx ?? null,
        tequan: r.tequan ?? null,
        baika: r.baika ?? null,
        lvka: r.lvka ?? null,
        lanka: r.lanka ?? null,
        zika: r.zika ?? null,
        chengka: r.chengka ?? null,
        tips: r.tips ?? null,
      }));
  }
  vipConfMissing() {
    return {
      monthCard: !this.monthCardConf,
      privilege: !this.privilegeLevelConf,
    };
  }
  // ---- 累计在线 OnlineTimeReward 视图 ----
  // 旧 CumulativeOnlineView.open
  // for..in OnlineTimeRewardConfig
  // [type] 拼行 (整数键升序, 键与
  // 行 id 分开透出: getCurrTimeData
  // 用键、红点/领取位用 id);
  // 缺表/缺型 null
  // (cumulativeOnlineConfMissing
  // 区分)。行浅拷字段。
  cumulativeOnlineRows(type) {
    const byKey = this.onlineTimeConfRaw
      ?.[type] ?? this.onlineTimeConfRaw
      ?.[String(type)] ?? null;
    if (!byKey || typeof byKey !== "object")
      return null;
    return Object.entries(byKey)
      .filter(([, r]) => r
        && typeof r === "object")
      .sort((a, b) =>
        Number(a[0]) - Number(b[0]))
      .map(([key, r]) => ({
        key,
        type: r.type ?? null,
        id: r.id ?? null,
        onlineTimes: r.onlineTimes ?? null,
        LimitTxt: r.LimitTxt ?? null,
        reward: Array.isArray(r.reward)
          ? r.reward.map((a) => ({
              type: a?.type ?? null,
              id: a?.id ?? null,
              count: a?.count ?? null }))
          : null,
      }));
  }
  cumulativeOnlineConfMissing() {
    return {
      type1: !this.onlineTimeConfRaw?.[1]
        && !this.onlineTimeConfRaw?.["1"],
      type2: !this.onlineTimeConfRaw?.[2]
        && !this.onlineTimeConfRaw?.["2"],
    };
  }
  // ---- 捐献榜 Activity16 视图 ----
  // 旧 DonationRankWin.getActInfo
  // getActivityConfigById(20):
  // ActivitiesConf[20].ActivityType
  // =16, Activity16Config 为扁平
  // 表整表回退命中本体
  // {minValue,ruleID,name,describe,
  // rewards[{content,reward}]}
  // (真实 rewards reward 跳过 6);
  // 缺活动行/缺详情表 null
  // (donationConfMissing 区分)。
  donationRankConf(actId = 20) {
    const row = this.activityConfigById(actId);
    if (!row || typeof row !== "object")
      return null;
    return {
      Id: row.Id ?? null,
      minValue: row.minValue ?? null,
      ruleID: row.ruleID ?? null,
      name: row.name ?? null,
      describe: row.describe ?? null,
      rewards: Array.isArray(row.rewards)
        ? row.rewards.map((r) => ({
            content: r?.content ?? null,
            reward: r?.reward ?? null,
            actorid: r?.actorid ?? null }))
        : null,
    };
  }
  donationConfMissing(actId = 20) {
    return !this.activityConfigById(actId);
  }
  // ---- 首充 Activity10003 视图 ----
  // 旧 ActvityFirstChargeView 直读
  // VlaoF.Activity10003Config
  // [10003][职业1-3][天1-3]
  // {Id,name,Count,GiftTable
  // [{type,id,count}],weaponeff,
  // Description 仅 [1][1]} (真实
  // 三职业三天各 4 项, Count 恒 1);
  // 缺表/缺 [10003] 返 null
  // (firstChargeConfMissing 区分)。
  firstChargeConf() {
    const table = this.activityDetailTables
      .get(10003) ?? null;
    const byJob = table?.[10003] ?? null;
    if (!byJob || typeof byJob !== "object")
      return null;
    return byJob;
  }
  firstChargeConfMissing() {
    return !this.firstChargeConf();
  }
  // ---- 再充 Activity10021 视图 ----
  // 旧 ActvitySecondChargeView 直读
  // VlaoF.Activity10021Config
  // [10274][职业1-3][1]
  // {Id,name,Count,GiftTable
  // [{type,id,count}],weaponeff,
  // Description} (真实三职业仅
  // 第1天各 4 项, name 仍「首充」,
  // Count 恒 1 但门槛写死 sum>=2);
  // 缺表/缺 [10274] 返 null
  // (secondChargeConfMissing 区分)。
  secondChargeConf() {
    const table = this.activityDetailTables
      .get(10021) ?? null;
    const byJob = table?.[10274] ?? null;
    if (!byJob || typeof byJob !== "object")
      return null;
    return byJob;
  }
  secondChargeConfMissing() {
    return !this.secondChargeConf();
  }
  // ---- 在线奖励 Activity10038 视图 ----
  // 旧 OnlineRewardsView/Manager
  // getActivityConfigById(actId):
  // ActivitiesConf[10408].
  // ActivityType=10038,
  // Activity10038Config[10408]
  // {Id,name 神秘福袋,isCheckTime,
  // reward[1-6]{time,awards
  // [{type,id,count}]}}; actId
  // 动态 (readData init(n.id)),
  // 缺活动行/缺详情表/无 reward
  // 返 null (ConfMissing 区分)。
  onlineRewardsConf(actId = 10408) {
    const row = this.activityConfigById(actId);
    if (!row || typeof row !== "object"
        || !row.reward
        || typeof row.reward !== "object")
      return null;
    return {
      Id: row.Id ?? null,
      name: row.name ?? null,
      isCheckTime: row.isCheckTime ?? null,
      reward: row.reward,
    };
  }
  onlineRewardsConfMissing(actId = 10408) {
    return !this.onlineRewardsConf(actId);
  }
  // ---- 秘境打宝 Activity28 视图 ----
  // 旧 SecretLandTreasureView
  // actid 写死 43,
  // getActivityConfigById(43):
  // ActivitiesConf[43].
  // ActivityType=28,
  // Activity28Config[43]
  // {Id,name 秘境打宝,fbId:25,
  // Duration:1800,AwardA/B/C
  // 各 [{type,id,count}]};
  // 缺活动行/缺详情/三档任一
  // 非数组返 null (ConfMissing
  // 区分, 旧整表回退会读
  // AwardX[0] 抛错)。
  secretLandConf() {
    const row = this.activityConfigById(43);
    if (!row || typeof row !== "object"
        || !Array.isArray(row.AwardA)
        || !Array.isArray(row.AwardB)
        || !Array.isArray(row.AwardC))
      return null;
    return {
      Id: row.Id ?? null,
      name: row.name ?? null,
      fbId: row.fbId ?? null,
      Duration: row.Duration ?? null,
      AwardA: row.AwardA,
      AwardB: row.AwardB,
      AwardC: row.AwardC,
    };
  }
  secretLandConfMissing() {
    return !this.secretLandConf();
  }
  // ---- 自动复活 ReliveConfig 视图 ----
  // 旧 AutoReviveWin.open 直读
  // VlaoF.ReliveConfig[reviveID]
  // (0/72 下发 id:u8); 行原样透出
  // (selectInfo 数组引用不拷, 旧
  // for..in 迭代), 缺表/缺行返
  // null (autoReviveConfMissing
  // 区分, 旧 n 真值守卫不赋值)。
  autoReviveConf(id) {
    const row = this.reliveConf?.[id]
      ?? null;
    return (row && typeof row === "object")
      ? row : null;
  }
  autoReviveConfMissing(id) {
    return !this.autoReviveConf(id);
  }
  autoReviveConfIds() {
    return this.reliveConf
      ? Object.keys(this.reliveConf)
          .map(Number).sort((a, b) => a - b)
      : null;
  }
  // ---- 狂暴 RageconstConfig 视图 ----
  // 旧 ViolentStateWin 直读
  // VlaoF.RageconstConfig 本体
  // (setMoneyCost 读 .RagePrice[0]/
  // .RageCardLv, updateList 读
  // .title1/.text1/.title2/.text2);
  // 字段原样透出 (数组引用不拷,
  // 旧直接喂 ArrayCollection),
  // 缺表返 null (rageConfMissing
  // 区分, 旧 setMoneyCost 读
  // undefined.RagePrice 抛错)。
  rageConf() {
    const c = this.rageConfRaw;
    if (!c) return null;
    return {
      title1: c.title1 ?? null,
      title2: c.title2 ?? null,
      text1: c.text1 ?? null,
      text2: c.text2 ?? null,
      RageCardLv: c.RageCardLv ?? null,
      RagePrice: c.RagePrice ?? null,
    };
  }
  rageConfMissing() {
    return !this.rageConfRaw;
  }
  // ---- StdItems 原始行视图 ----
  // 旧 UseBossBoxView 直读
  // VlaoF.StdItems[id] 的
  // name/id/showQuality (getter
  // 缺省 0)/cost/icon/iseffect/
  // itemEff; 缺行返 null (旧读
  // .name 抛错), 缺表由
  // stdItemsMissing 区分空表。
  stdItemRow(id) {
    const row = this.items.get(id);
    if (!row) return null;
    return {
      id: row.id,
      name: row.name ?? null,
      showQuality: row.showQuality
        ? row.showQuality : 0,
      cost: row.cost ?? null,
      icon: row.icon ?? null,
      iseffect: row.iseffect ?? null,
      itemEff: row.itemEff ?? null,
    };
  }
  // ---- NpcFunctions 行视图 ----
  // 旧 WashRedNameView 直读
  // VlaoF.NpcFunctions[npcId]
  // .param3 数组 (引用不拷, 旧
  // 顺序迭代); 缺行返 null (旧读
  // .param3 抛错), 缺表由
  // npcFunctionsMissing 区分。
  npcFunctionRow(id) {
    const row = this.npcFunctionsRaw?.[id]
      ?? null;
    if (!row || typeof row !== "object")
      return null;
    return {
      id: row.id ?? null,
      funcType: row.funcType ?? null,
      param1: row.param1 ?? null,
      param2: row.param2 ?? null,
      param3: row.param3 ?? null,
    };
  }
  // ---- NoticeConfig 行视图 ----
  // 旧 ShabakRewardsWin 直读
  // VlaoF.NoticeConfig[4], 真值才
  // 喂 showreward 数组 (引用不拷);
  // 缺行返 null (旧守卫跳过列表
  // 残留), 缺表由
  // noticeConfigMissing 区分。
  noticeRow(id) {
    const row = this.noticeConfRaw?.[id]
      ?? null;
    if (!row || typeof row !== "object")
      return null;
    return {
      showreward: row.showreward ?? null,
      ActivityID: row.ActivityID ?? null,
      ActivityID2: row.ActivityID2 ?? null,
      position: row.position ?? null,
      noticetips: row.noticetips ?? null,
    };
  }
  // ---- NPC 主窗行视图 ----
  // 旧 NpcView 直读 VlaoF.Npc[actorId]
  // 守卫 if(e) 才赋值, 缺行返 null
  // (整窗残留); funcGroup/talk 等
  // 原样透出不拷。
  npcRow(id) {
    const row = this.npcConfRaw?.[id]
      ?? null;
    if (!row || typeof row !== "object")
      return null;
    return {
      id: row.id ?? null,
      name: row.name ?? null,
      talk: row.talk ?? null,
      lookRewardStr:
        row.lookRewardStr ?? null,
      lookRewardDesc:
        row.lookRewardDesc ?? null,
      funcGroup: row.funcGroup ?? null,
    };
  }
  funExhibitionRow(id) {
    const row =
      this.funExhibitionConf?.[id] ?? null;
    if (!row || typeof row !== "object")
      return null;
    return { id: row.id ?? null,
      funName: row.funName ?? null,
      view: row.view ?? null };
  }
  showActivityRow(id) {
    const row =
      this.showActivityConf?.[id] ?? null;
    if (!row || typeof row !== "object")
      return null;
    return { actID: row.actID ?? null,
      btnName: row.btnName ?? null,
      actIDArr: row.actIDArr ?? null };
  }
  npcTransRow(id) {
    const row =
      this.npcTransConf?.[id] ?? null;
    if (!row || typeof row !== "object")
      return null;
    return { ...row };
  }
  // ---- 充值主窗行视图 ----
  // 旧 open 直读 ProdItemMapConf
  // [pfID+""] 后 for..in 逐行 push
  // (对象值序); 缺表返 null, 组缺失
  // 返 [] (旧 for..in undefined 不
  // 抛错), 组缺失另由
  // prodItemPfMissing 区分空组。
  prodItemRows(pfID) {
    if (!this.prodItemMapConf)
      return null;
    const grp =
      this.prodItemMapConf[pfID + ""];
    if (!grp || typeof grp !== "object")
      return [];
    return Object.values(grp)
      .filter((r) => r
        && typeof r === "object")
      .map((r) => ({ ...r }));
  }
  prodItemPfMissing(pfID) {
    if (!this.prodItemMapConf)
      return true;
    const grp =
      this.prodItemMapConf[pfID + ""];
    return !grp
      || typeof grp !== "object";
  }
  // RechargeConf[ItemId]: 旧 onPay
  // 直读 .Num 无守卫, 缺行返 null
  // 由数据层显形抛错。
  rechargeRow(itemId) {
    const row =
      this.rechargeConf?.[itemId] ?? null;
    if (!row || typeof row !== "object")
      return null;
    return { Num: row.Num ?? null,
      ItemId: row.ItemId ?? null };
  }
  // 福利页签行 (旧遍历
  // ActivityWelfareConf 按
  // actId 松比较找首行); 缺表/
  // 缺行 null。
  activityWelfareRow(actId) {
    if (!this.activityWelfareRows)
      return null;
    return this.activityWelfareRows
      .find((r) => r.actId == actId) ?? null;
  }
  ruleIds() {
    return this.ruleConf
      ? Object.keys(this.ruleConf)
          .map(Number).sort((a, b) => a - b)
      : null;
  }
  // ---- 4366 福利配置视图 ----
  // 旧 FuLi4366Win.updateView 读
  // Platform4366Config.reward1[0]/
  // reward2/reward3, mouseMove 读
  // reward4[0], 微端窗读
  // rewardClient; 非数组字段旧
  // 真值判定后直接喂 Array-
  // Collection, 本层非数组按
  // 缺失 null 透出。缺表返 null
  // (fuli4366ConfMissing 区分)。
  platform4366Rewards() {
    const c = this.platform4366Conf;
    if (!c) return null;
    const arr = (v) =>
      Array.isArray(v) ? v : null;
    return {
      reward1: arr(c.reward1),
      reward2: arr(c.reward2),
      reward3: arr(c.reward3),
      reward4: arr(c.reward4),
      rewardClient: arr(c.rewardClient),
    };
  }
  // 登录礼行: 旧 updateView/
  // getRedPoint 均 for..in 遍历
  // Login4366Config (整数键升序),
  // 行 {day,reward} 原样浅拷。
  // 缺表返 null, 空表返 []。
  login4366Rows() {
    if (!this.login4366Conf) return null;
    return Object.values(this.login4366Conf)
      .filter((r) => r
        && typeof r === "object")
      .map((r) => ({
        day: r.day ?? null,
        reward: Array.isArray(r.reward)
          ? r.reward : null,
      }));
  }
  fuli4366ConfMissing() {
    return {
      platform: !this.platform4366Conf,
      login: !this.login4366Conf,
    };
  }
}

// 背包页签格子视图: BagStore + 配置表 -> gridNum 个格子
// (不足补空格, 物品多于格子数时按物品数扩, 不丢物品)。
// 数量文本与旧客户端一致 btCount>1 才显示; 大数缩写
// (CommonUtils.overLength) 规则未核, 先原样透出数字。
export function bagCellsFor(bag, tables, tab = 0) {
  const items = bag?.tabs?.[tab] ?? [];
  const gridNum = Math.max(bag?.gridNums?.[tab] ?? 0, items.length);
  return Array.from({ length: gridNum }, (_, i) => {
    const it = items[i];
    if (!it) return { index: i, empty: true };
    const view = tables?.itemView(it.wItemId) ?? null;
    return {
      index: i,
      empty: false,
      series: it.series,
      wItemId: it.wItemId,
      unknown: !view,
      name: view?.name || `物品${it.wItemId}`,
      iconName: view?.iconName ?? "",
      quality: view?.quality ?? 0,
      qualityBg: view?.qualityBg ?? "quality_0",
      count: it.btCount,
      countText: it.btCount > 1 ? String(it.btCount) : "",
      starText: it.wStar > 0 ? `+${it.wStar}` : "",
      strong: it.btStrong ?? 0,
      bestEquip: !!it.topLine,
    };
  });
}
