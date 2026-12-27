// 设置面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第三十六步, 系统面板): 把
// 设置全量 (17/3 SettingStore) + Basics/
// System/ItemSetting/Recycling/ItemType
// 五表 + SkillConf/SkillsLevelConf (保护
// 下拉/基础技能名) 按旧 view 赋值规则喂
// 给 SetUpSkin 绘制清单; 子页皮肤不在主
// EXML 引用闭包内 (旧 SetUpView.openPag
// 按页签动态 new 子 view 加进 pageGrp),
// 调用方按 data.viewSkinClass 另建子清单
// 以 subList 传入合并进 pageGrp (仿兵魂)。
// 页签序 0基础/1系统/2物品/3药品/4保护/
// 5挂机/6回收 (tabAry 写死中文名), 与
// BRMgl 分组号 (Basics1/Items2/Drugs3/
// Protection4/AI5/System6/Recycle7) 不一致
// 照录。物品行 list (SetUpListItemSkin,
// 渲染器 SetUpItemView, 旧 SetUpItemList
// View 代码指定, EXML List 无 renderer)、
// 下拉行 dropDownList (Btn9Skin,
// ItemButtonRender)、回收组 boxList
// (SetUpRecycleItemSkin/SetUpRecycleItem)
// 与组内 boxList (SetUpRecycleItemCheck
// BoxSkin/SetUpRecycleItemCheckBox) 本层
// listItemsFor 展开 (嵌套 List 按宿主
// data.ID 区分)。
// 规则核旧 main.min.js 原文件 SetUpView /
// SetUpBaseView (basicsLab/labAry 运行时
// QuickLabel: basicsLab 色 13744500
// 0xd1b974、labAry 色 14471870 0xdcd2be,
// size24 描边2, labAry 位置宿主 x+40
// (nX 覆盖)/y+7, 本层合成 Label 节点) /
// SetUpCheckBoxEui (label=qYVI 富文本,
// selected 直通内层 CheckBox; CheckBox2
// 皮肤无 upAndSelected, Egret 选中态
// 回退 down, iconDisplay 换 com_gou_2,
// 未选 com_gou_1) / SetUpBasics /
// SetUpSystem / SetUpItem+SetUpData
// (dicName[0] 按 openDay<=开服天数过滤,
// getItemSetData 按 type 过滤, 下拉页
// ItemTypeConfig) / SetUpItemView /
// SetUpDrugs+ComHSlider (HsValue:
// hsLab=floor(v)+%, hSlider.value=v,
// min0/max100, type 序 1/2/3/4/21) /
// SetUpProtect+SetDropDownView (setLabel/
// setIcon) / SetUpAI / SetUpRecycleView+
// SetUpRecycleItem+SetUpRecycleItemCheck
// Box / CrmPU 语言串 (SetUp_Title「设  置」
// /Btn「恢复默认」/Text0-69/System82
// 「任务提示」/Common_137/138/151-153/
// 157-160/183):
// - SetUpView.initUI: resetButton.label=
//   「恢复默认」, dragDropUI 标题「设  置」,
//   tabBar 数据 tabAry (TradeLineTabView:
//   label.text=name, 选中态 down 显
//   tab_01_1); setTabData: 回收页
//   resetButton 隐其余显, helpBtn 回收页
//   显 ruleId71、物品/药品/保护页显
//   ruleId=页签+25、基础/系统/挂机页隐,
//   bg2.height 系统页 500 其余 568 (bg2
//   皮肤 visible=false 旧从不置显, 只赋
//   高度照录)。open 无参页签 0。
// - 基础页: checkBox1-5/autoTask/
//   counterAtk/shieldPet 标签 Text1-5/
//   System82/Text62/Text63, selected=
//   Basics 组 key 1/2/3/4/5/7/12/13;
//   dataObj=BasicsSettingmConfig[1..5]/
//   [7]/[8]/showPet (counterAtk 的
//   dataObj 是 [8] 与 key12 错位照录,
//   只影响 hover tips); basicsLab
//   「通用选项」(22,23)+职业技能标题
//   (战 Text6/法 Text12/道 Text10,
//   22,176; 职业未知不推第二条计数);
//   skillGroup 运行时勾选: 按职业
//   skills1/2/3 行, SkillConf[skillId]
//   存在且已学 (hasSkill 注入, 未喂
//   计数不冒充) 才建, label=技能名,
//   selected=key pos+7 (8/9/10)。
//   skillGroup 子节点本体不在清单,
//   数据透出+宿主 runtimeData 计数。
// - 系统页: openSound/openBgSound/
//   highQuality/lowQuality/swimShow/
//   scale1-3/closeEff/closeMap 标签
//   Text14/15/Common151/152/153/158/
//   159/160/183/写死「屏蔽地图」,
//   selected=System 组 key 1/2/3/4/5/
//   6/7/8/9/12, dataObj=SystemSetting
//   mConfig[同 key] (closeMap [12]);
//   rocker1/2 标签 Text68/69 dataObj
//   [10]/[11] (与 Rocker key11 错位
//   照录), 仅手机显 (rockerImg 同),
//   rocker1.selected=!Rocker、rocker2
//   .selected=Rocker; basicsLab
//   「系统设置」(22,23)/「场景缩放」
//   (39,250), 手机加「摇杆操作模式」
//   (39,370)。
// - 物品页: pickUp/tabRed (皮肤
//   visible=false 照录不置显) selected=
//   Items Pick1000/Mark1001 汇总,
//   pickUpAll/tabRedAll selected=
//   All_Pick1/All_Mark2; labAry 快速
//   标签 Text17/18 (nX=-33)/19/20,
//   basicsLab Text34「物品名称」(22,23);
//   dropDownBtn.label 初值「全部」
//   (选页后 ItemTypeConfig[type].
//   pagename, itemType 注入模拟),
//   dropDownImage 恒隐 (initUI 置假,
//   展开下拉才换 com_ljt_1 交互层),
//   dropDownGroup 恒隐 (展开交互层),
//   下拉行 label=pagename (构造器写死
//   的 全部/武器/防具... dropDlist 在
//   initUI 被 ItemTypeConfig 覆盖,
//   死数据照录); 物品行: openDay 过滤
//   (sectionOpenDay 未喂时有 openDay
//   行全滤掉计数, 旧恒有开服天数) +
//   type 过滤 (itemType 0=全部),
//   setData 覆写 idx=列表序 (配置 idx
//   被毁照录, bg 按列表序奇偶
//   bg_quyu_1/2), txt_name=itemName
//   (哨兵 65533/65534/65535 名未核
//   透出语言键, 65533 紫 15140351
//   其余黄 16769029), check_pick_up/
//   check_marked_red selected=
//   isSelected1/2==1。
// - 药品页: percentageLab/hpLab 下划线
//   「按百分比/按血量自动吃药」;
//   percentageBox.selected=Per100、
//   hpbox.selected=Blood101, showRadio:
//   Per 真显 percentageGroup 隐 hpGroup,
//   Blood 真反之 (两假保持皮肤默认
//   百分比显, 两真后者胜); 五滑杆值=
//   Drugs key 1/2/3/4/21 (真值才取
//   否则 0), hsLab=floor(v)+%,
//   thumb 按 value/100 比例移位显形;
//   hpCheckBox1-5 selected=key102-106;
//   十输入框文本=key5/6/7/8/9/10/11/12/
//   22/23 (值+""; 时间字段旧赋数字
//   本层转字符串), 输入框本体无
//   Label 节点, 合成 Label 覆盖显形;
//   labGroup/txt_desc_0-3 旧只收集
//   从不赋值且皮肤 visible=false,
//   死组照录不赋。
// - 保护页: warnHp/warnHp2 标签
//   Text40「   血量低于」selected=
//   Protection Hp1State1/Hp2State2,
//   hp1/hp2Input 文本=Hp1Val13/
//   Hp2Val15; hp1Drop 恒显 SkillConf
//   [55] 名 (回城)+SkillsLevelConf
//   [55][1].skillName 图标, hp2Drop
//   恒显 [58] (随机), 与存值无关;
//   存值 Hp1Item<=0 或 ==58 旧本地
//   改 55 并发 17/5, Hp2Item<=0 或
//   ==55 改 58, 本层只透出 autoFix
//   不发包 (只读覆盖层); basicsLab
//   Text39「角色保护设置」(22,23)。
//   下拉展开/选技能属交互层, list
//   不喂数据。
// - 挂机页: basicsLab Text41「挂机
//   设置」(22,23); 按职业只显一组
//   jobGrp1 战/2 道/3 法 (职业未知
//   全隐计数); 战: isMaxHp1 Text43
//   key1、notPickItem1 Text44 key2、
//   pickItem1 Text45 key3、ltItem1
//   Text64 key12; 法: isThunderbolt3
//   Text49 key8、isIceBluster3
//   Common138 key10、isRainFire3
//   Common157 key11、ltItem3 Text65
//   key13、isMaxHp3/notPickItem3/
//   pickItem3 同战 key1/2/3; 道:
//   taoistArr 序 [isAutoRelease2,
//   isPoison,ltItem2,(isAutoHemophagy2
//   学了噬血术33 才插入),petGrp,
//   isAutoMaxHp2,notPickItem2,
//   pickItem2] 逐个 x=30,y=18+60*i
//   置显 (皮肤坐标被覆写照录),
//   标签 Text46/Common137/Text66/
//   Text48/Text43/44/45, key 4/9/14/
//   7/1/2/3, isAutoSummon2 (petGrp
//   内) Text47 key5, isCure2
//   selected=key6、hpInput 文本=
//   hpLess19, labAry isCure2 快速
//   标签 Text42; cureGrp 不在
//   taoistArr 且皮肤 visible=false,
//   旧从不置显 (治愈行死组照录,
//   赋值仍做); isAutoReleaseArr2
//   旧从不引用恒隐照录。三职业共
//   通: DotPick 与 Pick 皆假时旧
//   pickItem 置真+本地写+发 17/4
//   (值写布尔 true 非 1 照录),
//   本层透出 autoFix 不发包。
// - 回收页: smartRecycle 标签=
//   BasicsSettingmConfig.previlege.
//   name (智能回收), selected=Basics
//   autoRecycle11 仅当 recoverState
//   ==1 (setRectVis: 特权态 rect 隐
//   可点, 非特权 rect 显遮罩且
//   selected 不赋保持皮肤默认;
//   recoverState 未喂计数不冒充);
//   boxList 组行 title=组首行 title
//   (Titletips 只 hover), 组内行按
//   ShowLimit 开放条件过滤 (checkOpen
//   注入, 未喂时有 ShowLimit 行不推
//   计数; 无 ShowLimit 恒推, 旧
//   isCheckOpen(undefined) 恒真),
//   box.label=name、labelColor=
//   GOODS_COLOR[showQuality] 缺档
//   15064527、selected=Recycle 组
//   optionid-1、VipLV 行 vipLv 不足
//   rect 显遮罩 (vipLv 未喂计数,
//   rect 不赋); recycle 按钮标签
//   皮肤写死「一键回收」不赋;
//   effGrp/clseGroup 特效恒隐。
// 副作用不复刻 (交互层): 全部勾选/
// 滑杆/输入/下拉/页签点击发 17/4、
// 17/5、17/7 与本地乐观写, 恢复默认
// 确认框+17/6, 系统页画质/缩放/摇杆
// 互斥与帧率/缩放/音效副作用 (含
// closeEff case 穿透 closeMap+rocker1
// 无 break 怪癖, closeMap 弹「该功能
// 暂未开放」仍发包), 物品全选/下拉
// 展开, 回收一键回收 batchRecycle+
// 智能回收定时任务特效 (effGrp
// mouseMc/openMc), hover tips
// (dataObj.tips/Titletips), helpBtn
// 规则窗。覆盖层只读赋值不发包;
// autoFix (保护存值修正/挂机捡取
// 默认) 只透出不执行。
// 未赋值计数: skillGroup 运行时勾选
// 本体、effGrp 回收特效、labGroup
// 死组描述、cureGrp 治愈死组显形、
// isAutoReleaseArr2 死下拉。
// 本层纯逻辑: 配置/资源不入仓, 缺行计数。
import { resolveSource } from "./exml.mjs";
import { SETTING_GROUP, SETTING_KEY }
  from "./setting.mjs";
