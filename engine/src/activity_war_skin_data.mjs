// web/activityWar 整目录八皮肤 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百六十八步):
// ActivityWarViewSkin + ActivityWarButtonSkin +
// ActivityWarItemViewSkin +
// ActivityWarTaskItemViewSkin +
// ActivityWarGiftAdvViewSkin +
// ActivityWarGiftAdvGoodsViewSkin +
// ActivityWarGiftGoodsViewSkin +
// WarShopItemViewSkin (玛法战令主窗/任务页签钮/
// 奖励等级项/任务项/黄金凭证窗/买等级窗/
// 至尊凭证窗/战令商店项; 游戏本体活动, 非外部
// 渠道福利)。同目录此前无一皮肤做过, 本步整
// 目录收官; 宿主共用的 ActivityCommonViewSkin
// (ActivityWarTipsView 开服天数提示) 第111步
// 已做, 本步只登记其入口不重复造。
// 不连服务器, send_25_1 (cWarBuy=18/cWarBuyLv=
// 19/cWarTask=20/cWarOneKeyGetAward=21/
// cWarGetAward=22/cWarGetTaskScore=23)、
// send_25_2、ShopMgr.sendShopList/sendBuyShop、
// sendGuildInfo、开窗/确认窗只透出 effect
// 不真发不真打开; 无第三方上报/外链/支付
// (买凭证/买等级走游戏内元宝协议透出)。
// 盘点: EXML 共 615; 上步后口径类名未提及
// 161, 本步按 README+docs30+engine 全文复算
// 本步前 161 (含 allPlatformFuli 渠道 64
// 只登记不推进; 本目录八皮肤全未提及,
// 提及法高估剩余), 本步后 153。
// 入口核旧 main.min.js:
// - ActivityWarRuleIcon (主界面图标):
//   checkShowIcon: warActId!=0 且有活动信息
//   才显, 否则若 ActivityWarView 已开则关掉
//   它并隐藏; checkShowRedPoint: warActId
//   活动 redDot>0 或任一 Activity15Config
//   活动 redDot>0 亮 1。warActId 由协议
//   readInt 写入 (初值 0)。
// - ActivityWarView.openCheck: warActId!=0
//   且有活动信息才许开; open(arg[0] 页签
//   0奖励/1任务/2商店, 缺省 0)。
// - 黄金凭证窗 btnActVoucher 打开; 买等级窗
//   btnFastBuy 打开 (满级先提示); 至尊凭证
//   窗 ActivityWarGiftGoodsView 全代码无人
//   open (只有 ctor+注册两处引用) 死宿主;
//   任务开服天数提示 ActivityWarTipsView
//   由任务项 open(openday)。
// 皮肤与宿主核旧 EXML + main.min.js
// (引用数=EXML 精确引用不含自身 class 与
// skin-index; JS=skinName 出现):
// - ActivityWarViewSkin (1027x690, EXML 0/
//   JS 1): dragDropUI 是普通 Image
//   (apay_bg2_png, 非 UIViewFrame)/titleImg
//   zl_biaoti/三页签钮奖励·任务·商店内联
//   皮肤/tabBarMenu itemRendererSkinName=
//   ActivityWarButtonSkin 高0隐/rewardDot·
//   taskDot 隐/group_award (imageBlue
//   zl_hd_1 镜像/imageRed zl_hd_2 镜像/
//   imgGold war_json.zl_p_2/listWar
//   itemRendererSkinName=ActivityWarItem-
//   ViewSkin 七个空 Object 占位/激活凭证·
//   获取积分·快捷购买·一键领取/btnLeft·
//   btnRight/lbTimer 静态「剩余时间：
//   12天12时12分」+红字「（本期活动结束
//   后战令币不会被清零）」(与 Numerical-
//   Icon[20] 描述「每期结束后都会被清空」
//   相反照录)/lbVoucherLv 静态100/
//   btnHelp RuleTipsButton ruleId75/
//   pbTaskInt value50)/group_task 隐
//   (scroller/list_task itemRendererSkin-
//   Name=ActivityWarTaskItemViewSkin 四空
//   占位/lbTaskDesc「今日任务积分」/
//   pbTask value50/btnHelp0 ruleId76)/
//   group_shop 隐 (scrollerShop/gList
//   itemRendererSkinName=ShopItemViewSkin
//   九空占位/warNum 静态56565)/btnClose。
//   宿主 app.ActivityWarView: ctor
//   pageCount=pageNums=7, pageContentLen=
//   60, crrentPage=0 (拼写照录), selectIdx=0。
//   initUI: warAwardArr/warTaskArr/shopList
//   建表, listWar.itemRenderer=ActivityWar-
//   ItemView, bindShopList (gList.item-
//   Renderer=WarShopItemView+虚拟布局),
//   getConfigList() (无活动信息时
//   Activity14Config[warActId][warNum]
//   解引用抛, 照录)。open: group_task 先
//   隐, MouseScroller 绑两 scroller,
//   actId=warActId, bindTaskView,
//   changeMoney, bindTabBar (三钮绑定+
//   rewardDot.param=actId/taskDot.param=
//   Activity15Config 全部键数组, 红点函数
//   ActivityWarData.findActRedState, 消息
//   TQkyOx.post_25_4), bindOptTabBar
//   (tabBarMenu.itemRenderer=ActivityWar-
//   TaskTabItemView, 数据=getTabList:
//   Activity14tabConfig 中有活动信息的行),
//   selectIdx=arg[0]>=0?arg[0]:0 (越界
//   页签 updateView 三分支全不中, 只剩
//   三钮 currentState 全 up), lastIndex=
//   tabBarMenu.selectedIndex=0, updateView,
//   updateData, tabBarMenu ITEM_TAP 绑定,
//   八钮绑定 (含 btnHelp 但 onClick 无
//   btnHelp case, 点了无事; btnHelp0 从未
//   绑定), 观察 post_25_2/post_25_4/商店
//   列表/买货回包/玩家变化。updateView:
//   页0 tabBarMenu 隐高0+group_award 显+
//   send_25_2(actId); 页1 tabBarMenu 显
//   高=40*页签数+group_task 显+关黄金
//   凭证窗+send_25_2(selectedItem.ID)
//   (页签表空时 selectedItem 空抛);
//   页2 sendShopList(6,1)+group_shop 显+
//   关黄金凭证窗; 三钮 down/up 同步。
//   updateData: 页0 有 actInfo 才刷
//   lbTimer=「剩余时间：」+format_18_1
//   (endTime-serverTime 秒; 天>0「X天
//   X时X分」否则「X时X分」, 负数照算),
//   无 actInfo 静态文案残留, 随后恒
//   setWarAwardPage; 非页0 (含商店页2)
//   恒 initWarTaskData。setWarAwardPage:
//   actInfo.info 缺失整段跳过 (列表残留);
//   lbVoucherLv=tokenLv, 下一级=min
//   (tokenLv+1, 满级取 tokenLv) 查
//   getFindlvItem (查不到 null.data 抛),
//   imageRed=goldState?zl_hd_2:zl_hd_4,
//   imgGold 灰滤镜=!goldState, pbTaskInt
//   maximum=下一级 accumulate/value=
//   score/labelFunction「t/e」, redDot
//   param=warActId, pageNums=ceil(行数/7)
//   分页字典重建, initWarData: crrentPage
//   =findAwardArr (先找 state/state1==2
//   可领页取小, 再找 state==0 且有
//   rewardA / goldState 时 state1==0 页,
//   都没有 0; goldState 假时不看 state1),
//   warAwardArr 换该页, setPageBtnState
//   (首页隐左/末页隐右, 只显隐不夹页码;
//   prePage/nextPage 无夹取, 页码越界
//   warAwardPageDic[页] undefined 时
//   updateWarData 列表清空)。changeMoney:
//   有 payer 时 warNum=NumericalIcon[20]
//   名「战令币」+":"+千分位(getWar-
//   Currency), 无 payer 文案「0」(无名)。
//   updateShopList: shopType==6 才换表。
//   updateBuyGoods([shopId,limit,count,
//   buyCount]): limit>0 且 count>0 时按
//   shopId 改 buyCountNum/buyLimitNum
//   整表 replaceAll 首中 break; shopId>0
//   且批量购买窗开着则关它。onBarItemTap:
//   warTaskArr 清空+scroller 停动画回顶+
//   lastIndex=itemIndex+send_25_2(item.ID)
//   +initWarTaskData。initWarTaskData:
//   getWarTaskIndex 按 lastIndex 在
//   tabBarMenu 虚拟项里找 tabConf (找不到
//   undefined.ID 抛), warTaskArr=
//   getTaskCnfList(ID), pbTask maximum=
//   首行 UpperLimit[0] (空表 undefined),
//   value=getTaskDayScore (state==2 行
//   GiftTable[0].count 求和), lbTaskDesc=
//   tabConf.describe。onClick: btnClose
//   关窗; btnActVoucher 开黄金凭证窗;
//   btnGetCredit 先手动切三组显隐再
//   selectIdx=1+updateView (重复赋值照录);
//   btnOnekeyGet 背包检查 (setConf.
//   bagremain→BagRemainConfig, 缺行静默)
//   过 send_25_1(actId,cWarOneKeyGetAward)
//   无参数数组, 不过提示 bagtips;
//   btnFastBuy actInfo.info.tokenLv 无
//   守卫 (actInfo 空抛), >=满级提示
//   「当前已满级！」否则开买等级窗;
//   btnLeft/Right 翻页。close: 解绑
//   tabBarMenu+八钮, 关黄金凭证窗,
//   warAwardPageDic wipe, 两表 removeAll
//   置 null, MouseScroller 解绑两
//   scroller, removeConfig, 买等级窗开着
//   则关, super+$onClose。
// - ActivityWarButtonSkin (130x40, EXML 1/
//   JS 0): com_yeqian_6 底+com_yeqian_7
//   down 显 (visible.up=false)/labelDisplay
//   空/redDot 隐。宿主 app.ActivityWarTask-
//   TabItemView (tabBarMenu 渲染器):
//   dataChanged labelDisplay=tabname,
//   redDot.param=ID+findActRedState+
//   post_25_4 (data 缺失 tabname 抛)。
// - ActivityWarItemViewSkin (79x359,
//   EXML 1/JS 0): lbTitle「一级」/
//   itemCommon ItemBase/imgCommon
//   zl_t_yihuode 隐/groupCommon/
//   iconCommonLock zl_iconzw 隐/itemGold/
//   imgGold 隐/groupGold/iconGoldLock。
//   宿主 app.ActivityWarItemView:
//   childrenCreated 两特效 MovieClip
//   (goodsGoldMc/goodsCommondMc 拼写照录,
//   x=y 自赋值恒 0, ADD 混合, 挂
//   groupGold/groupCommon), 两格点击
//   绑定, 两锁先隐。dataChanged:
//   lbTitle=tokenlevel+"级", rewardA/B
//   缺失锁显, itemCommon.data=rewardA[0]
//   (缺失 null), itemGold.data=rewardB[0],
//   特效播=state/state1==2 且有奖励
//   (playFileEff RES_DIR_EFF+"zl" 循环),
//   imgCommon/imgGold 显=state/state1==1
//   (已领取), itemGold 灰=!goldState。
//   onClick: 普通格 state!=2 直接 return,
//   黄金格 state1!=2 return; 背包检查
//   (setConf.bagremain) 过 send_25_1
//   (data.Id,cWarGetAward,[1|2,token-
//   level]), 不过提示 bagtips, 配置缺行
//   静默。$onRemoveFromStage: 两特效
//   回池销毁置 null, 解绑两格,
//   itemData=null。
// - ActivityWarTaskItemViewSkin (703x115,
//   EXML 1/JS 0): apay_liebiao_bg 底/
//   goButton「前   往」/redDot 隐/
//   receiveImg zl_t_yiwancheng 隐 (宿主
//   从不赋值, 恒隐照录)/lbTitle 静态
//   「沙巴克攻城：100000/100000」/
//   lbScoreName「积分：」/lbScore「1000」/
//   lbDesc。宿主 app.ActivityWarTaskItem-
//   View: dataChanged rate>=value 时
//   颜色 0x28ee01 且显示 rate 夹到 value,
//   否则 0xe50000; state0 goButton
//   「前往」可用 redDot 隐, state1
//   「领取」可用 redDot 显, 其余
//   「已完成」禁用 redDot 隐;
//   NumericalIcon[GiftTable[0].type]
//   查了丢弃; lbScoreName="积分：",
//   lbScore=GiftTable[0].count (数字直赋),
//   lbDesc=describe, lbTitle textFlow=
//   name+"：|C:颜色&T:rate/value|"。
//   onTouch: state0 且有 buttonUI:
//   sectionOpenDay<openday 开提示窗
//   (openday) 否则 openView(buttonUI):
//   type1 开 param1, type2 开 param1+
//   param2, type3 开 param1 带参 param2,
//   type4 sendGuildInfo(true), 其余无事
//   (param 空守卫照录); state0 无
//   buttonUI: 提交道具 data.data[0],
//   确认文案「是否提交」+名+"*"+over-
//   Length(count)+"？", PropValue 时比
//   属性值 (真实配置 PropValue 0 行),
//   否则比拥有数 MPDpiB(type,id), 不足
//   提示「|C:0xff7700&T:%s数量不足|」
//   return, 足确认后 send_25_1(ID,
//   cWarTask,[taskID]); state!=0 (含
//   state2 已完成, 钮禁用点不到) 直接
//   send_25_1(ID,cWarGetTaskScore,
//   [taskID]) 无确认。$onRemoveFromStage
//   解绑+itemData=null。
// - ActivityWarGiftAdvViewSkin (315x405,
//   EXML 0/JS 1): dragDropUI 是 Image
//   zl_bgk1 (UIViewFrame 版被注释掉)/
//   zl_pzp2 图/btnBuy1「购买」/lbGoldDesc
//   空宽199/lbGoldCost「6660元宝」/
//   closeBtn。宿主 app.ActivityWarGift-
//   AdvView: initUI 只观察 post_25_2/
//   post_25_4→initData (open 不调
//   initData, 首开靠回包; open 只绑
//   btnBuy1/closeBtn)。initData:
//   actInfo.info 缺失整段跳过残留;
//   warNum/goldState 取出, extrState
//   读了丢弃; btnBuy1.enabled=!goldState,
//   label=goldState?「已购买」:「购买」;
//   setConf=ActivitysetConfig[warActId]
//   [warNum] (缺行 rewardBdescribe 抛),
//   lbGoldDesc textFlow=rewardBdescribe,
//   lbGoldCost=rewardBPrice.count+
//   convertItemIcon(rewardBPrice).name
//   (中间 rewardCPrice 合计三元算了被
//   逗号表达式丢弃, convertItemIcon
//   (rewardCPrice) 也调了丢弃, 照录)。
//   onClick btnBuy1: 确认文案「花费」+
//   lbGoldCost+「购买」+「黄金凭证奖励」
//   确认后 send_25_1(setConf.ID,cWarBuy,
//   [2]) (setConf 未赋值时确认回调抛);
//   closeBtn 关窗。close 解绑两钮+
//   super+$onClose (无 dragDropUI 销毁,
//   它是 Image)。
// - ActivityWarGiftAdvGoodsViewSkin
//   (576x452, EXML 0/JS 1): dragDropUI
//   UIViewFrame default12/apay_tab_bg/
//   btnCannel「取消」/btnBuy「购买」/bg/
//   lbTitle「购买11级可以获得以下奖励！」
//   /lbBuyDesc「购买X级后战令可提升至
//   XX级」/lbCost「6660元宝」/btnSub/
//   btnAdd/lbCount「100」/list
//   ItemBaseSkin。宿主 app.ActivityWar-
//   GiftAdvGoodsView: initUI 框标题
//   「购买等级」, itemArr+list 渲染器
//   ItemBase, 观察 post_25_2/post_25_4→
//   initData。open 只绑四钮不调 initData。
//   initData: actId=warActId, actInfo
//   .info 缺失跳过; currentLv=tokenLv,
//   lbCount="1" (每次回包重置),
//   currentLv>=满级直接关窗 return,
//   否则 showDesc。showDesc: e=lbCount,
//   i=e+currentLv, lbTitle textFlow=
//   「购买%s级可以获得以下奖励！」%e,
//   lbBuyDesc=「购买%s级可提升至%s级！」
//   %e%i, lbCost=getLvMoney(currentLv,i)
//   +"元宝" (ceil((accumulate(i)-score)
//   /proportion)), itemArr=getLvAward
//   (tokenlevel 在 (currentLv,i] 的
//   rewardA[0], goldState 时加
//   rewardB[0])。addLv: actInfo.info
//   缺失无事; e+currentLv>=满级 return
//   (目标级靠 lbCount 本身可达满级,
//   再加不动), 否则 e++ 刷新。subLv:
//   e<=1 无事否则 e-- 刷新 (不查
//   actInfo, showDesc 内 getLvMoney
//   解引用 actInfo.info.score 可抛)。
//   onClick btnBuy: 确认文案「花费」+
//   lbCost+「购买」+lbCount+"级"+
//   「玛法战令」, 确认后 send_25_1
//   (actId,cWarBuyLv,[e])。close 解绑
//   四钮+super+$onClose+框销毁置 null+
//   itemArr removeAll 置 null, 主窗未开
//   时 removeConfig。
// - ActivityWarGiftGoodsViewSkin (576x452,
//   EXML 0/JS 1): dragDropUI default12/
//   btnCannel·btnBuy 均 visible=false
//   (死钮)/lbTitle「购买至尊凭证可以
//   直接获得以下所有奖励！」绿字/list。
//   宿主 app.ActivityWarGiftGoodsView
//   死宿主 (无人 open): initUI 框标题
//   「至尊凭证奖励」, list 渲染器
//   ItemBase (不建 dataProvider);
//   open 只绑两死钮不调 initData;
//   initData 无调用方: list.dataProvider
//   =configList[0].data.rewardC 的
//   ArrayCollection (真实 Activity14
//   配置 rewardC 0 行, 恒 undefined
//   集合; configList 空 [0].data 抛)。
//   onClick btnBuy (点不到): 背包检查
//   用 setConf.VIPbagremain (与别处
//   bagremain 不同照录), 价格文案
//   rewardBPrice.count+convertItemIcon
//   (rewardCPrice).name (B 价 C 名错配
//   照录), 确认后 send_25_1(this.actId
//   从未赋值 undefined,cWarBuy,[3])。
//   close 解绑+框销毁。
// - WarShopItemViewSkin (271x136, EXML 0/
//   JS 0): gp/bg shop_bg1/shopItemNameLb
//   「绑定金币」/surplusCountLb(numTxt+
//   numLb 空)/goodsItem source11027/
//   countLb「10」。死皮肤: 主窗 gList
//   itemRendererSkinName 写的是
//   ShopItemViewSkin (224x143, 部件 id
//   全同), 渲染器 WarShopItemView 实际
//   套 ShopItemViewSkin, 本皮肤无人引用
//   照录; 宿主赋值规则两皮肤通用。
//   宿主 app.WarShopItemView:
//   childrenCreated hot ShopHotView
//   (0,0)+buyBtn ShopBuyBtnView
//   (111,85) 代码添加 (皮肤无此二件),
//   buyBtn 点击+goodsItem 鼠标进出
//   绑定。dataChanged: data 空整段跳过
//   残留; buyLimitNum==0 剩余组隐
//   numLb="", 否则 numTxt「剩余次数：」
//   显, buyLimitNum==-1 numLb="" 否则
//   buyLimitNum-buyCountNum; conf=
//   findShopCnf(shopId,shopType,shop-
//   SmallType), buyBtn.labelDisplay=
//   overLength(price.count), buyBtn
//   .iconDisplay=convertItemIcon(price)
//   .icon, countLb=overLength(shop.count)
//   (conf 缺失三处赋 false 照录),
//   item.moneyType=NumericalIcon[price
//   .type].name, item.id 同表 id,
//   item.price/count/type, batchbuy=
//   conf.batchbuy (conf 缺失此处抛,
//   前面 e&& 守卫白做照录); buySell==0
//   hot 隐, 否则 hot 显且 buySell 原地
//   改写 (<10 改 10), %10==0 或 >=100
//   setState(true)+setOddNum(buySell),
//   否则 setState(false)+setDualNum
//   (buySell 字符串前两字); findItemIcon
//   有行 goodsItem.source=icon,
//   shopItemNameLb=item.name=name, 无行
//   shopItemNameLb=「|C:0xff7700&T:
//   配置错误|」原文 (普通 text 不解析
//   照录)。onClick: batchbuy 时 numLb
//   空→-1, ==0 提示「已达到每日次数
//   上限！」, 否则开 ShopBatchBuyView
//   (shopId,6,1,剩余); 非批量确认文案
//   「花费」+overLength(price)+moneyType
//   +「购买」+name+"*"+overLength(count),
//   item.id 为 3 或 4 才弹确认, 否则
//   直接 sendBuyShop(6,1,shopId,0)。
//   mouseMove: OUT 关 tips, OVER 时
//   item.type>0 直接 return, StdItems
//   [itemId] 有行开装备/时装 tips
//   (fashionTips 决定)。$onRemoveFrom-
//   Stage 只调 super 不解绑 (重挂重复
//   绑定照录); destroy 解绑三处+hot/
//   buyBtn 销毁+gp 子件全摘。
// 数据层 app.ActivityWarData:
// - getConfigList: Activity14Config
//   [warActId][warNum] 逐行 {data,state,
//   state1,goldState}, state/state1 来自
//   findWarActInfo(Id,tokenlevel) (warArr
//   按 lv 查, 查不到 null.state 抛)。
// - getWarMaxLv: configList 末行
//   tokenlevel (空表先重建, 仍空抛)。
// - getTaskCnfList(actId): 活动信息缺失
//   返回 [], 否则 Activity15Config
//   [actId][warNum] 逐行 {data,rate,
//   state} (findActInfo 按 taskID 查
//   taskArr index, 查不到抛)。
// - findActRedState(param): 数组逐个查
//   redDot 首中 1, 单值 Number(param)
//   查, 否则 0。
// - removeConfig: configList=[]。
// 真实配置 (check 注入不入仓):
// Activity14Config act50/55/59 各 warNum1
// 60 行 tokenlevel1-60 (rewardA 153 行/
// rewardB 180 行/rewardC 0 行);
// ActivitysetConfig 同 act 行 proportion6
// rewardBPrice 180元宝/rewardCPrice
// 1800元宝/bagremain10/VIPbagremain10,
// 任务 act 行只有 ID/openday/number;
// Activity15Config 九 act (51/53/54/56/
// 57/58/60/61/62) 共 107 行 (buttonUI
// 83/data 提交 24/PropValue 0);
// Activity14tabConfig 九行页签;
// ShopConfig[6][1] 13 行战令币价;
// BagRemainConfig[10] bagremain[0,16,16];
// NumericalIcon[20] 战令币/[4] 元宝。
// 未核清: qYVI textFlow 内层、ItemBase
// 项渲染、setTitle 落点、HFTK 观察去重、
// MouseScroller 内层、CautionView 回调、
// RedDotControl 内层、MovieClip 特效
// 资源、ShopHotView/ShopBuyBtnView
// 内层、convertItemIcon/findShopCnf/
// findItemIcon/getBagCapacity/MPDpiB
// 内层、getWarCurrency 来源、RuleTips-
// Button 内层、warActId 协议来源帧。
import { resolveSource } from "./exml.mjs";
import { bagMoneyText } from "./bag_skin_data.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null,
    extra = {}) =>
  ({ source, text, visible, ...extra });

