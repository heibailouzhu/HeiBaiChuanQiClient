// MainBottom 主按钮 iconDisplay 运行时换图 (2026-12-26, 1:1 界面
// 重写): 展开 MainBottomSkin 后 12 个 Image source 缺失
// (MainBtn5/6Skin 默认 m_btn_map x8、MainBtn7Skin 默认
// icon_haoyou x4, 两名在 default.res.json 均无), 核旧
// main.min.js 定性为运行时赋值, 规则如下 (非 PlayFunConfig):
//
// - app.MainBottomView.initUI 硬编码 btns 数组 (16 项 + 条件
//   4 项), 每项 {btn, icon, lab?, eAvIy?, getRed?}; open 时逐项
//   btn.setButtonInfo(icon, lab, eAvIy, getRed)。
// - app.MainButton3.setButtonInfo(e, i, ...):
//   iconDisplay.source = e; imageLabel 存在时 i 真值则
//   imageLabel.source = i 且 visible=true, 否则 visible=false。
//   之后才查 VlaoF.PlayFunConfig[configid] 决定是否挂点击/红点
//   监听 -- 图标赋值与配置行存在与否无关。PlayFunConfig 的
//   icon/cls/layer 字段属 RuleIconBase 动态规则图标, 不是这里
//   (例 flyButton 此处 btn_feixiei, PlayFunConfig[18].icon 是
//   icon_feixie, 两套不要混)。
// - 条件 4 项 (CrossServerButton/returnServerButton/
//   privateDealsButton/tradeLineWinButton) 仅当
//   Main.vZzwB.specialId != MiOx.srvid 时 push; 特殊服上不调
//   setButtonInfo, iconDisplay 保留皮肤默认图。
//
// 本层纯逻辑: 表为旧代码字面量 (按钮 id -> icon/lab 名), 配置
// 本体/资源不入仓; 调用方给绘制清单 (skin_view.buildDrawList
// 展开结果) + resIndex, 可选 intrinsicFor(source, resolved)
// -> {width,height} 帧自然尺寸 (换图后 iconDisplay 无显式宽高,
// EUI 按纹理尺寸 + horizontalCenter/verticalCenter 居中, 矩形
// 据此重算), 可选 playFunConfig 原始表只核对 configid 行存在
// 与否并计数, 不影响换图。宿主/展开缺失、条件跳过、图集未
// 命中都计数显形, 不冒充已补齐。
import { resolveSource } from "./exml.mjs";

// 顺序同旧 btns 数组; lab 缺省 null (setButtonInfo 第二参
// undefined), conditional=true 为 specialId 条件 push 的 4 项。
export const MAIN_BOTTOM_BUTTON_ICONS = Object.freeze([
  { id: "roleButton", icon: "m_icon_juese", lab: "icont_juese" },
  { id: "bagButton", icon: "m_icon_beibao", lab: "icont_beibao" },
  { id: "mailButton", icon: "btn_youjian" },
  { id: "setupButton", icon: "m_icon_huishou", lab: "icont_huishou" },
  { id: "skillButton", icon: "m_icon_jineng", lab: "icont_jineng" },
  { id: "shopButton", icon: "m_icon_shangcheng" },
  { id: "guildButton", icon: "m_icon_caidan", lab: "icont_hanghui" },
  { id: "composeButton", icon: "icon_hecheng", lab: "icont_hecheng" },
  { id: "friendsButton", icon: "btn_haoyou" },
  { id: "growWayBtn", icon: "icon_czzl" },
  { id: "growButton", icon: "icon_bianqiang" },
  { id: "teamButton", icon: "btn_zudui" },
  { id: "teamButton2", icon: "icon_hanghui" },
  { id: "rankBtn", icon: "btn_paihang" },
  { id: "flyButton", icon: "btn_feixiei" },
  { id: "settingBtn", icon: "m_btn_shezhi" },
  { id: "CrossServerButton", icon: "icon_kaifuzhanchang", conditional: true },
  { id: "returnServerButton", icon: "icon_huidaoyuanfu", conditional: true },
  { id: "privateDealsButton", icon: "btn_jiaoyi", conditional: true },
  { id: "tradeLineWinButton", icon: "btn_jishou", conditional: true },
].map((e) => Object.freeze({ lab: null, conditional: false, ...e })));

const numOrNull = (v) => {
  if (v === undefined || v === null || v === "") return null;
  const x = Number(v);
  return Number.isFinite(x) ? x : null;
};