import { taskRichSegments }
  from "./task_skin_data.mjs";
import { GOODS_COLOR } from "./drop.mjs";

const rich = (raw) =>
  taskRichSegments(raw ?? "");
const colorHex = (n) =>
  `0x${(n >>> 0).toString(16).padStart(6, "0")}`;

export const SETTING_TAB_NAMES = [
  "基础", "系统", "物品", "药品",
  "保护", "挂机", "回收"];
export const SETTING_VIEW_SKIN_CLASSES = [
  "SetUpBasicsSkin", "SetUpSystemSkin",
  "SetUpItemSkin", "SetUpDrugsSkin",
  "SetUpProtectSkin", "SetUpAISkin",
  "SetUpRecycleSkin"];
export const SETTING_VIEW_SKIN_RELS =
  SETTING_VIEW_SKIN_CLASSES.map((c) =>
    `resource/eui_skins/web/setup/${c}.exml`);

// store: SettingStore 形 (getValue/
// itemList/settingsLoaded); tables:
// ConfigTables 形 (basicsSettingView/
// systemSettingRow/itemTypeRows/
// recyclingSettingGroups/skillView);
// tabIndex 0-6; job 1战/2法/3道;
// hasSkill(id)->bool (基础技能勾选/
// 噬血术插入); isMobile 系统摇杆;
// sectionOpenDay 物品 openDay 过滤;
// itemType 物品下拉页; vipLv 回收
// VipLV 遮罩; checkOpen(limit)->bool
// 回收 ShowLimit; recoverState 回收
// 特权态 (AP_ACTOR_RECOVERSTATE)
export function settingSkinData({
  store = null, tables = null, tabIndex = 0,
  job = null, hasSkill = null,
  isMobile = false, sectionOpenDay = null,
  itemType = 0, vipLv = null,
  checkOpen = null, recoverState = null,
} = {}) {
  const tab = tabIndex >= 0 && tabIndex <= 6
    ? tabIndex : 0;
  const G = SETTING_GROUP, K = SETTING_KEY;
  const val = (g, k) =>
    store ? store.getValue(g, k) : 0;
  const sel = (g, k) => !!val(g, k);
  const data = {
    loaded: !!store?.settingsLoaded,
    tabIndex: tab,
    viewSkinClass:
      SETTING_VIEW_SKIN_CLASSES[tab],
    title: "设  置",
    tabs: SETTING_TAB_NAMES.map((name, i) => ({
      kind: "settingTab", index: i, name,
      selected: i === tab })),
    resetLabel: "恢复默认",
    resetVisible: tab !== 6,
    helpVisible: tab === 6
      || (tab >= 2 && tab <= 4),
    helpRuleId: tab === 6 ? 71
      : (tab >= 2 && tab <= 4) ? tab + 25 : null,
    bg2Height: tab === 1 ? 500 : 568,
    checks: {}, quickLabels: [],
    skillChecks: [], itemRows: [],
    dropRows: [], recycleGroups: [],
    sliders: [], inputs: {}, radios: {},
    groups: {}, drops: {}, autoFix: [],
    missingConf: 0, jobUnknown: 0,
    skillUnknown: 0, openUnknown: 0,
    vipUnknown: 0, recoverUnknown: 0,
    // skillGroup 运行时勾选本体/effGrp
    // 回收特效/labGroup 死组/cureGrp
    // 死组显形/isAutoReleaseArr2 死下拉
    unassigned: 5,
  };
  const basicsConf = tables?.basicsSettingView?.()
    ?? null;
  const check = (id, label, selected,
      tips = null, extra = {}) => {
    data.checks[id] = {
      id, label: label == null ? null
        : rich(label),
      selected: selected ?? null,
      tips, ...extra };
  };
  const quick = (text, x, y, color,
      hostId = null, nX = null) => {
    data.quickLabels.push({
      text: rich(text), x, y, color,
      hostId, nX });
  };
  const basicsLab = (text, x, y) =>
    quick(text, x, y, "0xd1b974");
  const labAry = (hostId, text, nX = null) =>
    quick(text, null, null, "0xdcd2be",
      hostId, nX);

  if (tab === 0) {
    const rows = basicsConf?.rows ?? {};
    if (!basicsConf) data.missingConf++;
    check("checkBox1",
      "|C:0xf30302&T:人物|显名",
      sel(G.Basics, K.ShowHuman),
      rows[1]?.tips ?? null);
    check("checkBox2",
      "|C:0xf30302&T:怪物|显名",
      sel(G.Basics, K.ShowMonster),
      rows[2]?.tips ?? null);
    check("checkBox3", "称号显示",
      sel(G.Basics, K.Bit3),
      rows[3]?.tips ?? null);
    check("checkBox4", "网络状况",
      sel(G.Basics, K.Network),
      rows[4]?.tips ?? null);
    check("checkBox5", "推荐装备",
      sel(G.Basics, K.Recommend),
      rows[5]?.tips ?? null);
    check("autoTask", "任务提示",
      sel(G.Basics, K.autoTask),
      rows[7]?.tips ?? null);
    // dataObj=[8] 与 key12 错位照录
    check("counterAtk", "反击提示",
      sel(G.Basics, K.counterAtk),
      rows[8]?.tips ?? null,
      { dataObjKey: 8 });
    check("shieldPet",
      "|C:0xf30302&T:宠物|显示",
      sel(G.Basics, K.shieldPet),
      basicsConf?.showPet?.tips ?? null);
    basicsLab("通用选项", 22, 23);
    const jobTitle = { 1: "战士技能",
      2: "法师技能", 3: "道士技能" }[job];
    if (jobTitle) basicsLab(jobTitle, 22, 176);
    else data.jobUnknown++;
    const skillRows = basicsConf
      ? (job === 1 ? basicsConf.skills1
        : job === 2 ? basicsConf.skills2
        : job === 3 ? basicsConf.skills3 : [])
      : [];
    for (const r of skillRows) {
      const view = tables?.skillView?.(r.skillId)
        ?? null;
      if (!view) { data.missingConf++; continue; }
      const learned = hasSkill
        ? !!hasSkill(r.skillId) : null;
      if (learned == null) {
        data.skillUnknown++;
        continue;
      }
      if (!learned) continue;
      data.skillChecks.push({
        kind: "settingSkillCheck",
        skillId: r.skillId, pos: r.pos,
        key: r.pos + 7, label: view.name,
        tips: r.tips,
        selected: sel(G.Basics, r.pos + 7) });
    }
  } else if (tab === 1) {
    const sysRow = (k) =>
      tables?.systemSettingRow?.(k) ?? null;
    const defs = [
      ["openSound", "开启音效", K.Sound],
      ["openBgSound", "开启背景音乐",
        K.BgSound],
      ["highQuality", "高画质",
        K.HighQuality],
      ["lowQuality", "低画质", K.LowQuality],
      ["swimShow", "端游显示模式",
        K.SwimShow],
      ["scale1", "1倍", K.scale1],
      ["scale2", "1.25倍", K.scale2],
      ["scale3", "1.5倍", K.scale3],
      ["closeEff", "屏蔽他人特效",
        K.closeEff],
      ["closeMap", "屏蔽地图", K.closeMap],
    ];
    for (const [id, label, key] of defs)
      check(id, label, sel(G.System, key),
        sysRow(key)?.tips ?? null);
    // dataObj [10]/[11] 与 Rocker key11 错位
    check("rocker1", "单摇杆",
      isMobile ? !sel(G.System, K.Rocker)
        : null,
      sysRow(10)?.tips ?? null,
      { visible: !!isMobile, dataObjKey: 10 });
    check("rocker2", "双摇杆",
      isMobile ? sel(G.System, K.Rocker)
        : null,
      sysRow(11)?.tips ?? null,
      { visible: !!isMobile, dataObjKey: 11 });
    data.groups.rockerImg = !!isMobile;
    basicsLab("系统设置", 22, 23);
    basicsLab("场景缩放", 39, 250);
    if (isMobile)
      basicsLab("摇杆操作模式", 39, 370);
  } else if (tab === 2) {
    check("pickUp", null,
      sel(G.Items, K.ItemPick));
    check("tabRed", null,
      sel(G.Items, K.ItemMark));
    check("pickUpAll", null,
      sel(G.Items, K.ItemAllPick));
    check("tabRedAll", null,
      sel(G.Items, K.ItemAllMark));
    labAry("pickUp", "自动捡取", -33);
    labAry("tabRed", "物品标红", -33);
    labAry("pickUpAll", "全部自动捡取");
    labAry("tabRedAll", "全部物品标红");
    basicsLab("物品名称", 22, 23);
    const typeRows = tables?.itemTypeRows?.()
      ?? null;
    if (!typeRows) data.missingConf++;
    data.dropRows = (typeRows ?? []).map(
      (r) => ({ kind: "settingDropItem",
        id: r.id, pagename: r.pagename }));
    const cur = (typeRows ?? [])
      .find((r) => r.id === itemType);
    data.dropLabel = itemType === 0
      ? "全部" : (cur?.pagename ?? null);
    if (itemType !== 0 && !cur)
      data.missingConf++;
    data.itemType = itemType;
    const all = store?.itemList ?? [];
    const filtered = [];
    for (const item of all) {
      const open = !item.openDay
        || (sectionOpenDay != null
          && item.openDay <= sectionOpenDay);
      if (!open) {
        if (sectionOpenDay == null
            && item.openDay)
          data.openUnknown++;
        continue;
      }
      if (itemType !== 0
          && item.type !== itemType)
        continue;
      filtered.push(item);
    }
    // setData 覆写 idx=列表序照录
    data.itemRows = filtered.map((item, i) => ({
      kind: "settingItem", listIndex: i,
      configIdx: item.idx,
      itemId: item.itemId,
      itemName: item.itemName
        ?? item.itemNameKey ?? null,
      itemNameKey: item.itemNameKey ?? null,
      nameColor: item.itemId === 65533
        ? colorHex(15140351)
        : colorHex(16769029),
      bgSource: i % 2 === 0
        ? "bg_quyu_1" : "bg_quyu_2",
      pickSelected: item.isSelected1 == 1,
      markSelected: item.isSelected2 == 1,
    }));
  } else if (tab === 3) {
    const per = sel(G.Drugs, K.DrugsPer);
    const blood = sel(G.Drugs, K.DrugsBlood);
    data.radios = {
      percentageBox: per, hpbox: blood,
      percentageLab: rich("<u>按百分比自动吃药</u>"),
      hpLab: rich("<u>按血量自动吃药</u>"),
    };
    // showRadio 顺序: Per 先, Blood 后胜
    let perVis = true, hpVis = false;
    if (per) { perVis = true; hpVis = false; }
    if (blood) { perVis = false; hpVis = true; }
    data.groups = { percentageGroup: perVis,
      hpGroup: hpVis, labGroup: false };
    const sliderKeys = [K.DrugsRed,
      K.DrugsBlue, K.DrugsWinkRed,
      K.DrugsWinkBlue, K.DrugsLiaoShangYao];
    data.sliders = sliderKeys.map((key, i) => {
      const v = val(G.Drugs, key);
      const value = v ? +v : 0;
      return { index: i, key, value,
        label: `${Math.floor(value)}%` };
    });
    const hpKeys = [K.DrugsComRed,
      K.DrugsComBlue, K.DrugsMomentRed,
      K.DrugsMomentBlue,
      K.DrugsSelectLiaoShangYao];
    hpKeys.forEach((key, i) =>
      check(`hpCheckBox${i + 1}`, null,
        sel(G.Drugs, key)));
    const inputKeys = {
      edit_hp: K.DrugsHP,
      edit_hp_time: K.DrugsHPTime,
      edit_mp: K.DrugsMP,
      edit_mp_time: K.DrugsMPTime,
      edit_moment_hp: K.DrugsMomentHP,
      edit_moment_hp_time:
        K.DrugsMomentHPTime,
      edit_moment_mp: K.DrugsMomentMP,
      edit_moment_mp_time:
        K.DrugsMomentMPTime,
      edit_therapy_hp: K.DrugsLiaoShangYaoHp,
      edit_therapy_hp_time:
        K.DrugsLiaoShangYaoTime,
    };
    for (const [id, key] of
        Object.entries(inputKeys))
      data.inputs[id] = `${val(G.Drugs, key)}`;
  } else if (tab === 4) {
    basicsLab("角色保护设置", 22, 23);
    check("warnHp", "   血量低于",
      sel(G.Protection, K.Hp1State));
    check("warnHp2", "   血量低于",
      sel(G.Protection, K.Hp2State));
    data.inputs.hp1Input =
      `${val(G.Protection, K.Hp1Val)}`;
    data.inputs.hp2Input =
      `${val(G.Protection, K.Hp2Val)}`;
    for (const [id, skillId, key, bad]
        of [["hp1Drop", 55, K.Hp1Item, 58],
            ["hp2Drop", 58, K.Hp2Item, 55]]) {
      const view = tables?.skillView?.(skillId)
        ?? null;
      if (!view) data.missingConf++;
      data.drops[id] = {
        skillId, label: view?.name ?? null,
        icon: view?.iconName || null,
        stored: val(G.Protection, key) };
      const stored = val(G.Protection, key);
      if (stored <= 0 || stored === bad)
        data.autoFix.push({
          group: G.Protection, key,
          value: skillId,
          send: "17/5" });
    }
  } else if (tab === 5) {
    basicsLab("挂机设置", 22, 23);
    data.groups = { jobGrp1: job === 1,
      jobGrp2: job === 3, jobGrp3: job === 2,
      cureGrp: false, petGrp: false,
      isAutoReleaseArr2: false };
    if (![1, 2, 3].includes(job))
      data.jobUnknown++;
    const ai = (id, label, key) =>
      check(id, label, sel(G.AI, key));
    if (job === 1) {
      ai("isMaxHp1", "优先打满血怪", 1);
      ai("notPickItem1",
        "挂机时不捡取任何物品", 2);
      ai("pickItem1",
        "捡取挂机物品（物品设置中已勾选“自动捡取”）",
        3);
      ai("ltItem1",
        "自动雷霆一击(战)  "
        + "|C:0xf30302&T:(需要学习雷霆一击)|",
        12);
    } else if (job === 2) {
      ai("isThunderbolt3",
        "使用雷电术  "
        + "|C:0xf30302&T:(需要学习雷电术)|",
        8);
      ai("isIceBluster3",
        "使用冰咆哮  "
        + "|C:0xf30302&T:(需要学习冰咆哮)|",
        10);
      ai("isRainFire3",
        "自动流星火雨  "
        + "|C:0xf30302&T:(需要学习流星火雨)|",
        11);
      ai("ltItem3",
        "自动雷霆一击(法)  "
        + "|C:0xf30302&T:(需要学习雷霆一击)|",
        13);
      ai("isMaxHp3", "优先打满血怪", 1);
      ai("notPickItem3",
        "挂机时不捡取任何物品", 2);
      ai("pickItem3",
        "捡取挂机物品（物品设置中已勾选“自动捡取”）",
        3);
    } else if (job === 3) {
      ai("isAutoRelease2",
        "挂机使用灵魂火符  "
        + "|C:0xf30302&T:(需要学习灵魂火符)|",
        4);
      ai("isPoison",
        "自动施毒术（目标未中毒时自动释放）",
        9);
      ai("ltItem2",
        "自动雷霆一击(道)  "
        + "|C:0xf30302&T:(需要学习雷霆一击)|",
        14);
      ai("isAutoSummon2", "自动召唤神兽", 5);
      ai("isCure2", null, 6);
      ai("isAutoHemophagy2",
        "自动噬血术  "
        + "|C:0xf30302&T:(需要学习噬血术)|",
        7);
      ai("isAutoMaxHp2", "优先打满血怪", 1);
      ai("notPickItem2",
        "挂机时不捡取任何物品", 2);
      ai("pickItem2",
        "捡取挂机物品（物品设置中已勾选“自动捡取”）",
        3);
      data.inputs.hpInput =
        `${val(G.AI, K.AiHpLess)}`;
      labAry("isCure2",
        " 血量低于                   时使用治愈术");
      const learned33 = hasSkill
        ? !!hasSkill(33) : null;
      if (learned33 == null)
        data.skillUnknown++;
      const arr = ["isAutoRelease2",
        "isPoison", "ltItem2"];
      if (learned33) arr.push("isAutoHemophagy2");
      arr.push("petGrp", "isAutoMaxHp2",
        "notPickItem2", "pickItem2");
      data.taoistArr = arr.map((id, i) => ({
        id, x: 30, y: 18 + 60 * i }));
      data.groups.petGrp = true;
    }
    // 三职业共通捡取默认修正 (透出不发)
    if ([1, 2, 3].includes(job)
        && !val(G.AI, 2) && !val(G.AI, 3)) {
      const pickId = job === 1 ? "pickItem1"
        : job === 2 ? "pickItem3" : "pickItem2";
      if (data.checks[pickId])
        data.checks[pickId].selected = true;
      data.autoFix.push({ group: G.AI,
        key: 3, value: true, send: "17/4" });
    }
  } else if (tab === 6) {
    const previlege = basicsConf?.previlege
      ?? null;
    if (!previlege) data.missingConf++;
    let smartSelected = null;
    let rectVisible = null;
    if (recoverState == null) {
      data.recoverUnknown++;
    } else if (recoverState == 1) {
      smartSelected = sel(G.Basics,
        K.autoRecycle);
      rectVisible = false;
    } else {
      rectVisible = true;
    }
    check("smartRecycle",
      previlege?.name ?? null, smartSelected,
      previlege?.tips ?? null,
      { pos: previlege?.pos ?? null,
        rectVisible,
        canSmart: rectVisible === false });
    const groups = tables
      ?.recyclingSettingGroups?.() ?? null;
    if (!groups) data.missingConf++;
    data.recycleGroups = (groups ?? [])
      .map((g) => {
        const rows = [];
        for (const r of g.rows) {
          if (r.ShowLimit != null) {
            const open = checkOpen
              ? checkOpen(r.ShowLimit) : null;
            if (open == null) {
              data.openUnknown++;
              continue;
            }
            if (!open) continue;
          }
          let rectVis = false;
          if (r.VipLV) {
            if (vipLv == null) {
              data.vipUnknown++;
              rectVis = null;
            } else rectVis = vipLv < r.VipLV;
          }
          rows.push({
            kind: "settingRecycleCheck",
            optionid: r.optionid,
            name: r.name, tips: r.tips,
            labelColor: colorHex(
              GOODS_COLOR[r.showQuality]
              ?? 15064527),
            selected: sel(G.Recycle,
              r.optionid - 1),
            vipLv: r.VipLV ?? null,
            rectVisible: rectVis,
          });
        }
        return { kind: "settingRecycleGroup",
          ID: g.ID, title: g.title,
          tips: g.tips, rows };
      });
  }
  return data;
}