export const ACTIVITY_WAR_TEXT = {
  tabs: ["奖励", "任务", "商店"], // War_Text0
  taskTabs: ["每日任务", "每日挑战",
    "活动达人", "斩妖除魔"], // War_Text1
  buyLvTitle: "购买%s级可以获得以下奖励！",
  buyLvDesc: "购买%s级可提升至%s级！",
  supremeTitle: "至尊凭证奖励", // War_Text10
  supremeDesc:
    "购买至尊凭证可以直接获得以下所有奖励！",
  goldReward: "黄金凭证奖励", // War_Text14
  buyLv: "购买等级", // War_Text15
  submit: "是否提交", // War_Text16
  warName: "玛法战令", // War_Text17
  go: "前往", // War_Text18
  done: "已完成", // War_Text19
  notEnough: "|C:0xff7700&T:%s数量不足|",
  openDayTips:
    "开服第%s天才开启该任务，请耐心等待。",
  maxLv: "当前已满级！", // War_Text22
  bought: "已购买", // Wlelfare_Text6
  buy: "购买", // System45
  tipsTitle: "提示", // System61
  remainTime: "剩余时间：", // Common_65
  yuanbao: "元宝", // CURRENCY_NAME_2
  cost: "花费", // Shop_Buy_Item_txt
  limitTxt: "|C:0xff7700&T:已达到每日次数上限！|",
  claim: "领取", // Achievement_GetText
  score: "积分", // FuBen_Text8
  configError: "|C:0xff7700&T:配置错误|",
  remainCount: "剩余次数：", // Common_62
  levelSuffix: "级", // Common_1
  warCurrencyName: "战令币", // NumericalIcon[20]
  cancel: "取消",
};
export const ACTIVITY_WAR_OPERATE = {
  cWarBuy: 18, cWarBuyLv: 19, cWarTask: 20,
  cWarOneKeyGetAward: 21, cWarGetAward: 22,
  cWarGetTaskScore: 23,
};

