// 规则面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第四十二步,
// 系统面板): 把旧 RuleView.open 入参
// ({id} 查 RuleConf / {desc} 直给文案)
// 按旧 view 赋值规则喂给 RuleViewSkin
// (660x677) 绘制清单, 只有 title +
// contentLabel 两个赋值点。
// 规则核旧 main.min.js 原文件
// RuleView (initUI/open/close) /
// RuleTipsButton.onClick / hETx.qYVI·
// getSingleTextFlow1 / CrmPU 语言串 /
// 调用方 (ruleLab ruleTips1.ruleId、
// ruleLab2 CrossServerGroupConf.ruleid、
// 背包 ruleArr[probabilityID-1]、
// 主界面 ruletipsButton id=9):
// - initUI: skinName=RuleViewSkin,
//   dragDropUI.setCurrentState("default7")
//   + setParent(this) (关闭框 default7
//   皮肤内定, skin_view 按宿主
//   currentState 展开), htmlParser=
//   new egret.HtmlTextParser 建了从不
//   使用 (open 走 hETx.qYVI 自建解析器,
//   怪癖照实标注不复刻), title.text=
//   language_Rule_Title「规则说明」
//   恒赋值 (与 id/desc 无关)。
// - open(...args): 无参 (args 空) 整段
//   跳过, contentLabel 不动 (重开残留
//   上一内容怪癖, 本层无状态按皮肤
//   默认 "" 呈现并计数); 有参只看
//   args[0]: id 真值时查
//   VlaoF.RuleConf[id], 行真值才
//   n=row.ruleContent+"" (ruleContent
//   缺失拼字面 "undefined" 照录并
//   计数, 真实表 112 行 id 1-112
//   均 {id,ruleContent} 无此情形),
//   行缺失 n 保持 ""; id 假值 (0/
//   undefined) 才看 desc, desc 真值
//   n=desc+""。id 与 desc 同给时 id
//   分支独占, desc 被忽略 (RuleTips-
//   Button.onClick 同口径: ruleId
//   真值开 {id}, 否则 ruleDesc 真值
//   开 {desc}, 两者皆假点击无反应)。
// - n 真值才 contentLabel.textFlow=
//   hETx.qYVI(n); n 为 "" 不赋值
//   (缺行/空文案/无参同此, 计数
//   显形)。Scroller 滚动位置 open
//   不复位 (重开停在上一位置怪癖
//   标注, 赋值层不模拟滚动)。
// - qYVI 富文本: 空串返空 textFlow;
//   全文不含 "<u>" 时先把 < > 转义
//   为字面 (含 <u> 则整串不转义,
//   其余 HTML 标签交 HtmlTextParser
//   解析, 本层只认 <u> 并把其它标签
//   计数显形不冒充); 按 "|" 切段,
//   每段 getSingleTextFlow1: 按
//   "&T:" 切 (split 限 2 段, 第二个
//   &T: 及其后文被丢弃照录), 两段
//   时样式部按 "&" 切逐项 "键:值":
//   C=颜色 Math.floor(+值) (0x 十六
//   进制/十进制都认), S=字号
//   Math.floor(+值), U=下划线;
//   其余键 (含 generateTextFlow1
//   才认的 E 事件) qYVI 路径忽略。
//   无 &T: 段为平文 <font>段</font>。
//   真实 RuleConf 27/112 行带
//   |C:0x..&T:..| 段, 无 HTML 标签,
//   111 行带 \n 换行原样保留。
// - close 只销毁 dragDropUI 并置空
//   title/contentLabel 引用, 无发包/
//   跳转副作用; 打开方 ZbzdY 已开
//   判重等属交互层不复刻。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。

export const RULE_TITLE = "规则说明";
// language_Rule_Title

