// role/wordFormula 目录四皮肤
// 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百六十九步):
// WordFormulaViewSkin +
// WordFormulaItemViewSkin +
// WordFormulaLevelUpWinSkin +
// WordFormulaShowInfoViewSkin
// (web/role/wordFormula 字诀面板+字诀格+
// 升阶窗+悬停提示; 游戏本体 role 系统,
// 非外部渠道; 强化协议 sys29 此前已接入,
// StrengthenType.WordFormu=5, 无新协议;
// 不连服务器, send_29_1/send_29_2 只透出
// effect 不真发)。入口核旧:
// RoleTabEnum.WORDFORMULA=22, 自己/他人
// RoleView 两处 panelDataObj 均挂
// app.WordFormulaView, openData.roleType
// 分别 myRolePanel=1/otherPlayerPanel=2;
// 标题 language_System108「字诀」,
// ruleId=110 (RoleBasePanel 内层 pending)。
// 四字诀名 language_WordFormula_names=
// [天字诀,下字诀,无字诀,双字诀]。
// 盘点: EXML 共 615, 类名未提及者本步前
// 190 (含 allPlatformFuli 等外部渠道约
// 91 只登记不推进, 提及法高估剩余),
// 本步四皮肤此前均未提及, 本步后 186。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML 精确引用, 不含自身 class 与
// skin-index.json):
// - WordFormulaViewSkin (384x447, EXML
//   引用 0/JS skinName 1): bg bg_zijue_png/
//   itemView1-4 (app:WordFormulaItemView
//   skinName=WordFormulaItemViewSkin,
//   100x100 四角)/goBtn「前往提升」内联
//   btn_apay 皮/redPoint 隐。宿主
//   app.WordFormulaView extends
//   RoleBasePanel: ctor ruleId=110/
//   titleStr=字诀/skinName 本皮。initUI:
//   itemView1-4.pos=1-4, VoZqXH+EeFPm
//   双绑 mouseMove (两绑法内层 pending,
//   疑 MOUSE_OVER/OUT), updateData()——
//   initUI 时 _roleType 是否已赋值取决于
//   RoleBasePanel 时序 (pending), 未赋值
//   时 setData(undefined) 落默认 0 支,
//   四格 level 全 0 残留。initMyRoleView:
//   观察 post_StrengthenData/
//   post_StrengthenUpdate->updateData、
//   postMoneyChange/post_8_1/post_8_4/
//   post_8_3->updateRedPoint (每次调用都
//   HFTK, 去重 pending), vKruVZ 绑
//   goBtn->onClick, sendStrengthenInit
//   (WordFormu) 即 send_29_1 writeByte(5)
//   只透出, updateRedPoint()。
//   initOtherPlayerView: 只 goBtn 隐
//   (不观察、不发包、redPoint 不刷新
//   残留皮肤隐)。updateData: 逐格
//   itemView.setData(this._roleType)
//   (格缺失守卫 e&&)。updateRedPoint:
//   redPoint.visible=
//   WordFormulaManager.getViewRed()。
//   mouseMove: MOUSE_OUT 关提示, 其余
//   LJzNt(target, TIPS_WordFormula,
//   {pos:item.pos, type:item.level},
//   格中心) 只透出 (type 实为等级,
//   命名错位)。onClick: goBtn->
//   open(WordFormulaLevelUpWin) 只透出。
//   $onClose: super 后逐格 fEHj 同一
//   mouseMove 两次 (与双绑对应), 再
//   fEHj goBtn (他人面板未绑亦解)。
// - WordFormulaItemViewSkin (100x100,
//   EXML 引用 1/JS skinName 0): icon
//   zj_1_1 居中/lbTitle 空文 0xe0ae75
//   y=100 (格高 100, 标题在格外下沿)。
//   宿主 app.WordFormulaItemView extends
//   BaseView: ctor 无 skinName (靠父皮
//   EXML 赋皮), childrenCreated->init()
//   空函数。setData(e=0): e==1 取自己
//   getLevelByPos(pos), e==2 取他人
//   getOtherLevelByPos(pos), 其余 level=0;
//   this.level=i; n=getConfigByPosLevel
//   (pos,i), n 真才 lbTitle=
//   names[pos-1]+n.endname、textColor=
//   GOODS_COLOR[n.colorid-1]、icon.source
//   ="zj_"+n.colorid+"_"+pos; n 假 (配置
//   缺行) 三件全残留旧值。setSeleted(t)
//   (旧拼写): this.seletectd.visible=t
//   ——皮肤无 seletectd 节点且全旧代码
//   无调用方 (仅定义), 死代码, 真调必抛,
//   本层显形 threw 不静默。
// - WordFormulaLevelUpWinSkin (912x646,
//   EXML 引用 0/JS skinName 1):
//   dragDropUI ViewBgWin1Skin/pageGroup
//   内 tabList (TradeLineTabSkin 竖排
//   gap-2)/redPoint1-4 (皮肤坐标斜排,
//   靠 VerticalLayout gap37 排布)/
//   effGrp/curLV 静态「当前等级:9」/
//   nextLv 静态「下一等级:10」/
//   gCurList+gNextList (FourImagesAttr
//   ItemCur/NextSkin)/costLab「所需
//   材料：」visible=false/costList
//   (FourImagesCostItemSkin)/btnUp
//   「立即升星」Btn9Skin/txt_get 空/
//   curOrder BitmapLabel 静态「二十阶」
//   fourImage_fnt/lbMax 静态「青龙之魂
//   已达满阶」(四象文案残留)/lbMax0
//   「已满阶」隐。宿主
//   app.WordFormulaLevelUpWin extends
//   gIRYTi (窗基类 pending), ctor
//   skinName+OPENVIEW_CENTER, 注册
//   mAYZL.reg(e, CtcxUT)。initUI:
//   tabList ITEM_TAP->onChange,
//   tabList.itemRenderer=TradeLineTabView
//   (与皮肤 itemRendererSkinName 双路),
//   costList.itemRenderer=
//   WordFormulaCostItem (皮
//   FourImagesCostItemSkin),
//   gCurList/gNextList.itemRenderer=
//   WordFormulaAttrItemCur/NextView (皮
//   FourImagesAttrItemCur/NextSkin),
//   costArr=new ArrayCollection。open:
//   dragDropUI.setParent/setTitle(字诀),
//   redPoint1-4 先全隐, 观察
//   post_StrengthenData/Update->
//   updateData、postWordFormuResult->
//   postFourResult (命名沿用四象)、
//   post_8_1/8_4/8_3+postMoneyChange->
//   updateRedPoint, txt_get TOUCH_TAP->
//   onGetProps, CompEvent.
//   GET_PROPS_STRENGTHEN_WORD_FORMULA->
//   onGetProps (StrengthenMgr case6
//   WordFormu 实发 GET_PROPS_STRENGTHEN_
//   SPECIAL 复制粘贴错位, 此监听靠
//   该路永不触发; 且 case5 重复第二支
//   不可达), tabList.dataProvider=
//   四字诀名 {name} 数组,
//   selectedIndex=0, vKruVZ 绑
//   btnUp->levelUp, updateList(),
//   updateRedPoint()。postFourResult(e):
//   e 真且 4==e 才 payResultMC(0)
//   成功特效, e 真非 4 无-op, e 假
//   payResultMC(1)——postWordFormuResult
//   无参触发时 e=undefined 落失败特效
//   (成功亦播失败? 触发方
//   StrengthenMgr 29/2 result 分支
//   pending, 本层照录)。updateRedPoint:
//   逐 pos1-4 先 redPoint.visible=true,
//   满级隐, 否则下一级配置 cost 逐项
//   MPDpiB(type,id)<count 任一不足隐
//   并 break, 配置/cost 缺失隐; 末尾
//   cfgCur 真才 costArr.replaceAll
//   (cfgCur.cost) (材料数随货币变化
//   刷新, costList.dataProvider 不重设
//   靠 ArrayCollection 通知)。
//   updateData: 只 updateList() (红点
//   靠 post_8_x/money 另刷)。levelUp:
//   cfgCur 真才 getItemIDByCost(cost),
//   itemId>0 转 onGetProps(null,e) 并
//   return false 不发包; 否则 (含
//   cfgCur 假) sendStrengthenInfo
//   (WordFormu, selectedIndex+1) 即
//   send_29_2 writeByte(5)+writeByte(pos)
//   只透出。onGetProps(e,i=null):
//   cfgCur 假无-op; i 缺省
//   getItemIDByCost, itemId==0 时
//   itemId=itemId2, itemId>0 且
//   GaimItemWin 未开才 open(GaimItemWin,
//   i, 本窗坐标/尺寸, hashCode) 只透出。
//   updateList: e=selectedIndex+1,
//   i=getLevelByPos(e), n=配置(e,i),
//   Mc 特效 (ObjectPool MovieClip,
//   scale1, effGrp) playFileEff
//   effzijue_<colorid>_<e> 循环——n 缺失
//   读 n.colorid 抛且抛在 curLV 等赋值
//   前; curOrder=getCStr(i)+「级」
//   (language_Chine_Number_i 查表,
//   缺失空串), curLV=「当前等级：」+i,
//   nextLv=「下一等级：」+(i+1),
//   gCurList/gNextList.dataProvider=
//   getAttrib(e,i)/(e,i+1) 字符串数组,
//   nextLv.visible=下一级属性非空,
//   setAttribData(e)。setAttribData(e):
//   cfgCur=null, i=getLevelByPos(e),
//   i>0 且 i==max 时满阶支: costList/
//   txt_get/btnUp 隐, lbMax0/lbMax 显,
//   lbMax=names[e-1]+「已达满阶」,
//   textColor=GOODS_COLOR[配置(e,i)
//   .colorid-1] 后 return——配置缺失
//   读 s.colorid 抛 (显隐已改);
//   i==0 即使 max==0 也不走满阶支。
//   非满阶: costList/btnUp 显,
//   lbMax/lbMax0 隐 (txt_get.visible
//   不恢复——满阶后切回未满页签
//   txt_get 恒隐残留), a=配置(e,i+1),
//   cfgCur=a, costArr.source=a.cost
//   (a 缺失读 a.cost 抛), GetPropsView.
//   getPropsTxt(txt_get, a.cost[0].id)
//   (cost 空数组读 [0].id 抛),
//   costList.dataProvider=costArr。
//   costLab 全程无人赋值, 恒隐死件。
//   onChange: selectedIndex=itemIndex
//   后 updateList (无夹取)。
//   close: super+$onClose,
//   post_gaimItemView(hashCode),
//   fEHj btnUp, tabList 解 ITEM_TAP,
//   Mc destroy 置空 (txt_get/CompEvent
//   监听不解, 靠基类 pending)。
// - WordFormulaShowInfoViewSkin (248x
//   无高, EXML 引用 0/JS skinName 1):
//   bg_sixiang_3 九切片/lbTitle 空/
//   「[当前属性]」静态/gCurList
//   (FourImagesAttrItemCurSkin)/
//   gNextList visible=false 无
//   itemRendererSkinName/txtLimit
//   静态「需要四象神兽都达到5星0阶
//   才能升阶」隐/txtAttrib 静态占位
//   文隐/effGrp/curOrder 静态「二十阶」
//   scale0.7。宿主
//   app.WordFormulaShowInfoView extends
//   TipsBase: updateStr(i,n):
//   gCurList/gNextList.itemRenderer=
//   AttrItemCur/NextView (gNextList
//   只设渲染器, 永不喂数据且恒隐),
//   txtLimit 隐, setData(i.pos,i.type)
//   (type 实等级), super.onResizeUI
//   (内层 pending)。setData(e,i=0):
//   e 假无-op 全残留; pos=e,
//   n=配置(e,i) 缺失 return (mc/标题
//   全残留); mc 特效 scale0.5
//   effzijue_<colorid>_<e>,
//   curOrder=getCStr(i)+「级」,
//   txtAttrib.textFlow=qYVI(CrmPU
//   ["language_WordFormula_Tips"+pos])
//   ——Tips1-4 语言键不存在恒
//   undefined, 且 txtAttrib 皮肤恒隐
//   无人显, 双死; gCurList 数据=
//   getAttrib(pos,i); i>0:
//   lbTitle=names[pos-1]+n.endname+
//   GOODS_COLOR[n.colorid-1], 下一级
//   r 有 limit 才: txtLimit 先隐,
//   limit.length==4 才 txtLimit.text=
//   replace(「需要天下无双都达到%s
//   才能升阶」, 配置(pos,limit[0].lv)
//   .endname)——visible 始终 false,
//   文案写了也看不见 (真实配置无
//   limit 行, 此支永不走); i==0:
//   lbTitle=names[pos-1] (无 endname)
//   +颜色。close: mc destroy 置空
//   (不调 super)。
// Manager 核旧: getLevelByPos 读
// StrengthenMgr.strengthenDic[5] 找
// pos 行 lv, 无行 0; getOtherLevelByPos
// 读 otherPlayerEquips.strengthenDic[5];
// getLevelMaxByPos 扫 WordFormulaConfig
// [pos] 最大 lv 并缓存 levelsMaxHash
// (配置缺失缓存 0 后不再重扫);
// getConfigByPosLevel=Config[pos][lv]
// (任一缺失 undefined); getAttrib
// (pos,lv,flag): 配置/attr 缺失 [],
// 逐 attr 行 getItemAttStrByType
// (行, attr表, 1, flag) 非空才收
// (内层 pending, 本层 params 注入
// 字符串, 缺省占位显形); getViewRed:
// 逐 pos 未满且下一级 cost
// ZAJw.isRedDot(cost) 真即 true
// (isRedDot 内层 pending, 本层按
// owned>=count 全满足近似并标注)。
// WordFormulaData 静态类 (getAttrib
// 另一实现读 a[e][i] 无守卫、
// convertItemIcon type0 查 StdItems
// 其余查 NumericalIcon[type] 错位)
// 全旧代码无调用方, 死代码只登记。
// 真实配置 (check 注入不入仓):
// WordFormulaConfig 4 部位 x 51 行
// lv0-50, endname「N级」, colorid
// 1-5, attr 3-5 行, cost lv0 空、
// lv>=1 单件 type0 (四部位各一材料
// id), 全表无 limit 行。
// 未核清: RoleBasePanel/gIRYTi/TipsBase
// 基类时序与 $onClose、VoZqXH/EeFPm/
// vKruVZ/fEHj 绑法、HFTK 观察去重、
// getItemAttStrByType/qYVI/isRedDot/
// MPDpiB/getItemIDByCost/getPropsTxt
// 内层、MovieClip 特效与 payResultMC、
// TradeLineTabView/AttrItem/CostItem
// 项渲染、29/2 result 触发语义、
// RedDotControl 内层。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null,
    extra = {}) =>
  ({ source, text, visible, ...extra });

