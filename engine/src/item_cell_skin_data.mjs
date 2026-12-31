// common 物品格皮肤组
// (七皮肤) 1:1 界面赋值层
// (2026-12-31, 1:1 界面重写
// 第一百二十五步): 此前各窗
// 只引用皮肤名, 无独立赋值层。
// 皮肤与宿主核旧 main.min.js:
// - ItemBaseSkin 60x60
//   (itemBg quality_1/itemIcon
//   11000/compareImg quality_sheng
//   隐/itemCount "30"/effGrp/
//   imgNuBg yan_1 隐/bestEquip
//   quality_jipin 隐/starLabel
//   num_8_fnt 隐) 宿主两类:
//   ItemBase 与 SynthesisItemBase
//   同皮肤不同 dataChanged。
// - ItemBaseSkin2 60x60 (bg
//   Godturn_iconk 隐 top=-14/
//   equipBg 无 source 隐/icon
//   11000/count "10"/bestEquip/
//   starLabel) 无 JS 引用, EXML
//   宿主 GodEquipSkin 四格
//   app:ItemSlot skinName=
//   ItemBaseSkin2, 故按 ItemSlot
//   部件契约赋值 (bg/icon/count/
//   bestEquip/starLabel/equipBg
//   全对齐); bg 皮肤默认隐,
//   ItemSlot 从不赋 bg.visible,
//   赋 source 也仍隐照录。
// - ItemSelectBaseSkin 71x71
//   (app:ItemBase itemData
//   skinName=ItemBaseSkin +
//   isSelect apay_gou 默认显)
//   宿主 ItemSelectBase。
// - ItemSlotSkin 60x60 (bg
//   qh_icon_bg/equipBg equipd_1
//   隐/icon 空/count 空/txtName
//   "鞋子"隐/txtAdd 隐/effect
//   qh_icon_xz 隐/bestEquip/
//   starLabel) 宿主 ItemSlot
//   (skinName 由各 EXML 给)。
// - ItemSlotSkin2 80x84 (bg
//   quality_0/icon 空/sign
//   sz_chuandai 隐/count 隐/
//   txtName "蓝色欧罗巴"/effect
//   sz_xuanzhong 隐/无 id
//   RedDotControl 隐/redDot
//   common_hongdian 隐) 宿主
//   ItemSlot2 extends ItemSlot,
//   构造 skinName=ItemSlotSkin2。
// - ItemSlotSkin3 高121 无宽
//   (bg 空/frame quality_1/icon
//   11000/无 id 空图/txtName
//   "物品名称") 无 JS 引用, EXML
//   宿主 GetPropsViewSkin
//   app:ItemSlot skinName=
//   ItemSlotSkin3, 只走
//   setGetProps; 若走 setItem
//   bestEquip 缺失先抛错照录。
// - ImageBaseSkin 40x40 (image
//   buff_1/typeImg buff_zz1/
//   cdLab "60"/rect fillAlpha
//   0.4) 宿主 ImageBase, EXML
//   MainBottom/PhoneMain 的
//   buffList itemRendererSkinName
//   与 saviorBuff。
// 宿主核旧 (赋值照录):
// - ItemBase.dataChanged: 先
//   bestEquip/starLabel/imgNuBg
//   隐 + removeEff (compareImg
//   不碰残留)。data 真:
//   TradeLineData/userItem 分支
//   starLabel.visible=wStar>0,
//   text="+"+wStar (隐也赋),
//   _itemID=wItemId, topLine
//   非空非 undefined 才显
//   bestEquip; StdItems[wItemId]
//   缺失则 bg/icon/count 全残留;
//   有则 itemBg=quality_+
//   showQuality, itemIcon=icon,
//   itemCount=btCount>1?
//   overLength:"", imgNuBg=
//   iseffect?yan_+iseffect:""
//   且 visible=!!iseffect,
//   itemEff 真建/复用 itemMc
//   无条件 playFileEff eff_zb+
//   itemEff。普通 data 先
//   _itemID=data.id (赋值在
//   条件里), type==0 同上但
//   count 字段且 itemMc
//   isPlaying 才不重播; type!=0
//   sztgR(type) 不传 id (悬停
//   才传 id), 有则 bg=quality_0/
//   icon=info[1]/count 同上,
//   imgNuBg 已隐不赋 source。
//   data 假: bg=quality_0/icon=
//   ""/count=""+removeEff,
//   _itemID/star text 残留。
//   setVis 同步 icon/count
//   visible; setVisCompareImg
//   只 compareImg。悬停 tips
//   只透出不复刻。
// - SynthesisItemBase.
//   dataChanged: 先 itemCount.
//   visible=false (赋 text 也
//   永不显, 怪癖) + imgNuBg
//   隐 + itemBg=quality_0;
//   data 真 type==0: StdItems
//   有则 bg/icon/count=count>1?
//   count 原值 (不 overLength)
//   :"", imgNuBg 同 ItemBase;
//   缺失全残留 (bg 已 quality_0)。
//   type!=0: NumericalIcon[type]
//   有则只 icon=icon, count
//   text 残留。data 假: 只 bg
//   quality_0, icon/count 残留。
//   bestEquip/starLabel/compare
//   从不碰。
// - ItemSelectBase.dataChanged:
//   data 真才 itemData.data=
//   data.item (嵌套 ItemBase
//   再走其 dataChanged) +
//   isSelect.visible=false;
//   data 假全残留 (isSelect
//   默认显)。setSelect(t):
//   isSelect.visible=
//   itemIndex==t (宽松等)。
// - ItemSlot.partAdded: icon
//   挂悬停/双击 (透出), count/
//   txtAdd/txtName/effect/frame
//   存在才隐 (Skin2 txtName
//   皮肤默认显也被隐, Skin3
//   frame/txtName 同)。children
//   Created: icon.source=""。
//   setItem(e,i,n,s,a,r,o,l):
//   默认 null/null/null/0/null/
//   null/null/"quality_0"; 先
//   resum() 再 bg.source=l,
//   _stdItems=a/_userItem=e/
//   id=o, bestEquip 隐后 topLine
//   显, e 真 starLabel 同
//   ItemBase 否则只隐 (text
//   残留); e&&wItemId 时
//   StdItems 缺失只 removeMc/
//   removeItemMc (icon/count
//   为 resum 的空), 有则 icon/
//   count.text=overLength
//   (btCount) (<=1 也赋, 但
//   visible 由 r 定), type
//   11/12/13/14 不覆盖 bg
//   quality (留 l), iseffect
//   ==1 才 wmeff MovieClip
//   (32,30) 否则 removeMc
//   (与 ItemBase yan_ 不同),
//   itemEff 真无条件播 eff_zb
//   否则 removeItemMc。尾段:
//   i 真 bg=quality_+i, n 真
//   icon=n, r>0 count.text=
//   overLength(r)+显 否则 count
//   隐 (btCount text 残留),
//   _type=s。equipBg 从不碰。
//   resum(t=0): _userItem=null,
//   bg=t==0?qh_icon_bg:"",
//   icon/count text 空,
//   bestEquip 隐, removeMc/
//   removeItemMc, starLabel 隐;
//   不清 _stdItems/id/_type/
//   txtName/txtAdd/effect/
//   equipBg/count.visible/
//   star text。setEquipBg(t):
//   equipBg 显+equipd_+t, 无
//   守卫 (Skin3 缺失抛错),
//   从不隐。setStengthenData
//   (拼写照录)(t,e,i,n,s=0):
//   txtAdd/txtName 显+text,
//   txtAdd="+"+n, bg=t, icon=e,
//   effect.visible=1==s; 无
//   守卫, Skin2 缺 txtAdd 先
//   抛错。setGetProps(e):
//   info=sztgR(e.type,e.id),
//   itemInfo 先存, info 假在
//   info[1] 抛错; icon=info[1]?
//   info[1]:"", frame=quality_0,
//   info[3]>=0 时色=GOODS_COLOR
//   [info[3]] 且 frame=quality_+
//   info[3] (默认色 14606562),
//   txtName textFlow=|C:色&T:
//   info[0]| 或空 text, txtName
//   显; frame.visible 从不赋
//   (partAdded 已隐, 赋 source
//   仍隐怪癖)。双击卸装/悬停
//   tips 只透出。
// - ItemSlot2.setData(e,i,n,s,
//   a,r,o,l=2): txtName 显,
//   sign.visible=1==r, id=e,
//   level=i, icon=n, _type=l,
//   txtName textFlow 色
//   15774976, effect=1==a,
//   state=r, i==0 count 隐+空
//   否则显+ i+"级"
//   (language_Common_1),
//   l!=1 才 redDot.visible=
//   isSatisfyItemAct(e)==1
//   (l==1 残留), callFunc=o;
//   bg 从不赋 (quality_0 残留)。
//   childrenCreated 先 super
//   (icon="") 再 redDot 隐+
//   TOUCH_TAP; onTouchAp:
//   effect 显 + callFunc(id,
//   level,state) 只透出。
//   onOver/onDoubleClick 空
//   覆盖 (父类悬停/卸装失效)。
// - ImageBase.dataChanged: 无
//   守卫, 先 rect 隐/cdLab 空/
//   image.filters=null, 再
//   image=buff_+data.icon
//   (data 假在此抛错, 前三项
//   已改), typeImg=iconshow
//   !=2?buff_zz1:buff_zz2 但
//   visible=iconshow<2 (zz2
//   永不可见怪癖), buffCD=
//   buffCDInfo[data.id]; 有 CD
//   且剩余>0: rect 显+高40,
//   typeImg 隐, iconshow!=4
//   灰滤镜, 定时器未挂才
//   updateRect+100ms 挂;
//   剩余<=0 或无 CD: 摘定时器
//   (cdLab/rect 不清, 靠
//   updateRect 收尾)。update
//   Rect: cdLab=floor(剩余/
//   1000), 剩余<=10000 才
//   rect.height=min(40,
//   40*剩余/10000) (>10s 高
//   残留), 剩余<=0 摘定时器+
//   rect 隐+cdLab 空+typeImg
//   visible=iconshow<2+滤镜清
//   (typeImg source 不重赋)。
// overLength 核旧: <1e5
// floor 拼串; >1e8 /1e8 截
// 一位小数+"亿"; 其余 /1e4
// 截一位+"万" (恰 1e5 走万,
//   恰 1e8 走万)。GOODS_COLOR=
// [15064527,2682369,26367,
// 16718530,16742144,15007744]。
// 未核清: sztgR 内部映射
// (info 数组由调用方注入)/
// isSatisfyItemAct 内部/
// buffCDInfo 来源/ItemBaseSkin2
// 与 ItemSlotSkin3 是否有
// EXML 外动态宿主。无第三方
// 上报/外链/支付在本组。
import { resolveSource }
  from "./exml.mjs";

