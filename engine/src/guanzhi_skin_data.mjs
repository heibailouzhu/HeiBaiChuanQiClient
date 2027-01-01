// role/guanzhi 目录一皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百四十步):
// GuanZhiSkin (web/role/guanzhi 目录全部
// 皮肤, 此前无独立赋值层; 本体官职窗,
// 双宿主同皮)。盘点: EXML 共 615, 类名
// 未在现有 src/tools/slice/test/README
// 提及者 236 (含 allPlatformFuli 渠道只
// 登记不推进, 提及法高估剩余); 本目录
// 一皮肤为剩余最小完整本体目录之一
// (char/otherplayer 空壳 JS 无引用,
// multiVersion 疑三端互通留后,
// microterms 微端下载不推进)。
// 皮肤与宿主核旧 EXML + main.min.js
// (引用数=EXML skinName 精确引用, 不含
// 自身 class): GuanZhiSkin (912x646,
// EXML 引用 0/JS skinName 2, dragDropUI
// app:UIViewFrame skinName=ViewBgWin1Skin,
// gzImage/curGzImage/nextGzImage 默认
// gz_zw_0, jiantou sx_jiantou,
// currentLabel「当前官职：」,
// levelLabel/txt_get 空文, gCurList/
// gNextList itemRendererSkinName 均写
// FourImagesAttrItemCurSkin (下一列 EXML
// 亦 Cur 照录, JS 换 Next 渲染器类),
// costList FourImagesCostItemSkin,
// btnUp「升阶官职」Btn9Skin, isMaxLab
// 「当前职位已达满级」默认隐, redPoint
// RedDotControl 默认隐)。
// 双宿主 (均 extends gIRYTi, 构造只设
// skinName, reg 层 yCIt.CtcxUT):
// - app.GuanZhiView (自己官职):
//   initUI super+costArr=new
//   ArrayCollection (部件全不赋)。
//   open 参数全忽略不调 super:
//   dragDropUI.setTitle「加官进爵」
//   (language_System93)+setParent,
//   currentLabel=language_GuanZhi_Label
//   「当前官职：」, txt_get 挂 TOUCH_TAP
//   onGetProps, btnUp vKruVZ 挂 levelUp,
//   三列 itemRenderer=FourImagesCostItem/
//   AttrItemCurView/AttrItemNextView,
//   HFTK 订阅 post_8_1/8_4/8_3->
//   updateCostList、post_g_0_7->
//   updateView、postMoneyChange->
//   updateCostList, costList.dataProvider
//   =costArr, GetPropsView.getPropsTxt
//   (txt_get,932) 后 txt_get.textFlow=
//   qYVI("<u>获取道具<u>") 覆写 (未闭合
//   照录, getPropsTxt 按 GetItemRoute
//   [932]「获取绑金」定的 visible 随即
//   被 updateView 尾 updateCostList 按
//   下一官职行有无覆写), updateView()。
//   updateView: isMaxLab 隐/jiantou 显;
//   当前行 OfficeConfig[office] 在:
//   curGzImage/gzImage="gz_zw_"+office、
//   gCurList 显、属性逐条
//   getItemAttStrByType(attr,attrs)
//   (无 n/isNext, 当前列与下一列同走
//   当前分支全名「名：+v」, 76 型空串
//   过滤) 入 gCurList; 行缺 (office0
//   真实无行): gCurList 隐、gzImage=
//   gz_zw_0、curGzImage 不赋残留、
//   gCurList 数据不换残留。下一行在:
//   txt_get/levelLabel/btnUp/nextGzImage
//   显, levelLabel circle>0 拼
//   「需要等级：<circle>转<levellimit>级」
//   否则「需要等级:<levellimit>级」
//   (半角冒号照录), 色转生/等级任一
//   不够 0xe50000 否则 0xe5ddcf,
//   nextGzImage="gz_zw_"+(office+1)、
//   gNextList 显+属性同上; 下一行缺
//   (满级 28): nextGzImage/gNextList/
//   levelLabel/btnUp/txt_get 隐、
//   isMaxLab 显、jiantou/redPoint 隐、
//   curGzImage.x=366/gCurList.x=392
//   (后非满级不恢复残留照录)。尾调
//   updateCostList: redPoint.visible=
//   getOfficeRed() (下一行+转生/等级+
//   consume 余额全够, global.mjs 已核),
//   下一行在 costList 显+costArr.
//   replaceAll(consume 逐条 {type,id,
//   count})+txt_get 显, 缺则 costList/
//   txt_get 隐 (costArr 旧条残留)。
//   消耗项 FourImagesCostItem.
//   dataChanged: txtCost 余额/需求
//   overLengthChange、色够 0x28ee01/
//   不够 0xe50000 尾 0xe0ae75,
//   iconGoods=convertItemIcon+""。
//   levelUp: 下一行缺无事; circle>0 且
//   转生不够或等级不够弹 Tips119
//   「等级或转生不足」只透出; 否则
//   onGetProps() 真才 send_26_67
//   (空载荷官职晋升只透出)。
//   onGetProps: 下一行缺返 true;
//   getItemIDByCost(consume) 缺口首件
//   (type2 货币缺口硬编码 932, 其余
//   缺口物品 id+needNum) itemId 真值
//   开 GaimItemWin (已开 ZbzdY 则不重开)
//   返 false, 否则返 true。
//   close: super.close(arguments 数组)
//   +$onClose+摘 txt_get 监听+解绑
//   btnUp, 其余全残留。
// - app.OtherPlayerGuanZhiView (他人
//   官职只读, 同皮): open 只 setTitle/
//   setParent/currentLabel/三列
//   itemRenderer/costList.dataProvider
//   =costArr/updateView 后 btnUp 隐
//   (updateView 后强制); 无 txt_get
//   赋值/监听、无订阅、无
//   updateCostList (costArr 恒空,
//   costList 默认显但无条目, txt_get
//   非满级默认显空文照录)。updateView
//   当前/下一列同自己版, 但下一行在
//   只显 nextGzImage/gNextList+属性
//   (levelLabel/btnUp/txt_get 不碰
//   残留), 满级同隐列+isMaxLab 显+
//   jiantou 隐+x 右移, redPoint 不碰。
//   close 只 super.close(arguments)。
// 真实 OfficeConfig 28 行 (office1
// circle0/levellimit30, 满级 28),
// GetItemRoute[932] itemstr「获取绑金」
// Route 非空无 openParam。
// 交互/发包/开窗只透出不真执行。
// 未核清: qYVI 分段语法/RedDotControl
// 内部/getOfficialPositicon 数据源
// (propSet 本层参数注入)/UIViewFrame
// default 帧细节。
import { resolveSource } from "./exml.mjs";
import { meridianAttrLine }
  from "./meridian_skin_data.mjs";
