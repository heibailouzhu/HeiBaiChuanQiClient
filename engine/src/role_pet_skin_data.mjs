// 圣宠页 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第四十一步,
// 系统面板): 把 PetSettingStore
// (sys35 peiTypeList) + lootPetConfig
// 代表行按旧 view 赋值规则喂给
// RolePetSkin (379x443) 绘制清单,
// 自己版 RolePetView 与他人版
// OtherRolePetView 同皮肤小增量一并
// 纳入 (view="other", 数据入参
// otherPeiInfo)。
// 规则核旧 main.min.js 原文件
// RolePetView (init/onTabTouch/onTouch/
// updateData/updateGoOut/getPetDataList)
// / OtherRolePetView (init/updateData/
// getPetDataList) / RolePetItem.
// dataChanged / AttributeData.
// getItemAttStrByType·formatDoubleAttr /
// DateUtils.getFormatBySecond
// (TIME_FORMAT_18=format_18_1) /
// CrmPU 语言串:
// - getPetDataList: lootPetConfig 每
//   type 取 objectToArray(group)[0]
//   (整数键升序即最小 id 行) 的
//   {type,id,attr,icon,nameIcon,PetStr},
//   按 type 升序。config_tables.
//   lootPetRows() 已是同口径 (每类首行
//   + type 升序, 另多透 PetName/
//   PetTime/nDropPetLootDistance 本层
//   不用), 本层直接用并再按 type 排序
//   防御, 不改 config_tables。
// - init: iconList.selectedIndex=0,
//   send_35_1 拉列表 (副作用不复刻,
//   覆盖层只读不发包; 他人版打开也发
//   send_35_1 拉自己列表怪癖照实标注
//   不复刻), updateData。标题
//   titleStr=language_System101「圣宠」
//   在皮肤外框, 本层只透出 title。
// - updateData: imgName.source=
//   nameIcon; petMc.playFileEff(
//   RES_DIR_PET+icon,-1) MovieClip 挂
//   effGrp 不在皮肤树, 计数未赋值
//   (RES_DIR_PET=RES_DIR+"pet/" 定义
//   在 lib.min.js, RES_DIR 网页版
//   "res/" 另有 publicRes 前缀运行时
//   注入, 本层透出 petMcFile=
//   "pet/"+icon 后缀不编造全路径);
//   iconState 先隐后两分支都
//   显; labTips.text=PetStr。
// - 已激活 (自己版 peiTypeList[type]
//   / 他人版 otherPlayerEquips.
//   peiInfo[id] 注意按代表行 id 不是
//   type, 与自己版键不同照录; 条目
//   time>0 且 time>serverTime 毫秒):
//   iconState.source=chongwu_btn2,
//   labAttribute 富文本首行
//   |C:0x28ee01&T:剩余时间：
//   <format_18_1>| (language_Common_65
//   + getFormatBySecond(floor((time-
//   serverTime)/1000), TIME_FORMAT_18);
//   format_18_1: 天>0「X天Y时Z分」
//   否则「Y时Z分」, 不补零无秒), 后逐
//   attr getItemAttStrByType(attr,
//   attrs,1,false,true,"0xE0AE75",
//   "0x28ee01") 非空以 \n 追加 (复用
//   soulAttrLine n=1 带色变体, 同参
//   核对一致), labTips.textColor=
//   16742144 (0xff7700)。
//   自己版 btn_goOut 显 + updateGoOut
//   定 label: 条目 id==getPickUpPet()
//   (AP_PICKUPPET 属性75) 时
//   language_Omission_txt37「不展示」
//   否则 txt36「展 示」; 无自己实体
//   时 updateGoOut 空转 label 不动
//   (本层 pickUpPet=null 时 label
//   不赋值计数)。onTouch 点击里
//   label 赋值与 updateGoOut 相反
//   (正在展示点后设 txt36 并发
//   send_35_2(0), 未展示设 txt37 发
//   条目 id) 属交互层不复刻, 怪癖
//   标注: 点击后 label 先行翻转,
//   等属性推送 updateGoOut 再校正。
// - 未激活 (无条目/过期 time<=
//   serverTime/time<=0): iconState.
//   source=chongwu_btn1, 自己版
//   btn_goOut 隐且 label 不动 (保持
//   皮肤「升 级」或上一态残留, 无状态
//   层按皮肤默认呈现), 首行
//   language_System72「激活后属性
//   加成」, attr 同函数无颜色参数
//   (1,false,true) 平文 (复用
//   soulAttrLine 无色=soulAttrLine
//   转 meridianAttrLine(false), 同参
//   核对一致; value2 非零仍出
//   0x2eb52d 富文本段照录),
//   labTips.textColor=15064527
//   (0xe5ddcf)。
// - 他人版: btn_goOut 恒隐 (init 隐,
//   updateData 不碰, label 保持皮肤
//   「升 级」), 其余同自己版。
// - RolePetItem.dataChanged: data
//   真值才 icon.source=data.icon。
//   选中框 chongwu_icon (visible.up=
//   false) 旧靠 TabBar 选中项切 down
//   状态显形; skin_view 项皮肤恒按
//   首状态 up 展开, 本层 apply 时按
//   selected 翻该图 visible。
// - 空配置/选中越界: 旧 getItemAt
//   得 undefined 后解引用抛错中断
//   updateData, 本层计数显形不冒充
//   (missingConf/outOfRange, 皮肤
//   默认值保留)。
// - serverTime/pickUpPet 入参注入:
//   切片从 globalData.serverTimeMs()
//   与自己属性 AP_PICKUPPET 取, 取不
//   到透出 null 并计数, 不编造
//   (serverTime=null 时激活判定按
//   未激活呈现, 同 petEntryState)。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { resolveSource } from "./exml.mjs";
import { petEntryState, PET_GO_OUT_LABEL,
         PET_TITLE, PET_REMAIN_LABEL,
         PET_INACTIVE_LABEL }
  from "./pet_setting.mjs";