// 给 buildDrawList 的 listItemsFor:
// tabBar 喂页签 (TradeLineTabSkin),
// list (物品, EXML 无 renderer 本层指定
// SetUpListItemSkin)、dropDownList
// (Btn9Skin)、boxList 两层 (组
// SetUpRecycleItemSkin / 组内
// SetUpRecycleItemCheckBoxSkin, 按
// 宿主 data.ID 区分; 主清单与子清单
// 共用同一函数)
export function settingListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id
      ?? info.attrs?.name;
    if (info.tag === "TabBar" && id === "tabBar")
      return (data?.tabs ?? []).map((d) => ({
        data: d, skinName: "TradeLineTabSkin" }));
    if (info.tag !== "List") return null;
    if (id === "list" && data?.tabIndex === 2)
      return (data.itemRows ?? []).map((d) => ({
        data: d,
        skinName: "SetUpListItemSkin" }));
    if (id === "dropDownList")
      return (data?.dropRows ?? []).map((d) => ({
        data: d, skinName: "Btn9Skin" }));
    if (id === "boxList") {
      // 组内 boxList 路径含宿主组项下标
      // item[i]@SetUpRecycleItemSkin
      const m = /item\[(\d+)\]@SetUpRecycleItemSkin/
        .exec(info.path ?? "");
      if (m) {
        const group = (data?.recycleGroups ?? [])
          [Number(m[1])];
        return (group?.rows ?? []).map((d) => ({
          data: d,
          skinName:
            "SetUpRecycleItemCheckBoxSkin" }));
      }
      return (data?.recycleGroups ?? [])
        .map((d) => ({ data: d,
          skinName: "SetUpRecycleItemSkin" }));
    }
    return null;
  };
}