// 合成样本 (结构仿配置/活动信息形状, 非真实
// 数据; 真实 Activity14/15/set/tab/Shop
// 配置 check 时注入)。
const sampleRows = (n) => Array.from(
  { length: n }, (_, i) => ({
    Id: 50, tokenlevel: i + 1,
    accumulate: 200 * (i + 1),
    rewardA: [{ id: 302, type: 0, count: 1 }],
    rewardB: [{ id: 299, type: 0, count: 1 }],
  }));
export const ACTIVITY_WAR_SAMPLE_DATA = {
  actId: 50,
  actInfo: {
    endTime: 2000000000,
    info: { tokenLv: 3, score: 350, warNum: 1,
      goldState: 0, extrState: 0,
      warArr: sampleRows(14).map((r) => ({
        lv: r.tokenlevel,
        state: r.tokenlevel < 3 ? 1
          : r.tokenlevel === 3 ? 2 : 0,
        state1: r.tokenlevel < 3 ? 1
          : r.tokenlevel === 3 ? 2 : 0 })),
      taskArr: [{ index: 1, rate: 1, state: 1 },
        { index: 2, rate: 0, state: 0 }] },
  },
  configRows: sampleRows(14),
  setConf: { ID: 50, proportion: 6,
    bagremain: 10, VIPbagremain: 10,
    rewardBdescribe:
      "激活【白卡会员】方可购买【黄金凭证】",
    rewardBPrice: { id: 4, type: 4, count: 180 },
    rewardCPrice: { id: 4, type: 4, count: 1800 } },
  tabList: [
    { ID: 51, tabname: "每日任务",
      describe: "今日任务积分" },
    { ID: 53, tabname: "活动达人",
      describe: "本期任务积分" },
    { ID: 54, tabname: "斩妖除魔",
      describe: "本期任务积分" }],
  taskRows: [
    { ID: 51, taskID: 1, name: "膜拜", value: 1,
      describe: "完成1次膜拜", openday: 1,
      GiftTable: [{ id: 17, type: 17, count: 50 }],
      UpperLimit: [400],
      buttonUI: { type: 3,
        param1: "app.ActivityCopiesWin",
        param2: [0] } },
    { ID: 51, taskID: 2, name: "捐献物品",
      value: 300, describe: "捐献300张凭证",
      openday: 1,
      GiftTable: [{ id: 17, type: 17, count: 300 }],
      UpperLimit: [400],
      data: [{ id: 838, type: 0, count: 300 }] }],
  shopRow: { shopId: 76, shopType: 6,
    shopSmallType: 1, buyLimitNum: 5,
    buyCountNum: 2, buySell: 30 },
  shopConf: { batchbuy: 0,
    price: { id: 20, type: 20, count: 90 },
    shop: { id: 42, type: 0, count: 1 } },
  shopItemIcon: { id: 42, icon: 11027,
    name: "合成战令商品" },
  serverTimeSec: 1999000000,
  warCurrency: 12345,
};

