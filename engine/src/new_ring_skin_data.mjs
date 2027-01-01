// role/newRing 目录两皮肤 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百五十七步):
// NewRingSkin + NewRingTabItenSkin
// (web/role/newRing 目录全部皮肤, 本步收官;
// 本体神戒升级/激活面板, 强化协议此前
// strengthen.mjs 已接入, 无新协议)。
// 盘点: EXML 共 615, 类名未在现有 src/tools/
// slice/test/README 提及者本步前复算 197 (含
// allPlatformFuli 渠道 64 只登记不推进,
// 提及法高估剩余; 上一轮记 201 为 203-2
// 推算未复算, 与子串复算差 4), 本步后 193
// (role/newRing 2->0, 另 RingAttrItemSkin
// 头注顺带提及 -1、RingSkin 为 NewRingSkin
// 子串误提 -1, 提及法高估照录)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName/itemRendererSkinName 精确
// 引用, 不含自身 class):
// - NewRingSkin (384x556, 双宿主同皮, EXML
//   引用 0/JS skinName 2): bg_ring_png 底图,
//   strengthen_name 默认 t_ring x154y234.5,
//   bt_lv BitmapLabel 默认「5」x113y235.5,
//   itemList visible=false (itemRenderer
//   SkinName=RingAttrItemSkin, 宿主只赋空
//   itemArr 从不填充, 恒隐死列表), arrow
//   sx_jiantou, curAttr/nextAttr 默认空,
//   img_money source=13123 visible=false 与
//   txt_consume「消耗：       5000」
//   visible=false 从不赋值残留, txt_max
//   「强化已达最高等级」visible=false,
//   btn_strengthen Btn30Skin label「升 级」
//   x268y398, redDot, listCost
//   itemRendererSkinName=
//   FourImagesCostItemSkin, iconList TabBar
//   itemRendererSkinName=NewRingTabItenSkin
//   (Scroller 内), tabBar_Group/btn_prev/
//   btn_next/tabBar 整组 visible=false 从不
//   赋值 (旧一代页签残留), txt_get 默认空,
//   mcGroup 特效容器。
//   宿主一 app.NewRingView extends gIRYTi:
//   构造 mcName=""/playerJob=0/curSelect=0/
//   openId=0/ruleId=0/titleStr=
//   language_System66「神戒」; open(t):
//   t&&t.id 才 openId=t.id (id=0 忽略);
//   childrenCreated: txt_max 隐, iconList.
//   itemRenderer=NewRingTabItenView/listCost.
//   itemRenderer=FourImagesCostItem/itemList.
//   itemRenderer=RingAttrItemView, itemArr
//   new 后赋 itemList.dataProvider, ringEff
//   对象池 MovieClip 入 mcGroup, 玩家
//   propSet 存在才 playerJob=AP_JOB, 观察
//   post_StrengthenData/postResult/
//   post_StrengthenUpdate/post_8_1/8_4/8_3/
//   postMoneyChange/post_updateZsLevel,
//   GET_PROPS_STRENGTHEN_SPECIAL 事件,
//   sendStrengthenInit(Special)+
//   sendStrengthenInit(RingJob), iconList
//   change/btn_strengthen 点击绑定,
//   GetPropsView.getPropsTxt(txt_get,421),
//   init(), txt_get 点击绑定后 visible=
//   false, openId>0 ? setRuleId(openId) :
//   selectedIndex=0+updateBtnSelect(0)
//   (updateData 又把 txt_get 设回 true,
//   除满级)。init: RingTabConfig 逐行
//   isCheckOpen(showLimit) 真且 ringLimit
//   逐项 getRingInfo (对应 dic 内 pos 匹配
//   且 lv>=1) 全真才入列, 按 index 升序
//   sort 后赋 iconList.dataProvider。
//   setRuleId(id): 松比较 n.id==id 找下标,
//   找不到落 0, selectedIndex=e 后
//   updateBtnSelect(e): curSelect=e,
//   updateData(), 行 ruleid 真才 ruleId=
//   ruleid 否则 0, 发 ROLE_UPDATE_RULE/
//   RoleTabEnum.RING。onTabTouch 先
//   post_gaimItemView(8888) 再
//   updateBtnSelect(selectedIndex)。
//   updateData: txt_max/redDot 隐,
//   listCost/btn_strengthen/txt_get 显;
//   无选中行则只剩此默认态。btn label
//   1==type (松比较) 「升级」
//   (language_System84) 否则「激活」
//   (System83); dic 按 type 取 Special/
//   RingJob, 逐项 pos==id 松比较首中即
//   return: bt_lv 仅 type1 显, text=lv+"",
//   mcName=ringeff, strengthen_name.
//   source=ringname, 满级判 (2==type&&
//   1==lv || 1==type&&lv==
//   Object.keys(SpecialRingConfig[id]).
//   length-1) 定 txt_max 显隐与
//   listCost/btn/txt_get 反显隐, txt_max
//   文 type1「强化已达最高等级」
//   (Omission_txt115) 否则「已激活」
//   (System85), ringEff.playFileEff(
//   RES_DIR_EFF+ringeff,-1), setAttrList
//   (lv,pos,type), setCostList(lv,pos,type)。
//   未中 (未拥有): bt_lv type1 显 text=
//   "0", 名/特效同上, o=type1?0:1,
//   setAttrList(o,id,type)/setCostList
//   (o,id,type) (txt_max 保持隐, type2
//   未激活也不显, 与他宿主不同)。
//   setAttrList(lv,pos,type=1): curAttr/
//   nextAttr text 先清 "" (text 非
//   textFlow); type1 当前+下一级两串,
//   当前真才 curAttr.textFlow, 下一真
//   arrow 显+nextAttr.textFlow 否则
//   arrow 隐; type2 arrow 隐只当前。
//   getAttrStr(pos,lv,type,s): 行=type1?
//   SpecialRingConfig[pos][lv]:
//   RingBuyJobConfig[pos][lv][playerJob]
//   (表[pos] 缺失先抛错, 行缺失返 null);
//   type1 头「|C:0xE0AE75&T:等级：||C:
//   {h}&T:{lv}|\n」(Friend_Txt1=等级,
//   h 当前 s=1 为 0xcbc2b2/下一 s=2 为
//   0x28ee01), type2 无头; attr 逐条
//   getItemAttStrByType(attr,attrs,1,
//   false,true,"0xE0AE75",h) 非空拼行
//   (本层 titleAttrLine 近似+pending)。
//   setCostList(lv,pos,type=1): type1
//   下一行 SpecialRingConfig[pos][lv+1]
//   在: curCfg=行, isCheckOpen(LVlimit)
//   真才 redDot=isRedDot(cost) 否则隐,
//   listCost.dataProvider=cost; 不在:
//   listCost/redDot 隐 (curCfg 旧值不清)。
//   type2 行 RingBuyJobConfig[pos][lv]
//   [playerJob] 在: curCfg=行, 未拥有
//   (getRingInfo 假) 才 redDot=
//   isRedDot(cost) (已拥有保持 updateData
//   设的隐), dataProvider=cost; 不在
//   同隐。onTouchAp btn_strengthen:
//   sendStrengthenInfo(type1?Special:
//   RingJob, id) (无行不发)。
//   onRefreshStrengthen: init+
//   selectedIndex=curSelect+Uvxk(VIEW)+
//   updateData; updateItemChanage 同但
//   无 Uvxk。onGetProps: 行&&行 (双判
//   照录) &&curCfg.cost 才
//   getItemIDByCost, itemId==0 换
//   itemId2, GaimItemWin 未开且
//   itemId!=0 才 open。postResult:
//   payResultMC(1, 中心点)。$onClose:
//   super 后 post_gaimItemView(8888),
//   解 iconList/btn_strengthen/txt_get/
//   GET_PROPS 事件。
//   宿主二 app.OtherNewPlayerRingView
//   extends gIRYTi (他人神戒, 同皮):
//   构造同上但无 openId/open 方法;
//   childrenCreated: txt_max 隐, 渲染器
//   iconList=OtherNewPlayerRingTabView
//   其余同, ringEff 同, playerJob=
//   otherPlayerEquips.propSet.getAP_JOB()
//   无守卫 (缺失抛错, 后项不到达),
//   只绑 iconList change (btn_strengthen
//   从不绑定, onTouchAp 为死代码), init
//   (不 sort, for-in 序; 其余筛选同),
//   selectedIndex=0/curSelect=0/txt_get
//   隐, updateData(), setRuleId()。
//   updateData 差异照录: 默认
//   listCost/btn_strengthen/txt_get 全
//   隐; 中行满级判同但不反设三者显隐,
//   且从不调 setCostList (该方法在本
//   宿主为死代码, 定义与主宿主近同但
//   type1 分支无 LVlimit 检查); 未中:
//   txt_max 显隐=type2, 文 type2
//   「未激活」否则 "", bt_lv "0", 名/
//   特效同, 只 setAttrList(o,id,type)。
//   setAttrList 差异: getAttrStr 无 s
//   参, 无等级头, h=type1?0xcbc2b2:
//   0x28ee01 当前下一同色。
//   setRuleId() 无参读选中行, 发
//   OTHER_ROLE_UPDATE_RULE; onTabTouch
//   curSelect+updateData+setRuleId
//   (无 8888)。$onClose: super+解
//   iconList 而已。
// - NewRingTabItenSkin (无 width/height,
//   states=up,down, EXML 引用 1/JS
//   skinName 0): 选中底 icon_ring_
//   xuanzhong visible.up=false, iconDark
//   默认 btn_sj_1_d, iconLight 默认
//   btn_sj_1_u visible.up=false,
//   redPoint。两页签宿主均不设 skinName,
//   靠 NewRingSkin iconList 的
//   itemRendererSkinName 赋皮。
//   宿主一 app.NewRingTabItenView extends
//   BaseItemRender dataChanged: data 真
//   才 iconDark=tabImg+"_d"/iconLight=
//   tabImg+"_u" (tabImg 缺失拼
//   "undefined_d"), lv=getRingInfo(id)
//   (RingTabConfig[id] 定 dic, pos 松
//   比较逐项覆盖不 break, 末中胜, 表/
//   dic 缺失返 0); 1==type: 下一行
//   SpecialRingConfig[id][lv+1] 在且
//   isCheckOpen(LVlimit) 真才 redPoint=
//   isRedDot(cost) 否则隐 (表[id] 缺失
//   图标已赋后抛错); 否则行=
//   RingBuyJobConfig[id][1][1], 行在且
//   lv<1 才 redPoint=isRedDot(cost)
//   否则隐。data 假整段不执行残留。
//   宿主二 app.OtherNewPlayerRingTabView
//   dataChanged: data 真才 redPoint 隐
//   +双图标同上, 永不亮红点。
// 消耗项 FourImagesCostItem 同强化层:
// txtCost=overLengthChange(余额)+"/"+
// overLengthChange(count), iconGoods=
// type0 StdItems[id].icon 否则
// NumericalIcon[type].icon, 缺行
// missingConf 显形不赋图 (余额
// balanceFor 注入, 未知记 0)。
// 真实配置 (check 注入不入仓):
// RingTabConfig 6 行 (id1/4/5/6 type1,
// id2/3 type2, id3 ringLimit=[2],
// id4/5/6 showLimit 开服/转生),
// SpecialRingConfig id1 381 级 (0..380)
// /id4 56/id5 71/id6 51, 无 LVlimit
// 字段, RingBuyJobConfig id2/id3 各
// lv1 三职业。
// 未核清: getItemAttStrByType 本参数
// 组合与 titleAttrLine 差异、qYVI 分段
// 语法、isCheckOpen/isRedDot 内层、
// GetPropsView.getPropsTxt(421) 文案、
// RES_DIR_EFF 路径与特效帧、
// FourImagesCostItem hover、
// gIRYTi/vKruVZ/addChangeEvent 内层。
import { resolveSource } from "./exml.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";
import { titleAttrLine }
  from "./title_skin_data.mjs";