export const ITEM_CELL_SKINS = {
  ItemBaseSkin: { width: 60,
    height: 60, host: "ItemBase",
    parts: {
      itemBg: { source: "quality_1" },
      itemIcon: { source: "11000" },
      compareImg: {
        source: "quality_sheng",
        visible: false },
      itemCount: { text: "30" },
      effGrp: {},
      imgNuBg: { source: "yan_1",
        visible: false },
      bestEquip: {
        source: "quality_jipin",
        visible: false },
      starLabel: { text: "",
        visible: false } } },
  ItemBaseSkin2: { width: 60,
    height: 60, host: "ItemSlot",
    parts: {
      bg: { source: "Godturn_iconk",
        visible: false },
      equipBg: { source: null,
        visible: false },
      icon: { source: "11000" },
      count: { text: "10" },
      bestEquip: {
        source: "quality_jipin",
        visible: false },
      starLabel: { text: "",
        visible: false } } },
  ItemSelectBaseSkin: { width: 71,
    height: 71, host: "ItemSelectBase",
    parts: {
      itemData: {},
      isSelect: { source: "apay_gou" } } },
  ItemSlotSkin: { width: 60,
    height: 60, host: "ItemSlot",
    parts: {
      bg: { source: "qh_icon_bg" },
      equipBg: { source: "equipd_1",
        visible: false },
      icon: { source: "" },
      count: { text: "" },
      txtName: { text: "鞋子",
        visible: false },
      txtAdd: { text: "",
        visible: false },
      effect: { source: "qh_icon_xz",
        visible: false },
      bestEquip: {
        source: "quality_jipin",
        visible: false },
      starLabel: { text: "",
        visible: false } } },
  ItemSlotSkin2: { width: 80,
    height: 84, host: "ItemSlot2",
    parts: {
      bg: { source: "quality_0" },
      icon: { source: "" },
      sign: { source: "sz_chuandai",
        visible: false },
      count: { text: "",
        visible: false },
      txtName: { text: "蓝色欧罗巴" },
      effect: { source: "sz_xuanzhong",
        visible: false },
      redDot: {
        source: "common_hongdian",
        visible: false } } },
  ItemSlotSkin3: { width: null,
    height: 121, host: "ItemSlot",
    parts: {
      bg: { source: "" },
      frame: { source: "quality_1" },
      icon: { source: "11000" },
      txtName: { text: "物品名称" } } },
  ImageBaseSkin: { width: 40,
    height: 40, host: "ImageBase",
    parts: {
      image: { source: "buff_1" },
      typeImg: { source: "buff_zz1" },
      cdLab: { text: "60" },
      rect: {} } },
};