import { strengthenOverLength }
  from "./strengthen_skin_data.mjs";

const S = (width, height, host, exmlRefs,
    jsRefs, parts) => ({ width, height,
  host, refs: exmlRefs, exmlRefs, jsRefs,
  parts });
const P = (source = null, text = null,
    visible = null, x = null) =>
  ({ source, text, visible, x });

export const GUANZHI_TITLE = "加官进爵";
export const GUANZHI_CURRENT_LABEL = "当前官职：";
export const GUANZHI_TXT_GET_FLOW =
  "<u>获取道具<u>";

export const GUANZHI_SKINS = {
  GuanZhiSkin: S(912, 646,
    "app.GuanZhiView", 0, 2, {
      dragDropUI: P(),
      gzImage: P("gz_zw_0", null, null, 421),
      curGzImage: P("gz_zw_0", null, null, 212),
      nextGzImage: P("gz_zw_0", null, null, 552),
      jiantou: P("sx_jiantou", null, null, 428),
      currentLabel: P(null, "当前官职："),
      levelLabel: P(null, ""),
      txt_get: P(null, ""),
      gCurList: P(null, null, null, 237),
      gNextList: P(null, null, null, 576),
      costList: P(),
      btnUp: P(null, "升阶官职"),
      isMaxLab: P(null, "当前职位已达满级",
        false),
      redPoint: P(null, null, false),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(GUANZHI_SKINS))
  WANT[name] = Object.keys(meta.parts);

function attrItems(kind, row) {
  const attrs = row?.attribute ?? [];
  const items = [];
  for (const attr of attrs) {
    const text = meridianAttrLine(
      attr, attrs, false);
    if (text !== "")
      items.push({ kind, type: attr.type,
        text, index: items.length });
  }
  return items;
}

export function guanzhiSkinData({
  skin = "GuanZhiSkin",
  host = "app.GuanZhiView",
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = GUANZHI_SKINS[skin]
    ?? GUANZHI_SKINS.GuanZhiSkin;
  const other = host
    === "app.OtherPlayerGuanZhiView";
  const st = prev ? structuredClone(prev) : {
    skinName: skin, host,
    parts: {}, assigned: [],
    branch: "empty", threw: false,
    throwStage: null, effects: [],
    pendingSegments: [], hostVisible: true,
    title: null, office: null,
    curItems: [], nextItems: [], costs: [],
    missingConf: 0, balanceUnknown: 0,
    redUnknown: 0, lastReturn: null,
    closed: false,
  };
  if (!prev) {
    for (const [id, d]
        of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        x: d.x ?? null, skinX: d.x ?? null,
        textColor: null, textFlow: null };
  }
  st.skinName = skin;
  st.host = host;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id))
      st.assigned.push(id);
  };
  const eff = (s) => st.effects.push(s);
  const part = (id) =>
    (hosts[id] ?? true) && st.parts[id]
      ? st.parts[id] : null;
  const setPart = (id, patch) => {
    const p = part(id);
    if (p) { Object.assign(p, patch); mark(id); }
    return p;
  };

  const office = params.office ?? st.office ?? 0;
  const tables = params.tables ?? null;
  const rowFor = (lv, override) =>
    override !== undefined ? override
      : tables?.officeRow?.(lv) ?? null;
  const curRow = rowFor(office, params.curRow);
  const nextRow = rowFor(office + 1,
    params.nextRow);
  const balanceFor = params.balanceFor
    ?? ((type, id) =>
      params.balances?.[`${type}:${id}`]
      ?? null);

  const costItemFor = (cost) => {
    const rawHave = balanceFor(
      cost.type, cost.id);
    const haveKnown = rawHave != null;
    const have = haveKnown ? rawHave : 0;
    if (!haveKnown) st.balanceUnknown++;
    const enough = have >= cost.count;
    const icon = tables?.costNameIcon?.(
      cost.type, cost.id)?.icon ?? null;
    if (icon == null) st.missingConf++;
    const haveText = strengthenOverLength(have);
    const needText =
      strengthenOverLength(cost.count);
    return { kind: "guanzhiCost",
      type: cost.type, id: cost.id,
      count: cost.count, have, haveKnown,
      enough, text: `${haveText}/${needText}`,
      segments: [
        { text: haveText, color: enough
          ? "0x28ee01" : "0xe50000" },
        { text: `/${needText}`,
          color: "0xe0ae75" }],
      iconSource: icon == null
        ? null : `${icon}`,
      missingConf: icon == null };
  };

  // 旧 getItemIDByCost(consume)
  const itemIdByCost = (consume) => {
    let itemId = 0, itemId2 = 0, needNum = 0;
    for (const r of consume ?? []) {
      const have = balanceFor(r.type, r.id);
      if (have == null) {
        pend("balanceUnknown");
        return null;
      }
      if (r.type === 2) {
        if (have < r.count) { itemId = 932; break; }
      } else {
        if (itemId2 === 0) itemId2 = r.id;
        if (have < r.count) {
          itemId = r.id;
          needNum = r.count - have;
          break;
        }
      }
    }
    return { itemId, itemId2, needNum };
  };

  const doUpdateCostList = () => {
    // redPoint=getOfficeRed()
    let red = params.officeRed ?? null;
    if (red == null) {
      if (!nextRow) red = false;
      else if (params.circle == null
          || params.level == null) red = null;
      else if ((nextRow.circle > 0
            && params.circle < nextRow.circle)
          || params.level < nextRow.levellimit)
        red = false;
      else {
        red = true;
        for (const c of nextRow.consume ?? []) {
          const have = balanceFor(c.type, c.id);
          if (have == null) { red = null; break; }
          if (have < c.count) {
            red = false; break;
          }
        }
      }
    }
    if (red == null) {
      st.redUnknown++;
      pend("officeRedUnknown");
    } else setPart("redPoint",
      { visible: !!red });
    if (nextRow) {
      setPart("costList", { visible: true });
      st.costs = (nextRow.consume ?? [])
        .map(costItemFor);
      setPart("txt_get", { visible: true });
    } else {
      setPart("costList", { visible: false });
      setPart("txt_get", { visible: false });
      // costArr 旧条残留不清
    }
  };

  const doUpdateView = () => {
    st.office = office;
    setPart("isMaxLab", { visible: false });
    setPart("jiantou", { visible: true });
    if (curRow) {
      setPart("curGzImage",
        { source: `gz_zw_${office}` });
      setPart("gzImage",
        { source: `gz_zw_${office}` });
      setPart("gCurList", { visible: true });
      st.curItems = attrItems(
        "guanzhiAttrCur", curRow);
    } else {
      setPart("gCurList", { visible: false });
      setPart("gzImage", { source: "gz_zw_0" });
      // curGzImage/当前列数据残留
    }
    if (nextRow) {
      if (!other) {
        setPart("txt_get", { visible: true });
        const circle = params.circle ?? 0;
        const level = params.level ?? 0;
        setPart("levelLabel", {
          visible: true,
          text: nextRow.circle > 0
            ? `需要等级：${nextRow.circle}转`
              + `${nextRow.levellimit}级`
            : `需要等级:${nextRow.levellimit}级`,
          textColor: circle < nextRow.circle
              || level < nextRow.levellimit
            ? "0xe50000" : "0xe5ddcf" });
        setPart("btnUp", { visible: true });
      }
      setPart("nextGzImage", { visible: true,
        source: `gz_zw_${office + 1}` });
      setPart("gNextList", { visible: true });
      st.nextItems = attrItems(
        "guanzhiAttrNext", nextRow);
    } else {
      setPart("nextGzImage", { visible: false });
      setPart("gNextList", { visible: false });
      setPart("levelLabel", { visible: false });
      setPart("btnUp", { visible: false });
      setPart("txt_get", { visible: false });
      setPart("isMaxLab", { visible: true });
      setPart("jiantou", { visible: false });
      if (!other)
        setPart("redPoint", { visible: false });
      setPart("curGzImage", { x: 366 });
      setPart("gCurList", { x: 392 });
    }
    if (!other) doUpdateCostList();
  };

  const doOnGetProps = () => {
    if (!nextRow) {
      st.lastReturn = true;
      return true;
    }
    const s = itemIdByCost(nextRow.consume);
    if (s == null) {
      st.lastReturn = null;
      return null;
    }
    st.lastReturn = !s.itemId;
    if (s.itemId) {
      eff(params.gaimAlreadyOpen
        ? "gaimItemAlreadyOpen透出"
        : "openGaimItemWin透出");
      st.gaimItem = s;
    }
    return st.lastReturn;
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    st.branch = other
      ? "OtherPlayerGuanZhiView.initUI"
      : "GuanZhiView.initUI";
    eff("costArrCreated");
  } else if (event === "open") {
    st.branch = other
      ? "OtherPlayerGuanZhiView.open"
      : "GuanZhiView.open";
    st.title = GUANZHI_TITLE;
    setPart("dragDropUI",
      { text: GUANZHI_TITLE });
    eff("setParent");
    setPart("currentLabel",
      { text: GUANZHI_CURRENT_LABEL });
    setPart("costList", {});
    setPart("gCurList", {});
    setPart("gNextList", {});
    eff("itemRenderersSet");
    if (!other) {
      setPart("txt_get", {});
      setPart("btnUp", {});
      eff("txtGetTapListen");
      eff("btnUpTapListen");
      eff("subscribePost8_1_8_4_8_3");
      eff("subscribePostG_0_7");
      eff("subscribePostMoneyChange");
      // getPropsTxt(txt_get,932) 后覆写
      const route = params.routeRow
        ?? tables?.getItemRouteRow?.(932)
        ?? null;
      let visible = false;
      if (route) {
        visible = true;
        if (route.openParam
            && (params.sectionOpenDay ?? 0)
              < route.openParam.openDay)
          visible = false;
        else if (route.Route && route.itemstr)
          visible = true;
        else visible = false;
      }
      setPart("txt_get", { visible,
        text: "获取道具",
        textFlow: GUANZHI_TXT_GET_FLOW });
      pend("qYVIParseDetail");
    }
    doUpdateView();
    if (other) setPart("btnUp",
      { visible: false });
  } else if (event === "updateView") {
    st.branch = other
      ? "OtherPlayerGuanZhiView.updateView"
      : "GuanZhiView.updateView";
    doUpdateView();
  } else if (event === "updateCostList"
      && !other) {
    st.branch = "GuanZhiView.updateCostList";
    st.office = office;
    doUpdateCostList();
  } else if (event === "levelUp" && !other) {
    st.branch = "GuanZhiView.levelUp";
    st.office = office;
    if (nextRow) {
      if ((nextRow.circle > 0
            && (params.circle ?? 0)
              < nextRow.circle)
          || (params.level ?? 0)
            < nextRow.levellimit)
        eff("tips119等级或转生不足透出");
      else if (doOnGetProps())
        eff("send_26_67透出");
    }
  } else if (event === "onGetProps" && !other) {
    st.branch = "GuanZhiView.onGetProps";
    st.office = office;
    doOnGetProps();
  } else if (event === "close") {
    st.branch = other
      ? "OtherPlayerGuanZhiView.close"
      : "GuanZhiView.close";
    st.closed = true;
    eff("superCloseArgumentsArray");
    if (!other) {
      eff("onClose");
      eff("unbindTxtGet");
      eff("unbindBtnUp");
    }
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  st.redDots = st.parts.redPoint?.visible
    ? 1 : 0;
  return st;
}

export function guanzhiListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    const feed = (items, skinName) =>
      (items ?? []).map((d) => ({ data: d,
        skinName }));
    if (id === "gCurList")
      return feed(data?.curItems,
        "FourImagesAttrItemCurSkin");
    if (id === "gNextList")
      return feed(data?.nextItems,
        "FourImagesAttrItemNextSkin");
    if (id === "costList")
      return feed(data?.costs,
        "FourImagesCostItemSkin");
    return null;
  };
}

