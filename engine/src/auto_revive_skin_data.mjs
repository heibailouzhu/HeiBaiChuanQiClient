// 自动复活面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第五十
// 七步, 系统面板): 把旧
// AutoReviveWin 赋值规则喂给
// AutoReviveWinSkin (全屏拉伸,
// btnGrp 动态按钮组) 绘制清单。
// 规则核旧 main.min.js
// AutoReviveWin (构造/open/
// btnClick/closeView/onClick/
// reviveBtnClick/updateTime/close)
// + Nzfh post_0_72/send_0_22 +
// ZAJw.getMoneyIcon:
// - 下发 0/72: id:u8,
//   fubenReviveCount:u8,
//   reviveArr:u8[] (长度 u8),
//   name:string, 直接 open 本窗。
//   怪癖: reviveArr 视图从不读,
//   按钮只按配置 selectInfo 建。
//   引擎 session 尚未解码 0/72,
//   本层 info 由调用方直给
//   (合成样本), 不冒充真实状态。
// - 构造: _cdTime=10,
//   reviveInfo=null, reviveID=-1,
//   receiveStr="", btnArr=[],
//   四边 0 全屏, touchEnabled
//   =false (按钮子件仍可点)。
//   open 入参真值才覆盖
//   reviveInfo (无参重开复用
//   旧 info 照录); moneyGrp/
//   reviveNumLab 每开先隐;
//   backCity0-2/powerFul 绑
//   onClick (空函数只读
//   currentTarget, 死按钮),
//   reviveBtnClick 空死方法;
//   btnGrp0-2/reviveCountLab/
//   moneyIcon0-2 皮肤默认隐、
//   旧代码从不赋值 (死节点)。
// - info 存在: killName 富文本
//   「你被 |C:0xe50000&T:<name>
//   | 击败了！」; fubenRevive-
//   Count != -1 (松比较) 才显
//   reviveNumLab=Common_75
//   「剩余复活次数:」+count
//   (半角冒号, 与皮肤默认全角
//   不同); reviveID=info.id。
// - 配置 ReliveConfig[reviveID]
//   (真实 19 行 idx1-19) 真值
//   才继续: description 1/2/3
//   -> receiveStr Omission
//   txt97/98/99「秒后自动回城/
//   原地复活/场景内复活」, 其它
//   值不赋值残留旧串 (怪癖);
//   VipRevive 真且 != expire 且
//   propSet 存在且 getResurrec-
//   tion()!=0 时 _cdTime=
//   VipRevive+1 且 receiveStr
//   +=「(复活特权已加速)」
//   (description 非法时后缀
//   逐开累加照录), 否则
//   _cdTime=expire+1。
//   selectInfo 真值时 for..in
//   逐项新建 Button
//   (BtnResurrectionSkin
//   95x34, btnGrp 横排 gap55):
//   type1-6 标签 Common_77-81
//   「原地/随机/定点/回城/阵营
//   复活」/txt100「回城变强」,
//   未知 type 标签残留上一项
//   (首项空串) 仍建按钮照录;
//   index=迭代计数 (非键名),
//   type 原样挂按钮。consume
//   真值: moneyGrp 显 (多项
//   后者覆盖), moneyNum=
//   consume.count, moneyImg.
//   source=getMoneyIcon(type)
//   [1]+"" —— getMoneyIcon 返
//   字符串 (1金币 icon_jinbi/
//   2绑金 icon_bangding/3银两
//   icon_yinliang/4元宝
//   icon_yuanbao/20 main_zlb,
//   其它空串), 取 [1] 得单字
//   符「c/a」怪癖照录 (真实
//   consume 恒 type4 元宝 ->
//   source="c" 必缺失); 图标
//   串空时不赋值, 皮肤默认
//   icon_yuanbao 残留。
//   selectInfo 项为 null 旧读
//   .type 抛错中断 open (倒计
//   时不启动), 本层截断计数。
//   配置缺失: 什么都不赋,
//   _cdTime/receiveStr 残留。
// - updateTime: open 末尾立即
//   调一次并起 1 秒定时器;
//   每调 _cdTime-=1, <0 时清
//   cdTimeLab 并关窗, 否则
//   cdTimeLab=_cdTime+
//   receiveStr (故首显恰
//   expire/VipRevive 秒)。
//   close 置 _cdTime=null:
//   关后重开且配置缺失时
//   null-1=-1 立即清字关窗
//   怪癖照录; 首次无 info 开
//   显「9」逐秒递减。
// - 交互层不复刻: btnClick 发
//   0/22 (reviveID:u8,index:u8)
//   +按钮禁点 2 秒+type6 开
//   ChangePowerfulWin、
//   closeView 血量>0 关窗、
//   bgImg 死亡红闪 Tween
//   (alpha 0->1->0->1->0,
//   250/250/250/1500ms loop,
//   本层只透出参数)、地图
//   mpaGrey。第三方外报审计:
//   本窗无上报/外链。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。动态
// 按钮 apply 时按 BtnResurrec-
// tionSkin 子节点合成绘制项
// (同 title 层口径), 重复
// apply 会重复合成。
import { resolveSource }
  from "./exml.mjs";