export const ITEM_CELL_HOSTS = [
  "ItemBase", "SynthesisItemBase",
  "ItemSelectBase", "ItemSlot",
  "ItemSlot2", "ImageBase",
];

export const ITEM_CELL_GOODS_COLOR = [
  15064527, 2682369, 26367,
  16718530, 16742144, 15007744,
];

// CommonUtils.overLength 照录
export function itemCellOverLength(e) {
  if (1e5 > e) return Math.floor(e) + "";
  if (e > 1e8)
    return Math.floor(10 * (e / 1e8)) / 10
      + "亿";
  return Math.floor(10 * (e / 1e4)) / 10
    + "万";
}

const WANT = {
  ItemBaseSkin: ["itemBg", "itemIcon",
    "itemCount", "imgNuBg", "bestEquip",
    "starLabel"],
  ItemBaseSkin2: ["bg", "icon", "count",
    "bestEquip", "starLabel"],
  ItemSelectBaseSkin: ["itemData",
    "isSelect"],
  ItemSlotSkin: ["bg", "icon", "count",
    "bestEquip", "starLabel"],
  ItemSlotSkin2: ["bg", "icon", "sign",
    "count", "txtName", "effect",
    "redDot"],
  ItemSlotSkin3: ["icon", "frame",
    "txtName"],
  ImageBaseSkin: ["image", "typeImg",
    "cdLab", "rect"],
};

