// 配置表消费层 (离线, 不连服务器): 前端 config.json (config.xml 内 zip)
// 的 StdItems / SkillConf / SkillsLevelConf / TaskDisplayConfig 四表
// -> 物品/技能名与图标资源名、任务显示文案, 供背包面板、HUD 技能栏
// 与任务面板渲染。配置本体不入仓 (公开仓), 调用方负责拿到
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

export class ConfigTables {
  // raw: config.json 解析后的对象 (表名 -> {id字符串: 行});
  // 缺表按空表处理不崩 (旧表漂移时渲染层降级为未知物品)。
  constructor(raw = {}) {
    this.items = new Map();
    for (const row of Object.values(raw.StdItems ?? {})) {
      if (row?.id != null) this.items.set(row.id, row);
    }
    this.skills = new Map();
    for (const row of Object.values(raw.SkillConf ?? {})) {
      if (row?.id != null) this.skills.set(row.id, row);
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
      iseffect: row.iseffect ?? null,
      itemEff: row.itemEff ?? null,
    };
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
