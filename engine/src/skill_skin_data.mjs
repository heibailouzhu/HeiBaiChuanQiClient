// 技能面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第三十二步, 角色子面板第七个,
// 仿 meridian/circle_skin_data.mjs 范式): 把
// 已学技能 (5/1 列表 + 5/2 更新合并) + 职业/
// 等级/转生/经脉/绑金属性 + SkillConf/
// SkillsLevelConf 配置 + 快捷键位按旧 view
// 赋值规则喂给 SkillSkin 绘制清单; 列表
// list 的 itemRenderer 旧 init 代码指定
// RoleSkillItemView (皮肤 RoleSkilltemSkin,
// EXML itemRendererSkinName 亦写), 本层
// listItemsFor 展开。type=0 职业技能页
// (skillClass=1, 标题「技能」ruleId=5) /
// type=1 通用页 (skillClass=3, 标题「通用」
// ruleId=6), 切片 ?skin=skill 默认 type0,
// ?skintype=1 通用页。
// 规则核旧 main.min.js 原文件
// RoleBasicSkillView (open/init/
// updateSkillList/updateSkill/onGetProps/
// callFunc) / RoleSkillItemView
// (childrenCreated/dataChanged/
// showGetPropsView/onClickHandler/
// mouseMoveUpgrade·phoneSkillTips 仅透出
// tips 数据不渲染) / RoleSkillDescView.
// setData (tips 本体不复刻) /
// SettingStore.getSkillKey (旧 XwoNAr) /
// GlobalStore.checkOpen (旧 mAYZL.
// isCheckOpen) / CrmPU 语言串
// (System5「技能」/System6「通用」/
// Omission_txt6「未学习」):
// - updateSkillList 遍历 SkillConf 全表
//   (数值键升序): isCheckOpen(isShowNeed)
//   且 !isDelete 且 (vocation==职业||
//   vocation==0), 再按 type 过 skillClass
//   (type1 只 3, 其余只 1; skillClass=2
//   怪技能两页都不出)。真实表 isShowNeed
//   只有 zsLevel/ngLevel 两字段。开放判定
//   未知 (ctx 缺失) 本层计数并排除该行,
//   不冒充已开放/未开放。职业未喂时整表
//   不喂 (loaded=false 皮肤默认), 不冒充
//   某职业; 已学列表未喂同理 (旧恒有
//   getUserSkill, 未学 level=0)。
// - 每行: level=已学等级或 0; cur=
//   SkillsLevelConf[id][level], next=
//   [level+1]; icon=cur.skillName, cur
//   缺失 (level=0 未学) 取 next.skillName
//   (旧 n?..:s.skillName; 两者皆缺旧解
//   引用抛错, 本层 missingConf 计数、
//   icon=null 不赋)。isMax=!next。
//   dragName="skillIcon_"+skillType+行序
//   (push 前 length)。state=getSkillKey
//   (id) 无键 -1。upgradeConds=next 的
//   (满级 null)。
// - 升级判定 (next.upgradeConds 存在时
//   isUpgrade/isRedDot 先真, 逐条查, 首个
//   不满足 break 并记 errorType=cond):
//   cond1 等级<value / cond4 转生<value /
//   cond6 经脉<value -> isUpgrade 与
//   isRedDot 同灭; cond2 绑金<value、
//   cond3 物品 (StdItems[value] 存在才查,
//   持有<count) -> 只灭 isRedDot,
//   isUpgrade 保持真 (点升级走获取途径
//   窗怪癖照录)。其余 cond 旧不查照录。
//   无 next 或无 upgradeConds 时
//   isUpgrade/isRedDot 恒假。最后
//   !SkillConf.isRedDot 则 isRedDot 灭
//   (isUpgrade 不受影响)。所需属性/余额
//   未喂时该条判定未知: isUpgrade/
//   isRedDot 透出 null 计数, 不冒充满足
//   (旧恒有属性)。
// - dataChanged (type 恒 1 本面板): icon.
//   source=icon, txt_name=name, redDot.
//   visible=!!isRedDot (未知 null 按假显
//   形、计数透出), txt_desc.visible=
//   !skillType (皮肤文案「被动技能」从不
//   改字照录), btn_key.visible=skillType
//   && !手机版, btn_key 文案 childrenCreated
//   富文本下划线「快捷设置」, txt_max.
//   visible=isMax, btn_upgrade.visible=
//   !isMax, keyLab.visible=!手机版,
//   phoneTipsGrp.visible=手机版
//   (childrenCreated 赋值)。level>0:
//   txt_level.visible=!isMax, text=
//   "Lv "+level, keyLab.text=keyArr[state]
//   或 "" (keyArr=1..6,Q,W,E,R,T,Y),
//   skillType&&!手机版时 newIcon (60x60
//   同 icon) 叠 icon_group 供拖拽 (本层
//   透出 drag 标记不渲染第二份图标计数)。
//   level=0: btn_key 隐, icon_group 隐,
//   txt_level 显且 text=「未学习」
//   (dataChanged 开头先赋、level 分支后
//   覆盖), icon 灰滤镜 (透出 gray 标记,
//   覆盖层不做滤镜计数), keyLab 文案
//   从不赋值保持皮肤默认空串照录。
//   bg (bg_jineng_1) 与 rect 从不赋值
//   皮肤默认照旧 (SKILL_BG 死常量不复刻)。
// - txt_get (获取道具链接) 皮肤默认隐,
//   本 view 从不赋值显隐/文案 (只挂点击
//   onGetProps itemId=261, $onClose 时
//   getPropsTxt 填文案), 本层不赋计数。
// 副作用不复刻 (交互层): btn_upgrade
// 点击发 5/3 升级 (isUpgrade 假时按
// errorType 弹 Common_84/243 提示)、
// 获取途径窗 GaimItemWin、btn_key 快捷键
// 设置窗、拖拽技能到技能栏、hover/手机
// tips (RoleSkillDescView 当前/下一级
// 描述+条件红绿)、升级特效 eff_jnsj、
// 滚动监听增删, 覆盖层只读赋值不发包。
// 旧死代码不复刻: maxHight/titleStr/
// ruleId 只存不用 (标题由角色外框显)、
// lhLevel/csLevel (技能 6/8 等级缓存只
// 触发刷新)、SKILL_BG、callFunc (本类
// 无调用方, 他人技能面板同名方法才用)。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数。
import { resolveSource } from "./exml.mjs";

