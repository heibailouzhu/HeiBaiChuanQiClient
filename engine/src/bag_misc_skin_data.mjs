// web/bag 余下四皮肤 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百六十六步):
// BagBatchUseSkin + BagGoldChangeSkin +
// BagItemSplitSkin + BagRecycleSkin
// (批量使用/货币转换含提现/物品拆分/
// 单件回收; 游戏本体, 非外部渠道;
// 同目录 BagViewSkin 已于第二十二步
// 做完, BagUpSkin 46x47 是 BagView
// up/downBtn 按钮皮肤已在该步引用,
// 故余下为此四皮肤)。
// 不连服务器, send_8_5/8_9/8_10/8_11
// 只透出 effect 不真发; 提现
// submitWithdraw 是外部支付 HTTP,
// 只透出描述不打开不请求 (账号/
// token/金额不进 effect 明文)。
// 盘点: EXML 共 615; 上步后口径类名
// 未提及 172, 本步按 README+docs30+
// engine 全文复算本步前 171 (含
// allPlatformFuli 渠道 64 只登记
// 不推进; 差 1 算法差异如实记录,
// 提及法高估剩余), 本步后 167。
// 入口核旧 main.min.js + 真实配置:
// - BatchUse: StdItems openUi
//   {view:"app.BagBatchUseWin",type:1}
//   共 120 行 (金条249 等), openUi
//   type1 -> open(view, wItemId,
//   userItem); 类名在 JS 只出现于
//   定义/注册, 靠配置字符串打开。
// - GoldChange: BagView goldIcon
//   open(1,pos,size,hashCode)/
//   yuanbaoIcon open(2,...)/
//   withdrawIcon open(3,...);
//   ChangePowerfulWin 亦 open(1,...,
//   10001); 寄售 sctype 非 0
//   showChange open(sctype,...)。
// - ItemSplit: 背包 Ctrl+点击
//   (series 且 btCount>1 且
//   StdItems.dup>1) open(userItem),
//   物品提示 splitFun 同。
// - Recycle: BagView recoveryBtn2/
//   菜单 recycleMerchant/主界面
//   recycle open() 无参; 拖拽落入
//   回收区 postItemRecycle(userItem)。
// 皮肤与宿主核旧 EXML + main.min.js
// (引用数=EXML 精确引用, 不含自身
// class; JS=skinName 出现):
// - BagBatchUseSkin (根无尺寸,
//   top/bottom/left/right=0 全屏,
//   内容 Group 315x390
//   verticalCenter-103, EXML 0/JS 1):
//   rect 全屏 fillAlpha0.3 点击关闭/
//   imgBg bag_piliangbg_1/itemData
//   ItemBase ItemBaseSkin/itemName
//   空/itemNum 空/descScroller>
//   itemDesc 空/itemAttr 空/
//   lessLessBtn/lessBtn/addBtn/
//   addaddBtn Btn0Skin label"Button"
//   icon com_jianjian/jian/jia/jiajia/
//   enterNum EditableText 空
//   restrict0-9/sure Btn9Skin
//   label「使  用」。宿主
//   app.BagBatchUseWin ctor
//   itemID/curItemNum/curSelectNum=0
//   (curItem ctor 不初始化)。
//   initUI 只绑点击+FOCUS_OUT。
//   open(e): e[0]/e[1] 真才赋
//   itemID/curItem (假残留),
//   descScroller 滚动条恒隐;
//   itemID!=0 才查 StdItems:
//   配置在: 颜色 n=GOODS_COLOR
//   [showQuality] (缺失 showQuality
//   时 n=undefined, 真实 120 行
//   openUi 中 103 行无 showQuality),
//   showQuality>0 imgBg 显 source
//   bag_piliangbg_<q> 否则隐,
//   itemName.textFlow=qYVI("|C:"+n
//   +"&T:"+name+"|") (n 缺失拼
//   undefined), itemDesc.textFlow=
//   qYVI(desc), itemAttr.text=
//   getItemBindByType (denyDeal/
//   denySell 组合: 均无【可交易】,
//   仅 denySell【可交易】【不可
//   寄售】, denyDeal 在则空串);
//   curItem 在 (与配置无关):
//   curItemNum=btCount, itemNum=
//   「数量:」+btCount, enterNum=
//   btCount, curSelectNum=btCount,
//   itemData.data={type:0,id:itemID,
//   count:1}。配置缺失只跳过名称/
//   描述/品质底, 数量仍赋值。
//   onClick: btn_close/rect 关闭;
//   lessLess=1, less-1 下限1,
//   add+1 上限 curItemNum (为 0 时
//   curSelectNum 被钳到 0),
//   addadd=curItemNum, 均回写
//   enterNum; sure: itemID!=0 且
//   curItem 才 send_8_11(itemID,
//   curSelectNum, curItem.series)
//   透出+关闭。onFocusOut:
//   enterNum 钳 [1,curItemNum]
//   (curItemNum=0 时 Math.max
//   (min(x,0),1)=1), curSelectNum
//   =+text。closeView(e):
//   e.isSuccess==1 才关闭。
//   close: curItem=null, 解绑全部,
//   itemID/curItemNum/curSelectNum/
//   各 part 文本不重置。
// - BagGoldChangeSkin (473x346,
//   EXML 0/JS 1): dragDropUI
//   ViewBgWin5Skin/leftMoney
//   icon_jinbi/curYuanBao「拥有:0」/
//   rightQuality quality_0/
//   rightMoney icon_bangding/
//   payAccount「支付宝账号」隐/
//   payAccountBg 隐/payAccountInput
//   EditableText「Label」隐/
//   curYinLiang「拥有:500」/ratio
//   「转换比例 1:1」/addYiBai
//   「+100」/jianYiBai「-100」内联
//   皮肤/addYiWan「+1万」隐/
//   addYiBaiWan「+100万」隐 (宿主
//   从不赋值, 死按钮照录)/addBtn/
//   jianBtn Btn0Skin「Button」/
//   inputNum EditableText「Label」
//   restrict0-9/curImg icon_jinbi
//   隐 (赋值 source 但 visible
//   从不打开)/sure「转  换」/
//   closeBtn「取  消」; 无 id 的
//   「确定转换」按钮隐, 宿主不碰。
//   宿主 app.BagGoldChangeView ctor
//   moneyType=-1/textNumber=0/
//   curMoney=-1/withdrawOpen=false/
//   withdrawRMB=人民币/currencyName
//   空串。initUI: dragDropUI
//   setCurrentState(default5)+
//   setParent+setTitle(金币转换
//   绑定金币)。open(e): e[0..3]
//   真才赋 moneyType/pos/size/
//   _hashCode (0 假残留); 观察
//   postPlayerChange->updateCurGold
//   与 post_gaimItemView->closeView;
//   moneyType==3 才 payAccountInput
//   =withdrawPayAccount||空串并绑
//   FOCUS_OUT (回写该字段);
//   inputNum 恒置「0」textNumber=0
//   (提现 max 由 updateCurGold
//   随后覆盖), 绑 FOCUS_IN 清空/
//   CHANGE textNumber=+text,
//   updateCurGold()。
//   updateCurGold: 无主角/propSet
//   全不赋值 (curMoney 残留);
//   moneyType==3 且 withdraw.ratio
//   真: withdrawOpen=true,
//   moneyType++ 变 4 (再调不再进
//   此分支, ratio/sure 标签残留),
//   currencyName=System25[
//   withdraw.type-1] (金币/绑定
//   金币/银两/元宝...), ratio=
//   「提现比例 r:1」, sure=「提 现」,
//   addYiBai=「+」jianYiBai=「-」,
//   amount=MPDpiB(withdraw.type)
//   (1非绑金/2绑金/3绑元宝/4非绑
//   元宝), inputNum/textNumber=
//   floor(amount/ratio)*ratio。
//   show=moneyType>2: rightQuality/
//   rightMoney 隐=!show,
//   payAccount 三件显=show。
//   moneyType1: left/curImg=
//   icon_jinbi, right=icon_bangding,
//   curYuanBao=拥有:+overLength-
//   Change(非绑金), curYinLiang=
//   拥有:+overLengthChange(绑金),
//   标题金币转换绑定金币,
//   curMoney=非绑金。2: icon_
//   yuanbao/icon_yinliang, 非绑/
//   绑元宝, 标题元宝转换银两。
//   其他 (含提现 4/无 ratio 的 3/
//   残留 -1): iconArr=['','',
//   icon_jinbi,icon_yinliang,
//   icon_yuanbao][withdraw.type]
//   (type 越界 undefined),
//   amount=MPDpiB(type) (withdraw
//   缺失读 type 抛, 在显隐赋值
//   后), curYuanBao=拥有:+amount
//   折算, curYinLiang=「收益人民
//   币:」+floor(amount/ratio)+
//   「元」 (ratio 缺失 NaN),
//   标题 currencyName+转换人民币
//   (未开提现时 currencyName 空),
//   curMoney=amount。
//   overLengthChange: <1e4 floor,
//   >1e8 折亿一位小数, 否则折万
//   一位 (恰 1e8 落万分支)。
//   onClick sure: inputNum 空置
//   「0」; 「0」提示请设置转换/
//   提现数量; textNumber>curMoney
//   提示设置的数量无效; 非提现
//   send_8_9(moneyType,textNumber)
//   透出 (不关闭); 提现: 账号空/
//   低于 ratio/冷却未到 (withdraw
//   Time, 10 秒) 依次提示, 否则
//   CautionView 确认 (金额向下取
//   整到 ratio 倍数 wyb, 文案含
//   收款账号) 确认后置冷却+
//   submitWithdraw(wyb) 外部
//   HTTP 只透出。addYiBai/
//   jianYiBai: curMoney=-1 不动
//   (jian 另需 textNumber!=0),
//   步长提现 ratio 否则 100,
//   提现对齐 ratio 倍数, 钳
//   [0,curMoney]; addBtn=全额
//   (提现对齐), jianBtn=0 (名
//   jian 实为清零/max/min 语义
//   与图标 jiajia/jianjian 对应)。
//   closeView(hash): ==_hashCode
//   才关闭。setPos/formatView:
//   formatView(0,...) 首参 0 恒
//   返回 0, 位置只按 pos+居中
//   (百分比分支死代码照录)。
//   close: 解绑 (payAccountInput
//   仅 withdrawOpen 时解绑),
//   dragDropUI.destroy, 多数字段
//   置 null 含 moneyType/textNumber
//   (curMoney/withdrawOpen/
//   currencyName 不重置)。
// - BagItemSplitSkin (300x347,
//   EXML 0/JS 1): dragDropUI 是
//   Image 9s_tipsbg (非 UIViewFrame,
//   无标题)/imgBg bag_piliangbg_2/
//   itemName 静态「金砖」0xff1ac2/
//   curItemNum 静态「数量:20」/
//   itemBg quality_2/curItem
//   source「10001」/sure Btn9Skin
//   「拆  分」/maxBtn/minBtn/
//   minimumBtn/biggestBtn Btn0Skin
//   「Button」/Cancels
//   CloseButtonSkin「取  消」
//   (关闭钮带取消文案照录)/
//   inputNum EditableText「0」
//   restrict0-9。宿主
//   app.BagItemSplitView ctor
//   userItemCount=0/showNum=1
//   (articlesData 不初始化)。
//   initUI 空。open(e): 先绑点击/
//   FOCUS_OUT, e[0] 是 userItem
//   实例才 articlesData=e[0]+
//   updateView (非实例残留)。
//   updateView: imgBg 先隐;
//   StdItems 在: itemBg=quality_
//   <showQuality> (缺失拼
//   quality_undefined), q>0 imgBg
//   显 bag_piliangbg_q, itemName
//   颜色 GOODS_COLOR[q] 缺失回退
//   15064527, itemName=name,
//   curItem=icon, userItemCount=
//   btCount, curItemNum=数量:+
//   btCount, showNum=floor(
//   btCount/2) (btCount=1 时 0),
//   inputNum=showNum; 配置缺失
//   只隐 imgBg, 静态金砖/数量:20
//   残留。onFocusOut 钳
//   [1,userItemCount] (上限是
//   全量, 与按钮上限 btCount-1
//   不一致照录)。setShowTxt:
//   0:-1 下限1, 1:+1 上限
//   btCount-1, 2:-10, 3:+10
//   (articlesData 缺失时 1/3
//   读 btCount 抛, showNum 已改)。
//   sure: articlesData.series 真
//   才 send_8_5(series,showNum)
//   透出+关闭。close: 解绑,
//   dragDropUI/sure/Cancels/minBtn/
//   maxBtn/curItem/curItemNum/
//   showNum 置 null (itemName/
//   imgBg/itemBg/inputNum/
//   articlesData/userItemCount
//   不重置; maximumBtn 拼写
//   biggestBtn 未置 null 照录)。
// - BagRecycleSkin (431x478,
//   EXML 0/JS 1): dragDropUI
//   ViewBgWin4Skin/bg_huishou_png/
//   itemBg Rect 341x138 fillAlpha0
//   (拖拽落区)/sure「确定回收」/
//   itemGrp (itemQua quality_1/
//   itemIcon 空/itemNum 空)/
//   静态「回收后可获得以下物品！」/
//   itemList ItemBaseSkin 横排/
//   itemTxt「从背包拖入物品可查看
//   回收奖励」。宿主
//   app.BagRecycleView ctor
//   isData=null。initUI: dragDropUI
//   default4+setParent+setTitle
//   (物品回收), itemList 项
//   ItemBase, itemGrp 隐。
//   open: 绑 sure/TOUCH_END
//   stopMove, 观察 postItemRecycle
//   ->updateItem, post_8_11->
//   updateView, post_8_7->
//   closeView (与 BatchUse
//   send_8_11 同号不同向照录)。
//   updateItem(e): e 假不动;
//   itemList 清空, itemGrp 显;
//   StdItems 在: itemIcon=icon,
//   itemQua=quality_<q> (缺失拼
//   undefined), itemNum=btCount;
//   recoverView 真: isData=e,
//   itemList=recoverView 行;
//   假: isData=null, itemTxt.
//   textFlow=qYVI("|C:0xEC613A&T:"
//   +这个东西我用不上还是你自己
//   留着吧|"); recoverView 真时
//   s="" 仍赋 textFlow=qYVI("")
//   (提示清空); 配置缺失:
//   itemGrp 已显但图标/数量/
//   isData/itemTxt 全残留。
//   onClick sure: BagRemainConfig
//   [5] 缺失静默不动 (真实
//   bagremain[0,5,5]); getBag-
//   Capacity 假提示 bagtips;
//   isData 空或配置/recoverView
//   缺失提示「该道具无法回收」;
//   topLine 非空 CautionView
//   确认「你确认要回收<name>吗？」
//   确认 send_8_10(-1,series),
//   否则直发 (均透出不关闭)。
//   updateView(e): isSuccess==1
//   且 type==-1: itemGrp 隐,
//   itemList 清空, itemTxt=从背包
//   拖入... (text 而非 textFlow),
//   litboom 特效 mc 214,132 播
//   一次后隐 (只显形); isSuccess
//   ==0 提示回收失败; 其他组合
//   不动。closeView(e): 成功且
//   isData 在且 itemID==wItemId
//   才 updateItem(isData) 重刷。
//   initViewPos/refushPos/stopMove
//   (旧拼写): globalPoint/2=
//   itemBg 全局矩形透出。close:
//   解绑, mc destroy, dragDropUI
//   destroy, itemGrp/itemQua/
//   itemIcon/itemNum/sure/itemBg/
//   itemTxt/isData 置 null
//   (itemList 不置 null 照录)。
// 真实配置 (check 注入不入仓):
// StdItems 1379 行, openUi 指向
// BagBatchUseWin 120 行, recoverView
// 986 行, showQuality 缺失 663 行,
// BagRemainConfig[5] bagremain
// [0,5,5]。样本取金条249 (无
// showQuality/recoverView) 与
// 木剑1 (recoverView 1 行)。
// 未核清: qYVI textFlow 内层、
// ItemBase 项渲染、setTitle 在
// ViewBgWin4/5Skin 落点、HFTK
// 观察去重、Main.vZzwB.withdraw
// 来源与 ratio/type 实值、
// MPDpiB 其余 type、getBagCapacity
// 内层、CautionView 确认回调、
// userItem instanceof 判定、
// MouseScroller 绑定、litboom
// 特效资源、submitWithdraw 外部
// 接口 (只透出不核)。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null,
    extra = {}) =>
  ({ source, text, visible, ...extra });