export const AUTO_REVIVE_KILL_COLOR =
  "0xe50000";
export const AUTO_REVIVE_COUNT_PREFIX =
  "剩余复活次数:"; // Common_75 半角
export const AUTO_REVIVE_DESC = {
  1: "秒后自动回城", // txt97
  2: "秒后原地复活", // txt98
  3: "秒后场景内复活", // txt99
};
export const AUTO_REVIVE_BTN_LABELS = {
  1: "原地复活", // Common_77
  2: "随机复活", // Common_78
  3: "定点复活", // Common_79
  4: "回城复活", // Common_80
  5: "阵营复活", // Common_81
  6: "回城变强", // txt100
};
// 旧 ZAJw.getMoneyIcon(type):
// ZnGy 枚举 1/2/3/4/20, 其它 ""
export function autoReviveMoneyIcon(type) {
  switch (type) {
  case 1: return "icon_jinbi";
  case 2: return "icon_bangding";
  case 3: return "icon_yinliang";
  case 4: return "icon_yuanbao";
  case 20: return "main_zlb";
  default: return "";
  }
}
// 皮肤死节点: 默认隐, 旧从不赋值
export const AUTO_REVIVE_DEAD_NODES = [
  "reviveCountLab", "btnGrp0", "btnGrp1",
  "btnGrp2", "powerFul",
];