export const SKILL_KEY_ARR = ["1", "2", "3", "4",
  "5", "6", "Q", "W", "E", "R", "T", "Y"];

// tables: ConfigTables 形 (skills Map /
// skillLevels Map / items Map); learned
// 已学技能 [{skillId,level}] 或 Map;
// job/level/circle/meridians/bindCoin
// 属性; itemCountFor(id)->持有|null;
// skillKeyFor(id)->键位 pos|-1;
// checkOpen(cond)->true|false|null;
// isPhone 手机版标记 (旧 KdbLz.qOtrbE.iFbP)
export function skillSkinData({
  tables = null, type = 0, job = null,
  level = null, circle = null, meridians = null,
  bindCoin = null, itemCountFor = null,
  learned = null, skillKeyFor = null,
  checkOpen = null, isPhone = false,
} = {}) {
  const data = {
    loaded: false, type, job,
    title: type === 1 ? "通用" : "技能",
    ruleId: type === 1 ? 6 : 5,
    isPhone: !!isPhone,
    items: [], redCount: 0,
    missingConf: 0, openUnknown: 0,
    condUnknown: 0,
    // txt_get 链接、tips 描述窗、拖拽
    // newIcon 第二份图标、升级特效宿主
    unassigned: 4,
  };
  if (!tables?.skills || job == null
      || learned == null) return data;
  data.loaded = true;
  const learnedLevel = new Map();
  const learnedRows = learned instanceof Map
    ? [...learned.values()] : learned;
  for (const s of learnedRows ?? []) {
    if (s?.skillId != null)
      learnedLevel.set(s.skillId, s.level ?? 0);
  }
  const rows = [...tables.skills.values()]
    .sort((a, b) => a.id - b.id);
  for (const conf of rows) {
    if (conf.isDelete) continue;
    if (conf.vocation !== job && conf.vocation !== 0)
      continue;
    // 旧先 isCheckOpen 再 skillClass 过滤,
    // 顺序不影响结果集; 未知计数只数本页行
    const wantClass = type === 1 ? 3 : 1;
    if (conf.skillClass !== wantClass) continue;
    const open = checkOpen
      ? checkOpen(conf.isShowNeed) : null;
    if (open == null) {
      if (conf.isShowNeed) {
        data.openUnknown++;
        continue;
      }
    } else if (!open) continue;
    const lv = learnedLevel.get(conf.id) ?? 0;
    const levels = tables.skillLevels?.get(conf.id);
    const cur = levels?.get(lv) ?? null;
    const next = levels?.get(lv + 1) ?? null;
    let icon = cur ? cur.skillName
      : next ? next.skillName : null;
    if (icon == null) data.missingConf++;
    // 升级/红点判定 (旧 updateSkillList)
    let isUpgrade = false, isRedDot = false;
    let errorType = 0, condUnknown = false;
    if (next?.upgradeConds) {
      isUpgrade = true;
      isRedDot = true;
      for (const cond of next.upgradeConds) {
        let fail = null; // null 未知
        let redOnly = false;
        if (cond.cond === 1)
          fail = level == null ? null
            : level < cond.value;
        else if (cond.cond === 4)
          fail = circle == null ? null
            : circle < cond.value;
        else if (cond.cond === 6)
          fail = meridians == null ? null
            : meridians < cond.value;
        else if (cond.cond === 2) {
          redOnly = true;
          fail = bindCoin == null ? null
            : cond.value > bindCoin;
        } else if (cond.cond === 3) {
          redOnly = true;
          if (tables.items?.get(cond.value)) {
            const have = itemCountFor?.(cond.value)
              ?? null;
            fail = have == null ? null
              : cond.count > have;
          } else fail = false;
        } else continue;
        if (fail === null) {
          condUnknown = true;
          errorType = cond.cond;
          break;
        }
        if (fail) {
          if (!redOnly) isUpgrade = false;
          isRedDot = false;
          errorType = cond.cond;
          break;
        }
      }
    }
    if (condUnknown) {
      data.condUnknown++;
      isUpgrade = null;
      isRedDot = null;
    }
    if (!conf.isRedDot && isRedDot) isRedDot = false;
    const state = skillKeyFor?.(conf.id) ?? -1;
    data.items.push({
      kind: "skillItem",
      type: 1, skillId: conf.id, level: lv,
      name: conf.name, state,
      dragName: `skillIcon_${conf.skillType}`
        + `${data.items.length}`,
      icon, isMax: !next, isUpgrade, isRedDot,
      errorType, skillType: conf.skillType,
      upgradeConds: next?.upgradeConds ?? null,
      condUnknown,
    });
    if (isRedDot) data.redCount++;
  }
  return data;
}