export function itemCellSkinData({
  skin = "ItemBaseSkin",
  host = null,
  event = null,
  data = undefined,
  dataKind = "plain",
  params = {},
  stdItem = undefined,
  moneyInfo = undefined,
  numericalIcon = undefined,
  satisfy = null,
  now = 0,
  buffCDEnd = null,
  hosts = {},
  prev = null,
} = {}) {
  const meta = ITEM_CELL_SKINS[skin]
    ?? ITEM_CELL_SKINS.ItemBaseSkin;
  const hostName = host ?? meta.host;
  const partIds = Object.keys(meta.parts);
  const hostHas = {};
  for (const id of partIds)
    hostHas[id] = hosts[id] ?? true;
  const st = prev ? structuredClone(prev)
    : {
      skinName: skin, host: hostName,
      parts: {}, assigned: [],
      branch: "empty", threw: false,
      throwStage: null, effects: [],
      pendingSegments: [],
      itemID: 0, type: null, id: null,
      level: null, state: null,
      userItem: null, stdItems: null,
      itemInfo: null, nested: null,
      itemIndex: 0, buffCD: null,
      grayFilter: false, timerOn: false,
      rectHeight: 40, nameColor: null,
      callFuncSet: false };
  if (!prev) {
    for (const [id, d] of Object.entries(
        meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        textFlow: null,
        visible: d.visible ?? true };
    // ItemSlot.partAdded +
    // childrenCreated 初始隐藏
    if (hostName === "ItemSlot"
        || hostName === "ItemSlot2") {
      for (const id of ["count", "txtAdd",
          "txtName", "effect", "frame"])
        if (st.parts[id])
          st.parts[id].visible = false;
      if (st.parts.icon)
        st.parts.icon.source = "";
      if (hostName === "ItemSlot2"
          && st.parts.redDot)
        st.parts.redDot.visible = false;
    }
  }
  st.skinName = skin;
  st.host = hostName;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id))
      st.assigned.push(id);
  };
  const fail = (stage) => {
    st.threw = true;
    st.throwStage = stage;
    st.branch = event ?? hostName;
  };
  // 部件访问: 缺失即抛错停
  const need = (id) => {
    if (!hostHas[id] || !st.parts[id]) {
      fail(id);
      return null;
    }
    return st.parts[id];
  };
  const set = (id, patch) => {
    const p = need(id);
    if (!p) return false;
    Object.assign(p, patch);
    mark(id);
    return true;
  };
  const eff = (s) => st.effects.push(s);
  const lookupStd = () => {
    if (stdItem === undefined) {
      pend("stdItemsLookup");
      return null;
    }
    return stdItem;
  };
  const lookupMoney = () => {
    if (moneyInfo === undefined) {
      pend("sztgR");
      return null;
    }
    return moneyInfo;
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (hostName === "ItemBase"
      && event === "dataChanged") {
    st.branch = "ItemBase.dataChanged";
    if (!set("bestEquip", { visible: false })
        || !set("starLabel",
          { visible: false })
        || !set("imgNuBg",
          { visible: false })) {
      // 已抛错
    } else {
      eff("removeEff");
      if (data) {
        if (dataKind === "userItem"
            || dataKind === "tradeLine") {
          if (set("starLabel", {
                visible: data.wStar > 0,
                text: "+" + data.wStar })) {
            st.itemID = data.wItemId;
            if ("" != data.topLine
                && undefined != data.topLine)
              set("bestEquip",
                { visible: true });
            const e = lookupStd();
            if (e && !st.threw) {
              set("itemBg", { source:
                "quality_" + e.showQuality });
              set("itemIcon",
                { source: e.icon + "" });
              set("itemCount", { text:
                data.btCount > 1
                  ? itemCellOverLength(
                      data.btCount) : "" });
              set("imgNuBg", {
                source: e.iseffect
                  ? "yan_" + e.iseffect : "",
                visible: e.iseffect
                  ? true : false });
              if (e.itemEff)
                eff("playFileEff:eff_zb"
                  + e.itemEff);
            }
          }
        } else {
          st.itemID = data.id;
          if (0 == data.type) {
            const e = lookupStd();
            if (e) {
              set("itemBg", { source:
                "quality_" + e.showQuality });
              set("itemIcon",
                { source: e.icon + "" });
              set("itemCount", { text:
                data.count > 1
                  ? itemCellOverLength(
                      data.count) : "" });
              set("imgNuBg", {
                source: e.iseffect
                  ? "yan_" + e.iseffect : "",
                visible: e.iseffect
                  ? true : false });
              if (e.itemEff)
                eff(params.itemMcPlaying
                  ? "itemMcPlayingSkip"
                  : "playFileEff:eff_zb"
                    + e.itemEff);
            }
          } else {
            const i = lookupMoney();
            if (i) {
              set("itemBg",
                { source: "quality_0" });
              set("itemIcon",
                { source: i[1] + "" });
              set("itemCount", { text:
                data.count > 1
                  ? itemCellOverLength(
                      data.count) : "" });
            }
          }
        }
      } else {
        set("itemBg", { source: "quality_0" });
        set("itemIcon", { source: "" });
        set("itemCount", { text: "" });
        eff("removeEff");
      }
    }
  } else if (hostName
        === "SynthesisItemBase"
      && event === "dataChanged") {
    st.branch = "SynthesisItemBase.dataChanged";
    if (set("itemCount", { visible: false })
        && set("imgNuBg", { visible: false })
        && set("itemBg",
          { source: "quality_0" })
        && data) {
      if (0 == data.type) {
        const e = lookupStd();
        if (e) {
          set("itemBg", { source:
            "quality_" + e.showQuality });
          set("itemIcon",
            { source: e.icon + "" });
          set("itemCount", { text:
            data.count > 1 ? data.count : "" });
          set("imgNuBg", {
            source: e.iseffect
              ? "yan_" + e.iseffect : "",
            visible: e.iseffect
              ? true : false });
        }
      } else {
        if (numericalIcon === undefined)
          pend("numericalIconLookup");
        else if (numericalIcon)
          set("itemIcon", { source:
            numericalIcon.icon + "" });
      }
    }
  } else if (hostName === "ItemSelectBase"
      && event === "dataChanged") {
    st.branch = "ItemSelectBase.dataChanged";
    if (data) {
      if (need("itemData")) {
        mark("itemData");
        st.nested = itemCellSkinData({
          skin: "ItemBaseSkin",
          host: "ItemBase",
          event: "dataChanged",
          data: data.item,
          dataKind: params.nestedKind
            ?? "plain",
          stdItem, moneyInfo,
          prev: st.nested });
        set("isSelect", { visible: false });
      }
    }
  } else if (hostName === "ItemSelectBase"
      && event === "setSelect") {
    st.branch = "ItemSelectBase.setSelect";
    if (params.itemIndex !== undefined)
      st.itemIndex = params.itemIndex;
    set("isSelect", {
      visible: st.itemIndex == params.t });
  } else if ((hostName === "ItemSlot"
        || hostName === "ItemSlot2")
      && event === "resum") {
    st.branch = "ItemSlot.resum";
    const t = params.t ?? 0;
    st.userItem = null;
    if (set("bg", { source:
          0 == t ? "qh_icon_bg" : "" })
        && set("icon", { source: "" })
        && set("count", { text: "" })
        && set("bestEquip",
          { visible: false })) {
      eff("removeMc");
      eff("removeItemMc");
      set("starLabel", { visible: false });
    }
  } else if ((hostName === "ItemSlot"
        || hostName === "ItemSlot2")
      && event === "setItem") {
    st.branch = "ItemSlot.setItem";
    const e = params.userItem ?? null;
    const i = params.quality ?? null;
    const n = params.icon ?? null;
    const s = params.type ?? 0;
    const a = params.stdItems ?? null;
    const r = params.count ?? null;
    const o = params.id ?? null;
    const l = params.bg ?? "quality_0";
    // resum() 内联 (顺序照旧)
    st.userItem = null;
    let ok = set("bg",
        { source: "qh_icon_bg" })
      && set("icon", { source: "" })
      && set("count", { text: "" })
      && set("bestEquip", { visible: false });
    if (ok) {
      eff("removeMc");
      eff("removeItemMc");
      ok = set("starLabel",
        { visible: false });
    }
    if (ok && set("bg", { source: l })) {
      st.stdItems = a;
      st.userItem = e;
      st.id = o;
      ok = set("bestEquip",
        { visible: false });
      if (ok && e && "" != e.topLine
          && undefined != e.topLine)
        ok = set("bestEquip",
          { visible: true });
      if (ok) {
        if (e)
          ok = set("starLabel", {
            visible: e.wStar > 0,
            text: "+" + e.wStar });
        else
          ok = set("starLabel",
            { visible: false });
      }
      if (ok) {
        if (e && e.wItemId) {
          const h = lookupStd();
          if (h) {
            set("icon",
              { source: h.icon + "" });
            set("count", { text:
              itemCellOverLength(e.btCount) });
            if (11 != h.type && 12 != h.type
                && 13 != h.type
                && 14 != h.type)
              set("bg", { source:
                "quality_" + h.showQuality });
            if (h.iseffect
                && 1 == h.iseffect)
              eff(params.mcExists
                ? "mcPlay" : "playFileEff:wmeff");
            else eff("removeMc");
            if (h.itemEff)
              eff("playFileEff:eff_zb"
                + h.itemEff);
            else eff("removeItemMc");
          } else {
            eff("removeMc");
            eff("removeItemMc");
          }
        } else {
          eff("removeMc");
          eff("removeItemMc");
        }
        if (!st.threw) {
          if (i)
            set("bg",
              { source: "quality_" + i });
          if (n)
            set("icon", { source: n + "" });
          if (r > 0)
            set("count", {
              text: itemCellOverLength(r),
              visible: true });
          else
            set("count", { visible: false });
          st.type = s;
        }
      }
    }
  } else if ((hostName === "ItemSlot"
        || hostName === "ItemSlot2")
      && event === "setEquipBg") {
    st.branch = "ItemSlot.setEquipBg";
    set("equipBg", { visible: true,
      source: "equipd_" + params.t });
  } else if ((hostName === "ItemSlot"
        || hostName === "ItemSlot2")
      && event === "setStengthenData") {
    st.branch = "ItemSlot.setStengthenData";
    if (set("txtAdd", { visible: true })
        && set("txtName", { visible: true })
        && set("txtName",
          { text: params.name })
        && set("txtAdd",
          { text: "+" + params.add })
        && set("bg", { source: params.bg })
        && set("icon",
          { source: params.icon }))
      set("effect", {
        visible: 1 == (params.sel ?? 0) });
  } else if ((hostName === "ItemSlot"
        || hostName === "ItemSlot2")
      && event === "setGetProps") {
    st.branch = "ItemSlot.setGetProps";
    const info = lookupMoney();
    st.itemInfo = { item: info,
      type: params.type, id: params.id };
    if (!info) fail("info[1]");
    else if (set("icon", { source:
          info[1] ? info[1] + "" : "" })
        && set("frame",
          { source: "quality_0" })) {
      let color = 14606562;
      if (info[3] >= 0) {
        color = ITEM_CELL_GOODS_COLOR[info[3]];
        set("frame",
          { source: "quality_" + info[3] });
      }
      st.nameColor = color;
      if (!st.threw) {
        if (info[0])
          set("txtName", { textFlow:
            "|C:" + color + "&T:"
              + info[0] + "|" });
        else
          set("txtName",
            { text: "", textFlow: null });
        set("txtName", { visible: true });
      }
    }
  } else if (hostName === "ItemSlot2"
      && event === "setData") {
    st.branch = "ItemSlot2.setData";
    const l = params.type ?? 2;
    if (set("txtName", { visible: true })
        && set("sign", {
          visible: 1 == params.state })) {
      st.id = params.id;
      st.level = params.level;
      if (set("icon",
            { source: params.icon + "" })) {
        st.type = l;
        st.nameColor = 15774976;
        set("txtName", { textFlow:
          "|C:15774976&T:" + params.name
            + "|" });
        set("effect", {
          visible: 1 == params.sel });
        st.state = params.state;
        if (0 == params.level)
          set("count",
            { visible: false, text: "" });
        else
          set("count", { visible: true,
            text: params.level + "级" });
        if (1 != l) {
          if (satisfy == null)
            pend("isSatisfyItemAct");
          set("redDot", { visible:
            1 == satisfy ? true : false });
        }
        st.callFuncSet = !!params.callFunc;
      }
    }
  } else if (hostName === "ItemSlot2"
      && event === "onTouchAp") {
    st.branch = "ItemSlot2.onTouchAp";
    if (set("effect", { visible: true })
        && st.callFuncSet)
      eff("callFunc:" + st.id + ","
        + st.level + "," + st.state);
  } else if (hostName === "ItemBase"
      && event === "setVis") {
    st.branch = "ItemBase.setVis";
    if (set("itemIcon",
          { visible: params.t }))
      set("itemCount",
        { visible: params.t });
  } else if (hostName === "ItemBase"
      && event === "setVisCompareImg") {
    st.branch = "ItemBase.setVisCompareImg";
    set("compareImg", { visible: params.t });
  } else if (hostName === "ImageBase"
      && event === "dataChanged") {
    st.branch = "ImageBase.dataChanged";
    if (set("rect", { visible: false })
        && set("cdLab", { text: "" })) {
      st.grayFilter = false;
      if (data == null) fail("data.icon");
      else if (set("image", { source:
            "buff_" + data.icon })
          && set("typeImg", { source:
            2 != data.iconshow
              ? "buff_zz1" : "buff_zz2",
            visible: data.iconshow < 2 })) {
        st.buffCD = buffCDEnd;
        if (buffCDEnd == null)
          pend("buffCDInfo");
        if (st.buffCD) {
          const remain = st.buffCD - now;
          if (remain > 0) {
            set("rect", { visible: true });
            st.rectHeight = 40;
            set("typeImg", { visible: false });
            if (4 != data.iconshow)
              st.grayFilter = true;
            if (!st.timerOn) {
              eff("updateRect+timer100");
              st.timerOn = true;
            } else eff("timerAlreadyOn");
          } else if (st.timerOn) {
            eff("removeTimer");
            st.timerOn = false;
          }
        } else if (st.timerOn) {
          eff("removeTimer");
          st.timerOn = false;
        }
      }
    }
  } else if (hostName === "ImageBase"
      && event === "updateRect") {
    st.branch = "ImageBase.updateRect";
    const remain = (st.buffCD ?? 0) - now;
    if (set("cdLab", { text:
          Math.floor(remain / 1e3) + "" })) {
      if (1e4 >= remain) {
        const h = 40 * (remain / 1e4);
        st.rectHeight = h > 40 ? 40 : h;
      }
      if (0 >= remain) {
        eff("removeTimer");
        st.timerOn = false;
        set("rect", { visible: false });
        set("cdLab", { text: "" });
        if (data)
          set("typeImg", {
            visible: data.iconshow < 2 });
        st.grayFilter = false;
      }
    }
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id))
    .length;
  st.redDots = st.parts.redDot?.visible
    ? 1 : 0;
  return st;
}