export const BAG_MISC_TEXT = {
  count: "数量:", // language_Common_110
  goldTitle: "金币转换绑定金币", // language_System17
  recycleTitle: "物品回收", // language_System20
  recycleHint: "从背包拖入物品可查看回收奖励",
  recycleUseless: "这个东西我用不上还是你自己留着吧",
  yuanbaoTitle: "元宝转换银两", // language_System41
  own: "拥有", // language_Omission_txt83
  cannotRecycle: "|C:0xff7700&T:该道具无法回收|",
  recycleFail: "|C:0xff7700&T:回收失败|",
  recycleConfirm: "|C:0xff7700&T:你确认要回收%s吗？|",
  tradable: "【可交易】", // language_Common_4
  tradableNoSell: "【可交易】【不可寄售】",
  currency: ["金币", "绑定金币", "银两", "元宝",
    "经验值", "转生修为", "飞鞋点数", "喇叭次数",
    "回收积分", "行会贡献", "声望", "活跃度",
    "多倍经验"], // language_System25
  timeTip: "操作频繁，请等待",
  timeSec: "秒",
};
export const BAG_MISC_COLOR = {
  goods: [15064527, 2682369, 26367, 16718530,
    16742144, 15007744], // ClwSVR.GOODS_COLOR
  batchDefault: 5395542,
  splitFallback: 15064527,
};