const resolveOrMark = (resIndex, source) => {
  if (!resIndex) {
    return { source, resolved: null, missing: null, sourceEmpty: false };
  }
  const resolved = resolveSource(resIndex, source);
  return { source, resolved, missing: !resolved, sourceEmpty: false };
};

// 换图后按帧自然尺寸重算矩形: 显式 width/height 属性优先保留,
// 否则取 intrinsic; horizontalCenter/verticalCenter 相对宿主
// 矩形居中 (iconDisplay 两者皆 0, imageLabel verticalCenter=20)。
function refitRect(item, host, intrinsic) {
  if (!intrinsic) return;
  const width = numOrNull(item.attrs.width) ?? intrinsic.width;
  const height = numOrNull(item.attrs.height) ?? intrinsic.height;
  if (!(width > 0) || !(height > 0)) return;
  item.rect = { ...item.rect, width, height };
  const hc = numOrNull(item.attrs.horizontalCenter);
  const vc = numOrNull(item.attrs.verticalCenter);
  if (hc !== null) {
    item.rect.x = host.rect.x + (host.rect.width - width) / 2 + hc;
  }
  if (vc !== null) {
    item.rect.y = host.rect.y + (host.rect.height - height) / 2 + vc;
  }
  item.sizeKnown = true;
}

// 把运行时图标表应用到绘制清单 (原地改 iconDisplay/imageLabel
// 两项的 image/rect/visible 并加 runtimeSource 标注), 返回统计。
// includeConditional=false 模拟特殊服 (specialId==srvid): 条件
// 4 项不换图, 保留皮肤默认 source (含缺失标记)。
export function applyMainBottomButtonIcons(list, {
  resIndex = null,
  intrinsicFor = null,
  includeConditional = true,
  playFunConfig = null,
} = {}) {
  const stats = {
    buttons: MAIN_BOTTOM_BUTTON_ICONS.length,
    applied: 0,
    labApplied: 0,
    labHidden: 0,
    conditionalSkipped: 0,
    hostMissing: [],
    iconDisplayMissing: [],
    sourceHit: 0,
    sourceMissing: 0,
    configMissing: [],
    details: [],
  };
  const childOf = (host, id) => list.items
    .filter((i) => i.id === id && i.path.startsWith(`${host.path}@`))
    .sort((a, b) => a.depth - b.depth)[0] ?? null;

  for (const entry of MAIN_BOTTOM_BUTTON_ICONS) {
    const host = list.items.find(
      (i) => i.tag === "MainButton3" && i.id === entry.id) ?? null;
    if (!host) {
      stats.hostMissing.push(entry.id);
      continue;
    }
    const configid = numOrNull(host.attrs.configid);
    if (playFunConfig && configid !== null
        && !playFunConfig[String(configid)]) {
      stats.configMissing.push(entry.id);
    }
    if (entry.conditional && !includeConditional) {
      stats.conditionalSkipped++;
      host.runtimeIconSkipped = "conditional";
      continue;
    }
    const iconItem = childOf(host, "iconDisplay");
    if (!iconItem) {
      stats.iconDisplayMissing.push(entry.id);
      continue;
    }
    const from = iconItem.image?.source ?? "";
    iconItem.image = resolveOrMark(resIndex, entry.icon);
    iconItem.runtimeSource = {
      from, to: entry.icon, by: "MainBottomView.initUI/setButtonInfo",
    };
    refitRect(iconItem, host,
      intrinsicFor?.(entry.icon, iconItem.image.resolved) ?? null);
    stats.applied++;
    if (iconItem.image.resolved) stats.sourceHit++;
    else if (iconItem.image.missing) stats.sourceMissing++;

    let labFrom = null;
    const labItem = childOf(host, "imageLabel");
    if (labItem) {
      labFrom = labItem.image?.source ?? "";
      if (entry.lab) {
        labItem.image = resolveOrMark(resIndex, entry.lab);
        labItem.runtimeSource = {
          from: labFrom, to: entry.lab,
          by: "MainBottomView.initUI/setButtonInfo",
        };
        labItem.visible = true;
        refitRect(labItem, host,
          intrinsicFor?.(entry.lab, labItem.image.resolved) ?? null);
        stats.labApplied++;
      } else {
        labItem.visible = false;
        stats.labHidden++;
      }
    }
    stats.details.push({
      id: entry.id,
      configid,
      conditional: entry.conditional,
      from,
      to: entry.icon,
      labFrom,
      labTo: entry.lab,
      resolved: iconItem.image.resolved,
      missing: iconItem.image.missing,
      rect: { ...iconItem.rect },
    });
  }
  return stats;
}
