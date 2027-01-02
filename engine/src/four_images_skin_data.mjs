// role/fourImages 目录七皮肤
// 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百七十步):
// FourImagesViewSkin +
// FourImagesItemViewSkin +
// FourImageLevelUpWinSkin +
// FourImagesShowInfoViewSkin +
// FourImagesStarViewSkin +
// FourImagesLevelViewSkin +
// FourImagesInfoLevelViewSkin
// (web/role/fourImages 四象面板+四象格+
// 升阶窗+悬停提示+星格+两死皮肤; 游戏
// 本体 role 系统, 非外部渠道; 强化协议
// sys29 此前已接入, StrengthenType
// Four=2, 无新协议; 不连服务器,
// send_29_1/send_29_2 只透出 effect
// 不真发)。入口核旧: RoleTabEnum.FOUR,
// 自己 RoleView 挂 app.FourImagesView,
// 他人 OtherPlayerRoleView 挂
// app.OtherPlayerFourImagesView (同皮
// 双宿主, 无 openData 区分, 靠类分流);
// ruleId=61, 标题 language_System63
// 「四象之力」。四象名 language_
// FourImages_Text1-4=[青龙之魂,白虎之魂,
// 朱雀之魂,玄武之魂], 格标题 Title_
// Text1-4=[青龙,白虎,朱雀,玄武]。
// 同目录 AttrItemCur/Next/CostItem 三皮
// 此前已做 (guanzhi/fashion/ghost 等
// 引用), 本步整目录收官。
// 盘点 (本步口径): EXML 共 615, 类名在
// 本仓库全部 .mjs/.md/.json/.html 文本中
// 未提及者本步前 149 (含 allPlatformFuli
// 外部渠道 64 只登记不推进, 提及法高估
// 剩余; 与此前步口径数不同以本口径为
// 准), 本步七皮肤此前均未提及,
// 本步后 142。
// 皮肤与宿主核旧 EXML + main.min.js
// (引用数=EXML 精确引用, 不含自身
// class 与 skin-index.json):
// - FourImagesViewSkin (384x447, EXML
//   引用 0/JS skinName 2 双宿主):
//   bg bg_sixiang_png/fourImagesItemView
//   _1-4 (app:FourImagesItemView 144x185
//   四角, 皮高 173 与宿主高 185 不一)/
//   goBtn「前往提升」内联 btn_apay 皮/
//   redPoint 隐。宿主自己
//   app.FourImagesView extends BaseView
//   (非 RoleBasePanel): childrenCreated
//   ->init: sendStrengthenInit(2) 即
//   send_29_1 writeByte(2) 只透出, 观察
//   postMoneyChange/post_8_1/8_4/8_3->
//   updateRedPoint、post_StrengthenData/
//   post_StrengthenUpdate->updateData
//   (每次 HFTK, 去重 pending), 逐格
//   pos=e/updateData()/VoZqXH+EeFPm
//   双绑 mouseMove, vKruVZ 绑 goBtn->
//   onClick, updateData()+updateRedPoint
//   ()。updateData: 死表达式
//   strengthenDic[2] 求值丢弃, 逐格
//   i&&i.setData() (无参=自己)。
//   updateRedPoint: redPoint.visible=
//   StrengthenMgr.fourImageRed() (逐 pos
//   下一级 cost isRedDot, 满阶清零;
//   isRedDot 内层 pending, 本层按
//   owned>=count 全满足近似并标注)。
//   mouseMove: MOUSE_OUT 关提示, 其余
//   LJzNt(TIPS_FOURIMAGE,{pos,type:0},
//   格中心) 只透出。onClick: goBtn->
//   open(FourImageLevelUpWin) 只透出。
//   $onClose: super 后逐格 fEHj 同一
//   mouseMove 两次, fEHj goBtn,
//   seltecdFourImagesItem=null (旧拼写
//   字段, 全程无人赋值)。
//   他人宿主 OtherPlayerFourImagesView
//   同皮: init 只 goBtn 隐+逐格 pos/
//   updateData/双绑+updateData (不发包、
//   不观察、redPoint 不刷新残留皮肤隐),
//   updateData 逐格 setData(1) (1=他人),
//   mouseMove type:1, destroy 空函数,
//   无 $onClose (双绑不解, 照录)。
// - FourImagesItemViewSkin (144x173,
//   EXML 引用 4/JS skinName 0): seletectd
//   source 空串隐 (与字诀格不同, 此皮有
//   节点)/icon sx_icon_1/listStar 隐
//   (内嵌 8 个 FourImagesStarView 斜排
//   TileLayout)/lbLevel 静态「四阶青龙」
//   sixiangfnt 隐/lbTitle 空。宿主
//   app.FourImagesItemView extends
//   BaseView: ctor 无 skinName (靠父皮
//   EXML 赋皮), childrenCreated->init()
//   空函数。updateData: icon.source=
//   "sx_icon_"+pos (只换图标, 标题靠
//   setData)。setData(e=0): 0 取自己
//   getFourImagesData(pos) (strengthenDic
//   [2] 找 pos 行, 无行 undefined),
//   非 0 取他人 otherPlayerEquips.
//   getFourImagesData(pos); lbTitle=
//   Title_Text+pos 先赋; 无数据行
//   lbLevel.text="" 后 return (lbLevel
//   皮肤恒隐无人显, 清了也看不见,
//   lbTitle 停在裸名); 有行 s=getConfig
//   (pos,lv), lbTitle+=(s.fsname??"")+
//   s.endname——s 缺失读 s.fsname 抛
//   (lbTitle 已赋裸名)。listStar 与 8 个
//   星格全程无人赋值/显形, 恒隐死件。
//   setSeleted(t): seletectd.visible=t
//   (节点存在但 source 空串, 全旧代码
//   无调用方, 死代码只登记)。
// - FourImageLevelUpWinSkin (912x646,
//   EXML 引用 0/JS skinName 1): 与字诀
//   升阶窗同构 (dragDropUI ViewBgWin1
//   Skin/tabList TradeLineTabSkin 竖排/
//   redPoint1-4 斜排坐标靠 Vertical
//   Layout gap37/effGrp/curLV 静态「当前
//   等级:9」/nextLv 静态「下一等级:10」/
//   gCurList+gNextList AttrItemCur/Next
//   皮/costLab「所需材料：」隐/costList
//   CostItem 皮/btnUp「立即升星」Btn9
//   Skin/txt_get 空/curOrder 静态「二十
//   阶」fourImage_fnt/lbMax 静态「青龙
//   之魂已达满阶」/lbMax0「已满阶」隐)。
//   宿主 app.FourImageLevelUpWin extends
//   gIRYTi, ctor skinName+OPENVIEW_
//   CENTER, 注册 mAYZL.reg(e,CtcxUT)。
//   initUI: super 后 tabList ITEM_TAP->
//   onChange, tabList/costList/gCurList/
//   gNextList itemRenderer 四件,
//   costArr=new ArrayCollection。open:
//   dragDropUI.setParent/setTitle(四象
//   之力), redPoint1-4 先全隐, 观察
//   post_StrengthenData/Update->
//   updateData、postFourResult->
//   postFourResult、post_8_1/8_4/8_3+
//   postMoneyChange->updateRedPoint,
//   txt_get TOUCH_TAP->onGetProps,
//   CompEvent.GET_PROPS_STRENGTHEN_
//   FOUR_IMAGE->onGetProps (与字诀窗
//   事件错位不同, 此名与 StrengthenMgr
//   case2 实际所发是否一致 pending),
//   tabList.dataProvider=四象名 {name},
//   selectedIndex=0, vKruVZ 绑 btnUp->
//   levelUp, updateList(0) (字诀窗无参
//   靠 selectedIndex, 此窗传下标),
//   updateRedPoint()。postFourResult(e):
//   e==4 成功特效 payResultMC(0), e 真
//   非 4 无-op, e 假 payResultMC(1)
//   (无参触发落失败特效, 照录)。
//   updateRedPoint: 逐 pos max=getMaxLv
//   (pos) (配置行 pop 末行, 键序依赖),
//   i=数据行, 下一级配置 (无行取 lv1)
//   有 cost 先显, 逐项 MPDpiB<count 或
//   已满阶隐并 break; 配置/cost 缺失隐;
//   cfgCur 真才 costArr.replaceAll。
//   updateData: updateList(tabList.
//   selectedIndex)。levelUp: cfgCur 真
//   才 getItemIDByCost, itemId>0 转
//   onGetProps 并 return false; 否则
//   sendStrengthenInfo(2,selectedIndex
//   +1) 即 send_29_2 writeByte(2)+
//   writeByte(pos) 只透出。onGetProps
//   同字诀窗 (itemId2 回退/GaimItemWin
//   未开才开)。updateList(e): cfgCur=
//   null 先清, Mc 特效 scale1 effGrp
//   playFileEff eff_sx+(e+1) 循环,
//   nextLv.visible=true 先显; i=数据行
//   (e+1): i 真且配置 n 真才 curLV=
//   「当前等级：」+lv、curOrder=getCStr
//   (lv)+「阶」、gCur/gNext 属性串、
//   下一级属性空隐 nextLv 否则文案
//   「下一等级：」+(lv+1); i 真 n 假
//   四件全残留 (nextLv 已显); i 假:
//   curLV「当前等级：0」/nextLv「下一
//   等级：1」/curOrder「零阶」硬编码、
//   属性串取 lv0/lv1; 末尾 setAttrib
//   Data(e+1)。setAttribData(e):
//   cfgCur=null, i=数据行, n=getMaxLv
//   (e); i 真且 lv==n.lv 满阶支:
//   costList/txt_get/btnUp 隐, lbMax0/
//   lbMax 显, lbMax=Text+e+「已达满阶」
//   后 return (n 缺失时 i 真读 n.lv 抛,
//   显隐未改); 非满阶 costList/btnUp
//   显, lbMax/lbMax0 隐 (txt_get.visible
//   不恢复——满阶后切回未满页签恒隐
//   残留), s=下一级配置 (无行 lv1),
//   cfgCur=s, costArr.source=s.cost
//   (s 缺失读 s.cost 抛), getPropsTxt
//   (txt_get,s.cost[0].id) (cost 空抛),
//   costList.dataProvider=costArr。
//   costLab 全程无人赋值恒隐死件。
//   onChange: selectedIndex=itemIndex,
//   updateList(itemIndex), GaimItemWin
//   已开则 close (字诀窗无此步)。
//   close: super.close(i 数组原样传)+
//   $onClose+post_gaimItemView(hashCode)
//   +fEHj btnUp+解 tabList ITEM_TAP+
//   Mc destroy 置空 (txt_get/CompEvent
//   不解, 靠基类 pending)。
// - FourImagesShowInfoViewSkin (248x
//   342.33, EXML 引用 0/JS skinName 1):
//   bg_sixiang_3 九切片/lbTitle 静态
//   「5星28阶青龙之魂」sixiangfnt/
//   「[当前属性]」静态/gCurList Attr
//   ItemCur 皮/gNextList 隐无 item
//   RendererSkinName/txtLimit 静态
//   「需要四象神兽都达到5星0阶才能升阶」
//   隐/txtAttrib 静态占位文隐/effGrp/
//   curOrder 静态「二阶」scale0.7。
//   宿主 app.FourImagesShowInfoView
//   extends TipsBase: updateStr(i,n):
//   gCurList/gNextList.itemRenderer
//   (gNextList 只设渲染器永不喂数据且
//   恒隐), txtLimit 隐, setData(i.pos,
//   i.type) (type 0 自己/1 他人, 与格
//   setData 同义), super.onResizeUI。
//   setData(e,i=0): e 假无-op 全残留;
//   mc 特效 scale0.5 eff_sx+e, pos=e,
//   txtAttrib.textFlow=qYVI(language_
//   FourImages_Tips+pos) (Tips1-4 语言
//   键存在, 但 txtAttrib 皮肤恒隐无人
//   显, 写了也看不见); n=数据行,
//   gCurList.dataProvider=空集合先赋;
//   n 真: r=getConfig(pos,lv),
//   lbTitle=(r.fsname??"")+r.endname+
//   Text+pos (r 缺失读 r.fsname 抛,
//   mc/pos/txtAttrib 已改), 属性串
//   lv, curOrder=getCStr(lv)+「阶」;
//   下一级 h 有 limit: txtLimit 先隐,
//   limit.length==4 才 txtLimit.text=
//   replace(Text0「需要四象神兽都达到
//   %s才能升阶」, 配置(pos,limit[0].lv)
//   的 fsname+endname)——visible 始终
//   false; limit 非 4 长走空循环
//   c[u] 求值丢弃死代码; 无 limit
//   txtLimit 隐。真实配置无 limit 行
//   此支永不走。n 假: curOrder「零阶」
//   /lbTitle=Text+pos/属性串 lv0,
//   getAttrib(pos,1) 求值丢弃。
//   close: mc destroy 置空 (不调 super)。
// - FourImagesStarViewSkin (25x23,
//   EXML 引用 8/JS skinName 1): star_0
//   common_xx_bg/star_1 common_xx 隐。
//   宿主 app.FourImagesStarView extends
//   BaseView, ctor skinName, setData(t):
//   star_1.visible=(t==1)。唯一宿主是
//   格内 listStar 八格, listStar 恒隐且
//   无人调 setData, 整件死代码只登记。
// - FourImagesLevelViewSkin (123.66x26,
//   EXML 引用 0/JS skinName 1): group_0
//   隐/group_1 隐/group_2 显, 三组
//   t_sx_* 图标拼「N阶青龙」。宿主
//   app.FourImagesLevelView extends
//   BaseView 只有 ctor 赋皮, 无任何
//   方法, 全旧代码无实例化, 死皮肤。
// - FourImagesInfoLevelViewSkin
//   (228.83x26, EXML 引用 0/JS skinName
//   0): group_0 隐/group_1 显/group_2
//   显 (含星级图标), 无宿主类, 死皮肤。
// Manager/Data 核旧: FourImagesData
// 静态类真有调用方 (与 WordFormulaData
// 死代码不同): getConfig(pos,lv)=
// FourStarsConfig[pos][lv] 守卫齐;
// getMaxLv(pos) 收集行 pop 末行 (配置
// 缺失/空返 undefined, 键序依赖);
// getAttrib(pos,lv,flag): a[pos][lv]
// 无守卫——pos 整表缺失抛, 行缺失或
// attr 空返 [], 逐 attr 行 getItemAtt
// StrByType 非空才收 (内层 pending,
// 本层 params 注入字符串, 缺省占位
// 显形); convertItemIcon(cost): type0
// 查 StdItems[id], 其余查 Numerical
// Icon[type] (用 type 不用 id, 错位
// 照录, CostItem 渲染 pending)。
// StrengthenMgr.getFourImagesData(pos)
// 读 strengthenDic[2]; fourImageRed
// 见上。真实配置 (check 注入不入仓):
// FourStarsConfig 4 部位 x 41 行
// lv0-40, endname「N阶」, fsname 恒
// 空串, attr 1-6 行, cost lv0 空、
// lv>=1 两件 (type0 材料+type2 货币
// id2), 全表无 limit 行。
// 未核清: BaseView/gIRYTi/TipsBase
// 基类时序与 $onClose、VoZqXH/EeFPm/
// vKruVZ/fEHj 绑法、HFTK 观察去重、
// getItemAttStrByType/qYVI/isRedDot/
// MPDpiB/getItemIDByCost/getPropsTxt
// 内层、MovieClip 特效与 payResultMC、
// TradeLineTabView/AttrItem/CostItem
// 项渲染、GET_PROPS_STRENGTHEN_FOUR_
// IMAGE 触发方、29/2 result 触发语义、
// RedDotControl 内层、getMaxLv 键序。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null,
    extra = {}) =>
  ({ source, text, visible, ...extra });