// 合成样本 (结构仿 StdItems 金条249/
// 木剑1 行形状, 非真实数据; 真实配置
// check 时注入)。
export const BAG_MISC_SAMPLE_DATA = {
  batchItem: { id: 249, name: "合成金条",
    icon: 13011, type: 131, dup: 999,
    denyDestroy: 1, desc: "合成描述" },
  splitItem: { id: 40, name: "合成时装",
    icon: 10039, type: 127, dup: 999,
    showQuality: 5, denySell: 1,
    recoverView: [{ id: 2, type: 2, rate: 100,
      count: 50000 }] },
  recycleItem: { id: 1, name: "合成木剑",
    icon: 10000, type: 1, denySell: 1,
    denyDeal: 1,
    recoverView: [{ id: 0, type: 2, rate: 100,
      count: 100 }] },
  bagRemain5: { idx: 5, bagremain: [0, 5, 5],
    bagtips: "|C:0xf56f00&T:背包不足|" },
  money: { notBindCoin: 123456, bindCoin: 500,
    notBindYuanBao: 88, bindYuanBao: 66 },
};

export const BAG_MISC_SKINS = {
  BagBatchUseSkin: S(315, 390,
    "app.BagBatchUseWin", 0, 1, {
      rect: P(), imgBg: P("bag_piliangbg_1"),
      btn_close: P(null, null, null, { label: "" }),
      itemData: P(),
      itemName: P(null, ""), itemNum: P(null, ""),
      descScroller: P(), itemDesc: P(null, ""),
      itemAttr: P(null, ""),
      lessLessBtn: P(null, null, null,
        { label: "Button" }),
      lessBtn: P(null, null, null,
        { label: "Button" }),
      addBtn: P(null, null, null,
        { label: "Button" }),
      addaddBtn: P(null, null, null,
        { label: "Button" }),
      enterNum: P(null, ""),
      sure: P(null, null, null,
        { label: "使  用" }),
    }),
  BagGoldChangeSkin: S(473, 346,
    "app.BagGoldChangeView", 0, 1, {
      dragDropUI: P(),
      leftMoney: P("icon_jinbi"),
      curYuanBao: P(null, "拥有:0"),
      rightQuality: P("quality_0"),
      rightMoney: P("icon_bangding"),
      payAccount: P(null, "支付宝账号", false),
      payAccountBg: P(null, null, false),
      payAccountInput: P(null, "Label", false),
      curYinLiang: P(null, "拥有:500"),
      ratio: P(null, "转换比例 1:1"),
      addYiBai: P(null, null, null,
        { label: "+100" }),
      jianYiBai: P(null, null, null,
        { label: "-100" }),
      addYiWan: P(null, null, null,
        { label: "+1万", }),
      addYiBaiWan: P(null, null, null,
        { label: "+100万" }),
      addBtn: P(null, null, null,
        { label: "Button" }),
      jianBtn: P(null, null, null,
        { label: "Button" }),
      inputNum: P(null, "Label"),
      curImg: P("icon_jinbi", null, false),
      sure: P(null, null, null,
        { label: "转  换" }),
      closeBtn: P(null, null, null,
        { label: "取  消" }),
    }),
  BagItemSplitSkin: S(300, 347,
    "app.BagItemSplitView", 0, 1, {
      dragDropUI: P("9s_tipsbg"),
      imgBg: P("bag_piliangbg_2"),
      itemName: P(null, "金砖", null,
        { textColor: 0xff1ac2 }),
      curItemNum: P(null, "数量:20"),
      itemBg: P("quality_2"),
      curItem: P("10001"),
      sure: P(null, null, null,
        { label: "拆  分" }),
      maxBtn: P(null, null, null,
        { label: "Button" }),
      minBtn: P(null, null, null,
        { label: "Button" }),
      minimumBtn: P(null, null, null,
        { label: "Button" }),
      biggestBtn: P(null, null, null,
        { label: "Button" }),
      Cancels: P(null, null, null,
        { label: "取  消" }),
      inputNum: P(null, "0"),
    }),
  BagRecycleSkin: S(431, 478,
    "app.BagRecycleView", 0, 1, {
      dragDropUI: P(), itemBg: P(),
      sure: P(null, null, null,
        { label: "确定回收" }),
      itemGrp: P(), itemQua: P("quality_1"),
      itemIcon: P(""), itemNum: P(null, ""),
      itemList: P(),
      itemTxt: P(null, BAG_MISC_TEXT.recycleHint),
    }),
};
// addYiWan/addYiBaiWan 皮肤默认隐
BAG_MISC_SKINS.BagGoldChangeSkin.parts
  .addYiWan.visible = false;