// tables: ConfigTables 形
// (autoReviveConf/ConfMissing);
// info: 本次 open 入参
// {id,fubenReviveCount,
// reviveArr,name} 或 null;
// prevInfo/prevReviveID/
// prevCdTime/prevReceiveStr:
// 上次残留 (构造默认 null/-1/
// 10/"", close 后 cdTime=null);
// resurrection: propSet.
// getResurrection() 值,
// null=propSet 不存在;
// elapsedTicks: open 立即
// updateTime 后再过的秒数。
export function autoReviveSkinData({
  tables = null, info = null,
  prevInfo = null, prevReviveID = -1,
  prevCdTime = 10, prevReceiveStr = "",
  resurrection = null,
  elapsedTicks = 0,
} = {}) {
  const reviveInfo = info ? info : prevInfo;
  let reviveID = prevReviveID;
  let killNameText = null;
  let killNameFlow = null;
  let reviveNumVisible = false;
  let reviveNumText = null;
  let moneyGrpVisible = false;
  let moneyImgSource = null;
  let moneyNumText = null;
  let moneyConsume = null;
  let moneyIconMissing = 0;
  const buttons = [];
  let selectTruncated = 0;
  let conf = null;
  let confMissing = 0;
  let vipAccelerated = false;
  let cdTime = prevCdTime;
  let receiveStr = prevReceiveStr;
  let openThrew = false;
  if (reviveInfo) {
    killNameFlow = `你被 |C:`
      + `${AUTO_REVIVE_KILL_COLOR}&T:`
      + `${reviveInfo.name}| 击败了！`;
    killNameText =
      `你被 ${reviveInfo.name} 击败了！`;
    // 旧松比较 != -1
    if (reviveInfo.fubenReviveCount != -1) {
      reviveNumVisible = true;
      reviveNumText =
        AUTO_REVIVE_COUNT_PREFIX
        + reviveInfo.fubenReviveCount;
    }
    reviveID = reviveInfo.id;
    conf = tables?.autoReviveConf?.(reviveID)
      ?? null;
    confMissing = conf ? 0 : 1;
    if (conf) {
      if (conf.description === 1
          || conf.description === 2
          || conf.description === 3)
        receiveStr =
          AUTO_REVIVE_DESC[conf.description];
      vipAccelerated = !!(conf.VipRevive
        && conf.expire != conf.VipRevive
        && resurrection != null
        && resurrection != 0);
      if (vipAccelerated) {
        cdTime = conf.VipRevive + 1;
        receiveStr += "(复活特权已加速)";
      } else {
        cdTime = conf.expire + 1;
      }
      if (conf.selectInfo) {
        let label = "";
        let index = 0;
        for (const key in conf.selectInfo) {
          const row = conf.selectInfo[key];
          if (!row || typeof row !== "object") {
            // 旧读 row.type 抛错中断
            selectTruncated = 1;
            openThrew = true;
            break;
          }
          if (AUTO_REVIVE_BTN_LABELS[row.type]
              != null)
            label =
              AUTO_REVIVE_BTN_LABELS[row.type];
          buttons.push({
            index, type: row.type ?? null,
            label,
            skinName: "BtnResurrectionSkin",
            opensChangePowerful: row.type === 6,
            send: { sys: 0, msg: 22,
              reviveID, index },
          });
          if (row.consume) {
            moneyGrpVisible = true;
            moneyConsume = {
              type: row.consume.type ?? null,
              id: row.consume.id ?? null,
              count: row.consume.count ?? null,
            };
            const icon = autoReviveMoneyIcon(
              row.consume.type);
            if (icon) {
              // 旧 h[1]+"" 单字符怪癖
              moneyImgSource = icon[1] + "";
              moneyIconMissing = 0;
            } else {
              moneyIconMissing = 1;
            }
            moneyNumText =
              row.consume.count ?? null;
          }
          index++;
        }
      }
    }
  }
  // updateTime: open 立即一次 +
  // elapsedTicks 次 1 秒定时器
  let cdTimeText = null;
  let closed = false;
  let ticksRun = 0;
  if (!openThrew) {
    const total = 1
      + Math.max(0, Math.floor(elapsedTicks));
    for (let i = 0; i < total; i++) {
      cdTime = cdTime - 1;
      ticksRun++;
      if (cdTime < 0) {
        cdTimeText = "";
        closed = true;
        break;
      }
      cdTimeText = cdTime + receiveStr;
    }
  }
  const unassigned = confMissing
    + selectTruncated + moneyIconMissing
    + (openThrew ? 1 : 0);
  return {
    reviveInfo: reviveInfo ?? null,
    infoSource: info ? "open"
      : prevInfo ? "prev" : "none",
    reviveID,
    reviveArrIgnored:
      reviveInfo?.reviveArr ?? null,
    killNameText, killNameFlow,
    reviveNumVisible, reviveNumText,
    confMissing,
    conf: conf ? {
      idx: conf.idx ?? null,
      autoType: conf.autoType ?? null,
      description: conf.description ?? null,
      VipRevive: conf.VipRevive ?? null,
      expire: conf.expire ?? null,
      selectCount: conf.selectInfo
        ? Object.keys(conf.selectInfo).length
        : null,
    } : null,
    vipAccelerated, receiveStr,
    cdTime, cdTimeText, closed, ticksRun,
    openThrew, selectTruncated,
    buttons, moneyGrpVisible, moneyConsume,
    moneyImgSource,
    moneyNumText: moneyNumText == null
      ? null : String(moneyNumText),
    moneyIconMissing,
    deadNodes: [...AUTO_REVIVE_DEAD_NODES],
    touchEnabled: false,
    placement: { left: 0, right: 0,
      top: 0, bottom: 0 },
    bgTween: { loop: true,
      steps: [[1, 250], [0, 250],
        [1, 250], [0, 1500]] },
    unassigned,
  };
}