export const ACTIVITY_WAR_SKINS = {
  ActivityWarViewSkin: S(1027, 690,
    "app.ActivityWarView", 0, 1, {
      dragDropUI: P("apay_bg2_png"),
      titleImg: P("zl_biaoti"),
      rewardButton: P(null, null, null,
        { label: "奖励", state: "up" }),
      taskButton: P(null, null, null,
        { label: "任务", state: "up" }),
      tabBarMenu: P(null, null, false,
        { height: 0 }),
      shopButton: P(null, null, null,
        { label: "商店", state: "up" }),
      rewardDot: P(null, null, false),
      taskDot: P(null, null, false),
      group_award: P(),
      imageBlue: P("zl_hd_1"),
      imageRed: P("zl_hd_2"),
      imgGold: P("war_json.zl_p_2"),
      listWar: P(),
      btnActVoucher: P(null, null, null,
        { label: "激活凭证" }),
      btnGetCredit: P(null, null, null,
        { label: "获取积分" }),
      btnFastBuy: P(null, null, null,
        { label: "快捷购买" }),
      btnOnekeyGet: P(null, null, null,
        { label: "一键领取" }),
      btnLeft: P(null, null, null, { label: "" }),
      redDot: P(null, null, false),
      btnRight: P(null, null, null, { label: "" }),
      lbTimer: P(null, "剩余时间：12天12时12分"),
      lbVoucherLv: P(null, "100"),
      btnHelp: P(null, null, null,
        { label: "Button", ruleId: 75 }),
      pbTaskInt: P(null, null, null,
        { value: 50, maximum: null }),
      group_task: P(null, null, false),
      scroller: P(), list_task: P(),
      lbTaskDesc: P(null, "今日任务积分"),
      pbTask: P(null, null, null,
        { value: 50, maximum: null }),
      btnHelp0: P(null, null, null,
        { label: "Button", ruleId: 76 }),
      group_shop: P(null, null, false),
      scrollerShop: P(), gList: P(),
      warNum: P(null, "56565"),
      btnClose: P(null, null, null, { label: "" }),
    }),
  ActivityWarButtonSkin: S(130, 40,
    "app.ActivityWarTaskTabItemView", 1, 0, {
      labelDisplay: P(null, ""),
      redDot: P(null, null, false),
    }),
  ActivityWarItemViewSkin: S(79, 359,
    "app.ActivityWarItemView", 1, 0, {
      lbTitle: P(null, "一级"),
      itemCommon: P(), imgCommon: P("zl_t_yihuode",
        null, false),
      groupCommon: P(),
      iconCommonLock: P("zl_iconzw", null, false),
      itemGold: P(), imgGold: P("zl_t_yihuode",
        null, false),
      groupGold: P(),
      iconGoldLock: P("zl_iconzw", null, false),
    }),
  ActivityWarTaskItemViewSkin: S(703, 115,
    "app.ActivityWarTaskItemView", 1, 0, {
      goButton: P(null, null, null,
        { label: "前   往", enabled: true }),
      redDot: P(null, null, false),
      receiveImg: P("zl_t_yiwancheng", null, false),
      lbTitle: P(null, "沙巴克攻城：100000/100000"),
      lbScoreName: P(null, "积分："),
      lbScore: P(null, "1000"),
      lbDesc: P(null, "已连续登录5/5天"),
    }),
  ActivityWarGiftAdvViewSkin: S(315, 405,
    "app.ActivityWarGiftAdvView", 0, 1, {
      dragDropUI: P("zl_bgk1"),
      btnBuy1: P(null, null, null,
        { label: "购买", enabled: true }),
      lbGoldDesc: P(null, ""),
      lbGoldCost: P(null, "6660元宝"),
      closeBtn: P(null, null, null, { label: "" }),
    }),
  ActivityWarGiftAdvGoodsViewSkin: S(576, 452,
    "app.ActivityWarGiftAdvGoodsView", 0, 1, {
      dragDropUI: P(),
      btnCannel: P(null, null, null,
        { label: "取消" }),
      btnBuy: P(null, null, null, { label: "购买" }),
      bg: P("com_bg_kuang_xian2"),
      lbTitle: P(null, "购买11级可以获得以下奖励！"),
      lbBuyDesc: P(null, "购买X级后战令可提升至XX级"),
      lbCost: P(null, "6660元宝"),
      btnSub: P(null, null, null, { label: "" }),
      btnAdd: P(null, null, null, { label: "" }),
      lbCount: P(null, "100"),
      list: P(),
    }),
  ActivityWarGiftGoodsViewSkin: S(576, 452,
    "app.ActivityWarGiftGoodsView", 0, 1, {
      dragDropUI: P(),
      btnCannel: P(null, null, false,
        { label: "取消" }),
      btnBuy: P(null, null, false,
        { label: "购买" }),
      bg: P("com_bg_kuang_xian2"),
      lbTitle: P(null,
        "购买至尊凭证可以直接获得以下所有奖励！"),
      list: P(),
    }),
  WarShopItemViewSkin: S(271, 136,
    "app.WarShopItemView", 0, 0, {
      gp: P(), bg: P("shop_bg1"),
      shopItemNameLb: P(null, "绑定金币"),
      surplusCountLb: P(), numTxt: P(null, ""),
      numLb: P(null, ""),
      goodsItem: P("11027"), countLb: P(null, "10"),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(ACTIVITY_WAR_SKINS))
  WANT[name] = Object.keys(meta.parts);

const replaceAllS = (tpl, vals) => {
  let out = tpl;
  for (const v of vals) out = out.replace("%s", `${v}`);
  return out;
};
function overLength(count) {
  const n = count ?? 0;
  if (n < 1e5) return `${Math.floor(n)}`;
  if (n > 1e8) return `${Math.floor((n / 1e8) * 10) / 10}亿`;
  return `${Math.floor((n / 1e4) * 10) / 10}万`;
}
// DateUtils.format_18_1 原算法
export function activityWarTimerText(sec) {
  const ms = 1000 * sec;
  const day = Math.floor(ms / 86400000);
  let rest = ms - day * 86400000;
  const hour = Math.floor(rest / 3600000);
  rest -= hour * 3600000;
  const min = Math.floor(rest / 60000);
  return day > 0
    ? `${day}天${hour}时${min}分`
    : `${hour}时${min}分`;
}

// ---- 数据层 ActivityWarData 推导 ----
export function activityWarConfigList(rows, actInfo) {
  const warArr = actInfo?.info?.warArr;
  return (rows ?? []).filter(Boolean).map((data) => {
    const found = warArr?.find(
      (w) => w.lv === data.tokenlevel) ?? null;
    // 旧: findWarActInfo(...).state, 查不到抛
    return { data, state: found.state,
      state1: found.state1,
      goldState: actInfo.info.goldState };
  });
}
export function activityWarTaskList(rows, actInfo) {
  if (!actInfo?.info) return [];
  const taskArr = actInfo.info.taskArr;
  return (rows ?? []).filter(Boolean).map((data) => {
    const found = taskArr?.find(
      (w) => w.index === data.taskID) ?? null;
    return { data, rate: found.rate,
      state: found.state };
  });
}
export function activityWarMaxLv(configList) {
  return configList[configList.length - 1]
    .data.tokenlevel;
}
export function activityWarLvAward(
    configList, currentLv, targetLv, goldState) {
  const out = [];
  for (const row of configList ?? []) {
    if (row.data.tokenlevel > currentLv
        && row.data.tokenlevel <= targetLv) {
      if (row.data.rewardA)
        out.push(row.data.rewardA[0]);
      if (row.data.rewardB && goldState)
        out.push(row.data.rewardB[0]);
    }
  }
  return out;
}
export function activityWarLvMoney(
    configList, targetLv, score, proportion) {
  const found = (configList ?? []).find(
    (r) => r.data.tokenlevel === targetLv) ?? null;
  return Math.ceil(
    (found.data.accumulate - score) / proportion);
}
export function activityWarFindAwardPage(
    pages, goldState) {
  let t = -1, e = -1;
  for (const [page, rows] of Object.entries(pages)) {
    for (const row of rows) {
      if (row.state === 2 && t < 0) t = Number(page);
      if (goldState && row.state1 === 2 && e < 0)
        e = Number(page);
    }
  }
  if (t > -1 || e > -1)
    return t > -1 && e > -1
      ? Math.min(t, e) : Math.max(t, e);
  for (const [page, rows] of Object.entries(pages)) {
    for (const row of rows) {
      if (row.state === 0 && row.data.rewardA && t < 0)
        t = Number(page);
      if (goldState && row.state1 === 0 && e < 0)
        e = Number(page);
    }
  }
  return t === -1 && e === -1 ? 0
    : t > -1 && e > -1
      ? Math.min(t, e) : Math.max(t, e);
}
export function activityWarRedState(param, infos) {
  const check = (id) => infos?.[id]?.redDot;
  if (Array.isArray(param)) {
    for (const id of param)
      if (check(id)) return 1;
  } else if (check(Number(param))) return 1;
  return 0;
}
export function activityWarOpenCheck(warActId, actInfo) {
  return warActId !== 0 && !!actInfo;
}
export function activityWarRuleIconState(
    warActId, actInfo, warViewOpen) {
  if (warActId !== 0) {
    if (actInfo) return { show: true, closeWarView: false };
    return { show: false,
      closeWarView: !!warViewOpen };
  }
  return { show: false, closeWarView: false };
}

// ---- 项赋值 ----
export function activityWarTabAssignment(tab) {
  return { kind: "warTab", ID: tab?.ID ?? null,
    label: tab?.tabname, // 缺失旧抛由调用方记
    redDotParam: tab?.ID ?? null,
    redDotFn: "ActivityWarData.findActRedState",
    redDotMsg: "TQkyOx.post_25_4" };
}
export function activityWarItemAssignment(row) {
  const data = row?.data ?? {};
  const common = data.rewardA?.[0] ?? null;
  const gold = data.rewardB?.[0] ?? null;
  return { kind: "warItem",
    tokenlevel: data.tokenlevel ?? null,
    Id: data.Id ?? null,
    title: `${data.tokenlevel}${ACTIVITY_WAR_TEXT.levelSuffix}`,
    common, gold,
    commonLock: common == null,
    goldLock: gold == null,
    commonEff: row?.state === 2 && common != null,
    goldEff: row?.state1 === 2 && gold != null,
    imgCommonVisible: row?.state === 1,
    imgGoldVisible: row?.state1 === 1,
    goldGray: !row?.goldState,
    state: row?.state ?? null,
    state1: row?.state1 ?? null };
}
export function activityWarTaskAssignment(row) {
  const data = row?.data ?? {};
  const value = data.value;
  let rate = row?.rate, color = 2682369;
  if (rate >= value) { color = 2682369; rate = value; }
  else color = 15007744;
  const state = row?.state;
  return { kind: "warTask", ID: data.ID ?? null,
    taskID: data.taskID ?? null, state: state ?? null,
    rate, value, color,
    buttonLabel: state === 0 ? ACTIVITY_WAR_TEXT.go
      : state === 1 ? ACTIVITY_WAR_TEXT.claim
      : ACTIVITY_WAR_TEXT.done,
    buttonEnabled: state === 0 || state === 1,
    redDotVisible: state === 1,
    receiveImgVisible: false, // 宿主从不赋值
    scoreName: `${ACTIVITY_WAR_TEXT.score}：`,
    score: data.GiftTable?.[0]?.count,
    desc: data.describe,
    titleFlow: `${data.name}：|C:${color}&T:${rate}/${value}|` };
}
export function activityWarShopAssignment(
    data, conf, itemIcon, priceIcon) {
  if (data == null) return null;
  const limit = data.buyLimitNum;
  const out = { kind: "warShop",
    shopId: data.shopId ?? null,
    numVisible: limit !== 0,
    numTxt: limit === 0 ? null
      : ACTIVITY_WAR_TEXT.remainCount,
    numLb: limit === 0 ? ""
      : limit === -1 ? ""
      : `${limit - data.buyCountNum}`,
    buyLabel: conf
      ? overLength(conf.price.count) : false,
    buyIcon: conf
      ? `${priceIcon?.icon}` : false,
    countLb: conf
      ? overLength(conf.shop.count) : false,
    moneyType: conf ? priceIcon?.name : false,
    priceId: conf ? priceIcon?.id : false,
    price: conf ? conf.price.count : false,
    count: conf ? conf.shop.count : false,
    itemType: conf ? conf.shop.type : false,
    batchbuy: undefined, // conf 缺失旧在此抛
    hotVisible: false, hotState: null,
    hotNum: null, buySell: data.buySell,
    goodsSource: null, itemId: null,
    name: null, nameIsConfigError: false };
  out.batchbuy = conf.batchbuy;
  if (data.buySell === 0) {
    out.hotVisible = false;
  } else {
    out.hotVisible = true;
    out.buySell = data.buySell < 10
      ? 10 : data.buySell;
    if (out.buySell % 10 === 0 || out.buySell >= 100) {
      out.hotState = true;
      out.hotNum = out.buySell;
    } else {
      out.hotState = false;
      const s = `${out.buySell}`.split("");
      out.hotNum = [s[0], s[1]];
    }
  }
  if (itemIcon) {
    out.itemId = itemIcon.id;
    out.goodsSource = `${itemIcon.icon}`;
    out.name = itemIcon.name;
  } else {
    out.name = ACTIVITY_WAR_TEXT.configError;
    out.nameIsConfigError = true;
  }
  return out;
}

export function activityWarSkinData({
  skin = "ActivityWarViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = ACTIVITY_WAR_SKINS[skin]
    ?? ACTIVITY_WAR_SKINS.ActivityWarViewSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    title: null, configCounts: null,
    actId: null, selectIdx: 0, lastIndex: 0,
    crrentPage: 0, pageNums: 7, pageCount: 7,
    pageContentLen: 60,
    actInfo: null, configList: null, setConf: null,
    tabList: null, taskList: null, shopList: null,
    warItems: null, taskItems: null, tabItems: null,
    shopItems: null, listItems: null,
    currentLv: null, itemData: null,
    cautionText: null, closed: false,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        label: d.label ?? null,
        name: null,
        enabled: d.enabled ?? null,
        textColor: d.textColor ?? null,
        state: d.state ?? null, textFlow: null,
        height: d.height ?? null,
        value: d.value ?? null,
        maximum: d.maximum ?? null,
        filters: null, ruleId: d.ruleId ?? null };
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
  if (params.actId !== undefined) st.actId = params.actId;
  if (params.actInfo !== undefined)
    st.actInfo = params.actInfo;
  if (params.setConf !== undefined)
    st.setConf = params.setConf;
  if (params.tabList !== undefined)
    st.tabList = params.tabList;
  if (params.shopList !== undefined)
    st.shopList = params.shopList;

  const buildConfigList = () => {
    // 旧 getConfigList: 配置行+warArr 推导
    try {
      st.configList = activityWarConfigList(
        params.configRows ?? [], st.actInfo);
    } catch {
      throwAt("getConfigList:findWarActInfo.state");
      st.configList = [];
    }
    return st.configList;
  };
  const ensureConfigList = () =>
    st.configList ?? buildConfigList();
  const bagCheck = (remainKey) => {
    // 返回 true 过 / false 不过已提示 / null 静默
    const conf = params.bagRemainConf;
    if (!conf) { pend("bagRemainConfInner"); return null; }
    if (params.bagOk) return true;
    eff(`tip:${conf.bagtips}`);
    return false;
  };

  // ---- ActivityWarView ----
  const setPageBtnState = () => {
    if (st.crrentPage === 0)
      setPart("btnLeft", { visible: false });
    if (st.crrentPage + 1 === st.pageNums)
      setPart("btnRight", { visible: false });
    if (st.crrentPage > 0)
      setPart("btnLeft", { visible: true });
    if (st.crrentPage + 1 < st.pageNums)
      setPart("btnRight", { visible: true });
  };
  const warPages = () => {
    const pages = {};
    const rows = st.configList ?? [];
    for (let a = 0; a < st.pageNums; a++)
      pages[a] = rows.slice(a * st.pageCount,
        (a + 1) * st.pageCount);
    return pages;
  };
  const setWarAwardPage = () => {
    if (!st.actInfo?.info) return;
    ensureConfigList();
    const info = st.actInfo.info;
    setPart("lbVoucherLv", { text: `${info.tokenLv}` });
    const maxLv = (() => {
      try { return activityWarMaxLv(st.configList); }
      catch { return null; }
    })();
    const nextLv = info.tokenLv === maxLv
      ? info.tokenLv : info.tokenLv + 1;
    const next = st.configList.find(
      (r) => r.data.tokenlevel === nextLv) ?? null;
    setPart("imageRed", {
      source: info.goldState ? "zl_hd_2" : "zl_hd_4" });
    setPart("imgGold", {
      filters: info.goldState ? null : "ARRAY_GRAY_FILTER" });
    mark("redDot");
    eff(`redDot.param=${st.actId}`
      + "+findActRedState+post_25_4");
    if (!next) {
      throwAt("setWarAwardPage:getFindlvItem.data");
      return;
    }
    setPart("pbTaskInt", {
      maximum: next.data.accumulate,
      value: info.score });
    st.pageContentLen = st.configList.length;
    st.pageNums = Math.ceil(
      st.pageContentLen / st.pageCount);
    st.crrentPage = activityWarFindAwardPage(
      warPages(), info.goldState);
    st.warItems = (warPages()[st.crrentPage] ?? [])
      .map(activityWarItemAssignment);
    st.listItems = st.warItems;
    mark("listWar");
    setPageBtnState();
  };
  const initWarTaskData = () => {
    const tab = (st.tabList ?? [])[st.lastIndex] ?? null;
    if (!tab) {
      throwAt("initWarTaskData:getWarTaskIndex.ID");
      return;
    }
    try {
      st.taskList = activityWarTaskList(
        params.taskRows ?? [], params.taskActInfo
          ?? st.actInfo);
    } catch {
      throwAt("getTaskCnfList:findActInfo.rate");
      st.taskList = [];
    }
    st.taskItems = st.taskList.map(
      activityWarTaskAssignment);
    st.listItems = st.taskItems;
    mark("list_task");
    const first = st.taskList[0] ?? null;
    setPart("pbTask", {
      maximum: first ? first.data.UpperLimit[0]
        : undefined,
      value: st.taskList
        .filter((r) => r.state === 2)
        .reduce((sum, r) =>
          sum + r.data.GiftTable[0].count, 0) });
    setPart("lbTaskDesc", { text: tab.describe });
  };
  const updateData = () => {
    if (st.selectIdx === 0) {
      if (st.actInfo?.info) {
        const sec = st.actInfo.endTime
          - Math.floor((params.serverTimeMs
            ?? (params.serverTimeSec ?? 0) * 1000)
            / 1000);
        setPart("lbTimer", {
          text: ACTIVITY_WAR_TEXT.remainTime
            + activityWarTimerText(sec) });
      }
      setWarAwardPage();
    } else {
      initWarTaskData();
    }
  };
  const updateView = () => {
    if (st.selectIdx === 0) {
      setPart("tabBarMenu", { visible: false, height: 0 });
      setPart("group_award", { visible: true });
      setPart("group_task", { visible: false });
      setPart("group_shop", { visible: false });
      eff(`send_25_2(${st.actId})`);
    } else if (st.selectIdx === 1) {
      const tabs = st.tabList ?? [];
      setPart("tabBarMenu",
        { visible: true, height: 40 * tabs.length });
      setPart("group_award", { visible: false });
      setPart("group_task", { visible: true });
      setPart("group_shop", { visible: false });
      eff("close:ActivityWarGiftAdvView");
      const selected = tabs[st.lastIndex] ?? null;
      if (!selected)
        throwAt("updateView:selectedItem.ID");
      else eff(`send_25_2(${selected.ID})`);
    } else if (st.selectIdx === 2) {
      setPart("tabBarMenu", { visible: false, height: 0 });
      eff("sendShopList(6,1)");
      setPart("group_award", { visible: false });
      setPart("group_task", { visible: false });
      setPart("group_shop", { visible: true });
      eff("close:ActivityWarGiftAdvView");
    }
    setPart("rewardButton", {
      state: st.selectIdx === 0 ? "down" : "up" });
    setPart("taskButton", {
      state: st.selectIdx === 1 ? "down" : "up" });
    setPart("shopButton", {
      state: st.selectIdx === 2 ? "down" : "up" });
  };
  const changeMoney = () => {
    if (params.hasPayer === false) {
      setPart("warNum", { text: "0" });
    } else {
      setPart("warNum", {
        text: `${params.warCurrencyName
          ?? ACTIVITY_WAR_TEXT.warCurrencyName}:`
          + bagMoneyText(params.warCurrency ?? 0) });
    }
  };
  const warViewEvent = () => {
    if (event === "initUI") {
      st.branch = "ActivityWarView.initUI";
      mark("listWar"); mark("gList");
      eff("listWar.itemRenderer=ActivityWarItemView");
      eff("gList.itemRenderer=WarShopItemView"
        + "+useVirtualLayout");
      buildConfigList();
    } else if (event === "open") {
      st.branch = "ActivityWarView.open";
      setPart("group_task", { visible: false });
      eff("MouseScroller.bind:scroller+scrollerShop");
      pend("mouseScrollerInner");
      if (params.warActId !== undefined)
        st.actId = params.warActId;
      mark("list_task");
      eff("list_task.itemRenderer"
        + "=ActivityWarTaskItemView");
      changeMoney();
      eff("bind:rewardButton+taskButton+shopButton");
      mark("rewardDot"); mark("taskDot");
      eff(`rewardDot.param=${st.actId}`
        + "+findActRedState+post_25_4");
      eff("taskDot.param=Activity15ConfigKeys"
        + "+findActRedState+post_25_4");
      st.tabItems = (st.tabList ?? []).map(
        activityWarTabAssignment);
      mark("tabBarMenu");
      eff("tabBarMenu.itemRenderer"
        + "=ActivityWarTaskTabItemView");
      const arg0 = params.arg?.[0];
      st.selectIdx = arg0 >= 0 ? arg0 : 0;
      st.lastIndex = 0;
      updateView();
      updateData();
      eff("bind:tabBarMenu:ITEM_TAP");
      eff("bind:btnClose+btnActVoucher+btnFastBuy"
        + "+btnGetCredit+btnHelp+btnLeft"
        + "+btnOnekeyGet+btnRight");
      eff("observe:post_25_2+post_25_4"
        + "+shopList+buyGoods+playerChange");
      pend("hftkObserveInner");
      setPart("rewardButton", {
        state: st.selectIdx === 0 ? "down" : "up" });
      setPart("taskButton", {
        state: st.selectIdx === 1 ? "down" : "up" });
      setPart("shopButton", {
        state: st.selectIdx === 2 ? "down" : "up" });
    } else if (event === "clickButton") {
      st.branch = "ActivityWarView.onClickButton";
      st.selectIdx = params.arg;
      updateView();
    } else if (event === "updateData") {
      st.branch = "ActivityWarView.updateData";
      updateData();
    } else if (event === "updateData25_4") {
      st.branch = "ActivityWarView.updateData25_4";
      buildConfigList();
      updateData();
    } else if (event === "changeMoney") {
      st.branch = "ActivityWarView.changeMoney";
      changeMoney();
    } else if (event === "updateShopList") {
      st.branch = "ActivityWarView.updateShopList";
      if (params.shopType === 6) {
        st.shopItems = (st.shopList ?? []).map(
          (d) => activityWarShopAssignment(d,
            params.shopConfById?.[d.shopId]
              ?? params.shopConf,
            params.shopItemIcon, params.priceIcon));
        st.listItems = st.shopItems;
        mark("gList");
      }
    } else if (event === "updateBuyGoods") {
      st.branch = "ActivityWarView.updateBuyGoods";
      const [shopId, limit, count, buyCount] =
        params.arg ?? [];
      if (limit && count > 0) {
        for (const row of st.shopList ?? []) {
          if (row.shopId === shopId) {
            row.buyCountNum = buyCount;
            row.buyLimitNum = count;
            eff("shopList.replaceAll(source)");
            break;
          }
        }
      }
      if (shopId > 0 && params.batchBuyOpen)
        eff("close:ShopBatchBuyView");
    } else if (event === "onBarItemTap") {
      st.branch = "ActivityWarView.onBarItemTap";
      st.taskList = [];
      eff("scroller.stopAnimation+scrollV=0");
      st.lastIndex = params.itemIndex ?? 0;
      eff(`send_25_2(${params.item?.ID})`);
      initWarTaskData();
    } else if (event === "click") {
      st.branch = "ActivityWarView.onClick";
      const btn = params.arg;
      if (btn === "btnClose") {
        eff("close:ActivityWarView");
        st.closed = true;
      } else if (btn === "btnActVoucher") {
        eff("open:ActivityWarGiftAdvView");
      } else if (btn === "btnGetCredit") {
        setPart("group_shop", { visible: false });
        setPart("group_award", { visible: false });
        setPart("group_task", { visible: true });
        st.selectIdx = 1;
        updateView();
      } else if (btn === "btnOnekeyGet") {
        if (bagCheck("bagremain") === true)
          eff(`send_25_1(${st.actId},`
            + "cWarOneKeyGetAward=21)");
      } else if (btn === "btnFastBuy") {
        const tokenLv = st.actInfo?.info?.tokenLv;
        if (tokenLv === undefined) {
          throwAt("onClick:btnFastBuy.actInfo.info");
        } else {
          ensureConfigList();
          let maxLv = null;
          try { maxLv = activityWarMaxLv(st.configList); }
          catch { throwAt("getWarMaxLv:configList末行"); }
          if (maxLv !== null && tokenLv >= maxLv)
            eff(`tip:${ACTIVITY_WAR_TEXT.maxLv}`);
          else if (maxLv !== null)
            eff("open:ActivityWarGiftAdvGoodsView");
        }
      } else if (btn === "btnLeft"
          || btn === "btnRight") {
        st.crrentPage += btn === "btnLeft" ? -1 : 1;
        st.warItems = (warPages()[st.crrentPage] ?? [])
          .map(activityWarItemAssignment);
        st.listItems = st.warItems;
        mark("listWar");
        setPageBtnState();
      } else if (btn === "btnHelp") {
        pend("btnHelpNoCase");
        eff("noop:btnHelp无case");
      }
    } else if (event === "close") {
      st.branch = "ActivityWarView.close";
      eff("unbind:tabBarMenu:ITEM_TAP+八钮");
      eff("close:ActivityWarGiftAdvView");
      eff("ObjectPool.wipe:warAwardPageDic");
      st.taskList = null;
      st.configList = null;
      eff("MouseScroller.unbind:scroller+scrollerShop");
      eff("removeConfig:configList=[]");
      if (params.advGoodsOpen)
        eff("close:ActivityWarGiftAdvGoodsView");
      eff("super.close+$onClose");
      st.closed = true;
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  };

  // ---- 黄金凭证窗 ----
  const giftAdvEvent = () => {
    if (event === "initUI") {
      st.branch = "ActivityWarGiftAdvView.initUI";
      eff("observe:post_25_2+post_25_4->initData");
      pend("hftkObserveInner");
    } else if (event === "open") {
      st.branch = "ActivityWarGiftAdvView.open";
      eff("bind:btnBuy1+closeBtn");
    } else if (event === "initData") {
      st.branch = "ActivityWarGiftAdvView.initData";
      const info = st.actInfo?.info;
      if (!info) return;
      const goldState = info.goldState;
      setPart("btnBuy1", {
        enabled: !goldState,
        label: goldState
          ? ACTIVITY_WAR_TEXT.bought
          : ACTIVITY_WAR_TEXT.buy });
      const conf = st.setConf;
      if (!conf) {
        throwAt("initData:setConf.rewardBdescribe");
        return;
      }
      setPart("lbGoldDesc",
        { textFlow: conf.rewardBdescribe,
          text: conf.rewardBdescribe });
      pend("qYVIInner");
      const priceName = params.priceName
        ?? ACTIVITY_WAR_TEXT.yuanbao;
      setPart("lbGoldCost", {
        text: `${conf.rewardBPrice.count}${priceName}` });
      eff("discard:rewardCPrice合计+convertItemIcon"
        + "(rewardCPrice)");
      pend("convertItemIconInner");
    } else if (event === "click") {
      st.branch = "ActivityWarGiftAdvView.onClick";
      if (params.arg === "btnBuy1") {
        st.cautionText = "|C:0xFFFFFF&T:"
          + ACTIVITY_WAR_TEXT.cost
          + "|C:0xDBC789&T:"
          + st.parts.lbGoldCost.text
          + "|C:0xFFFFFF&T:" + ACTIVITY_WAR_TEXT.buy
          + "|C:0xDBC789&T:"
          + ACTIVITY_WAR_TEXT.goldReward;
        eff(`caution:${st.cautionText}`);
        pend("cautionCallback");
      } else {
        eff("close:ActivityWarGiftAdvView");
        st.closed = true;
      }
    } else if (event === "cautionConfirm") {
      st.branch = "ActivityWarGiftAdvView.cautionConfirm";
      if (!st.setConf) {
        throwAt("cautionConfirm:setConf.ID");
      } else {
        eff(`send_25_1(${st.setConf.ID},`
          + "cWarBuy=18,[2])");
      }
    } else if (event === "close") {
      st.branch = "ActivityWarGiftAdvView.close";
      eff("unbind:btnBuy1+closeBtn");
      eff("super.close+$onClose");
      st.closed = true;
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  };

  // ---- 买等级窗 ----
  const showDesc = () => {
    const e = Number(st.parts.lbCount.text);
    const i = e + st.currentLv;
    setPart("lbTitle", {
      textFlow: replaceAllS(
        ACTIVITY_WAR_TEXT.buyLvTitle, [e]),
      text: replaceAllS(
        ACTIVITY_WAR_TEXT.buyLvTitle, [e]) });
    setPart("lbBuyDesc", {
      textFlow: replaceAllS(
        ACTIVITY_WAR_TEXT.buyLvDesc, [e, i]),
      text: replaceAllS(
        ACTIVITY_WAR_TEXT.buyLvDesc, [e, i]) });
    pend("qYVIInner");
    ensureConfigList();
    let money;
    try {
      money = activityWarLvMoney(st.configList, i,
        st.actInfo.info.score,
        st.setConf?.proportion);
    } catch {
      throwAt("showDesc:getLvMoney");
      return;
    }
    setPart("lbCost", {
      text: `${money}${ACTIVITY_WAR_TEXT.yuanbao}` });
    st.listItems = activityWarLvAward(st.configList,
      st.currentLv, i, st.actInfo?.info?.goldState)
      .map((d) => ({ kind: "itemBase", data: d }));
    mark("list");
  };
  const advGoodsEvent = () => {
    if (event === "initUI") {
      st.branch = "ActivityWarGiftAdvGoodsView.initUI";
      mark("dragDropUI");
      st.title = ACTIVITY_WAR_TEXT.buyLv;
      eff("dragDropUI.setCurrentState(default12)"
        + "+setParent+setTitle(购买等级)");
      pend("setTitleInner");
      mark("list");
      eff("list.itemRenderer=ItemBase");
      eff("observe:post_25_2+post_25_4->initData");
      pend("hftkObserveInner");
    } else if (event === "open") {
      st.branch = "ActivityWarGiftAdvGoodsView.open";
      eff("bind:btnAdd+btnBuy+btnCannel+btnSub");
    } else if (event === "initData") {
      st.branch = "ActivityWarGiftAdvGoodsView.initData";
      if (params.warActId !== undefined)
        st.actId = params.warActId;
      const info = st.actInfo?.info;
      if (!info) return;
      st.currentLv = info.tokenLv;
      setPart("lbCount", { text: "1" });
      ensureConfigList();
      let maxLv = null;
      try { maxLv = activityWarMaxLv(st.configList); }
      catch { throwAt("getWarMaxLv:configList末行"); }
      if (maxLv !== null && st.currentLv >= maxLv) {
        eff("close:ActivityWarGiftAdvGoodsView(满级)");
        st.closed = true;
        return;
      }
      showDesc();
    } else if (event === "addLv"
        || (event === "click" && params.arg === "btnAdd")) {
      st.branch = "ActivityWarGiftAdvGoodsView.addLv";
      const e = Number(st.parts.lbCount.text);
      if (st.actInfo?.info) {
        ensureConfigList();
        let maxLv = null;
        try { maxLv = activityWarMaxLv(st.configList); }
        catch { throwAt("getWarMaxLv:configList末行"); }
        if (maxLv !== null
            && e + st.currentLv < maxLv) {
          setPart("lbCount", { text: `${e + 1}` });
          showDesc();
        }
      }
    } else if (event === "subLv"
        || (event === "click" && params.arg === "btnSub")) {
      st.branch = "ActivityWarGiftAdvGoodsView.subLv";
      const e = Number(st.parts.lbCount.text);
      if (e > 1) {
        setPart("lbCount", { text: `${e - 1}` });
        showDesc();
      }
    } else if (event === "click") {
      st.branch = "ActivityWarGiftAdvGoodsView.onClick";
      if (params.arg === "btnCannel") {
        eff("close:ActivityWarGiftAdvGoodsView");
        st.closed = true;
      } else if (params.arg === "btnBuy") {
        st.cautionText = "|C:0xFFFFFF&T:"
          + ACTIVITY_WAR_TEXT.cost
          + "|C:0xDBC789&T:" + st.parts.lbCost.text
          + "|C:0xFFFFFF&T:" + ACTIVITY_WAR_TEXT.buy
          + "|C:0xDBC789&T:" + st.parts.lbCount.text
          + ACTIVITY_WAR_TEXT.levelSuffix
          + ACTIVITY_WAR_TEXT.warName;
        eff(`caution:${st.cautionText}`);
        pend("cautionCallback");
      }
    } else if (event === "cautionConfirm") {
      st.branch =
        "ActivityWarGiftAdvGoodsView.cautionConfirm";
      eff(`send_25_1(${st.actId},cWarBuyLv=19,`
        + `[${Number(st.parts.lbCount.text)}])`);
    } else if (event === "close") {
      st.branch = "ActivityWarGiftAdvGoodsView.close";
      eff("unbind:btnAdd+btnBuy+btnCannel+btnSub");
      eff("super.close+$onClose");
      eff("dragDropUI.destroy=null");
      st.listItems = null;
      if (!params.warViewOpen)
        eff("removeConfig:configList=[]");
      st.closed = true;
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  };

  // ---- 至尊凭证窗 (死宿主) ----
  const giftGoodsEvent = () => {
    if (event === "initUI") {
      st.branch = "ActivityWarGiftGoodsView.initUI";
      mark("dragDropUI");
      st.title = ACTIVITY_WAR_TEXT.supremeTitle;
      eff("dragDropUI.setCurrentState(default12)"
        + "+setParent+setTitle(至尊凭证奖励)");
      pend("setTitleInner");
      mark("list");
      eff("list.itemRenderer=ItemBase");
    } else if (event === "open") {
      st.branch = "ActivityWarGiftGoodsView.open";
      eff("bind:btnCannel+btnBuy(均隐死钮)");
      pend("deadHostNoOpener");
    } else if (event === "initData") {
      st.branch = "ActivityWarGiftGoodsView.initData";
      pend("deadInitDataNoCaller");
      ensureConfigList();
      const first = st.configList[0] ?? null;
      if (!first) {
        throwAt("initData:configList[0].data");
        return;
      }
      const rewardC = first.data.rewardC;
      st.listItems = (rewardC ?? []).map(
        (d) => ({ kind: "itemBase", data: d }));
      mark("list");
      eff(`list.dataProvider=ArrayCollection(`
        + `${rewardC === undefined
          ? "undefined" : "rewardC"})`);
    } else if (event === "click") {
      st.branch = "ActivityWarGiftGoodsView.onClick";
      if (params.arg === "btnCannel") {
        eff("close:ActivityWarGiftGoodsView");
        st.closed = true;
      } else if (bagCheck("VIPbagremain") === true) {
        const conf = st.setConf;
        const priceName = params.priceName
          ?? ACTIVITY_WAR_TEXT.yuanbao;
        st.cautionText = "|C:0xFFFFFF&T:"
          + ACTIVITY_WAR_TEXT.cost
          + "|C:0xDBC789&T:"
          + `${conf.rewardBPrice.count}${priceName}`
          + "|C:0xFFFFFF&T:" + ACTIVITY_WAR_TEXT.buy
          + "|C:0xDBC789&T:"
          + ACTIVITY_WAR_TEXT.supremeTitle;
        eff(`caution:${st.cautionText}`);
        pend("cautionCallback");
        pend("convertItemIconInner");
      }
    } else if (event === "cautionConfirm") {
      st.branch =
        "ActivityWarGiftGoodsView.cautionConfirm";
      eff(`send_25_1(${st.actId},cWarBuy=18,[3])`);
    } else if (event === "close") {
      st.branch = "ActivityWarGiftGoodsView.close";
      eff("unbind:btnCannel+btnBuy");
      eff("super.close+$onClose");
      eff("dragDropUI.destroy=null");
      st.closed = true;
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  };

  // ---- 项宿主 ----
  const itemEvent = () => {
    if (event === "childrenCreated") {
      st.branch = "ActivityWarItemView.childrenCreated";
      mark("groupGold"); mark("groupCommon");
      eff("goodsGoldMc+goodsCommondMc:MovieClip"
        + " ADD x=y自赋值");
      pend("movieClipEffInner");
      eff("bind:itemCommon+itemGold:click");
      setPart("iconCommonLock", { visible: false });
      setPart("iconGoldLock", { visible: false });
    } else if (event === "dataChanged") {
      st.branch = "ActivityWarItemView.dataChanged";
      const row = params.data
        ?? ACTIVITY_WAR_SAMPLE_DATA.configRows
          .map((data, i) => ({ data,
            state: i === 2 ? 2 : 0,
            state1: i === 2 ? 2 : 0,
            goldState: 1 }))[2];
      st.itemData = row;
      const a = activityWarItemAssignment(row);
      setPart("lbTitle", { text: a.title });
      setPart("iconCommonLock",
        { visible: a.commonLock });
      setPart("iconGoldLock", { visible: a.goldLock });
      setPart("itemCommon", { name: "data" });
      st.parts.itemCommon.data = a.common;
      setPart("itemGold", {
        name: "data",
        filters: a.goldGray
          ? "ARRAY_GRAY_FILTER" : null });
      st.parts.itemGold.data = a.gold;
      setPart("imgCommon",
        { visible: a.imgCommonVisible });
      setPart("imgGold", { visible: a.imgGoldVisible });
      eff(`eff:common=${a.commonEff} gold=${a.goldEff}`
        + " playFileEff(zl)");
      pend("movieClipEffInner");
      pend("itemBaseInner");
    } else if (event === "click") {
      st.branch = "ActivityWarItemView.onClick";
      const row = st.itemData ?? params.data;
      if (!row) {
        throwAt("onClick:itemData.state");
        return;
      }
      const isCommon = params.arg !== "itemGold";
      if (isCommon && row.state !== 2) return;
      if (!isCommon && row.state1 !== 2) return;
      if (bagCheck("bagremain") === true)
        eff(`send_25_1(${row.data.Id},`
          + "cWarGetAward=22,"
          + `[${isCommon ? 1 : 2},`
          + `${row.data.tokenlevel}])`);
    } else if (event === "remove") {
      st.branch = "ActivityWarItemView.$onRemoveFromStage";
      eff("eff回池销毁+解绑两格+itemData=null");
      st.itemData = null;
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  };
  const taskItemEvent = () => {
    if (event === "childrenCreated") {
      st.branch = "ActivityWarTaskItemView.childrenCreated";
      eff("bind:goButton:onTouch");
    } else if (event === "dataChanged") {
      st.branch = "ActivityWarTaskItemView.dataChanged";
      const row = params.data ?? {
        data: ACTIVITY_WAR_SAMPLE_DATA.taskRows[0],
        rate: 1, state: 1 };
      st.itemData = row;
      const a = activityWarTaskAssignment(row);
      setPart("goButton", {
        label: a.buttonLabel,
        enabled: a.buttonEnabled });
      setPart("redDot", { visible: a.redDotVisible });
      setPart("lbScoreName", { text: a.scoreName });
      setPart("lbScore", { text: `${a.score}` });
      setPart("lbDesc", { text: a.desc });
      setPart("lbTitle", {
        textFlow: a.titleFlow, text: a.titleFlow });
      pend("qYVIInner");
    } else if (event === "touch") {
      st.branch = "ActivityWarTaskItemView.onTouch";
      const row = st.itemData ?? params.data;
      if (!row) {
        throwAt("onTouch:itemData.state");
        return;
      }
      const data = row.data;
      if (row.state === 0) {
        if (data.buttonUI) {
          if ((params.sectionOpenDay ?? 0)
              < data.openday) {
            eff(`open:ActivityWarTipsView(${data.openday})`);
          } else {
            const ui = data.buttonUI;
            if (ui.type === 1) {
              if (ui.param1) eff(`open:${ui.param1}`);
            } else if (ui.type === 2) {
              if (ui.param1) eff(`open:${ui.param1}`);
              if (ui.param2) eff(`open:${ui.param2}`);
            } else if (ui.type === 3) {
              if (ui.param1 && ui.param2)
                eff(`open:${ui.param1}`
                  + `(${JSON.stringify(ui.param2)})`);
            } else if (ui.type === 4) {
              eff("sendGuildInfo(true)");
            }
          }
        } else {
          const item = data.data[0];
          const name = params.itemName ?? `${item.id}`;
          st.cautionText = "|C:0xFFFFFF&T:"
            + ACTIVITY_WAR_TEXT.submit
            + "|C:0xDBC789&T:" + name + "*"
            + overLength(item.count) + "？";
          const owned = data.PropValue
            ? params.propValue : params.ownedCount;
          if (item.count > owned) {
            eff("tip:" + replaceAllS(
              ACTIVITY_WAR_TEXT.notEnough, [name]));
            return;
          }
          eff(`caution:${st.cautionText}`);
          pend("cautionCallback");
          pend("convertItemIconInner");
        }
      } else {
        eff(`send_25_1(${data.ID},`
          + "cWarGetTaskScore=23,"
          + `[${data.taskID}])`);
      }
    } else if (event === "cautionConfirm") {
      st.branch = "ActivityWarTaskItemView.cautionConfirm";
      const data = (st.itemData ?? params.data).data;
      eff(`send_25_1(${data.ID},cWarTask=20,`
        + `[${data.taskID}])`);
    } else if (event === "remove") {
      st.branch =
        "ActivityWarTaskItemView.$onRemoveFromStage";
      eff("解绑goButton+itemData=null");
      st.itemData = null;
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  };
  const tabItemEvent = () => {
    if (event === "dataChanged") {
      st.branch = "ActivityWarTaskTabItemView.dataChanged";
      const tab = params.data
        ?? ACTIVITY_WAR_SAMPLE_DATA.tabList[0];
      if (!tab) {
        throwAt("dataChanged:tabConf.tabname");
        return;
      }
      setPart("labelDisplay", { text: tab.tabname });
      mark("redDot");
      eff(`redDot.param=${tab.ID}`
        + "+findActRedState+post_25_4");
      pend("redDotInner");
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  };
  const shopItemEvent = () => {
    if (event === "childrenCreated") {
      st.branch = "WarShopItemView.childrenCreated";
      eff("hot(0,0)+buyBtn(111,85)代码添加");
      pend("shopHotBuyBtnInner");
      eff("bind:buyBtn:click+goodsItem:mouseMove");
    } else if (event === "dataChanged") {
      st.branch = "WarShopItemView.dataChanged";
      const data = params.data
        ?? ACTIVITY_WAR_SAMPLE_DATA.shopRow;
      st.itemData = data;
      if (data == null) return;
      let a;
      try {
        a = activityWarShopAssignment(data,
          params.shopConf
            ?? ACTIVITY_WAR_SAMPLE_DATA.shopConf,
          params.shopItemIcon
            ?? ACTIVITY_WAR_SAMPLE_DATA.shopItemIcon,
          params.priceIcon
            ?? { id: 20, icon: 13546,
              name: ACTIVITY_WAR_TEXT.warCurrencyName });
      } catch {
        throwAt("dataChanged:conf.batchbuy");
        return;
      }
      st.shopAssignment = a;
      setPart("numTxt", {
        text: a.numTxt ?? st.parts.numTxt.text,
        visible: a.numVisible });
      setPart("numLb",
        { text: a.numLb, visible: a.numVisible });
      setPart("countLb", { text: `${a.countLb}` });
      if (a.goodsSource !== null)
        setPart("goodsItem", { source: a.goodsSource });
      setPart("shopItemNameLb", { text: a.name });
      eff(`buyBtn.label=${a.buyLabel} icon=${a.buyIcon}`
        + ` hot=${a.hotVisible}/${a.hotState}`
        + `/${JSON.stringify(a.hotNum)}`);
      pend("shopHotBuyBtnInner");
    } else if (event === "click") {
      st.branch = "WarShopItemView.onClick";
      const a = st.shopAssignment;
      const data = st.itemData ?? params.data;
      if (!a || !data) {
        throwAt("onClick:itemData");
        return;
      }
      if (a.batchbuy) {
        const numText = st.parts.numLb.text;
        const i = numText === "" ? -1 : Number(numText);
        if (i === 0)
          eff(`tip:${ACTIVITY_WAR_TEXT.limitTxt}`);
        else
          eff(`open:ShopBatchBuyView(${data.shopId}`
            + `,6,1,${i})`);
        return;
      }
      st.cautionText = "|C:0xFFFFFF&T:"
        + ACTIVITY_WAR_TEXT.cost
        + "|C:0xDBC789&T:" + overLength(a.price)
        + a.moneyType
        + "|C:0xFFFFFF&T:" + ACTIVITY_WAR_TEXT.buy
        + "|C:0xDBC789&T:" + a.name + "*"
        + overLength(a.count);
      if (a.priceId === 3 || a.priceId === 4) {
        eff(`caution:${st.cautionText}`);
        pend("cautionCallback");
      } else {
        eff(`sendBuyShop(6,1,${data.shopId},0)`);
      }
    } else if (event === "cautionConfirm") {
      st.branch = "WarShopItemView.cautionConfirm";
      const data = st.itemData ?? params.data;
      eff(`sendBuyShop(6,1,${data.shopId},0)`);
    } else if (event === "mouseMove") {
      st.branch = "WarShopItemView.mouseMove";
      if (params.arg === "out") {
        eff("closeTips");
      } else if (st.shopAssignment?.itemType > 0) {
        eff("noop:item.type>0");
      } else if (params.stdItem) {
        eff(`openTips:${params.stdItem.fashionTips
          ? "TIPS_FASHION" : "TIPS_EQUIP"}`
          + `(${st.shopAssignment?.itemId})`);
        pend("tipsInner");
      }
    } else if (event === "remove") {
      st.branch = "WarShopItemView.$onRemoveFromStage";
      eff("只调super不解绑");
    } else if (event === "destroy") {
      st.branch = "WarShopItemView.destroy";
      eff("解绑三处+hot/buyBtn销毁+gp子件全摘");
      st.itemData = null;
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  };

  if (!event) {
    st.branch = "empty";
  } else if (skin === "ActivityWarViewSkin") warViewEvent();
  else if (skin === "ActivityWarButtonSkin")
    tabItemEvent();
  else if (skin === "ActivityWarItemViewSkin")
    itemEvent();
  else if (skin === "ActivityWarTaskItemViewSkin")
    taskItemEvent();
  else if (skin === "ActivityWarGiftAdvViewSkin")
    giftAdvEvent();
  else if (skin === "ActivityWarGiftAdvGoodsViewSkin")
    advGoodsEvent();
  else if (skin === "ActivityWarGiftGoodsViewSkin")
    giftGoodsEvent();
  else if (skin === "WarShopItemViewSkin")
    shopItemEvent();
  else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  return st;
}

export function activityWarListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List" && info.tag !== "TabBar")
      return null;
    if (data?.skinName === "ActivityWarViewSkin") {
      if (id === "listWar")
        return (data.warItems ?? []).map((d) => ({
          data: d,
          skinName: "ActivityWarItemViewSkin" }));
      if (id === "list_task")
        return (data.taskItems ?? []).map((d) => ({
          data: d,
          skinName: "ActivityWarTaskItemViewSkin" }));
      if (id === "tabBarMenu")
        return (data.tabItems ?? []).map((d) => ({
          data: d,
          skinName: "ActivityWarButtonSkin" }));
      if (id === "gList")
        return (data.shopItems ?? []).map((d) => ({
          data: d, skinName: "ShopItemViewSkin" }));
      return null;
    }
    if (id !== "list") return null;
    if (data?.skinName
        === "ActivityWarGiftAdvGoodsViewSkin"
        || data?.skinName
        === "ActivityWarGiftGoodsViewSkin")
      return (data.listItems ?? []).map((d) => ({
        data: d, skinName: "ItemBaseSkin" }));
    return null;
  };
}

export function activityWarSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyActivityWarSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    title: data.title ?? null,
    listCount: data.listItems?.length
      ?? data.warItems?.length ?? 0,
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
      label: p.label ?? null, name: p.name ?? null,
      enabled: p.enabled ?? null,
      textColor: p.textColor ?? null,
      height: p.height ?? null,
      value: p.value ?? null,
      maximum: p.maximum ?? null,
      filters: p.filters ?? null,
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
          || item.tag === "EditableText"
          || item.tag === "TextInput"))
      item.text = `${p.text}`;
    if (p.textColor != null)
      item.textColor = p.textColor;
    if (p.label != null && item.button)
      item.button.label = p.label;
    if (p.visible != null) item.visible = p.visible;
    if (p.height != null && item.rect)
      item.rect.height = p.height;
    stamp(item, p);
  };
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id
      && (i.path.startsWith(`${host.path}@`)
        || i.path.startsWith(`${host.path}/`)))
    ?? null;
  const setChild = (host, id, patch) => {
    const node = childOf(host, id);
    if (!node) {
      stats.hostMissing.push(`item/${id}`);
      return null;
    }
    applyPart(node, {
      source: null, text: null, visible: null,
      label: null, name: null, enabled: null,
      textColor: null, state: null, textFlow: null,
      ...patch });
    return node;
  };

  for (const [id, p] of Object.entries(data.parts))
    applyPart(byId(id), p);

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    r.runtimeData = { ...(r.runtimeData ?? {}),
      kind: d.kind ?? null, branch: data.branch,
      host: data.host };
    if (d.kind === "warTab") {
      setChild(r, "labelDisplay", { text: d.label });
      setChild(r, "redDot", { visible: false });
    } else if (d.kind === "warItem") {
      setChild(r, "lbTitle", { text: d.title });
      setChild(r, "iconCommonLock",
        { visible: d.commonLock });
      setChild(r, "iconGoldLock",
        { visible: d.goldLock });
      setChild(r, "imgCommon",
        { visible: d.imgCommonVisible });
      setChild(r, "imgGold",
        { visible: d.imgGoldVisible });
      const gold = setChild(r, "itemGold", {});
      if (gold) gold.runtimeData = {
        ...(gold.runtimeData ?? {}),
        filters: d.goldGray
          ? "ARRAY_GRAY_FILTER" : null,
        data: d.gold };
      const common = setChild(r, "itemCommon", {});
      if (common) common.runtimeData = {
        ...(common.runtimeData ?? {}),
        data: d.common };
    } else if (d.kind === "warTask") {
      const btn = setChild(r, "goButton",
        { label: d.buttonLabel });
      if (btn) btn.runtimeData = {
        ...(btn.runtimeData ?? {}),
        enabled: d.buttonEnabled };
      setChild(r, "redDot",
        { visible: d.redDotVisible });
      setChild(r, "receiveImg",
        { visible: d.receiveImgVisible });
      setChild(r, "lbScoreName", { text: d.scoreName });
      setChild(r, "lbScore", { text: `${d.score}` });
      setChild(r, "lbDesc", { text: d.desc });
      setChild(r, "lbTitle",
        { text: d.titleFlow, textFlow: d.titleFlow });
    } else if (d.kind === "warShop") {
      setChild(r, "numTxt", {
        text: d.numTxt ?? undefined,
        visible: d.numVisible });
      setChild(r, "numLb",
        { text: d.numLb, visible: d.numVisible });
      setChild(r, "countLb", { text: `${d.countLb}` });
      if (d.goodsSource !== null)
        setChild(r, "goodsItem",
          { source: d.goodsSource });
      setChild(r, "shopItemNameLb", { text: d.name });
    } else if (d.kind === "itemBase") {
      r.runtimeData = { ...(r.runtimeData ?? {}),
        data: d.data };
    }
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