import { strengthenOverLength }
  from "./strengthen_skin_data.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

// 合成样本配置 (结构仿真实三表, 非真实数据)
export const NEW_RING_SAMPLE_CONFIG = {
  ringTabConfig: {
    1: { id: 1, type: 1, index: 1,
      tabImg: "btn_sj_1", ringname: "t_ring",
      ringeff: "icon_ring_1", ruleid: 62 },
    2: { id: 2, type: 2, index: 2,
      tabImg: "btn_sj_2", ringname: "t_ring3",
      ringeff: "icon_ring_3", ruleid: 81 },
  },
  specialRingConfig: {
    1: {
      0: { pos: 1, lv: 0, cost: [],
        attr: [{ type: 136, value: 0 }] },
      1: { pos: 1, lv: 1,
        cost: [{ type: 0, id: 421, count: 5 }],
        attr: [{ type: 136, value: 20 }] },
      2: { pos: 1, lv: 2,
        cost: [{ type: 0, id: 421, count: 5 }],
        attr: [{ type: 136, value: 40 }] },
    },
  },
  ringBuyJobConfig: {
    2: { 1: { 1: { pos: 2, lv: 1, job: 1,
      cost: [{ type: 0, id: 823, count: 1 }],
      attr: [{ type: 65, value: 1000 }] } } },
  },
};