import { soulAttrLine, soulRichSegments }
  from "./soldier_soul_skin_data.mjs";

export const ROLE_PET_TEXT = {
  title: PET_TITLE, // language_System101
  remain: PET_REMAIN_LABEL, // Common_65
  inactive: PET_INACTIVE_LABEL, // System72
  show: PET_GO_OUT_LABEL.show, // txt36
  hide: PET_GO_OUT_LABEL.hide, // txt37
  skinBtnLabel: "升 级", // 皮肤静态
};
export const ROLE_PET_TIPS_COLOR = {
  active: 16742144, // 0xff7700
  inactive: 15064527, // 0xe5ddcf
};

// DateUtils.format_18_1 (入参秒):
// 天>0「X天Y时Z分」否则「Y时Z分」,
// 不补零、无秒 (language_Time_Days/
// Hours/Min=天/时/分)
export function rolePetFormatRemain(sec) {
  let s = Math.floor(sec ?? 0);
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  return d > 0 ? `${d}天${h}时${m}分`
    : `${h}时${m}分`;
}

// store: PetSettingStore 形 (peiTypeList);
// tables: ConfigTables 形 (lootPetRows);
// view="self"|"other"; selectedIndex
// 选中宠物序号 (旧 init 0, 页签切换改);
// serverTimeMs/pickUpPet 注入 (null=
// 取不到计数); otherPeiInfo 他人版
// peiInfo 形 (按代表行 id 查, 照录)。
export function rolePetSkinData({
  store = null, tables = null, view = "self",
  selectedIndex = 0, serverTimeMs = null,
  pickUpPet = null, otherPeiInfo = null,
} = {}) {
  const vw = view === "other" ? "other" : "self";
  const rows = tables?.lootPetRows?.() ?? null;
  const sorted = rows
    ? [...rows].sort((a, b) => a.type - b.type)
    : [];
  const items = sorted.map((r, index) => ({
    kind: "rolePetItem", index,
    type: r.type ?? null, id: r.id ?? null,
    icon: r.icon ?? null,
    nameIcon: r.nameIcon ?? null,
    PetStr: r.PetStr ?? "",
    attr: Array.isArray(r.attr) ? r.attr : [],
    selected: index === selectedIndex,
  }));
  const sel = items[selectedIndex] ?? null;
  const missingConf = rows == null ? 1 : 0;
  const emptyConfig = rows != null
    && rows.length === 0 ? 1 : 0;
  const outOfRange = !sel && rows?.length
    ? 1 : 0;
  // 自己版按 type 查, 他人版按 id 查 (照录)
  const entry = !sel ? null
    : vw === "other"
      ? otherPeiInfo?.[sel.id] ?? null
      : store?.peiTypeList?.[sel.type] ?? null;
  const st = petEntryState(entry, serverTimeMs);
  const active = !!sel && st.active;
  const attrLines = sel ? sel.attr
    .map((a) => active
      ? soulAttrLine(a, sel.attr,
          { n: 1, r: "0xE0AE75", o: "0x28ee01" })
      : soulAttrLine(a, sel.attr, { n: 1 }))
    .filter((t) => t !== "") : [];
  const headRaw = !sel ? null
    : active
      ? `|C:0x28ee01&T:${ROLE_PET_TEXT.remain}`
        + `${rolePetFormatRemain(st.remainSec)}|`
      : ROLE_PET_TEXT.inactive;
  const attributeRaw = sel
    ? [headRaw, ...attrLines].join("\n") : null;
  // 多行富文本段尾 | 后跟 \n: 解析前
  // 去闭合符防平文残留 (raw 原样透出)
  const rich = soulRichSegments(
    attributeRaw?.replace(/\|\n/g, "\n") ?? null);
  const shown = !!entry && pickUpPet != null
    && entry.id === pickUpPet;
  const btnVisible = vw === "self" && active;
  // label: 仅自己版激活且 pickUpPet 已知
  // 时 updateGoOut 赋值; 其余不动皮肤默认
  const btnLabel = btnVisible && pickUpPet != null
    ? (shown ? ROLE_PET_TEXT.hide
       : ROLE_PET_TEXT.show)
    : null;
  const unassigned =
    (sel ? 1 : 0) // petMc MovieClip 不在皮肤树
    + missingConf + emptyConfig + outOfRange
    + (sel && sel.nameIcon == null ? 1 : 0)
    + (entry && serverTimeMs == null ? 1 : 0)
    + (btnVisible && pickUpPet == null ? 1 : 0);
  return {
    view: vw, loaded: !!store?.listLoaded,
    title: ROLE_PET_TEXT.title,
    items, selectedIndex,
    selected: sel, entry, active, shown,
    remainSec: active ? st.remainSec : null,
    remainText: active
      ? rolePetFormatRemain(st.remainSec) : null,
    imgNameSource: sel?.nameIcon ?? null,
    petMcIcon: sel?.icon ?? null,
    petMcFile: sel?.icon != null
      ? `pet/${sel.icon}` : null,
    iconStateSource: !sel ? null
      : active ? "chongwu_btn2" : "chongwu_btn1",
    iconStateVisible: sel ? true : null,
    labTipsText: sel ? sel.PetStr : null,
    labTipsColor: !sel ? null
      : active ? ROLE_PET_TIPS_COLOR.active
      : ROLE_PET_TIPS_COLOR.inactive,
    attributeRaw,
    attributeText: sel ? rich.text : null,
    attributeSegments: sel ? rich.segments : [],
    attrLines,
    btnVisible: sel ? btnVisible : null,
    btnLabel,
    serverTimeMissing: serverTimeMs == null,
    pickUpPetMissing: pickUpPet == null,
    missingConf, emptyConfig, outOfRange,
    unassigned,
  };
}