export const FOUR_IMAGES_NAMES =
  ["青龙之魂", "白虎之魂", "朱雀之魂", "玄武之魂"];
export const FOUR_IMAGES_TITLES =
  ["青龙", "白虎", "朱雀", "玄武"];

// language_Chine_Number_0..99 查表
// (旧表 100 项, 此处按同值生成)
const CHINE_ONES = ["零", "一", "二", "三", "四",
  "五", "六", "七", "八", "九"];
export function fourImagesCStr(n) {
  if (!Number.isInteger(n) || n < 0 || n > 99)
    return "";
  if (n < 10) return CHINE_ONES[n];
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return (tens > 1 ? CHINE_ONES[tens] : "")
    + "十" + (ones ? CHINE_ONES[ones] : "");
}

// 合成样本 (结构仿 FourStarsConfig 行,
// 非真实数据; 真实配置 check 时注入)。
// 每部位 lv0-2 (max=2), fsname 空串。
// levels 值 null=无数据行 (旧 undefined)。
const sampleRows = (pos) => ({
  0: { pos, lv: 0, endname: "0阶", fsname: "",
    attr: [{ type: 6, value: 0 }], cost: [] },
  1: { pos, lv: 1, endname: "1阶", fsname: "",
    attr: [{ type: 6, value: 100 }],
    cost: [{ id: 9000 + pos, type: 0, count: 1 },
      { id: 2, type: 2, count: 100 }] },
  2: { pos, lv: 2, endname: "2阶", fsname: "",
    attr: [{ type: 6, value: 250 }],
    cost: [{ id: 9000 + pos, type: 0, count: 3 },
      { id: 2, type: 2, count: 300 }] },
});
export const FOUR_IMAGES_SAMPLE_DATA = {
  config: { 1: sampleRows(1), 2: sampleRows(2),
    3: sampleRows(3), 4: sampleRows(4) },
  levels: { 1: 1, 2: null, 3: 2, 4: 0 },
  otherLevels: { 1: 2, 2: 1, 3: null, 4: 0 },
  owned: { "0:9001": 5, "0:9002": 0,
    "0:9003": 9, "0:9004": 1, "2:2": 500 },
  attrib: {
    "1:0": ["合成属性甲+0"], "1:1": ["合成属性甲+100"],
    "1:2": ["合成属性甲+250"], "1:3": [],
    "2:0": ["合成属性乙+0"], "2:1": ["合成属性乙+100"],
    "2:2": ["合成属性乙+250"], "2:3": [],
    "3:0": ["合成属性丙+0"], "3:1": ["合成属性丙+100"],
    "3:2": ["合成属性丙+250"], "3:3": [],
    "4:0": ["合成属性丁+0"], "4:1": ["合成属性丁+100"],
    "4:2": ["合成属性丁+250"], "4:3": [],
  },
};

