// 设置面板纯逻辑 (离线, 不连
// 服务器): SettingStore (快捷键
// keyInfo/七组 setUpInfo/物品行)
// + ItemSetting/Recycling 配置
// -> 分组开关行/数值行/快捷键位
// 行/物品拾取标记汇总/选中详情。
// 切片页只负责 DOM 与点击发包
// (开关行切换发 17/4、恢复默认
// 发 17/6); 旧 SetUpView 打开不
// 拉包 (快捷键进图初始化拉,
// 17/3 全量服务端推送), live
// 打开同样不发包。行标签为本层
// 按 Kdae key 名给的中文 gloss,
// 非旧语言包文案。配置未注入时
// 物品/回收行透出未加载。

import { SETTING_GROUP,
         SETTING_KEY }
  from "./setting.mjs";

const G = SETTING_GROUP, K = SETTING_KEY;
// [group, 组名, 开关行 [发送key,
// 本地key, 标签], 数值行 [key,标签]]
// 发送 key 口径见 setting.mjs 头注
// (药品位号1-7/物品位pos/回收
// optionid, 其余同本地 key)。
const GROUP_DEFS = [
  [G.Basics, "基础", [
    [K.ShowHuman, K.ShowHuman, "显示人物"],
    [K.ShowMonster, K.ShowMonster,
     "显示怪物"],
    [K.Bit3, K.Bit3, "Bit3"],
    [K.Network, K.Network, "Network"],
    [K.Recommend, K.Recommend,
     "Recommend"],
    [K.Chase, K.Chase, "Chase"],
    [K.autoTask, K.autoTask, "自动任务"],
    [K.Skill1, K.Skill1, "Skill1"],
    [K.Skill2, K.Skill2, "Skill2"],
    [K.Skill3, K.Skill3, "Skill3"],
    [K.autoRecycle, K.autoRecycle,
     "自动回收"],
    [K.counterAtk, K.counterAtk,
     "反击"],
    [K.shieldPet, K.shieldPet,
     "屏蔽宠物"],
  ], []],
  [G.System, "系统", [
    [K.Sound, K.Sound, "音效"],
    [K.BgSound, K.BgSound, "背景音乐"],
    [K.HighQuality, K.HighQuality,
     "高画质60帧"],
    [K.LowQuality, K.LowQuality,
     "低画质30帧"],
    [K.SwimShow, K.SwimShow,
     "SwimShow10帧"],
    [K.scale1, K.scale1, "缩放1"],
    [K.scale2, K.scale2, "缩放1.25"],
    [K.scale3, K.scale3, "缩放1.5"],
    [K.closeEff, K.closeEff, "关闭特效"],
    [K.Rocker, K.Rocker, "摇杆样式"],
    [K.closeMap, K.closeMap, "closeMap"],
  ], []],
  [G.Items, "物品", [
    [K.ItemAllPick, K.ItemAllPick,
     "全部拾取(All_Pick)"],
    [K.ItemAllMark, K.ItemAllMark,
     "全部标记(All_Mark)"],
  ], []],
  [G.Drugs, "药品", [
    [1, K.DrugsPer, "百分比模式"],
    [2, K.DrugsBlood, "血量模式"],
    [3, K.DrugsComRed, "普通红药"],
    [4, K.DrugsComBlue, "普通蓝药"],
    [5, K.DrugsMomentRed, "瞬回红药"],
    [6, K.DrugsMomentBlue, "瞬回蓝药"],
    [7, K.DrugsSelectLiaoShangYao,
     "疗伤药"],
  ], [
    [K.DrugsRed, "Red"],
    [K.DrugsBlue, "Blue"],
    [K.DrugsWinkRed, "WinkRed"],
    [K.DrugsWinkBlue, "WinkBlue"],
    [K.DrugsLiaoShangYao, "LiaoShangYao"],
    [K.DrugsHP, "HP"],
    [K.DrugsHPTime, "HP_TIME"],
    [K.DrugsMP, "MP"],
    [K.DrugsMPTime, "MP_TIME"],
    [K.DrugsMomentHP, "MOMENT_HP"],
    [K.DrugsMomentHPTime,
     "MOMENT_HP_TIME"],
    [K.DrugsMomentMP, "MOMENT_MP"],
    [K.DrugsMomentMPTime,
     "MOMENT_MP_TIME"],
    [K.DrugsLiaoShangYaoHp,
     "LiaoShangYaoHp"],
    [K.DrugsLiaoShangYaoTime,
     "LiaoShangYaoTime"],
  ]],
  [G.Protection, "保护", [
    [K.Hp1State, K.Hp1State, "保护1开关"],
    [K.Hp2State, K.Hp2State, "保护2开关"],
  ], [
    [K.Hp1Val, "Hp1Val"],
    [K.Hp1Item, "Hp1Item"],
    [K.Hp2Val, "Hp2Val"],
    [K.Hp2Item, "Hp2Item"],
  ]],
  [G.AI, "挂机", [
    [1, 1, "MaxHpMonster1"],
    [2, 2, "DotPickItem1"],
    [3, 3, "PickItem1"],
    [4, 4, "护符"],
    [5, 5, "召唤神兽"],
    [6, 6, "HpMin"],
    [7, 7, "Hemophagy"],
    [8, 8, "Thunderbolt"],
    [9, 9, "Poison"],
    [10, 10, "iceBluster"],
    [11, 11, "isRainFire"],
    [12, 12, "ltZhanShi"],
    [13, 13, "ltFashi"],
    [14, 14, "ltDaoShi"],
  ], [
    [K.AiSkillID, "skillID"],
    [K.AiPet, "pet"],
    [K.AiHpLess, "hpLess"],
    [K.AiHpLessSkill, "hpLessSkill"],
  ]],
  [G.Recycle, "回收", [], []],
];