BAG_MISC_SKINS.BagGoldChangeSkin.parts
  .addYiBaiWan.visible = false;

const WANT = {};
for (const [name, meta]
    of Object.entries(BAG_MISC_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function overLengthChange(e) {
  if (e < 1e4) return `${Math.floor(e)}`;
  if (e > 1e8)
    return `${Math.floor(10 * (e / 1e8)) / 10}亿`;
  return `${Math.floor(10 * (e / 1e4)) / 10}万`;
}
export function getItemBindByType(e) {
  if (e.denyDeal || e.denySell)
    return !e.denyDeal && e.denySell
      ? BAG_MISC_TEXT.tradableNoSell : "";
  return BAG_MISC_TEXT.tradable;
}

export function bagMiscSkinData({
  skin = "BagBatchUseSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = BAG_MISC_SKINS[skin]
    ?? BAG_MISC_SKINS.BagBatchUseSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    title: null, configCounts: null,
    // BatchUse
    itemID: 0, curItemNum: 0, curSelectNum: 0,
    curItem: null, itemDataValue: null,
    // GoldChange
    moneyType: -1, textNumber: 0, curMoney: -1,
    withdrawOpen: false, currencyName: "",
    withdrawRMB: "人民币", hashCode: 0,
    pos: null, size: null,
    withdrawPayAccount: null,
    // ItemSplit
    userItemCount: 0, showNum: 1,
    articlesData: null,
    // Recycle
    isData: null, recoverRows: null,
    mcVisible: false,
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
  if (params.configCounts)
    st.configCounts = params.configCounts;

  // StdItems 行注入: params.stdItem 显式
  // null=查无, 缺省按皮肤合成样本
  const stdItemOf = (fallback) => {
    if (params.stdItem !== undefined)
      return params.stdItem;
    return fallback;
  };
  const moneyOf = () => params.money
    ?? BAG_MISC_SAMPLE_DATA.money;
  const moneyByType = (type) => {
    pend("mpdpiBInner");
    const m = moneyOf();
    // MPDpiB: 1非绑金 2绑金 3绑元宝 4非绑元宝
    return [null, m.notBindCoin, m.bindCoin,
      m.bindYuanBao, m.notBindYuanBao][type] ?? 0;
  };

  // ---- BagBatchUseWin ----
  const batchOpen = () => {
    const e = params.arg ?? [];
    if (e[0]) st.itemID = e[0];
    if (e[1]) st.curItem = e[1];
    eff("MouseScroller.bind:descScroller");
    pend("mouseScrollerInner");
    mark("descScroller");
    if (st.itemID !== 0) {
      const s = stdItemOf(
        BAG_MISC_SAMPLE_DATA.batchItem);
      if (s) {
        const n = BAG_MISC_COLOR.goods[s.showQuality];
        if (s.showQuality > 0)
          setPart("imgBg", { visible: true,
            source: `bag_piliangbg_${s.showQuality}` });
        else setPart("imgBg", { visible: false });
        pend("qYVIInner");
        setPart("itemName", { textFlow:
          `|C:${n}&T:${s.name}|` });
        setPart("itemDesc",
          { textFlow: s.desc ?? null });
        setPart("itemAttr",
          { text: getItemBindByType(s) });
      }
      if (st.curItem) {
        st.curItemNum = st.curItem.btCount;
        setPart("itemNum", { text:
          `${BAG_MISC_TEXT.count}${st.curItemNum}` });
        setPart("enterNum",
          { text: `${st.curItemNum}` });
        st.curSelectNum = st.curItemNum;
        st.itemDataValue = { type: 0,
          id: st.itemID, count: 1 };
        mark("itemData");
        pend("itemBaseRenderInner");
      }
    }
  };
  const batchClick = (target) => {
    const setNum = () => setPart("enterNum",
      { text: `${st.curSelectNum}` });
    if (target === "btn_close" || target === "rect") {
      eff("close:BagBatchUseWin");
    } else if (target === "lessLessBtn") {
      st.curSelectNum = 1; setNum();
    } else if (target === "lessBtn") {
      st.curSelectNum -= 1;
      if (st.curSelectNum < 1) st.curSelectNum = 1;
      setNum();
    } else if (target === "addBtn") {
      st.curSelectNum += 1;
      if (st.curSelectNum > st.curItemNum)
        st.curSelectNum = st.curItemNum;
      setNum();
    } else if (target === "addaddBtn") {
      st.curSelectNum = st.curItemNum; setNum();
    } else if (target === "sure") {
      if (st.itemID !== 0 && st.curItem) {
        eff(`send_8_11:${st.itemID},`
          + `${st.curSelectNum},series透出`);
        eff("close:BagBatchUseWin");
      }
    } else pend("unknownClickTarget");
  };

  // ---- BagGoldChangeView ----
  const goldSetTitle = (t) => {
    st.title = t;
    mark("dragDropUI");
    pend("setTitleInner");
  };
  const goldUpdateCurGold = () => {
    if (params.propSetExists === false) return;
    const m = moneyOf();
    const withdraw = params.withdraw ?? null;
    pend("withdrawConfigInner");
    let amount = 0;
    if (st.moneyType === 3 && withdraw?.ratio) {
      st.withdrawOpen = true;
      st.moneyType++;
      st.currencyName = BAG_MISC_TEXT
        .currency[withdraw.type - 1];
      setPart("ratio", { text:
        `提现比例 ${withdraw.ratio}:1` });
      setPart("sure", { label: "提 现" });
      setPart("addYiBai", { label: "+" });
      setPart("jianYiBai", { label: "-" });
      amount = moneyByType(withdraw.type);
      const max = Math.floor(amount
        / withdraw.ratio) * withdraw.ratio;
      setPart("inputNum", { text: `${max}` });
      st.textNumber = max;
    }
    const show = st.moneyType > 2;
    setPart("rightQuality", { visible: !show });
    setPart("rightMoney", { visible: !show });
    setPart("payAccount", { visible: show });
    setPart("payAccountBg", { visible: show });
    setPart("payAccountInput", { visible: show });
    if (st.moneyType === 1) {
      setPart("leftMoney", { source: "icon_jinbi" });
      setPart("rightMoney",
        { source: "icon_bangding" });
      setPart("curImg", { source: "icon_jinbi" });
      setPart("curYuanBao", { text:
        `${BAG_MISC_TEXT.own}:`
        + overLengthChange(m.notBindCoin) });
      setPart("curYinLiang", { text:
        `${BAG_MISC_TEXT.own}:`
        + overLengthChange(m.bindCoin) });
      goldSetTitle(BAG_MISC_TEXT.goldTitle);
      st.curMoney = +m.notBindCoin;
    } else if (st.moneyType === 2) {
      setPart("leftMoney",
        { source: "icon_yuanbao" });
      setPart("rightMoney",
        { source: "icon_yinliang" });
      setPart("curImg", { source: "icon_yuanbao" });
      setPart("curYuanBao", { text:
        `${BAG_MISC_TEXT.own}:`
        + overLengthChange(m.notBindYuanBao) });
      setPart("curYinLiang", { text:
        `${BAG_MISC_TEXT.own}:`
        + overLengthChange(m.bindYuanBao) });
      goldSetTitle(BAG_MISC_TEXT.yuanbaoTitle);
      st.curMoney = +m.notBindYuanBao;
    } else {
      if (!withdraw) {
        throwAt("updateCurGold:withdraw.type");
        return;
      }
      const iconArr = ["", "", "icon_jinbi",
        "icon_yinliang", "icon_yuanbao"];
      amount = moneyByType(withdraw.type);
      setPart("leftMoney",
        { source: iconArr[withdraw.type] });
      setPart("curImg",
        { source: iconArr[withdraw.type] });
      setPart("curYuanBao", { text:
        `${BAG_MISC_TEXT.own}:`
        + overLengthChange(amount) });
      setPart("curYinLiang", { text:
        `收益${st.withdrawRMB}:`
        + `${Math.floor(amount / withdraw.ratio)}元` });
      goldSetTitle(`${st.currencyName}转换`
        + st.withdrawRMB);
      st.curMoney = +amount;
    }
  };
  const goldOpen = () => {
    const e = params.arg ?? [];
    if (e[0]) st.moneyType = e[0];
    if (e[1]) st.pos = e[1];
    if (e[2]) st.size = e[2];
    if (e[3]) st.hashCode = e[3];
    eff("observe:postPlayerChange->updateCurGold");
    eff("observe:post_gaimItemView->closeView");
    pend("observeDedupInner");
    if (st.moneyType === 3) {
      st.withdrawPayAccount =
        params.withdrawPayAccount ?? null;
      setPart("payAccountInput", { text:
        st.withdrawPayAccount || "" });
      eff("bind:payAccountInput:FOCUS_OUT");
    }
    setPart("inputNum", { text: "0" });
    st.textNumber = 0;
    eff("bind:inputNum:FOCUS_IN+CHANGE");
    goldUpdateCurGold();
  };
  const goldClick = (target) => {
    const withdraw = params.withdraw ?? null;
    const setNum = () => setPart("inputNum",
      { text: `${st.textNumber}` });
    if (target === "closeBtn") {
      eff("close:BagGoldChangeView");
      return;
    }
    if (target === "sure") {
      let text = st.parts.inputNum?.text ?? "";
      if (text === "") {
        setPart("inputNum", { text: "0" });
        st.textNumber = 0;
        text = "0";
      }
      if (text === "0") {
        eff(`tip:请设置${st.withdrawOpen
          ? "提现" : "转换"}数量`);
        return;
      }
      if (st.textNumber > st.curMoney) {
        eff("tip:设置的数量无效");
        return;
      }
      if (!st.withdrawOpen) {
        eff(`send_8_9:${st.moneyType},`
          + `${st.textNumber}透出`);
        return;
      }
      if (!withdraw) {
        throwAt("onClick:withdraw.ratio");
        return;
      }
      const account = st.parts.payAccountInput
        ?.text ?? "";
      if (account === "") {
        eff("tip:请输入提现账号");
        return;
      }
      if (st.textNumber < withdraw.ratio) {
        eff(`tip:最低提现${st.currencyName}`
          + `:${withdraw.ratio}`);
        return;
      }
      const now = params.now ?? 0;
      const a = Math.ceil(
        ((params.withdrawTime ?? 0) - now) / 1e3);
      if (a >= 0) {
        eff(`tip:${BAG_MISC_TEXT.timeTip}`
          + `${Math.max(a, 0)}`
          + BAG_MISC_TEXT.timeSec);
        return;
      }
      const v = Math.floor(
        st.textNumber / withdraw.ratio);
      const wyb = v * withdraw.ratio;
      eff(`caution:提现确认:${wyb}`
        + `${st.currencyName}->`
        + `${st.withdrawRMB}${v}元(账号不透出)`);
      pend("cautionConfirmInner");
      if (params.cautionConfirm) {
        eff(`withdrawTime=${now + 1e4}`);
        eff(`submitWithdraw:${wyb}外部HTTP只透出不请求`);
        eff("close:BagGoldChangeView");
      }
      return;
    }
    if (target === "addYiBai"
        || target === "jianYiBai") {
      if (st.curMoney === -1) return;
      if (target === "jianYiBai"
          && st.textNumber === 0) return;
      if (st.withdrawOpen && !withdraw) {
        throwAt("onClick:withdraw.ratio");
        return;
      }
      const v = st.withdrawOpen
        ? withdraw.ratio : 100;
      if (target === "addYiBai") {
        st.textNumber = st.withdrawOpen
          ? Math.floor((st.textNumber + v)
            / withdraw.ratio) * withdraw.ratio
          : st.textNumber + v;
        if (st.textNumber > st.curMoney)
          st.textNumber = st.curMoney;
      } else {
        st.textNumber = st.withdrawOpen
          ? Math.floor((st.textNumber - v)
            / withdraw.ratio) * withdraw.ratio
          : st.textNumber - v;
        if (st.textNumber < 0) st.textNumber = 0;
      }
      setNum();
      return;
    }
    if (target === "addBtn") {
      if (st.curMoney === -1) return;
      if (st.withdrawOpen && !withdraw) {
        throwAt("onClick:withdraw.ratio");
        return;
      }
      st.textNumber = st.withdrawOpen
        ? Math.floor(st.curMoney / withdraw.ratio)
          * withdraw.ratio
        : st.curMoney;
      setNum();
      return;
    }
    if (target === "jianBtn") {
      if (st.curMoney === -1) return;
      st.textNumber = 0;
      setNum();
      return;
    }
    pend("unknownClickTarget");
  };

  // ---- BagItemSplitView ----
  const splitUpdateView = (e) => {
    setPart("imgBg", { visible: false });
    const i = stdItemOf(
      BAG_MISC_SAMPLE_DATA.splitItem);
    if (i) {
      setPart("itemBg",
        { source: `quality_${i.showQuality}` });
      if (i.showQuality > 0)
        setPart("imgBg", { visible: true,
          source: `bag_piliangbg_${i.showQuality}` });
      setPart("itemName", {
        textColor: BAG_MISC_COLOR.goods[i.showQuality]
          ? BAG_MISC_COLOR.goods[i.showQuality]
          : BAG_MISC_COLOR.splitFallback,
        text: `${i.name}` });
      setPart("curItem", { source: `${i.icon}` });
      st.userItemCount = e.btCount;
      setPart("curItemNum", { text:
        `${BAG_MISC_TEXT.count}${e.btCount}` });
      st.showNum = Math.floor(e.btCount / 2);
      setPart("inputNum", { text: `${st.showNum}` });
    }
  };
  const splitSetShowTxt = (t) => {
    if (t === 0) {
      st.showNum -= 1;
      if (st.showNum < 1) st.showNum = 1;
    } else if (t === 1) {
      st.showNum += 1;
      if (!st.articlesData) {
        throwAt("setShowTxt:articlesData.btCount");
        return;
      }
      if (st.showNum > st.articlesData.btCount - 1)
        st.showNum = st.articlesData.btCount - 1;
    } else if (t === 2) {
      st.showNum -= 10;
      if (st.showNum < 1) st.showNum = 1;
    } else if (t === 3) {
      st.showNum += 10;
      if (!st.articlesData) {
        throwAt("setShowTxt:articlesData.btCount");
        return;
      }
      if (st.showNum > st.articlesData.btCount - 1)
        st.showNum = st.articlesData.btCount - 1;
    }
    setPart("inputNum", { text: `${st.showNum}` });
  };

  // ---- BagRecycleView ----
  const recycleUpdateItem = (e) => {
    if (!e) return;
    st.recoverRows = [];
    mark("itemList");
    setPart("itemGrp", { visible: true });
    const n = stdItemOf(
      BAG_MISC_SAMPLE_DATA.recycleItem);
    if (n) {
      setPart("itemIcon", { source: `${n.icon}` });
      setPart("itemQua",
        { source: `quality_${n.showQuality}` });
      setPart("itemNum", { text: `${e.btCount}` });
      let s = "";
      if (n.recoverView) {
        st.isData = e;
        st.recoverRows = n.recoverView;
        pend("itemBaseRenderInner");
      } else {
        st.isData = null;
        s = `|C:0xEC613A&T:`
          + `${BAG_MISC_TEXT.recycleUseless}|`;
      }
      pend("qYVIInner");
      setPart("itemTxt", { textFlow: s });
    }
  };
  const recycleClickSure = () => {
    const n = params.bagRemain5 !== undefined
      ? params.bagRemain5
      : BAG_MISC_SAMPLE_DATA.bagRemain5;
    if (!n) return; // 配置缺失静默
    pend("getBagCapacityInner");
    const cap = params.bagCapacity ?? true;
    if (!cap) {
      eff(`tip:${n.bagtips}`);
      return;
    }
    if (st.isData == null) {
      eff(`tip:${BAG_MISC_TEXT.cannotRecycle}`);
      return;
    }
    const a = stdItemOf(
      BAG_MISC_SAMPLE_DATA.recycleItem);
    if (a && a.recoverView) {
      if (st.isData.topLine !== ""
          && st.isData.topLine !== undefined) {
        eff("caution:"
          + BAG_MISC_TEXT.recycleConfirm
            .replace("%s", a.name));
        pend("cautionConfirmInner");
        if (params.cautionConfirm)
          eff("send_8_10:-1,series透出");
      } else {
        eff("send_8_10:-1,series透出");
      }
    } else {
      eff(`tip:${BAG_MISC_TEXT.cannotRecycle}`);
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (skin === "BagBatchUseSkin") {
    if (event === "initUI") {
      st.branch = "BagBatchUseWin.initUI";
      eff("bind:btn_close,lessLessBtn,lessBtn,"
        + "addBtn,addaddBtn,sure,rect:click");
      eff("bind:enterNum:FOCUS_OUT");
    } else if (event === "open") {
      st.branch = "BagBatchUseWin.open";
      batchOpen();
    } else if (event === "click") {
      st.branch = "BagBatchUseWin.onClick";
      batchClick(params.target);
    } else if (event === "focusOut") {
      st.branch = "BagBatchUseWin.onFocusOut";
      const text = params.text
        ?? st.parts.enterNum?.text ?? "";
      const v = Math.max(
        Math.min(+text, st.curItemNum), 1);
      setPart("enterNum", { text: `${v}` });
      st.curSelectNum = v;
    } else if (event === "closeView") {
      st.branch = "BagBatchUseWin.closeView";
      const e = params.arg;
      // eslint-disable-next-line eqeqeq
      if (e && e.isSuccess == 1)
        eff("close:BagBatchUseWin");
    } else if (event === "close") {
      st.branch = "BagBatchUseWin.close";
      st.curItem = null;
      eff("MouseScroller.unbind:descScroller");
      eff("unbind:all");
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "BagGoldChangeSkin") {
    if (event === "initUI") {
      st.branch = "BagGoldChangeView.initUI";
      setPart("dragDropUI", { state: "default5" });
      goldSetTitle(BAG_MISC_TEXT.goldTitle);
    } else if (event === "open") {
      st.branch = "BagGoldChangeView.open";
      goldOpen();
    } else if (event === "updateCurGold") {
      st.branch = "BagGoldChangeView.updateCurGold";
      goldUpdateCurGold();
    } else if (event === "click") {
      st.branch = "BagGoldChangeView.onClick";
      goldClick(params.target);
    } else if (event === "textChange") {
      st.branch = "BagGoldChangeView.textChange";
      st.textNumber = +(params.text ?? "");
      if (params.text !== undefined)
        setPart("inputNum", { text: params.text });
    } else if (event === "textFocusOn") {
      st.branch = "BagGoldChangeView.textFocusOn";
      setPart("inputNum", { text: "" });
    } else if (event === "payAccountFocusOut") {
      st.branch = "BagGoldChangeView"
        + ".payAccountFocusOut";
      if (params.text !== undefined)
        setPart("payAccountInput",
          { text: params.text });
      st.withdrawPayAccount =
        st.parts.payAccountInput?.text ?? null;
      eff("withdrawPayAccount=回写(值不透出)");
    } else if (event === "closeView") {
      st.branch = "BagGoldChangeView.closeView";
      // eslint-disable-next-line eqeqeq
      if (params.arg == st.hashCode)
        eff("close:BagGoldChangeView");
    } else if (event === "setPos") {
      st.branch = "BagGoldChangeView.setPos";
      // formatView(0,...) 恒 0, 百分比死分支
      if (st.pos && st.size) {
        st.viewX = st.pos.x + Math.round(
          (st.size.width - meta.width) / 2);
        st.viewY = st.pos.y + Math.round(
          (st.size.height - meta.height) / 2);
      }
    } else if (event === "close") {
      st.branch = "BagGoldChangeView.close";
      eff("unbind:all");
      if (st.withdrawOpen)
        eff("unbind:payAccountInput:FOCUS_OUT");
      eff("dragDropUI.destroy");
      st.moneyType = null;
      st.textNumber = null;
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "BagItemSplitSkin") {
    if (event === "initUI") {
      st.branch = "BagItemSplitView.initUI";
    } else if (event === "open") {
      st.branch = "BagItemSplitView.open";
      eff("bind:sure,Cancels,minBtn,maxBtn,"
        + "minimumBtn,biggestBtn:click");
      eff("bind:inputNum:FOCUS_OUT");
      const n = params.arg?.[0];
      pend("userItemInstanceofInner");
      if (n && params.isUserItem !== false) {
        st.articlesData = n;
        splitUpdateView(n);
      }
    } else if (event === "updateView") {
      st.branch = "BagItemSplitView.updateView";
      splitUpdateView(params.arg);
    } else if (event === "click") {
      st.branch = "BagItemSplitView.onClick";
      const t = params.target;
      if (t === "sure") {
        if (st.articlesData
            && st.articlesData.series) {
          eff(`send_8_5:series,${st.showNum}透出`);
          eff("close:BagItemSplitView");
        }
      } else if (t === "Cancels") {
        eff("close:BagItemSplitView");
      } else if (t === "minBtn") splitSetShowTxt(0);
      else if (t === "maxBtn") splitSetShowTxt(1);
      else if (t === "minimumBtn") splitSetShowTxt(2);
      else if (t === "biggestBtn") splitSetShowTxt(3);
      else pend("unknownClickTarget");
    } else if (event === "setShowTxt") {
      st.branch = "BagItemSplitView.setShowTxt";
      splitSetShowTxt(params.arg);
    } else if (event === "focusOut") {
      st.branch = "BagItemSplitView.onFocusOut";
      const text = params.text
        ?? st.parts.inputNum?.text ?? "";
      const v = Math.max(
        Math.min(+text, st.userItemCount), 1);
      setPart("inputNum", { text: `${v}` });
      st.showNum = v;
    } else if (event === "close") {
      st.branch = "BagItemSplitView.close";
      eff("unbind:all");
      st.showNum = null;
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "BagRecycleSkin") {
    if (event === "initUI") {
      st.branch = "BagRecycleView.initUI";
      setPart("dragDropUI", { state: "default4" });
      st.title = BAG_MISC_TEXT.recycleTitle;
      mark("dragDropUI");
      pend("setTitleInner");
      eff("itemList.itemRenderer:ItemBase");
      setPart("itemGrp", { visible: false });
    } else if (event === "open") {
      st.branch = "BagRecycleView.open";
      eff("bind:sure:click+TOUCH_END:stopMove");
      eff("observe:postItemRecycle->updateItem");
      eff("observe:post_8_11->updateView");
      eff("observe:post_8_7->closeView");
      pend("observeDedupInner");
    } else if (event === "updateItem") {
      st.branch = "BagRecycleView.updateItem";
      recycleUpdateItem(params.arg);
    } else if (event === "updateView") {
      st.branch = "BagRecycleView.updateView";
      const e = params.arg ?? {};
      // eslint-disable-next-line eqeqeq
      if (e.isSuccess == 1 && e.type == -1) {
        setPart("itemGrp", { visible: false });
        st.recoverRows = [];
        mark("itemList");
        setPart("itemTxt",
          { text: BAG_MISC_TEXT.recycleHint });
        st.mcVisible = true;
        eff("mc:litboom@214,132播一次后隐");
        pend("movieClipInner");
      // eslint-disable-next-line eqeqeq
      } else if (e.isSuccess == 0) {
        eff(`tip:${BAG_MISC_TEXT.recycleFail}`);
      }
    } else if (event === "closeView") {
      st.branch = "BagRecycleView.closeView";
      const e = params.arg;
      if (e && e.isSuccess == 1 // eslint-disable-line eqeqeq
          && st.isData != null
          && e.itemID == st.isData.wItemId) // eslint-disable-line eqeqeq
        recycleUpdateItem(st.isData);
    } else if (event === "click") {
      st.branch = "BagRecycleView.onClick";
      if (params.target === "sure")
        recycleClickSure();
      else pend("unknownClickTarget");
    } else if (event === "stopMove"
        || event === "refushPos"
        || event === "initViewPos") {
      st.branch = `BagRecycleView.${event}`;
      eff("globalPoint/globalPoint2=itemBg全局矩形透出");
    } else if (event === "close") {
      st.branch = "BagRecycleView.close";
      eff("unbind:all");
      eff("mc.destroy+dragDropUI.destroy");
      st.isData = null;
      st.mcVisible = false;
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  return st;
}

export function bagMiscListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List" && info.tag !== "TabBar")
      return null;
    if (data?.skinName === "BagRecycleSkin"
        && id === "itemList")
      return (data.recoverRows ?? []).map((d) => ({
        data: d, skinName: "ItemBaseSkin" }));
    return null;
  };
}

export function bagMiscSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyBagMiscSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    title: data.title ?? null,
    moneyType: data.moneyType ?? null,
    textNumber: data.textNumber ?? null,
    curMoney: data.curMoney ?? null,
    recoverCount: data.recoverRows?.length ?? 0,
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
      title: data.title ?? null };
  };
  const applyPart = (item, p) => {
    if (!item || !p) return;
    if (p.source != null && item.tag === "Image")
      setImage(item, p.source);
    if (p.text != null
        && (item.tag === "Label"
          || item.tag === "BitmapLabel"
          || item.tag === "EditableText"))
      item.text = `${p.text}`;
    if (p.textColor != null) item.textColor = p.textColor;
    if (p.label != null && item.button)
      item.button.label = p.label;
    if (p.visible != null) item.visible = p.visible;
    stamp(item, p);
  };

  for (const [id, p] of Object.entries(data.parts))
    applyPart(byId(id), p);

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