// iconList TabBar 展开 RolePetItemSkin
// (旧 init itemRenderer=RolePetItem,
// itemRendererSkinName 皮肤内定)
export function rolePetListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "TabBar" && info.tag !== "List")
      return null;
    if (id !== "iconList") return null;
    return (data?.items ?? []).map((d) => ({
      data: d, skinName: "RolePetItemSkin" }));
  };
}

export function rolePetSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改 label/
// image/visible 并加 runtimeData 标注),
// 最后按父链重算 effectiveVisible。
export function applyRolePetSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    petItems: 0, selectedIndex: data.selectedIndex,
    active: data.active, view: data.view,
    loaded: data.loaded,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    missingConf: data.missingConf ?? 0,
    emptyConfig: data.emptyConfig ?? 0,
    outOfRange: data.outOfRange ?? 0,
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
    if (item.label)
      item.label = { ...item.label, text };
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
      const resolved =
        resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "")
        stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source, resolved: null,
        missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = { ...(item.runtimeData ?? {}),
      source };
  };
  const setButton = (item, label) => {
    if (!item || label == null) return;
    setLabel(childOf(item, "labelDisplay"),
      label);
    if (item.button)
      item.button = { ...item.button, label };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      label };
  };

  for (const id of ["imgName", "iconState",
      "labAttribute", "labTips", "btn_goOut",
      "effGrp", "iconList"])
    if (!byId(id)) stats.hostMissing.push(id);
  setImage(byId("imgName"), data.imgNameSource);
  setImage(byId("iconState"),
    data.iconStateSource);
  setVisible(byId("iconState"),
    data.iconStateVisible,
    { active: data.active });
  setLabel(byId("labAttribute"),
    data.attributeText,
    { richText: data.attributeRaw,
      segments: data.attributeSegments });
  setLabel(byId("labTips"), data.labTipsText,
    { textColor: data.labTipsColor });
  const tips = byId("labTips");
  if (tips && data.labTipsColor != null
      && tips.label)
    tips.label = { ...tips.label,
      textColor: data.labTipsColor };
  setVisible(byId("btn_goOut"), data.btnVisible);
  // label 不赋值时传播皮肤默认 labelDisplay
  // (同 eui Button), 赋值时覆盖
  const btn = byId("btn_goOut");
  if (btn)
    setButton(btn, data.btnLabel
      ?? btn.button?.label ?? null);
  const eff = byId("effGrp");
  if (eff) eff.runtimeData = {
    ...(eff.runtimeData ?? {}),
    petMcIcon: data.petMcIcon,
    petMcFile: data.petMcFile, title: data.title };

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind !== "rolePetItem") continue;
    stats.petItems++;
    r.runtimeData = { ...(r.runtimeData ?? {}),
      type: d.type, id: d.id,
      selected: d.selected };
    setVisible(r, true, { selected: d.selected });
    // RolePetItem.dataChanged: data 真值
    // 才 icon.source=data.icon
    setImage(childOf(r, "icon"), d.icon);
    // 选中框 chongwu_icon 无 id:
    // visible.up=false, 选中切 down 显形
    const frame = list.items.find(
      (i) => i.path.startsWith(`${r.path}@`)
        && i.image?.source === "chongwu_icon")
      ?? null;
    if (frame)
      setVisible(frame, d.selected,
        { selectedFrame: true });
    else stats.hostMissing.push(
      `item[${d.index}]/chongwu_icon`);
  }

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