export function settingPanelStateFor({
    setting = null, tables = null,
    open = false, selected = null } = {}) {
  const store = setting;
  if (tables && store && !store._conf)
    store.setConfProviders({
      itemSettingRows: () =>
        tables.itemSettingRows(),
      recyclingSettingRows: () =>
        tables.recyclingSettingRows(),
      itemView: (id) => tables.itemView(id),
    });
  const groups = GROUP_DEFS.map(
    ([group, name, switches, values]) => {
      const info = store?.setUpInfo[group];
      const switchRows = switches.map(
        ([sendKey, localKey, label]) => {
          const value = info
            ? info[localKey] : undefined;
          const on = !!value;
          return { group, sendKey, localKey,
            label, value: value ?? null, on,
            display: `${label}: `
              + `${info ? (on ? "开" : "关")
                        : "未下发"}` };
        });
      // 回收开关行走配置行
      // (optionid 发送, 本地键 -1)
      if (group === G.Recycle) {
        const rows = store
          ?.recyclingSettingRows() ?? null;
        if (rows)
          for (const row of rows) {
            const value = info
              ? info[row.optionid - 1]
              : undefined;
            switchRows.push({
              group, sendKey: row.optionid,
              localKey: row.optionid - 1,
              label: row.name
                || `option${row.optionid}`,
              value: value ?? null,
              on: !!value,
              display: `${row.title ?? ""}`
                + `${row.name ?? ""}: `
                + `${info
                    ? (value ? "开" : "关")
                    : "未下发"}` });
          }
      }
      const valueRows = values.map(
        ([key, label]) => {
          const value = info
            ? info[key] : undefined;
          return { group, key, label,
            value: value ?? null,
            display: `${label}: `
              + `${value ?? "未下发"}` };
        });
      return { group, name,
        loaded: !!info,
        switchRows, valueRows,
        display: `${name}`
          + `${info ? "" : "(未下发)"}` };
    });
  const keyRows = store
    ? Object.values(store.keyInfo)
        .sort((a, b) => a.pos - b.pos)
        .map((k) => ({
          ...k,
          display: `快捷键位${k.pos}: `
            + `type${k.type} id${k.id}` }))
    : [];
  const itemInfo = store?.setUpInfo[G.Items];
  const itemRows = (store?.itemList ?? [])
    .map((item) => ({
      idx: item.idx, itemId: item.itemId,
      name: item.itemName
        || item.itemNameKey
        || `物品${item.itemId}`,
      type: item.type,
      openDay: item.openDay,
      isSelected1: item.isSelected1,
      isSelected2: item.isSelected2,
      pos: item.pos,
      display: `${item.itemName
          || item.itemNameKey
          || `物品${item.itemId}`}`
        + ` 拾取${item.isSelected1}`
        + ` 标记${item.isSelected2}`,
    }));
  const pickCount = itemRows.filter(
    (r) => r.isSelected1).length;
  const markCount = itemRows.filter(
    (r) => r.isSelected2).length;
  const itemSummary = {
    total: itemRows.length,
    pickCount, markCount,
    allPick: itemInfo?.[K.ItemAllPick]
      ?? null,
    allMark: itemInfo?.[K.ItemAllMark]
      ?? null,
    pick: itemInfo?.[K.ItemPick] ?? null,
    mark: itemInfo?.[K.ItemMark] ?? null,
    configMissing: !!store?.settingsLoaded
      && !itemInfo,
  };
  const derived = store?.derived ?? null;
  const summaryText = store?.settingsLoaded
    ? `设置已下发`
      + `${derived
          ? ` 帧率${derived.frameRate}`
            + ` 缩放${derived.scale}`
          : ""}`
      + ` 快捷键${keyRows.length}位`
      + ` 物品拾取${pickCount}`
      + `/${itemSummary.total}`
      + ` 标记${markCount}`
      + `/${itemSummary.total}`
    : store?.keysLoaded
      ? `快捷键已下发${keyRows.length}位`
        + ` 设置全量未下发(17/3)`
      : "设置未下发(17/1快捷键/17/3全量)";
  const allSwitches = groups.flatMap(
    (g) => g.switchRows);
  const selectedRow = selected
    ? allSwitches.find(
        (r) => r.group === selected.group
          && r.sendKey === selected.sendKey)
      ?? null
    : allSwitches[0] ?? null;
  const detailText = !store?.loaded
    ? "设置未下发(17/1快捷键/17/3全量)"
    : itemSummary.configMissing
      ? "物品组配置未加载"
        + "(ItemSettingConfig 缺失,"
        + "旧整组不写)"
      : derived
        ? `音效${derived.sound}`
          + ` 背景音${derived.bgSound}`
          + ` 帧率${derived.frameRate}`
          + ` 缩放${derived.scale}`
          + `${derived.rocker
              ? ` 摇杆${derived.rocker}`
              : ""}`
          + ` 物品全拾取`
          + `${itemSummary.allPick}`
          + ` 全标记${itemSummary.allMark}`
          + ` 汇总Pick${itemSummary.pick}`
          + ` Mark${itemSummary.mark}`
        : "无选中开关";
  const signature = JSON.stringify(
    [open, summaryText, detailText,
     groups.map((g) => [
       g.switchRows.map((r) => r.display),
       g.valueRows.map((r) => r.display)]),
     keyRows.map((r) => r.display),
     itemRows.map((r) =>
       `${r.isSelected1}${r.isSelected2}`)
       .join(""),
     selectedRow?.group ?? null,
     selectedRow?.sendKey ?? null]);
  return { open, groups, keyRows,
           itemRows, itemSummary,
           summaryText, detailText,
           selected: selectedRow,
           derived,
           loaded: !!store?.loaded,
           keysLoaded: !!store?.keysLoaded,
           settingsLoaded:
             !!store?.settingsLoaded,
           signature };
}