export const WORD_FORMULA_NAMES =
  ["天字诀", "下字诀", "无字诀", "双字诀"];
export const WORD_FORMULA_GOODS_COLOR =
  [15064527, 2682369, 26367, 16718530,
    16742144, 15007744];

// language_Chine_Number_0..99 查表
// (旧表 100 项, 此处按同值生成)
const CHINE_ONES = ["零", "一", "二", "三", "四",
  "五", "六", "七", "八", "九"];
export function wordFormulaCStr(n) {
  if (!Number.isInteger(n) || n < 0 || n > 99)
    return "";
  if (n < 10) return CHINE_ONES[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return (tens > 1 ? CHINE_ONES[tens] : "")
    + "十" + (ones ? CHINE_ONES[ones] : "");
}

// 合成样本 (结构仿 WordFormulaConfig 行,
// 非真实数据; 真实配置 check 时注入)。
// 每部位 lv0-2 (max=2), colorid=lv+1。
const sampleRows = (pos) => ({
  0: { pos, lv: 0, endname: "0级", colorid: 1,
    attr: [{ type: 76, value: 0 }], cost: [] },
  1: { pos, lv: 1, endname: "1级", colorid: 2,
    attr: [{ type: 76, value: 10 }],
    cost: [{ id: 9000 + pos, type: 0, count: 1 }] },
  2: { pos, lv: 2, endname: "2级", colorid: 3,
    attr: [{ type: 76, value: 25 }],
    cost: [{ id: 9000 + pos, type: 0, count: 3 }] },
});
export const WORD_FORMULA_SAMPLE_DATA = {
  config: { 1: sampleRows(1), 2: sampleRows(2),
    3: sampleRows(3), 4: sampleRows(4) },
  levels: { 1: 1, 2: 0, 3: 2, 4: 1 },
  otherLevels: { 1: 2, 2: 1, 3: 0, 4: 0 },
  owned: { "0:9001": 5, "0:9002": 0,
    "0:9003": 9, "0:9004": 1 },
  attrib: {
    "1:0": ["合成属性甲+0"], "1:1": ["合成属性甲+10"],
    "1:2": ["合成属性甲+25"], "1:3": [],
    "2:0": ["合成属性乙+0"], "2:1": ["合成属性乙+10"],
    "2:2": ["合成属性乙+25"], "2:3": [],
    "3:0": ["合成属性丙+0"], "3:1": ["合成属性丙+10"],
    "3:2": ["合成属性丙+25"], "3:3": [],
    "4:0": ["合成属性丁+0"], "4:1": ["合成属性丁+10"],
    "4:2": ["合成属性丁+25"], "4:3": [],
  },
};

export const WORD_FORMULA_SKINS = {
  WordFormulaViewSkin: S(384, 447,
    "app.WordFormulaView", 0, 1, {
      bg: P("bg_zijue_png"),
      itemView1: P(), itemView2: P(),
      itemView3: P(), itemView4: P(),
      goBtn: P(null, null, null,
        { label: "前往提升", enabled: true }),
      redPoint: P(null, null, false),
    }),
  WordFormulaItemViewSkin: S(100, 100,
    "app.WordFormulaItemView", 1, 0, {
      icon: P("zj_1_1"),
      lbTitle: P(null, "", null,
        { textColor: 0xe0ae75 }),
    }),
  WordFormulaLevelUpWinSkin: S(912, 646,
    "app.WordFormulaLevelUpWin", 0, 1, {
      dragDropUI: P(),
      tabList: P(),
      redPoint1: P(null, null, true),
      redPoint2: P(null, null, true),
      redPoint3: P(null, null, true),
      redPoint4: P(null, null, true),
      effGrp: P(),
      curLV: P(null, "当前等级:9"),
      nextLv: P(null, "下一等级:10"),
      gCurList: P(),
      gNextList: P(),
      costLab: P(null, "所需材料：", false),
      costList: P(),
      btnUp: P(null, null, null,
        { label: "立即升星", enabled: true }),
      txt_get: P(null, ""),
      curOrder: P(null, "二十阶"),
      lbMax: P(null, "青龙之魂已达满阶"),
      lbMax0: P(null, "已满阶", false),
    }),
  WordFormulaShowInfoViewSkin: S(248, null,
    "app.WordFormulaShowInfoView", 0, 1, {
      lbTitle: P(null, "", null,
        { textColor: 0xe0ae75 }),
      gCurList: P(),
      gNextList: P(null, null, false),
      txtLimit: P(null,
        "需要四象神兽都达到5星0阶才能升阶", false),
      txtAttrib: P(null,
        "都是你个都是你个都是你个都是你个\n"
        + "都是你个都是你个", false),
      effGrp: P(),
      curOrder: P(null, "二十阶"),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(WORD_FORMULA_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function wordFormulaSkinData({
  skin = "WordFormulaViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = WORD_FORMULA_SKINS[skin]
    ?? WORD_FORMULA_SKINS.WordFormulaViewSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    title: null,
    // View 状态
    roleType: null,
    itemViews: [1, 2, 3, 4].map((pos) => ({
      pos: null, level: null,
      lbTitle: null, lbTitleColor: null,
      iconSource: "zj_1_1" })),
    viewRed: null,
    // Item 状态
    pos: null, level: null,
    // LevelUpWin 状态
    selectedIndex: null,
    cfgCur: null, costData: null,
    tabData: null,
    curAttrib: null, nextAttrib: null,
    effFile: null, mcAlive: false,
    // ShowInfo 状态
    showPos: null, showLevel: null,
    configCounts: null,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        label: d.label ?? null,
        enabled: d.enabled ?? null,
        textColor: d.textColor ?? null,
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

  // 配置/等级/拥有数注入, 缺省合成样本;
  // 显式 null 表示查无
  const config = params.config !== undefined
    ? params.config
    : WORD_FORMULA_SAMPLE_DATA.config;
  const levels = params.levels !== undefined
    ? params.levels
    : WORD_FORMULA_SAMPLE_DATA.levels;
  const otherLevels = params.otherLevels !== undefined
    ? params.otherLevels
    : WORD_FORMULA_SAMPLE_DATA.otherLevels;
  const owned = params.owned !== undefined
    ? params.owned
    : WORD_FORMULA_SAMPLE_DATA.owned;
  if (config && !st.configCounts) {
    st.configCounts = Object.fromEntries(
      Object.entries(config).map(([pos, rows]) => [
        pos, rows ? Object.keys(rows).length : null]));
  }
  const configOf = (pos, lv) =>
    config?.[pos]?.[lv] ?? null;
  const levelOf = (pos) => levels?.[pos] ?? 0;
  const otherLevelOf = (pos) =>
    otherLevels?.[pos] ?? 0;
  const maxOf = (pos) => {
    let m = 0;
    const rows = config?.[pos];
    if (rows)
      for (const s in rows)
        if (rows[s].lv > m) m = rows[s].lv;
    return m;
  };
  const ownedOf = (type, id) => {
    pend("MPDpiBInner");
    return owned?.[`${type}:${id}`] ?? 0;
  };
  const attribOf = (pos, lv) => {
    const row = configOf(pos, lv);
    if (!row || row.attr == null) return [];
    pend("getItemAttStrByTypeInner");
    const injected = params.attrib
      ?? WORD_FORMULA_SAMPLE_DATA.attrib;
    const hit = injected?.[`${pos}:${lv}`];
    if (hit) return [...hit];
    return row.attr
      .map((a) => `attr${a.type}:${a.value}`);
  };
  const costEnough = (cost) => {
    pend("isRedDotInner");
    if (!cost) return false;
    return cost.every(
      (c) => ownedOf(c.type, c.id) >= c.count);
  };
  const viewRed = () => {
    for (let pos = 1; pos < 5; pos++) {
      const lv = levelOf(pos);
      if (lv === maxOf(pos)) continue;
      const next = configOf(pos, lv + 1);
      if (next && costEnough(next.cost))
        return true;
    }
    return false;
  };

  // ItemView.setData(e=0) 本体, 返回
  // {level, lbTitle, lbTitleColor, iconSource}
  // 或 null 表示配置缺失全残留
  const itemSetData = (pos, roleType) => {
    let i = 0;
    if (roleType === 1) i = levelOf(pos);
    else if (roleType === 2) i = otherLevelOf(pos);
    const n = configOf(pos, i);
    if (!n) return { level: i, assigned: false };
    return {
      level: i, assigned: true,
      lbTitle: WORD_FORMULA_NAMES[pos - 1]
        + n.endname,
      lbTitleColor:
        WORD_FORMULA_GOODS_COLOR[n.colorid - 1],
      iconSource: `zj_${n.colorid}_${pos}`,
    };
  };

  const viewUpdateData = () => {
    for (let pos = 1; pos < 5; pos++) {
      const cell = st.itemViews[pos - 1];
      if (!cell) continue;
      const r = itemSetData(pos, st.roleType);
      cell.level = r.level;
      if (r.assigned) {
        cell.lbTitle = r.lbTitle;
        cell.lbTitleColor = r.lbTitleColor;
        cell.iconSource = r.iconSource;
      }
      mark(`itemView${pos}`);
    }
  };
  const viewUpdateRedPoint = () => {
    st.viewRed = viewRed();
    setPart("redPoint", { visible: st.viewRed });
  };

  const winUpdateRedPoint = () => {
    for (let pos = 1; pos < 5; pos++) {
      let visible = true;
      const lv = levelOf(pos);
      if (lv === maxOf(pos)) visible = false;
      else {
        const next = configOf(pos, lv + 1);
        if (next && next.cost) {
          for (const c of next.cost) {
            if (ownedOf(c.type, c.id) < c.count) {
              visible = false;
              break;
            }
          }
        } else visible = false;
      }
      setPart(`redPoint${pos}`, { visible });
    }
    if (st.cfgCur) {
      st.costData = st.cfgCur.cost ?? null;
      mark("costList");
      eff("costArr.replaceAll:cfgCur.cost");
    }
  };

  const winSetAttribData = (pos) => {
    st.cfgCur = null;
    const i = levelOf(pos);
    if (i > 0 && i === maxOf(pos)) {
      setPart("costList", { visible: false });
      setPart("txt_get", { visible: false });
      setPart("btnUp", { visible: false });
      setPart("lbMax0", { visible: true });
      setPart("lbMax", { visible: true });
      const s = configOf(pos, i);
      setPart("lbMax", {
        text: WORD_FORMULA_NAMES[pos - 1]
          + "已达满阶" });
      if (!s) {
        throwAt("setAttribData:s.colorid");
        return false;
      }
      setPart("lbMax", { textColor:
        WORD_FORMULA_GOODS_COLOR[s.colorid - 1] });
      return true;
    }
    setPart("costList", { visible: true });
    setPart("btnUp", { visible: true });
    setPart("lbMax", { visible: false });
    setPart("lbMax0", { visible: false });
    // txt_get.visible 不恢复 (满阶切回恒隐)
    const a = configOf(pos, i + 1);
    st.cfgCur = a;
    if (!a) {
      throwAt("setAttribData:a.cost");
      return false;
    }
    st.costData = a.cost ?? null;
    mark("costList");
    if (!a.cost?.[0]) {
      throwAt("setAttribData:a.cost[0].id");
      return false;
    }
    pend("getPropsTxtInner");
    eff(`getPropsTxt:txt_get:${a.cost[0].id}透出`);
    mark("txt_get");
    eff("costList.dataProvider:costArr");
    return true;
  };

  const winUpdateList = () => {
    const pos = (st.selectedIndex ?? 0) + 1;
    const i = levelOf(pos);
    const n = configOf(pos, i);
    if (!st.mcAlive) {
      st.mcAlive = true;
      eff("mc:pop:scale1:effGrp");
      mark("effGrp");
    }
    if (!n) {
      throwAt("updateList:n.colorid");
      return false;
    }
    st.effFile = `effzijue_${n.colorid}_${pos}`;
    eff(`mc.playFileEff:${st.effFile}:-1透出`);
    pend("movieClipEffInner");
    setPart("curOrder",
      { text: wordFormulaCStr(i) + "级" });
    setPart("curLV", { text: "当前等级：" + i });
    setPart("nextLv",
      { text: "下一等级：" + (i + 1) });
    st.curAttrib = attribOf(pos, i);
    st.nextAttrib = attribOf(pos, i + 1);
    mark("gCurList");
    mark("gNextList");
    eff("gCurList.dataProvider:attrib");
    eff("gNextList.dataProvider:attrib");
    setPart("nextLv",
      { visible: st.nextAttrib.length > 0 });
    return winSetAttribData(pos);
  };

  const winOnGetProps = (item) => {
    if (!st.cfgCur) return;
    pend("getItemIDByCostInner");
    let i = item ?? params.costItem
      ?? { itemId: 0, itemId2: 0 };
    i = { ...i };
    if (i.itemId === 0) i.itemId = i.itemId2;
    if (i.itemId > 0) {
      if (params.gaimItemOpen) {
        eff("GaimItemWin已开不重开");
      } else {
        eff(`open:GaimItemWin:${i.itemId}透出`);
        pend("gaimItemWinInner");
      }
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (skin === "WordFormulaItemViewSkin") {
    if (event === "setData") {
      st.branch = "WordFormulaItemView.setData";
      const pos = params.pos ?? st.pos ?? 1;
      st.pos = pos;
      const r = itemSetData(pos,
        params.roleType ?? 0);
      st.level = r.level;
      if (r.assigned) {
        setPart("lbTitle", { text: r.lbTitle,
          textColor: r.lbTitleColor });
        setPart("icon", { source: r.iconSource });
      }
    } else if (event === "setSeleted") {
      st.branch = "WordFormulaItemView.setSeleted";
      // 皮肤无 seletectd 节点, 死代码真调抛
      throwAt("setSeleted:seletectd.visible");
    } else if (event === "init") {
      st.branch = "WordFormulaItemView.init";
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "WordFormulaLevelUpWinSkin") {
    if (event === "initUI") {
      st.branch = "WordFormulaLevelUpWin.initUI";
      eff("bind:tabList:ITEM_TAP:onChange");
      eff("tabList.itemRenderer:TradeLineTabView");
      eff("costList.itemRenderer:WordFormulaCostItem");
      eff("gCurList.itemRenderer:"
        + "WordFormulaAttrItemCurView");
      eff("gNextList.itemRenderer:"
        + "WordFormulaAttrItemNextView");
      mark("tabList");
      mark("costList");
      mark("gCurList");
      mark("gNextList");
      pend("tabItemRenderInner");
      pend("costItemRenderInner");
      pend("attrItemRenderInner");
    } else if (event === "open") {
      st.branch = "WordFormulaLevelUpWin.open";
      st.title = "字诀";
      eff("dragDropUI.setParent");
      eff("dragDropUI.setTitle:字诀");
      mark("dragDropUI");
      for (let pos = 1; pos < 5; pos++)
        setPart(`redPoint${pos}`, { visible: false });
      eff("observe:post_StrengthenData->updateData");
      eff("observe:post_StrengthenUpdate->updateData");
      eff("observe:postWordFormuResult"
        + "->postFourResult");
      eff("observe:post_8_1->updateRedPoint");
      eff("observe:post_8_4->updateRedPoint");
      eff("observe:post_8_3->updateRedPoint");
      eff("observe:postMoneyChange->updateRedPoint");
      pend("observeDedupInner");
      eff("bind:txt_get:TOUCH_TAP:onGetProps");
      mark("txt_get");
      eff("observe:GET_PROPS_STRENGTHEN_"
        + "WORD_FORMULA->onGetProps");
      st.tabData = WORD_FORMULA_NAMES
        .map((name) => ({ name }));
      mark("tabList");
      eff("tabList.dataProvider:四字诀名");
      st.selectedIndex = 0;
      eff("bind:btnUp:levelUp");
      mark("btnUp");
      if (winUpdateList()) winUpdateRedPoint();
    } else if (event === "updateList") {
      st.branch = "WordFormulaLevelUpWin.updateList";
      if (params.selectedIndex !== undefined)
        st.selectedIndex = params.selectedIndex;
      winUpdateList();
    } else if (event === "updateData") {
      st.branch = "WordFormulaLevelUpWin.updateData";
      if (params.selectedIndex !== undefined)
        st.selectedIndex = params.selectedIndex;
      winUpdateList();
    } else if (event === "updateRedPoint") {
      st.branch =
        "WordFormulaLevelUpWin.updateRedPoint";
      winUpdateRedPoint();
    } else if (event === "onChange") {
      st.branch = "WordFormulaLevelUpWin.onChange";
      st.selectedIndex = params.itemIndex;
      winUpdateList();
    } else if (event === "levelUp") {
      st.branch = "WordFormulaLevelUpWin.levelUp";
      if (params.selectedIndex !== undefined)
        st.selectedIndex = params.selectedIndex;
      if (params.cfgCur !== undefined)
        st.cfgCur = params.cfgCur;
      let blocked = false;
      if (st.cfgCur) {
        pend("getItemIDByCostInner");
        const item = params.costItem
          ?? { itemId: 0, itemId2: 0 };
        if (item.itemId > 0) {
          winOnGetProps(item);
          blocked = true;
          eff("levelUp:return:false");
        }
      }
      if (!blocked)
        eff("send_29_2:WordFormu(5):"
          + `${(st.selectedIndex ?? 0) + 1}`
          + "透出(writeByte+writeByte)");
    } else if (event === "onGetProps") {
      st.branch = "WordFormulaLevelUpWin.onGetProps";
      if (params.cfgCur !== undefined)
        st.cfgCur = params.cfgCur;
      winOnGetProps(params.item ?? null);
    } else if (event === "postFourResult") {
      st.branch =
        "WordFormulaLevelUpWin.postFourResult";
      const e = params.result;
      if (e) {
        if (e === 4)
          eff("payResultMC:0透出");
        // e 真非 4 无-op
      } else {
        eff("payResultMC:1透出");
      }
      pend("payResultMCInner");
      pend("postWordFormuResultTriggerInner");
    } else if (event === "close") {
      st.branch = "WordFormulaLevelUpWin.close";
      eff("super.close");
      eff("$onClose");
      eff("post_gaimItemView:hashCode透出");
      eff("unbind:btnUp:levelUp");
      eff("unbind:tabList:ITEM_TAP:onChange");
      if (st.mcAlive) {
        eff("mc.destroy");
        st.mcAlive = false;
      }
      pend("winBaseCloseInner");
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "WordFormulaShowInfoViewSkin") {
    if (event === "updateStr" || event === "setData") {
      st.branch = event === "updateStr"
        ? "WordFormulaShowInfoView.updateStr"
        : "WordFormulaShowInfoView.setData";
      if (event === "updateStr") {
        eff("gCurList.itemRenderer:"
          + "WordFormulaAttrItemCurView");
        eff("gNextList.itemRenderer:"
          + "WordFormulaAttrItemNextView");
        mark("gCurList");
        mark("gNextList");
        setPart("txtLimit", { visible: false });
      }
      const pos = params.pos;
      const lv = params.level ?? 0;
      if (pos) {
        st.showPos = pos;
        st.showLevel = lv;
        const n = configOf(pos, lv);
        if (!n) {
          eff("setData:配置缺失return残留");
        } else {
          if (!st.mcAlive) {
            st.mcAlive = true;
            eff("mc:pop:scale0.5:effGrp");
            mark("effGrp");
          }
          st.effFile = `effzijue_${n.colorid}_${pos}`;
          eff(`mc.playFileEff:${st.effFile}:-1透出`);
          pend("movieClipEffInner");
          setPart("curOrder",
            { text: wordFormulaCStr(lv) + "级" });
          pend("qYVITextFlowInner");
          setPart("txtAttrib",
            { textFlow: undefined });
          eff("txtAttrib.textFlow:qYVI(undefined)"
            + "语言键缺失恒隐");
          st.curAttrib = attribOf(pos, lv);
          mark("gCurList");
          eff("gCurList.dataProvider:attrib");
          if (lv > 0) {
            setPart("lbTitle", {
              text: WORD_FORMULA_NAMES[pos - 1]
                + n.endname,
              textColor: WORD_FORMULA_GOODS_COLOR[
                n.colorid - 1] });
            const r = configOf(pos, lv + 1);
            if (r && r.limit) {
              setPart("txtLimit", { visible: false });
              if (r.limit.length === 4) {
                const o = configOf(pos,
                  r.limit[0].lv);
                if (!o) {
                  throwAt("setData:o.endname");
                } else {
                  setPart("txtLimit", {
                    text: "需要天下无双都达到"
                      + o.endname + "才能升阶",
                    visible: false });
                }
              }
            } else {
              setPart("txtLimit", { visible: false });
            }
          } else {
            setPart("lbTitle", {
              text: WORD_FORMULA_NAMES[pos - 1],
              textColor: WORD_FORMULA_GOODS_COLOR[
                n.colorid - 1] });
          }
        }
      }
      if (event === "updateStr") {
        eff("super.onResizeUI透出");
        pend("tipsBaseResizeInner");
      }
    } else if (event === "close") {
      st.branch = "WordFormulaShowInfoView.close";
      if (st.mcAlive) {
        eff("mc.destroy");
        st.mcAlive = false;
      }
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (event === "initUI") {
    st.branch = "WordFormulaView.initUI";
    if (params.roleType !== undefined)
      st.roleType = params.roleType;
    for (let pos = 1; pos < 5; pos++) {
      st.itemViews[pos - 1].pos = pos;
      eff(`bind:itemView${pos}:mouseMove双绑`);
      mark(`itemView${pos}`);
    }
    pend("mouseBindInner");
    pend("roleBasePanelInner");
    viewUpdateData();
  } else if (event === "initMyRoleView") {
    st.branch = "WordFormulaView.initMyRoleView";
    st.roleType = 1;
    eff("observe:post_StrengthenData->updateData");
    eff("observe:post_StrengthenUpdate->updateData");
    eff("observe:postMoneyChange->updateRedPoint");
    eff("observe:post_8_1->updateRedPoint");
    eff("observe:post_8_4->updateRedPoint");
    eff("observe:post_8_3->updateRedPoint");
    pend("observeDedupInner");
    eff("bind:goBtn:onClick");
    mark("goBtn");
    eff("send_29_1:WordFormu(5)透出(writeByte)");
    viewUpdateRedPoint();
  } else if (event === "initOtherPlayerView") {
    st.branch = "WordFormulaView.initOtherPlayerView";
    st.roleType = 2;
    setPart("goBtn", { visible: false });
  } else if (event === "updateData") {
    st.branch = "WordFormulaView.updateData";
    if (params.roleType !== undefined)
      st.roleType = params.roleType;
    viewUpdateData();
  } else if (event === "updateRedPoint") {
    st.branch = "WordFormulaView.updateRedPoint";
    viewUpdateRedPoint();
  } else if (event === "mouseMove") {
    st.branch = "WordFormulaView.mouseMove";
    if (params.mouseOut) {
      eff("closeTips透出");
    } else {
      const pos = params.pos;
      const cell = st.itemViews[pos - 1];
      eff(`tips:TIPS_WordFormula:pos${pos}`
        + `:type${cell?.level}透出`);
      pend("tipsShowInner");
    }
  } else if (event === "onClick") {
    st.branch = "WordFormulaView.onClick";
    eff("open:WordFormulaLevelUpWin透出");
  } else if (event === "$onClose") {
    st.branch = "WordFormulaView.$onClose";
    eff("super.$onClose");
    for (let pos = 1; pos < 5; pos++)
      eff(`unbind:itemView${pos}:mouseMove两次`);
    eff("unbind:goBtn:onClick");
    pend("roleBasePanelInner");
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  return st;
}

export function wordFormulaListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    if (id === "tabList" && data?.tabData)
      return data.tabData.map((d) => ({
        data: d, skinName: "TradeLineTabSkin" }));
    if (id === "costList" && data?.costData)
      return data.costData.map((d) => ({
        data: d,
        skinName: "FourImagesCostItemSkin" }));
    if (id === "gCurList" && data?.curAttrib)
      return data.curAttrib.map((d) => ({
        data: d,
        skinName: "FourImagesAttrItemCurSkin" }));
    if (id === "gNextList" && data?.nextAttrib)
      return data.nextAttrib.map((d) => ({
        data: d,
        skinName: "FourImagesAttrItemNextSkin" }));
    return null;
  };
}

export function wordFormulaSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyWordFormulaSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    selectedIndex: data.selectedIndex ?? null,
    cfgCurPos: data.cfgCur?.pos ?? null,
    costCount: data.costData?.length ?? 0,
    listCount: (data.tabData?.length ?? 0)
      + (data.costData?.length ?? 0)
      + (data.curAttrib?.length ?? 0)
      + (data.nextAttrib?.length ?? 0),
    viewRed: data.viewRed ?? null,
    configCounts: data.configCounts ?? null,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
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
  const stamp = (item, p) => {
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      visible: item.visible, state: p.state ?? null,
      textFlow: p.textFlow ?? null,
      label: p.label ?? null,
      enabled: p.enabled ?? null,
      textColor: p.textColor ?? null,
      branch: data.branch, host: data.host,
      selectedIndex: data.selectedIndex ?? null };
  };

  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image")
      setImage(item, p.source);
    if (p.text != null
        && (item.tag === "Label"
          || item.tag === "BitmapLabel"))
      item.text = `${p.text}`;
    if (p.label != null && item.button)
      item.button.label = p.label;
    if (p.visible != null) item.visible = p.visible;
    stamp(item, p);
  }
  // View 内嵌 itemView1-4 子皮肤赋值:
  // 按路径段 itemViewN 匹配项内 icon/lbTitle
  if (data.skinName === "WordFormulaViewSkin"
      && data.itemViews) {
    data.itemViews.forEach((d, idx) => {
      const seg = `itemView${idx + 1}`;
      const sub = (subId) => list.items.find(
        (i) => i.id === subId
          && i.path.split("/").some(
            (s) => s === seg
              || s.startsWith(`${seg}@`)
              || s.startsWith(`${seg}#`)
              || s.includes(`#${seg}@`)
              || s.endsWith(`#${seg}`)));
      const icon = sub("icon");
      if (icon && d.iconSource != null) {
        if (icon.tag === "Image")
          setImage(icon, d.iconSource);
        stamp(icon, { source: d.iconSource,
          text: null, visible: icon.visible,
          state: null, textFlow: null,
          label: null, enabled: null,
          textColor: null });
        icon.runtimeData.pos = d.pos;
        icon.runtimeData.level = d.level;
      }
      const title = sub("lbTitle");
      if (title && d.lbTitle != null) {
        title.text = d.lbTitle;
        stamp(title, { source: null,
          text: d.lbTitle, visible: title.visible,
          state: null, textFlow: null,
          label: null, enabled: null,
          textColor: d.lbTitleColor });
        title.runtimeData.pos = d.pos;
        title.runtimeData.level = d.level;
      }
    });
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