// 单行赋值视图 (旧 RoleSkillItemView.
// dataChanged + childrenCreated)
export function skillItemView(item, isPhone = false) {
  const lv = item.level;
  return {
    iconSource: item.icon,
    nameText: item.name,
    redVisible: !!item.isRedDot,
    descVisible: !item.skillType,
    descText: "被动技能",
    keyBtnVisible: lv
      ? !!(item.skillType && !isPhone) : false,
    keyBtnText: "快捷设置",
    maxVisible: item.isMax,
    upgradeVisible: !item.isMax,
    keyLabVisible: !isPhone,
    keyLabText: lv
      ? SKILL_KEY_ARR[item.state] ?? "" : null,
    phoneTipsVisible: !!isPhone,
    levelVisible: lv ? !item.isMax : true,
    levelText: lv ? `Lv ${lv}` : "未学习",
    iconGroupVisible: !!lv,
    gray: !lv,
    drag: !!(lv && item.skillType && !isPhone),
  };
}

// 给 buildDrawList 的 listItemsFor: list
// 喂技能行 (渲染器皮肤 EXML 写
// RoleSkilltemSkin)
export function skillListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag === "List" && id === "list")
      return (data?.items ?? []).map((d) => ({
        data: d, skinName: "RoleSkilltemSkin" }));
    return null;
  };
}