// 本窗无 List (btnGrp 动态按钮
// apply 合成), 同形导出供接线
export function autoReviveListItemsFor() {
  return () => null;
}

export function autoReviveSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 静态
// 节点原地改 label/visible/
// image, 动态按钮按
// BtnResurrectionSkin (95x34,
// revive_btn 底+labelDisplay
// 20 号 0xf0c896) 合成进
// btnGrp (横排 gap55), 最后
// 按父链重算 effectiveVisible。
export function applyAutoReviveSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    buttons: 0, synthImages: 0,
    synthLabels: 0,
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
  const setImage = (item, source) => {
    if (!item || source == null) return;
    item.image = imageOf(source);
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source };
  };

  for (const id of ["bgImg", "killName",
      "cdTimeLab", "reviveNumLab",
      "moneyGrp", "moneyImg", "moneyNum",
      "btnGrp", ...AUTO_REVIVE_DEAD_NODES])
    need(id);
  const bg = byId("bgImg");
  if (bg) bg.runtimeData = {
    ...(bg.runtimeData ?? {}),
    bgTween: data.bgTween };
  setLabel(byId("killName"), data.killNameText,
    { flow: data.killNameFlow,
      killColor: AUTO_REVIVE_KILL_COLOR });
  setLabel(byId("cdTimeLab"), data.cdTimeText,
    { cdTime: data.cdTime,
      receiveStr: data.receiveStr,
      closed: data.closed });
  setVisible(byId("reviveNumLab"),
    data.reviveNumVisible);
  setLabel(byId("reviveNumLab"),
    data.reviveNumText);
  setVisible(byId("moneyGrp"),
    data.moneyGrpVisible,
    { consume: data.moneyConsume });
  setImage(byId("moneyImg"),
    data.moneyImgSource);
  setLabel(byId("moneyNum"), data.moneyNumText);
  for (const id of AUTO_REVIVE_DEAD_NODES) {
    const item = byId(id);
    if (item) item.runtimeData = {
      ...(item.runtimeData ?? {}),
      deadNode: true };
  }
  const host = byId("btnGrp");
  if (host) {
    host.runtimeData = {
      ...(host.runtimeData ?? {}),
      buttons: data.buttons.map((b) => ({
        index: b.index, type: b.type,
        label: b.label })) };
    const synth = [];
    data.buttons.forEach((b, i) => {
      stats.buttons++;
      const x = host.rect.x + i * (95 + 55);
      const y = host.rect.y;
      const path =
        `${host.path}/reviveBtn[${i}]`;
      const mk = (field, tag, extra = {}) => ({
        path: `${path}/${field}`, id: field,
        ns: host.ns, tag,
        depth: host.depth + 1,
        rect: { x, y, width: 95, height: 34 },
        visible: true, effectiveVisible: true,
        sizeKnown: false, layoutPlaced: false,
        measured: null, renderable: true,
        attrs: {}, stateAttrs: {},
        bindings: [],
        clip: host.clip ?? null,
        transform: { scaleX: null,
          scaleY: null, rotation: null,
          alpha: null },
        runtimeData: {
          synthetic: "BtnResurrectionSkin",
          index: b.index, type: b.type,
          ...extra },
      });
      const img = mk("reviveBtnBg", "Image",
        { source: "revive_btn" });
      img.image = imageOf("revive_btn");
      stats.synthImages++;
      synth.push(img);
      const lab = mk("labelDisplay", "Label",
        { text: b.label });
      lab.label = { text: b.label, size: 20,
        textColor: "0xf0c896", stroke: 2,
        strokeColor: "0x000000",
        fontFamily: "Microsoft YaHei",
        textAlign: "center",
        verticalAlign: null, bold: false,
        italic: false, lineSpacing: 0,
        wordWrap: false, measured: null };
      stats.synthLabels++;
      synth.push(lab);
    });
    list.items.push(...synth);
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