// hETx.qYVI 段解析: 返回纯文本 +
// 逐段 {text,color,size,underline}
// (color/size 为 Math.floor(+值)
// 数字, 无样式 null; 平文段三者
// null/false)。raw 空/假值同旧
// 返空。unparsedHtml: 含 <u> 时
// 出现的非 u 标签数 (旧交
// HtmlTextParser, 本层不解析计数)。
export function ruleRichSegments(raw) {
  if (!raw)
    return { text: "", segments: [],
             underline: false,
             unparsedHtml: 0 };
  const s = String(raw);
  const hasU = s.includes("<u>");
  const segments = [];
  let underline = false;
  let unparsedHtml = 0;
  let uOpen = false;
  const pushText = (text, style) => {
    if (!text) return;
    if (!hasU) {
      segments.push({ text, ...style,
        underline: style.underline || false });
      return;
    }
    // 含 <u> 不转义: 逐标签切分,
    // u 开合定下划线, 其它标签计数
    // 并剥除 (文本保留)
    const parts = text.split(/(<\/?[a-zA-Z][^>]*>)/g);
    for (const part of parts) {
      if (!part) continue;
      if (part === "<u>") {
        uOpen = true; underline = true;
      } else if (part === "</u>") {
        uOpen = false;
      } else if (/^<\/?[a-zA-Z]/.test(part)) {
        unparsedHtml++;
      } else {
        segments.push({ text: part, ...style,
          underline: style.underline || uOpen });
        if (uOpen) underline = true;
      }
    }
  };
  for (const seg of s.split("|")) {
    const pair = seg.split("&T:", 2);
    if (pair.length !== 2) {
      pushText(seg,
        { color: null, size: null,
          underline: false });
      continue;
    }
    const style = { color: null, size: null,
                    underline: false };
    for (const kv of pair[0].split("&")) {
      const [k, v] = kv.split(":");
      if (k === "C") {
        const c = Math.floor(+v);
        style.color = Number.isNaN(c) ? null : c;
      } else if (k === "S") {
        const z = Math.floor(+v);
        style.size = Number.isNaN(z) ? null : z;
      } else if (k === "U") {
        style.underline = true;
        underline = true;
      }
      // 其余键旧 qYVI 忽略 (含 E 事件)
    }
    pushText(pair[1], style);
  }
  return {
    text: segments.map((x) => x.text).join(""),
    segments, underline, unparsedHtml,
  };
}

// tables: ConfigTables 形 (ruleRow(id)
// -> {id,ruleContent}|null, 缺表
// ruleConfMissing 区分); id/desc 为
// 旧 open args[0] 两字段 (同给 id
// 独占); 两者皆假 = 无参/空参打开。
export function ruleSkinData({
  tables = null, id = null, desc = null,
} = {}) {
  let source = "none"; // none|id|desc
  let contentRaw = "";
  let missingConf = 0;
  let missingRow = 0;
  let contentFieldMissing = 0;
  if (id) {
    source = "id";
    if (!tables?.ruleRow) {
      missingConf = 1;
    } else {
      const row = tables.ruleRow(id);
      if (!row) {
        if (tables.ruleConfMissing?.())
          missingConf = 1;
        else missingRow = 1;
      } else if (row.ruleContent == null) {
        // 旧拼字面 "undefined" 照录
        contentFieldMissing = 1;
        contentRaw = row.ruleContent + "";
      } else {
        contentRaw = row.ruleContent + "";
      }
    }
  } else if (desc) {
    source = "desc";
    contentRaw = desc + "";
  }
  // n 真值才赋 textFlow; 空串不动
  // 皮肤默认 (重开残留怪癖标注)
  const assigned = contentRaw !== "";
  const rich = assigned
    ? ruleRichSegments(contentRaw)
    : { text: null, segments: [],
        underline: false, unparsedHtml: 0 };
  const unassigned =
    (assigned ? 0 : 1) // contentLabel 未赋值
    + contentFieldMissing
    + rich.unparsedHtml;
  return {
    title: RULE_TITLE,
    source,
    ruleId: id ? id : null,
    contentRaw: assigned ? contentRaw : null,
    contentText: assigned ? rich.text : null,
    contentSegments: rich.segments,
    underline: rich.underline,
    assigned,
    missingConf, missingRow,
    contentFieldMissing,
    unparsedHtml: rich.unparsedHtml,
    unassigned,
  };
}

// 皮肤无 List/TabBar, 无展开项
// (与既有面板同签名供切片统一调用)
export function ruleListItemsFor() {
  return () => null;
}

export function ruleSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单 (原地改 label
// 并加 runtimeData 标注), 最后按父链
// 重算 effectiveVisible。无 Image
// 赋值点, sourceHit 恒 0。
export function applyRuleSkinData(list, data) {
  const stats = {
    source: data.source,
    ruleId: data.ruleId,
    assigned: data.assigned,
    segments: data.contentSegments.length,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    missingConf: data.missingConf ?? 0,
    missingRow: data.missingRow ?? 0,
    contentFieldMissing:
      data.contentFieldMissing ?? 0,
    unparsedHtml: data.unparsedHtml ?? 0,
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  for (const id of ["title", "contentLabel",
      "dragDropUI"])
    if (!byId(id)) stats.hostMissing.push(id);
  // title initUI 恒赋值
  setLabel(byId("title"), data.title);
  // contentLabel 仅 n 真值赋值,
  // 否则保持皮肤默认 ""
  setLabel(byId("contentLabel"),
    data.contentText,
    { richText: data.contentRaw,
      segments: data.contentSegments,
      underline: data.underline });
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