export function settingSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 标题/页签/
// reset/help/bg2, subList 合并进
// pageGrp 后赋子页勾选 (标签+选中换图)/
// 快速标签合成/滑杆/输入/下拉/组显隐/
// 展开项 (物品行/下拉行/回收组与组内
// 行), 最后按父链重算 effectiveVisible。
// 重复 apply 同一清单会重复合并, 调用方
// 每轮 buildDrawList 后只 apply 一次。
export function applySettingSkinData(list,
    data, { resIndex = null, subList = null }
    = {}) {
  const stats = {
    tabItems: 0, checkItems: 0,
    quickLabels: 0, skillChecks:
      data.skillChecks?.length ?? 0,
    itemItems: 0, dropItems: 0,
    recycleGroups: 0, recycleChecks: 0,
    sliders: 0, inputs: 0, subNodes: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    missingConf: data.missingConf ?? 0,
    jobUnknown: data.jobUnknown ?? 0,
    skillUnknown: data.skillUnknown ?? 0,
    openUnknown: data.openUnknown ?? 0,
    vipUnknown: data.vipUnknown ?? 0,
    recoverUnknown: data.recoverUnknown ?? 0,
    autoFix: data.autoFix?.length ?? 0,
    loaded: data.loaded,
    tabIndex: data.tabIndex,
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id
      && (i.path.startsWith(`${host.path}@`)
        || i.path.startsWith(`${host.path}/`)))
    ?? null;
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label) item.label = { ...item.label,
      text };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible,
      extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = { ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved = resolveSource(resIndex,
        source);
      if (resolved) stats.sourceHit++;
      else if (source !== "")
        stats.sourceMissing++;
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
  const setButton = (item, label) => {
    if (!item || label == null) return;
    setLabel(childOf(item, "labelDisplay"), label);
    if (item.button)
      item.button = { ...item.button, label };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      label };
  };
  // 勾选赋值: SetUpCheckBoxEui 宿主内
  // labelDisplay 标签 + checkBox/iconDisplay
  // 选中换图; 裸 CheckBox 宿主同理
  const setCheck = (host, entry) => {
    if (!host) return false;
    stats.checkItems++;
    host.runtimeData = { ...(host.runtimeData ?? {}),
      selected: entry.selected,
      tips: entry.tips ?? null,
      ...(entry.dataObjKey != null
        ? { dataObjKey: entry.dataObjKey } : {}),
      ...(entry.pos != null
        ? { pos: entry.pos } : {}) };
    if (entry.label)
      setLabel(childOf(host, "labelDisplay"),
        entry.label.text,
        { segments: entry.label.segments });
    if (entry.selected != null) {
      const icon = childOf(host, "iconDisplay");
      if (icon) setImage(icon,
        entry.selected ? "com_gou_2" : "com_gou_1");
    }
    if (entry.visible != null)
      setVisible(host, entry.visible);
    return true;
  };

  // 主窗: 标题/reset/help/bg2
  const frame = byId("dragDropUI");
  if (!frame) stats.hostMissing.push("dragDropUI");
  else {
    frame.runtimeData = { ...(frame.runtimeData ?? {}),
      title: data.title };
    setLabel(childOf(frame, "txt_name"), data.title);
  }
  const reset = byId("resetButton");
  if (!reset) stats.hostMissing.push("resetButton");
  else {
    setButton(reset, data.resetLabel);
    setVisible(reset, data.resetVisible);
  }
  const help = byId("helpBtn");
  if (!help) stats.hostMissing.push("helpBtn");
  else {
    setVisible(help, data.helpVisible,
      { ruleId: data.helpRuleId });
    help.runtimeData = { ...(help.runtimeData ?? {}),
      ruleId: data.helpRuleId };
    if (help.attrs) help.attrs = { ...help.attrs,
      ruleId: data.helpRuleId == null ? ""
        : `${data.helpRuleId}` };
  }
  const bg2 = byId("bg2");
  if (!bg2) stats.hostMissing.push("bg2");
  else {
    bg2.rect = { ...bg2.rect,
      height: data.bg2Height };
    bg2.runtimeData = { ...(bg2.runtimeData ?? {}),
      height: data.bg2Height,
      unassignedVisible: true };
  }
  const tabBar = byId("tabBar");
  if (tabBar) tabBar.runtimeData = {
    ...(tabBar.runtimeData ?? {}),
    selectedIndex: data.tabIndex };

  // 子页清单合并进 pageGrp (旧子 view
  // addChild 到 pageGrp, 坐标即子皮肤坐标)
  const pageGrp = byId("pageGrp");
  if (!pageGrp) stats.hostMissing.push("pageGrp");
  else if (subList) {
    const at = list.items.indexOf(pageGrp) + 1;
    const merged = subList.items.map((item) => ({
      ...item,
      path: `${pageGrp.path}/page`
        + (item.path ? `/${item.path}` : ""),
      depth: (item.depth ?? 0) + pageGrp.depth + 1,
      rect: { ...item.rect,
        x: item.rect.x + pageGrp.rect.x,
        y: item.rect.y + pageGrp.rect.y },
      clip: item.clip ?? pageGrp.clip ?? null,
      runtimeData: { ...(item.runtimeData ?? {}),
        subView: data.viewSkinClass },
    }));
    stats.subNodes = merged.length;
    list.items.splice(at, 0, ...merged);
    pageGrp.runtimeData = {
      ...(pageGrp.runtimeData ?? {}),
      viewSkinClass: data.viewSkinClass,
      tabIndex: data.tabIndex };
  } else stats.hostMissing.push("page(subList)");

  // 展开项: 页签/物品行/下拉行/回收组行
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "settingTab") {
      stats.tabItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        index: d.index, selected: d.selected };
      setVisible(r, true);
      setLabel(childOf(r, "label"), d.name,
        { selected: d.selected,
          color: d.selected
            ? "0xe5ddcf" : "0xf0c896" });
      // 选中态 down 显 tab_01_1 (皮肤第二图)
      const imgs = list.items.filter((i) =>
        i.tag === "Image"
        && i.path.startsWith(`${r.path}@`));
      if (imgs[1]) setVisible(imgs[1], d.selected);
    } else if (d.kind === "settingItem") {
      stats.itemItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        listIndex: d.listIndex,
        configIdx: d.configIdx,
        itemId: d.itemId,
        itemNameKey: d.itemNameKey };
      setVisible(r, true);
      setImage(childOf(r, "bg"), d.bgSource);
      setLabel(childOf(r, "txt_name"), d.itemName,
        { color: d.nameColor });
      setCheck(childOf(r, "check_pick_up"),
        { label: null, selected: d.pickSelected });
      setCheck(childOf(r, "check_marked_red"),
        { label: null, selected: d.markSelected });
    } else if (d.kind === "settingDropItem") {
      stats.dropItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        id: d.id, pagename: d.pagename };
      setVisible(r, true);
      setLabel(childOf(r, "labelDisplay"),
        d.pagename);
    } else if (d.kind === "settingRecycleGroup") {
      stats.recycleGroups++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        ID: d.ID, tips: d.tips,
        rowCount: d.rows.length };
      setVisible(r, true);
      setLabel(childOf(r, "title"), d.title,
        { tips: d.tips });
    } else if (d.kind === "settingRecycleCheck") {
      stats.recycleChecks++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        optionid: d.optionid, vipLv: d.vipLv,
        selected: d.selected };
      setVisible(r, true);
      const box = childOf(r, "box");
      if (box) {
        setCheck(box, { label: rich(d.name),
          selected: d.selected, tips: d.tips });
        const lab = childOf(box, "labelDisplay");
        if (lab) lab.runtimeData = {
          ...(lab.runtimeData ?? {}),
          color: d.labelColor };
      }
      const rect = childOf(r, "rect");
      if (rect && d.rectVisible != null)
        setVisible(rect, d.rectVisible);
    }
  }

  // 子页固定勾选
  for (const [id, entry] of
      Object.entries(data.checks)) {
    const host = byId(id);
    if (!host) {
      stats.hostMissing.push(id);
      continue;
    }
    setCheck(host, entry);
    if (id === "smartRecycle") {
      const rect = byId("rect");
      if (rect && entry.rectVisible != null)
        setVisible(rect, entry.rectVisible,
          { canSmart: entry.canSmart });
    }
  }
  // 组显隐 (jobGrp/percentageGroup 等)
  for (const [id, visible] of
      Object.entries(data.groups)) {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    else setVisible(item, visible);
  }
  // 道士 arr 重排 (x=30,y=18+60*i 覆写)
  if (data.taoistArr) {
    const jobGrp2 = byId("jobGrp2");
    for (const entry of data.taoistArr) {
      const item = byId(entry.id);
      if (!item || !jobGrp2) {
        stats.hostMissing.push(entry.id);
        continue;
      }
      const dx = jobGrp2.rect.x + entry.x
        - item.rect.x;
      const dy = jobGrp2.rect.y + entry.y
        - item.rect.y;
      for (const sub of list.items) {
        if (sub === item
            || sub.path.startsWith(`${item.path}@`)
            || sub.path.startsWith(`${item.path}/`))
          sub.rect = { ...sub.rect,
            x: sub.rect.x + dx,
            y: sub.rect.y + dy };
      }
      setVisible(item, true,
        { taoistX: entry.x, taoistY: entry.y });
    }
  }
  // 药品单选
  if (data.tabIndex === 3) {
    for (const id of ["percentageBox", "hpbox"]) {
      const host = byId(id);
      if (!host) {
        stats.hostMissing.push(id);
        continue;
      }
      const selected = data.radios[id];
      host.runtimeData = {
        ...(host.runtimeData ?? {}), selected };
      // RadioButtonSkin 选中态红点图显
      const imgs = list.items.filter((i) =>
        i.tag === "Image"
        && i.path.startsWith(`${host.path}@`));
      if (imgs[1]) setVisible(imgs[1], selected);
    }
    setLabel(byId("percentageLab"),
      data.radios.percentageLab.text,
      { segments: data.radios.percentageLab
          .segments });
    setLabel(byId("hpLab"),
      data.radios.hpLab.text,
      { segments: data.radios.hpLab.segments });
    // 五滑杆 group_0..4 内 hslider/hsLab
    for (const s of data.sliders) {
      const grp = list.items.find((i) =>
        i.attrs?.name === `group_${s.index}`);
      if (!grp) {
        stats.hostMissing.push(`group_${s.index}`);
        continue;
      }
      stats.sliders++;
      const lab = list.items.find((i) =>
        i.attrs?.name === "hsLab"
        && i.path.startsWith(`${grp.path}/`));
      setLabel(lab, s.label, { value: s.value });
      const slider = list.items.find((i) =>
        i.tag === "HSlider"
        && i.path.startsWith(`${grp.path}/`));
      if (slider) {
        slider.runtimeData = {
          ...(slider.runtimeData ?? {}),
          value: s.value, minimum: 0,
          maximum: 100, type: s.key };
        const thumb = childOf(slider, "thumb");
        if (thumb) {
          const pct = Math.max(0, Math.min(1,
            s.value / 100));
          thumb.rect = { ...thumb.rect,
            x: slider.rect.x
              + (slider.rect.width
                - thumb.rect.width) * pct };
          thumb.runtimeData = {
            ...(thumb.runtimeData ?? {}),
            value: s.value, pct };
        }
      }
    }
  }
  // 物品下拉按钮/图/组恒隐
  if (data.tabIndex === 2) {
    setButton(byId("dropDownBtn"),
      data.dropLabel);
    setVisible(byId("dropDownImage"), false);
    setVisible(byId("dropDownGroup"), false);
  }
  // 保护下拉 label/icon
  for (const [id, drop] of
      Object.entries(data.drops)) {
    const host = byId(id);
    if (!host) {
      stats.hostMissing.push(id);
      continue;
    }
    host.runtimeData = { ...(host.runtimeData ?? {}),
      skillId: drop.skillId, stored: drop.stored };
    setLabel(childOf(host, "value"), drop.label);
    if (drop.icon)
      setImage(childOf(host, "icon"), drop.icon);
  }
  // 基础 skillGroup 运行时勾选数据透出
  if (data.tabIndex === 0) {
    const grp = byId("skillGroup");
    if (!grp) stats.hostMissing.push("skillGroup");
    else grp.runtimeData = {
      ...(grp.runtimeData ?? {}),
      skillChecks: data.skillChecks,
      unassignedChecks: true };
  }
  // 回收 effGrp/clseGroup 恒隐
  if (data.tabIndex === 6) {
    setVisible(byId("effGrp"), false,
      { unassignedEff: true });
    setVisible(byId("clseGroup"), false);
  }

  // 合成节点: 快速标签 (basicsLab/labAry)
  // + 输入框文本标签, 插入子页子树末尾
  const synth = [];
  const mkLabel = (path, rect, text, color,
      size, align, extra) => ({
    path, id: null, ns: "e", tag: "Label",
    depth: (pageGrp?.depth ?? 0) + 2,
    rect, visible: true,
    effectiveVisible: true,
    sizeKnown: false, layoutPlaced: false,
    measured: null, renderable: true,
    attrs: {}, stateAttrs: {}, bindings: [],
    clip: pageGrp?.clip ?? null,
    transform: { scaleX: null, scaleY: null,
      rotation: null, alpha: null },
    label: { text, size, textColor: color,
      stroke: 2, strokeColor: "0x000000",
      fontFamily: "Microsoft YaHei",
      textAlign: align, verticalAlign: "middle",
      bold: false, italic: false,
      lineSpacing: 0, wordWrap: false,
      measured: null },
    runtimeData: { text, synthetic: "SetUpQuickLabel",
      ...extra },
  });
  data.quickLabels.forEach((q, i) => {
    let rect = null, parentPath = null;
    if (q.hostId) {
      const host = byId(q.hostId);
      if (!host) {
        stats.hostMissing.push(q.hostId);
        return;
      }
      // labAry: 宿主父容器内 x+40(nX 覆盖)/y+7;
      // 宿主矩形已是绝对坐标, nX 为相对宿主 x
      rect = { x: host.rect.x + (q.nX ?? 40),
        y: host.rect.y + 7, width: 600,
        height: 30 };
      // 旧 addQuickLabel2 加到宿主父容器
      // (pickUp 本体隐但标签显, cureGrp
      // 隐则治愈标签同隐)
      const cut = Math.max(
        host.path.lastIndexOf("/"),
        host.path.lastIndexOf("@"));
      parentPath = cut > 0
        ? host.path.slice(0, cut) : host.path;
    } else if (pageGrp) {
      rect = { x: pageGrp.rect.x + q.x,
        y: pageGrp.rect.y + q.y, width: 600,
        height: 30 };
      parentPath = `${pageGrp.path}/page`;
    }
    if (!rect) return;
    stats.quickLabels++;
    synth.push(mkLabel(
      `${parentPath}/quickLabel[${i}]`, rect,
      q.text.text, q.color, 24, "left",
      { segments: q.text.segments,
        hostId: q.hostId }));
  });
  for (const [id, text] of
      Object.entries(data.inputs)) {
    const host = byId(id);
    if (!host) {
      stats.hostMissing.push(id);
      continue;
    }
    stats.inputs++;
    host.runtimeData = { ...(host.runtimeData ?? {}),
      text };
    if (host.label)
      host.label = { ...host.label, text };
    synth.push(mkLabel(`${host.path}/inputText`,
      { ...host.rect }, text, "0xdcd2be", 24,
      host.attrs?.textAlign ?? "left",
      { synthetic: "SetUpInputText",
        inputId: id }));
  }
  if (synth.length && pageGrp) {
    let insertAt = list.items.length;
    for (let i = list.items.length - 1; i >= 0; i--) {
      const p = list.items[i].path;
      if (p === pageGrp.path
          || p.startsWith(`${pageGrp.path}/`)
          || p.startsWith(`${pageGrp.path}@`)) {
        insertAt = i + 1;
        break;
      }
    }
    list.items.splice(insertAt, 0, ...synth);
  }

  // effectiveVisible 按父链重算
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