export function guanzhiSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v)
    : "none";
}

export function applyGuanzhiSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [], attrItems: 0,
    costItems: 0, redDots: data.redDots ?? 0,
    missingConf: data.missingConf ?? 0,
    balanceUnknown: data.balanceUnknown ?? 0,
    redUnknown: data.redUnknown ?? 0,
    unassigned: data.unassigned ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const childOf = (host, id) => host
    ? list.items.find((i) => i.id === id
        && (i.path.startsWith(`${host.path}@`)
          || i.path.startsWith(`${host.path}/`)))
      ?? null
    : null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image") {
      const resolved = resIndex
        ? resolveSource(resIndex, p.source) : null;
      item.image = { source: p.source, resolved,
        missing: resIndex
          ? p.source !== "" && !resolved : null,
        sourceEmpty: p.source === "" };
      item.source = p.source;
    }
    if (p.text != null && item.label)
      item.label = { ...item.label,
        text: p.text,
        ...(p.textColor
          ? { textColor: p.textColor } : {}) };
    if (id === "btnUp" && p.text != null
        && item.button)
      item.button = { ...item.button,
        label: p.text };
    if (p.visible != null) item.visible = p.visible;
    // 满级 x 右移 (curGzImage/gCurList)
    if (p.x != null && p.skinX != null
        && p.x !== p.skinX) {
      const delta = p.x
        - (item.runtimeData?.skinX ?? p.skinX);
      if (delta) {
        for (const it of list.items) {
          if (it === item
              || it.path.startsWith(`${item.path}/`)
              || it.path.startsWith(`${item.path}@`))
            it.rect = { ...it.rect,
              x: it.rect.x + delta };
        }
      }
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null,
      text: p.text ?? null,
      visible: item.visible,
      x: p.x ?? null, skinX: p.x ?? p.skinX,
      textColor: p.textColor ?? null,
      textFlow: p.textFlow ?? null,
      title: id === "dragDropUI"
        ? data.title : undefined,
      host: data.host, office: data.office,
      closed: data.closed };
  }
  // dragDropUI 标题落 ViewBgWin1 txt_name
  const frame = byId("dragDropUI");
  if (frame && data.title != null) {
    const txtName = childOf(frame, "txt_name");
    if (!txtName)
      stats.hostMissing.push("dragDropUI/txt_name");
    else if (txtName.label)
      txtName.label = { ...txtName.label,
        text: data.title };
  }
  // 展开项: 属性双列/消耗
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "guanzhiAttrCur"
        || d.kind === "guanzhiAttrNext") {
      stats.attrItems++;
      r.visible = true;
      const lab = childOf(r, d.kind
        === "guanzhiAttrCur"
        ? "txt_cur" : "txt_next");
      if (lab?.label)
        lab.label = { ...lab.label, text: d.text };
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, text: d.text };
    } else if (d.kind === "guanzhiCost") {
      stats.costItems++;
      r.visible = true;
      const lab = childOf(r, "txtCost");
      if (lab?.label)
        lab.label = { ...lab.label, text: d.text };
      const icon = childOf(r, "iconGoods");
      if (icon && d.iconSource != null) {
        const resolved = resIndex
          ? resolveSource(resIndex, d.iconSource)
          : null;
        icon.image = { source: d.iconSource,
          resolved,
          missing: resIndex
            ? d.iconSource !== "" && !resolved
            : null,
          sourceEmpty: d.iconSource === "" };
        icon.source = d.iconSource;
      }
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, id: d.id, count: d.count,
        have: d.have, haveKnown: d.haveKnown,
        enough: d.enough,
        missingConf: d.missingConf };
    }
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source
        ?? item.source;
      if (item.tag !== "Image" || !source)
        continue;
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