export function itemCellListItemsFor(data) {
  // 物品格本身无 List
  // (嵌套 itemData 走 apply)
  return () => null;
}

export function itemCellSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// parts 的 source/text/textFlow/
// visible 逐部件落, 嵌套
// itemData 按 id 前缀落子件。
export function applyItemCellSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    pendingSegments:
      data.pendingSegments ?? [],
  };
  const byId = (id) => list.items
    .find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  const applyParts = (parts, prefix) => {
    for (const [id, p] of Object.entries(
        parts)) {
      const item = prefix
        ? list.items.find((i) =>
            i.id === id
            && i.path.startsWith(prefix))
        : byId(id);
      if (!item) continue;
      if (p.source != null
          && item.tag === "Image") {
        const resolved = resIndex
          ? resolveSource(resIndex, p.source)
          : null;
        item.image = { source: p.source,
          resolved,
          missing: resIndex
            ? p.source !== "" && !resolved
            : null,
          sourceEmpty: p.source === "" };
        item.source = p.source;
      }
      if ((p.text != null || p.textFlow)
          && item.label)
        item.label = { ...item.label,
          text: p.textFlow ?? p.text };
      item.visible = p.visible;
      item.runtimeData = {
        ...(item.runtimeData ?? {}),
        source: p.source, text: p.text,
        textFlow: p.textFlow,
        visible: p.visible };
    }
  };
  applyParts(data.parts, null);
  if (data.nested) {
    const hostItem = byId("itemData");
    applyParts(data.nested.parts,
      hostItem ? hostItem.path : null);
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source
        ?? item.source;
      if (item.tag !== "Image"
          || !source) continue;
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
      (parent
        ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