export const FOUR_IMAGES_SKINS = {
  FourImagesViewSkin: S(384, 447,
    "app.FourImagesView", 0, 2, {
      bg: P("bg_sixiang_png"),
      fourImagesItemView_1: P(),
      fourImagesItemView_2: P(),
      fourImagesItemView_3: P(),
      fourImagesItemView_4: P(),
      goBtn: P(null, null, null,
        { label: "前往提升", enabled: true }),
      redPoint: P(null, null, false),
    }),
  FourImagesItemViewSkin: S(144, 173,
    "app.FourImagesItemView", 4, 0, {
      seletectd: P("", null, false),
      icon: P("sx_icon_1"),
      listStar: P(null, null, false),
      lbLevel: P(null, "四阶青龙", false),
      lbTitle: P(null, ""),
    }),
  FourImageLevelUpWinSkin: S(912, 646,
    "app.FourImageLevelUpWin", 0, 1, {
      dragDropUI: P(),
      pageGroup: P(),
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
  FourImagesShowInfoViewSkin: S(248, 342.33,
    "app.FourImagesShowInfoView", 0, 1, {
      lbTitle: P(null, "5星28阶青龙之魂"),
      gCurList: P(),
      gNextList: P(null, null, false),
      txtLimit: P(null,
        "需要四象神兽都达到5星0阶才能升阶", false),
      txtAttrib: P(null,
        "都是你个都是你个都是你个都是你个\\n"
        + "都是你个都是你个", false),
      effGrp: P(),
      curOrder: P(null, "二阶"),
    }),
  FourImagesStarViewSkin: S(25, 23,
    "app.FourImagesStarView", 8, 1, {
      star_0: P("common_xx_bg"),
      star_1: P("common_xx", null, false),
    }),
  FourImagesLevelViewSkin: S(123.66, 26,
    "app.FourImagesLevelView", 0, 1, {
      group_0: P(null, null, false),
      iconLv: P("t_sx_1"),
      iconTitle_0: P("t_sx_qing"),
      iconTitle_1: P("t_sx_long"),
      group_1: P(null, null, false),
      iconLv0: P("t_sx_2"),
      iconTitle_2: P("t_sx_qing"),
      iconTitle_3: P("t_sx_long"),
      group_2: P(),
      iconLv1: P("t_sx_2"),
      iconTitle_4: P("t_sx_qing"),
      iconTitle_5: P("t_sx_long"),
    }),
  FourImagesInfoLevelViewSkin: S(228.83, 26,
    null, 0, 0, {
      group_0: P(null, null, false),
      iconLv: P("t_sx_1"),
      iconTitle_0: P("t_sx_qing"),
      iconTitle_1: P("t_sx_long"),
      group_1: P(),
      iconLv0: P("t_sx_2"),
      iconTitle_2: P("t_sx_qing"),
      iconTitle_3: P("t_sx_long"),
      group_2: P(),
      iconLv2_0: P("t_sx_2"),
      iconStarLv_2: P("t_sx_5"),
      iconTitle_2_0: P("t_sx_qing"),
      iconTitle_2_1: P("t_sx_long"),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(FOUR_IMAGES_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function fourImagesSkinData({
  skin = "FourImagesViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = FOUR_IMAGES_SKINS[skin]
    ?? FOUR_IMAGES_SKINS.FourImagesViewSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    title: null,
    // View 状态
    other: false,
    itemViews: [1, 2, 3, 4].map(() => ({
      pos: null, level: undefined,
      lbTitle: null, lbLevel: "四阶青龙",
      iconSource: "sx_icon_1" })),
    viewRed: null,
    // Item 状态
    pos: null, level: undefined,
    // LevelUpWin 状态
    selectedIndex: null,
    cfgCur: null, costData: null,
    tabData: null,
    curAttrib: null, nextAttrib: null,
    effFile: null, mcAlive: false,
    // ShowInfo 状态
    showPos: null, showLevel: undefined,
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
  // levels 值 null/缺失=无数据行
  const config = params.config !== undefined
    ? params.config
    : FOUR_IMAGES_SAMPLE_DATA.config;
  const levels = params.levels !== undefined
    ? params.levels
    : FOUR_IMAGES_SAMPLE_DATA.levels;
  const otherLevels = params.otherLevels !== undefined
    ? params.otherLevels
    : FOUR_IMAGES_SAMPLE_DATA.otherLevels;
  const owned = params.owned !== undefined
    ? params.owned
    : FOUR_IMAGES_SAMPLE_DATA.owned;
  if (config && !st.configCounts) {
    st.configCounts = Object.fromEntries(
      Object.entries(config).map(([pos, rows]) => [
        pos, rows ? Object.keys(rows).length : null]));
  }
  const configOf = (pos, lv) =>
    config?.[pos]?.[lv] ?? null;
  // 数据行等级: 无行 undefined (旧 getFourImagesData)
  const levelOf = (pos) =>
    levels?.[pos] ?? undefined;
  const otherLevelOf = (pos) =>
    otherLevels?.[pos] ?? undefined;
  // getMaxLv: 行收集 pop 末行, 缺失 undefined
  const maxRowOf = (pos) => {
    const rows = config?.[pos];
    if (!rows) return undefined;
    const vals = Object.values(rows);
    return vals.length ? vals[vals.length - 1]
      : undefined;
  };
  const ownedOf = (type, id) => {
    pend("MPDpiBInner");
    return owned?.[`${type}:${id}`] ?? 0;
  };
  const attribOf = (pos, lv) => {
    // getAttrib a[pos][lv] 无守卫: 整表缺失抛
    if (!config?.[pos]) {
      throwAt("getAttrib:a[pos][lv]");
      return [];
    }
    const row = configOf(pos, lv);
    if (!row || row.attr == null) return [];
    pend("getItemAttStrByTypeInner");
    const injected = params.attrib
      ?? FOUR_IMAGES_SAMPLE_DATA.attrib;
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
  // StrengthenMgr.fourImageRed
  const viewRed = () => {
    for (let pos = 1; pos < 5; pos++) {
      const max = maxRowOf(pos);
      const lv = levelOf(pos);
      const next = configOf(pos,
        lv === undefined ? 1 : lv + 1);
      let r = false;
      if (next) {
        r = costEnough(next.cost);
        if (lv !== undefined && max
            && lv === max.lv) r = false;
      }
      if (r) return true;
    }
    return false;
  };

  // ItemView.setData(e=0) 本体: 0 自己/非0 他人
  // 返回 {level, lbTitle, lbLevel} 或抛标记
  const itemSetData = (pos, other) => {
    const lv = other ? otherLevelOf(pos)
      : levelOf(pos);
    const title = FOUR_IMAGES_TITLES[pos - 1];
    if (lv === undefined)
      return { level: lv, lbTitle: title,
        lbLevel: "", threw: false };
    const s = configOf(pos, lv);
    if (!s)
      return { level: lv, lbTitle: title,
        lbLevel: null, threw: true };
    return { level: lv,
      lbTitle: title + (s.fsname ?? "") + s.endname,
      lbLevel: null, threw: false };
  };

  const viewUpdateData = () => {
    for (let pos = 1; pos < 5; pos++) {
      const cell = st.itemViews[pos - 1];
      if (!cell) continue;
      const r = itemSetData(pos, st.other);
      cell.level = r.level;
      cell.lbTitle = r.lbTitle;
      if (r.lbLevel != null) cell.lbLevel = r.lbLevel;
      if (r.threw) throwAt("itemSetData:s.fsname");
      mark(`fourImagesItemView_${pos}`);
    }
  };
  const viewUpdateRedPoint = () => {
    st.viewRed = viewRed();
    setPart("redPoint", { visible: st.viewRed });
  };

  const winUpdateRedPoint = () => {
    for (let pos = 1; pos < 5; pos++) {
      const max = maxRowOf(pos);
      const lv = levelOf(pos);
      const next = configOf(pos,
        lv === undefined ? 1 : lv + 1);
      let visible;
      if (next && next.cost) {
        visible = true;
        for (const c of next.cost) {
          if (ownedOf(c.type, c.id) < c.count) {
            visible = false;
            break;
          }
          if (lv !== undefined) {
            if (!max) {
              throwAt("updateRedPoint:s.lv");
              visible = false;
              break;
            }
            if (lv === max.lv) {
              visible = false;
              break;
            }
          }
        }
      } else visible = false;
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
    const lv = levelOf(pos);
    const max = maxRowOf(pos);
    if (lv !== undefined) {
      if (!max) {
        throwAt("setAttribData:n.lv");
        return false;
      }
      if (lv === max.lv) {
        setPart("costList", { visible: false });
        setPart("txt_get", { visible: false });
        setPart("btnUp", { visible: false });
        setPart("lbMax0", { visible: true });
        setPart("lbMax", { visible: true,
          text: FOUR_IMAGES_NAMES[pos - 1]
            + "已达满阶" });
        return true;
      }
    }
    setPart("costList", { visible: true });
    setPart("btnUp", { visible: true });
    setPart("lbMax", { visible: false });
    setPart("lbMax0", { visible: false });
    // txt_get.visible 不恢复 (满阶切回恒隐)
    const s = configOf(pos,
      lv === undefined ? 1 : lv + 1);
    st.cfgCur = s;
    if (!s) {
      throwAt("setAttribData:s.cost");
      return false;
    }
    st.costData = s.cost ?? null;
    mark("costList");
    if (!s.cost?.[0]) {
      throwAt("setAttribData:s.cost[0].id");
      return false;
    }
    pend("getPropsTxtInner");
    eff(`getPropsTxt:txt_get:${s.cost[0].id}透出`);
    mark("txt_get");
    eff("costList.dataProvider:costArr");
    return true;
  };

  const winUpdateList = (index) => {
    st.cfgCur = null;
    const pos = index + 1;
    if (!st.mcAlive) {
      st.mcAlive = true;
      eff("mc:pop:scale1:effGrp");
      mark("effGrp");
    }
    st.effFile = `eff_sx${pos}`;
    eff(`mc.playFileEff:${st.effFile}:-1透出`);
    pend("movieClipEffInner");
    setPart("nextLv", { visible: true });
    const lv = levelOf(pos);
    if (lv !== undefined) {
      const n = configOf(pos, lv);
      if (n) {
        setPart("curLV",
          { text: "当前等级：" + lv });
        setPart("curOrder",
          { text: fourImagesCStr(lv) + "阶" });
        st.curAttrib = attribOf(pos, lv);
        st.nextAttrib = attribOf(pos, lv + 1);
        mark("gCurList");
        mark("gNextList");
        eff("gCurList.dataProvider:attrib");
        eff("gNextList.dataProvider:attrib");
        if (st.nextAttrib.length > 0)
          setPart("nextLv",
            { text: "下一等级：" + (lv + 1) });
        else
          setPart("nextLv", { visible: false });
      } else {
        eff("updateList:配置缺失四件残留");
      }
    } else {
      setPart("curLV", { text: "当前等级：0" });
      setPart("nextLv", { text: "下一等级：1" });
      setPart("curOrder", { text: "零阶" });
      st.curAttrib = attribOf(pos, 0);
      st.nextAttrib = attribOf(pos, 1);
      mark("gCurList");
      mark("gNextList");
      eff("gCurList.dataProvider:attrib");
      eff("gNextList.dataProvider:attrib");
    }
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
  } else if (skin === "FourImagesItemViewSkin") {
    if (event === "setData") {
      st.branch = "FourImagesItemView.setData";
      const pos = params.pos ?? st.pos ?? 1;
      st.pos = pos;
      const r = itemSetData(pos, params.other ?? 0);
      st.level = r.level;
      setPart("lbTitle", { text: r.lbTitle });
      if (r.lbLevel != null)
        setPart("lbLevel", { text: r.lbLevel });
      if (r.threw) throwAt("setData:s.fsname");
    } else if (event === "updateData") {
      st.branch = "FourImagesItemView.updateData";
      const pos = params.pos ?? st.pos ?? 1;
      st.pos = pos;
      setPart("icon", { source: `sx_icon_${pos}` });
    } else if (event === "setSeleted") {
      st.branch = "FourImagesItemView.setSeleted";
      // 节点存在但 source 空串, 无调用方死代码
      setPart("seletectd",
        { visible: !!params.value });
      eff("setSeleted:无调用方死代码");
    } else if (event === "init") {
      st.branch = "FourImagesItemView.init";
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "FourImageLevelUpWinSkin") {
    if (event === "initUI") {
      st.branch = "FourImageLevelUpWin.initUI";
      eff("super.initUI");
      eff("bind:tabList:ITEM_TAP:onChange");
      eff("tabList.itemRenderer:TradeLineTabView");
      eff("costList.itemRenderer:FourImagesCostItem");
      eff("gCurList.itemRenderer:"
        + "FourImagesAttrItemCurView");
      eff("gNextList.itemRenderer:"
        + "FourImagesAttrItemNextView");
      mark("tabList");
      mark("costList");
      mark("gCurList");
      mark("gNextList");
      pend("tabItemRenderInner");
      pend("costItemRenderInner");
      pend("attrItemRenderInner");
    } else if (event === "open") {
      st.branch = "FourImageLevelUpWin.open";
      st.title = "四象之力";
      eff("dragDropUI.setParent");
      eff("dragDropUI.setTitle:四象之力");
      mark("dragDropUI");
      for (let pos = 1; pos < 5; pos++)
        setPart(`redPoint${pos}`, { visible: false });
      eff("observe:post_StrengthenData->updateData");
      eff("observe:post_StrengthenUpdate->updateData");
      eff("observe:postFourResult->postFourResult");
      eff("observe:post_8_1->updateRedPoint");
      eff("observe:post_8_4->updateRedPoint");
      eff("observe:post_8_3->updateRedPoint");
      eff("observe:postMoneyChange->updateRedPoint");
      pend("observeDedupInner");
      eff("bind:txt_get:TOUCH_TAP:onGetProps");
      mark("txt_get");
      eff("observe:GET_PROPS_STRENGTHEN_"
        + "FOUR_IMAGE->onGetProps");
      pend("getPropsEventTriggerInner");
      st.tabData = FOUR_IMAGES_NAMES
        .map((name) => ({ name }));
      mark("tabList");
      eff("tabList.dataProvider:四象名");
      st.selectedIndex = 0;
      eff("bind:btnUp:levelUp");
      mark("btnUp");
      if (winUpdateList(0)) winUpdateRedPoint();
    } else if (event === "updateList") {
      st.branch = "FourImageLevelUpWin.updateList";
      const index = params.index
        ?? st.selectedIndex ?? 0;
      winUpdateList(index);
    } else if (event === "updateData") {
      st.branch = "FourImageLevelUpWin.updateData";
      if (params.selectedIndex !== undefined)
        st.selectedIndex = params.selectedIndex;
      winUpdateList(st.selectedIndex ?? 0);
    } else if (event === "updateRedPoint") {
      st.branch =
        "FourImageLevelUpWin.updateRedPoint";
      winUpdateRedPoint();
    } else if (event === "onChange") {
      st.branch = "FourImageLevelUpWin.onChange";
      st.selectedIndex = params.itemIndex;
      winUpdateList(params.itemIndex);
      if (params.gaimItemOpen)
        eff("close:GaimItemWin透出");
    } else if (event === "levelUp") {
      st.branch = "FourImageLevelUpWin.levelUp";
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
        eff("send_29_2:Four(2):"
          + `${(st.selectedIndex ?? 0) + 1}`
          + "透出(writeByte+writeByte)");
    } else if (event === "onGetProps") {
      st.branch = "FourImageLevelUpWin.onGetProps";
      if (params.cfgCur !== undefined)
        st.cfgCur = params.cfgCur;
      winOnGetProps(params.item ?? null);
    } else if (event === "postFourResult") {
      st.branch =
        "FourImageLevelUpWin.postFourResult";
      const e = params.result;
      if (e) {
        if (e === 4)
          eff("payResultMC:0透出");
        // e 真非 4 无-op
      } else {
        eff("payResultMC:1透出");
      }
      pend("payResultMCInner");
      pend("postFourResultTriggerInner");
    } else if (event === "close") {
      st.branch = "FourImageLevelUpWin.close";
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
  } else if (skin === "FourImagesShowInfoViewSkin") {
    if (event === "updateStr" || event === "setData") {
      st.branch = event === "updateStr"
        ? "FourImagesShowInfoView.updateStr"
        : "FourImagesShowInfoView.setData";
      if (event === "updateStr") {
        eff("gCurList.itemRenderer:"
          + "FourImagesAttrItemCurView");
        eff("gNextList.itemRenderer:"
          + "FourImagesAttrItemNextView");
        mark("gCurList");
        mark("gNextList");
        setPart("txtLimit", { visible: false });
      }
      const pos = params.pos;
      const type = params.type ?? 0;
      if (pos) {
        st.showPos = pos;
        if (!st.mcAlive) {
          st.mcAlive = true;
          eff("mc:pop:scale0.5:effGrp");
          mark("effGrp");
        }
        st.effFile = `eff_sx${pos}`;
        eff(`mc.playFileEff:${st.effFile}:-1透出`);
        pend("movieClipEffInner");
        pend("qYVITextFlowInner");
        setPart("txtAttrib",
          { textFlow: params.tipsText ?? null });
        eff(`txtAttrib.textFlow:qYVI(language_`
          + `FourImages_Tips${pos})恒隐`);
        const lv = type ? otherLevelOf(pos)
          : levelOf(pos);
        st.showLevel = lv;
        mark("gCurList");
        eff("gCurList.dataProvider:空集合先赋");
        if (lv !== undefined) {
          const r = configOf(pos, lv);
          if (!r) {
            throwAt("setData:r.fsname");
          } else {
            setPart("lbTitle", {
              text: (r.fsname ?? "") + r.endname
                + FOUR_IMAGES_NAMES[pos - 1] });
            st.curAttrib = attribOf(pos, lv);
            eff("gCurList.dataProvider:attrib");
            setPart("curOrder",
              { text: fourImagesCStr(lv) + "阶" });
            const h = configOf(pos, lv + 1);
            if (h && h.limit) {
              setPart("txtLimit", { visible: false });
              if (h.limit.length === 4) {
                const p = configOf(pos,
                  h.limit[0].lv);
                if (!p) {
                  throwAt("setData:p.fsname");
                } else {
                  setPart("txtLimit", {
                    text: "需要四象神兽都达到"
                      + (p.fsname == null
                        ? p.endname
                        : p.fsname + p.endname)
                      + "才能升阶",
                    visible: false });
                }
              } else {
                eff("limit非4长空循环死代码");
              }
            } else {
              setPart("txtLimit", { visible: false });
            }
          }
        } else {
          setPart("curOrder", { text: "零阶" });
          setPart("lbTitle",
            { text: FOUR_IMAGES_NAMES[pos - 1] });
          st.curAttrib = attribOf(pos, 0);
          attribOf(pos, 1);
          eff("getAttrib(pos,1)求值丢弃");
          eff("gCurList.dataProvider:attrib");
        }
      }
      if (event === "updateStr") {
        eff("super.onResizeUI透出");
        pend("tipsBaseResizeInner");
      }
    } else if (event === "close") {
      st.branch = "FourImagesShowInfoView.close";
      if (st.mcAlive) {
        eff("mc.destroy");
        st.mcAlive = false;
      }
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "FourImagesStarViewSkin") {
    if (event === "setData") {
      st.branch = "FourImagesStarView.setData";
      setPart("star_1",
        { visible: params.value === 1 });
      eff("starView:宿主listStar恒隐死件");
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "FourImagesLevelViewSkin"
      || skin === "FourImagesInfoLevelViewSkin") {
    // 死皮肤: LevelView 宿主无方法无实例化,
    // InfoLevel 无宿主; 任何事件不赋值
    st.branch = skin === "FourImagesLevelViewSkin"
      ? "FourImagesLevelView.deadSkin"
      : "FourImagesInfoLevelView.deadSkin";
    eff("deadSkin:无实例化/无宿主");
    pend("deadSkinInner");
  } else if (event === "init") {
    const other = !!params.other;
    st.other = other;
    st.branch = other
      ? "OtherPlayerFourImagesView.init"
      : "FourImagesView.init";
    if (other) {
      setPart("goBtn", { visible: false });
    } else {
      eff("send_29_1:Four(2)透出(writeByte)");
      eff("observe:postMoneyChange->updateRedPoint");
      eff("observe:post_8_1->updateRedPoint");
      eff("observe:post_8_4->updateRedPoint");
      eff("observe:post_8_3->updateRedPoint");
      eff("observe:post_StrengthenData->updateData");
      eff("observe:post_StrengthenUpdate->updateData");
      pend("observeDedupInner");
    }
    for (let pos = 1; pos < 5; pos++) {
      const cell = st.itemViews[pos - 1];
      cell.pos = pos;
      cell.iconSource = `sx_icon_${pos}`;
      eff(`bind:fourImagesItemView_${pos}:mouseMove双绑`);
      mark(`fourImagesItemView_${pos}`);
    }
    pend("mouseBindInner");
    if (!other) {
      eff("bind:goBtn:onClick");
      mark("goBtn");
    }
    viewUpdateData();
    if (!other) viewUpdateRedPoint();
  } else if (event === "updateData") {
    if (params.other !== undefined)
      st.other = !!params.other;
    st.branch = st.other
      ? "OtherPlayerFourImagesView.updateData"
      : "FourImagesView.updateData";
    if (!st.other)
      eff("strengthenDic[2]死表达式丢弃");
    viewUpdateData();
  } else if (event === "updateRedPoint") {
    st.branch = "FourImagesView.updateRedPoint";
    viewUpdateRedPoint();
  } else if (event === "mouseMove") {
    st.branch = st.other
      ? "OtherPlayerFourImagesView.mouseMove"
      : "FourImagesView.mouseMove";
    if (params.mouseOut) {
      eff("closeTips透出");
    } else {
      eff(`tips:TIPS_FOURIMAGE:pos${params.pos}`
        + `:type${st.other ? 1 : 0}透出`);
      pend("tipsShowInner");
    }
  } else if (event === "onClick") {
    st.branch = "FourImagesView.onClick";
    eff("open:FourImageLevelUpWin透出");
  } else if (event === "$onClose") {
    st.branch = "FourImagesView.$onClose";
    eff("super.$onClose");
    for (let pos = 1; pos < 5; pos++)
      eff(`unbind:fourImagesItemView_${pos}:mouseMove两次`);
    eff("unbind:goBtn:onClick");
    eff("seltecdFourImagesItem=null");
    pend("baseViewCloseInner");
  } else if (event === "destroy") {
    st.branch = "OtherPlayerFourImagesView.destroy";
    eff("destroy:空函数双绑不解");
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  return st;
}

export function fourImagesListItemsFor(data) {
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

export function fourImagesSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyFourImagesSkinData(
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
  // View 内嵌 fourImagesItemView_1-4 子皮肤赋值:
  // 按路径段匹配项内 icon/lbTitle/lbLevel
  if (data.skinName === "FourImagesViewSkin"
      && data.itemViews) {
    data.itemViews.forEach((d, idx) => {
      const seg = `fourImagesItemView_${idx + 1}`;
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
        icon.runtimeData.level = d.level ?? null;
      }
      const title = sub("lbTitle");
      if (title && d.lbTitle != null) {
        title.text = d.lbTitle;
        stamp(title, { source: null,
          text: d.lbTitle, visible: title.visible,
          state: null, textFlow: null,
          label: null, enabled: null,
          textColor: null });
        title.runtimeData.pos = d.pos;
        title.runtimeData.level = d.level ?? null;
      }
      const level = sub("lbLevel");
      if (level && d.lbLevel != null) {
        level.text = d.lbLevel;
        stamp(level, { source: null,
          text: d.lbLevel, visible: level.visible,
          state: null, textFlow: null,
          label: null, enabled: null,
          textColor: null });
        level.runtimeData.pos = d.pos;
        level.runtimeData.level = d.level ?? null;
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