export function skillSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 技能行 (图标/名/
// 等级/满级/被动/快捷设置/键位/升级钮/
// 红点/手机提示组), 最后按父链重算
// effectiveVisible。
export function applySkillSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    skillItems: 0, redDots: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    missingConf: data.missingConf ?? 0,
    openUnknown: data.openUnknown ?? 0,
    condUnknown: data.condUnknown ?? 0,
    loaded: data.loaded,
    unassigned: data.unassigned ?? 0,
  };
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id
      && (i.path.startsWith(`${host.path}@`)
        || i.path.startsWith(`${host.path}/`))) ?? null;
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label) item.label = { ...item.label, text };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = { ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved = resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "") stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source, resolved: null,
        missing: null, sourceEmpty: source === "" };
    }
    item.runtimeData = { ...(item.runtimeData ?? {}),
      source };
  };

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind !== "skillItem") continue;
    stats.skillItems++;
    if (d.isRedDot) stats.redDots++;
    const v = skillItemView(d, data.isPhone);
    r.runtimeData = { ...(r.runtimeData ?? {}),
      skillId: d.skillId, level: d.level,
      isMax: d.isMax, isUpgrade: d.isUpgrade,
      errorType: d.errorType, state: d.state,
      dragName: d.dragName, gray: v.gray,
      drag: v.drag, condUnknown: d.condUnknown };
    setVisible(r, true);
    setImage(childOf(r, "icon"), v.iconSource);
    setLabel(childOf(r, "txt_name"), v.nameText);
    setLabel(childOf(r, "txt_level"), v.levelText);
    setVisible(childOf(r, "txt_level"),
      v.levelVisible);
    setVisible(childOf(r, "txt_max"), v.maxVisible);
    setVisible(childOf(r, "txt_desc"),
      v.descVisible);
    const btnKey = childOf(r, "btn_key");
    setVisible(btnKey, v.keyBtnVisible);
    setLabel(btnKey, v.keyBtnText,
      { underline: true });
    setVisible(childOf(r, "btn_upgrade"),
      v.upgradeVisible);
    setVisible(childOf(r, "redDot"), v.redVisible,
      { isRedDot: d.isRedDot });
    setVisible(childOf(r, "icon_group"),
      v.iconGroupVisible, { drag: v.drag });
    const keyLab = childOf(r, "keyLab");
    setVisible(keyLab, v.keyLabVisible);
    setLabel(keyLab, v.keyLabText);
    setVisible(childOf(r, "phoneTipsGrp"),
      v.phoneTipsVisible);
    // bg/rect 旧从不赋值, 皮肤默认照旧
  }
  // txt_get 旧从不赋值显隐/文案 (皮肤默认隐)
  const txtGet = list.items.find(
    (i) => i.id === "txt_get") ?? null;
  if (!txtGet) stats.hostMissing.push("txt_get");
  else txtGet.runtimeData = {
    ...(txtGet.runtimeData ?? {}),
    unassigned: true };
  // effectiveVisible 按父链重算 (同 meridian 层)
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
      if (parent && parent !== item) return parent;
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