export const NEW_RING_SKINS = {
  NewRingSkin: S(384, 556,
    "app.NewRingView", 0, 2, {
      strengthen_name: P("t_ring"),
      bt_lv: P(null, "5"),
      itemList: P(null, null, false),
      arrow: P("sx_jiantou"),
      curAttr: P(null, ""),
      nextAttr: P(null, ""),
      img_money: P("13123", null, false),
      txt_consume: P(null, "消耗：       5000", false),
      txt_max: P(null, "强化已达最高等级", false),
      btn_strengthen: P(null, "升 级"),
      redDot: P(),
      listCost: P(),
      iconList: P(),
      tabBar_Group: P(null, null, false),
      btn_prev: P(null, "", false),
      btn_next: P(null, "", false),
      tabBar: P(null, null, false),
      txt_get: P(null, ""),
      mcGroup: P(),
    }),
  NewRingTabItenSkin: S(null, null,
    "app.NewRingTabItenView", 1, 0, {
      iconDark: P("btn_sj_1_d"),
      iconLight: P("btn_sj_1_u"),
      redPoint: P(),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(NEW_RING_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function newRingSkinData({
  skin = "NewRingSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = NEW_RING_SKINS[skin]
    ?? NEW_RING_SKINS.NewRingSkin;
  const other = (host ?? meta.host)
    === "app.OtherNewPlayerRingView"
    || (host ?? meta.host)
      === "app.OtherNewPlayerRingTabView";
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    titleStr: "神戒",
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    closed: false,
    tabs: null, tabItems: null, costItems: null,
    listItems: null,
    selectedIndex: null, curSelect: 0,
    openId: 0, ruleId: 0, playerJob: 0,
    mcName: "", curCfg: null, curTab: null,
    itemView: null, missingConf: 0,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        state: null, textFlow: null };
  }
  st.skinName = skin;
  st.host = host ?? meta.host;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id)) st.assigned.push(id);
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
  const throwAt = (stage) => {
    st.threw = true;
    st.throwStage = stage;
  };

  const cfg = {
    ringTabConfig: params.ringTabConfig
      ?? NEW_RING_SAMPLE_CONFIG.ringTabConfig,
    specialRingConfig: params.specialRingConfig
      ?? NEW_RING_SAMPLE_CONFIG.specialRingConfig,
    ringBuyJobConfig: params.ringBuyJobConfig
      ?? NEW_RING_SAMPLE_CONFIG.ringBuyJobConfig,
  };
  const dic = {
    Special: params.strengthenDic?.Special ?? [],
    RingJob: params.strengthenDic?.RingJob ?? [],
  };
  const checkOpen = (limit) => {
    pend("isCheckOpenInner");
    if (typeof params.checkOpen === "function")
      return !!params.checkOpen(limit);
    if (params.checkOpen !== undefined)
      return !!params.checkOpen;
    return !limit;
  };
  const isRedDot = (cost) => {
    pend("isRedDotInner");
    if (typeof params.redDotCost === "function")
      return !!params.redDotCost(cost);
    return !!params.redDotCost;
  };
  // 主/他宿主 getRingInfo (布尔版)
  const ringOwned = (id) => {
    const n = cfg.ringTabConfig[id];
    if (n) {
      const r = 1 == n.type ? dic.Special : dic.RingJob;
      if (r) for (const o of Object.values(r))
        if (o.pos == id && o.lv >= 1) return true;
    }
    return false;
  };
  // 页签宿主 getRingInfo (lv 版, 末中胜)
  const ringLv = (id) => {
    let lv = 0;
    const n = cfg.ringTabConfig[id];
    if (n) {
      const r = 1 == n.type ? dic.Special : dic.RingJob;
      if (r) for (const o of Object.values(r))
        if (o.pos == id) lv = o.lv;
    }
    return lv;
  };
  const costItemFor = (cost) => {
    const haveKnown = typeof params.balanceFor
      === "function";
    const have = haveKnown
      ? params.balanceFor(cost.type, cost.id) ?? 0
      : 0;
    const icon = cost.type == 0
      ? params.stdItems?.[cost.id]?.icon
      : params.numericalIcons?.[cost.type]?.icon;
    if (icon == null) st.missingConf++;
    const enough = have >= cost.count;
    return {
      kind: "newRingCost",
      type: cost.type, id: cost.id,
      count: cost.count, have, haveKnown, enough,
      text: `${strengthenOverLength(have)}/`
        + `${strengthenOverLength(cost.count)}`,
      iconSource: icon == null ? null : `${icon}`,
      missingConf: icon == null,
    };
  };
  const tabItemFor = (tab) => {
    const view = {
      kind: "newRingTab", entry: tab,
      id: tab.id, type: tab.type,
      iconDark: `${tab.tabImg}_d`,
      iconLight: `${tab.tabImg}_u`,
      redVisible: false,
    };
    if (other) return view;
    const lv = ringLv(tab.id);
    view.lv = lv;
    if (1 == tab.type) {
      const row = cfg.specialRingConfig[tab.id]?.[lv + 1];
      if (cfg.specialRingConfig[tab.id] === undefined)
        view.throwStage = "dataChanged:SpecialRingConfig";
      view.redVisible = row && checkOpen(row.LVlimit)
        ? isRedDot(row.cost) : false;
    } else {
      const row = cfg.ringBuyJobConfig[tab.id]?.[1]?.[1];
      view.redVisible = row && lv < 1
        ? isRedDot(row.cost) : false;
    }
    return view;
  };
  const initTabs = () => {
    const rows = [];
    for (const s in cfg.ringTabConfig) {
      const row = cfg.ringTabConfig[s];
      let ok = true;
      if (checkOpen(row.showLimit)) {
        if (row.ringLimit)
          for (const a in row.ringLimit) {
            ok = ringOwned(row.ringLimit[a]);
            if (!ok) break;
          }
        if (ok) rows.push(row);
      }
    }
    if (!other)
      rows.sort((a, b) => a.index - b.index);
    st.tabs = rows;
    st.tabItems = rows.map(tabItemFor);
    st.listItems = st.tabItems;
    return setPart("iconList",
      { state: other
        ? "OtherNewPlayerRingTabView"
        : "NewRingTabItenView" });
  };
  const getAttrStr = (pos, lv, type, s) => {
    const table = 1 == type
      ? cfg.specialRingConfig[pos]
      : cfg.ringBuyJobConfig[pos]?.[lv];
    if (table === undefined) {
      throwAt("getAttrStr:configTable");
      return undefined;
    }
    const row = 1 == type ? table[lv]
      : table[st.playerJob];
    if (!row) return null;
    pend("getItemAttStrByTypeParams");
    pend("qYVIParseDetail");
    const h = other
      ? (1 == type ? "0xcbc2b2" : "0x28ee01")
      : (1 == type && 1 == s
        ? "0xcbc2b2" : "0x28ee01");
    let flow = !other && 1 == type
      ? `|C:0xE0AE75&T:等级：||C:${h}&T:${lv}|\n`
      : "";
    const attrs = [];
    for (const p in row.attr) attrs.push(row.attr[p]);
    for (const a of attrs) {
      const line = titleAttrLine(a, attrs);
      if (line?.text) flow += line.text + "\n";
    }
    return flow;
  };
  const setAttrList = (lv, pos, type = 1) => {
    if (!setPart("curAttr", { text: "", textFlow: null }))
      { throwAt("setAttrList:curAttr"); return false; }
    if (!setPart("nextAttr", { text: "", textFlow: null }))
      { throwAt("setAttrList:nextAttr"); return false; }
    if (1 == type) {
      const cur = other
        ? getAttrStr(pos, lv, 1)
        : getAttrStr(pos, lv, 1, 1);
      if (cur === undefined) return false;
      const next = other
        ? getAttrStr(pos, lv + 1, 1)
        : getAttrStr(pos, lv + 1, 1, 2);
      if (next === undefined) return false;
      if (cur) setPart("curAttr", {
        text: ruleRichSegments(cur).text,
        textFlow: cur });
      if (next) {
        setPart("arrow", { visible: true });
        setPart("nextAttr", {
          text: ruleRichSegments(next).text,
          textFlow: next });
      } else setPart("arrow", { visible: false });
    } else {
      setPart("arrow", { visible: false });
      const cur = other
        ? getAttrStr(pos, lv, type)
        : getAttrStr(pos, lv, type, 1);
      if (cur === undefined) return false;
      if (cur) setPart("curAttr", {
        text: ruleRichSegments(cur).text,
        textFlow: cur });
    }
    return true;
  };
  const setCostList = (lv, pos, type = 1) => {
    let row;
    if (1 == type) {
      if (cfg.specialRingConfig[pos] === undefined) {
        throwAt("setCostList:SpecialRingConfig");
        return false;
      }
      row = cfg.specialRingConfig[pos][lv + 1];
      if (row) {
        st.curCfg = row;
        const red = other
          ? isRedDot(row.cost)
          : checkOpen(row.LVlimit)
            ? isRedDot(row.cost) : false;
        setPart("redDot", { visible: red });
        st.costItems = (row.cost ?? []).map(costItemFor);
        setPart("listCost", { state: "dataProvider" });
      } else {
        setPart("listCost", { visible: false });
        setPart("redDot", { visible: false });
        st.costItems = [];
      }
    } else if (row = cfg.ringBuyJobConfig[pos]
        ?.[lv]?.[st.playerJob]) {
      st.curCfg = row;
      if (!ringOwned(pos))
        setPart("redDot",
          { visible: isRedDot(row.cost) });
      st.costItems = (row.cost ?? []).map(costItemFor);
      setPart("listCost", { state: "dataProvider" });
    } else {
      setPart("listCost", { visible: false });
      setPart("redDot", { visible: false });
      st.costItems = [];
    }
    return true;
  };
  const selectedTab = () => st.tabs
    ? st.tabs[st.selectedIndex] ?? null : null;
  const updateData = () => {
    setPart("txt_max", { visible: false });
    setPart("redDot", { visible: false });
    const show = !other;
    setPart("listCost", { visible: show });
    setPart("btn_strengthen", { visible: show });
    setPart("txt_get", { visible: show });
    const n = selectedTab();
    st.curTab = n;
    if (!n) return true;
    setPart("btn_strengthen",
      { text: 1 == n.type ? "升级" : "激活" });
    const rows = 1 == n.type ? dic.Special : dic.RingJob;
    const a = cfg.specialRingConfig[n.id];
    for (const r of Object.values(rows ?? {})) {
      if (r.pos != n.id) continue;
      setPart("bt_lv",
        { visible: 1 == n.type, text: `${r.lv}` });
      st.mcName = n.ringeff;
      setPart("strengthen_name", { source: n.ringname });
      const max = 2 == n.type && 1 == r.lv
        || 1 == n.type
          && r.lv == Object.keys(a).length - 1;
      setPart("txt_max", {
        visible: !!max,
        text: 1 == n.type
          ? "强化已达最高等级" : "已激活" });
      if (!other) {
        setPart("listCost", { visible: !max });
        setPart("btn_strengthen", { visible: !max });
        setPart("txt_get", { visible: !max });
      }
      pend("ringEffMovieClip");
      eff(`ringEff.playFileEff:${n.ringeff}透出`);
      if (!setAttrList(r.lv, r.pos, n.type))
        return false;
      if (!other) return setCostList(r.lv, r.pos, n.type);
      return true;
    }
    if (other) {
      setPart("txt_max", {
        visible: 2 == n.type,
        text: 2 == n.type ? "未激活" : "" });
    }
    setPart("bt_lv",
      { visible: 1 == n.type, text: "0" });
    st.mcName = n.ringeff;
    setPart("strengthen_name", { source: n.ringname });
    pend("ringEffMovieClip");
    eff(`ringEff.playFileEff:${n.ringeff}透出`);
    const o = 1 == n.type ? 0 : 1;
    if (!setAttrList(o, n.id, n.type)) return false;
    if (!other) return setCostList(o, n.id, n.type);
    return true;
  };
  const updateBtnSelect = (e) => {
    st.curSelect = e;
    st.selectedIndex = e;
    updateData();
    const row = selectedTab();
    if (row) {
      st.ruleId = row.ruleid ? row.ruleid : 0;
      eff("sendEvent:ROLE_UPDATE_RULE/RING透出");
    }
  };
  const setRuleIdMain = (id) => {
    let e = 0;
    const tabs = st.tabs ?? [];
    for (let i = 0; i < tabs.length; i++)
      if (tabs[i].id == id) { e = i; break; }
    st.selectedIndex = e;
    updateBtnSelect(e);
  };
  const setRuleIdOther = () => {
    const row = selectedTab();
    if (row) {
      st.ruleId = row.ruleid ? row.ruleid : 0;
      eff("sendEvent:OTHER_ROLE_UPDATE_RULE/RING透出");
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "open" && !other) {
    st.branch = "NewRingView.open";
    const t = params.openArg;
    if (t && t.id) st.openId = t.id;
  } else if (event === "childrenCreated"
      && skin === "NewRingSkin") {
    st.branch = other
      ? "OtherNewPlayerRingView.childrenCreated"
      : "NewRingView.childrenCreated";
    st.playerJob = params.playerJob ?? st.playerJob;
    if (params.openId !== undefined)
      st.openId = params.openId;
    setPart("txt_max", { visible: false });
    setPart("listCost",
      { state: "FourImagesCostItem" });
    setPart("itemList",
      { state: "RingAttrItemView", visible: false });
    st.costItems = st.costItems ?? [];
    setPart("mcGroup", { state: "ringEff" });
    pend("ringEffMovieClip");
    if (other && params.noOtherPlayer) {
      throwAt("childrenCreated:otherPlayerEquips");
    } else {
      if (!other) {
        eff("observe:StrengthenData/Result/Update"
          + "/8_1/8_4/8_3/Money/ZsLevel透出");
        eff("sendStrengthenInit:Special透出");
        eff("sendStrengthenInit:RingJob透出");
        eff("bind:iconList/btn_strengthen透出");
        pend("getPropsTxt421");
        setPart("txt_get", { state: "getPropsTxt:421" });
      } else {
        eff("bind:iconList透出");
      }
      if (!initTabs()) {
        throwAt("childrenCreated:iconList");
      } else if (other) {
        st.selectedIndex = 0;
        st.curSelect = 0;
        setPart("txt_get", { visible: false });
        updateData();
        setRuleIdOther();
      } else {
        eff("bind:txt_get透出");
        setPart("txt_get", { visible: false });
        if (st.openId > 0) setRuleIdMain(st.openId);
        else {
          st.selectedIndex = 0;
          updateBtnSelect(0);
        }
      }
    }
  } else if (event === "init") {
    st.branch = other
      ? "OtherNewPlayerRingView.init"
      : "NewRingView.init";
    initTabs();
  } else if (event === "updateData") {
    st.branch = other
      ? "OtherNewPlayerRingView.updateData"
      : "NewRingView.updateData";
    if (params.selectedIndex !== undefined)
      st.selectedIndex = params.selectedIndex;
    if (!st.tabs) initTabs();
    updateData();
  } else if (event === "onTabTouch") {
    st.branch = other
      ? "OtherNewPlayerRingView.onTabTouch"
      : "NewRingView.onTabTouch";
    const idx = params.selectedIndex ?? 0;
    if (!st.tabs) initTabs();
    if (other) {
      st.curSelect = idx;
      st.selectedIndex = idx;
      updateData();
      setRuleIdOther();
    } else {
      eff("post_gaimItemView:8888透出");
      updateBtnSelect(idx);
    }
  } else if (event === "setRuleId") {
    st.branch = other
      ? "OtherNewPlayerRingView.setRuleId"
      : "NewRingView.setRuleId";
    if (!st.tabs) initTabs();
    if (other) setRuleIdOther();
    else setRuleIdMain(params.id);
  } else if (event === "onTouchAp") {
    st.branch = other
      ? "OtherNewPlayerRingView.onTouchAp(死,未绑定)"
      : "NewRingView.onTouchAp";
    if (!st.tabs) initTabs();
    const row = selectedTab();
    if (row)
      eff(`sendStrengthenInfo:${1 == row.type
        ? "Special" : "RingJob"}/${row.id}透出`);
  } else if (event === "onRefreshStrengthen"
      || event === "updateItemChanage") {
    st.branch = `NewRingView.${event}`;
    initTabs();
    st.selectedIndex = st.curSelect;
    if (event === "onRefreshStrengthen")
      eff("Uvxk:VIEW透出");
    updateData();
  } else if (event === "onGetProps") {
    st.branch = "NewRingView.onGetProps";
    if (!st.tabs) initTabs();
    const row = selectedTab();
    if (row && row && st.curCfg && st.curCfg.cost) {
      pend("getItemIDByCostInner");
      let itemId = params.costItemId ?? 0;
      if (0 == itemId) itemId = params.costItemId2 ?? 0;
      if (!params.gaimItemOpen && 0 != itemId)
        eff(`open:GaimItemWin/${itemId}透出`);
    }
  } else if (event === "postResult") {
    st.branch = "NewRingView.postResult";
    eff("payResultMC:1透出");
  } else if (event === "$onClose") {
    st.branch = other
      ? "OtherNewPlayerRingView.$onClose"
      : "NewRingView.$onClose";
    eff("super.$onClose透出");
    if (!other) {
      eff("post_gaimItemView:8888透出");
      eff("unbind:iconList/btn_strengthen"
        + "/txt_get/GET_PROPS透出");
    } else {
      eff("unbind:iconList透出");
    }
    st.closed = true;
  } else if (event === "dataChanged") {
    st.branch = other
      ? "OtherNewPlayerRingTabView.dataChanged"
      : "NewRingTabItenView.dataChanged";
    const data = params.data === undefined
      ? cfg.ringTabConfig[1] : params.data;
    if (data) {
      const view = tabItemFor(data);
      st.itemView = view;
      if (!setPart("iconDark",
          { source: view.iconDark })) {
        throwAt("dataChanged:iconDark");
      } else if (!setPart("iconLight",
          { source: view.iconLight })) {
        throwAt("dataChanged:iconLight");
      } else if (view.throwStage) {
        throwAt(view.throwStage);
      } else {
        setPart("redPoint",
          { visible: view.redVisible });
      }
    } else {
      st.itemView = null;
    }
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  st.redDots = st.tabItems
    ? st.tabItems.filter((v) => v.redVisible).length
    : 0;
  return st;
}

export function newRingListItemsFor(data) {
  return (info) => {
    if (info.tag === "TabBar"
        && info.attrs?.id === "iconList")
      return (data?.tabItems ?? []).map((view) => ({
        skinName: "NewRingTabItenSkin",
        data: view,
      }));
    if (info.tag !== "List") return null;
    if (info.attrs?.id === "listCost")
      return (data?.costItems ?? []).map((view) => ({
        skinName: "FourImagesCostItemSkin",
        data: view,
      }));
    if (info.attrs?.id === "itemList") return [];
    return null;
  };
}

export function newRingSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyNewRingSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [], tabItems: 0, costItems: 0,
    unassigned: data.unassigned ?? 0,
    missingConf: data.missingConf ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  const childOf = (hostItem, id) => hostItem
    ? list.items.find(
      (i) => i.id === id
        && (i.path.startsWith(`${hostItem.path}@`)
          || i.path.startsWith(`${hostItem.path}/`)))
      ?? null
    : null;
  const setImage = (item, source) => {
    if (!item || source == null) return;
    const resolved = resIndex
      ? resolveSource(resIndex, source) : null;
    item.image = { source, resolved,
      missing: resIndex
        ? source !== "" && !resolved : null,
      sourceEmpty: source === "" };
    item.source = source;
  };
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text, ...extra };
    item.runtimeData = {
      ...(item.runtimeData ?? {}), text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
  };

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "newRingTab") {
      stats.tabItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        id: d.id, type: d.type, lv: d.lv ?? null,
        redVisible: d.redVisible };
      setImage(childOf(r, "iconDark"), d.iconDark);
      setImage(childOf(r, "iconLight"), d.iconLight);
      setVisible(childOf(r, "redPoint"), d.redVisible);
    } else if (d.kind === "newRingCost") {
      stats.costItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, id: d.id, count: d.count,
        have: d.have, enough: d.enough,
        missingConf: d.missingConf };
      setLabel(childOf(r, "txtCost"), d.text);
      if (d.iconSource != null)
        setImage(childOf(r, "iconGoods"), d.iconSource);
    }
  }
  if (data.itemView
      && data.skinName === "NewRingTabItenSkin") {
    stats.tabItems++;
    setImage(byId("iconDark"), data.itemView.iconDark);
    setImage(byId("iconLight"), data.itemView.iconLight);
    setVisible(byId("redPoint"),
      data.itemView.redVisible);
  }

  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image"
        && !(data.skinName === "NewRingTabItenSkin"
          && data.itemView))
      setImage(item, p.source);
    if (p.text != null && item.label)
      item.label = { ...item.label, text: p.text };
    if (id === "btn_strengthen" && p.text != null)
      setLabel(childOf(item, "labelDisplay"), p.text);
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      textFlow: p.textFlow ?? null,
      visible: item.visible, state: p.state ?? null,
      branch: data.branch, host: data.host,
      closed: data.closed,
      tabCount: data.tabItems?.length ?? null,
      costCount: data.costItems?.length ?? null };
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source ?? item.source;
      if (item.tag !== "Image" || !source) continue;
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
        const hostPath = p.slice(0, at);
        if (byPath.has(hostPath)) return hostPath;
        p = hostPath;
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
